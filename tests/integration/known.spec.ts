import { expect, test } from '@playwright/test'
import { exclusions } from '../ui/known.js'
import { exclusionRows } from './known.data.js'

for (const row of exclusionRows) {
  test(`exclusions returns ${row.title}`, () => {
    expect(exclusions(row.rows, row.theme, row.browser)).toEqual(row.expected)
  })
}
