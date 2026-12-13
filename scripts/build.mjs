import { mkdirSync, writeFileSync } from 'node:fs'
import { files, preview, themes } from './artifacts.mjs'

function save(path, content) {
  const target = new URL('../' + path, import.meta.url)
  mkdirSync(new URL('.', target), { recursive: true })
  writeFileSync(target, content)
}

for (const [path, content] of files) save(path, content)
save('dist/preview.html', preview)
for (const [file, theme] of themes)
  console.log('dist/' + file, '(' + theme.css.length + ' CSS characters)')
console.log('dist/studio.html\ndist/preview.html')
