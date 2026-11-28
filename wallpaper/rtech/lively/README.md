# Meridian for Lively Wallpaper

This folder contains a reproducible Lively Wallpaper project for the Meridian chronometer. It uses the repository's root `index.html` plus a wallpaper-only stylesheet.

## Requirements

- Windows 10/11
- [Lively Wallpaper](https://www.rocksdanister.com/lively/) (Microsoft Store or installer edition)

## Build the Lively project

From this folder:

```powershell
.\build-lively.ps1
```

By default the script writes to:

```text
%LOCALAPPDATA%\Lively Wallpaper\Library\wallpapers\meridian-rtech
```

To use a different destination:

```powershell
.\build-lively.ps1 -Destination "D:\Wallpapers\meridian-rtech"
```

The script:

1. Copies the root `index.html`.
2. Injects `wallpaper.css`.
3. Copies `LivelyInfo.json` and `wallpaper.css`.
4. Leaves the source site untouched.

## Apply it

In Lively:

1. Open **Add Wallpaper**.
2. Select the generated folder (or its `index.html`).
3. Import and apply.

Or use the command line:

```powershell
& "C:\Program Files\WindowsApps\12030rocksdanister.LivelyWallpaper_20262.6.1.0_x64__97hta09mmv6hy\Build\Lively.exe" setwp --file "$env:LOCALAPPDATA\Lively Wallpaper\Library\wallpapers\meridian-rtech"
```

The Store package version and path can differ; use the executable from your installed package, or apply through the Lively UI.

## Wallpaper behavior

- The clock, ring, telemetry, and seconds stay live.
- The page is viewport-locked: no scrollbar, footer, timeline, city selector, or quick-pin controls.
- Input forwarding is intentionally left to the user. For a clean desktop, set **Wallpaper input → Off** in Lively. If you want the clock controls, set input to **Mouse** and remove the `.city-select` / `.fmt-switch` hiding rules from `wallpaper.css`.
- The wallpaper defaults to London, matching the host timezone in the reference setup.

## License

MIT — see the repository [`LICENSE`](../../../LICENSE).
