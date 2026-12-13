"use client";
import { useRef } from "react";
import { MEDIA } from "@/lib/media";
import { useLocale } from "@/i18n/LocaleProvider";
import { useGsapScope } from "@/hooks/useGsapScope";
import { CinematicVideo } from "@/components/cinematic/CinematicVideo";
import { AIBadge } from "@/components/ui/AIBadge";
import { MonoLabel } from "@/components/ui/MonoLabel";

/**
 * SCENE 02 — BEYOND THE HORIZON
 * Sticky (native, zero layout shift), scroll-scrubbed mask transition between two AI sequences.
 * Layout is decided by CSS (motion-reduce:), never by post-hydration state, so there is no layout shift:
 * motion OK → sticky scrub (desktop: long runway + depth scale | mobile: shorter runway) · reduced motion → static stacked panels.
 */
export function SceneHorizon() {
  const root = useRef<HTMLDivElement>(null);
  const { t } = useLocale();

  useGsapScope(root, ({ gsap, mm }) => {
    mm.add({ full: "(min-width: 768px) and (prefers-reduced-motion: no-preference)", compact: "(max-width: 767px) and (prefers-reduced-motion: no-preference)" }, (ctx) => {
      const full = Boolean(ctx.conditions?.full);
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: full ? 1 : 0.5 },
      });
      tl.fromTo("[data-layer-b]", { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1 }, 0.35)
        .to("[data-text-a]", { yPercent: -60, opacity: 0, duration: 0.45 }, 0.25)
        .fromTo("[data-text-b]", { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.45 }, 0.9)
        .to("[data-progress]", { scaleX: 1, duration: 1.5 }, 0);
      if (full) {
        tl.fromTo("[data-media-a]", { scale: 1 }, { scale: 1.22, duration: 1.5 }, 0)
          .fromTo("[data-media-b]", { scale: 1.3 }, { scale: 1, duration: 1.5 }, 0);
      }
    });
  }, []);

  const panels = [{ id: MEDIA.heroVideo, text: t.horizon.a }, { id: MEDIA.horizonDesertVideo, text: t.horizon.b }];

  return (
    <section id="horizon" aria-label={t.horizon.label}>
      {/* Reduced motion: static stacked panels with manual playback */}
      <div className="hidden motion-reduce:block">
        {panels.map((p) => (
          <div key={p.id} className="relative h-[80svh] min-h-[420px]">
            <CinematicVideo id={p.id} controls className="h-full w-full" />
            <div className="scrim-bottom absolute inset-0" />
            <div className="frame absolute inset-x-0 bottom-16 z-10"><h2 className="font-display font-semibold uppercase text-display-lg">{p.text}</h2></div>
          </div>
        ))}
      </div>

      {/* Motion OK: pinned cinematic transition */}
      <div ref={root} className="relative h-[240svh] bg-void md:h-[320svh] motion-reduce:hidden">
        <div className="sticky top-0 h-[100svh] min-h-[560px] overflow-hidden">
        <div data-layer-a className="absolute inset-0"><div data-media-a className="h-full w-full will-change-transform"><CinematicVideo id={MEDIA.heroVideo} className="h-full w-full" badge={false} /></div></div>
        <div data-layer-b className="absolute inset-0" style={{ clipPath: "inset(100% 0% 0% 0%)" }}><div data-media-b className="h-full w-full will-change-transform"><CinematicVideo id={MEDIA.horizonDesertVideo} className="h-full w-full" badge={false} /></div></div>
        <div className="scrim-bottom pointer-events-none absolute inset-0" />
        <div className="frame absolute inset-0 z-10 flex flex-col justify-between pb-10 pt-28">
          <div className="flex items-start justify-between gap-3"><MonoLabel as="p">{t.horizon.label}</MonoLabel><AIBadge /></div>
          <div className="relative h-[1.1em] text-display-lg">
            <h2 data-text-a className="absolute inset-x-0 bottom-0 font-display font-semibold uppercase text-display-lg">{t.horizon.a}</h2>
            <h2 data-text-b className="absolute inset-x-0 bottom-0 font-display font-semibold uppercase text-display-lg" style={{ opacity: 0 }} aria-hidden>{t.horizon.b}</h2>
          </div>
          <div className="flex items-center gap-4">
            <MonoLabel tone="muted">{t.horizon.note}</MonoLabel>
            <span aria-hidden className="relative h-px flex-1 bg-warm/15"><span data-progress className="absolute inset-0 origin-left scale-x-0 bg-teal" /></span>
          </div>
        </div>
        </div>
      </div>
    </section>
  );
}
