# rTech — 4K Vector Wallpaper

A pure monochrome, 4K vector artwork for the rTech hardware/software project-management identity. The composition combines a glowing dot-matrix **rTech** mark, a central SoC package, PCB differential routing, orbital telemetry, and a dark engineering-grid substrate.

![rTech wallpaper](rtech-wallpaper-4k.png)

## Files

| File | Purpose |
| --- | --- |
| `rtech-wallpaper-4k.svg` | Infinite-resolution vector master |
| `rtech-wallpaper-4k.png` | Native 3840×2160 raster export |
| `rtech-wallpaper-studio.html` | Standalone studio: line-intensity presets, 4K PNG export, SVG export |
| `generate-rtech-wallpaper.mjs` | Rebuilds the SVG from source |
| `build-studio.mjs` | Rebuilds the studio with the current SVG embedded |
| `lively/` | Lively Wallpaper project recipe and build script |

## Build

From the repository root:

```bash
npm run wallpaper:build
```

or run individually:

```bash
npm run wallpaper:svg
npm run wallpaper:studio
```

The scripts write their output next to themselves, so they work from any working directory.

## Studio

Open `rtech-wallpaper-studio.html` in a browser. It includes:

- **Ultra subtle / default / crisp schematic** line-intensity presets
- **Download 4K PNG (3840×2160)**
- **Download vector SVG**

The studio embeds the current SVG at build time; rebuild it after changing the generator.

## Lively Wallpaper

The `lively/` folder contains a ready-to-use Lively project layout, a wallpaper stylesheet, and a PowerShell build script. See [`lively/README.md`](lively/README.md).

## License

MIT — see the repository [`LICENSE`](../../LICENSE).
