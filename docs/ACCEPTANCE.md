# Acceptance — criteria vs evidence (lab, headless Chromium; Dec 2026)
| Criterion (master prompt §13) | Status | Evidence / caveat |
|---|---|---|
| All ten scenes implemented | ✅ | Scenes 01–10 present in 5 layouts. 04, 06, 07, 08 contain **no unverified facts**: 04 uses 18-province open data (21 exist), 06/07/08 verified-content slots are empty by design |
| Navigation works | ✅ | 7 items (all live); anchors resolve; skip link; mobile overlay + Esc; fits at 1024 px |
| Interactions functional | ✅ | map select/hover/touch, experiences strips, hospitality swap, story/gallery dialogs, journey planner (validation, copy, channel buttons) |
| Desktop & mobile tested | ⚠️ | 1920/1440/1024/820/390 + reduced motion, **emulated** Chromium. Not tested on real iOS/Android/Safari/Firefox |
| Video loading + fallback | ✅ | lazy attach, WebM→MP4, portrait mobile variant, poster, error + Save-Data/reduced-motion fallback |
| Scroll animations | ✅ | sticky runway scrubs (02, 03), parallax, reveals; verified by sampling scroll positions |
| No horizontal overflow | ✅ | 0 px on every route/layout, sampled through the whole scroll |
| No overlap / inaccessible elements | ⚠️ | checked by screenshots and DOM geometry, not a full automated a11y audit (axe/Lighthouse not run) |
| Performance measured | ✅ lab | ~600 KB initial transfer; FCP 0.54 s desktop / 0.74 s mobile (4× CPU, 1.6 Mbps, 150 ms); load 2.4 s mobile; CLS 0.014 / 0; first-load JS 250 kB. LCP not captured. Real-device and field data pending |
| Reduced-motion behaviour | ✅ | static panels (02, 03), no autoplay, no tilt/pulse (10), instant transitions |
| All audiovisual assets integrated | ✅ | 36/36: 22 across scenes + all via `/galeria` |
| Cohesive, art-directed | ⚠️ | subjective; placeholder videos are 480p with a visible “Lumina” watermark |

## Open blockers (owner decisions / inputs)
1. Replace placeholder clips with ≥1080p watermark-free Higgsfield exports.
2. Image rights + **consent** (identifiable people, possibly minors) — see manifest `reviewNote`.
3. Verified 21-province boundary data.
4. Verified partners, creators and local voices (`src/data/*.json`).
5. Contact channel (`src/config/contact.ts`).
6. Location confirmation for all assets before naming any place.
7. Real-device testing + Lighthouse/axe pass.
