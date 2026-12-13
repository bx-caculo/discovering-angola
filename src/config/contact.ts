/**
 * Delivery channels for journey requests. Intentionally EMPTY: no contact detail may be invented.
 * Set ONE OR MORE of these (owner-approved values only) and the planner will offer the matching send action.
 * Until then the request is composed and can be copied — nothing is transmitted anywhere.
 */
export interface ContactConfig { email: string | null; whatsapp: string | null }
export const contact: ContactConfig = { email: null, whatsapp: null }; // whatsapp: international digits only, e.g. "244XXXXXXXXX"
