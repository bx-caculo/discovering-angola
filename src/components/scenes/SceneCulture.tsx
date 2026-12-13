"use client";
import { useRef } from "react";
import { MEDIA } from "@/lib/media";
import { people } from "@/lib/content";
import { useLocale } from "@/i18n/LocaleProvider";
import { useGsapScope } from "@/hooks/useGsapScope";
import { CinematicImage } from "@/components/cinematic/CinematicImage";
import { MonoLabel } from "@/components/ui/MonoLabel";

// Grid placement per image: desktop columns, aspect, vertical offset, parallax speed (percent).
const LAYOUT = [
  { cls: "lg:col-span-5 lg:col-start-1", aspect: "aspect-[4/5]", speed: -8 },
  { cls: "lg:col-span-6 lg:col-start-7 lg:mt-24", aspect: "aspect-[16/10]", speed: 6 },
  { cls: "lg:col-span-4 lg:col-start-2", aspect: "aspect-square", speed: -5 },
  { cls: "lg:col-span-5 lg:col-start-8 lg:mt-20", aspect: "aspect-[4/5]", speed: 9 },
] as const;

/** SCENE 08 — PEOPLE AND CULTURE. Scrubbed statement + parallax mosaic. No identities/traditions are asserted. */
export function SceneCulture() {
  const root = useRef<HTMLElement>(null);
  const { t, locale } = useLocale();
  const words = t.culture.statement.split(" ");

  useGsapScope(root, ({ gsap, mm }) => {
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo("[data-word]", { opacity: 0.14 }, { opacity: 1, stagger: 0.12, ease: "none",
        scrollTrigger: { trigger: "[data-statement]", start: "top 82%", end: "bottom 48%", scrub: true } });
      gsap.utils.toArray<HTMLElement>("[data-tile]").forEach((tile, i) => {
        const inner = tile.querySelector("[data-tile-media]"); const speed = LAYOUT[i]?.speed ?? 0;
        gsap.fromTo(tile.querySelector("[data-tile-mask]"), { clipPath: "inset(18% 12% 18% 12%)" }, { clipPath: "inset(0% 0% 0% 0%)", ease: "none",
          scrollTrigger: { trigger: tile, start: "top 92%", end: "top 40%", scrub: true } });
        if (inner) gsap.fromTo(inner, { yPercent: -speed }, { yPercent: speed, ease: "none", scrollTrigger: { trigger: tile, start: "top bottom", end: "bottom top", scrub: true } });
      });
    });
  }, [locale]);

  return (
    <section ref={root} id="culture" aria-label={t.culture.label} className="relative overflow-hidden bg-void py-24 lg:py-40">
      <div className="frame">
        <MonoLabel as="p">{t.culture.label}</MonoLabel>
        <p data-statement className="mt-8 max-w-5xl font-display text-display-lg font-semibold uppercase">
          {words.map((w, i) => <span key={`${w}-${i}`} data-word className="mr-[0.25em] inline-block">{w}</span>)}
        </p>

        <div className="mt-16 grid gap-10 lg:mt-28 lg:grid-cols-12 lg:gap-x-8 lg:gap-y-16">
          {MEDIA.culture.map((id, i) => (
            <figure key={id} data-tile className={LAYOUT[i].cls}>
              <div data-tile-mask className={`overflow-hidden ${LAYOUT[i].aspect}`}>
                <div data-tile-media className="h-[120%] w-full -translate-y-[8%]"><CinematicImage id={id} className="h-full w-full" sizes="(min-width:1024px) 45vw, 100vw" /></div>
              </div>
              <figcaption className="mt-3 flex gap-3"><MonoLabel tone="gold">0{i + 1}</MonoLabel><span className="text-sm text-warm/70">{t.culture.captions[i]}</span></figcaption>
            </figure>
          ))}
        </div>
        <p className="mt-10 max-w-2xl font-mono text-[10px] uppercase leading-relaxed tracking-wider text-warm/50">{t.culture.note}</p>

        <div className="hairline mt-16 p-6 lg:mt-24 lg:p-10">
          <MonoLabel>{t.culture.voicesTitle}</MonoLabel>
          {people.length === 0 ? (
            <><p className="mt-4 font-display text-display-md">{t.culture.voicesEmpty}</p><p className="mt-3 max-w-lg text-warm/70">{t.culture.voicesRule}</p></>
          ) : (
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {people.map((p) => (
                <li key={p.id} className="border border-warm/15 p-5">
                  <p className="font-display text-xl font-semibold">{p.name}</p>
                  <p className="mt-1 font-mono text-label uppercase text-gold">{p.role[locale]}</p>
                  {p.quote && <blockquote className="mt-3 text-sm text-warm/75">{p.quote[locale]}</blockquote>}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </section>
  );
}
