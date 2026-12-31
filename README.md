# Netflix Speeder

Free, open-source Chrome extension that lets you pick your Netflix playback speed, from 0.25x to 5x. No account, no tracking, no paywall.

**Site:** https://billmal071.github.io/netflix-speeder/

## Features
- 16 speeds: 0.25, 0.5, 0.75, 1, 1.1, 1.25, 1.5, 1.75, 2, 2.25, 2.5, 2.75, 3, 3.5, 4, 5
- Speed button on the video that always shows the current speed, with a grid of speeds
- Slider for any custom speed from 0.25x to 5x
- Toolbar popup with the same speeds
- Keyboard shortcuts: **D** faster, **S** slower, **R** back to 1x
- Remembers your speed between sessions
- Netflix can't reset the speed on its own (new episode, seek, etc.)

## Install
Not on the Chrome Web Store yet, so you load it manually (about a minute):

1. Download `netflix-speeder.zip` from the [latest release](https://github.com/billmal071/netflix-speeder/releases/latest) and unzip it. (Or clone this repo.)
2. Open `chrome://extensions` and turn on **Developer mode** (top right).
3. Click **Load unpacked** and choose the unzipped folder.
4. Open Netflix and start a video. Move the mouse and the speed button appears at the top right.

Needs Chrome 111 or newer. Other Chromium browsers (Edge, Brave) should work the same way.

### After updating or reloading the extension
Reload the Netflix tab too. Tabs that were already open keep running the old copy.

## Usage
| Action | How |
|---|---|
| Pick a speed | Click the speed button on the video, or the toolbar icon |
| Next / previous speed | **D** / **S** |
| Reset to 1x | **R** |

Very high speeds (above about 3x) can make Netflix stall because it can't buffer fast enough. That is a Netflix limit, not a bug.

## How it works
Netflix's player keeps setting `video.playbackRate` back to 1. `inject.js` runs in the page's own JS world before the player loads and replaces that property: Netflix's writes are ignored (it is told its own value back), and the real rate is always the one you chose. `content.js` draws the button and menu and sends your choice to it. See the comments in each file.

## Privacy
Collects nothing, sends nothing. Only your chosen speed is stored, locally. See [PRIVACY.md](PRIVACY.md).

## Troubleshooting
- **Nothing changes:** reload the extension, then reload the Netflix tab.
- **No button:** move the mouse over the video; it hides after 3 seconds of no movement.
- **Playback breaks or stalls:** set the speed to 1x and try again. Also try disabling other Netflix extensions (watch-party tools in particular) to rule out a clash.
- Still stuck? [Open an issue](https://github.com/billmal071/netflix-speeder/issues/new/choose).

## Use it with Claude Code
This repo includes a skill, `skills/netflix-speeder`, that helps Claude Code install, customize (change the speeds, shortcuts, button position) and troubleshoot the extension. Copy the folder into `~/.claude/skills/` to use it.

## Development
No build step, no dependencies. See [CONTRIBUTING.md](CONTRIBUTING.md). `scripts/package.sh` builds the release zip; `tools/make-icons.py` regenerates the icons.

## Disclaimer
Not affiliated with, endorsed by, or sponsored by Netflix, Inc. "Netflix" is a trademark of Netflix, Inc. Use at your own risk and in line with Netflix's terms of use.

## License
[MIT](LICENSE)
