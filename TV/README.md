# Meridian TV

A 1920×1080 webOS build of Meridian: the same header, dot-matrix clock, telemetry, compare deltas and newswire as the main page, plus a bottom dock for TV apps and settings.

![Meridian TV](screenshot.jpg)

## Files

- `index.html` — the standalone TV page.
- `appinfo.json`, `icon.png`, `largeIcon.png` — webOS package metadata and icons.
- `webOSTV.js`, `webOSTV-LICENSE.txt` — local webOS API bridge.
- `news-data.js` — offline snapshot placeholder; the build replaces it with the current edition.
- `fonts/` — bundled Chakra Petch, JetBrains Mono and Orbitron faces (OFL).

## Run

From the repository root:

```powershell
npm run tv       # http://localhost:8090/TV/
npm run tv:ipk   # dist/com.rco.meridian.tv_1.0.6_all.ipk
```

The full install, startup, debloat and recovery notes are in [`../TV-SETUP.md`](../TV-SETUP.md).
