<h1 align="center">
  <img src="assets/cover.svg" width="100%" alt="Yuzu, a capybara for T3 Code, wearing a red beanie in a snowy hot spring">
</h1>

<p align="center">
  A dark theme for <strong>T3 Code</strong> with a little capybara who keeps you company while you code.
</p>

<p align="center">
  <a href="#install-a-theme"><strong>Install a theme</strong></a>
  &nbsp; · &nbsp;
  <a href="https://bezxc.github.io/yuzu/"><strong>Open Yuzu Studio</strong></a>
  &nbsp; · &nbsp;
  <a href="#development">Build from source</a>
</p>

## Install a theme

Pick a preset below. **Winter Beanie** is the one in the banner.

| Preset | At the hot spring | Theme file |
| --- | --- | --- |
| 🌸 **Sakura** | Cherry blossoms drift past the bathhouse. Yuzu balances a mandarin on his head. | [Sakura JSON](dist/space-capybara-yuzu.json) |
| ❄️ **Winter** | Snow settles on the rooftops and on the mandarin. Look for the snow rabbit. | [Winter JSON](dist/space-capybara-yuzu-winter.json) |
| 🧶 **Winter Beanie** | Same snowy evening, this time with a red knit hat. | [Beanie JSON](dist/space-capybara-yuzu-beanie.json) |

1. Open a JSON file above and click **Download raw file** (↓) on GitHub.
2. In T3 Code, open the appearance settings, import the JSON, and select the theme in **dark mode**.
3. Start a new chat to visit the onsen, a Japanese hot spring.

Each JSON includes the colors, styles, and artwork. Once imported, Yuzu works offline.

## Meet Yuzu

<p align="center">
  <img src="assets/strip.svg" width="700" alt="Yuzu soaking, napping, waking up, working in glasses, and waving">
</p>

Yuzu moves from the hot spring to the edge of your message box. Leave it empty and he dozes off. Hover to get a wave, start typing to wake him up, or send a prompt to see him put on his glasses while the agent works.

Watch his whiskers twitch when he sniffs. His paws tap in turn as he works, and you can see the pads on his raised paw when he waves. A blink hides the switch between poses. If you prefer a quieter companion, Yuzu follows your system’s **Reduced Motion** setting and keeps all five poses.

## Yuzu Studio

[**Open Yuzu Studio in your browser**](https://bezxc.github.io/yuzu/) · [Offline version](dist/studio.html) · [View the source](src/studio/app.mjs)

Customize Yuzu in your browser, then click **Download theme** and import the JSON in T3 Code. The preview and export run on your device.

[![Yuzu Studio showing the Sakura scene, five poses, accessory picker, animation controls, and accent colors](assets/studio-en.png)](https://bezxc.github.io/yuzu/)

- **Set the scene.** Choose cherry blossoms or winter snow and toggle the falling petals or flakes.
- **Dress Yuzu.** Try the mandarin, knit hat, frog hat, or folded bath towel. Click a pose and use the expand button for a closer look.
- **Tune the theme.** Pick one of six accent colors, adjust Yuzu’s size above the message box, and slow down or turn off the animation.

Click **Reset** to return to Sakura. Your browser remembers your choices when local storage is available.

**Prefer to work offline?** Open the [standalone editor file](dist/studio.html) on GitHub, click **Download raw file** (↓), then open `studio.html` in your browser.

## Development

Use **Node.js 20+** and npm. The build and tests use only built-in Node.js modules.

```sh
git clone https://github.com/bezxc/yuzu.git
cd yuzu
npm run build
npm test
```

Open `dist/studio.html` to customize the theme or `dist/preview.html` to test typing and pose changes in a mock chat. On macOS, `npm run studio` and `npm run preview` build and open the corresponding page.

Run `npm run budget` to see how much CSS each preset uses and which combination of Studio settings takes the most space. The report counts the encoded scene and character separately for animated and reduced motion.

Run `npm run perf` with Google Chrome installed to compare Winter Beanie, its static version and the base theme. Set `CHROME_PATH` if Chrome is outside its default location. To compare with an earlier export, run `npm run perf -- /path/to/previous-beanie.json`. Use a trusted local theme file.

The benchmark uses a temporary Chrome profile and the mock chat. It reports the median of three five-second samples per pose after warm-up, alternating the order. CPU includes Chrome processes present at both ends of a sample (100% is one logical core). Main thread measures the fraction of time the page spends executing tasks. Compare runs on the same machine under similar conditions. These numbers describe the preview only.

For a faster edit cycle, run `npm run dev` and refresh the page after each rebuild.

## Project structure

| Directory | Responsibility |
| --- | --- |
| [`src/art/character/`](src/art/character/) | The [model](src/art/character/model.mjs), [accessories](src/art/character/accessories.mjs), and [pose animation](src/art/character/actor.mjs) |
| [`src/art/scenes/`](src/art/scenes/) | The [onsen](src/art/scenes/onsen.mjs) and its [winter layers](src/art/scenes/winter.mjs) |
| [`src/art/`](src/art/) | Shared [SVG helpers](src/art/svg.mjs) and the [README cover](src/art/cover.mjs) |
| [`src/theme/`](src/theme/) | The [theme engine](src/theme/engine.mjs), [options and presets](src/theme/options.mjs), [styles](src/theme/styles.mjs), [T3 Code selectors](src/theme/selectors.mjs), and [base theme](src/theme/base/) |
| [`src/studio/`](src/studio/) | The editor, its controls, and styles for the embedded preview |
| [`src/preview/`](src/preview/) | The mock chat shared by Studio and the standalone preview |
| [`scripts/`](scripts/) | The [asset catalog](scripts/catalog.mjs), [HTML assembly](scripts/pages.mjs), [generated files](scripts/artifacts.mjs), and [build command](scripts/build.mjs) |
| [`test/`](test/) | Checks for the theme, Studio, and published files |

To add a preset, edit [`options.mjs`](src/theme/options.mjs). To change how Yuzu reacts to chat activity, start with [`selectors.mjs`](src/theme/selectors.mjs).

<details>
<summary><strong>How the animation and preview work</strong></summary>

The [sprite strip](assets/strip.svg) contains five 180 × 156 cells in the order defined by `states`. The static theme and Studio thumbnails use the same layout.

The animated theme uses a dedicated SVG for Yuzu in the onsen. The four chat poses share a separate strip that stacks the active pose, a half-blink and a shared closed-eye frame vertically. The image scales to fit its height. CSS varies the transparent space on its right so [SVG media queries](src/art/character/frames.mjs) can select a pose without drawing the other three. The width changes 140 ms into a 420 ms gesture, while Yuzu’s eyes are closed. Keep that timing aligned if you change the keyframes.

The streaming indicator clips the original rotating gradient to a one-pixel border. Browsers without `background-clip: border-area` keep the original mask.

Studio uses the same theme generator as the build. Its smaller preview bypasses the window-height rules that hide the onsen in short T3 Code windows. The exported theme keeps those rules.

</details>

Edit the sources in [`src/`](src/), then run `npm run build` and `npm test`. Commit the regenerated SVGs, preset JSON files, and standalone Studio alongside your changes. The tests check the generated files, SVG references, reduced motion, and the 100,000-character CSS limit. The mock chat stays local.

### GitHub Pages

The [publishing workflow](.github/workflows/pages.yml) builds and tests Studio on changes to the editor or build on `main`. It copies `dist/studio.html` to `index.html` on the `gh-pages` branch. GitHub Pages serves the root of that branch. To rebuild the site manually, run **Publish Yuzu Studio** from the Actions tab.

## Credits and license

Yuzu builds on [Space Black by mako](https://github.com/mako-code/t3code-themes). Each exported theme includes the [original MIT notice](src/theme/base/LICENSE-Base.txt).

Released under the [MIT License](LICENSE).
