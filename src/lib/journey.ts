import type { Dictionary } from "@/i18n/dictionary";
import type { Locale } from "@/lib/media";
import { contact } from "@/config/contact";

export interface JourneyForm { interests: string[]; travelers: number; duration: number; month: string; name: string; email: string; notes: string; consent: boolean }
export const emptyForm: JourneyForm = { interests: [], travelers: 1, duration: 1, month: "", name: "", email: "", notes: "", consent: false };
export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

export function compose(f: JourneyForm, t: Dictionary, interestLabels: Record<string, string>): { subject: string; body: string } {
  const L = t.journey.labels;
  const lines = [t.journey.msgTitle, "",
    `${L.name}: ${f.name.trim()}`, `${L.email}: ${f.email.trim()}`,
    `${L.interests}: ${f.interests.map((k) => interestLabels[k] ?? k).join(", ")}`,
    `${L.travelers}: ${t.journey.travelerOpts[f.travelers]}`, `${L.duration}: ${t.journey.durationOpts[f.duration]}`,
    `${L.month}: ${f.month || t.journey.monthUnknown}`];
  if (f.notes.trim()) lines.push(`${L.notes}: ${f.notes.trim()}`);
  return { subject: t.journey.msgTitle, body: lines.join("\n") };
}

export const emailHref = (subject: string, body: string) => contact.email ? `mailto:${contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}` : null;
export const whatsappHref = (body: string) => contact.whatsapp ? `https://wa.me/${contact.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(body)}` : null;
export const monthOptions = (locale: Locale, from = new Date()) => Array.from({ length: 12 }, (_, i) => {
  const d = new Date(from.getFullYear(), from.getMonth() + 1 + i, 1);
  return { value: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`, label: new Intl.DateTimeFormat(locale === "pt" ? "pt-PT" : "en-GB", { month: "long", year: "numeric" }).format(d) };
});
