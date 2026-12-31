// The cases `table.spec.ts` reads.

/** The examples of contract/table.html, in the order the file writes them. */
export const EXAMPLES: string[] = ['basic', 'figures', 'compact', 'scrolling']

export interface TableRow {
  example: string
  /** The caption, which is the table's accessible name. */
  caption: string
  columns: string[]
  /** Row headings; empty when the body has none. */
  rows: string[]
  /** The column headings that carry `zl-table__figure`. */
  figures: string[]
}

export const TABLES: TableRow[] = [
  {
    example: 'basic',
    caption: 'Cabin bookings',
    columns: ['Cabin', 'Guest', 'Arrival'],
    rows: [],
    figures: [],
  },
  {
    example: 'figures',
    caption: 'Cost by cabin',
    columns: ['Cabin', 'Nights', 'Cost'],
    rows: ['North', 'South', 'East'],
    figures: ['Nights', 'Cost'],
  },
  {
    example: 'compact',
    caption: 'Cost by cabin, compact',
    columns: ['Cabin', 'Nights', 'Cost'],
    rows: ['North', 'South', 'East'],
    figures: ['Nights', 'Cost'],
  },
  {
    example: 'scrolling',
    caption: 'Requirements by team',
    columns: ['Requirement', 'Description', 'Responsible', 'Milestone', 'Estimate (days)'],
    rows: [],
    figures: ['Estimate (days)'],
  },
]

/** The caption of the example the wrapper names. */
export const SCROLLING_CAPTION = 'Requirements by team'

/** What a cell computes, in px, against the tokens the spec names. */
export const PADDING = {
  basic: { block: '--zl-space-2', inline: '--zl-space-3' },
  compact: { block: '--zl-space-1', inline: '--zl-space-2' },
} as const

export const NARROW = 360

/** What each part of a table must compute the same inside prose as outside it. */
export const SAME_IN_PROSE: string[] = [
  'margin',
  'padding',
  'borderWidth',
  'borderStyle',
  'borderColor',
  'backgroundColor',
  'color',
  'fontSize',
  'fontWeight',
  'textAlign',
  'verticalAlign',
  'overflowWrap',
]
