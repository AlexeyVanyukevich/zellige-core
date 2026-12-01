import type { PlaywrightWorkerOptions } from '@playwright/test'
import type { KnownFailure } from '../ui/known.js'

type BrowserName = PlaywrightWorkerOptions['browserName']

export interface ExclusionRow {
  title: string
  rows: readonly KnownFailure[]
  theme: string
  browser: BrowserName
  expected: string[]
}

export const exclusionRows: ExclusionRow[] = [
  { title: 'no rows', rows: [], theme: 'light', browser: 'chromium', expected: [] },
  {
    title: 'a theme and browser match',
    rows: [{ theme: 'light', selector: '.a', task: 'ZLC-1', browser: 'chromium' }],
    theme: 'light',
    browser: 'chromium',
    expected: ['.a'],
  },
  {
    title: 'the theme matches but the browser does not',
    rows: [{ theme: 'light', selector: '.a', task: 'ZLC-1', browser: 'webkit' }],
    theme: 'light',
    browser: 'chromium',
    expected: [],
  },
  {
    title: 'the browser matches but the theme does not',
    rows: [{ theme: 'dark', selector: '.a', task: 'ZLC-1', browser: 'chromium' }],
    theme: 'light',
    browser: 'chromium',
    expected: [],
  },
  {
    title: 'several rows, only some match, in row order',
    rows: [
      { theme: 'light', selector: '.c', task: 'ZLC-3', browser: 'chromium' },
      { theme: 'dark', selector: '.b', task: 'ZLC-2', browser: 'chromium' },
      { theme: 'light', selector: '.a', task: 'ZLC-1', browser: 'chromium' },
      { theme: 'light', selector: '.d', task: 'ZLC-4', browser: 'webkit' },
    ],
    theme: 'light',
    browser: 'chromium',
    expected: ['.c', '.a'],
  },
  {
    title: 'one selector listed for two browsers is returned for each',
    rows: [
      { theme: 'light', selector: '.a', task: 'ZLC-1', browser: 'chromium' },
      { theme: 'light', selector: '.a', task: 'ZLC-1', browser: 'webkit' },
    ],
    theme: 'light',
    browser: 'webkit',
    expected: ['.a'],
  },
  {
    title: 'one selector listed for two browsers, the other browser',
    rows: [
      { theme: 'light', selector: '.a', task: 'ZLC-1', browser: 'chromium' },
      { theme: 'light', selector: '.a', task: 'ZLC-1', browser: 'webkit' },
    ],
    theme: 'light',
    browser: 'chromium',
    expected: ['.a'],
  },
]

// Values the type must refuse: each directive sits on the line tsc reports, and tsc fails on a
// directive that suppresses nothing. Nothing reads this array at run time.
export const INVALID_ROWS: readonly KnownFailure[] = [
  {
    theme: 'light',
    selector: '.a',
    // @ts-expect-error a task is a ZLC key, not a number
    task: 27,
    browser: 'chromium',
  },
  {
    theme: 'light',
    selector: '.a',
    // @ts-expect-error a task is a ZLC key, not a numeric string
    task: '27',
    browser: 'chromium',
  },
  {
    theme: 'light',
    selector: '.a',
    // @ts-expect-error a task of another project is refused
    task: 'CHR-3',
    browser: 'chromium',
  },
  {
    theme: 'light',
    selector: '.a',
    task: 'ZLC-1',
    // @ts-expect-error safari is not a Playwright browser
    browser: 'safari',
  },
  // @ts-expect-error a row needs a browser
  { theme: 'light', selector: '.a', task: 'ZLC-1' },
]
