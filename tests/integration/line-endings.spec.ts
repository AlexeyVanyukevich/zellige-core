import { join } from 'node:path'
import { expect, test } from '@playwright/test'
import { ask } from 'charter/core/lib'

const root = join(import.meta.dirname, '../..')

// Git's view of each tracked path: the index and the attributes, never the files on disk.
test('every tracked file is checked out with LF and committed without CRLF', () => {
  const answer = ask('git', ['ls-files', '--eol', '-z'], { cwd: root })
  expect(answer?.status, answer?.stderr).toBe(0)

  // One record per path: `i/<ends> w/<ends> attr/<attributes>`, a tab, then the path.
  const records = (answer?.stdout ?? '').split('\0').filter((record) => record !== '')
  expect(records.length).toBeGreaterThan(0)

  const wrong = records.flatMap((record) => {
    const tab = record.indexOf('\t')
    const [info, path] = [record.slice(0, tab), record.slice(tab + 1)]
    const lf = /attr\/.*\beol=lf\b/.test(info)
    const committedCrlf = /^i\/(crlf|mixed)\b/.test(info)
    return lf && !committedCrlf ? [] : [path]
  })
  expect(wrong).toEqual([])
})
