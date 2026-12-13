# Homepage storyboard — status
| # | Scene | Status | Assets / notes |
|---|---|---|---|
| 01 | The Portal | **Implemented** | `DA-ANGOLA-WATERFALL-AI-VIDEO-001-V01`; char-mask title, parallax, CTA. Location unconfirmed → no place name shown |
| 02 | Beyond the Horizon | **Implemented** | waterfall → `DA-ANGOLA-DESERT-AI-VIDEO-001-V01`; pinned scrubbed mask transition |
| 03 | The Beauty of Angola | **Implemented** | 5 chapters (mountains, waterfalls, desert, coast, natural heritage); horizontal pin ≥1024px, vertical reveals on tablet/mobile, static for reduced motion. Wildlife photo excluded: 480×320 too low-res |
| 04 | Explore Angola (3D) | **Implemented (partial data)** | Three.js extruded provinces, lazy-loaded; list + map selection; 2D SVG fallback. Boundaries: Natural Earth (public domain) = **18 pre-2024 provinces**. Angola has had 21 since 2024; the 4 new units (Icolo e Bengo, Moxico Leste, Cuando, Cubango) are NOT drawn and this is disclosed in the UI |
| 05 | Experiences | **Implemented** | 6 expanding strips (nature, adventure, culture, gastronomy, beaches, wildlife); accordion on mobile. Copy is generic; wildlife (480×320) and adventure (620×400) images are low-res |
| 06 | Hospitality | **Implemented (shell, 0 partners)** | Editorial index of 5 categories with sticky image swap (accordion-style stack on mobile). Images are illustrative and labelled as not depicting specific establishments. Verified-partner list renders ONLY records passing the publish gate (`src/data/partners.json`, currently empty) |
| 07 | Angola Stories | **Implemented (illustrative films)** | Rail of the 8 AI films, each labelled AI/illustrative, opened in an accessible `<dialog>` player (portrait variant on mobile). Creator stories: gated slot, empty until verified records with cleared rights exist in `src/data/stories.json` |
| 08 | People and Culture | **Implemented (illustrative)** | Scrubbed word-by-word statement + 4-image parallax mosaic with mask reveals. Captions are generic; no communities/traditions named. **Images show identifiable people (possibly minors): consent and origin UNVERIFIED — replace or clear before launch.** Verified “local voices” slot gated by `people.json` (needs consent record) |
| 09 | Start Your Journey | **Implemented** | 3-step planner (interests → trip → contact), validated, accessible, focus-managed, PT/EN. Sends nothing by itself: composes a copyable request; email/WhatsApp buttons appear only when set in `src/config/contact.ts` (currently empty) |
| 10 | Digital Gateway | **Implemented** | Angola’s national outline as 4,558 luminous points (WebGL shader), revealed north→south by scroll; SVG fallback; static in reduced motion. Generated from the Natural Earth boundaries (the 2024 reform does not alter the national outline) |


**Extra route:** `/galeria` — whole media library (36 assets), category filter, accessible lightbox. Added so that every supplied file is used.
