---
name: netflix-speeder
description: Install, customize, or troubleshoot the Netflix Speeder Chrome extension (playback speed control for Netflix). Use when the user wants to load the extension, change its speeds, shortcuts or button position, or fix speed not changing on Netflix.
---

# Netflix Speeder

Manifest V3 Chrome extension, no build step. Files:
- `inject.js` runs in the page world at `document_start`. It overrides `HTMLMediaElement.prototype.playbackRate` so Netflix's own writes are swallowed, and applies the chosen speed. It listens for `window.postMessage({__speeder: true, speed})`.
- `content.js` (isolated world) draws the speed button/menu, handles the D / S / R keys, stores the speed in `chrome.storage.local`, and posts it to `inject.js`.
- `popup.html` / `popup.js` is the toolbar popup. It writes the same `speed` key; `content.js` reacts via `chrome.storage.onChanged`.

## Install
1. `chrome://extensions`, enable Developer mode, **Load unpacked**, select the repo folder.
2. Reload any open Netflix tab.

## Customize
- **Speeds:** edit `PRESETS` in BOTH `content.js` and `popup.js`; keep them identical. The slider range is `MIN` / `MAX` / `STEP` in the same two files.
- **Shortcuts:** the `keydown` handler at the bottom of `content.js`.
- **Button position:** `top` / `right` in `build()` in `content.js`.

After any edit: reload the extension at `chrome://extensions` AND reload the Netflix tab (open tabs keep the old script).

## Troubleshoot
1. Speed doesn't change: reload extension, then the tab.
2. In the tab's DevTools: `document.querySelector('video').playbackRate` shows what the page sees (Netflix is told its own value, so this can read 1 while the real rate differs). Measure real speed by watching `currentTime` advance.
3. No button: it only shows on mouse movement while a `<video>` exists.
4. Other Netflix extensions (watch-party tools) can interfere; disable them to test.
5. Above about 3x Netflix may stall from buffering; that is not a bug here.

Keep the privacy promise in `PRIVACY.md`: no network requests, no new permissions beyond `storage`.
