import type { PlaywrightWorkerOptions } from '@playwright/test'

// Accessibility failures that are known and not yet fixed. Each row is left out of the scan for
// one selector, in one theme and one browser, never for the suite. Each row names its ZLC task on
// the board. A failure seen in two browsers is two rows. Fixing one deletes its row in the commit
// that fixes it.
export interface KnownFailure {
  theme: string
  selector: string
  task: `ZLC-${number}`
  browser: PlaywrightWorkerOptions['browserName']
}

export const KNOWN: readonly KnownFailure[] = []

// The selectors to leave out of one theme's scan in one browser, in row order.
export function exclusions(
  rows: readonly KnownFailure[],
  theme: string,
  browser: PlaywrightWorkerOptions['browserName'],
): string[] {
  return rows
    .filter((row) => row.theme === theme && row.browser === browser)
    .map((row) => row.selector)
}
