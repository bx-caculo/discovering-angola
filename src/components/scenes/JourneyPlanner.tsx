"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, Mail, MessageCircle, ArrowRight, ArrowLeft } from "lucide-react";
import { useLocale } from "@/i18n/LocaleProvider";
import { useReducedMotion } from "@/hooks/useMediaQuery";
import { compose, emailHref, emptyForm, isEmail, monthOptions, whatsappHref, type JourneyForm } from "@/lib/journey";
import { MonoLabel } from "@/components/ui/MonoLabel";
import { cn } from "@/lib/cn";

const INTERESTS = ["nature", "adventure", "culture", "gastronomy", "beaches", "wildlife"] as const;
const field = "w-full border border-warm/25 bg-void/60 px-4 py-3.5 text-base text-warm placeholder:text-warm/35 backdrop-blur focus:border-teal";

/** Three-step request composer. Sends nothing by itself: results are copyable and use only configured channels. */
export function JourneyPlanner() {
  const { t, locale } = useLocale();
  const reduced = useReducedMotion();
  const [step, setStep] = useState(0); // 0..2 form, 3 result
  const [f, setF] = useState<JourneyForm>(emptyForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [copied, setCopied] = useState(false);
  const [months, setMonths] = useState<ReturnType<typeof monthOptions>>([]);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => { setMonths(monthOptions(locale)); }, [locale]);

  const labels = useMemo(() => Object.fromEntries(INTERESTS.map((k) => [k, t.experiences.items[k][0]])), [t]);
  const msg = useMemo(() => compose(f, t, labels), [f, t, labels]);
  const set = <K extends keyof JourneyForm>(k: K, v: JourneyForm[K]) => setF((p) => ({ ...p, [k]: v }));

  const validate = (s: number) => {
    const e: Record<string, string> = {};
    if (s === 0 && f.interests.length === 0) e.interests = t.journey.errInterests;
    if (s === 2) { if (!f.name.trim()) e.name = t.journey.errName; if (!isEmail(f.email)) e.email = t.journey.errEmail; if (!f.consent) e.consent = t.journey.errConsent; }
    setErrors(e); return Object.keys(e).length === 0;
  };
  const go = (n: number) => { if (n > step && !validate(step)) return; setErrors({}); setStep(n); };

  const copy = async () => {
    try { await navigator.clipboard.writeText(msg.body); }
    catch { const ta = document.createElement("textarea"); ta.value = msg.body; document.body.appendChild(ta); ta.select(); try { document.execCommand("copy"); } catch { /* ignore */ } ta.remove(); }
    setCopied(true); setTimeout(() => setCopied(false), 2500);
  };

  const mail = emailHref(msg.subject, msg.body), wa = whatsappHref(msg.body);
  const dur = reduced ? 0 : 0.45;
  const Err = ({ id }: { id: string }) => errors[id] ? <p id={`err-${id}`} role="alert" className="mt-2 font-mono text-label uppercase text-gold">{errors[id]}</p> : null;
  const Choice = ({ name, opts, value, onChange, legend }: { name: string; opts: readonly string[]; value: number; onChange: (n: number) => void; legend: string }) => (
    <fieldset><legend className="mb-3 font-mono text-label uppercase text-warm/70">{legend}</legend>
      <div className="flex flex-wrap gap-2">{opts.map((o, i) => (
        <label key={o} className={cn("cursor-pointer border px-4 py-3 text-sm transition-colors has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-teal", value === i ? "border-teal bg-teal/10 text-teal" : "border-warm/20 text-warm/80 hover:border-warm/50")}>
          <input type="radio" name={name} checked={value === i} onChange={() => onChange(i)} className="sr-only" />{o}
        </label>))}</div></fieldset>
  );

  return (
    <div className="w-full">
      {step < 3 && (
        <div className="mb-8 flex items-center gap-3" aria-label={`${t.journey.step} ${step + 1} ${t.journey.of} 3`} role="group">
          {t.journey.steps.map((s, i) => (
            <div key={s} className="flex flex-1 flex-col gap-2" aria-current={i === step ? "step" : undefined}>
              <span className={cn("h-px w-full transition-colors duration-500", i <= step ? "bg-teal" : "bg-warm/20")} />
              <MonoLabel tone={i === step ? "teal" : "muted"}>0{i + 1} {s}</MonoLabel>
            </div>))}
        </div>
      )}

      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={step} initial={{ opacity: 0, y: reduced ? 0 : 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: reduced ? 0 : -16 }} transition={{ duration: dur, ease: [0.22, 1, 0.36, 1] }} onAnimationComplete={() => heading.current?.focus({ preventScroll: true })}>
          {step === 3 ? (
            <div>
              <h3 ref={heading} tabIndex={-1} className="font-display text-display-md font-semibold uppercase outline-none">{t.journey.resultTitle}</h3>
              <label htmlFor="req" className="sr-only">{t.journey.resultTitle}</label>
              <textarea id="req" readOnly value={msg.body} rows={9} className={cn(field, "mt-6 resize-none font-mono text-sm")} />
              <div className="mt-5 flex flex-wrap gap-3">
                <button type="button" onClick={copy} className="inline-flex items-center gap-2 bg-teal px-5 py-3.5 font-mono text-label uppercase text-void transition hover:bg-warm">
                  {copied ? <Check size={14} aria-hidden /> : <Copy size={14} aria-hidden />}{copied ? t.journey.copied : t.journey.copy}</button>
                {mail && <a href={mail} className="inline-flex items-center gap-2 border border-warm/30 px-5 py-3.5 font-mono text-label uppercase hover:border-teal hover:text-teal"><Mail size={14} aria-hidden />{t.journey.sendEmail}</a>}
                {wa && <a href={wa} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 border border-warm/30 px-5 py-3.5 font-mono text-label uppercase hover:border-teal hover:text-teal"><MessageCircle size={14} aria-hidden />{t.journey.sendWhatsapp}</a>}
                <button type="button" onClick={() => setStep(2)} className="px-3 py-3.5 font-mono text-label uppercase text-warm/70 hover:text-warm">{t.journey.edit}</button>
                <button type="button" onClick={() => { setF(emptyForm); setStep(0); }} className="px-3 py-3.5 font-mono text-label uppercase text-warm/70 hover:text-warm">{t.journey.reset}</button>
              </div>
              <p role="status" aria-live="polite" className="sr-only">{copied ? t.journey.copied : ""}</p>
              {!mail && !wa && <p className="mt-5 border-l-2 border-gold/60 pl-4 text-sm text-warm/70">{t.journey.noChannel}</p>}
            </div>
          ) : (
            <form noValidate onSubmit={(e) => { e.preventDefault(); go(step === 2 ? 3 : step + 1); }}>
              <h3 ref={heading} tabIndex={-1} className="font-display text-display-md font-semibold uppercase outline-none">{t.journey.stepTitles[step]}</h3>
              <div className="mt-8 space-y-8">
                {step === 0 && (
                  <fieldset aria-describedby={errors.interests ? "err-interests" : undefined}><legend className="mb-3 font-mono text-label uppercase text-warm/70">{t.journey.interestsHint}</legend>
                    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">{INTERESTS.map((k) => { const on = f.interests.includes(k); return (
                      <button key={k} type="button" aria-pressed={on} onClick={() => set("interests", on ? f.interests.filter((x) => x !== k) : [...f.interests, k])}
                        className={cn("border px-4 py-4 text-left font-display text-lg uppercase transition-colors", on ? "border-teal bg-teal/10 text-teal" : "border-warm/20 text-warm/85 hover:border-warm/50")}>{labels[k]}</button>); })}</div>
                    <Err id="interests" /></fieldset>)}
                {step === 1 && (<>
                  <Choice name="travelers" legend={t.journey.travelers} opts={t.journey.travelerOpts} value={f.travelers} onChange={(n) => set("travelers", n)} />
                  <Choice name="duration" legend={t.journey.duration} opts={t.journey.durationOpts} value={f.duration} onChange={(n) => set("duration", n)} />
                  <div><label htmlFor="month" className="mb-3 block font-mono text-label uppercase text-warm/70">{t.journey.month}</label>
                    <select id="month" value={f.month} onChange={(e) => set("month", e.target.value)} className={cn(field, "max-w-sm capitalize")}>
                      <option value="">{t.journey.monthUnknown}</option>{months.map((m) => <option key={m.value} value={m.label}>{m.label}</option>)}</select></div></>)}
                {step === 2 && (<>
                  <div><label htmlFor="name" className="mb-3 block font-mono text-label uppercase text-warm/70">{t.journey.name}</label>
                    <input id="name" autoComplete="name" value={f.name} onChange={(e) => set("name", e.target.value)} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "err-name" : undefined} className={field} /><Err id="name" /></div>
                  <div><label htmlFor="email" className="mb-3 block font-mono text-label uppercase text-warm/70">{t.journey.email}</label>
                    <input id="email" type="email" inputMode="email" autoComplete="email" value={f.email} onChange={(e) => set("email", e.target.value)} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "err-email" : undefined} className={field} /><Err id="email" /></div>
                  <div><label htmlFor="notes" className="mb-3 block font-mono text-label uppercase text-warm/70">{t.journey.notes}</label>
                    <textarea id="notes" rows={3} value={f.notes} onChange={(e) => set("notes", e.target.value)} className={cn(field, "resize-none")} /></div>
                  <div><label className="flex cursor-pointer items-start gap-3 text-sm text-warm/80"><input type="checkbox" checked={f.consent} onChange={(e) => set("consent", e.target.checked)} aria-invalid={Boolean(errors.consent)} aria-describedby={errors.consent ? "err-consent" : undefined} className="mt-1 h-4 w-4 accent-[#00D6B0]" />{t.journey.consent}</label><Err id="consent" /></div></>)}
              </div>
              <div className="mt-10 flex items-center justify-between gap-4">
                {step > 0 ? <button type="button" onClick={() => go(step - 1)} className="inline-flex items-center gap-2 px-3 py-3.5 font-mono text-label uppercase text-warm/70 hover:text-warm"><ArrowLeft size={14} aria-hidden />{t.journey.back}</button> : <span />}
                <button type="submit" data-cursor className="inline-flex items-center gap-3 bg-teal px-6 py-4 font-mono text-label uppercase text-void transition hover:bg-warm">{step === 2 ? t.journey.review : t.journey.next}<ArrowRight size={14} aria-hidden /></button>
              </div>
            </form>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
