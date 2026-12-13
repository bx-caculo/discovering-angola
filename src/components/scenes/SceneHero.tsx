"use client";
import { useRef } from "react";
import { ArrowDown } from "lucide-react";
import { MEDIA } from "@/lib/media";
import { useLocale } from "@/i18n/LocaleProvider";
import { useGsapScope } from "@/hooks/useGsapScope";
import { CinematicVideo } from "@/components/cinematic/CinematicVideo";
import { SplitChars } from "@/components/cinematic/SplitChars";
import { AIBadge } from "@/components/ui/AIBadge";
import { MonoLabel } from "@/components/ui/MonoLabel";

/** SCENE 01 — THE PORTAL */
export function SceneHero() {
  const root = useRef<HTMLElement>(null);
  const { t } = useLocale();

  useGsapScope(root, ({ gsap, mm }) => {
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
      tl.from("[data-char]", { yPercent: 115, duration: 1.4, stagger: 0.035 }, 0.2)
        .from("[data-fade]", { y: 24, opacity: 0, duration: 1, stagger: 0.12 }, 0.9)
        .from("[data-media]", { scale: 1.18, duration: 2.4, ease: "power3.out" }, 0);
      // scroll-out: parallax the film, ease the copy away
      gsap.to("[data-media]", { yPercent: 14, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "bottom top", scrub: true } });
      gsap.to("[data-copy]", { yPercent: -18, opacity: 0, ease: "none", scrollTrigger: { trigger: root.current, start: "top top", end: "70% top", scrub: true } });
    });
  }, []);

  return (
    <section ref={root} id="portal" aria-label={t.hero.label} className="grain relative h-[100svh] min-h-[560px] overflow-hidden">
      <div data-media className="absolute inset-0 will-change-transform">
        <CinematicVideo id={MEDIA.heroVideo} priority controls badge={false} className="h-full w-full" />
      </div>
      <div className="scrim-bottom pointer-events-none absolute inset-0" />
      <div className="frame absolute inset-x-0 z-20 flex justify-end" style={{ top: "calc(var(--nav-h) + 0.75rem)" }}><AIBadge /></div>
      <div data-copy className="frame relative z-10 flex h-full flex-col justify-end pb-24 pt-28 md:pb-20">
        <MonoLabel data-fade as="p" className="mb-5">{t.hero.label}</MonoLabel>
        <h1 className="font-display font-semibold uppercase text-display-xl">
          <span className="block"><SplitChars text={t.hero.line1} /></span>
          <span className="block text-teal"><SplitChars text={t.hero.line2} /></span>
        </h1>
        <div data-fade className="mt-8 flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <p className="max-w-md font-display text-lg text-warm/85 md:text-xl">{t.slogan}</p>
          <a href="#horizon" data-cursor className="group inline-flex w-fit items-center gap-3 rounded-full border border-teal/60 bg-void/40 py-3 pl-6 pr-3 font-mono text-label uppercase backdrop-blur transition hover:bg-teal hover:text-void">
            {t.hero.cta}
            <span className="grid h-8 w-8 place-items-center rounded-full bg-teal text-void transition group-hover:bg-void group-hover:text-teal"><ArrowDown size={14} aria-hidden /></span>
          </a>
        </div>
      </div>
    </section>
  );
}
