"use client";
import { useRef, useState } from "react";
import { ExternalLink, ShieldCheck } from "lucide-react";
import { MEDIA } from "@/lib/media";
import { partners, counts } from "@/lib/content";
import { useLocale } from "@/i18n/LocaleProvider";
import { useGsapScope } from "@/hooks/useGsapScope";
import { CinematicImage } from "@/components/cinematic/CinematicImage";
import { MonoLabel } from "@/components/ui/MonoLabel";
import { cn } from "@/lib/cn";

const ROWS = [
  { key: "hotels", id: MEDIA.hospitality.hotels }, { key: "lodging", id: MEDIA.hospitality.lodging }, { key: "restaurants", id: MEDIA.hospitality.restaurants },
  { key: "operators", id: MEDIA.hospitality.operators }, { key: "guides", id: MEDIA.hospitality.guides },
] as const;

/** SCENE 06 — HOSPITALITY. Editorial index + sticky image (desktop). Only verified partners can ever be listed. */
export function SceneHospitality() {
  const root = useRef<HTMLElement>(null);
  const { t, locale } = useLocale();
  const [active, setActive] = useState(0);

  useGsapScope(root, ({ gsap, mm }) => {
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from("[data-in]", { y: 36, opacity: 0, duration: 1, stagger: 0.1, ease: "expo.out", scrollTrigger: { trigger: root.current, start: "top 70%", once: true } });
    });
  }, []);

  return (
    <section ref={root} id="hospitality" aria-label={t.hospitality.label} className="relative bg-void py-24 lg:py-32">
      <div className="frame">
        <header data-in className="mb-12 max-w-2xl lg:mb-16">
          <MonoLabel as="p">{t.hospitality.label}</MonoLabel>
          <h2 className="mt-5 font-display font-semibold uppercase text-display-lg">{t.hospitality.title}</h2>
          <p className="mt-5 text-lg text-warm/75">{t.hospitality.intro}</p>
        </header>

        <div data-in className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-16">
          <div className="relative hidden lg:order-2 lg:block">
              <div className="sticky top-28 aspect-[4/5] max-h-[78svh] w-full overflow-hidden bg-forest">
                {ROWS.map((r, i) => (
                  <div key={r.key} className={cn("absolute inset-0 transition-[opacity,transform] duration-700 ease-cine", i === active ? "scale-100 opacity-100" : "scale-105 opacity-0")} aria-hidden={i !== active}>
                    <CinematicImage id={r.id} className="h-full w-full" sizes="45vw" />
                  </div>
                ))}
                <p className="absolute inset-x-0 bottom-0 z-10 bg-gradient-to-t from-void/90 to-transparent p-4 font-mono text-[10px] uppercase tracking-wider text-warm/60">{t.hospitality.illustrative}</p>
              </div>
            </div>

          <ol className="divide-y divide-warm/10 border-y border-warm/10 lg:order-1">
            {ROWS.map((r, i) => {
              const [title, line] = t.hospitality.items[r.key]; const on = i === active;
              return (
                <li key={r.key}>
                  <button type="button" aria-current={on} onClick={() => setActive(i)} onFocus={() => setActive(i)} onPointerEnter={(e) => { if (e.pointerType === "mouse") setActive(i); }}
                    className="group flex w-full items-baseline gap-5 py-6 text-left">
                    <MonoLabel tone={on ? "teal" : "muted"}>0{i + 1}</MonoLabel>
                    <span className="flex-1">
                      <span className={cn("block font-display text-display-md font-semibold uppercase transition-colors duration-500", on ? "text-warm" : "text-warm lg:text-warm/35 lg:group-hover:text-warm/70")}>{title}</span>
                      <span className="mt-2 block max-w-sm text-warm/70">{line}</span>
                    </span>
                  </button>
                  <div className="pb-6 lg:hidden"><CinematicImage id={r.id} className="aspect-[16/10] w-full" sizes="100vw" /></div>
                </li>
              );
            })}
          </ol>
        </div>

        <p className="mt-4 font-mono text-[10px] uppercase tracking-wider text-warm/50 lg:hidden">{t.hospitality.illustrative}</p>

        <div data-in className="hairline mt-14 p-6 lg:mt-20 lg:p-10">
          <div className="flex flex-wrap items-center gap-3">
            <ShieldCheck size={16} aria-hidden className="text-teal" />
            <MonoLabel>{t.hospitality.verifiedTitle}</MonoLabel>
            <MonoLabel tone="muted" className="ml-auto">{partners.length} {t.hospitality.verifiedCount}</MonoLabel>
          </div>
          {partners.length === 0 ? (
            <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_1fr] lg:items-end">
              <div><p className="font-display text-display-md">{t.hospitality.emptyTitle}</p><p className="mt-3 max-w-md text-warm/70">{t.hospitality.empty}</p></div>
              <ul className="grid grid-cols-2 gap-2">{t.hospitality.criteria.map((c) => <li key={c} className="border border-warm/15 px-3 py-2.5 font-mono text-[11px] uppercase tracking-wider text-warm/70">{c}</li>)}</ul>
            </div>
          ) : (
            <ul className="mt-6 grid gap-px bg-warm/10 sm:grid-cols-2 lg:grid-cols-3">
              {partners.map((p) => (
                <li key={p.id} className="bg-void p-5">
                  <MonoLabel tone="gold">{p.kind}</MonoLabel>
                  <h3 className="mt-2 font-display text-xl font-semibold">{p.name}</h3>
                  <p className="mt-2 text-sm text-warm/70">{p.summary[locale]}</p>
                  {p.website && <a href={p.website} rel="noopener noreferrer" target="_blank" className="mt-3 inline-flex items-center gap-1.5 font-mono text-label uppercase text-teal hover:underline">{t.hospitality.visit}<ExternalLink size={12} aria-hidden /></a>}
                </li>
              ))}
            </ul>
          )}
          <span className="sr-only">{counts.partnersTotal}</span>
        </div>
      </div>
    </section>
  );
}
