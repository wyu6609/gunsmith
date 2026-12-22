# Gunsmith

[Open on GitHub Pages](https://wyu6609.github.io/gunsmith/) · [Open on Netlify](https://gunsmith3d.netlify.app/)

A Three.js illustration atlas for inspecting fourteen historic and modern firearm profiles. The browser renders original meshes, generated finishes and an orthographic grid. The library uses small projected previews baked from those same meshes.

- **All models** opens the filterable gallery.
- **Explode** animates a diagram spread. Drag the scale to stop between views.
- **Parts** searches the illustration IDs, part names, categories and available reference numbers. Select an entry and use **Isolate** to orbit that piece.
- **Interact** animates model-specific display poses. Choose a moving piece or its matching button. Tap Interact again to return.
- **X-ray** plays three illustrated cycles in slow motion. The sample decreases with each pass. Pause, scrub or replay the full sequence. Opening it from a spread preserves the previous separation.
- The sound icon mutes the viewer. The information panel contains the volume slider, model notes and sources.

Drag to orbit, pinch or scroll to zoom, and pan with two fingers or Shift + drag. A focused canvas supports arrows, plus, minus and Home. Press Escape to leave a detail view. Reduced-motion preferences disable automatic playback.

## Catalog

The 1,002 selectable entries include assemblies, reused family illustrations and three ammunition callouts per model. Counts do not represent unique physical parts. The model information panel links to the visual references for each study.

| Profile | Selector | Selectable entries |
| --- | --- | ---: |
| AK-47 Type III | ak | 98 |
| AKM | akm | 98 |
| M4 Carbine | m4 | 133 |
| M4A1 | m4a1 | 103 |
| AR-15, Colt CR6920 | ar15 | 103 |
| Glock 17 Gen 3 | glock | 41 |
| Glock 19 Gen 3 | g19 | 41 |
| Colt M1911 | m1911 | 49 |
| Beretta 92FS | beretta | 54 |
| Desert Eagle Mark XIX | eagle | 55 |
| HK MP5A2 | mp5 | 58 |
| Remington 870 Wingmaster | r870 | 49 |
| Barrett M82A1 | m82 | 72 |
| FN P90 Standard | p90 | 48 |

Deep links support [exploded illustrations](https://gunsmith3d.netlify.app/?model=glock&view=exploded) and [X-ray](https://gunsmith3d.netlify.app/?model=p90&view=xray).

The visual studies use arbitrary scene coordinates. The gallery groups some hardware and simplifies hidden surfaces. Variants reuse portions of their family artwork. The expanded arrangement prioritizes visibility in the left elevation. Other angles can naturally occlude adjacent pieces. The ammunition sample, motion, ejection path and effect timing are illustrative. These studies have no verified physical scale, internal fit or timing data.

## Development

Use Node.js 22.15+ or 24 and a WebGL 2 browser.

```sh
npm ci
npm run dev
npm test
npm run build
npm run preview
```

The production site is static and uses relative asset URLs. The GitHub Pages workflow tests and builds main before deploying dist. Netlify uses the same artifact. Model changes require regenerating previews with `node scripts/previews.js`, which runs automatically before development and production builds.

The test suite checks geometry, IDs, search, landmarks, projected overlap, resource cleanup, cycle states, audio sprites and playback scheduling. Browser verification covers visual appearance, actual sound and input behavior separately.

## Credits

The edited workbench sound sprite uses [Kenney RPG Audio](https://kenney.nl/assets/rpg-audio) under [CC0](https://creativecommons.org/publicdomain/zero/1.0/). It combines short clips of metal clicks, a latch, props, cloth and surface impacts with gesture-driven pitch and pan. Sounds are designed Foley. They are not live recordings of these models.

Built with Three.js, Lucide, Vite, Inter, Barlow Condensed and IBM Plex Mono. Names identify the subjects of independent illustrations. No manufacturer affiliation is implied.
