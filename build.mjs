import { mkdirSync, writeFileSync } from 'node:fs'
import { files, preview, theme } from './src/export.mjs'

function save(path, content) {
  const target = new URL(path, import.meta.url)
  mkdirSync(new URL('.', target), { recursive: true })
  writeFileSync(target, content)
}

for (const [path, content] of files) save(path, content)
save('dist/preview.html', preview)
console.log('Space Capybara · Yuzu — CSS ' + theme.css.length + ' / 100 000')
for (const path of files.keys()) if (path.startsWith('dist/')) console.log(path)
console.log('dist/preview.html')
