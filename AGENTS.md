# Working on Yuzu

- Keep the interface, documentation, tests, and contributor instructions in English.
- See the [project structure](README.md#project-structure) for the source layout. Edit the sources in `src/` and the build scripts in `scripts/`. The build regenerates the SVGs in `assets/` and the files in `dist/`.
- Run `npm run build` and `npm test`. Include updated SVGs, JSON presets, and `dist/studio.html` with the sources. Keep `dist/preview.html` local.
- For visual changes, check all five poses in `dist/preview.html` at wide and narrow widths. Test text entry and reduced motion. Refresh `assets/studio-en.png` when the editor changes.
- Keep the theme and Studio self-contained and offline. T3 Code limits the theme CSS to 100,000 characters.
- Use the built JSON to apply a theme in T3 Code. Building and previewing leave the active theme unchanged.
