import { test } from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { files, preview } from '../scripts/artifacts.mjs'

const root = new URL('../', import.meta.url)
const read = (path) => readFileSync(new URL(path, root), 'utf8')

test('Published files match the source build', () => {
  for (const [path, content] of files) {
    const saved = read(path)
    assert.ok(saved === content, 'Run npm run build to refresh ' + path)
  }
})

test('Studio, the chat preview and documentation use English', () => {
  const studio = files.get('dist/studio.html')
  for (const html of [studio, preview]) {
    assert.match(html, /<html lang="en"/)
    assert.match(html, /Download theme/)
    assert.doesNotMatch(html, /\/\* [A-Z_]+ \*\//)
  }
  for (const text of [studio, preview, read('README.md'), read('AGENTS.md')]) {
    assert.doesNotMatch(text, /\p{Script=Cyrillic}/u)
  }
})

test('Local documentation links and image paths resolve', () => {
  for (const document of ['README.md', 'AGENTS.md']) {
    for (const [, target] of read(document).matchAll(/(?:\]\(|(?:href|src)=")([^")]+)/g)) {
      if (/^(https?:|#)/.test(target)) continue
      assert.ok(existsSync(new URL(target.split('#')[0], root)), document + ' → ' + target)
    }
  }
})
