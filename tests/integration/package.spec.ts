import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { expect, test } from '@playwright/test'
import { ask } from 'charter/core/lib'

const root = join(import.meta.dirname, '../..')

// What the package exists to ship, read from the directories, so a new component is a new row.
const SHIPPED = [
  'tokens.css',
  'zl.css',
  ...readdirSync(join(root, 'css')).map((file) => `css/${file}`),
  ...readdirSync(join(root, 'contract')).map((file) => `contract/${file}`),
].sort()

// npm puts these in every package, whatever `files` says.
const ALWAYS = new Set(['package.json', 'README.md'])

test('the package ships the tokens, the stylesheets and the contract, and nothing else', () => {
  const answer = ask('npm', ['pack', '--dry-run', '--json', '--ignore-scripts'], { cwd: root })
  expect(answer?.status, answer?.stderr).toBe(0)
  const [pack] = JSON.parse(answer?.stdout ?? '') as { files: { path: string }[] }[]

  const files = (pack?.files ?? [])
    .map(({ path }) => path)
    .filter((path) => !ALWAYS.has(path))
    .sort()
  expect(files).toEqual(SHIPPED)
})

for (const path of SHIPPED) {
  test(`@zellige/core/${path} resolves to ${path}`, () => {
    expect(import.meta.resolve(`@zellige/core/${path}`)).toBe(pathToFileURL(join(root, path)).href)
  })
}
