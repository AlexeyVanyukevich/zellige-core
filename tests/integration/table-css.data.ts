// The cases `table-css.spec.ts` reads: sample stylesheets and the problems its reader reports.

export interface CssRow {
  title: string
  css: string
  /** Substrings, one per expected problem; empty when the sample is clean. */
  problems: string[]
}

const OPEN = '@layer zl.tokens, zl.base, zl.components;\n'

export const CSS_ROWS: CssRow[] = [
  {
    title: 'a rooted class rule',
    css: `${OPEN}@layer zl.components { .zl-table { inline-size: 100%; } }`,
    problems: [],
  },
  {
    title: 'a rooted rule with :is(th, td), whose comma is not a selector separator',
    css: `${OPEN}@layer zl.components { .zl-table > tbody > tr > :is(th, td) { padding: 0; } }`,
    problems: [],
  },
  {
    title: 'two rooted selectors in one list',
    css: `${OPEN}@layer zl.components { .zl-table__caption,\n.zl-table__scroll { margin: 0; } }`,
    problems: [],
  },
  {
    title: 'a bare th rule',
    css: `${OPEN}@layer zl.components { th { font-weight: 600; } }`,
    problems: ['th'],
  },
  {
    title: 'a bare table rule',
    css: `${OPEN}@layer zl.components { table { border-collapse: collapse; } }`,
    problems: ['table'],
  },
  {
    title: 'a rooted selector followed by a bare caption in the same list',
    css: `${OPEN}@layer zl.components { .zl-table, caption { margin: 0; } }`,
    problems: ['caption'],
  },
  {
    title: 'a selector rooted in another class',
    css: `${OPEN}@layer zl.components { .zl-prose td { margin: 0; } }`,
    problems: ['.zl-prose td'],
  },
  {
    title: '!important',
    css: `${OPEN}@layer zl.components { .zl-table { color: red !important; } }`,
    problems: ['!important'],
  },
  {
    title: 'outline: none',
    css: `${OPEN}@layer zl.components { .zl-table__scroll { outline: none; } }`,
    problems: ['outline: none'],
  },
  {
    title: 'a comment holding a bare selector',
    css: `${OPEN}@layer zl.components { /* th { color: red } */ .zl-table { margin: 0; } }`,
    problems: [],
  },
  {
    title: 'a rule outside zl.components',
    css: `${OPEN}.zl-table { margin: 0; }`,
    problems: ['outside'],
  },
  {
    title: 'a file without the layer statement',
    css: '@layer zl.components { .zl-table { margin: 0; } }',
    problems: ['statement'],
  },
]

export interface SpecificityRow {
  selector: string
  /** [ids, classes and attributes and pseudo-classes, elements] */
  specificity: [number, number, number]
}

export const SPECIFICITY_ROWS: SpecificityRow[] = [
  { selector: '.zl-table', specificity: [0, 1, 0] },
  { selector: '.zl-table > tbody > tr > .zl-table__figure', specificity: [0, 2, 2] },
  { selector: '.zl-table > tbody > tr > :is(th, td)', specificity: [0, 1, 3] },
  { selector: '.zl-table > tbody > tr > th[scope="row"]', specificity: [0, 2, 3] },
  { selector: ':where(.zl-prose) th', specificity: [0, 0, 1] },
]
