# Contributing

Issues and pull requests are welcome.

1. Fork and clone the repo.
2. Load it at `chrome://extensions` (Developer mode, **Load unpacked**).
3. After any change, click the reload icon on the extension **and reload the Netflix tab**.
4. Keep the `PRESETS` list in `content.js` and `popup.js` identical.

There is no build step and no dependencies. `scripts/package.sh` zips the extension for release.

When reporting a bug, include your Chrome version and what `document.querySelector('video').playbackRate` returns in the DevTools console on the Netflix tab.
