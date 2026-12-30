import { expect, test, type Page } from '@playwright/test'
import { THEMES } from '../../playground/themes'
import { openFixture } from './fixture'
import { openPlayground } from './playground'
import { EXAMPLE, MARKED, TABS, UNMARKED, WIDTHS } from './tabs.data'

// WebKit renders at a device scale factor of 2, so edges are compared to within a pixel.
const TOLERANCE = 1

const fixture = `<div class="zl-tabs"><div class="zl-tabs__list" role="tablist" aria-label="Card">${TABS.map(
  (tab, index) =>
    `<button type="button" class="zl-tabs__tab" role="tab" aria-selected="${index === 0}">${tab}</button>`,
).join('')}</div></div>`

// A token resolved to the value it computes to, through a probe in the same place.
const resolve = (page: Page, property: 'color' | 'height', token: string) =>
  page.evaluate(
    ([prop, name]) => {
      const probe = document.createElement('span')
      probe.style.setProperty(prop!, `var(${name})`)
      probe.style.display = 'block'
      document.body.append(probe)
      const value = getComputedStyle(probe).getPropertyValue(prop!)
      probe.remove()
      return value
    },
    [property, token],
  )

for (const theme of THEMES) {
  for (const { name, width, rows } of WIDTHS) {
    test(`seven tabs at ${width}px (${name}) ${rows === 'one' ? 'sit on one row' : 'wrap without overflow'} in the ${theme.label} theme`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 800 })
      await openFixture(page, fixture, { theme })

      const tap = parseFloat(await resolve(page, 'height', '--zl-tap'))
      const read = await page.evaluate(() => {
        const list = document.querySelector('.zl-tabs__list')!
        const box = (element: Element) => {
          const { left, right, top, bottom, height } = element.getBoundingClientRect()
          return { left, right, top, bottom, height }
        }
        return {
          page: {
            scroll: document.documentElement.scrollWidth,
            client: document.documentElement.clientWidth,
          },
          list: { scroll: list.scrollWidth, client: list.clientWidth, box: box(list) },
          tabs: [...list.querySelectorAll('[role=tab]')].map(box),
        }
      })

      if (rows === 'one') {
        for (const tab of read.tabs) expect(tab.top).toBeCloseTo(read.tabs[0]!.top, 1)
        return
      }
      expect(read.page.scroll).toBeLessThanOrEqual(width)
      expect(read.list.scroll).toBeLessThanOrEqual(read.list.client)
      for (const tab of read.tabs) {
        expect(tab.left).toBeGreaterThanOrEqual(read.list.box.left - TOLERANCE)
        expect(tab.right).toBeLessThanOrEqual(read.list.box.right + TOLERANCE)
        expect(tab.height).toBeGreaterThanOrEqual(tap - TOLERANCE)
      }
      // Rows, by distinct tops; each row starts at or below the one above, less the 1px overlap.
      const tops = [...new Set(read.tabs.map((tab) => Math.round(tab.top)))].sort((a, b) => a - b)
      expect(tops.length).toBeGreaterThanOrEqual(2)
      let previousBottom = 0
      tops.forEach((top, index) => {
        const row = read.tabs.filter((tab) => Math.round(tab.top) === top)
        if (index > 0) {
          expect(Math.min(...row.map((tab) => tab.top))).toBeGreaterThanOrEqual(
            previousBottom - 1 - TOLERANCE,
          )
        }
        previousBottom = Math.max(...row.map((tab) => tab.bottom))
      })
    })
  }
}

const example = (page: Page) =>
  page.locator('.playground__example', {
    has: page.getByRole('heading', { name: EXAMPLE, exact: true }),
  })

for (const theme of THEMES) {
  test(`the marked tab is named by its words and drawn as a warning dot in the ${theme.label} theme`, async ({
    page,
  }) => {
    await openPlayground(page, theme, 'tabs')

    const marked = example(page).getByRole('tab', { name: MARKED, exact: true })
    await expect(marked).toHaveCount(1)
    await expect(marked).toHaveAttribute('aria-selected', 'false')
    await expect(marked.locator('.zl-tabs__mark')).toHaveCount(1)
    await expect(example(page).getByRole('tab', { name: UNMARKED, exact: true })).toHaveCount(1)
    await expect(example(page).getByRole('tab', { name: UNMARKED, exact: true })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await expect(page.getByRole('tab', { name: 'Approvals', exact: true })).toHaveCount(0)

    const warning = await resolve(page, 'color', '--zl-warning')
    const read = await marked.evaluate((tab) => {
      const mark = tab.querySelector('.zl-tabs__mark')!
      const box = mark.getBoundingClientRect()
      const style = getComputedStyle(mark)
      const text = [...tab.childNodes].find((node) => node.nodeType === Node.TEXT_NODE)!
      const range = document.createRange()
      range.selectNodeContents(text)
      const rects = [...range.getClientRects()]
      const textEnd = Math.max(...rects.map((rect) => rect.right))
      return {
        background: style.backgroundColor,
        width: box.width,
        height: box.height,
        radius: parseFloat(style.borderTopLeftRadius),
        gap: box.left - textEnd,
        margin: parseFloat(style.marginInlineStart),
      }
    })
    expect(read.background).toBe(warning)
    for (const side of [read.width, read.height]) {
      expect(side).toBeGreaterThanOrEqual(8 - 0.5)
      expect(side).toBeLessThanOrEqual(12 + 0.5)
    }
    expect(read.radius).toBeGreaterThanOrEqual(Math.min(read.width, read.height) / 2 - 0.5)
    expect(read.gap).toBeGreaterThanOrEqual(8 - TOLERANCE)
    // The gap comes from the mark's margin, not from the space character alone.
    expect(read.margin).toBeGreaterThanOrEqual(8)
  })
}

test('the playground lists the tab-with-mark example', async ({ page }) => {
  await openPlayground(page, THEMES[0]!, 'tabs')
  await expect(example(page)).toHaveCount(1)
})
