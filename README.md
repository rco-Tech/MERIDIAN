# Meridian°

**A live world chronometer with an orbital reference ring, LED dot-matrix timekeeping, and a selectable primary city.**

Meridian is a single-file, dependency-free web instrument. Pick any of nine clock nodes; the main display, ring, telemetry, timeline, and city deltas all re-anchor to that city. Every other observatory becomes a phase delta from the selected reference.

[**Open the live demo**](https://rco-tech.github.io/MERIDIAN/) · [Report an issue](https://github.com/rco-Tech/MERIDIAN/issues) · [MIT licensed](LICENSE)

![Meridian primary chronometer](assets/screenshots/meridian-hero.jpeg)

## Highlights

- **7×9 LED dot-matrix clock** — hours, minutes, and seconds rendered from a custom bitmap font.
- **Selectable primary city** — London, Los Angeles, New York, São Paulo, Bucharest, Dubai, Mumbai, Tokyo, and Sydney.
- **Orbital chronometer ring** — 24-hour arc, 60-second dot ring, cardinal azimuth ticks, and a live reticle.
- **Project telemetry HUD** — anchor azimuth, solar elevation, UTC reference, daylight progress, active observatories, and pinned phase delta.
- **Pinned comparisons** — pin any observatory to plot its phase delta as a patina arc on the ring.
- **Time-travel scrubber** — scrub or step through the selected city's 24-hour day.
- **12H / 24H**, keyboard shortcuts, responsive layout, reduced-motion support, and accessible live announcements.
- **No frameworks, no build step, no runtime dependencies.** The site is a single `index.html`.

## Screenshots

| Global observatory matrix | Lively wallpaper mode |
| --- | --- |
| ![Elsewhere observatory grid](assets/screenshots/meridian-elsewhere.jpeg) | ![Meridian wallpaper](assets/screenshots/meridian-wallpaper.jpg) |

## Quick start

Because everything is in one file, you can simply open `index.html` in a browser. For local development with correct relative assets:

```bash
# Python
python -m http.server 8080

# or Node
npx serve .
```

Then visit <http://localhost:8080>.

No install step is required. Google Fonts are loaded from the network; the page falls back to system fonts when offline.

## Project structure

```text
MERIDIAN/
├── index.html                       # Meridian web instrument (standalone)
├── 404.html                         # GitHub Pages not-found page
├── assets/
│   ├── favicon.svg                  # App icon / favicon
│   └── screenshots/                 # README and social-preview imagery
├── wallpaper/
│   └── rtech/                       # rTech 4K vector wallpaper extras
│       ├── rtech-wallpaper-4k.svg
│       ├── rtech-wallpaper-4k.png
│       ├── rtech-wallpaper-studio.html
│       ├── generate-rtech-wallpaper.mjs
│       ├── build-studio.mjs
│       └── lively/                  # Lively Wallpaper project recipe
├── .github/workflows/pages.yml      # GitHub Pages deployment
├── site.webmanifest
├── robots.txt
├── sitemap.xml
├── package.json                     # Optional wallpaper build scripts
└── LICENSE
```

## Keyboard shortcuts

| Key | Action |
| --- | --- |
| `C` | Open the clock-node selector |
| `T` | Toggle 12H / 24H |
| `L` | Return to live time |
| `Esc` | Close the selector or release a pin |

## How it works

- **Time zones** are resolved with `Intl.DateTimeFormat` and formatted with `formatToParts`, so offsets and DST changes stay correct without a timezone library.
- **The LED clock** uses two bitmap fonts (`7×9` for the hero, `5×7` for city cards). Each cell is an SVG `<circle>` whose class is toggled per digit glyph.
- **The ring** represents the selected city's local day. The copper arc, reticle, and 60-second dots are all derived from the same instant. A pinned city draws a shortest-path delta arc.
- **The timeline** maps a minute of the selected city's day to a UTC instant, then renders every city at that instant.
- **Telemetry** is intentionally lightweight: azimuth and solar elevation are deterministic approximations for visual context, not an ephemeris.

## Deploying to GitHub Pages

The repository includes a Pages workflow at `.github/workflows/pages.yml`.

1. Push to `main`.
2. In **Settings → Pages**, set **Source** to **GitHub Actions** (the workflow can also be run manually).
3. The site deploys to <https://rco-tech.github.io/MERIDIAN/>.

## Wallpaper extras

`wallpaper/rtech/` contains a separate 4K vector artwork and studio. It is not part of the Meridian site and can be ignored if you only want the chronometer.

```bash
npm run wallpaper:build
```

This regenerates the 4K SVG and the standalone wallpaper studio. See [`wallpaper/rtech/README.md`](wallpaper/rtech/README.md) and [`wallpaper/rtech/lively/README.md`](wallpaper/rtech/lively/README.md) for the Lively Wallpaper recipe.

## Credits

- Typefaces: [Orbitron](https://fonts.google.com/specimen/Orbitron), [Chakra Petch](https://fonts.google.com/specimen/Chakra+Petch), [JetBrains Mono](https://fonts.google.com/specimen/JetBrains+Mono) via Google Fonts.
- Built with plain HTML, CSS, SVG, and JavaScript.
- Clock-node concept, design, and implementation: rco-Tech.

## License

MIT — see [LICENSE](LICENSE).
