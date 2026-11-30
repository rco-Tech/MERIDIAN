# Meridian°

**A live world chronometer with an orbital reference ring, LED dot-matrix timekeeping, and a selectable primary city.**

Meridian is a dependency-free web instrument. Pick any of nine clock nodes; the main display, ring, telemetry, timeline, and city deltas all re-anchor to that city. Every other observatory becomes a phase delta from the selected reference.

[**Open the live demo**](https://rco-tech.github.io/MERIDIAN/) · [Report an issue](https://github.com/rco-Tech/MERIDIAN/issues) · [MIT licensed](LICENSE)

![Meridian primary chronometer](assets/screenshots/meridian-hero.jpeg)

## Highlights

- **7×9 LED dot-matrix clock** — hours, minutes, and seconds rendered from a custom bitmap font.
- **Selectable primary city** — London, Los Angeles, New York, São Paulo, Bucharest, Dubai, Mumbai, Tokyo, and Sydney.
- **Orbital chronometer ring** — 24-hour arc, 60-second dot ring, cardinal azimuth ticks, and a live reticle.
- **Project telemetry HUD** — anchor azimuth, solar elevation, UTC reference, daylight progress, active observatories, and pinned phase delta, each with a hover/focus explanation. The header **REF_NODE**, **EPOCH**, and **SOLAR_CYCLE** readouts carry the same popups.
- **Pinned comparisons** — a compact 4×2 **COMPARE_DELTA** pad under the clock sits inside the ring; pin any observatory to plot its phase delta as a patina arc on the ring.
- **Time-travel scrubber** — scrub or step through the selected city's 24-hour day.
- **Newswire ticker** — two continuous solid-type lines: BBC World/Business/Technology and Romanian **DIGI24**, with white headlines and red source tags. The header **− / +** controls adjust the scroll speed in 5 px/s steps (default 200, up to 400).
- **Phone layout** — two-row header, an oversized LED clock that restores the copper seconds matrix above a 60-segment rail, a collapsible temporal scrubber, and the newswire docked at the bottom of the first screen. Compare deltas are hidden in portrait.
- **2K / large-screen scale** — from 1600px wide, the layout expands to 1800px and the ring, stage, clock card and newswire scale together, so the clock card sits inside the orbital ring instead of overhanging it.
- **12H / 24H**, keyboard shortcuts, responsive layout, reduced-motion support, and accessible live announcements.
- **PWA-installable** — install it from Edge or Chrome, pin it to the taskbar, or add it to a phone home screen. Works offline after the first visit.
- **No frameworks, no build step, no runtime dependencies.** The instrument is a single `index.html`; PWA support adds a manifest, icons, and a service worker.

## Screenshots

![Meridian newswire](assets/screenshots/meridian-newswire.png)

| Global observatory matrix | Lively wallpaper mode |
| --- | --- |
| ![Elsewhere observatory grid](assets/screenshots/meridian-elsewhere.jpeg) | ![Meridian wallpaper](assets/screenshots/meridian-wallpaper.jpg) |

## Quick start

Because the instrument is self-contained, you can simply open `index.html` in a browser. For local development with correct relative assets and service-worker support:

```bash
# Python
python -m http.server 8080

# or Node
npx serve .
```

Then visit <http://localhost:8080>.

No install step is required. Google Fonts are loaded from the network; the page falls back to system fonts when offline.

## TV / webOS startup page

The [`TV/`](TV/) folder contains a 1920×1080 build for LG webOS televisions: the chronometer and newswire from the main page, plus a bottom dock for installed apps and TV settings. It uses local fonts, Magic Remote navigation, and can be packaged as a webOS app (`com.rco.meridian.tv`).

```powershell
npm run tv       # serve it on the LAN for the TV browser
npm run tv:ipk   # build dist/com.rco.meridian.tv_1.0.6_all.ipk
```

See [`TV-SETUP.md`](TV-SETUP.md) for the TV install, startup, and debloat notes.

## Install as an app (PWA)

Meridian ships with a web app manifest, PNG icons, and a service worker. Install it from the **GitHub Pages URL** — the `github.com` repository page itself is source code, not an installable app.

Use **https://rco-tech.github.io/MERIDIAN/**.

### Windows / macOS / Linux

- Open the live site in **Edge** or **Chrome**.
- Click the **install icon** in the address bar, or use **Menu → Apps → Install this site as an app**.
- Or click the **INSTALL_APP** button in Meridian's header when it appears.

The installed app gets its own window, Start-menu/taskbar entry, and offline shell.

### Android / iOS

- **Android Chrome:** Menu → **Add to Home screen** / **Install app**.
- **iOS Safari:** Share → **Add to Home Screen**.

The service worker caches the interface shell and the clock's assets. The clock itself is computed locally, so the installed app keeps working offline. Google Fonts are cached after the first successful load; without a network, the page falls back to system fonts.

## Newswire

The strip above the temporal scrubber is a zero-config newswire. It intentionally has no Settings panel yet: the source and cadence are fixed.

- **Source:** BBC World, BBC Business, and BBC Technology RSS on the top line; Romanian **DIGI24** on the second line.
- **Refresh:** the GitHub Pages workflow fetches the feeds every **10 minutes**, timed at **:04, :14, :24, :34, :44 and :54** to avoid GitHub's busiest scheduler slots; an open page checks `news.json` every **5 minutes** and whenever the tab becomes visible. If the edition hasn’t changed, the ticker keeps running without resetting.
- **Browser fallback:** if the published edition is older than 45 minutes, an open page also tries a direct RSS refresh through the public `rss2json` bridge and caches the result locally. When that succeeds the header reads **LIVE** with `DIRECT SYNC`; when it fails, the last published edition stays on screen.
- **Freshness:** the header shows **LIVE** only while the newest edition is under 45 minutes old; older editions read **STALE 2H** in copper, and the desktop sync line shows the last sync time and age. GitHub's schedule is best-effort, so a dropped run is visible rather than silently passing as current.
- **Display:** two stacked canvas ticker rows; headline text is white in the solid **Chakra Petch** face, source tags are signal red. It scrolls continuously, including on hover, with a restrained horizontal afterimage trail to soften fast motion on TV panels.
- **Speed control:** the **−** and **+** buttons beside the provider names change the speed by **5 px/s** at a time. Default is **200 px/s**; the maximum is **400 px/s**.
- **Frame budget:** the canvas ticker draws on every display refresh, so 144 Hz screens get full-rate motion, and it bakes its afterimage into each headline cache. The LED matrices carry one glow filter per matrix, not per lit dot, since per-dot filters re-rasterise on every paint and stall the newswire during scroll. Clock seconds run on a timer independent of `requestAnimationFrame`, preventing skipped seconds when rendering is busy.
- **No API key:** the primary fetch happens in GitHub Actions. The stale-edition fallback uses the `rss2json` CORS bridge in the browser, so no API key or secret is stored. Only headline, source, link, and timestamp are used.
- **Offline:** the service worker caches the last `news.json`, so the installed PWA keeps the previous edition when offline.

To preview the live wire locally:

```bash
npm run news:fetch
```

### Watchdog (optional, local)

GitHub's scheduled runs are best-effort and can silently miss slots. The browser fallback above keeps an open page current, but the deployed `news.json` can still age. `scripts/news-watchdog.mjs` checks the published edition and dispatches the Pages workflow only when it is **older than 20 minutes** and no deploy is already active. It reuses the local `gh` login, so no token is stored in the script or task.

On Windows, register it to run every 5 minutes while you are logged on:

```powershell
powershell -ExecutionPolicy Bypass -File scripts/install-news-watchdog.ps1
```

Remove it with:

```powershell
Unregister-ScheduledTask -TaskName "Meridian News Watchdog" -Confirm:$false
```

The log lives at `%LOCALAPPDATA%\Meridian\news-watchdog.log`. The machine must be on and logged in; for a machine-independent guarantee, run the same script from a cloud scheduler with a fine-grained token.

Commit a placeholder `news.json`; the deployed artifact is refreshed by CI. Headlines are attributed and link to the original BBC articles. If you want additional providers or a user-selectable feed, that is when a Settings section would make sense.

## Project structure

```text
MERIDIAN/
├── index.html                       # Meridian web instrument (standalone)
├── 404.html                         # GitHub Pages not-found page
├── sw.js                            # Service worker / offline shell
├── news.json                        # Placeholder edition; refreshed in CI
├── scripts/fetch-news.mjs           # BBC RSS → news.json
├── assets/
│   ├── favicon.svg                  # App icon / favicon
│   ├── icons/                       # PWA icons (192, 512, maskable)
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




