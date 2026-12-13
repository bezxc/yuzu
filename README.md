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

Yuzu pairs an ink-blue canvas with warm text and a honey accent. A fine border around the composer pulses when the agent starts working, and a small star marks the end of the streaming reply. Each JSON includes the interface colors, styles, and artwork. Once imported, Yuzu works offline.

## Meet Yuzu

<p align="center">
  <img src="assets/strip.svg" width="700" alt="Yuzu soaking, napping, waking up, working in glasses, and waving">
</p>

Yuzu moves from the hot spring to the edge of your message box. Leave it empty and he dozes off. Hover to get a wave, start typing to wake him up, or send a prompt to see him put on his glasses while the agent works.

Watch his whiskers twitch when he sniffs. As he dozes off, he covers a yawn with one paw. A little bubble grows on his nose, wobbles, and pops. Try typing with the **Mandarin** accessory selected. If the fruit rolls off his head, Yuzu catches it and tosses it back up.

While he works, his paws tap in turn until his glasses slip. He pauses to nudge them back up, blinks, and gets back to typing. Look for the pads on his raised paw when he waves. A blink hides the switch between poses. If you prefer a quieter companion, Yuzu follows your system’s **Reduced Motion** setting and keeps all five poses.

The presets use **Auto**. Each new pose plays at full speed for 12 seconds, then rests on a still frame until the pose changes. The hot spring settles too. During a long reply, the border and star stay visible after their initial pulses. Choose **Normal** in Studio for continuous motion, **Slow** for longer loops, or **Off** for still poses.

## Yuzu Studio

[**Open Yuzu Studio in your browser**](https://bezxc.github.io/yuzu/) · [Offline version](dist/studio.html) · [View the source](src/studio/app.mjs)

Customize Yuzu in your browser, then click **Download theme** and import the JSON in T3 Code. The preview and export run on your device.

[![Yuzu Studio showing the Sakura scene, five poses, accessory picker, animation controls, and accent colors](assets/studio-en.png)](https://bezxc.github.io/yuzu/)

- **Set the scene.** Choose cherry blossoms or winter snow and toggle the falling petals or flakes.
- **Dress Yuzu.** Try the mandarin, knit hat, frog hat, or folded bath towel. Click a pose and use the expand button for a closer look.
- **Tune the theme.** Pick one of six accent colors, adjust Yuzu’s size above the message box, and choose an animation mode. Click a resting pose to replay it in Studio.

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

For a faster edit cycle, run `npm run dev` and refresh the page after each rebuild.

### Profiling

Run `npm run perf` with Google Chrome installed. Set `CHROME_PATH` if Chrome is outside its default location. The benchmark opens a temporary headless profile and compares the Yuzu interface alone, Winter Beanie with motion off, and continuous Normal motion. Use `--rest` to measure the default Auto mode after the animations settle. Pass a trusted export as `npm run perf -- /path/to/previous-beanie.json` to compare two versions.

| Command | Comparison |
| --- | --- |
| `npm run perf -- --rest --trace` | Static interface without artwork, continuous Normal, and Auto after 12 seconds. Checks that Auto starts moving and switches to still images while streaming updates continue. |
| `npm run perf -- --interface` | Full theme and the same artwork on the plain mock chat. During streaming, `frozen` keeps the Yuzu interface and pauses the border and star animations. |
| `npm run perf -- --layers --pose busy` | Full theme, hidden character, both effects static, static border only, static star only. |
| `npm run perf -- --layers --pose bath` | Full theme, hidden character, character alone, hidden landscape, hidden effects. |
| `npm run perf -- --layers --pose idle` | Sleeping Yuzu and the same chat with the character hidden. |

The default run covers `idle`, `busy` and `bath`. Use `--pose` for one pose. During `busy`, the benchmark updates a child element in the response every 80 ms and checks that the expected animations run. Older results with a fixed text node omitted the streaming caret. Results describe a local preview. The full T3 Code conversation and model inference run outside this benchmark.

- `--rounds 3 --seconds 5` sets the default sample count and duration. Each page warms up for 1.8 seconds. The Auto sample waits an extra 11 seconds to clear the rest delay. Variant order rotates each round. Compare medians and the spread of individual runs on the same machine.
- CPU is the sum of CPU time deltas for Chrome processes present at both endpoints. 100% is one logical core. The GPU process column measures CPU time spent by that process. The renderer and GPU process times are also summed per run so browser and helper activity can be examined separately. Hardware GPU utilization requires separate tools. Each column has its own median.
- Main thread is the fraction of time spent on page tasks. Style and layout figures are counts and milliseconds per second. JS heap and summed process RSS are end-of-sample snapshots. RSS on macOS and Linux can count shared memory more than once. The heap includes preview scripts and RSS includes the browser itself.
- `--trace` adds a separate two-second trace after the first timed sample per variant and pose. It counts Chrome DrawFrame, DroppedFrame and Paint events and sums Paint event durations. These diagnostic events are separate from physical display refreshes.
- `npm run --silent perf -- --interface --trace --json > profile.json` saves raw samples for analysis. Progress goes to stderr.

## Project structure

| Directory | Responsibility |
| --- | --- |
| [`src/art/character/`](src/art/character/) | The [model](src/art/character/model.mjs), [accessories](src/art/character/accessories.mjs), and [pose animation](src/art/character/actor.mjs) |
| [`src/art/scenes/`](src/art/scenes/) | The [onsen](src/art/scenes/onsen.mjs) and its [winter layers](src/art/scenes/winter.mjs) |
| [`src/art/`](src/art/) | Shared [SVG helpers](src/art/svg.mjs) and the [README cover](src/art/cover.mjs) |
| [`src/theme/`](src/theme/) | The [theme engine](src/theme/engine.mjs), [options and presets](src/theme/options.mjs), [styles](src/theme/styles.mjs), [T3 Code selectors](src/theme/selectors.mjs), [palette](src/theme/palette.mjs), and [interface](src/theme/interface.mjs) |
| [`src/studio/`](src/studio/) | The editor, its controls, and styles for the embedded preview |
| [`src/preview/`](src/preview/) | The mock chat shared by Studio and the standalone preview |
| [`scripts/`](scripts/) | The [asset catalog](scripts/catalog.mjs), [HTML assembly](scripts/pages.mjs), [generated files](scripts/artifacts.mjs), and [build command](scripts/build.mjs) |
| [`test/`](test/) | Checks for the theme, Studio, and published files |

To add a preset, edit [`options.mjs`](src/theme/options.mjs). To change how Yuzu reacts to chat activity, start with [`selectors.mjs`](src/theme/selectors.mjs).

<details>
<summary><strong>How the animation and preview work</strong></summary>

The [sprite strip](assets/strip.svg) contains five 180 × 156 cells in the order defined by `states`. The static theme and Studio thumbnails use the same layout.

Sleeping Yuzu has his own SVG. It contains only his sleep movements and the blink frames. Typing, working and waving share a second strip. [SVG media queries](src/art/character/frames.mjs) select the pose using the width of the transparent margin. Both strips stack the main pose, a half-blink and the same closed-eye frame vertically. The image and its width switch together 140 ms into each 420 ms gesture, while Yuzu’s eyes are closed.

The hot spring uses two layers on the welcome heading. The static landscape sits behind the animated effects and bathing Yuzu. Both scene images use a 680 × 240 viewBox. When editing the shore, trees or lantern, check the [clipping paths](src/art/scenes/onsen.mjs) that keep reflections in the water and clouds behind the ridge. The standalone artwork combines both layers in their original drawing order.

The theme embeds the landscape once. Off, reduced motion and resting Auto share the same still effects and pose strip. Auto uses a delayed CSS animation for each pose to replace the live SVGs with these images. Switching poses changes the animation name and resets the delay. The timer follows pose changes, so typing more characters in the same pose keeps the original deadline.

The streaming border and star animate opacity and scale. The indicators remain visible and still when motion is off. Studio reuses the most recent artwork when you change the accent or size. Dragging the size slider only updates the preview size until you release it.

Studio uses the same theme generator as the build. Its smaller preview bypasses the window-height rules that hide the onsen in short T3 Code windows. The exported theme keeps those rules.

</details>

Edit the sources in [`src/`](src/), then run `npm run build` and `npm test`. Commit the regenerated SVGs, preset JSON files, and standalone Studio alongside your changes. The tests check the generated files, SVG references, reduced motion, and the 100,000-character CSS limit. The mock chat stays local.

### GitHub Pages

The [publishing workflow](.github/workflows/pages.yml) builds and tests Studio on changes to the editor or build on `main`. It copies `dist/studio.html` to `index.html` on the `gh-pages` branch. GitHub Pages serves the root of that branch. To rebuild the site manually, run **Publish Yuzu Studio** from the Actions tab.

## License

Released under the [MIT License](LICENSE).
