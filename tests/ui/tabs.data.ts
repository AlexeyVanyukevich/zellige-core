// The cases `tabs.spec.ts` reads.

/** The tabs of the seven-tab fixture, the width a consuming application needs at 360 px. */
export const TABS: string[] = ['Spec', 'Plan', 'Approvals', 'Proposals', 'Activity', 'Cost', 'PR']

export interface WidthRow {
  name: string
  width: number
  /** Whether the tabs must sit on one row or on more than one. */
  rows: 'one' | 'several'
}

export const WIDTHS: WidthRow[] = [
  { name: 'narrow', width: 360, rows: 'several' },
  { name: 'wide', width: 1280, rows: 'one' },
]

export const MARKED = 'Approvals waiting for you'
export const UNMARKED = 'Spec'
export const EXAMPLE = 'tab with mark'
