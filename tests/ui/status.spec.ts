import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { expect, test } from '@playwright/test'
import { THEMES } from '../../playground/themes'
import { openFixture } from './fixture'
import { openPlayground } from './playground'
import { LOADING_DISPLAY, LOADING_FACTS } from './status.data'

const [theme] = THEMES
if (!theme) throw new Error('The playground has no theme')

// Loading is the native element for the `status` role: an `output`, with no `role` attribute.
test('Loading is the one status, an output with no role attribute', async ({ page }) => {
  await openPlayground(page, theme, 'status')
  const loading = page.getByRole('status')
  await expect(loading).toHaveCount(1)

  const read = await loading.evaluate((el) => ({
    tagName: el.tagName,
    'role attribute': el.getAttribute('role'),
    text: el.textContent?.trim() ?? null,
  }))
  for (const { name, expected } of LOADING_FACTS) {
    expect.soft(read[name as keyof typeof read], name).toBe(expected)
  }
})

// The playground lays examples out in a flex container, which blockifies `inline-flex`, so
// the contract's own markup is read on a page with no flex parent.
test('Loading is display inline-flex outside a flex parent', async ({ page }) => {
  const html = readFileSync(join(import.meta.dirname, '../../contract/status.html'), 'utf8')
  const markup = /<!-- example: loading -->\s*([\s\S]*?)(?=\n<!-- example:|$)/.exec(html)?.[1]
  if (!markup) throw new Error('contract/status.html has no loading example')
  await openFixture(page, markup, { theme })
  await expect(page.getByRole('status')).toHaveCSS('display', LOADING_DISPLAY)
})
