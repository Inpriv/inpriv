# Inpriv design system

Ink, paper and clear liquid glass. This is the reference for how every Inpriv page looks and moves, and it is written to stand on its own: hand it to a person or a tool building a new page, and the result should be hard to tell apart from inpriv.xyz.

> **Building from this file:** keep your own content, structure and features, and take every visual decision (colour, type, spacing, radii, glass, motion, icons, layout, interaction) from here. Where something isn't covered, extrapolate from §1 rather than falling back to generic defaults. §13 is a complete, working starter page; start from it.

## In this repository

| What | Where |
|---|---|
| Tokens, glass, backdrop, header, motion | `common/ui/inpriv-ui.css` |
| Icons, theme, backdrop codes, lens, liquid pill, toasts, headline and counter motion | `common/ui/inpriv-ui.js` |
| Copying the core into every page | `node common/ui/sync.mjs` (`--check` in CI) |

Pages opt in to clear glass with `<html class="liquid">`; today that is inpriv.xyz, Mail and Temp. Without the class a page keeps the earlier frosted glass, so ID, Status and Admin are unchanged until they are moved over. Weaker devices keep clear glass without the bending (§6); `prefers-reduced-transparency` falls back to solid or frosted panels. Inside this repo, use the core rather than copying the starter page in §13.

Inpriv Cloud builds on the same core and adds a terminal, a queue and a timer. What is specific to it is in [.cloud/DESIGN.md](.cloud/DESIGN.md).

---

## 1. Principles

1. **Ink and paper.** Near-black warm ink on warm off-white paper, never pure `#000` / `#fff`. Greys are never "grey hex codes". They are the text colour at reduced opacity, so they stay warm in both themes.
2. **One warm accent.** A single orange (`--accent`) used sparingly: warnings, "hot" pills, selection, focus on key controls. Never as a background fill for large areas.
3. **Liquid glass over a living backdrop.** Every surface (card, pill, note, FAQ row, header button) is translucent glass floating above a slow-drifting layer of huge, faint text. The glass is **crystal clear** (no frost) and **bends** the background at its rounded edges like a thick lens, with a faint rainbow fringe at the rim (§6).
4. **Apple-native feel.** System fonts (SF Pro on Apple devices), generous corner radii, spring motion, 44px touch targets, iOS-style controls. It should feel like an iOS 26/27 app running in a browser.
5. **Calm and small.** Narrow single column (max 540–720px), short copy, lots of air. No ads, no stock photos, no gradients on text, no emoji in UI.
6. **Self-contained.** No web fonts, no icon fonts, no images, no third-party requests. Icons are inline SVG; CSS and JS are inlined into the page.
7. **Dark by default, light follows the system.** A theme button stores an explicit choice. Theme changes animate (§9).
8. **Bilingual-ready.** UI text can switch language with a soft blur cross-fade, and the default language follows the browser (§10).

---

## 2. Colour tokens

Use these CSS custom properties everywhere. **Never** hard-code colours in components.

### Dark (default)

| Token | Value | Use |
|---|---|---|
| `--bg` | `#0c0c0b` | Page background |
| `--text` | `#f2f1ed` | Primary text, icons on emphasis |
| `--text-2` | `rgb(242 241 237 / .62)` | Body copy, secondary text |
| `--text-3` | `rgb(242 241 237 / .40)` | Captions, hostnames, eyebrow, chevrons |
| `--fill` | `rgb(255 255 255 / .05)` | Subtle surface (pills, notes, FAQ rows) |
| `--fill-2` | `rgb(255 255 255 / .09)` | Tiles, hover states, glass buttons |
| `--fill-3` | `rgb(255 255 255 / .16)` | Strong fill, slider track, segmented thumb |
| `--hairline` | `rgb(255 255 255 / .08)` | 1px inner outlines |
| `--rim` | `rgb(255 255 255 / .45)` | Glass rim gradient start |
| `--spec` | `rgb(255 255 255 / .26)` | Specular top highlight on glass |
| `--glass-tint` | `linear-gradient(180deg, rgb(255 255 255/.09), rgb(255 255 255/.035))` | Fallback glass fill |
| `--shadow-lg` | `0 40px 80px -36px rgb(0 0 0/.85), 0 12px 30px -16px rgb(0 0 0/.6)` | Floating cards |
| `--shadow-sm` | `0 8px 20px -12px rgb(0 0 0/.7)` | Small glass elements |
| `--accent` | `#ff6a2b` | The one accent |
| `--solid` | `#f2f1ed` | Primary button fill |
| `--ink` | `#0c0c0b` | Text on primary button |
| `--focus` | `rgb(242 241 237 / .55)` | Focus ring |
| `--danger` | `#ff5f57` | Errors, "in use" dots |
| `--ticker-clear` | `rgb(255 255 255 / .10)` | Drifting backdrop text under clear glass (`--ticker`, `.035`, under frosted glass) |

### Light

| Token | Value |
|---|---|
| `--bg` | `#ebe9e4` |
| `--text` | `#141412` |
| `--text-2` | `rgb(20 20 18 / .62)` |
| `--text-3` | `rgb(20 20 18 / .42)` |
| `--fill` | `rgb(255 255 255 / .40)` |
| `--fill-2` | `rgb(255 255 255 / .60)` |
| `--fill-3` | `rgb(255 255 255 / .92)` |
| `--hairline` | `rgb(20 20 18 / .08)` |
| `--rim` | `rgb(255 255 255 / .95)` |
| `--spec` | `rgb(255 255 255 / .90)` |
| `--glass-tint` | `linear-gradient(180deg, rgb(255 255 255/.62), rgb(255 255 255/.38))` |
| `--shadow-lg` | `0 40px 80px -40px rgb(30 25 15/.3), 0 12px 30px -18px rgb(30 25 15/.22)` |
| `--shadow-sm` | `0 8px 20px -12px rgb(30 25 15/.3)` |
| `--accent` | `#e4511b` |
| `--solid` | `#141412` |
| `--ink` | `#f7f6f2` |
| `--focus` | `rgb(20 20 18 / .5)` |
| `--danger` | `#d63a32` |
| `--ticker-clear` | `rgb(20 20 18 / .11)` |

Light applies when `prefers-color-scheme: light` **and** `html` has no `data-theme="dark"`, or always when `html[data-theme="light"]`. Set `color-scheme` to match. `<meta name="theme-color">` is `#0c0c0b` (dark) / `#ebe9e4` (light).

`::selection { background: var(--accent); color: #fff; }`

---

## 3. Typography

System fonts only.

```css
--font:         -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI Variable Text", "Segoe UI", Roboto, "Helvetica Neue", sans-serif;
--font-display: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI Variable Display", "Segoe UI", Roboto, sans-serif;
--font-num:     ui-rounded, "SF Pro Rounded", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
--font-mono:    ui-monospace, "SF Mono", "Cascadia Mono", Menlo, Consolas, monospace;
```

| Role | Spec |
|---|---|
| Body | `400 15px/1.5 var(--font)`, `-webkit-font-smoothing: antialiased` |
| Eyebrow | `650 12px`, `letter-spacing: .12em`, uppercase, `--text-3` |
| H1 (hero) | `660 clamp(30px, 7vw, 42px)/1.08 var(--font-display)`, `letter-spacing: -.035em`, `text-wrap: balance`. **Two lines:** first in `--text`, second in a `<span>` in `--text-3` (e.g. "One address to keep. / One to throw away.") |
| Hero lead | 16px (15px on phones), `--text-2`, `max-width: 32em` |
| H2 (card / section) | `660 20px/1.2 var(--font-display)`, `letter-spacing: -.02em` |
| Brand wordmark | `680 22px/1 var(--font-display)` (21px under 440px), `letter-spacing: -.03em`; logo 26px |
| Card hostname / caption | 13px, weight 500, `--text-3` |
| Pill text | 13px (12.5px phones), weight 550 |
| Button | 15.5px, weight 600, `letter-spacing: -.01em` |
| Note / small | 13.5px, `--text-2` |
| Footer | 12.5px, `--text-3`; links weight 550 `--text-2` |

Weights are unusual on purpose (550, 650, 660, 680). Keep them. Never use weight 700+ except the backdrop ticker (800).

---

## 4. Layout and spacing

- **Shell:** `width: min(100% - 32px, 540px)` centred; on ≥640px screens `min(100% - 32px, 720px)`. Vertical padding `max(18px, safe-area-top)` top and `max(36px, safe-area-bottom)` bottom. Flex column with `gap: 20px`.
- **Header (`.top`):** min-height 44px; brand left, actions right (`gap: 8px`).
- **Hero:** flex column, `gap: 12px`, padding `14px 2px 4px` (4px top on phones), so the eyebrow sits 24px below the header on phones and 34px on wider screens. An empty notice slot above the hero must not take a gap of its own: `#bannerSlot:empty { display: none; }`.
- **Card grid (`.choices`):** `display: grid; gap: 14px`; two columns at ≥640px.
- **Spacing scale:** 2, 4, 6, 8, 10, 12, 14, 16, 20, 22px. Nothing larger than 22px inside components.
- **Radii:** cards 32px (28px phones), notes/FAQ 20px, tiles 14px, pills/buttons/badges `999px`.
- **Touch targets:** ≥40px everywhere, 44px on `pointer: coarse`.
- **Breakpoints:** 640px (two columns), 560px (compact cards: hide card description and button, show chevron; whole card is the link), 440px (icon-only header badges, shorter pill labels), 345px (tightest).

---

## 5. The backdrop (always present)

A fixed layer behind everything:

1. **Ticker:** two rows of **huge** (`800 clamp(150px, 34vh, 380px)/.82 var(--font-display)`, `letter-spacing: .06em`, `font-kerning: none`) random 4-character codes (alphabet `abcdefghjkmnpqrstuvwxyz23456789`, 6 codes per row) in `--ticker-clear`. The rows drift horizontally: row 1 over 150s, row 2 over 190s in reverse, infinite and linear, using `translate3d(-50%,0,0)` on a track holding the text twice. The codes stay **crystal clear**: no blur on the backdrop. Clarity is what makes the lens bending visible. The letters are see-through, so they must never touch: an overlap shows as a darker patch. Rows are spread with `display:grid; align-content: space-evenly`.
2. **Grain:** an `feTurbulence` noise SVG as a data-URI background at `opacity: .06`.

The ticker is what makes the glass visible. Without it the glass reads as flat grey. Pause the drift (`animation-play-state: paused`) while the user drags a control.

---

## 6. Liquid Glass (the signature)

Every surface gets the class `glass`. A surface is built from these layers:

1. **Fill:** almost transparent: `color-mix(in srgb, var(--bg) 0%, rgb(255 255 255/.03))`. Glass is **clear** by default. A "tinted" variant may mix up to ~60% `--bg`.
2. **Backdrop:**
   - **Chromium browsers:** `backdrop-filter: url(#lensN)`. This is an SVG lens filter (code in §13) that:
     - **magnifies the centre** about 7%;
     - **bends** content inward in a smooth band along the rounded edge (band ≈ 32% of the shorter side, 18–44px; peak shift ≈ 30px);
     - splits R/G/B with displacement scales ×1.03 / ×1.00 / ×0.97 for a faint **rainbow fringe**;
     - boosts saturation ×1.45;
     - uses **no blur** by default;
     - leaves **alpha alone**. Forcing it to 1 paints the panel black whenever something around it is fading in, because there is no backdrop to bend yet.
   - **Safari / Firefox fallback:** `backdrop-filter: blur(2px) saturate(160%)`.
3. **Rim and specular light:**

   ```
   box-shadow: 0 0 0 .5px rgb(0 0 0/.45),
     inset 1.5px 2px 1px -1px var(--spec),
     inset -1.5px -2px 1px -1px var(--spec),
     inset 0 0 0 .5px color-mix(in srgb, var(--spec) 45%, transparent),
     inset 0 0 26px -6px color-mix(in srgb, var(--spec) 35%, transparent),
     var(--shadow-sm);
   ```

   plus a 1px gradient border via `::before` (`linear-gradient(140deg, var(--rim), white/.1 26%, white/.02 50%, white/.08 74%, white/.3)`, masked to a ring).
4. **Pointer sheen (mouse only):** a `radial-gradient(420px circle at var(--mx) var(--my), white/.07, transparent 60%)` in `::after` that follows the cursor.

In this repo the lens is `bindLens()` in `common/ui/inpriv-ui.js`; it picks up `.glass` elements added later (toasts, sheets) and removes their filters when they leave the page.

**Performance rules for the lens:**
- The moving codes are almost the whole cost: every lens behind them is filtered again each time they move. Drive the drift with `steps()` so it moves about 1px per step, 30 times a second (`steps(4500)` over 150s, `steps(5700)` over 190s), not every frame.
- Draw displacement maps at **half resolution** and let `feImage` stretch them (they are smooth, so nothing is lost). Cache them by `w×h×radius`.
- Build a lens only when its panel comes within half a screen of the viewport (`IntersectionObserver`), and draw maps a few at a time (about 8ms per task), so a page full of panels never blocks a tap.
- **Pills that change width** (a button whose label changes, a counter) use a map made of two fixed round ends over a middle that is the same all along. It is right at every width, so it is never swapped. A swap shows: the bend jumps, and phones can leave part of the pill flat.
- When any other element **resizes during an animation**, only stretch the existing filter (update the `width`/`height` attributes). Rebuild the map 160ms after resizing stops.
- Never regenerate maps inside a `requestAnimationFrame` loop.

**Performance tiers** (`inpriv-ui.js`, kept per device for 7 days in `localStorage` as `inpriv_perf_v2`):

| Tier | What changes | Chosen when |
|---|---|---|
| full | Lens with rainbow rim (three displacements); codes step 30×/s | Default |
| simple (`html.lens-simple`) | One displacement, no rim; codes step 20×/s | ≤4 GB memory or ≤4 cores, or a median frame over 18ms |
| lite (`html.lite`) | No lens. The glass stays as clear as before and the codes still drift behind it (15×/s); they only stop bending at the edge. Motion loses its blur. Frosted pages get solid panels and still codes | ≤2 GB or ≤2 cores or Data Saver, or a median frame over 24ms |
| still (`html.lite.still`) | Lite with the codes held and counters that don't turn. Clear glass only | No graphics hardware, or a median frame over 30ms in lite |

The frame check runs 2.5s after load for 2s and steps down one tier at a time, checking again after each step.

Without a graphics chip, drawing the Cloud start page takes about 1,000% of a core at full, 550% at simple, 190% at lite and 45% at still. Dropping the lens saves nearly as much as solid panels did and keeps the look, so a weak device should never be given a flat grey page.

Apply glass to: cards, the note, FAQ rows, header buttons (language pill, theme button), toasts and sheets.

---

## 7. Components

### Header
- **Brand:** logo (two stacked triangles, a "diamond" ◆ split horizontally: `<path d="M12 2.4 18 11.4H6Z"/><path d="M6 12.6h12L12 21.6Z"/>`, 26px, filled `currentColor`) + wordmark. Nudge the logo `translateY(.11em)` for optical centring.
- **Actions:**
  - Language pill: glass, 40px tall, min-width 52px, 12.5px weight 600, text "PL"/"EN".
  - Theme button: glass circle, 40×40, 20px icon. It shows a **filled crescent moon with two small stars** in light mode and a **sun with a filled centre** in dark mode.
  - Header controls share one size: 40px with a mouse, 44px on touch screens (`pointer: coarse`). Icons in them use `--text`.
  - Both buttons press to `scale(.88)` with a spring.

### Card (`.choice`)
- Glass, padding 22px (phones `16px 16px 16px 14px`), radius 32px (phones 28px), grid with `gap: 14px`. The whole card is an `<a>`.
- **Head row:** a **tile** (44×44, radius 14, `--fill-2`, `inset 0 1px .5px var(--spec), inset 0 0 0 1px var(--hairline)`, 20px icon), then the title (H2) and the hostname/caption under it (13px `--text-3`). A chevron on the far right appears on phones only.
- Description paragraph in `--text-2` (hidden ≤560px).
- **Pills row:** `gap: 6px`.
- Full-width button (hidden ≤560px).
- **Hover:** `translateY(-2px)`. **Active:** `scale(.985)`. Spring transition.

### Pill
30px tall (28 on phones), padding `0 12px`, radius 999, `--fill` + `inset 0 0 0 1px var(--hairline)`, 15px icon + label, `--text-2`. **Hot** variant (time limits, warnings): text and icon in `--accent`.

### Buttons
- **Primary:** 52px tall, radius 999, `background: var(--solid); color: var(--ink)`, shadow `inset 0 1px .5px white/.5, inset 0 -2px 5px black/.12, 0 12px 26px -14px black/.7`. A glossy top-half highlight goes in `::before` (`linear-gradient(white/.22, transparent)` on the top 48%). Label and a trailing arrow icon.
- **Glass:** the same shape, `--fill-2` + `inset 0 1px .5px var(--spec), inset 0 0 0 1px var(--hairline), var(--shadow-sm)`. Hover: `--fill-3`.
- **Press:** `scale(.97)` with a spring.

### Note
A glass row with radius 20 and padding `14px 16px`. Info icon in `--text-3` on the left, 13.5px `--text-2` text. Use it for one important caveat.

### FAQ (accordion)
- Section H2 "Questions". Rows are `<details>`, glass, radius 20, `gap: 8px` between rows.
- `summary`: padding `14px 16px`, 15px weight 600, chevron on the right in `--text-3`, rotated 90° when closed and −90° when open (spring, .42s).
- Answer: 14px `--text-2`, padding `0 16px 16px`.
- **Opening must animate**:
  - intercept the click and animate the answer's `height` and `opacity` with the Web Animations API (420ms, `cubic-bezier(.22,1,.36,1)`);
  - keep `<details>` open while closing;
  - add `overflow: clip` to the row.

### Footer
`© 2026 <Brand>` in `--text-3` on the left. On the right, pill-shaped links (min-height 40px, radius 999, icon + label, weight 550, `--text-2`, hover `--fill-2`).

### Slider (iOS 27 style, if a slider is needed)
- **Track:** 6px tall, radius 9, `--fill-3`. **Fill:** `#0a84ff` up to the thumb centre.
- **Thumb at rest:** a white capsule 38×24 with a soft shadow.
- **Thumb while held:**
  - it springs (`.5s var(--spring)`) into a ~64×38 **clear glass lens** that **magnifies the track ×1.45** inside it;
  - the track bends along the lens's curved ends;
  - it has a bright thin rim and a shadow underneath;
  - it stretches slightly in the drag direction (`scale(1+s, 1-.6s)`).
- Draw the lens contents on a `<canvas>` by ray-mapping each pixel through a rounded-rect lens. Hide the real track under the lens with a CSS mask.
- Value is continuous (step 0.1) and updates once per frame.

### Loading state
Loading is glass too, never a dark solid box.
- **Card:** a `glass` panel (radius 24, padding 18px) that the backdrop shows and bends through.
- **Header row:** a 36px tile (`--fill-3`, icon in `--text`), a title in `--text` (14px, weight 600), one line in `--text-2` (12.5px), and a small spinner in `--text-2` on the right.
- **Placeholder rows:** 64px tall, radius 18, `--fill-2`, each with a 34px circle and two 8px bars in `color-mix(in srgb, var(--text) 22%, transparent)` (55% and 82% wide).
- **Pulse:** the rows breathe between opacity .7 and 1 (1.5s, `ease-in-out`, alternate). They stay still with reduced motion.
- **Toolbar stand-ins:** 48px capsules in `--fill-2` with the specular rim (`inset 0 1px .5px var(--spec), inset 0 0 0 1px var(--hairline)`).
- **Inside another panel** (e.g. a message body that is decrypting), drop the card's glass so glass never stacks on glass.
- **One loading card per wait.** When a step finishes and another starts ("Opening…" then "Fetching…"), keep the same card and change its words; rebuilding it makes the screen look like it loads twice. Stand-ins must match the real controls' height exactly (including the taller touch sizes) so nothing shifts when they swap.
- **Hand-over:** when content arrives, pin the loading card over the list and fade it out (260ms) while the first rows rise in underneath; never leave an empty frame.

### List rows
Rows in a list (messages, sessions, records) are `glass` too: radius 20, padding `10px 14px 10px 10px`, a 40px avatar circle, a title (15px, weight 600) and two lines in `--text-3`/`--text-2`. Unread or highlighted rows get a slightly stronger fill (`rgb(255 255 255 / .07)` in dark) and keep the glass rim. Rows rise in with a 30ms stagger, only for those on the first screen.

### State dot
A 10px circle in front of a name: `--text` when free or fine, `--danger` when in use, `#f7a01d` while it restarts. That orange is yellower than `--accent`, which is too close to the red to tell apart at this size. Dots don't pulse, and the words next to them always say the same thing.

### Toast
A glass capsule at the bottom centre, min-height 54px, padding `14px 26px 14px 22px`, 14px weight 550. It lies over text, and clear glass over text can't be read. So the middle is calm (`--bg`, inset 9px, blurred 5px) and only the rim is clear. Enter `translateY(18px) scale(.94)` → 0 with a spring; leave fading down.

---

## 8. Icons

- 24×24 viewBox, **stroke** icons: `fill:none; stroke:currentColor; stroke-width:1.8; stroke-linecap:round; stroke-linejoin:round`.
- Default size 18px. Tiles use 20px, pills 15px, footer 16px.
- Inline them via an SVG `<symbol>` sprite and `<svg class="i"><use href="#i-name"/></svg>`. Write `<i data-icon="name"></i>` placeholders in markup and replace them at load.
- Style: geometric, rounded, slightly soft (Lucide-like).

Core set (paste into the sprite):

```js
const ICONS = {
  mail: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7.5 8 6 8-6"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2.5"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/>',
  'shield-check': '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/><path d="m9 12 2 2 4-4"/>',
  id: '<rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="9" cy="11" r="2"/><path d="M6 16a3 3 0 0 1 6 0"/><path d="M15 10h3M15 14h3"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  key: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="m10.7 12.3 9.8-9.8"/><path d="m16 7 3 3"/><path d="m19 4 2 2"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  hourglass: '<path d="M6 2h12M6 22h12"/><path d="M7 2v3a5 5 0 0 0 10 0V2"/><path d="M7 22v-3a5 5 0 0 1 10 0v3"/>',
  activity: '<path d="M3 12h4l3-8 4 16 3-8h4"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 8h.01"/>',
  alert: '<circle cx="12" cy="12" r="9"/><path d="M12 8v4.5"/><path d="M12 16h.01"/>',
  check: '<circle cx="12" cy="12" r="9"/><path d="m8.5 12 2.5 2.5 4.5-5"/>',
  chevron: '<path d="m9 6 6 6-6 6"/>',
  'arrow-right': '<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',
  external: '<path d="M14 4h6v6"/><path d="M10 14 20 4"/><path d="M19 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h4"/>',
  copy: '<rect x="9" y="9" width="12" height="12" rx="2.5"/><path d="M5 15H4a1 1 0 0 1-1-1V5a2 2 0 0 1 2-2h9a1 1 0 0 1 1 1v1"/>',
  close: '<path d="M18 6 6 18M6 6l12 12"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a14 14 0 0 1 0 18 14 14 0 0 1 0-18Z"/>',
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9v10a2 2 0 0 0 2 2h3v-6h4v6h3a2 2 0 0 0 2-2V9"/>',
  zap: '<path d="M13 2 4 14h7l-1 8 9-12h-7Z"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
  trash: '<path d="M4 7h16"/><path d="M10 11v6M14 11v6"/><path d="m6 7 1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12"/><path d="M9 7V4h6v3"/>',
  download: '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M4 21h16"/>',
  sun: '<circle cx="12" cy="12" r="4.2" style="fill:currentColor"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M19.5 15.2A7.8 7.8 0 0 1 9 4.6a7.9 7.9 0 1 0 10.5 10.6Z" style="fill:currentColor"/><path d="M16.6 3.4v3.2M15 5h3.2"/><path d="M20.4 8.6v1.8M19.5 9.5h1.8"/>',
  github: '<path style="fill:currentColor;stroke:none" d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.08.63-1.33-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.58 9.58 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2Z"/>'
};
```

For a new icon, draw it in the same style: 24 grid, 1.8 stroke, rounded joins, 3–4px corner radii on rectangles.

---

## 9. Motion

Easing tokens:
```css
--spring: cubic-bezier(.34, 1.56, .64, 1);  /* presses, toggles, hovers, thumbs */
--out:    cubic-bezier(.22, 1, .36, 1);     /* entrances, accordions, fades */
```

- **Entrance:** the class `.reveal` plays `rise` (`opacity 0, translateY(10px)` → normal) for .6s `--out`. Stagger with `.d1`…`.d5` (40ms steps): header, hero, cards, then note/FAQ/footer.
- **Headline:** the hero H1 arrives word by word: `translateY(.7em) rotate(5deg) blur(8px)` → normal, .72s `--out`, 65ms apart (`InprivUI.words`).
- **Counters:** only the digits that changed turn over. The old one rolls up and away, the new one follows (.36s, `InprivUI.roll`). Use it for countdowns and counts, with tabular figures.
- **Nothing pulses forever.** An animation either answers something the user did or shows that something changed.
- **Press:** buttons `scale(.88–.97)`, cards and FAQ rows `scale(.98–.985)`, with a .3s spring.
- **Hover (mouse only):** cards lift 2px. Glass gets the pointer sheen.
- **Theme change:**
  - use the View Transitions API, with the new theme spreading from the tapped button as a soft-edged circle (.95s `cubic-bezier(.5,0,.2,1)`);
  - the old page settles to `scale(.97)` with `blur(2px) brightness(.92)`;
  - a ring ripple scales from .5 to 4.5 and fades out;
  - the sun and moon swap with a spin (`rotate(-150deg) scale(.3)` → normal, spring);
  - fallback: cross-fade all colours over .6s.
- **Language change:** a View Transition where the old text fades out with `blur(8px)` (.22s), then the new text fades in from `blur(8px)` (.45s `--out`, .12s delay).
- **Accordion:** height and opacity, 420ms `--out`; the chevron rotates with a spring.
- **Reduced motion:** all animations and transitions go to 0.01ms, and the ticker stops.

---

## 10. Behaviour

- **Theme:** use the system theme until the user taps the toggle. Store the choice in `localStorage` (`<brand>_theme`) and set it on `html[data-theme]`.
- **Language:** the default comes from `navigator.languages[0]`. It is the second language when that starts with the language's code (e.g. `pl`), otherwise English. The toggle shows the *other* language's code and stores the choice. Keep translations in `data-<lang>` attributes and swap `innerHTML`, so inline links survive. Update `html[lang]`.
- **Weak devices:** see the performance tiers in §6. They lose the bending first, then the drift, never the glass itself.
- **No tracking:** no analytics, no third-party requests, no external fonts.

---

## 11. Copy and tone

- Short, plain, confident. Fragments are fine in headlines ("Small services. Clear rules.").
- Hero H1 is two short sentences. The second, greyed line contrasts or completes the first.
- An eyebrow above the H1 names the category in 1–2 words.
- Card descriptions: one sentence. Pills: 1–3 words ("E2E encrypted", "No account", "Gone after 24 hours").
- Honest caveats go in a single **note** directly under the cards.
- FAQ: 4–7 questions phrased as the visitor would ask them. Answers are 1–3 sentences.

---

## 12. Do / Don't

| Do | Don't |
|---|---|
| Use tokens for every colour | Use pure black/white or new greys |
| Keep glass clear and let the backdrop show | Frost the glass heavily or make cards opaque |
| One accent, used rarely | Add a second brand colour, gradients on text or big orange areas |
| System fonts, the weights listed | Load Google Fonts, use bold 700 for headings |
| Large radii (20–32) and capsules | Square corners or small 4–8px radii on surfaces |
| Spring presses, staggered reveals | Linear easing, bouncy entrances, parallax, endless pulsing |
| Let weak devices drop the lens | Swap the glass for flat grey panels |
| Inline SVG stroke icons | Emoji, icon fonts, filled icon sets |
| Narrow single column | Wide multi-column marketing layouts, hero images |

---

## 13. Starter page (complete reference implementation)

Copy this whole file as the base of any new page, then replace the content. It includes the tokens, backdrop, glass lens, header, hero, cards, note, FAQ, footer, theme and language switching. Only change what the user's content requires.

```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="theme-color" content="#0c0c0b" media="(prefers-color-scheme: dark)">
<meta name="theme-color" content="#ebe9e4" media="(prefers-color-scheme: light)">
<title>Brand</title>
<script>try{var t=localStorage.getItem('brand_theme');if(t)document.documentElement.dataset.theme=t}catch(e){}</script>
<style>
:root{color-scheme:dark;--bg:#0c0c0b;--text:#f2f1ed;--text-2:rgb(242 241 237/.62);--text-3:rgb(242 241 237/.4);--fill:rgb(255 255 255/.05);--fill-2:rgb(255 255 255/.09);--fill-3:rgb(255 255 255/.16);--hairline:rgb(255 255 255/.08);--rim:rgb(255 255 255/.45);--spec:rgb(255 255 255/.26);--shadow-lg:0 40px 80px -36px rgb(0 0 0/.85),0 12px 30px -16px rgb(0 0 0/.6);--shadow-sm:0 8px 20px -12px rgb(0 0 0/.7);--accent:#ff6a2b;--solid:#f2f1ed;--ink:#0c0c0b;--focus:rgb(242 241 237/.55);--ticker-clear:rgb(255 255 255/.1);
--font:-apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI Variable Text","Segoe UI",Roboto,"Helvetica Neue",sans-serif;--font-display:-apple-system,BlinkMacSystemFont,"SF Pro Display","Segoe UI Variable Display","Segoe UI",Roboto,sans-serif;
--spring:cubic-bezier(.34,1.56,.64,1);--out:cubic-bezier(.22,1,.36,1)}
@media (prefers-color-scheme:light){:root:not([data-theme="dark"]){color-scheme:light;--bg:#ebe9e4;--text:#141412;--text-2:rgb(20 20 18/.62);--text-3:rgb(20 20 18/.42);--fill:rgb(255 255 255/.4);--fill-2:rgb(255 255 255/.6);--fill-3:rgb(255 255 255/.92);--hairline:rgb(20 20 18/.08);--rim:rgb(255 255 255/.95);--spec:rgb(255 255 255/.9);--shadow-lg:0 40px 80px -40px rgb(30 25 15/.3),0 12px 30px -18px rgb(30 25 15/.22);--shadow-sm:0 8px 20px -12px rgb(30 25 15/.3);--accent:#e4511b;--solid:#141412;--ink:#f7f6f2;--focus:rgb(20 20 18/.5);--ticker-clear:rgb(20 20 18/.11)}}
:root[data-theme="light"]{color-scheme:light;--bg:#ebe9e4;--text:#141412;--text-2:rgb(20 20 18/.62);--text-3:rgb(20 20 18/.42);--fill:rgb(255 255 255/.4);--fill-2:rgb(255 255 255/.6);--fill-3:rgb(255 255 255/.92);--hairline:rgb(20 20 18/.08);--rim:rgb(255 255 255/.95);--spec:rgb(255 255 255/.9);--shadow-lg:0 40px 80px -40px rgb(30 25 15/.3),0 12px 30px -18px rgb(30 25 15/.22);--shadow-sm:0 8px 20px -12px rgb(30 25 15/.3);--accent:#e4511b;--solid:#141412;--ink:#f7f6f2;--focus:rgb(20 20 18/.5);--ticker-clear:rgb(20 20 18/.11)}
*,*::before,*::after{box-sizing:border-box}
html{-webkit-tap-highlight-color:transparent;-webkit-text-size-adjust:100%}
body{margin:0;min-height:100dvh;background:var(--bg);color:var(--text);font:400 15px/1.5 var(--font);-webkit-font-smoothing:antialiased;overflow-x:hidden}
h1,h2{text-wrap:balance}::selection{background:var(--accent);color:#fff}:focus-visible{outline:2px solid var(--focus);outline-offset:3px}
a{color:inherit}button{font:inherit;color:inherit}
.i{width:18px;height:18px;flex:none;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round;vertical-align:middle}
.logo{width:26px;height:26px;flex:none;fill:currentColor}

/* backdrop */
.backdrop{position:fixed;inset:0;z-index:-1;overflow:hidden;pointer-events:none}
.ticker{position:absolute;inset:0;display:grid;align-content:space-evenly;color:var(--ticker-clear);font:800 clamp(150px,34vh,380px)/.82 var(--font-display);letter-spacing:.06em;font-kerning:none;white-space:nowrap;user-select:none}
.track{display:flex;width:max-content;animation:ticker 150s steps(4500) infinite;will-change:transform}
.track:nth-child(2){animation-duration:190s;animation-direction:reverse;animation-timing-function:steps(5700)}
.track span{padding-right:.3em}
@keyframes ticker{to{transform:translate3d(-50%,0,0)}}
.grain{position:absolute;inset:0;opacity:.06;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='180' height='180'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")}

/* liquid glass */
.glass{position:relative;isolation:isolate;
 background:rgb(255 255 255/.03);
 -webkit-backdrop-filter:blur(2px) saturate(160%);backdrop-filter:blur(2px) saturate(160%);
 box-shadow:0 0 0 .5px rgb(0 0 0/.45),inset 1.5px 2px 1px -1px var(--spec),inset -1.5px -2px 1px -1px var(--spec),inset 0 0 0 .5px color-mix(in srgb,var(--spec) 45%,transparent),inset 0 0 26px -6px color-mix(in srgb,var(--spec) 35%,transparent),var(--shadow-sm)}
.glass::before{content:"";position:absolute;inset:0;z-index:-1;padding:1px;border-radius:inherit;pointer-events:none;background:linear-gradient(140deg,var(--rim),rgb(255 255 255/.1) 26%,rgb(255 255 255/.02) 50%,rgb(255 255 255/.08) 74%,rgb(255 255 255/.3));-webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude}

/* shell + header */
.shell{width:min(100% - 32px,540px);margin:0 auto;padding:max(18px,env(safe-area-inset-top)) 0 max(36px,env(safe-area-inset-bottom));display:flex;flex-direction:column;gap:20px}
.top{display:flex;align-items:center;justify-content:space-between;gap:10px;min-height:44px}
.brand{display:inline-flex;align-items:center;gap:9px;text-decoration:none;font:680 22px/1 var(--font-display);letter-spacing:-.03em}
.brand .logo{transform:translateY(.11em)}
.top-actions{display:flex;align-items:center;gap:8px}
.hbtn{height:40px;min-width:40px;padding:0 14px;border:0;border-radius:999px;display:inline-grid;place-items:center;cursor:pointer;font-size:12.5px;font-weight:600;color:var(--text);transition:transform .3s var(--spring)}
.hbtn:active{transform:scale(.88)}
.hbtn.round{width:40px;padding:0}.hbtn .i{width:20px;height:20px}
@media (pointer:coarse){.hbtn{height:44px;min-width:44px}.hbtn.round{width:44px}}

/* hero */
.hero{display:flex;flex-direction:column;gap:12px;padding:14px 2px 4px}
.eyebrow{margin:0;color:var(--text-3);font-size:12px;font-weight:650;letter-spacing:.12em;text-transform:uppercase}
.hero h1{margin:0;font:660 clamp(30px,7vw,42px)/1.08 var(--font-display);letter-spacing:-.035em}
.hero h1 span{color:var(--text-3)}
.hero p{margin:0;color:var(--text-2);font-size:16px;max-width:32em}

/* cards */
.choices{display:grid;gap:14px}
.choice{display:grid;gap:14px;padding:22px;border-radius:32px;text-decoration:none;transition:transform .3s var(--spring)}
@media (hover:hover){.choice:hover{transform:translateY(-2px)}}
.choice:active{transform:scale(.985)}
.choice-head{display:flex;align-items:center;gap:12px}.choice-head>div{flex:1;min-width:0}
.tile{width:44px;height:44px;flex:none;border-radius:14px;display:grid;place-items:center;background:var(--fill-2);box-shadow:inset 0 1px .5px var(--spec),inset 0 0 0 1px var(--hairline)}
.tile .i{width:20px;height:20px}
.choice h2{margin:0;font:660 20px/1.2 var(--font-display);letter-spacing:-.02em}
.choice-host{display:block;color:var(--text-3);font-size:13px;font-weight:500;margin-top:2px}
.go{display:none;color:var(--text-3)}
.choice p{margin:0;color:var(--text-2)}
.pills{display:flex;flex-wrap:wrap;gap:6px}
.pill{display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 12px;border-radius:999px;background:var(--fill);box-shadow:inset 0 0 0 1px var(--hairline);color:var(--text-2);font-size:13px;font-weight:550;white-space:nowrap}
.pill .i{width:15px;height:15px}.pill.hot{color:var(--accent)}
.btn{position:relative;isolation:isolate;display:inline-flex;align-items:center;justify-content:center;gap:9px;height:52px;padding:0 20px;border:0;border-radius:999px;font-size:15.5px;font-weight:600;letter-spacing:-.01em;cursor:pointer;text-decoration:none;color:var(--text);transition:transform .3s var(--spring),background .2s}
.btn-primary{overflow:hidden;background:var(--solid);color:var(--ink);box-shadow:inset 0 1px .5px rgb(255 255 255/.5),inset 0 -2px 5px rgb(0 0 0/.12),0 12px 26px -14px rgb(0 0 0/.7)}
.btn-primary::before{content:"";position:absolute;inset:1px 1px 52%;z-index:-1;border-radius:999px 999px 40% 40%/999px 999px 16px 16px;background:linear-gradient(rgb(255 255 255/.22),transparent)}
.btn-glass{background:var(--fill-2);box-shadow:inset 0 1px .5px var(--spec),inset 0 0 0 1px var(--hairline),var(--shadow-sm)}
.choice .btn{width:100%}.choice:active .btn{transform:scale(.97)}

/* note */
.note{display:flex;gap:10px;align-items:flex-start;margin:0;padding:14px 16px;border-radius:20px;color:var(--text-2);font-size:13.5px}
.note .i{margin-top:1px;color:var(--text-3)}

/* faq */
.faq{display:flex;flex-direction:column;gap:8px}
.faq h2{margin:6px 2px 4px;font:660 20px/1.2 var(--font-display);letter-spacing:-.02em}
.faq details{border-radius:20px;overflow:clip}
.faq summary{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:14px 16px;cursor:pointer;list-style:none;font-size:15px;font-weight:600}
.faq summary::-webkit-details-marker{display:none}
.faq summary .i{color:var(--text-3);transform:rotate(90deg);transition:transform .42s var(--spring)}
.faq details[open] summary .i{transform:rotate(-90deg)}.faq details.closing summary .i{transform:rotate(90deg)}
.faq-a{overflow:hidden}
.faq p{margin:0;padding:0 16px 16px;color:var(--text-2);font-size:14px}

/* footer */
footer{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;padding:8px 2px 0;color:var(--text-3);font-size:12.5px}
footer nav{display:flex;gap:4px}
footer a{display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:0 12px;border-radius:999px;color:var(--text-2);text-decoration:none;font-weight:550}
footer a:hover{background:var(--fill-2);color:var(--text)}

@media (min-width:640px){.shell{width:min(100% - 32px,720px)}.choices{grid-template-columns:1fr 1fr}.choice{grid-template-rows:auto 1fr auto auto}}
@media (max-width:560px){.hero{padding-top:4px}.hero p{font-size:15px}.choice{gap:12px;padding:16px 16px 16px 14px;border-radius:28px}.choice p,.choice .btn{display:none}.go{display:block}.pill{height:28px;padding:0 10px;font-size:12.5px}.note{font-size:13px}footer a{padding:0 4px}}

/* motion */
.reveal{animation:rise .6s var(--out) backwards}
.d1{animation-delay:40ms}.d2{animation-delay:80ms}.d3{animation-delay:120ms}.d4{animation-delay:160ms}.d5{animation-delay:200ms}
@keyframes rise{from{opacity:0;transform:translateY(10px)}}
::view-transition-old(root),::view-transition-new(root){animation:none;mix-blend-mode:normal}
html.vt-theme::view-transition-new(root){animation:vt-in .9s cubic-bezier(.5,0,.2,1) both}
@keyframes vt-in{from{clip-path:circle(0 at var(--vt-x) var(--vt-y))}to{clip-path:circle(150vmax at var(--vt-x) var(--vt-y))}}
html.vt-theme::view-transition-old(root){animation:vt-settle .9s cubic-bezier(.65,0,.25,1) both;transform-origin:var(--vt-x) var(--vt-y)}
@keyframes vt-settle{to{transform:scale(.97);filter:blur(2px) brightness(.92)}}
html.vt-lang::view-transition-old(root){animation:lo .22s ease-in both}
html.vt-lang::view-transition-new(root){animation:li .45s var(--out) .12s both}
@keyframes lo{to{opacity:0;filter:blur(8px)}}@keyframes li{from{opacity:0;filter:blur(8px)}}
.swap .i{animation:ticon .7s var(--spring) both}@keyframes ticon{from{opacity:0;transform:rotate(-150deg) scale(.3)}}
@media (prefers-reduced-motion:reduce){*,*::before,*::after{animation-duration:.01ms!important;animation-iteration-count:1!important;transition-duration:.01ms!important}}
</style>
</head>
<body>
<div class="backdrop" aria-hidden="true"><div class="ticker"><div class="track"></div><div class="track"></div></div><div class="grain"></div></div>

<div class="shell">
  <header class="top">
    <a class="brand reveal" href="/"><svg class="logo" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.4 18 11.4H6Z"/><path d="M6 12.6h12L12 21.6Z"/></svg><span>Brand</span></a>
    <div class="top-actions reveal">
      <button class="hbtn glass" id="lang" type="button">PL</button>
      <button class="hbtn round glass" id="theme" type="button" aria-label="Switch theme"></button>
    </div>
  </header>

  <section class="hero">
    <p class="eyebrow reveal d1" data-pl="Kategoria">Category</p>
    <h1 class="reveal d1"><b style="font-weight:inherit" data-pl="Pierwsze zdanie.">First sentence.</b><br><span data-pl="Drugie zdanie.">Second sentence.</span></h1>
    <p class="reveal d2" data-pl="Jedno zdanie opisu.">One sentence that explains it.</p>
  </section>

  <main class="choices">
    <a class="choice glass reveal d3" href="#">
      <div class="choice-head"><span class="tile"><i data-icon="mail"></i></span><div><h2>Item</h2><span class="choice-host">item.example.com</span></div><i data-icon="chevron" class="go"></i></div>
      <p>One-sentence description.</p>
      <div class="pills"><span class="pill"><i data-icon="lock"></i>Feature</span><span class="pill hot"><i data-icon="clock"></i>Limit</span></div>
      <span class="btn btn-primary">Open <i data-icon="arrow-right"></i></span>
    </a>
    <a class="choice glass reveal d3" href="#">
      <div class="choice-head"><span class="tile"><i data-icon="hourglass"></i></span><div><h2>Other</h2><span class="choice-host">other.example.com</span></div><i data-icon="chevron" class="go"></i></div>
      <p>One-sentence description.</p>
      <div class="pills"><span class="pill"><i data-icon="user"></i>No account</span></div>
      <span class="btn btn-glass">Try it <i data-icon="arrow-right"></i></span>
    </a>
  </main>

  <p class="note glass reveal d5"><i data-icon="info"></i><span>One honest caveat goes here.</span></p>

  <section class="faq reveal d5"><h2>Questions</h2>
    <details class="glass"><summary>Question one?<i data-icon="chevron"></i></summary><div class="faq-a"><p>Short answer.</p></div></details>
    <details class="glass"><summary>Question two?<i data-icon="chevron"></i></summary><div class="faq-a"><p>Short answer.</p></div></details>
  </section>

  <footer class="reveal d5"><span>&copy; 2026 Brand</span><nav><a href="#"><i data-icon="shield"></i>Privacy</a><a href="#"><i data-icon="github"></i>Source</a></nav></footer>
</div>

<script>
(function(){
var doc=document,root=doc.documentElement;
/* ---- icons: paste the ICONS object from §8 here ---- */
var ICONS={mail:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7.5 8 6 8-6"/>',lock:'<rect x="4" y="11" width="16" height="10" rx="2.5"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',hourglass:'<path d="M6 2h12M6 22h12"/><path d="M7 2v3a5 5 0 0 0 10 0V2"/><path d="M7 22v-3a5 5 0 0 1 10 0v3"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5"/><path d="M12 8h.01"/>',chevron:'<path d="m9 6 6 6-6 6"/>','arrow-right':'<path d="M5 12h14"/><path d="m13 6 6 6-6 6"/>',shield:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/>',github:'<path style="fill:currentColor;stroke:none" d="M12 2a10 10 0 0 0-3.16 19.49c.5.09.68-.22.68-.48v-1.7c-2.78.6-3.37-1.34-3.37-1.34-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.08.63-1.33-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02a9.58 9.58 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 12 2Z"/>',sun:'<circle cx="12" cy="12" r="4.2" style="fill:currentColor"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',moon:'<path d="M19.5 15.2A7.8 7.8 0 0 1 9 4.6a7.9 7.9 0 1 0 10.5 10.6Z" style="fill:currentColor"/><path d="M16.6 3.4v3.2M15 5h3.2"/><path d="M20.4 8.6v1.8M19.5 9.5h1.8"/>'};
var sp='<svg xmlns="http://www.w3.org/2000/svg" style="position:absolute;width:0;height:0" aria-hidden="true">';
for(var k in ICONS)sp+='<symbol id="i-'+k+'" viewBox="0 0 24 24">'+ICONS[k]+'</symbol>';
doc.body.insertAdjacentHTML('afterbegin',sp+'</svg>');
function icon(n,c){return '<svg class="i'+(c?' '+c:'')+'" aria-hidden="true"><use href="#i-'+n+'"/></svg>'}
doc.querySelectorAll('i[data-icon]').forEach(function(e){e.outerHTML=icon(e.dataset.icon,e.className)});

/* ---- backdrop codes ---- */
var abc='abcdefghjkmnpqrstuvwxyz23456789';
doc.querySelectorAll('.track').forEach(function(t){var c=[];for(var i=0;i<6;i++){var s='';for(var j=0;j<4;j++)s+=abc[Math.random()*abc.length|0];c.push(s)}var r=c.join(' ');t.innerHTML='<span>'+r+'</span><span>'+r+'</span>'});

/* ---- theme ---- */
var tb=doc.getElementById('theme'),mq=matchMedia('(prefers-color-scheme: light)');
function eff(){return root.dataset.theme||(mq.matches?'light':'dark')}
function sync(){tb.innerHTML=icon(eff()==='dark'?'sun':'moon')}
sync();mq.addEventListener('change',sync);
tb.addEventListener('click',function(){var t=eff()==='dark'?'light':'dark';
 function apply(){root.dataset.theme=t;try{localStorage.setItem('brand_theme',t)}catch(e){}sync();tb.classList.remove('swap');void tb.offsetWidth;tb.classList.add('swap')}
 if(!doc.startViewTransition||matchMedia('(prefers-reduced-motion: reduce)').matches){apply();return}
 var r=tb.getBoundingClientRect();root.style.setProperty('--vt-x',r.left+r.width/2+'px');root.style.setProperty('--vt-y',r.top+r.height/2+'px');
 root.classList.add('vt-theme');var d=function(){root.classList.remove('vt-theme')};doc.startViewTransition(apply).finished.then(d,d)});

/* ---- language (second language = Polish here; change the code) ---- */
var L2='pl',lb=doc.getElementById('lang'),els=[].slice.call(doc.querySelectorAll('[data-'+L2+']'));
els.forEach(function(e){e.dataset.en=e.innerHTML});
var saved=null;try{saved=localStorage.getItem('brand_lang')}catch(e){}
var two=(saved||(navigator.languages&&navigator.languages[0])||navigator.language||'en').toLowerCase().indexOf(L2)===0;
function applyLang(){els.forEach(function(e){e.innerHTML=two?e.dataset[L2]:e.dataset.en});lb.textContent=two?'EN':L2.toUpperCase();root.lang=two?L2:'en'}
applyLang();
lb.addEventListener('click',function(){two=!two;try{localStorage.setItem('brand_lang',two?L2:'en')}catch(e){}
 if(!doc.startViewTransition){applyLang();return}root.classList.add('vt-lang');var d=function(){root.classList.remove('vt-lang')};doc.startViewTransition(applyLang).finished.then(d,d)});

/* ---- FAQ: smooth open/close ---- */
doc.querySelectorAll('.faq details').forEach(function(d){var s=d.querySelector('summary'),b=d.querySelector('.faq-a'),a=null;
 s.addEventListener('click',function(e){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;e.preventDefault();
  var open=!d.open||d.classList.contains('closing'),from=d.open?b.getBoundingClientRect().height:0;if(a)a.cancel();
  d.classList.toggle('closing',!open);d.open=true;var to=open?b.scrollHeight:0;
  a=b.animate([{height:from+'px',opacity:open?0:1},{height:to+'px',opacity:open?1:0}],{duration:420,easing:'cubic-bezier(.22,1,.36,1)'});
  a.onfinish=function(){a=null;if(!open){d.open=false;d.classList.remove('closing')}}})});

/* ---- Liquid Glass lens (Chromium): refraction + rainbow rim, crystal clear ---- */
if(!/Chrome\//.test(navigator.userAgent))return;
var NS='http://www.w3.org/2000/svg',svg=doc.createElementNS(NS,'svg');svg.setAttribute('width','0');svg.setAttribute('height','0');svg.style.position='absolute';doc.body.appendChild(svg);
function el(n,a){var e=doc.createElementNS(NS,n);for(var k in a)e.setAttribute(k,a[k]);return e}
var S=120,cache={};
function lensMap(w,h,r){var key=w+'x'+h+'x'+r;if(cache[key])return cache[key];
 var c=doc.createElement('canvas');c.width=w;c.height=h;var x=c.getContext('2d'),im=x.createImageData(w,h),d=im.data;
 r=Math.min(r,w/2,h/2);var bz=Math.min(44,Math.max(18,Math.min(w,h)*.32)),A=Math.min(30,bz*.9),MAG=.07;
 function sdf(px,py){var qx=Math.abs(px)-(w/2-r),qy=Math.abs(py)-(h/2-r);return Math.hypot(Math.max(qx,0),Math.max(qy,0))+Math.min(Math.max(qx,qy),0)-r}
 for(var j=0;j<h;j++)for(var i=0;i<w;i++){var px=i+.5-w/2,py=j+.5-h/2,s0=sdf(px,py),t=Math.min(1,Math.max(0,-s0/bz)),m=1-t,k=(j*w+i)*4;
  m=m*m*(3-2*m);m=m*m;var ox=-px*MAG,oy=-py*MAG;
  if(m>0){var nx=sdf(px+2,py)-sdf(px-2,py),ny=sdf(px,py+2)-sdf(px,py-2),l=Math.hypot(nx,ny)||1;ox-=nx/l*A*m;oy-=ny/l*A*m}
  d[k]=Math.max(0,Math.min(255,128+ox*255/S));d[k+1]=Math.max(0,Math.min(255,128+oy*255/S));d[k+2]=128;d[k+3]=255}
 x.putImageData(im,0,0);return cache[key]=c.toDataURL()}
var glass=[].slice.call(doc.querySelectorAll('.glass'));
function build(t,n){var w=Math.round(t.offsetWidth),h=Math.round(t.offsetHeight);if(!w||!h)return;
 var id='lens'+n,f=doc.getElementById(id);if(!f){f=el('filter',{id:id,x:0,y:0,filterUnits:'userSpaceOnUse',primitiveUnits:'userSpaceOnUse','color-interpolation-filters':'sRGB'});svg.appendChild(f)}
 f.setAttribute('width',w);f.setAttribute('height',h);f.textContent='';
 f.appendChild(el('feImage',{href:lensMap(w,h,parseFloat(getComputedStyle(t).borderTopLeftRadius)||20),x:0,y:0,width:w,height:h,preserveAspectRatio:'none',result:'m'}));
 [[S*1.03,'1 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0','r'],[S,'0 0 0 0 0 0 1 0 0 0 0 0 0 0 0 0 0 0 1 0','g'],[S*.97,'0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0 0 1 0','b']].forEach(function(q){
  f.appendChild(el('feDisplacementMap',{'in':'SourceGraphic',in2:'m',scale:q[0],xChannelSelector:'R',yChannelSelector:'G',result:q[2]+'d'}));
  f.appendChild(el('feColorMatrix',{'in':q[2]+'d',type:'matrix',values:q[1],result:q[2]}))});
 f.appendChild(el('feComposite',{'in':'r',in2:'g',operator:'arithmetic',k2:1,k3:1,result:'rg'}));
 f.appendChild(el('feComposite',{'in':'rg',in2:'b',operator:'arithmetic',k2:1,k3:1,result:'rgb'}));
 f.appendChild(el('feColorMatrix',{type:'saturate',values:1.45}));
 t.style.setProperty('-webkit-backdrop-filter','url(#'+id+')');t.style.setProperty('backdrop-filter','url(#'+id+')')}
var timers=new Map();
var ro=new ResizeObserver(function(list){list.forEach(function(e){var t=e.target,n=glass.indexOf(t),f=doc.getElementById('lens'+n);
 if(!f){build(t,n);return}
 var w=Math.round(t.offsetWidth),h=Math.round(t.offsetHeight);f.setAttribute('width',w);f.setAttribute('height',h);
 var im=f.querySelector('feImage');im.setAttribute('width',w);im.setAttribute('height',h);   /* stretch while animating */
 clearTimeout(timers.get(t));timers.set(t,setTimeout(function(){build(t,n)},160))})});      /* rebuild when settled */
glass.forEach(function(t){ro.observe(t)});
})();
</script>
</body>
</html>
```

---

## 14. Checklist before delivering

- [ ] Every colour comes from a token. Both themes look right, and the theme button animates.
- [ ] The backdrop ticker is crisp and visible through every glass surface, and the glass is clear and bends at the edges in Chrome.
- [ ] Header controls are the same size (40px, or 44px on touch), and the eyebrow sits about 24px under the header on phones.
- [ ] H1 is two lines, with the second in `--text-3`, and there's an eyebrow above it.
- [ ] Cards: tile + title + caption + pills. On phones they're compact, with a chevron and the whole card as the link.
- [ ] Radii: 32 for cards, 20 for rows, 14 for tiles, 999 for pills and buttons.
- [ ] Icons are inline 1.8-stroke SVG, and there's no emoji anywhere.
- [ ] Entrances stagger, and presses spring. No glass turns black while the page fades in.
- [ ] With `html.lite` the page still looks like glass, and toasts can be read over text.
- [ ] FAQ opens smoothly, and reduced motion is respected.
- [ ] No external fonts, scripts, images or trackers.
