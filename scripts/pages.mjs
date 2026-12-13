import { readFileSync } from 'node:fs'
import { paint } from '../src/art/character/model.mjs'
import { svg } from '../src/art/svg.mjs'
import { still } from '../src/theme/engine.mjs'

const source = (path) => readFileSync(new URL('../src/' + path, import.meta.url), 'utf8')

// Resolve each placeholder once. Embedded CSS, JS and JSON must stay literal.
function page(file, slots) {
  return source(file).replace(/\/\* ([A-Z_]+) \*\//g, (_, key) => {
    if (!Object.hasOwn(slots, key)) throw new Error('Unknown template slot ' + key + ' in ' + file)
    return slots[key]
  })
}

export function previewPage(css, embedded = false) {
  return page('preview/index.html', {
    YUZU_THEME: css,
    PREVIEW_CSS: source('preview/preview.css'),
    PREVIEW_SCRIPT: source('preview/preview.js'),
    STAGE_CSS: embedded ? source('studio/stage.css') : '',
  })
}

function icon(part, bounds) {
  const artwork = svg(bounds, '<defs>' + paint + '</defs>' + part)
  return 'data:image/svg+xml,' + encodeURIComponent(still(artwork))
}

// Escape the nested preview's script tags before embedding them in the outer module.
const inlineData = (value) => JSON.stringify(value).replaceAll('<', '\\u003c')

export function studioPage(catalog) {
  const icons = Object.fromEntries(
    Object.entries(catalog.accessories).map(([name, part]) => [name, icon(part, '-40 -44 80 54')]),
  )
  icons.logo = icon(catalog.accessories.orange, '-24 -43 48 48')
  return page('studio/index.html', {
    STUDIO_ICON: icons.logo,
    STUDIO_CSS: source('studio/studio.css'),
    THEME_MODULE: source('theme/engine.mjs'),
    STUDIO_MODULE: source('studio/app.mjs'),
    STUDIO_DATA: `const catalog = ${inlineData(catalog)}
const studioData = ${inlineData({ icons, mockup: previewPage('', true) })}`,
  })
}
