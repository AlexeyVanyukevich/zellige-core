import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from '@playwright/test'
import { CSS_ROWS, SPECIFICITY_ROWS } from './table-css.data.js'

const root = join(import.meta.dirname, '../..')

const withoutComments = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, '')

/** Splits on the separators at the top level only: not those inside parentheses or brackets. */
function splitTopLevel(list: string): string[] {
  const parts: string[] = []
  let depth = 0
  let current = ''
  for (const char of list) {
    if (char === '(' || char === '[') depth++
    if (char === ')' || char === ']') depth--
    if (char === ',' && depth === 0) {
      parts.push(current)
      current = ''
    } else current += char
  }
  parts.push(current)
  return parts.map((part) => part.trim()).filter((part) => part !== '')
}

interface Block {
  prelude: string
  body: string
}

/** The blocks at the top of `css`: each prelude and the text between its braces. */
function blocks(css: string): { blocks: Block[]; rest: string } {
  const found: Block[] = []
  let rest = ''
  let depth = 0
  let prelude = ''
  let body = ''
  for (const char of css) {
    if (char === '{') {
      depth++
      if (depth === 1) continue
    }
    if (char === '}') {
      depth--
      if (depth === 0) {
        found.push({ prelude: prelude.trim(), body })
        prelude = ''
        body = ''
        continue
      }
    }
    if (depth === 0) prelude += char
    else body += char
  }
  rest = prelude
  return { blocks: found, rest }
}

/** What is wrong with a kit component stylesheet, one phrase for each problem. */
function problemsOf(source: string): string[] {
  const css = withoutComments(source).trim()
  const problems: string[] = []
  if (!css.startsWith('@layer zl.tokens, zl.base, zl.components;')) {
    problems.push('the file does not open with the layer statement')
  }
  const top = blocks(css.replace(/^@layer zl\.tokens, zl\.base, zl\.components;/, ''))
  for (const block of top.blocks) {
    if (block.prelude !== '@layer zl.components') {
      problems.push(`a rule outside zl.components: ${block.prelude}`)
      continue
    }
    for (const rule of blocks(block.body).blocks) {
      for (const selector of splitTopLevel(rule.prelude)) {
        if (!/^\.zl-table(?![\w-])|^\.zl-table(?=__|--)/.test(selector)) {
          problems.push(`a selector not rooted in .zl-table: ${selector}`)
        }
      }
      if (/!important/.test(rule.body)) problems.push(`!important in ${rule.prelude}`)
      if (/outline\s*:\s*none/.test(rule.body)) problems.push(`outline: none in ${rule.prelude}`)
    }
  }
  if (top.rest.trim() !== '') problems.push(`a rule outside zl.components: ${top.rest.trim()}`)
  return problems
}

/** [ids, classes, attributes and pseudo-classes, elements] of a selector, as the cascade counts. */
function specificity(selector: string): [number, number, number] {
  let ids = 0
  let classes = 0
  let elements = 0
  const text = selector.replace(/\[[^\]]*\]/g, () => {
    classes++
    return ''
  })
  // `:where()` counts nothing; `:is()` counts its most specific argument.
  const withoutWhere = text.replace(/:where\((?:[^()]|\([^()]*\))*\)/g, '')
  const withoutIs = withoutWhere.replace(/:is\(((?:[^()]|\([^()]*\))*)\)/g, (_, list: string) => {
    const best = splitTopLevel(list)
      .map(specificity)
      .sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2] - b[2])
      .pop() ?? [0, 0, 0]
    ids += best[0]
    classes += best[1]
    elements += best[2]
    return ''
  })
  ids += (withoutIs.match(/#[\w-]+/g) ?? []).length
  classes += (withoutIs.match(/\.[\w-]+/g) ?? []).length
  classes += (withoutIs.match(/:(?!:)[\w-]+/g) ?? []).length
  elements += (withoutIs.replace(/[.#:][\w-]+/g, ' ').match(/(?:^|[\s>+~])[a-z][\w-]*/g) ?? [])
    .length
  return [ids, classes, elements]
}

for (const row of CSS_ROWS) {
  test(`the reader reports ${row.problems.length === 0 ? 'nothing for' : 'a problem in'} ${row.title}`, () => {
    const found = problemsOf(row.css)
    expect(found).toHaveLength(row.problems.length)
    row.problems.forEach((part, index) => expect(found[index]).toContain(part))
  })
}

for (const row of SPECIFICITY_ROWS) {
  test(`the specificity of ${row.selector} is ${row.specificity.join(',')}`, () => {
    expect(specificity(row.selector)).toEqual(row.specificity)
  })
}

const table = () => readFileSync(join(root, 'css/table.css'), 'utf8')

test('css/table.css roots every selector in .zl-table and uses no !important or outline: none', () => {
  expect(problemsOf(table())).toEqual([])
})

test('a figure selector outranks the base cell selector, so its place in the file does not matter', () => {
  const css = withoutComments(table())
  const rules = blocks(blocks(css).blocks[0]?.body ?? '').blocks
  const selectors = rules.flatMap((rule) => splitTopLevel(rule.prelude))
  const figures = selectors.filter((selector) => selector.endsWith('.zl-table__figure'))
  const cells = selectors.filter((selector) => selector.endsWith(':is(th, td)'))
  expect(figures.length).toBeGreaterThan(0)
  expect(cells.length).toBeGreaterThan(0)
  const rank = ([a, b, c]: [number, number, number]) => a * 1e6 + b * 1e3 + c
  for (const figure of figures) {
    for (const cell of cells.filter((cell) => !cell.includes('--compact'))) {
      expect(rank(specificity(figure)), `${figure} against ${cell}`).toBeGreaterThan(
        rank(specificity(cell)),
      )
    }
    for (const cell of cells.filter((cell) => cell.includes('--compact'))) {
      expect(rank(specificity(figure)), `${figure} against ${cell}`).toBeGreaterThanOrEqual(
        rank(specificity(cell)),
      )
    }
  }
})
