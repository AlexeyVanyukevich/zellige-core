import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test, type Locator, type Page } from '@playwright/test'
import { THEMES } from '../../playground/themes'
import { CONTRACT } from './contract'
import { openFixture } from './fixture'
import { openPlayground } from './playground'
import { EXAMPLES, NARROW, PADDING, SAME_IN_PROSE, SCROLLING_CAPTION, TABLES } from './table.data'

const contract = readFileSync(join(import.meta.dirname, '../../contract/table.html'), 'utf8')

/** The markup of one example of contract/table.html. */
function exampleMarkup(name: string): string {
  const parts = contract.split(/<!-- example: ([a-z0-9-]+) -->/)
  const index = parts.indexOf(name)
  if (index === -1) throw new Error(`contract/table.html has no ${name} example`)
  return parts[index + 1] ?? ''
}

const tableOf = (page: Page, caption: string): Locator =>
  page.getByRole('table', { name: caption, exact: true })

// A token resolved to the value it computes to, through a probe in the same place.
const resolve = (page: Page, property: 'width' | 'fontSize', token: string) =>
  page.evaluate(
    ([prop, name]) => {
      const probe = document.createElement('span')
      probe.style.setProperty(prop === 'width' ? 'width' : 'font-size', `var(${name})`)
      probe.style.display = 'block'
      document.body.append(probe)
      const value = getComputedStyle(probe).getPropertyValue(
        prop === 'width' ? 'width' : 'font-size',
      )
      probe.remove()
      return value
    },
    [property, token],
  )

test('the table entry of the contract lists the four examples', () => {
  expect(CONTRACT.find(({ component }) => component === 'table')?.examples).toEqual(EXAMPLES)
})

for (const name of EXAMPLES) {
  test(`the ${name} table computes the same inside prose as outside it`, async ({ page }) => {
    // Every part, from the wrapper down to the cells: Prose styles `th` and `td` by element.
    const measure = async (container: string) => {
      await openFixture(
        page,
        `<div class="${container}"><p>Before</p>${exampleMarkup(name)}<p>After</p></div>`,
      )
      return page
        .locator('.zl-table__scroll, .zl-table, .zl-table__caption, .zl-table :is(th, td)')
        .evaluateAll(
          (parts, same) =>
            parts.map((part) => {
              const style = getComputedStyle(part) as unknown as Record<string, string>
              return [
                `${part.localName} ${part.className}`,
                ...same.map((property) => `${property}: ${style[property]}`),
              ]
            }),
          SAME_IN_PROSE,
        )
    }

    const outside = await measure('')
    expect(outside.length).toBeGreaterThan(0)
    expect(await measure('zl-prose')).toEqual(outside)
  })
}

for (const theme of THEMES) {
  test(`each example shows one table whose first child is its caption in the ${theme.label} theme`, async ({
    page,
  }) => {
    await openPlayground(page, theme, 'table')
    const examples = page.locator('.playground__example')
    await expect(examples).toHaveCount(EXAMPLES.length)
    for (const name of EXAMPLES) {
      const example = page.locator('.playground__example', {
        has: page.getByRole('heading', { name, exact: true }),
      })
      await expect(example.locator('table')).toHaveCount(1)
      const first = await example
        .locator('table')
        .evaluate((table) => table.firstElementChild?.matches('caption.zl-table__caption'))
      expect(first, `${name}: the caption is the first child`).toBe(true)
    }
  })

  for (const row of TABLES) {
    test(`the ${row.example} table is named by its caption and has the expected headings in the ${theme.label} theme`, async ({
      page,
    }) => {
      await openPlayground(page, theme, 'table')
      const table = tableOf(page, row.caption)
      await expect(table).toHaveCount(1)
      const texts = (role: 'columnheader' | 'rowheader') =>
        table.getByRole(role).evaluateAll((cells) => cells.map((cell) => cell.textContent?.trim()))
      expect(await texts('columnheader')).toEqual(row.columns)
      expect(await texts('rowheader')).toEqual(row.rows)
    })

    test(`the ${row.example} table's figure cells end-align with tabular numbers and the others start-align in the ${theme.label} theme`, async ({
      page,
    }) => {
      await openPlayground(page, theme, 'table')
      const cells = await tableOf(page, row.caption).evaluate((table) =>
        [...table.querySelectorAll('th, td')].map((cell) => {
          const style = getComputedStyle(cell)
          return {
            figure: cell.classList.contains('zl-table__figure'),
            align: style.textAlign,
            numeric: style.fontVariantNumeric,
          }
        }),
      )
      expect(cells.length).toBeGreaterThan(0)
      for (const cell of cells) {
        if (cell.figure) {
          expect(cell.align).toBe('end')
          expect(cell.numeric).toContain('tabular-nums')
        } else expect(cell.align).toBe('start')
      }
      expect(cells.filter((cell) => cell.figure).length > 0).toBe(row.figures.length > 0)
    })
  }

  for (const name of ['basic', 'compact'] as const) {
    test(`the ${name} table's cells have the spec's padding and headings weigh 600 in the ${theme.label} theme`, async ({
      page,
    }) => {
      await openPlayground(page, theme, 'table')
      const caption = TABLES.find((row) => row.example === name)!.caption
      const block = await resolve(page, 'width', PADDING[name].block)
      const inline = await resolve(page, 'width', PADDING[name].inline)
      const small = await resolve(page, 'fontSize', '--zl-text-sm')
      const normal = await resolve(page, 'fontSize', '--zl-text')
      const read = await tableOf(page, caption).evaluate((table) =>
        [...table.querySelectorAll('th, td')].map((cell) => {
          const style = getComputedStyle(cell)
          return {
            block: [style.paddingTop, style.paddingBottom],
            inline: [style.paddingLeft, style.paddingRight],
            size: style.fontSize,
            weight: style.fontWeight,
            heading: cell.localName === 'th',
          }
        }),
      )
      for (const cell of read) {
        expect(cell.block).toEqual([block, block])
        expect(cell.inline).toEqual([inline, inline])
        expect(cell.size).toBe(name === 'compact' ? small : normal)
        if (cell.heading) expect(cell.weight).toBe('600')
      }
    })
  }

  test(`the scrolling table scrolls inside its wrapper at ${NARROW}px in the ${theme.label} theme`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: NARROW, height: 800 })
    await openPlayground(page, theme, 'table')
    const group = page.getByRole('group', { name: SCROLLING_CAPTION, exact: true })
    await expect(group).toHaveCount(1)
    const read = await group.evaluate((wrapper) => ({
      scroll: wrapper.scrollWidth,
      client: wrapper.clientWidth,
      page: document.documentElement.scrollWidth,
      pageClient: document.documentElement.clientWidth,
    }))
    expect(read.client).toBeGreaterThan(0)
    expect(read.scroll).toBeGreaterThan(read.client)
    expect(read.page).toBeLessThanOrEqual(read.pageClient)
  })

  test(`one Tab focuses the scrolling wrapper, which shows the 2px ring, in the ${theme.label} theme`, async ({
    page,
  }) => {
    await page.setViewportSize({ width: NARROW, height: 800 })
    await openFixture(page, exampleMarkup('scrolling'), { theme })
    await page.keyboard.press('Tab')
    const group = page.getByRole('group', { name: SCROLLING_CAPTION, exact: true })
    await expect(group).toBeFocused()
    const ring = await group.evaluate((element) => {
      const style = getComputedStyle(element)
      return { style: style.outlineStyle, width: style.outlineWidth }
    })
    expect(ring).toEqual({ style: 'solid', width: '2px' })
  })

  test(`Tab does not stop in the basic table in the ${theme.label} theme`, async ({ page }) => {
    await openFixture(page, exampleMarkup('basic'), { theme })
    await page.keyboard.press('Tab')
    const inside = await page.evaluate(
      () => document.querySelector('table')?.contains(document.activeElement) ?? false,
    )
    expect(inside).toBe(false)
    expect(await page.locator('table [tabindex]').count()).toBe(0)
  })
}
