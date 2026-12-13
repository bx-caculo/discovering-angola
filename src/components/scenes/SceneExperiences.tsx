"use client";
import { useRef, useState } from "react";
import { MEDIA } from "@/lib/media";
import { useLocale } from "@/i18n/LocaleProvider";
import { useGsapScope } from "@/hooks/useGsapScope";
import { CinematicImage } from "@/components/cinematic/CinematicImage";
import { MonoLabel } from "@/components/ui/MonoLabel";
import { cn } from "@/lib/cn";

const ITEMS = [
  { key: "nature", id: MEDIA.experiences.nature, pos: "50% 45%" },
  { key: "adventure", id: MEDIA.experiences.adventure, pos: "50% 55%" },
  { key: "culture", id: MEDIA.experiences.culture, pos: "50% 40%" },
  { key: "gastronomy", id: MEDIA.experiences.gastronomy, pos: "50% 50%" },
  { key: "beaches", id: MEDIA.experiences.beaches, pos: "50% 50%" },
  { key: "wildlife", id: MEDIA.experiences.wildlife, pos: "50% 50%" },
] as const;

/** SCENE 05 — EXPERIENCES. Desktop: expanding strips. Mobile: vertical accordion. Hover/focus/click all activate. */
export function SceneExperiences() {
  const root = useRef<HTMLElement>(null);
  const { t } = useLocale();
  const [active, setActive] = useState(0);

  useGsapScope(root, ({ gsap, mm }) => {
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from("[data-in]", { y: 36, opacity: 0, duration: 1, stagger: 0.1, ease: "expo.out", scrollTrigger: { trigger: root.current, start: "top 70%", once: true } });
    });
  }, []);

  return (
    <section ref={root} id="experiences" aria-label={t.experiences.label} className="relative bg-void pb-24 pt-8 lg:pb-32">
      <div className="frame">
        <header data-in className="mb-10 flex flex-col gap-4 lg:mb-14 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <MonoLabel as="p">{t.experiences.label}</MonoLabel>
            <h2 className="mt-5 font-display font-semibold uppercase text-display-lg">{t.experiences.title}</h2>
          </div>
          <p className="max-w-sm text-lg text-warm/75">{t.experiences.intro}</p>
        </header>

        <div data-in>
        <div className="flex flex-col gap-2 lg:h-[72svh] lg:flex-row">
          {ITEMS.map((it, i) => {
            const on = i === active; const [title, line] = t.experiences.items[it.key];
            return (
              <article key={it.key} style={{ "--g": on ? 6 : 1, "--h": on ? "min(62svh, 440px)" : "84px" } as React.CSSProperties}
                className="relative h-[var(--h)] min-w-0 overflow-hidden bg-forest transition-[height,flex-grow] duration-700 ease-cine motion-reduce:transition-none lg:h-auto lg:flex-[var(--g)_1_0%]">
                <div className={cn("absolute inset-0 transition-[opacity,filter] duration-700", on ? "opacity-100" : "opacity-50 saturate-50")}>
                  <CinematicImage id={it.id} className="h-full w-full" objectPosition={it.pos} sizes="(min-width:1024px) 55vw, 100vw" />
                </div>
                <div className="scrim-bottom pointer-events-none absolute inset-0" />
                <button type="button" aria-expanded={on} onClick={() => setActive(i)} onFocus={() => setActive(i)}
                  onPointerEnter={(e) => { if (e.pointerType === "mouse" && window.matchMedia("(min-width: 1024px)").matches) setActive(i); }}
                  className="absolute inset-0 z-10 flex flex-col justify-end p-4 text-left md:p-6">
                  <MonoLabel tone="gold">0{i + 1}</MonoLabel>
                  <span className={cn("mt-2 font-display font-semibold uppercase transition-all duration-500", on ? "text-display-md" : "text-lg lg:[writing-mode:vertical-rl] lg:rotate-180 lg:self-start lg:text-base")}>{title}</span>
                  <span className={cn("mt-2 max-w-sm text-sm text-warm/80 transition-all duration-500 md:text-base", on ? "max-h-24 opacity-100 delay-200" : "max-h-0 overflow-hidden opacity-0")}>{line}</span>
                </button>
              </article>
            );
          })}
        </div>
        </div>
        <p data-in className="mt-6 font-mono text-[11px] uppercase tracking-wider text-warm/50">{t.experiences.pending}</p>
      </div>
    </section>
  );
}
