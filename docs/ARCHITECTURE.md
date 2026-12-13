# Architecture decisions
- **Tailwind 3** (not 4): stable `tailwind.config.ts` tokens, zero surprises with Next 15.
- **TypeScript pinned to 5.8**: TS 7 broke Next's `@/` alias resolution.
- **Fonts via @fontsource** (npm), not `next/font/google`: no build-time network dependency, self-hosted.
- **No smooth-scroll library, no CMS, no backend, no paid services**: not needed yet; added only with approval.
- **Three.js** installed but unused until Scene 04 (dynamic import, WebGL fallback to 2D map).
- **Plain `<video>`/`<img>` with static derivatives** instead of `next/image`: assets are pre-optimised by `intake_media.py`; avoids a runtime image server.

## Motion system
`useGsapScope(ref, setup)` = `gsap.context` + `gsap.matchMedia`, reverted on unmount. Branches per scene:
full (>=768px, motion OK) · compact (<768px, shorter pin, no depth scale) · reduced motion (static stacked panels, no autoplay).

## Video strategy (`CinematicVideo`)
Manifest id → poster `<img>` always rendered beneath; `<video>` attached only near viewport (or `priority`); WebM first then MP4; portrait 9:16 variant on mobile; paused off-screen; Save-Data or reduced motion → poster only with manual play; any source error → poster + status message. AI provenance always badged.

## Receiving Higgsfield exports
1. Drop the export in `content/archive/originals/videos/`.
2. Add an entry to `VIDEOS` in `scripts/intake_media.py` (title, alt, category, provenance, provider, prompt when known).
3. `npm run media:intake && npm run media:validate`. Reference the new id from a scene.
Never reference a path that is not in the manifest.

## Measured (production build, local)
First-load JS: `/` 174 kB (Scenes 01–03) · `/foundation` 103 kB. Hero video: 148 kB WebM / 412 kB MP4 / 152 kB mobile. All 36 derivatives: ~14 MB. Horizontal overflow: 0 px at 1440, 820, 390 (and reduced motion). No console errors.

## Scene 03 notes
Layout mode is a React state (`horizontal = wide && !reducedMotion`), with **mutually exclusive class strings** (Tailwind resolves conflicting utilities by stylesheet order, not by `cn()` order — an early bug). Horizontal travel uses `containerAnimation` for per-panel parallax; pin length is computed on refresh (`invalidateOnRefresh`). Chapter copy is deliberately generic: no place names or factual claims until locations are confirmed.

## Scenes 04–05 notes
- Map: Three.js loaded by `next/dynamic` only when the stage is within 60% of the viewport; on-demand render loop (idle when nothing moves); full dispose of geometries, materials, renderer and GL context on unmount; `webglcontextlost` or constructor failure → SVG 2D map with identical selection contract. Reduced motion: no entrance rise/tilt.
- Accessibility: the canvas is `aria-hidden`; the province list (buttons, `aria-pressed`) and a live-region panel are the accessible interface.
- Experiences: Framer Motion animates `flexGrow`+`height` together (animating only one left stale heights across breakpoints — early bug). GSAP `from()` must not target an element whose opacity is gated by state (it reads the current value as the end value — early bug).
- First-load JS for `/` is now 237 kB (province JSON + scene code); Three.js is a separate lazy chunk.

## Scenes 06–07 notes
- No hotel, operator or creator data was invented: the commercial/creator layers are data-driven and empty. The AI film rail is explicitly presented as illustrative, never as creator work.
- Story player uses native `<dialog>` (focus trap, Esc, backdrop), unmounts the `<video>` on close, restores focus and body scroll; mobile gets the portrait variant.
- Hospitality swaps layout by breakpoint with a state hook (sticky image on ≥1024px, inline images below) to avoid loading duplicate hidden images.

## Scenes 08–09 notes
- Scene 08: word-by-word scroll scrub uses explicit `fromTo` (not `from`) and re-initialises on locale change; parallax speed per tile; people gate requires `consent.given` + `recordedAt` + verification.
- Scene 09: `AnimatePresence mode="wait"` keeps the old heading mounted during exit, so focus is moved in `onAnimationComplete` (calling `focus()` in an effect left focus on `<body>` — caught by test). Month list is generated client-side after mount (no hydration mismatch).
- First-load JS for `/` is 249 kB.

## Scene 10 + performance lessons
- Scene 10: custom point shader (aEdge/aSeed/aNorm attributes, reveal threshold by latitude), additive blending, render loop only while visible + motion allowed + tab visible; static single frame in reduced motion; full GPU disposal; SVG single-path fallback.
- **Layout must not depend on post-hydration JS state.** Scenes 02/03/05/06 originally chose layout with `useMediaQuery` state and flipped after mount; they now use CSS (`lg:`, `motion-safe:`/`motion-reduce:`), so the server HTML is already correct.
- **No JS pin.** GSAP `pin:true` switched sections to `position:fixed`, which Chrome counted as full-screen layout shifts (CLS 2–3.6). Scenes 02/03 now use native `position: sticky` inside a tall runway with scrub-only ScrollTriggers → CLS 0.014 desktop / 0 mobile.
- Never gate with state the opacity of an element GSAP `from()` animates, and never call `focus()` in an effect when `AnimatePresence mode="wait"` still holds the old node.
