// The build inlines the theme module, catalog and preview in the same scope.
const $ = (selector) => document.querySelector(selector)
const frame = $('iframe')
const storageKey = 'yuzu-studio-v1'
let config = { ...defaults }
try {
  config = settings(JSON.parse(localStorage.getItem(storageKey)))
} catch {}
let pose = 'bath'
let activeTheme
let noticeTimer
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const names = { sakura: 'Сакура', winter: 'Зимний онсен' }
const poses = { bath: 'Онсен', idle: 'Сон', awake: 'Набор', busy: 'Работа', happy: 'Привет' }
const hats = { orange: 'Мандарин', beanie: 'Шапка', frog: 'Лягушка', towel: 'Полотенце' }
const check = '<svg aria-hidden="true"><use href="#check"/></svg>'
const image = (svg) => 'data:image/svg+xml,' + encodeURIComponent(still(svg))
function announce(message) {
  $('#notice').textContent = message
  clearTimeout(noticeTimer)
  noticeTimer = setTimeout(() => ($('#notice').textContent = ''), 3800)
}
function choose(group, key) {
  for (const button of $('#' + group).children)
    button.setAttribute('aria-pressed', String(button.value === key))
}
function options(group, labels, render) {
  for (const [key, text] of Object.entries(labels)) {
    const button = document.createElement('button')
    button.value = key
    button.ariaLabel = text
    button.title = text
    button.innerHTML = render(key, text)
    button.onclick = () => {
      if (group === 'poses') return show(key)
      if (group === 'scene' && pose !== 'bath') show('bath')
      config[group] = key
      update()
    }
    $('#' + group).append(button)
  }
}
function show(next) {
  frame.contentWindow.show(next)
  setPose(next)
}
function setPose(next) {
  pose = next
  choose('poses', pose)
  $('#mode').textContent = reduced.matches
    ? 'Системное уменьшение движения'
    : $('#zoom').ariaPressed === 'true'
      ? 'Крупный план'
      : 'Макет чата'
}
function refreshFrame() {
  const doc = frame.contentDocument
  // The embedded canvas is shorter than a real app window. Use the same
  // illustration, bypassing only the height cutoffs for the main screen.
  doc.querySelector('#theme').textContent = activeTheme.css
    .replace(' and (min-height:440px)', '')
    .replace(/@media\(max-height:750px\)[\s\S]*$/, '')
  doc.documentElement.style.setProperty('--studio-accent', config.accent)
}
function update() {
  activeTheme = makeTheme(catalog, config)
  for (const key of ['scene', 'speed', 'hat', 'accent']) choose(key, config[key])
  $('#sceneName').textContent = names[config.scene]
  $('#weatherLabel').textContent = config.scene === 'winter' ? 'Снегопад' : 'Лепестки сакуры'
  $('#weather').checked = config.weather
  $('#hex').textContent = config.accent.toUpperCase()
  $('#size').value = config.size
  $('#value').textContent = config.size + ' %'
  const length = activeTheme.css.length
  $('#budget').textContent = length.toLocaleString('ru-RU') + ' / 100 000'
  $('meter').value = length
  $('#export').disabled = length > 100000
  $('#hat img').src = catalog.icons[accessoryName('orange', config.scene)]
  const strip = sprite(catalog, config, true)
  $('#poses').style.setProperty('--strip', 'url("' + image(strip) + '")')
  refreshFrame()
  try {
    localStorage.setItem(storageKey, JSON.stringify(config))
  } catch {}
}

$('#logo').src = catalog.icons.logo
options(
  'scene',
  names,
  (key, name) => `<img alt="" src="${image(catalog.scenes[key].clear)}">${check}${name}`,
)
options('hat', hats, (key, name) => `<img alt="" src="${catalog.icons[key]}">${name}`)
options('speed', { off: 'Выкл.', slow: 'Медленно', normal: 'Обычно' }, (_, text) => text)
options(
  'accent',
  Object.fromEntries(
    accents.map((key, i) => [key, ['Лаванда', 'Персик', 'Сакура', 'Мята', 'Лёд', 'Мёд'][i]]),
  ),
  () => check,
)
for (const button of $('#accent').children) button.style.setProperty('--color', button.value)
options(
  'poses',
  poses,
  (key, text) =>
    `<span class="pose" style="--x:${Object.keys(poses).indexOf(key) * 25}%"></span>${text}`,
)
$('#weather').onchange = (e) => {
  config.weather = e.target.checked
  if (pose !== 'bath') show('bath')
  update()
}
$('#size').oninput = (e) => {
  config.size = e.target.valueAsNumber
  if ($('#zoom').ariaPressed === 'true') $('#zoom').click()
  if (pose === 'bath') show('idle')
  update()
}
$('#restore').onclick = () => {
  config = { ...defaults }
  if ($('#zoom').ariaPressed === 'true') $('#zoom').click()
  update()
  show('bath')
  announce('Восстановлены настройки исходной темы')
}
$('#zoom').onclick = () => {
  const zoom = $('#zoom').ariaPressed !== 'true'
  $('#zoom').ariaPressed = String(zoom)
  $('#zoom').ariaLabel = $('#zoom').title = zoom ? 'Вернуться к макету чата' : 'Крупный план'
  frame.contentDocument.body.classList.toggle('zoom', zoom)
  setPose(pose)
}
$('#export').onclick = () => {
  const link = document.createElement('a')
  link.download = 'space-capybara-yuzu' + (config.scene === 'winter' ? '-winter' : '') + '.json'
  link.href = URL.createObjectURL(
    new Blob([JSON.stringify(activeTheme, null, 2)], { type: 'application/json' }),
  )
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 30000)
  announce('Импортируйте JSON в настройках оформления T3 Code')
}
reduced.onchange = () => setPose(pose)
frame.onload = () => {
  const doc = frame.contentDocument
  const observer = new MutationObserver(() =>
    setPose(doc.querySelector('[aria-pressed="true"]').dataset.pose),
  )
  observer.observe(doc.querySelector('nav'), {
    attributes: true,
    subtree: true,
    attributeFilter: ['aria-pressed'],
  })
  update()
  setPose('bath')
}
frame.srcdoc = mockup
