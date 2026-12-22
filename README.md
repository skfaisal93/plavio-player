# Plavio player

A video player for the web that plays HLS streams and ordinary video files. It works the way people expect after years of YouTube: the same shortcuts, double tap to skip, hold for 2x, a picture over the timeline.

![The player with its settings open](demo/screenshot.jpg)

[Try the demo](https://skfaisal93.github.io/plavio-player/demo/). You can paste your own video address there.

## Install

### With a script tag

```html
<div id="player"></div>
<script src="https://cdn.jsdelivr.net/gh/skfaisal93/plavio-player@0.2.0/dist/plavio.js"></script>
<script>
  const player = Plavio.mount('#player', {
    src: 'https://example.com/video.m3u8',
    title: 'My video',
  });
</script>
```

That one file has everything in it, about 207 KB gzipped. Most of that is hls.js. `mount` returns `play()`, `pause()`, `seek(seconds)`, `currentTime()`, `update(options)`, `destroy()` and the `video` element.

### With React

```bash
npm install github:skfaisal93/plavio-player
```

```jsx
import { Player } from 'plavio-player';
import 'plavio-player/style.css';

<Player src="https://example.com/video.m3u8" title="My video" />
```

React 18 and up. The player itself is about 14 KB gzipped, and hls.js is only downloaded when there is a playlist to play. A ref gives you the same methods as above, without `update` and `destroy`.

## What it does

- Quality menu. A chosen quality stays put, Auto follows the connection.
- Captions from the HLS playlist or from WebVTT files, in four sizes
- Preview pictures over the timeline, if the playlist has an I-frame stream
- Speeds from 0.25x to 2x
- Picture in picture, full screen, theatre mode
- Next and previous video, with a five second "Up next" screen
- Sleep timer
- Media keys, headphone buttons and the lock screen
- Remembers volume, speed, quality and captions in localStorage
- Its layout follows its own width, so it also fits in a sidebar

Press `?` in the player for the keyboard shortcuts.

## Options

Only `src` is required. The React component takes these as props.

| Option | |
| --- | --- |
| `src` | An `.m3u8` playlist or a video file. `null` shows the loading state. |
| `type` | `'hls'` or `'file'`, for addresses that don't end the usual way. |
| `captions` | `[{ src, lang, label }]`, WebVTT files for videos that aren't HLS. |
| `startAt` | Seconds. Set it together with `src`. |
| `autoPlay` | Off by default. Browsers may still ask for a click first. |
| `title`, `subtitle` | The subtitle only shows on the lock screen. |
| `poster`, `artwork` | Artwork is for the lock screen. The poster is used if you leave it out. |
| `accent` | Any CSS colour, see [Colours](#colours). |
| `previous`, `next` | `{ title, duration, onSelect }`. Change `src` in `onSelect`. |
| `hotkeys` | `'page'` (default), `'focus'` or `'off'`. |
| `hide` | Controls to leave out, see [Hiding controls](#hiding-controls). |
| `theater`, `onTheaterChange` | The theatre button shows when you give the callback. Resizing is up to your page. |
| `onTimeUpdate`, `onPause`, `onEnded` | The first two get the time in seconds. |
| `onCopyLink` | Adds "Copy link" to the right-click menu. Gets the time for a link to this moment. |
| `onBack` | Adds a back arrow on small players. |
| `crossOrigin` | Passed to the video element. Needed for caption files on another domain. |
| `className` | |
| `children` | React only. Drawn over the picture, for your own end screen. |

### Hiding controls

```js
Plavio.mount('#player', { src: '…', hide: ['pip', 'sleep', 'speed'] });
```

The names are `volume`, `time`, `title`, `autoplay`, `captions`, `settings`, `speed`, `quality`, `sleep`, `pip`, `fullscreen` and `contextMenu`. Hiding a control also turns off its keyboard shortcut, and the player goes back to the default for it. If someone muted a video elsewhere on your site, a player without a volume button still has sound. Hiding `autoplay` only removes the switch.

Previous, next, theatre mode, the back arrow and "Copy link" don't need this. They only show when you pass their option.

### Colours

`accent` colours the progress line and the main buttons. The icons on those buttons are dark, so with a dark accent make them light in your own CSS:

```css
#player .plavio-player { --on-accent: #fff; }
```

### Resuming

To carry on where someone stopped, save the time from `onPause` and pass it back as `startAt`.

## Things to know

- HLS and caption files on another domain need CORS headers.
- On iPhones that don't allow full screen for page elements, full screen uses Apple's own controls.
- The text in the player is English only for now.

## Working on it

```bash
npm install
npm run demo
```

`dist` is committed so that the script tag and the GitHub install work. Run `npm run build` before committing a change in `src`.

## License

MIT. hls.js, Preact and a few icons have their own, see [THIRD_PARTY_LICENSES.txt](THIRD_PARTY_LICENSES.txt).
