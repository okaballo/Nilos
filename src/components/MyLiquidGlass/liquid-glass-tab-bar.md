# Liquid Glass tab bar with a moving lens (React)

Build guide for a floating tab bar in the iOS 26 "Liquid Glass" style. Give this whole file to the
coding assistant in the new project and ask it to add the bar. Everything it needs is here.

## What you get

- A floating glass capsule at the bottom of the screen, with tab icons and labels. An optional
  round glass action button (for example "+") sits next to it.
- The glass **bends what is behind it** at its rims (an SVG displacement map used as a
  `backdrop-filter`), plus a light blur and saturation.
- The selected tab sits on a soft **pill**. While a finger is down, the pill turns into a clear
  **glass lens**:
  - **Press:** the bar swells by 3 %, the pill fades out and the lens fades in, a bit larger than a tab.
  - **Drag:** the lens follows the finger. It stretches with speed and squashes in height. Past
    the first or last tab it rubber-bands: it stays on the end tab and stretches toward the finger.
  - **Release or tap:** the lens springs to the tab under the finger with a small jelly settle,
    then shrinks back into the pill. After a tap it stays glass for 160 ms while it travels.
  - **Under the lens** the icons and labels show in the accent colour, magnified ×1.12 and
    **bent by the lens's own glass**. Outside the lens they stay muted. The colour change is
    clipped exactly to the lens edge.
- **Switching tabs from anywhere** (code, a page swipe, a link) slides the lens to the new tab.
  An optional swipeable pager (section 5) moves the lens live while you swipe between pages.
- Works with mouse, touch and keyboard (Tab + Enter). Supports Reduce Motion, Increase Contrast /
  Reduce Transparency, right-to-left languages, and light and dark themes.

## Requirements

- React 18 or 19.
- `framer-motion` (v11 or 12). The newer `motion` package works too: import from `motion/react`.
- Optional, only for the swipe pager in section 5: `@use-gesture/react`.
- Plain CSS, no Tailwind needed.

**Browser support for the bend:** only Chromium browsers (Chrome, Edge, Android, Samsung Internet)
accept an SVG `url()` inside `backdrop-filter`. Safari and Firefox reject the **whole**
`backdrop-filter` declaration when it contains `url()`. The CSS below therefore declares a plain
blur first as a fallback: Safari and Firefox get frosted glass without the bend. If you want no glass
at all outside Chromium, delete the two fallback lines (marked in the CSS).

---

## 1. The rules that make the glass work (read before changing anything)

1. **Never put any of these on an ANCESTOR of a glass layer (`.liquid-glass__bg`):**
   `opacity` below 1, `filter`, `mask` / `mask-image`, `clip-path`, `mix-blend-mode`,
   `backdrop-filter`, or `will-change` naming one of them. Each one makes that ancestor a
   *backdrop root*: the glass then only sees what is inside that ancestor, which is usually
   nothing, so the bend and blur silently disappear. `transform`, `scale` and `isolation` are fine.
2. **To fade a glass, fade the glass layer itself.** The lens fades through the CSS variable
   `--lg-opacity`, which is applied to its own `.liquid-glass__bg`. An element's own opacity fades
   its filtered result instead of cutting it off. Fading the lens wrapper looked like the bend
   "did nothing", because a spring hovering near 1 kept the wrapper below 1 almost all the time.
3. **A glass only bends what is painted BEHIND it.** The bar's glass sits behind its own icons,
   so it can never bend them. The lens is drawn **after** the tab rows inside the capsule, so it
   bends the icons and labels under it. Keep that order.
4. **Masks and clips on siblings are fine.** The muted row uses `mask-image` and the lit row uses
   `clip-path`. They are siblings of the lens, not its ancestors.
5. **Do not give the bar or the action button their own `backdrop-filter`** (for example a
   `backdrop-blur` utility). It would make them backdrop roots, and the glass inside would see
   only their background.
6. **Keep the tab bar outside the scrolling or swiping page container**, so a fade or transform
   on the pages never becomes an ancestor of the glass. Let the pages scroll *under* the bar
   (the glass needs something behind it to bend) and pad their bottom so content is not hidden.
7. **No blur on the lens.** On 11 px labels and 24 px icons any blur turns them into blobs. The
   bend alone gives the glass look. A bend `scale` above about 24 on the lens breaks the letters.
8. **Each `LiquidGlass` instance gets its own SVG filter id** (`useId`), so several glasses with
   different settings can live on one page.

---

## 2. `LiquidGlass.jsx`: the glass component

A box with a glass background layer (`.liquid-glass__bg`) and your children on top. It builds a
displacement map on a canvas: the red and green channels hold the x and y shift (128 = no shift),
strongest at the rim. An SVG `feDisplacementMap` uses that map, and the glass layer applies it to
whatever is behind it through `backdrop-filter: url(#id)`.

```jsx
import { useEffect, useId, useRef } from 'react'
import './LiquidGlass.css'

// Displacement map: R/G encode x/y offsets (128 = no shift), strongest at the rim.
// `bendX` also bends sideways at the left/right rim (the small moving lens needs it; a wide bar only
// bends at its top and bottom). `edge` = [left/right, top/bottom] exponents: lower spreads the bend
// further toward the centre.
function buildLensMap(w = 256, h = 128, bendX = false, [ex, ey] = [5, 3]) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d')
  const img = ctx.createImageData(w, h)
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const nx = (x / w) * 2 - 1
      const ny = (y / h) * 2 - 1
      const edge = Math.min(1, Math.abs(nx) ** ex + Math.abs(ny) ** ey)
      const i = (y * w + x) * 4
      img.data[i] = bendX ? 128 - nx * edge * 127 : 128
      img.data[i + 1] = 128 - ny * edge * 127
      img.data[i + 2] = 128
      img.data[i + 3] = 255
    }
  }
  ctx.putImageData(img, 0, 0)
  return c.toDataURL()
}

/**
 * props
 *   bendX   also bend at the left/right rim (default false)
 *   scale   bend strength in px (default 56)
 *   edge    [left/right, top/bottom] falloff exponents (default [5, 3])
 *   className / style / children as usual
 * CSS variables you can set through style or a class:
 *   --lg-tint     background colour of the glass
 *   --lg-blur     blur radius (default 0.5px)
 *   --lg-opacity  fades the glass layer only (see rule 2)
 */
export default function LiquidGlass({ children, className = '', style, bendX = false, scale = 56, edge = [5, 3] }) {
  const boxRef = useRef(null)
  const mapRef = useRef(null)
  const fid = 'lens-' + useId().replace(/:/g, '')

  useEffect(() => {
    mapRef.current.setAttribute('href', buildLensMap(256, 128, bendX, edge))
    // "100%" on feImage does not track the element (the svg is 0x0), so size the map in pixels.
    const ro = new ResizeObserver(() => {
      mapRef.current.setAttribute('width', boxRef.current.offsetWidth)
      mapRef.current.setAttribute('height', boxRef.current.offsetHeight)
    })
    ro.observe(boxRef.current)
    return () => ro.disconnect()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bendX, edge[0], edge[1]])

  return (
    <>
      <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true">
        <filter id={fid} colorInterpolationFilters="sRGB" x="0" y="0" width="100%" height="100%">
          <feImage ref={mapRef} x="0" y="0" width="100%" height="100%" preserveAspectRatio="none" result="map" />
          <feDisplacementMap in="SourceGraphic" in2="map" scale={scale} xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>
      <div ref={boxRef} className={'liquid-glass ' + className} style={{ '--lg-filter': `url(#${fid})`, ...style }}>
        <div className="liquid-glass__bg" />
        {children}
      </div>
    </>
  )
}
```

## 3. `LiquidGlass.css`

Themes: light by default. Put the class `dark` on `<html>` for dark, or change the `:root.dark`
selectors to `@media (prefers-color-scheme: dark) { :root { … } }`.

```css
.liquid-glass {
  position: relative;
  border-radius: 999px;
  isolation: isolate;
}

/* The glass layer, behind the children (z-index -1 inside the isolated box). */
.liquid-glass__bg {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  background: var(--lg-tint, var(--lg-tint-default));
  /* Fallback for Safari/Firefox (they drop the url() line below). Delete these two lines to have no glass there. */
  -webkit-backdrop-filter: blur(var(--lg-blur, 0.5px)) saturate(180%);
  backdrop-filter: blur(var(--lg-blur, 0.5px)) saturate(180%);
  /* Chromium: bend + blur + saturate. */
  backdrop-filter: var(--lg-filter) blur(var(--lg-blur, 0.5px)) saturate(180%);
  box-shadow: inset 0 1px 0 var(--lg-hi), var(--lg-drop);
  z-index: -1;
}

:root {
  --lg-tint-default: rgb(255 255 255 / 0.22);
  --lg-hi: rgb(255 255 255 / 0.9);
  --lg-drop: 0 10px 30px rgb(0 0 0 / 0.12);
}
:root.dark {
  --lg-tint-default: rgb(28 28 30 / 0.45);
  --lg-hi: rgb(255 255 255 / 0.28);
  --lg-drop: 0 10px 30px rgb(0 0 0 / 0.35);
}

/* The moving lens: clear glass with only a hairline rim, no blur (rule 7). */
.liquid-glass--lens {
  --lg-tint: transparent;
  --lg-blur: 0px;
  --lg-drop: inset 0 0 0 1px rgb(0 0 0 / 0.1);
}
:root.dark .liquid-glass--lens {
  --lg-drop: inset 0 0 0 1px rgb(255 255 255 / 0.18);
}
/* The lens fades on its own glass layer, never on a wrapper (rule 2). */
.liquid-glass--lens .liquid-glass__bg {
  opacity: var(--lg-opacity, 1);
}

/* Increase Contrast / Reduce Transparency: no glass, the lens keeps an outline. */
@media (prefers-contrast: more), (prefers-reduced-transparency: reduce) {
  .liquid-glass__bg {
    -webkit-backdrop-filter: none;
    backdrop-filter: none;
    background: transparent;
    box-shadow: none;
  }
  .liquid-glass--lens .liquid-glass__bg {
    box-shadow: inset 0 0 0 2px currentColor;
  }
}
```

---

## 4. `TabBar.jsx`: the bar, the pill and the lens

How it works:

- `navIndex` is a framer-motion `MotionValue<number>` holding the selected tab index. The bar
  watches it, so anything that sets it (a tap, code, a page swipe) slides the lens there. Using a
  motion value instead of a prop means moving the highlight re-renders only this bar.
- `lensX` is the lens's left edge in px. `press` goes 0 (pill) → 1 (lens). `edge` is the
  rubber-band stretch past either end.
- The lens width and height come from `press` plus a stretch taken from the lens's speed
  (`useVelocity`).
- **The tab row is drawn twice:** a muted row of real buttons with the lens area cut out by a
  `mask-image`, and an accent-coloured copy (`aria-hidden`) clipped to the lens span and scaled by
  `zoom` around the lens centre. Its clip is divided by `zoom` so it lands on the same on-screen span.
- The lens glass is drawn last, so it bends both rows under it (rule 3).
- Mouse and touch go through the capsule's pointer handlers. Each button's `onClick` only handles
  keyboard activation (`e.detail === 0`), so a tap is never counted twice.

```jsx
import { memo, useEffect, useLayoutEffect, useRef, useState } from 'react'
import {
  animate, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useTransform, useVelocity,
} from 'framer-motion'
import LiquidGlass from './LiquidGlass.jsx'
import './TabBar.css'

// The lens is slightly under-damped, so it lands with a small jelly settle. FOLLOW keeps it glued to a dragging finger.
const LENS_SPRING = { type: 'spring', stiffness: 380, damping: 30, mass: 2 }
const FOLLOW_SPRING = { type: 'spring', stiffness: 900, damping: 60 }
const PRESS_SPRING = { type: 'spring', stiffness: 500, damping: 30 }
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))

/**
 * props
 *   tabs      [{ id, label, icon }]   icon = an outline <svg> (24x24 viewBox, stroke="currentColor")
 *   navIndex  MotionValue<number>     selected tab; set it from anywhere to move the lens
 *   onTab(i)  called when the user picks tab i (also for the tab that is already open,
 *             so you can scroll that page to the top)
 *   action    optional { label, icon, onClick } for the round glass button next to the bar
 *   rtl       true in right-to-left languages (tabs run from the right)
 */
export default memo(function TabBar({ tabs, navIndex, onTab, action, rtl = false }) {
  const N = tabs.length
  const [active, setActive] = useState(navIndex.get())
  useMotionValueEvent(navIndex, 'change', (i) => setActive(i))
  const reduce = useReducedMotion()

  const rowRef = useRef(null)
  const [tabW, setTabW] = useState(0)   // width of one tab slot (state: re-runs the effect below)
  const slotW = useMotionValue(0)       // same width, readable inside motion transforms
  const lensX = useMotionValue(0)       // lens left edge, px from the row's physical left
  const press = useMotionValue(0)       // 0 resting pill .. 1 glass lens
  const edge = useMotionValue(0)        // px the lens is stretched past the first / last tab (signed)
  const drag = useRef(null)             // { x0, moved } while a finger is down

  useLayoutEffect(() => {
    const el = rowRef.current
    const fit = () => {
      const w = el.clientWidth / N
      slotW.set(w)
      setTabW(w)
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [slotW, N])

  const slotX = (i) => (rtl ? N - 1 - i : i) * tabW
  const moveLens = (target, spring = LENS_SPRING) => (reduce ? lensX.set(target) : animate(lensX, target, spring))
  // Lets go of the stretch with a little elastic wobble.
  const relax = () => (reduce ? edge.set(0) : animate(edge, 0, { type: 'spring', stiffness: 820, damping: 18 }))
  const lift = (to, delay = 0) => (reduce ? press.set(to) : animate(press, to, { ...PRESS_SPRING, delay }))

  // Follow the selected tab (taps, page swipes, code), except mid-drag.
  const placed = useRef(false)
  useEffect(() => {
    if (!tabW || drag.current) return
    if (placed.current) moveLens(slotX(active))
    else lensX.set(slotX(active)) // first measure: no slide in from 0
    placed.current = true
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, tabW, rtl])

  // ---- Lens shape ----
  const velocity = useVelocity(lensX)
  const stretch = useTransform(velocity, (v) => Math.min(Math.abs(v) / 3000, 0.25))
  const lensScaleX = useTransform([press, stretch], ([p, s]) => 1 + 0.16 * p + s)
  const lensScaleY = useTransform([press, stretch], ([p, s]) => 1 + 0.24 * p - 0.4 * s)
  // Past either end: the lens stays on the end tab, its outer edge follows the finger, and it squashes a little.
  const lensCenterX = useTransform([lensX, edge], ([x, e]) => x + e / 2)
  const lensStretchX = useTransform([lensScaleX, edge, slotW], ([sx, e, w]) => sx + (w ? Math.abs(e) / w : 0))
  const lensSquashY = useTransform([lensScaleY, edge, slotW], ([sy, e, w]) => sy * (1 - 0.12 * Math.min(w ? Math.abs(e) / w : 0, 1)))
  const pillOpacity = useTransform(press, (p) => 1 - p)
  const barScale = useTransform(press, [0, 1], [1, 1.03])
  const zoom = useTransform(press, [0, 1], [1, 1.12]) // magnification under the lens

  // On-screen lens span in row coordinates: centre +- half its scaled width.
  const muteMask = useTransform([lensCenterX, lensStretchX, slotW], ([x, sx, w]) => {
    const l = x + (w / 2) * (1 - sx)
    const r = x + (w / 2) * (1 + sx)
    return `linear-gradient(to right, #000 ${l}px, transparent ${l}px, transparent ${r}px, #000 ${r}px)`
  })
  // The lit row is scaled by `zoom` around the lens centre, so its clip is divided by `zoom`.
  const litClip = useTransform([lensCenterX, lensStretchX, zoom, slotW], ([x, sx, z, w]) => {
    const c = x + w / 2
    const h = ((w / 2) * sx) / z
    return `inset(0px ${w * N - c - h}px 0px ${c - h}px)`
  })
  const litOrigin = useTransform([lensCenterX, slotW], ([x, w]) => (w ? (x + w / 2) / (w * N) : 0.5))

  // ---- Gestures ----
  // Pointer x as unscaled px from the row's left (the bar itself scales on press).
  const rowPx = (clientX) => {
    const r = rowRef.current.getBoundingClientRect()
    return ((clientX - r.left) / r.width) * tabW * N
  }
  const tabAt = (px) => {
    const slot = clamp(Math.floor(px / tabW), 0, N - 1)
    return rtl ? N - 1 - slot : slot
  }

  const onPointerDown = (e) => {
    if (!tabW || e.button > 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { x0: e.clientX, moved: false }
    lift(1)
  }
  const onPointerMove = (e) => {
    const d = drag.current
    if (!d || (!d.moved && Math.abs(e.clientX - d.x0) < 6)) return
    d.moved = true
    const want = rowPx(e.clientX) - tabW / 2
    const clamped = clamp(want, 0, tabW * (N - 1))
    moveLens(clamped, FOLLOW_SPRING)
    // Past either end: rubber-band the overshoot into a stretch (never more than ~0.3 of a tab).
    const over = want - clamped
    const dim = tabW * 0.3
    if (reduce) edge.set(0)
    else edge.set(Math.sign(over) * (1 - 1 / ((Math.abs(over) * 0.55) / dim + 1)) * dim)
  }
  const onPointerUp = (e) => {
    const d = drag.current
    if (!d) return
    drag.current = null
    const i = tabAt(rowPx(e.clientX))
    moveLens(slotX(i))
    relax()
    // After a tap, stay a lens while it travels so the slide reads as glass.
    lift(0, d.moved ? 0 : 0.16)
    // A drag that ends back on the open tab is not a "tap the open tab".
    if (!d.moved || i !== active) onTab(i)
  }
  const onPointerCancel = () => {
    if (!drag.current) return
    drag.current = null
    moveLens(slotX(active))
    relax()
    lift(0)
  }

  const tabRow = (lit) => tabs.map((tab, i) => {
    const body = (
      <>
        {tab.icon}
        <span className="tabbar__label">{tab.label}</span>
      </>
    )
    return lit ? (
      <div key={tab.id} className="tabbar__tab tabbar__tab--lit">{body}</div>
    ) : (
      <button
        key={tab.id}
        type="button"
        onClick={(e) => { if (e.detail === 0) onTab(i) }} // keyboard only; pointer goes through the capsule
        aria-current={active === i ? 'page' : undefined}
        className="tabbar__tab"
      >
        {body}
      </button>
    )
  })
  const cols = { gridTemplateColumns: `repeat(${N}, minmax(0, 1fr))` }

  return (
    <nav className="tabbar">
      <motion.div
        className="tabbar__capsule"
        style={{ scale: barScale }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerCancel}
        onLostPointerCapture={onPointerCancel}
      >
        <LiquidGlass style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }} />

        <div ref={rowRef} className="tabbar__row">
          {/* Resting pill, behind the icons. */}
          <motion.div
            aria-hidden="true"
            className="tabbar__pill"
            style={{ width: slotW, x: lensCenterX, scaleX: lensStretchX, scaleY: lensSquashY, opacity: pillOpacity }}
          />
          <motion.div className="tabbar__grid" style={{ ...cols, maskImage: muteMask, WebkitMaskImage: muteMask }}>
            {tabRow(false)}
          </motion.div>
          <motion.div
            aria-hidden="true"
            className="tabbar__grid tabbar__grid--lit"
            style={{ ...cols, clipPath: litClip, WebkitClipPath: litClip, scale: zoom, originX: litOrigin }}
          >
            {tabRow(true)}
          </motion.div>
          {/* The lens glass, drawn last so it bends both rows. Faded through --lg-opacity, never `opacity` (rule 2). */}
          <motion.div
            aria-hidden="true"
            className="tabbar__lens"
            style={{ width: slotW, x: lensCenterX, scaleX: lensStretchX, scaleY: lensSquashY, '--lg-opacity': press }}
          >
            <LiquidGlass bendX scale={16} edge={[5, 8]} className="liquid-glass--lens" style={{ position: 'absolute', inset: 0 }} />
          </motion.div>
        </div>
      </motion.div>

      {action && (
        <button type="button" onClick={action.onClick} aria-label={action.label} className="tabbar__action">
          {/* No bend on a small round button: at this size it only roughens the circle. */}
          <LiquidGlass style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }} />
          {action.icon}
        </button>
      )}
    </nav>
  )
})
```

## `TabBar.css`

The bar is `position: absolute` at the bottom of its parent. Put it inside your full-screen
app container (which must be positioned), outside the scrolling pages (rule 6). Change the
`--tabbar-*` colours to your brand.

```css
:root {
  --tabbar-bg: rgb(255 255 255 / 0.2);
  --tabbar-shadow: 0 12px 40px -12px rgb(0 0 0 / 0.25);
  --tabbar-pill: rgb(0 0 0 / 0.06);
  --tabbar-muted: #71717a;
  --tabbar-accent: #7851a9;
  --tabbar-height: 62px;
  --tabbar-bottom: max(calc(env(safe-area-inset-bottom) - 10px), 14px);
}
:root.dark {
  --tabbar-bg: rgb(255 255 255 / 0.06);
  --tabbar-shadow: 0 12px 40px -8px rgb(0 0 0 / 0.9);
  --tabbar-pill: rgb(0 0 0 / 0.45);
  --tabbar-muted: rgb(255 255 255 / 0.55);
  --tabbar-accent: #c8a2c8;
}

.tabbar {
  position: absolute;
  inset-inline: 0;
  bottom: 0;
  z-index: 30;
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 0 16px var(--tabbar-bottom);
  pointer-events: none; /* only the capsule and the button take touches */
}

/* No backdrop-filter here (rule 5): the LiquidGlass inside does the glass. */
.tabbar__capsule {
  pointer-events: auto;
  position: relative;
  isolation: isolate;
  flex: 1;
  min-width: 0;
  height: var(--tabbar-height);
  border-radius: 999px;
  background: var(--tabbar-bg);
  box-shadow: var(--tabbar-shadow);
  touch-action: none;
  user-select: none;
  -webkit-user-select: none;
  -webkit-tap-highlight-color: transparent;
}
.tabbar__row { position: absolute; inset: 4px; }
.tabbar__grid { position: relative; display: grid; height: 100%; }
.tabbar__grid--lit { position: absolute; inset: 0; pointer-events: none; }
.tabbar__pill,
.tabbar__lens {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0; /* physical left on purpose: lensX is measured from the physical left, also in RTL */
  border-radius: 999px;
  pointer-events: none;
}
.tabbar__pill { background: var(--tabbar-pill); }

.tabbar__tab {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
  min-width: 0;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: none;
  color: var(--tabbar-muted);
  font: 500 11px/1.2 system-ui, sans-serif;
  outline: none;
}
.tabbar__tab:focus-visible { box-shadow: 0 0 0 2px var(--tabbar-accent); }
.tabbar__tab--lit { color: var(--tabbar-accent); }
.tabbar__tab svg { width: 24px; height: 24px; flex-shrink: 0; }
.tabbar__label { max-width: 100%; padding: 0 2px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

.tabbar__action {
  pointer-events: auto;
  position: relative;
  isolation: isolate;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  width: var(--tabbar-height);
  height: var(--tabbar-height);
  border: 0;
  border-radius: 999px;
  background: var(--tabbar-bg);
  box-shadow: var(--tabbar-shadow);
  color: var(--tabbar-accent);
  cursor: pointer;
  transition: transform 0.3s;
  -webkit-tap-highlight-color: transparent;
}
.tabbar__action:active { transform: scale(0.9); }
.tabbar__action > svg { position: relative; width: 28px; height: 28px; pointer-events: none; } /* above the glass layer */

/* Increase Contrast / Reduce Transparency: solid surfaces with an outline. */
@media (prefers-contrast: more), (prefers-reduced-transparency: reduce) {
  .tabbar__capsule,
  .tabbar__action { background: Canvas; border: 1px solid rgb(0 0 0 / 0.25); }
  :root.dark .tabbar__capsule,
  :root.dark .tabbar__action { border-color: rgb(255 255 255 / 0.3); }
}

/* Optional: content fades out where it meets the bar, so a coloured card never smears between the glass shapes.
   Add <div class="tabbar-fade" aria-hidden="true"></div> just before the <TabBar>, and set --page-bg to your page colour. */
.tabbar-fade {
  position: absolute;
  inset-inline: 0;
  bottom: 0;
  z-index: 20;
  height: calc(env(safe-area-inset-bottom) + 112px);
  pointer-events: none;
  background: linear-gradient(to top,
    color-mix(in srgb, var(--page-bg, #fff) 85%, transparent),
    color-mix(in srgb, var(--page-bg, #fff) 45%, transparent),
    transparent);
}
```

## Simple use (no swipe between pages)

```jsx
import { useState } from 'react'
import { useMotionValue } from 'framer-motion'
import TabBar from './TabBar.jsx'

const Icon = ({ d }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
)
// Defined once, outside the component, so the memoised bar does not re-render for nothing.
const TABS = [
  { id: 'home', label: 'Home', icon: <Icon d="M3.5 10.2 12 3l8.5 7.2V20a1 1 0 0 1-1 1H15v-6.5H9V21H4.5a1 1 0 0 1-1-1z" /> },
  { id: 'profile', label: 'Profile', icon: <Icon d="M12 3a4.25 4.25 0 1 1 0 8.5A4.25 4.25 0 0 1 12 3zM4 21a8 8 0 0 1 16 0z" /> },
]
const PLUS = { label: 'Add', icon: <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14" /></svg> }

export default function App() {
  const navIndex = useMotionValue(0)
  const [tab, setTab] = useState(0)
  const go = (i) => {
    if (i === tab) return window.scrollTo({ top: 0, behavior: 'smooth' }) // tap the open tab = scroll to top
    navIndex.set(i) // moves the lens
    setTab(i)
  }
  return (
    <div style={{ position: 'fixed', inset: 0, overflow: 'hidden' }}>
      <main style={{ height: '100%', overflowY: 'auto', paddingBottom: 'calc(var(--tabbar-bottom) + var(--tabbar-height) + 28px)' }}>
        {/* page `tab` here; it scrolls under the bar */}
      </main>
      <TabBar tabs={TABS} navIndex={navIndex} onTab={go} action={{ ...PLUS, onClick: () => {} }} />
    </div>
  )
}
```

To switch tab from code (a button, a link, a deep link), call the same `go(i)`. The lens slides there.
Keep the `action` object stable (define it once, or memoise it) so the memoised bar does not re-render.

---

## 5. Optional: swipeable pages that drive the lens live

All pages stay mounted side by side on a track that a motion value moves. While a finger drags
the track, `navIndex` is set to the page that is more than half in view, so the lens slides
along. React state only changes after the spring has settled, so nothing re-renders mid-swipe.

Details that matter:

- **Direction lock:** a vertical scroll must never become a swipe. It waits for 10 px of movement,
  never decides on the release event, gives up if the page has already scrolled, and needs
  `|dx| > 2 × |dy|` (about 27° from flat).
- `touch-action: pan-y` sits on each scrolling pane, not only on the viewport: the browser reads
  it only up to the nearest scroller.
- A non-passive `touchmove` listener blocks vertical scrolling once the swipe is locked.
- **Release:** it moves on if dragged past 25 % or flicked faster than 450 px/s. The spring takes
  over at the finger's speed, capped at 4000 px/s.
- Rubber band past the first and last page.
- A jump of more than one page (for example a tab tap from the first to the last tab) switches
  instantly with a 0.22 s fade instead of racing past the pages in between. The fade is on the
  track, which is not an ancestor of the bar, so the glass is safe (rules 1 and 6).
- Off-screen panes are `inert` (no taps or focus). It is set on the DOM the moment a target is
  picked, not through React state, so the incoming page is scrollable right away.
- Add `data-no-swipe` to anything inside a page that has its own horizontal drag (sliders,
  carousels). Inputs are skipped automatically.

```jsx
import { forwardRef, useEffect, useImperativeHandle, useLayoutEffect, useRef } from 'react'
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from 'framer-motion'
import { useDrag } from '@use-gesture/react'

const SPRING = { type: 'spring', stiffness: 520, damping: 48, mass: 1, restDelta: 0.5, restSpeed: 10 }
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v))

/**
 * props
 *   pages        array of page elements (memoise them in the parent)
 *   navIndex     the same MotionValue the TabBar gets
 *   onSettle(i)  page i is now fully in place (commit your React state here)
 *   rtl          right-to-left: page 2 sits on the left
 *   bottomPad    CSS padding under each page so content clears the bar
 * ref.current.goTo(i)  switch page (call it from TabBar's onTab)
 */
const Pager = forwardRef(function Pager({ pages, navIndex, onSettle, rtl = false, bottomPad = 'calc(var(--tabbar-bottom) + var(--tabbar-height) + 28px)' }, ref) {
  const reduce = useReducedMotion()
  const viewportRef = useRef(null)
  const paneRefs = useRef([])
  const width = useRef(390)
  const x = useMotionValue(0) // logical position: 0, -w, -2w ...
  const trackX = useTransform(x, (v) => (rtl ? -v : v))
  const fade = useMotionValue(1)
  const index = useRef(0)
  const anim = useRef(null)
  const g = useRef({ lock: null, active: false, start: 0, from: 0, shift: 0, pane: null, scroll0: 0 })
  const LAST = pages.length - 1

  const activate = (i) => paneRefs.current.forEach((el, j) => { if (el) el.inert = j !== i })

  useLayoutEffect(() => {
    const el = viewportRef.current
    const fit = () => {
      width.current = el.clientWidth
      anim.current?.stop()
      x.set(-index.current * width.current)
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(el)
    return () => ro.disconnect()
  }, [x])

  // Spring the track to page i; report it once the spring has stopped.
  const settleTo = (i, velocity = 0) => {
    index.current = i
    navIndex.set(i)
    activate(i)
    anim.current?.stop()
    const target = -i * width.current
    const done = () => { if (index.current === i && !g.current.active) onSettle?.(i) }
    if (reduce) { x.set(target); return done() }
    anim.current = animate(x, target, { ...SPRING, velocity })
    anim.current.then(done)
  }

  useImperativeHandle(ref, () => ({
    goTo(i) {
      if (i === index.current) return paneRefs.current[i]?.scrollTo({ top: 0, behavior: 'smooth' })
      if (Math.abs(i - index.current) === 1 || reduce) return settleTo(i)
      // Far jump: switch instantly with a short fade instead of racing past pages.
      index.current = i
      navIndex.set(i)
      activate(i)
      anim.current?.stop()
      x.set(-i * width.current)
      animate(fade, [0.4, 1], { duration: 0.22, ease: 'easeOut' })
      onSettle?.(i)
    },
  }))

  // iOS-style rubber band past the first / last page.
  const rubber = (d) => (1 - 1 / ((d * 0.55) / width.current + 1)) * width.current

  // Once a swipe is locked, stop the page from also scrolling vertically (needs a non-passive listener).
  useEffect(() => {
    const el = viewportRef.current
    const block = (e) => { if (g.current.lock === true && e.cancelable) e.preventDefault() }
    const reset = () => { g.current.lock = null }
    el.addEventListener('touchstart', reset, { passive: true })
    el.addEventListener('touchmove', block, { passive: false })
    return () => {
      el.removeEventListener('touchstart', reset)
      el.removeEventListener('touchmove', block)
    }
  }, [])

  const bind = useDrag(
    ({ first, last, movement: [rawMx, my], velocity: [vx], direction: [rawDx], event, cancel }) => {
      const mx = rtl ? -rawMx : rawMx
      const dx = rtl ? -rawDx : rawDx
      const s = g.current
      if (first) {
        s.lock = null
        if (event.target.closest?.('input, textarea, select, [data-no-swipe]')) { s.lock = false; return cancel() }
        s.pane = paneRefs.current[index.current]
        s.scroll0 = s.pane?.scrollTop ?? 0
      }
      if (s.lock === false) return

      if (s.lock === null) {
        if (last) return // never decide on the release event
        const scrolled = Math.abs((s.pane?.scrollTop ?? 0) - s.scroll0) > 1
        const ax = Math.abs(mx)
        const ay = Math.abs(my)
        if (!scrolled && ax < 10 && ay < 10) return
        if (scrolled || ax <= ay * 2) { s.lock = false; return cancel() }
        s.lock = true
        s.active = true
        s.shift = mx          // measure from here: no 10 px jump
        anim.current?.stop()  // grab the track mid-spring
        s.from = index.current
        s.start = x.get()
      }

      const w = width.current
      let pos = s.start + (mx - s.shift)
      const min = -LAST * w
      if (pos > 0) pos = rubber(pos)
      else if (pos < min) pos = min - rubber(min - pos)

      if (!last) {
        x.set(pos)
        navIndex.set(clamp(Math.round(-pos / w), 0, LAST)) // the lens follows the page more than half in view
        return
      }

      s.active = false
      s.lock = null
      const v = clamp(dx * vx * 1000, -4000, 4000) // px/ms -> px/s, capped
      const moved = pos + s.from * w
      const step = moved < -w * 0.25 || v < -450 ? 1 : moved > w * 0.25 || v > 450 ? -1 : 0
      settleTo(clamp(s.from + step, 0, LAST), v)
    },
    { filterTaps: true, pointer: { touch: true } },
  )

  return (
    <div ref={viewportRef} {...bind()} style={{ position: 'relative', height: '100%', overflow: 'hidden', touchAction: 'pan-y' }}>
      <motion.div style={{ display: 'flex', height: '100%', x: trackX, opacity: fade, willChange: 'transform' }}>
        {pages.map((page, i) => (
          <section
            key={i}
            ref={(el) => { paneRefs.current[i] = el; if (el) el.inert = i !== index.current }}
            style={{
              flex: 'none', width: '100%', height: '100%', overflowY: 'auto', overflowX: 'hidden',
              overscrollBehavior: 'contain', touchAction: 'pan-y', paddingBottom: bottomPad,
            }}
          >
            {page}
          </section>
        ))}
      </motion.div>
    </div>
  )
})
export default Pager
```

Wiring the pager and the bar together:

```jsx
const navIndex = useMotionValue(0)
const pagerRef = useRef(null)
const [tab, setTab] = useState(0)
const pages = useMemo(() => [<HomePage key="home" />, <ProfilePage key="profile" />], [/* their data */])

return (
  <div style={{ position: 'fixed', inset: 0, overflow: 'hidden' }}>
    <Pager ref={pagerRef} pages={pages} navIndex={navIndex} onSettle={(i) => startTransition(() => setTab(i))} />
    <div className="tabbar-fade" aria-hidden="true" />
    <TabBar tabs={TABS} navIndex={navIndex} onTab={(i) => pagerRef.current.goTo(i)} action={ACTION} />
  </div>
)
```

Anything inside a page that uses `position: fixed` (sheets, dialogs) must be rendered through a
portal to `<body>`. The track's `transform` would otherwise trap it inside the page.

---

## 6. Tuning knobs

| What | Where | Value now | Effect |
|---|---|---|---|
| Bar bend strength | `LiquidGlass` `scale` on the bar | 56 | How far the rim bends the page behind the bar |
| Bar bend falloff | `edge` on the bar | [5, 3] | Lower = bend reaches further toward the centre |
| Lens bend | `scale` on the lens | 16 | 24 or more breaks the letters under it |
| Lens falloff | `edge` on the lens | [5, 8] | Sideways and vertical falloff of the lens bend |
| Glass blur | `--lg-blur` | 0.5px (lens 0) | Frost; keep it 0 on the lens |
| Glass tint | `--lg-tint-default` | white 22 % / dark 45 % | Glass colour |
| Lens landing | `LENS_SPRING` | 380 / 30 / mass 2 | Lower damping = more jelly wobble |
| Finger follow | `FOLLOW_SPRING` | 900 / 60 | How tightly the lens tracks the finger |
| Press in/out | `PRESS_SPRING` | 500 / 30 | Pill-to-lens morph speed |
| Lens size while pressed | `lensScaleX` / `lensScaleY` | +16 % / +24 % | How much larger than a tab the lens grows |
| Speed stretch | `stretch` | v / 3000, max 0.25 | Stretch while moving fast |
| Magnification | `zoom` | 1.12 | Icon zoom under the lens |
| Bar swell | `barScale` | 1.03 | Bar growth while pressed |
| Rubber band | `dim` in `onPointerMove` | 0.3 of a tab | Maximum stretch past the ends |
| Tap glass time | `lift(0, 0.16)` | 160 ms | How long a tap stays a lens while it travels |

## 7. Checks after building

- In Chrome, scroll colourful content under the bar: its top and bottom rims should visibly bend
  it. If not, look for rule 1 or 5 on an ancestor (DevTools: check every parent's computed
  `opacity`, `filter`, `mask`, `clip-path`, `backdrop-filter`).
- Press and drag across the bar: the icons under the lens turn accent-coloured, grow, and curve
  at the lens rim. If the colour works but nothing curves, the lens wrapper probably has `opacity`
  (rule 2), or the lens is not drawn after the tab rows (rule 3).
- Drag past the last tab: the lens stretches toward the finger and wobbles back on release.
- Tab + Enter switches tabs with the keyboard. Turn on Reduce Motion: everything jumps instead of springing.
- In Safari: frosted glass with no bend (or no glass, if you removed the fallback lines).
- Note for automated tests: the tab buttons ignore mouse clicks (`e.detail !== 0`). Drive them with
  pointer events on the capsule, or with focus + Enter. With Playwright `hasTouch: true`, use `.tap()`.
