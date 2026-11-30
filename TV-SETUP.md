# Meridian TV — startup page + webOS notes

This folder adds a 1920×1080 television build of Meridian:

- the header, clock, telemetry, compare deltas and newswire from the screenshot;
- a bottom dock for the TV's installed apps and the settings app;
- Magic Remote / arrow-key focus navigation;
- a packaged webOS app (`com.rco.meridian.tv`) with its own fonts and `webOSTV.js`, so the page does not depend on Google Fonts.

The original site is untouched. The TV page lives in [`TV/index.html`](TV/index.html).

![Meridian TV at 1920×1080](TV/screenshot.jpg)

---

## 1. Run it on the TV first (fastest)

The USB-C cable carries video only. webOS does not expose USB debugging or ADB over that port, so the TV must be on the same network as this laptop.

```powershell
# from this folder
npm run tv
```

The server prints something like:

```text
Local:   http://localhost:8090/TV/
TV/LAN:  http://<laptop-ip>:8090/TV/   (WiFi)
```

On the TV:

1. Press **Home**, open the **Web Browser**.
2. Enter the **TV/LAN** address exactly (not `localhost`).
3. Bookmark it, or leave it as the browser's start page.

The laptop must stay awake and the server window open. If you push this repository, the same page is also deployed by the existing Pages workflow at:

```text
https://rco-tech.github.io/MERIDIAN/TV/
```

That URL works in the TV browser without the laptop running. The app-launch dock only works inside the packaged TV app, because a normal browser page is not allowed to launch other webOS apps.

If the TV cannot connect:

- confirm both devices are on the same Wi-Fi / VLAN and client isolation is off;
- allow Node.js through Windows Firewall on **Private** networks;
- use the wired/Ethernet address if the laptop has one.

`news.json` is served live from the repository root, so `npm run news:fetch` updates the ticker without touching the page.

---

## 2. Install it as a real TV app (recommended)

A packaged app launches from the LG Home row, keeps its fonts locally, and can launch the other TV apps through the Luna service. It also survives the browser being reset.

### 2.1 Build the `.ipk`

```powershell
npm run tv:ipk
```

Output:

```text
dist\com.rco.meridian.tv_1.0.6_all.ipk
```

`npm run tv:package` only prepares the app folder; `tv:ipk` runs the webOS CLI packager as well. The app includes a snapshot of `news.json` at build time, so run `npm run news:fetch` first if you want current headlines inside the installed app. The browser version always reads the live file.

### 2.2 Enable Developer Mode on the TV

1. Create a free account at <https://webostv.developer.lge.com/>.
2. On the TV, open **LG Content Store**, search for **Developer Mode**, install it.
3. Launch **Developer Mode**, sign in, enable **Dev Mode Status**, let the TV reboot.
4. Open it again and enable **Key Server**. Note the passphrase and the TV's IP address.

The Key Server switches itself off after a reboot. Re-enable it before installing.

### 2.3 Connect the CLI

```powershell
npm install -g @webos-tools/cli
ares-setup-device
```

Use these values when prompted:

| Field | Value |
| --- | --- |
| Device name | `tv` |
| Host | the TV's LAN IP |
| Port | `9922` |
| User | `prisoner` |
| Passphrase | the code from **Key Server** |

Check the connection:

```powershell
ares-device-info --device tv
```

### 2.4 Install and launch

```powershell
ares-install --device tv .\dist\com.rco.meridian.tv_1.0.6_all.ipk
ares-launch --device tv com.rco.meridian.tv
```

The app appears in the LG Home app list as **Meridian TV**. On a rooted TV you can install the same `.ipk` through **Homebrew Channel → Install** instead; that copy is not tied to the 40-day Developer Mode session.

The bottom dock tries to launch:

| Tile | App IDs tried |
| --- | --- |
| Live TV | `com.webos.app.livetv` |
| Netflix | `netflix` |
| YouTube | `youtube.leanback.v4` |
| Prime Video | `amazon` |
| Disney+ | `com.disney.disneyplus-prod`, `com.disney.disneyplus` |
| Apple TV | `com.apple.appletv`, `com.apple.appletv.web`, `com.apple.tv` |
| Plex | `cdp-30`, `com.plexapp.plex`, `plex` |
| Spotify | `spotify-beehive`, `com.spotify.spotify` |
| Browser | `com.webos.app.browser` |
| Settings | `com.webos.app.settings`, `com.palm.app.settings` |

IDs differ by region and TV generation. If a tile is missing, the app hid it because `getAppLoadStatus` said that ID is not installed. Add the correct ID to the `ids` array for that app in `TV/index.html`, then rebuild.

To discover IDs on the TV:

```powershell
ares-launch --device tv netflix
ares-launch --device tv com.webos.app.settings
```

Or open an app and read `app_id` from Home Assistant's LG webOS integration, or use `luna-send -n 1 luna://com.webos.applicationManager/listLaunchPoints '{}'` from a root shell.

### 2.5 Make it start with the TV

**A. No root: register it as a TV input (tested on this TV)**

webOS does not let a normal app replace LG Home, but it can add the app to the input list. If the TV is set to boot to the **last input**, Meridian becomes the startup screen.

> **Caution on this TV:** the input registration was tested and caused a relaunch loop under LG's memory pressure. It was removed. Only re-add it after the app has run stably for a while, and keep the physical remote/USB mouse available to escape the input menu.

The app must declare two things in `appinfo.json` — both are already set:

```json
"supportGIP": true,
"largeIcon": "largeIcon.png"
```

Then register it once over SSH:

```sh
luna-send-pub -n 1 'luna://com.webos.service.eim/addDevice' \
  '{"appId":"com.rco.meridian.tv","pigImage":"","mvpdIcon":"","label":"Meridian TV","description":"Meridian TV","showPopup":true}'
```

Verify it is there:

```sh
luna-send-pub -i -n 1 luna://com.webos.service.eim/getAllInputStatus '{}'
```

Look for `MVPD_IP-com.rco.meridian.tv` with `"label":"Meridian TV"` and `"chosen":true`.

On the TV, set:

1. **All Settings → General → Home Settings → Home Auto Launch → Off.**
2. **All Settings → General → Devices → TV Management → Quick Start+ → On.** The last-input boot does not work on a cold boot.
3. Select **Meridian TV** in the input list. Leave it on that input when you power off.

The next power-on should open Meridian directly. Undo with:

```sh
luna-send-pub -n 1 'luna://com.webos.service.eim/deleteDevice' '{"appId":"com.rco.meridian.tv"}'
```

Then set **Home Auto Launch** back to **On**.

**B. Rooted TV (Homebrew Channel)**

Root gives you a boot hook and the ability to replace LG's Home. Only attempt this on firmware that supports it; current LG firmware has patched the public methods. Do not update a rooted TV.

```sh
# over root SSH on the TV
mkdir -p /var/lib/webosbrew/init.d
cat >/var/lib/webosbrew/init.d/60-meridian-tv <<'EOF'
#!/bin/sh
sleep 8
luna-send -n 1 luna://com.webos.applicationManager/launch '{"id":"com.rco.meridian.tv"}'
EOF
chmod 755 /var/lib/webosbrew/init.d/60-meridian-tv
```

Caveat: with **Quick Start+** enabled, the power button usually wakes from standby rather than doing a full boot, so init.d does not run on every wake. The EIM input route above is the better fit if you want to keep Quick Start+ on.

**C. A full launcher replacement**

Projects such as OpenLauncher or Launch Home can replace LG's Home screen on rooted TVs. They are separate apps; this page is intentionally just the Meridian startup surface. If you want that route, use their “replace stock Home” flow rather than editing system files by hand.

---

## 3. Debloat: what webOS actually allows

Short version: **webOS is not Android TV.** There is no ADB shell, and you cannot uninstall LG's built-in system apps from a PC. Developer Mode installs your own apps but does not give you permission to disable preinstalled ones.

What is realistic:

| Goal | Root needed? | How |
| --- | --- | --- |
| Delete apps you installed | No | LG app list → Edit App List → delete |
| Hide built-in tiles | No | Edit App List → hide (cosmetic; app remains installed) |
| Turn off ACR / Live Plus | No | Settings |
| Turn off personalized ads / home promotions | No | Settings |
| Block ad + tracking domains | No | Router DNS / Pi-hole / AdGuard Home |
| Stop app preloading | Yes (usually) | `setPreloadPolicy` / debloat tool |
| Stop ad, ACR and telemetry services | Yes | Rooted debloat tool |
| Remove LG system apps | No — do not | Not supported; risks bricking |

### 3.1 Zero-root cleanup to do on the TV

Menu names vary slightly by webOS version:

1. **Home → app list → Edit App List.** Hide or delete shopping, games, LG Channels, and anything you never open. On newer webOS use the trash-can icon; on webOS 5 hold **OK** on an app until the × appears.
2. **Settings → General → Live Plus** → off. This is ACR (automatic content recognition).
3. **Settings → General → LG Ad Solutions / Personalized Advertising** → off, and reset the advertising ID if offered.
4. **Settings → General → Home Settings** → turn off home promotions, content recommendations, and promotional video.
5. **Settings → General → Devices → TV Management → Quick Start+** → off only if you want a full boot every time (it uses more standby power and makes startup slower).
6. **Router/DNS:** point the TV at AdGuard DNS, NextDNS, or a Pi-hole. A maintained LG-specific block list is <https://github.com/hugobatista/lg-tv-ad-block>. Keep a way to undo it; domain blocking can break a streaming app.

### 3.2 Rooted cleanup (only if you already have root)

Use a maintained, reversible tool instead of deleting files:

- <https://github.com/ChrisTitusTech/lg-debloat> — plan/dry-run first, hides tiles, stops preloading, turns off promos/ACR, keeps Settings and Homebrew.
- <https://gist.github.com/lucataco/7c303b443934008a9031a55cfca552ec> — `webos-debloat`, edits LG's block list, preload policy and settings; backs up first.

Rules:

- Do not delete `/usr/palm/applications` or anything under `/usr` by hand.
- Do not disable services you cannot identify; “unknown luna service” usually means “leave it alone.”
- Keep SSH key access and a restore path before changing anything.
- Do not install a random “one-click debloat” script from a video description.
- If you are rooted, block firmware updates in Homebrew Channel. An update can remove root and break your boot hook.

Useful read-only audit commands from a root shell:

```sh
luna-send -n 1 luna://com.webos.applicationManager/listLaunchPoints '{}'
luna-send -n 1 luna://com.webos.service.preloadmanager/getPreloadPolicy '{}'
luna-send -n 1 luna://com.webos.settingsservice/getSystemSettings '{"category":"option","keys":["livePlus","webOSPromotionVideo"]}'
```

The last two settings can also be changed from the TV UI, which is safer than guessing Luna payloads.

---

## 4. Page notes / customization

- **Default city:** London. The header `CLOCK_NODE` menu stores the choice in `localStorage`; 24H/12H and newswire speed are stored too.
- **Compare deltas:** click a city code to pin its phase arc; click again to release. The primary city's own button is disabled.
- **News:** two rows, BBC (world/business/tech) and DIGI24. The packaged app prefers `https://rco-tech.github.io/MERIDIAN/news.json`, compares it with the embedded `news-data.js` snapshot, and uses whichever edition is newer. The laptop server is not used by the TV app; it is only for browser preview. If neither edition is reachable, a local “wire offline” message appears.
- **App IDs:** edit `TV_APPS` near the bottom of `TV/index.html`. Each app can have several candidate IDs; the first installed one wins.
- **Safe area:** the layout uses 1080p CSS pixels. A 4K TV still reports a 1920×1080 CSS viewport; no extra scaling is needed. If the edges are cropped, set **Picture → Aspect Ratio → Just Scan / 16:9**.
- **Legacy layout:** this TV runs webOS 5.6 / Chromium 68, which does not understand `clamp()` or `min()`. A fixed 1080p fallback block is included and was rendered at 1920×1080 for verification. Modern browsers ignore it.
- **No service worker:** the TV app is self-contained and does not touch the PWA cache.

### Rebuild after editing

```powershell
npm run tv:package   # copies TV/ + live news.json into dist/meridian-tv
npm run tv:ipk       # builds the .ipk
```

---

## 5. Reference device

The TV build was exercised on a **49UN711C0ZB** (2020 UN71 series) running **webOS 5.6.2-21 (jhericurl-jimna)**, 1920×1080. That webOS build uses Chromium 68, which does not understand `clamp()` or `min()`; the legacy 1080p CSS block described above is required there.

### Root status for this family

Root is **not required** for the page, but it is required for deeper debloat (preload policy, ad/telemetry services, boot hooks).

- **RootMyTV** is documented as patched on 2020 models from webOS **5.4.0**; this build is 5.6.2, so don't start there.
- **faultmanager** is likely patched on current 5.6.2 firmware; check <https://cani.rootmy.tv/> with the exact model/firmware before trying anything.
- **SlopBro** has public success reports on 2020 UN71/UN73/UN74 models running the same **5.6.2-21** build, but it is not certified for every model. Treat it as a possible route, not a guarantee, and do not run it without a recovery plan.

The safe path is: install the app through Developer Mode, keep it as a **manual input**, and do the zero-root cleanup in section 3.1. An input registration can be removed again with `eim/deleteDevice`; see section 2.5. Rooting is optional and carries the usual firmware, privacy, and recovery risks.





