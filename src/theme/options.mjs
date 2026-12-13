// The same keys drive the settings validator, scene catalog and Studio controls.
export const options = {
  scene: { sakura: 'Sakura', winter: 'Winter onsen' },
  hat: { orange: 'Mandarin', beanie: 'Beanie', frog: 'Frog hat', towel: 'Towel' },
  speed: { off: 'Off', slow: 'Slow', normal: 'Normal' },
  accent: {
    '#acbaff': 'Lavender',
    '#f8ae91': 'Peach',
    '#f1a8cd': 'Cherry blossom',
    '#99dbc3': 'Mint',
    '#8acff6': 'Ice',
    '#efce85': 'Honey',
  },
}

export const presets = [
  { file: 'space-capybara-yuzu.json', config: {} },
  { file: 'space-capybara-yuzu-winter.json', config: { scene: 'winter' } },
  {
    file: 'space-capybara-yuzu-beanie.json',
    config: { scene: 'winter', hat: 'beanie' },
    name: 'Space Capybara · Yuzu Winter · Beanie',
  },
]
