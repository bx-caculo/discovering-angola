"use client";
import { useRef } from "react";
import { MEDIA } from "@/lib/media";
import { useLocale } from "@/i18n/LocaleProvider";
import { useGsapScope } from "@/hooks/useGsapScope";
import { CinematicVideo } from "@/components/cinematic/CinematicVideo";
import { MonoLabel } from "@/components/ui/MonoLabel";
import { JourneyPlanner } from "./JourneyPlanner";

/** SCENE 09 — START YOUR JOURNEY. Conversion scene: one clear task, three steps, no dead ends. */
export function SceneJourney() {
  const root = useRef<HTMLElement>(null);
  const { t } = useLocale();
  useGsapScope(root, ({ gsap, mm }) => {
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from("[data-in]", { y: 36, opacity: 0, duration: 1, stagger: 0.12, ease: "expo.out", scrollTrigger: { trigger: root.current, start: "top 65%", once: true } });
      gsap.fromTo("[data-bg]", { yPercent: -6, scale: 1.12 }, { yPercent: 6, scale: 1.12, ease: "none", scrollTrigger: { trigger: root.current, start: "top bottom", end: "bottom top", scrub: true } });
    });
  }, []);

  return (
    <section ref={root} id="journey" aria-label={t.journey.label} className="relative isolate overflow-hidden bg-void py-24 lg:py-36">
      <div data-bg aria-hidden className="absolute inset-0 -z-10 opacity-45"><CinematicVideo id={MEDIA.journeyVideo} className="h-full w-full" badge={false} /></div>
      <div aria-hidden className="absolute inset-0 -z-10 bg-gradient-to-b from-void via-void/70 to-void" />
      <div className="frame grid gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-20">
        <header data-in className="lg:sticky lg:top-32 lg:self-start">
          <MonoLabel as="p">{t.journey.label}</MonoLabel>
          <h2 className="mt-5 font-display font-semibold uppercase text-display-lg">{t.journey.title}</h2>
          <p className="mt-6 max-w-md text-lg text-warm/80">{t.journey.intro}</p>
          <MonoLabel tone="gold" as="p" className="mt-10">{t.slogan}</MonoLabel>
        </header>
        <div data-in className="border border-warm/15 bg-void/70 p-6 backdrop-blur-md md:p-10"><JourneyPlanner /></div>
      </div>
      <p className="frame relative mt-10 font-mono text-[10px] uppercase tracking-wider text-warm/45">{t.ai.full}</p>
    </section>
  );
}
