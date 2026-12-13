# Journey requests (Scene 09)
No backend, no storage, no third-party service. The planner composes a text request (`src/lib/journey.ts`).
Delivery channels live in `src/config/contact.ts` (`email`, `whatsapp`), both `null` until the owner supplies approved values. When set, the result step shows “Enviar por email” (`mailto:`) and/or “Enviar por WhatsApp” (`wa.me`); when empty it shows a notice and a Copy button.
Upgrading to a real form endpoint (with consent log, spam protection, retention policy) is a Phase-2 item requiring owner approval. The consent checkbox text already limits use to answering the request.
Tested: step validation (interests; name/email/consent), error announcements (`role=alert`), focus moves to each step heading, clipboard copy equals the composed text, and channel buttons with throwaway values (reverted).
