# headbop-engine

Zero-dependency HTML5 Canvas micro-engine (~165 lines) for BPM-synced headbop animations and clean `#00FF00` chroma-key green screen overlays.

**Live Interactive Demo:** [https://hyai-dev.github.io/headbop-engine/demo/](https://hyai-dev.github.io/headbop-engine/demo/)

![Headbop Engine Live Demo](assets/demo.gif)

> **Online Studio (No Install, Free 720p MP4 & GIF, On-Device AI Cutout, Phonk 808 Beats, CapCut Green Screen):**
> Don't want to wire up Canvas, cutouts, or video encoding yourself? Use the full browser studio free at **[bopmotion.com](https://bopmotion.com)**:
> - **[BopMotion Studio](https://bopmotion.com)** — Full headbop animation studio (runs in browser, no upload needed for AI face/pet cutout)
> - **[Head Bop GIF Maker](https://bopmotion.com/head-bop-gif-maker)** — Export seamless looping GIFs for Discord, Slack, and reaction memes
> - **[Head Bop Green Screen Maker](https://bopmotion.com/head-bop-green-screen-maker)** — Export crisp `#00FF00` green screen overlays ready for CapCut, Premiere & DaVinci Resolve
> - **[Phonk Headbop Maker](https://bopmotion.com/phonk-headbop-maker)** — Beat-locked 808 Phonk cowbell & drift templates
> - **[猫ミーム首振りメーカー (日本語)](https://bopmotion.com/ja/cat-meme-headbop-maker)** — Cat meme headbop generator for Japanese creators

---

## Why This Exists

Most meme and short-form video tools either force you to keyframe every beat manually in CapCut/Alight Motion or bundle heavy WebGL dependencies just to nod 1–4 circular portraits to a BPM grid.

`headbop-engine` provides the minimal, deterministic Canvas 2D core under the MIT license:
- **Zero dependencies** — works via plain `<script>` tag or CommonJS `require()`.
- **1–4 circular sprites** — automatic balanced staging with slight phase stagger so groups feel alive.
- **60–180 BPM beat lock** — configurable tempo plus `sharp`, `smooth`, `double`, or custom `(phase) => number` bounce curves.
- **Classic (`#000000`) & Chroma Key (`#00FF00`) stages** — switches automatically to a crisp solid rim in `#00FF00` mode (no blurry drop-shadows) to avoid green-spill halos in CapCut chroma key.
- **16-beat camera pan loop** — subtle horizontal sway and beat zoom that tiles seamlessly on 16-beat musical phrases.
- **Deterministic `renderAt(timeMs)`** — drive frames from `requestAnimationFrame` for live preview, or step frame-by-frame into `MediaRecorder`, WebCodecs, or a GIF encoder.

---

## Quick Start (10 Lines)

```html
<canvas id="stage" width="600" height="600"></canvas>
<script src="src/headbop-engine.js"></script>
<script>
  const img = new Image();
  img.src = 'cat.png';
  img.onload = () => {
    const engine = new HeadbopEngine({
      canvas: document.getElementById('stage'),
      images: [img],         // 1 to 4 HTMLImageElement / HTMLCanvasElement / ImageBitmap
      bpm: 128,              // 60–180 BPM
      background: 'greenscreen', // 'classic' (#000000) or 'greenscreen' (#00FF00)
      bounceCurve: 'sharp'   // 'sharp' | 'smooth' | 'double' | (phase) => number
    });
    engine.start();
  };
</script>
```

---

## Live Demo & Local Setup

Try the live browser demo hosted on GitHub Pages: **[hyai-dev.github.io/headbop-engine/demo](https://hyai-dev.github.io/headbop-engine/demo/)**.

Or run it locally by opening [`demo/index.html`](demo/index.html) directly in any modern browser (no build step or bundler required):

```bash
git clone https://github.com/hyai-dev/headbop-engine.git
cd headbop-engine
open demo/index.html   # macOS (or xdg-open demo/index.html on Linux)
```

The demo includes 4 built-in vector cats, a 60–180 BPM slider with presets (`95 Chill`, `128 Meme`, `155 Phonk`), Classic vs `#00FF00` Green Screen toggle, bounce curve switcher, sprite count selector (1–4), and a 16-beat camera pan toggle.

---

## API Reference

### `new HeadbopEngine(options)`

| Option | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `canvas` | `HTMLCanvasElement` | **Required** | Target `<canvas>` element. |
| `images` | `Array<CanvasImageSource>` | `[]` | 1–4 images, canvases, or `ImageBitmap`s (cropped into circles). |
| `bpm` | `number` | `128` | Tempo clamped to `60`–`180` BPM. |
| `background` | `'classic' \| 'greenscreen' \| string` | `'classic'` | `'classic'` (`#000000`), `'greenscreen'` (`#00FF00`), or any CSS hex color. |
| `bounceCurve` | `'sharp' \| 'smooth' \| 'double' \| Function` | `'sharp'` | Built-in beat curve or custom `(phase: 0..1) => number`. |
| `bounceIntensity` | `number` | `0.16` | Nod depth & squash/stretch amplitude (`0.04`–`0.35`). |
| `cameraPan` | `boolean` | `true` | Enables the seamless 16-beat camera pan & zoom loop. |

### Instance Methods

- `engine.start()` / `engine.stop()` — Start or pause the `requestAnimationFrame` loop.
- `engine.renderAt(timeMs)` — Render a single deterministic frame at `timeMs` (useful for offline MP4/GIF rendering).
- `engine.setBpm(bpm)` — Update tempo live (`60`–`180`).
- `engine.setBackground(mode)` — Switch between `'classic'`, `'greenscreen'`, or a custom color.
- `engine.setBounceCurve(curve)` — Switch bounce curve live.
- `engine.setImages(images)` — Swap 1–4 sprites at runtime.
- `engine.setCameraPan(enabled)` — Toggle the 16-beat camera pan loop.
- `engine.destroy()` — Stop playback and release image references.

---

## Comparison: `headbop-engine` vs BopMotion.com vs Manual Keyframing

| Capability | `headbop-engine` (This Repo) | [BopMotion.com](https://bopmotion.com) | Manual CapCut / Alight Motion |
| :--- | :--- | :--- | :--- |
| **License / Cost** | MIT Open Source (Free) | Free 720p MP4/GIF (optional Pro 1080p60) | Freemium / Paid Subscription |
| **Setup Time** | ~5 min (JS integration) | Instant in browser (no install) | 15–30 min manual keyframing |
| **BPM-Synced Headbop & 16-Beat Pan** | Included | Included | Manual per-beat keyframes |
| **Clean `#00FF00` Chroma Key Stage** | Included | Included | Manual solid layer + masking |
| **On-Device AI Face / Pet Cutout** | DIY (bring pre-cropped images) | Built-in (client-side AI) | Manual cutout / paid Pro tool |
| **Built-In Phonk 808 / Meme Beats** | No (bring Web Audio) | Built-in audio tracks + BPM sync | Import & align manually |
| **One-Click MP4 & GIF Export** | DIY (`renderAt` + encoder) | Built-in (720p free / 1080p60 Pro) | App export |

---

## License

MIT — see [LICENSE](LICENSE). Built and maintained by the team behind [BopMotion](https://bopmotion.com).
