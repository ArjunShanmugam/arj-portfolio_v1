# Forensic Implementation Blueprint: `https://aleksandrov.cv/`

**Target:** `https://aleksandrov.cv/` ("Artem Aleksandrov — iOS Developer & Indie Maker")
**Architecture:** Static Astro build with inline critical CSS (`<style>` blocks in `<head>`), inline pre-paint viewport/clock scripts, `<template>`-driven client-side routing (`history.pushState`), and a bundled Motion (`motion/mini` / WAAPI + spring generator) script (`_astro/Device.astro_astro_type_script_index_0_lang.DrjESJJQ.js`).
**Viewport Mode Observed:** `data-mode="pad"` (`1238×878` iPad landscape hardware frame scaled via `--s: 0.7722132471728594`, `--lh: 852px`). All `framed` (`421×880` iPhone) and `phone` (`393px` logical width) rules are also extracted from the live stylesheet and pre-paint script.

---

## 1. DOM Architecture & Grid Geometry

### 1.1 Full Section-by-Section DOM Tree (Top-to-Bottom)

```text
html[lang="en"][data-mode="pad|framed|phone"][data-compact?][style="--s:...; --lh:852px"]
└── body
    ├── div.stage
    │   └── div.device
    │       └── div.screen[data-state="locked|home|app|clip"][data-initial=""] (.is-unlocked when unlocked)
    │           ├── div.wp.wp--home[aria-hidden="true"]
    │           │   └── div.wp__frame > img (blurred wallpaper)
    │           ├── div.home
    │           │   ├── h1.sr-only ("Artem Aleksandrov, iOS developer & indie maker")
    │           │   ├── div.home__grid
    │           │   │   ├── a.tile.widget.widget--live.pad-only[href="/fogged"][data-open="fogged"] > div.la.la--widget
    │           │   │   ├── div.tile.widget.widget--rings > div.rings
    │           │   │   ├── a.tile.widget.widget--notes[href="/about"][data-open="about"][data-morph-color="#1c1c1e"] > div.nw
    │           │   │   ├── div.tile.widget.widget--st > div.st
    │           │   │   ├── a.tile.icon.icon--your-app[href="/your-app"][data-open="your-app"]
    │           │   │   ├── a.tile.icon.icon--fridgea[href="/fridgea"][data-open="fridgea"]
    │           │   │   ├── a.tile.icon.icon--fogged[href="/fogged"][data-open="fogged"]
    │           │   │   ├── a.tile.icon.icon--lights-out[href="/lights-out"][data-open="lights-out"]
    │           │   │   ├── a.tile.icon.icon--pilottestzone[href="/pilottestzone"][data-open="pilottestzone"]
    │           │   │   ├── a.tile.icon.icon--whybee[href="/whybee"][data-open="whybee"]
    │           │   │   ├── a.tile.icon.icon--growly[href="/growly"][data-open="growly"]
    │           │   │   └── a.tile.icon.icon--cinema-seats[href="/cinema-seats"][data-open="cinema-seats"]
    │           │   └── nav.dock[aria-label="Contact"]
    │           │       ├── button.dock__btn.dock__btn--github[data-contact][data-kind="github"]
    │           │       ├── button.dock__btn.dock__btn--mail[data-contact][data-display][data-kind="mail"]
    │           │       ├── button.dock__btn.dock__btn--threads[data-contact][data-kind="threads"]
    │           │       ├── button.dock__btn.dock__btn--telegram[data-contact][data-kind="telegram"]
    │           │       └── button.dock__btn.dock__btn--instagram.pad-only[data-contact][data-kind="instagram"]
    │           ├── div.app[data-app=""][role="dialog"][aria-modal="true"][inert]
    │           │   ├── div.app__scroll > div.app__content (hydrated from <template id="tpl-*">)
    │           │   └── button.app__bar[aria-label="Close and go to the Home Screen"]
    │           ├── div.flyers[aria-hidden="true"] (transient portal for FLIP morph clones)
    │           ├── div.clip[data-clip="growly"][inert]
    │           │   ├── button.clip__scrim[data-close]
    │           │   └── section.clip__card[role="dialog"][aria-modal="true"]
    │           ├── div.clip[data-clip="cinema-seats"][inert]
    │           │   ├── button.clip__scrim[data-close]
    │           │   └── section.clip__card[role="dialog"][aria-modal="true"]
    │           ├── div.lock[inert] (active when data-state="locked")
    │           │   ├── div.wp[aria-hidden="true"] > div.wp__frame > picture (avatar wallpaper)
    │           │   ├── p.lock__date[data-clock="lock-date"]
    │           │   ├── p.lock__clock[data-clock="time"]
    │           │   ├── div.wp.wp--subject[aria-hidden="true"] > div.wp__frame > picture (depth-effect foreground cutout)
    │           │   ├── div.torch[aria-hidden="true"]
    │           │   ├── div.lock__feed > div.lock__la > div.la.la--lock
    │           │   ├── div.lock__quick.phone-only (Flashlight button [data-torch] + Camera span)
    │           │   ├── button.lock__hint[data-unlock]
    │           │   └── div.lock__bar[aria-hidden="true"]
    │           ├── div.island.phone-only[data-morph-color="#000"][data-presentation="compact"]
    │           │   ├── button.island__toggle[aria-label="Fogged live activity"]
    │           │   ├── div.island__compact[aria-hidden="true"]
    │           │   └── a.island__expanded[href="/fogged"][data-open="fogged"][inert] > div.la.la--island
    │           ├── div.sb[aria-hidden="true"] (Status bar: .sb__left + .sb__right)
    │           └── div.banner[role="status"][aria-live="polite"] (Toast notification for Mail action)
    ├── template#tpl-fridgea[data-title]
    ├── template#tpl-fogged[data-title]
    ├── template#tpl-lights-out[data-title]
    ├── template#tpl-pilottestzone[data-title]
    ├── template#tpl-whybee[data-title]
    ├── template#tpl-your-app[data-title]
    ├── template#tpl-about[data-title]
    ├── template#home-title[data-title]
    ├── template#tpl-growly[data-title][data-clip=""]
    ├── template#tpl-cinema-seats[data-title][data-clip=""]
    ├── script[type="module"][src="/_astro/Device.astro_astro_type_script_index_0_lang.DrjESJJQ.js"]
    └── a#awwwards[href="https://www.awwwards.com/sites/artem-aleksandrov-portfolio"][data-astro-cid-mbwzrzov]
```

### 1.2 Layout, Wrapper & Grid Geometry

| Selector | Positioning / Display | Dimensions (`width` / `height` / `max-width`) | `padding` / `margin` / `inset` | Grid / Flex Definition |
| :--- | :--- | :--- | :--- | :--- |
| `.stage` | `position: fixed` | `inset: 0` | — | Ambient radial gradient backdrop + noise overlay |
| `.device` (`pad`) | `position: absolute; top: 50%; left: 50%` | `width: 1238px; height: 878px` | `padding: 22px` | `transform: translate(-50%, -50%) scale(var(--s, 1))` |
| `.device` (`framed`) | `position: absolute; top: 50%; left: 50%` | `width: 421px; height: 880px` | `padding: 14px` | `transform: translate(-50%, -50%) scale(var(--s, 1))` |
| `.device` (`phone`) | `position: absolute; top: 0; left: 0` | `width: 393px; height: var(--lh)` | `padding: 0` | `transform: scale(var(--s)); transform-origin: 0 0` |
| `.screen` (`pad`) | `position: relative` | `width: 1194px; height: 834px` | — | `--radius: 32px; --sb-h: 24px; --wp-top: 36px` |
| `.screen` (`framed`) | `position: relative` | `width: 393px; height: 852px` | — | `--radius: 55px; --sb-h: 54px; --wp-top: calc(140px - 0.1036 * var(--lh, 852px))` |
| `.screen` (`phone`) | `position: relative` | `width: 393px; height: var(--lh)` | — | `--radius: 0px; --sb-h: 54px` |
| `.home` | `position: absolute; inset: 0` | Full `.screen` | `--ic: 62px; --gy: 36px; --gx: 22px` (`[data-compact]`: `--ic: 56px; --gy: 32px; --gx: 28px`) | `z-index: 2; transform-origin: 50%` |
| `.home__grid` (default / phone) | `display: grid; position: absolute` | `left: var(--gx); right: var(--gx); top: 66px` (`[data-compact]`: `top: 58px`) | — | `grid-template-columns: repeat(4, var(--ic)); grid-template-rows: repeat(6, var(--ic)); column-gap: calc((100% - 4 * var(--ic)) / 3); row-gap: var(--gy);`<br>`grid-template-areas: "rings rings notes notes" "rings rings notes notes" "your-app fridgea fogged lights-out" "pilottestzone whybee growly cinema-seats" "stime stime stime stime" "stime stime stime stime";` |
| `.home__grid` (`pad`) | `display: grid; position: absolute` | `top: 58px; left: 97px; right: 97px` | `gap: 16px 32px` | `grid-template-columns: repeat(6, 140px); grid-template-rows: repeat(4, 140px);`<br>`grid-template-areas: "live live rings your-app fridgea fogged" "notes notes stime lights-out pilottestzone whybee" "notes notes . . cinema-seats growly" ". . . . . .";` |
| `.dock` (default / phone) | `display: flex; position: absolute` | `height: calc(var(--ic) + 24px)` (`86px` / `80px` compact) | `left: var(--gx); right: var(--gx); bottom: 10px` | `justify-content: space-evenly; align-items: center` |
| `.dock` (`pad`) | `display: flex; position: absolute` | `height: 104px` | `padding: 0 16px; bottom: 14px; left: 50%` | `gap: 22px; transform: translate(-50%)` |
| `.sheet-nav__inner` | `display: flex` | `max-width: 780px; height: 52px` (`.sheet-nav--notes`: `max-width: 700px`) | `margin: 0 auto; padding: 0 12px` | `align-items: center` |
| `.store` (App Store sheet) | `display: block` | `max-width: 760px` | `margin: 0 auto; padding: 0 20px` | Vertical stack of `.store__head`, `.tiles`, `.store__section`, `.store__links` |
| `.note` (Notes sheet) | `display: block` | `max-width: 680px` | `margin: 0 auto; padding: 0 22px 40px` | Vertical document flow |

### 1.3 Breakpoint & Responsive Viewport Behavior

#### JavaScript Pre-Paint Viewport Fitter (`<head>` inline `<script>`)
Runs synchronously before first paint and on `window.resize`:
1. **`pad` mode:** `innerWidth >= 768 && innerWidth / innerHeight >= 1.05`
   - `s = Math.min((w - 80) / 1238, (h - 56) / 878)`, `lh = 852`
2. **`framed` mode:** `innerWidth >= 600` (when not `pad`)
   - `s = Math.min((w - 64) / 421, (h - 48) / 880)`, `lh = 852`
3. **`phone` mode:** `innerWidth < 600`
   - `s = w / 393`, `lh = h / s`
   - Sets `data-compact` attribute on `<html>` when `mode === "phone" && lh < 760`.
4. Writes `data-mode`, `--s`, and `--lh` (`lh + "px"`) onto `document.documentElement`.

#### CSS `@media` Rules
- `@media (hover:hover) and (pointer:fine)`:
  - `.hint--touch { display: none }`
  - `.hint--fine { display: inline }`
  - `.icon:hover .icon__img, .dock__btn:hover { filter: brightness(1.12) }`
  - `a.widget:hover { transform: translateY(-2px) }`
- `@media (prefers-reduced-motion:reduce)`:
  - `*, :before, :after { transition-duration: 1ms !important; transition-delay: 0s !important; animation-duration: 1ms !important; animation-iteration-count: 1 !important; animation-delay: 0s !important }`

---

## 2. Exact Design Tokens (Computed CSS + Custom Properties)

### 2.1 `:root` Custom Properties

```css
:root {
  /* Typography */
  --font: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Helvetica Neue", system-ui, sans-serif;
  --font-display: -apple-system, BlinkMacSystemFont, "SF Pro Display", "Helvetica Neue", system-ui, sans-serif;
  --font-round: ui-rounded, "SF Pro Rounded", -apple-system, BlinkMacSystemFont, system-ui, sans-serif;

  /* Colors */
  --violet: #9b30ff;
  --violet-deep: #5b0fb3;
  --link: #3d9bff;
  --button: #0071e3;
  --label-2: #ebebf59e;      /* rgba(235, 235, 245, 0.62) */
  --sep: #545458a6;          /* rgba(84, 84, 88, 0.65) */
  --surface: #1c1c1e;
  --notes: #ffd60a;
  --waiting: #ff9f0a;
  --ok: #30d158;
  --ring-ship: #ff2d55;
  --ring-code: #a6ff00;
  --ring-grow: #00f0ff;

  /* Motion (Spring-baked linear() curves) */
  --ease-soft: linear(0, 0.0085, 0.0315, 0.0654, 0.1074, 0.1551, 0.2065, 0.26, 0.3142, 0.3682, 0.421, 0.4721, 0.5209, 0.5672, 0.6108, 0.6515, 0.6892, 0.724, 0.7559, 0.7851, 0.8115, 0.8355, 0.857, 0.8763, 0.8935, 0.9088, 0.9224, 0.9343, 0.9448, 0.9539, 0.9619, 0.9688, 0.9747, 0.9798, 0.9841, 0.9878, 0.9909, 0.9935, 0.9956, 0.9974, 0.9988, 1, 1.0009, 1.0016, 1.0021, 1.0025, 1.0027, 1.0029, 1.003, 1.003, 1.0029, 1.0028, 1.0027, 1.0026, 1.0025, 1.0023, 1.0021, 1.002, 1.0018, 1.0017, 1.0015, 1.0014, 1.0012, 1.0011, 1);
  --dur-soft: 692ms;
  --ease-snappy: linear(0, 0.0079, 0.0296, 0.0622, 0.1031, 0.1503, 0.2018, 0.2561, 0.3118, 0.3679, 0.4233, 0.4773, 0.5295, 0.5792, 0.6263, 0.6704, 0.7115, 0.7495, 0.7843, 0.816, 0.8447, 0.8705, 0.8935, 0.914, 0.932, 0.9477, 0.9614, 0.9731, 0.9831, 0.9915, 0.9985, 1.0042, 1.0088, 1.0124, 1.0152, 1.0172, 1.0186, 1.0195, 1.0199, 1.0199, 1.0196, 1.0191, 1.0183, 1.0175, 1.0165, 1.0154, 1.0143, 1.0132, 1.0121, 1.011, 1.0099, 1.0089, 1.0079, 1.007, 1.0062, 1.0054, 1.0047, 1.004, 1.0034, 1.0029, 1.0024, 1.0019, 1.0015, 1.0012, 1);
  --dur-snappy: 504ms;
  --ease-pop: linear(0, 0.0121, 0.0447, 0.0929, 0.1525, 0.2198, 0.2916, 0.3653, 0.4389, 0.5107, 0.5794, 0.6439, 0.7037, 0.7583, 0.8074, 0.8511, 0.8895, 0.9226, 0.9508, 0.9745, 0.994, 1.0097, 1.022, 1.0313, 1.0379, 1.0424, 1.0449, 1.0459, 1.0457, 1.0444, 1.0423, 1.0397, 1.0367, 1.0334, 1.0301, 1.0267, 1.0233, 1.0201, 1.0171, 1.0143, 1.0117, 1.0094, 1.0073, 1.0055, 1.0039, 1.0026, 1.0014, 1.0005, 0.9997, 0.9991, 0.9987, 0.9983, 0.9981, 0.998, 0.9979, 0.9979, 0.9979, 0.998, 0.9981, 0.9983, 0.9984, 0.9986, 0.9987, 0.9989, 1);
  --dur-pop: 904ms;
}
```

### 2.2 Color Palette (Hex & RGBA)

| Role | Value | Usage |
| :--- | :--- | :--- |
| Stage Background | `#050307` + `radial-gradient(48% 58%, #9b30ff33, #0000 72%)` + `radial-gradient(120% 80% at 50% 125%, #5b0fb347, #0000 62%)` | Outer viewport canvas |
| Screen Base | `#000` | `.screen`, `.lock`, `.app`, `.island`, `.widget--rings`, `.clip__cover` |
| Device Bezel (`pad`) | `#09090b` | iPad hardware frame |
| Device Bezel (`framed`) | `#050506` | iPhone hardware frame |
| Elevated Surface | `#1c1c1e` (`--surface`) | `.widget--notes`, `.clip__card`, app morph fallback |
| Translucent Widget | `#1c1c1ebd` | `.widget` (`rgba(28,28,30,0.74)`) |
| Live Activity / Notif Glass | `#16161ac7` | `.la--lock`, `.notif` (`rgba(22,22,26,0.78)`) |
| Stacked Notif Glass | `#3a3a40b8` | `.notifs:not(.is-open) .notif+.notif` |
| Banner Glass | `#26262adb` | `.banner` |
| Back Button Glass | `#40404680` | `.sheet-nav__back` |
| Dock Glass | `#ffffff21` | `.dock` |
| Ghost / Input / Chip Fill | `#7676803d` | `.btn-ghost`, `.yourapp__q input/textarea`, `.chip span` |
| Note Callout Fill | `#7676802e` | `.yourapp__note` |
| Hairline Separator | `#545458a6` (`--sep`) | `0.5px solid var(--sep)` on `.tiles`, `.tile-fact`, `.store__section`, `.store__info div`, `.store__links a`, `.clip__foot` |
| Primary Text | `#fff` | Headings, body titles, active labels |
| Body Copy (Store) | `#ffffffeb` | `.store__desc`, `.clamp`, `.yourapp p` |
| Secondary Text | `#ebebf59e` (`--label-2`) | Subtitles, metadata, timestamps, `.nw__body` |
| Placeholder Text | `#ebebf566` | `.yourapp__q input::placeholder` |
| Accent / Link | `#3d9bff` (`--link`) | `.btn-ghost`, `.more`, `.store__links a` |
| Primary CTA | `#0071e3` (`--button`) | `.btn-get`, `.chip input:checked + span` |
| Notes Accent | `#ffd60a` (`--notes`) | `.nw__app`, `.note a`, `.note__checks li:before`, `.note__contact`, `.sheet-nav--notes .sheet-nav__back` |
| Notes Contact Pill Bg | `#ffd60a24` | `.note__contact` |
| Your App Accent | `#c792ff` | `.yourapp__price`, `.yourapp__n` |
| Your App Offer Card | `linear-gradient(135deg, #9b30ff38, #5b0fb31f)` with `outline: 0.5px solid #b46bff59` | `.yourapp__offer` |
| Status Colors | `#ff9f0a` (`--waiting`), `#30d158` (`--ok`) | Live Activity pulse & step progress |
| Ring Colors | `#ff2d55` (`--ring-ship`), `#a6ff00` (`--ring-code`), `#00f0ff` (`--ring-grow`) | Activity Rings widget |
| Screen Time Colors | `#d68cff` (label), `#0a84ff` / `#5ac8fa` (bars), `#ff9f0a` (Figma bar) | `.st__k`, `.st__bars li`, `.st__apps` |

### 2.3 Typography Inventory

- **Font Loading:** Zero `@font-face` rules and zero `.woff2` network requests. Pure system font stack (`SF Pro Text`, `SF Pro Display`, `SF Pro Rounded`, `ui-rounded`, `-apple-system`, `BlinkMacSystemFont`, `Helvetica Neue`, `system-ui`, `sans-serif`).

| Element | Font Family | Size | Weight | Line Height | Letter Spacing |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `body` | `--font` | `15px` | `400` | `1.35` | normal |
| Lock Clock (`.lock__clock`) | `--font-round` | `104px` (`132px` pad) | `600` | `1` | `-2px` |
| Lock Date (`.lock__date`) | `--font-display` | `20px` (`24px` pad) | `600` | `1` | normal |
| Status Bar Time (`.sb__time`) | `--font` | `17px` (`15px` pad) | `600` | `1` | `-0.2px` |
| App Store H1 (`.store__title h1`) | `--font-display` | `23px` | `700` | `1.2` | `-0.3px` |
| App Store H2 (`.store__section h2`) | `--font-display` | `21px` | `700` | `1.2` | `-0.2px` |
| App Store Body (`.store__desc`) | `--font` | `15px` | `400` (`600` first `<p>`) | `1.45` | normal |
| Notes H1 (`.note h1`) | `--font-display` | `28px` | `700` | `1.2` | normal |
| Notes H2 (`.note h2`) | `--font-display` | `20px` | `700` | `1.3` | normal |
| Notes Body (`.note`) | `--font` | `17px` | `400` | `1.5` | normal |
| App Clip H1 (`.clip__body h1`) | `--font-display` | `22px` | `700` | `1.2` | normal |
| Icon Label (`.icon__label`) | `--font` | `12px` (`13px` pad) | `500` | `1.2` | normal |
| Fact Tile Label (`.tile-fact__label`) | `--font` | `10px` | `600` | `1.2` | `0.3px` (uppercase) |
| Fact Tile Value (`.tile-fact__value`) | `--font-display` | `19px` | `700` | `1.1` | normal |
| Screen Time Avg (`.st__avg`) | `--font-display` | `26px` (`22px` pad) | `700` | `1.05` | `-0.4px` |

### 2.4 Radii, Borders, Shadows & Backdrop Filters

| Component | `border-radius` | Border / Outline | `box-shadow` | `backdrop-filter` |
| :--- | :--- | :--- | :--- | :--- |
| `.device` (`pad`) | `56px` | — | `0 0 0 1.5px #2e2e33, 0 0 0 3.5px #111114, 0 0 0 4.5px #3a3a40, 0 60px 140px -30px #000000e6, 0 0 200px -40px #9b30ff80` | — |
| `.device` (`framed`) | `69px` | — | `0 0 0 1.5px #4a4a50, 0 0 0 4px #1a1a1d, 0 0 0 5px #55555c, 0 50px 120px -30px #000000e6, 0 0 180px -40px #9b30ff80` | — |
| `.widget` | `24px` | — | `inset 0 0 0 .5px #ffffff24, 0 12px 30px -12px #0009` | — |
| `.widget--rings` | `24px` | — | `inset 0 0 0 1px #fff3, 0 12px 30px -12px #0009` | — |
| `.icon__img`, `.dock__btn` | `22.5%` | — | `.icon__img`: `0 8px 18px -8px #000000b3`; `::after`: `inset 0 0 0 .5px #ffffff3d, inset 0 1px #fff3` | — |
| `.dock` | `35px` (`38px` pad) | — | `inset 0 0 0 .5px #ffffff3d, inset 0 1px #ffffff29` | — |
| `.la--lock`, `.notif` | `24px` | — | `inset 0 0 0 .5px #ffffff29` | `blur(22px) saturate(1.5)` |
| `.qbtn` (Lock quick btn) | `50%` | — | `inset 0 0 0 .5px #fff3` | `blur(14px)` |
| `.sheet-nav__back` | `50%` | — | `inset 0 0 0 .5px #ffffff38, inset 0 1px #fff3, 0 4px 14px #00000059` | `blur(16px) saturate(1.6)` |
| `.sheet-nav:before` | `0` | — | — | `blur(10px)` + `mask-image: linear-gradient(#000 45%, #0000)` |
| `.clip__card` | `42px` | — | `0 -10px 50px #00000080` | — |
| `.banner` | `26px` | — | `inset 0 0 0 .5px #ffffff29, 0 12px 36px #00000073` | `blur(20px) saturate(1.5)` |
| `.store__icon` | `26px` | `outline: .5px solid #ffffff24; outline-offset: -.5px` | — | — |
| `.shots__item img` | `24px` | `outline: .5px solid #ffffff24; outline-offset: -.5px` | — | — |

---

## 3. Component-by-Component Spec

### 3.1 Status Bar (`.sb`) & Dynamic Island (`.island`)
- **`.sb`:** `position: absolute; top: 0; left: 0; right: 0; z-index: 8; height: 54px` (`24px; padding: 0 22px` in `pad`). `justify-content: space-between; align-items: center`. `.sb__left` has `opacity: 0` when `.screen[data-state="locked"]`.
- **`.island` (`phone-only`):** `position: absolute; top: 11px; left: 50%; margin-left: -185.5px; width: 371px; height: 168px; border-radius: 44px; background: #000; z-index: 9`.
  - Idle state: `clip-path: inset(0 122.5px 131px round 18.5px)` (126×37 pill).
  - Compact state (`[data-presentation="compact"]`): `clip-path: inset(0 90px 131px round 18.5px)` (191×37 pill). Contains `24×24` icon (`border-radius: 7px`) + `.island__state` (`Waiting` + `7×7` pulsing dot).
  - Expanded state (`[data-presentation="expanded"]`): `clip-path: inset(0 round 44px)` (full `371×168` card, `padding: 24px 22px 16px`).

### 3.2 Lock Screen (`.lock`)
- Fullscreen (`inset: 0; z-index: 4; background: #000; cursor: grab`).
- **Wallpaper depth layering:** `.wp` renders `avatar` behind `.lock__date` (`top: 66px`, `pad: 44px`) and `.lock__clock` (`top: 82px`, `pad: 64px`, `text-shadow: 0 4px 40px #9b30ff80`), while `.wp--subject` renders the foreground cutout (`subject-top`) on top of the clock with a bottom gradient fade (`linear-gradient(#0000, #000000b8)`, `height: 150px`).
- **`.lock__feed`:** `bottom: 122px; left: 12px; right: 12px; gap: 8px` (`pad`: `width: 420px; margin-left: -210px; bottom: 60px; left: 50%`). Holds `.la--lock` (`padding: 14px 16px 12px`) with `44×44` icon (`border-radius: 11px`), status pulse, `2d` ago, and 4-step progress track (`.la__steps`).
- **Quick Actions (`.lock__quick.phone-only`):** `bottom: 46px; left: 46px; right: 46px`, two `50×50` circular `.qbtn`s (`22×22` SVG icons). Flashlight toggles `.lock.is-torch` (white `.torch` overlay `opacity: 1`).
- **Unlock Hint (`.lock__hint`):** `bottom: 18px; left: 50%; transform: translate(-50%); padding: 10px 16px`, animated gradient text (`2.8s linear infinite shimmer`).
- **Home Indicator (`.lock__bar`):** `134×5px` (`220×5px` in `pad`), `border-radius: 3px`, `bottom: 8px`.

### 3.3 Home Screen Widgets & App Icons (`.home__grid`)
- **App Icons (`.icon`):** `62×62px` (`56×56` compact, `76×76` pad). Label `.icon__label` is `width: 96px` (`106px` pad), `top: calc(100% + 5px)` (`+6px` pad), centered via `left: 50%; margin-left: -48px`, `text-shadow: 0 1px 3px #0000008c`.
- **Live Activity Widget (`.widget--live.pad-only`):** `grid-area: live` (2×1 cells = `312×140px`). `.la--widget` has `padding: 16px 16px 12px` in `pad` (`20px 18px 16px` default).
- **Activity Rings Widget (`.widget--rings`):** `grid-area: rings` (`140×140px` pad, 2×2 cells phone). `.rings` has `padding: 12px 12px 10px`. SVG `viewBox="0 0 100 100"` (`62×62px` in `pad`/compact, `76×76px` default), `transform: rotate(-90deg)`, `stroke-width: 11px; stroke-linecap: round`, radii `42`, `29.5`, `17`.
- **Notes Widget (`.widget--notes`):** `grid-area: notes` (1×2 cells = `140×296px` pad, 2×2 phone). `.nw` has `padding: 18px 18px 16px` (`13px 14px 12px` non-pad). Header `.nw__app` (`15×15` SVG), `.nw__title` (`21px` bold), `.nw__body` (`-webkit-line-clamp: 9` pad / `4` phone / `3` compact), `.nw__time` (`margin-top: auto`).
- **Screen Time Widget (`.widget--st`):** `grid-area: stime` (1×1 = `140×140px` pad, 4×2 phone). `.st` has `padding: 14px 16px; gap: 18px` (`pad`: `12px 13px`, `.st__apps` hidden). 7 vertical bars (`.st__bars`) with `gap: 5px; border-radius: 3px`, `linear-gradient(#5ac8fa, #0a84ff)`.

### 3.4 App Sheet (`.app`), App Clip (`.clip`), & Awwwards Ribbon
- **`.app`:** Fullscreen modal (`inset: 0; z-index: 5; contain: strict; background: #000`). Sticky `.sheet-nav` (`padding-top: var(--sb-h)`) with `40×40px` circular `.sheet-nav__back` button.
  - **Store View (`.store`):** `.store__head` (`gap: 16px; padding: 6px 0 18px`) with `118×118px` icon, `Get` pill (`min-width: 78px; height: 30px; border-radius: 15px`) and `Website` ghost pill (`height: 30px; border-radius: 15px`). Horizontal snap-scrolling `.tiles` (`min-width: 104px`, `112px` pad, `border-left: .5px solid var(--sep)`). Horizontal snap-scrolling `.shots` (`222px` item width, `236px` pad, `gap: 12px`).
  - **Notes View (`.note`):** `max-width: 680px; padding: 0 22px 40px`. Checklist `.note__checks` uses `20×20px` yellow circle (`var(--notes)`) with inline SVG checkmark. Contact pills `.note__contact` have `border-radius: 20px; padding: 9px 16px`.
  - **Your App View (`.yourapp`):** Includes `$50` `.yourapp__offer` card (`padding: 16px; border-radius: 18px; gap: 16px`), numbered `.yourapp__steps` (`26×26px` `#9b30ff47` step badges), `.yourapp__note` callout (`padding: 14px 16px; border-radius: 14px`), and a 12-field interactive `<form data-brief>` with `.chip` radio/checkbox pills (`border-radius: 999px; padding: 7px 12px`).
- **`.clip` (App Clip Sheet):** Bottom sheet `.clip__card` (`bottom: 8px; left: 8px; right: 8px; border-radius: 42px`, `pad`: `width: 460px; margin-left: -230px; bottom: 22px; left: 50%`). Cover `aspect-ratio: 1200/630` with `30×30px` close button (`top: 14px; right: 14px`).
- **Footer / External Badge (`#awwwards`):** No traditional page footer exists; instead, a fixed vertical Awwwards ribbon (`53.08×171.358px`) is pinned at `position: fixed; top: 50%; right: 0; transform: translateY(-50%); z-index: 999` (hidden in `phone` mode).

---

## 4. Motion, Interaction & Micro-Animations

### 4.1 Spring & Animation Engine
- **Library:** Bundled `motion/mini` WAAPI + spring generator inside `Device.astro_astro_type_script_index_0_lang.DrjESJJQ.js` (27,021 bytes).
- **CSS Pre-baked Springs:**
  - `--ease-soft` / `--dur-soft`: `692ms`
  - `--ease-snappy` / `--dur-snappy`: `504ms`
  - `--ease-pop` / `--dur-pop`: `904ms`
- **JS Runtime Springs (`pe` / `T`):**
  - Open App (`Xe`): `visualDuration: 0.5, bounce: 0.1`
  - Close App (`Ze`): `visualDuration: 0.46, bounce: 0.16`
  - Snap-back (`Qe`): `visualDuration: 0.36, bounce: 0.12`
  - Unlock (`G`): `visualDuration: 0.4, bounce: 0`
  - Reduced-motion fallback (`z`): `duration: 0.2, ease: "easeOut"`

### 4.2 CSS Transitions & `@keyframes`

| Selector / Keyframe | Property | Duration | Easing | Delay |
| :--- | :--- | :--- | :--- | :--- |
| `.sb__time` | `opacity` | `0.3s` | `ease` | `0s` |
| `.torch` | `opacity` | `0.25s` | `ease` | `0s` |
| `.notif` | `margin-top, transform, background-color` | `504ms, 504ms, 0.25s` | `var(--ease-snappy), var(--ease-snappy), ease` | `0s` |
| `.notif > *` | `opacity` | `0.2s` | `ease` | `0s` |
| `.qbtn` | `background, transform` | `0.25s, 0.25s` | `ease` | `0s` |
| `.widget` | `transform` | `0.2s` | `ease` | `0s` |
| `.icon__img`, `.dock__btn`, `.btn-get` | `filter` | `0.15s` | `ease` | `0s` |
| `.ring__lap`, `.ring__over` | `stroke-dashoffset` | `1.3s` | `cubic-bezier(.25, .9, .3, 1)` | `0.45s` (`.ring__over`: `1.5s`) |
| `.st__bars li` | `transform` (`scaleY(0)` -> `none`) | `0.9s` | `cubic-bezier(.25, .9, .3, 1)` | `calc(0.4s + var(--h) * 0.2s)` |
| `.island` | `clip-path` | `504ms` | `var(--ease-snappy)` | `0s` |
| `.island__compact` | `opacity` | `0.2s` | `ease` | `0.12s` (when `[data-presentation="compact"]`) |
| `.island__expanded` | `opacity` | `0.18s` | `ease` | `0.1s` (when `[data-presentation="expanded"]`) |
| `.sheet-nav__back` | `transform` | `0.2s` | `ease` | `0s` |
| `.clip` | `visibility` | `0s` | `linear` | `692ms` (closing) / `0s` (opening) |
| `.clip__scrim` | `opacity` | `0.3s` | `ease` | `0s` |
| `.clip__card` | `transform` | `692ms` | `var(--ease-soft)` | `0s` |
| `.banner` | `transform` | `504ms` | `var(--ease-snappy)` | `0s` |
| `@keyframes shimmer` | `background-position` (`100% 0` -> `-160% 0`) | `2.8s` | `linear` | `infinite` |
| `@keyframes arrive` | `opacity` (`0`->`1`), `transform` (`translate(var(--dx), var(--dy)) scale(1.3)` -> `none`) | `904ms` | `var(--ease-pop)` | `calc(var(--i, 0) * 26ms)` |
| `@keyframes arrive-pad-dock` | `opacity` (`0`->`1`), `transform` (`translate(-50%, 40px)` -> `translate(-50%)`) | `904ms` | `var(--ease-pop)` | `calc(6 * 26ms)` |
| `@keyframes ping` | `opacity` (`0.7`->`0`), `transform` (`scale(1)` -> `scale(3)`) | `1.8s` | `ease-out` | `infinite` |

### 4.3 Interaction & State Deltas
- **Hover (`@media (hover:hover) and (pointer:fine)`):** `.icon:hover .icon__img` and `.dock__btn:hover` apply `filter: brightness(1.12)`. `a.widget:hover` applies `transform: translateY(-2px)`.
- **Active (`:active`):** `a.widget:active` -> `transform: scale(0.97)`; `.icon:active .icon__img` and `.dock__btn:active` -> `filter: brightness(0.65)`; `button.qbtn:active` -> `transform: scale(1.12)`; `.sheet-nav__back:active` -> `transform: scale(0.92)`; `.btn-get:active, .btn-ghost:active` -> `filter: brightness(0.8)`.
- **Focus (`:focus-visible`):** `outline: 2px solid #fff; outline-offset: 3px; border-radius: 6px` (form inputs/chips use `outline: 2px solid var(--link)`).
- **Drag-to-Unlock (`.lock` pointer events):** Tracks vertical pointer delta (`min(0, dy / s)`). Unlocks if `-y / screenHeight > 0.18` or velocity `< -0.45`; otherwise springs back with `Qe`. Wheel `|deltaY| > 6` or `ArrowUp`/`Enter`/`Space` also unlocks.
- **Shared-Element App Morph (`Ct` / `X`):** Measures source `.icon__img` or `.widget` via `getBoundingClientRect()`, computes `clip-path: inset(...)` + `transform: translate(...) scale(...)` on `.app`, clones `[data-match]` elements (e.g., `icon-fridgea`, `about-title`) into `.flyers` for synchronized FLIP interpolation, and scales `.home` to `transform: scale(1.12); opacity: 0.35`.
- **Drag-to-Close (`.app__bar` pointer events):** Scales `.app` down (`1 - i * 0.42`), translates `y * 0.5`, increases `clip-path` corner radius (`--radius + i * 64px`), and interpolates `.home` back from `scale(1.12)`/`opacity(0.35)` toward `scale(1)`/`opacity(1)`. Closes if `r > 0.16` or velocity `< -0.4`.

---

## 5. Asset & Media Inventory

### 5.1 Raster Images

| Asset / Role | URL / Pattern | Intrinsic Dimensions | Rendered Dimensions | `object-fit` / `aspect-ratio` |
| :--- | :--- | :--- | :--- | :--- |
| Home Wallpaper (blurred) | `/_astro/blur.C6J2FH1b_Ge459.webp` | `360×480` | `100%` height of `.wp__frame` | `object-fit: cover`; `.wp__frame` `aspect-ratio: 1086/1448` |
| Lock Wallpaper (avatar) | `/_astro/avatar.BVXqEyXM_{Z16OMdn,2t7J6U,p0wb5}.avif` (`.webp` fallback) | `1086×1448` | `width: 100%; height: auto` in `.wp__frame` | `.wp__frame` `aspect-ratio: 1086/1448` |
| Lock Subject Cutout | `/_astro/subject-top.DlkgJocR_{1FFdDm,ZENt3u,Z2mmXPp}.avif` (`.webp` fallback) | `540×521` | `left: 26.7035%; width: 49.7238%; height: auto` | Positioned inside `.wp__frame` |
| App Icons (8 apps) | `/_astro/icon.{sUQlLoa0_ZkKuSr,lt6Rrl_u_18Hbna,BpYLWYV1_ZgLria,Dg1Yxrq7_Z1o6FOT,DHkeUMab_rbUl,BMeLWCyS_Z2oyYC2,QsrCyeyv_ZioWgg,BQ_SWgs__1xG4wX}.webp` | `240×240` | Home: `62×62` (`56×56` compact, `76×76` pad); Store: `118×118`; Live Activity: `44×44`; Island: `24×24`; Clip foot: `20×20` | `object-fit: cover` (`.icon__img img`) |
| App Clip Covers (Growly, Cinema Seats) | `/_astro/cover.{B1CgXxbe_ZoxOd2,CHwDALrN_ZLyrbs}.webp` (`440w`, `880w`) | `1200×630` | `100%` of `.clip__cover` (`440px` / `460px` pad) | `object-fit: cover`; `.clip__cover` `aspect-ratio: 1200/630` |
| App Store Screenshots (Fridgea, Fogged, Lights Out, PilotTestZone, WhyBee) | `/_astro/shot-{1..6}.*.webp` (`240w`, `480w`, `720w`) | `1000×2174` (`2173` / `2167`) | `222px` wide (`236px` pad), `height: auto` | Snap-scrolling horizontal carousel |

### 5.2 Vector Icons & Graphics (All Inline SVG)
- **Status Bar (`.sb`):** Cellular signal (`18×12`, 4 rects), Wi-Fi (`16×12`, 1 path), Battery (`28×13`, 2 rects + 1 path).
- **Lock Quick Actions (`.qbtn`):** Flashlight & Camera (`24×24` viewBox, `22×22px` rendered).
- **Dock Social Icons (`.dock__btn`):** GitHub, Mail, Threads, Telegram, Instagram (`24×24` viewBox; `56%` default, `58%` GitHub/Threads, `62%` Telegram).
- **Widgets:** Activity Rings (`.rings__svg`, `100×100` viewBox, 7 `<circle>`s), Notes icon (`24×24` viewBox, `15×15px`), Screen Time hourglass (`24×24` viewBox, `13×13px`).
- **Navigation & UI:** Sheet Back chevron (`12×20` viewBox, `10×17px`), External Arrow (`12×12` viewBox, `12×12px`), Clip Close X (`12×12` viewBox, `12×12px`), Awwwards Ribbon (`53.08×171.358px`).
- **Data-URI SVGs in CSS:** `.stage:after` fractalNoise grain (`160×160`), `.note__checks li:before` checkmark (`12×12` viewBox, `13px` background-size).

---

## 6. Evidence Limits

1. **Notifications Feed (`.notifs` / `.notif`):** CSS rules for `.notifs` and `.notif` exist in the stylesheet, and an inline script in `.lock` prunes `[data-notifs] [data-at]` items past `data-ttl` before first paint. At capture time, no `[data-notifs]` element was present in the live DOM, so its exact HTML structure/text could not be observed.
2. **Pre-Attach Network & Console History:** REA's passive `inspect_web_page` and `capture_browser_scenario` attach to the target after initial load or reload; `request-2` through `request-5` in the scenario replay reported `net::ERR_ABORTED` before subsequent image requests succeeded (`200`).
3. **Un-triggered UI States:** While all `<template id="tpl-*">` markup and CSS rules for `.app`, `.clip`, `.island[data-presentation="expanded"]`, `.lock.is-torch`, and `.banner.is-on` were extracted directly from the live DOM/CSS/JS, only the `locked` and `home` states were visually stepped through in `capture_browser_scenario`.
4. **System Font Rendering:** Because no `.woff2` files are loaded, exact glyph metrics in a clean-room replica will vary by OS (`SF Pro` on macOS/iOS vs. `Segoe UI`/`Roboto` fallback on Windows/Linux).
