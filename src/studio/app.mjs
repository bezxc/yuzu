export function mountStudio(engine, catalog, { icons, mockup }) {
  const { defaults, settings, compose, still, sprite, accessoryName, cssLimit, chatSize } = engine
  const { options: choices, states } = catalog
  const $ = (selector) => document.querySelector(selector)
  const frame = $('iframe')
  const storageKey = 'yuzu-studio-v1'
  let config = { ...defaults }
  try {
    config = settings(JSON.parse(localStorage.getItem(storageKey)))
  } catch {}
  let pose = 'bath'
  let stripKey
  let activeTheme
  let noticeTimer
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const poseNames = { bath: 'Onsen', idle: 'Sleep', awake: 'Typing', busy: 'Work', happy: 'Wave' }
  const poses = Object.fromEntries(states.map((key) => [key, poseNames[key]]))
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
  function replay() {
    // Let Studio replay a settled pose without reloading the iframe.
    for (const animation of frame.contentDocument.getAnimations()) {
      if (animation.animationName?.startsWith('yuzu-') && animation.playState === 'finished')
        animation.play()
    }
  }
  function show(next) {
    frame.contentWindow.show(next)
    if (config.speed === 'auto') replay()
  }
  function setPose(next) {
    pose = next
    choose('poses', pose)
    $('#mode').textContent = reduced.matches
      ? 'Reduced motion'
      : $('#zoom').ariaPressed === 'true'
        ? 'Close-up'
        : 'Chat preview'
  }
  function save(theme) {
    activeTheme = theme
    const length = activeTheme.css.length
    $('#budget').textContent =
      length.toLocaleString('en-US') + ' / ' + cssLimit.toLocaleString('en-US')
    $('meter').value = length
    $('#export').disabled = length > cssLimit
    try {
      localStorage.setItem(storageKey, JSON.stringify(config))
    } catch {}
  }

  function update() {
    const { theme, previewCss } = compose(config)
    save(theme)
    for (const key of ['scene', 'speed', 'hat', 'accent']) choose(key, config[key])
    $('#rest').hidden = config.speed !== 'auto'
    $('#sceneName').textContent = choices.scene[config.scene]
    $('#weatherLabel').textContent = config.scene === 'winter' ? 'Snowfall' : 'Falling petals'
    $('#weather').checked = config.weather
    $('#hex').textContent = config.accent.toUpperCase()
    $('#size').value = config.size
    $('#value').textContent = config.size + '%'
    const nextStrip = accessoryName(config.hat, config.scene)
    if (nextStrip !== stripKey) {
      stripKey = nextStrip
      $('#poses').style.setProperty('--strip', 'url("' + image(sprite(config, 'static')) + '")')
    }
    $('#hat img').src = icons[accessoryName('orange', config.scene)]
    const doc = frame.contentDocument
    doc.documentElement.style.removeProperty('--capy-size')
    doc.querySelector('#theme').textContent = previewCss()
    if (config.speed === 'auto') replay()
  }

  $('#logo').src = icons.logo
  options('scene', choices.scene, (key, name) => {
    const { clear, landscape } = catalog.scenes[key]
    return `<img alt="" src="${image(clear)}" style='background-image:url("${image(landscape)}")'>${check}${name}`
  })
  options('hat', choices.hat, (key, name) => `<img alt="" src="${icons[key]}">${name}`)
  options('speed', choices.speed, (_, text) => text)
  options('accent', choices.accent, () => check)
  for (const button of $('#accent').children) button.style.setProperty('--color', button.value)
  options(
    'poses',
    poses,
    (key, text) => `<span class="pose" style="--x:${states.indexOf(key) * 25}%"></span>${text}`,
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
    $('#value').textContent = config.size + '%'
    frame.contentDocument.documentElement.style.setProperty('--capy-size', chatSize(config.size))
  }
  $('#size').onchange = () => save(compose(config).theme)
  $('#restore').onclick = () => {
    config = { ...defaults }
    if ($('#zoom').ariaPressed === 'true') $('#zoom').click()
    update()
    show('bath')
    announce('Default settings restored')
  }
  $('#zoom').onclick = () => {
    const zoom = $('#zoom').ariaPressed !== 'true'
    $('#zoom').ariaPressed = String(zoom)
    $('#zoom').ariaLabel = $('#zoom').title = zoom ? 'Back to chat preview' : 'Show close-up'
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
    announce('Import the JSON in T3 Code’s appearance settings')
  }
  reduced.onchange = () => setPose(pose)
  frame.onload = () => {
    const doc = frame.contentDocument
    doc.addEventListener('yuzu:pose', (event) => setPose(event.detail))
    update()
    setPose('bath')
  }
  frame.srcdoc = mockup
}
