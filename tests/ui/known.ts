import type { PlaywrightWorkerOptions } from '@playwright/test'

// Accessibility failures that are known and not yet fixed. Each row is left out of the scan for
// one selector, in one theme and one browser, never for the suite. `reason` states in words what
// fails. It may mention a GitHub issue number when one has been raised, and never a task key. A
// failure seen in two browsers is two rows. Fixing a failure deletes its row in the commit that
// fixes it.
export interface KnownFailure {
  theme: string
  selector: string
  reason: string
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
