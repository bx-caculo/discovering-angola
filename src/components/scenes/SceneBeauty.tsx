"use client";
import { useRef } from "react";
import { MEDIA, getVideo } from "@/lib/media";
import { useLocale } from "@/i18n/LocaleProvider";
import { useGsapScope } from "@/hooks/useGsapScope";
import { CinematicImage } from "@/components/cinematic/CinematicImage";
import { CinematicVideo } from "@/components/cinematic/CinematicVideo";
import { AIBadge } from "@/components/ui/AIBadge";
import { MonoLabel } from "@/components/ui/MonoLabel";

const CHAPTERS = [
  { key: "mountains", id: MEDIA.beauty.mountains, pos: "50% 40%" },
  { key: "waterfalls", id: MEDIA.beauty.waterfalls, pos: "50% 50%" },
  { key: "desert", id: MEDIA.beauty.desert, pos: "50% 50%" },
  { key: "coast", id: MEDIA.beauty.coast, pos: "50% 55%" },
  { key: "heritage", id: MEDIA.beauty.heritage, pos: "50% 50%" },
] as const;

/**
 * SCENE 03 — THE BEAUTY OF ANGOLA
 * ≥1024px & motion OK: sticky (no JS pin) horizontal journey with inner parallax.
 * <1024px: vertical chapters with scrubbed mask reveals (no horizontal travel).
 * reduced motion: static vertical chapters.
 */
export function SceneBeauty() {
  const root = useRef<HTMLElement>(null);
  const { t } = useLocale();

  useGsapScope(root, ({ gsap, mm }) => {
    mm.add({ wide: "(min-width: 1024px) and (prefers-reduced-motion: no-preference)", narrow: "(max-width: 1023px) and (prefers-reduced-motion: no-preference)" }, (ctx) => {
      const track = root.current?.querySelector<HTMLElement>("[data-track]");
      if (!track) return;
      if (ctx.conditions?.wide) {
        const dist = () => Math.max(0, track.scrollWidth - window.innerWidth);
        const move = gsap.to(track, { x: () => -dist(), ease: "none",
          scrollTrigger: { trigger: root.current, start: "top top", end: "bottom bottom", scrub: 1, invalidateOnRefresh: true } });
        gsap.utils.toArray<HTMLElement>("[data-panel]").forEach((panel) => {
          const inner = panel.querySelector("[data-parallax]");
          if (inner) gsap.fromTo(inner, { xPercent: -9 }, { xPercent: 9, ease: "none",
            scrollTrigger: { trigger: panel, containerAnimation: move, start: "left right", end: "right left", scrub: true } });
          const num = panel.querySelector("[data-num]");
          if (num) gsap.fromTo(num, { xPercent: 30 }, { xPercent: -30, ease: "none",
            scrollTrigger: { trigger: panel, containerAnimation: move, start: "left right", end: "right left", scrub: true } });
        });
      } else {
        gsap.utils.toArray<HTMLElement>("[data-panel]").forEach((panel) => {
          const m = panel.querySelector("[data-reveal]");
          if (m) gsap.fromTo(m, { clipPath: "inset(14% 10% 14% 10%)", scale: 1.08 }, { clipPath: "inset(0% 0% 0% 0%)", scale: 1, ease: "none",
            scrollTrigger: { trigger: panel, start: "top 90%", end: "top 30%", scrub: true } });
        });
      }
    });
  }, []);

  return (
    <section ref={root} id="beauty" aria-label={t.beauty.label} className="relative bg-void lg:motion-safe:h-[calc(100svh+268vw)]">
      <div className="lg:motion-safe:sticky lg:motion-safe:top-0 lg:motion-safe:h-[100svh] lg:motion-safe:overflow-hidden">
      <div data-track className="flex flex-col gap-16 py-20 lg:motion-safe:h-full lg:motion-safe:w-max lg:motion-safe:flex-row lg:motion-safe:items-center lg:motion-safe:gap-[6vw] lg:motion-safe:py-0 lg:motion-safe:pl-[var(--gutter)] lg:motion-safe:pr-[12vw]">
        <div className="frame lg:motion-safe:mx-0 lg:motion-safe:w-[34vw] lg:motion-safe:max-w-none lg:motion-safe:shrink-0 lg:motion-safe:px-0">
          <MonoLabel as="p">{t.beauty.label}</MonoLabel>
          <h2 className="mt-5 font-display font-semibold uppercase text-display-lg">{t.beauty.title}</h2>
          <p className="mt-6 max-w-sm text-lg text-warm/75">{t.beauty.intro}</p>
        </div>

        {CHAPTERS.map((c, i) => {
          const [title, line] = t.beauty.chapters[c.key];
          const isVideo = Boolean(getVideo(c.id));
          return (
            <article key={c.key} data-panel className="frame relative lg:motion-safe:mx-0 lg:motion-safe:h-[72svh] lg:motion-safe:w-[58vw] lg:motion-safe:max-w-none lg:motion-safe:shrink-0 lg:motion-safe:px-0">
              <span data-num aria-hidden className="pointer-events-none absolute -top-10 right-4 z-10 select-none font-display text-[clamp(5rem,16vw,14rem)] font-semibold leading-none text-transparent [-webkit-text-stroke:1px_rgba(0,214,176,.45)] lg:-top-16">0{i + 1}</span>
              <div data-reveal className="relative aspect-[4/5] overflow-hidden sm:aspect-[16/10] lg:motion-safe:aspect-auto lg:motion-safe:h-full">
                <div data-parallax className="h-full lg:motion-safe:-ml-[9%] lg:motion-safe:w-[118%]">
                  {isVideo
                    ? <CinematicVideo id={c.id} className="h-full w-full" objectPosition={c.pos} badge={false} />
                    : <CinematicImage id={c.id} className="h-full w-full" objectPosition={c.pos} sizes="(min-width:1024px) 60vw, 100vw" />}
                </div>
                <div className="scrim-bottom pointer-events-none absolute inset-0" />
                <div className="absolute inset-x-0 bottom-0 z-10 p-5 md:p-8">
                  <MonoLabel tone="gold" as="p">0{i + 1} / 05</MonoLabel>
                  <h3 className="mt-2 font-display text-display-md font-semibold uppercase">{title}</h3>
                  <p className="mt-2 max-w-sm text-sm text-warm/80 md:text-base">{line}</p>
                </div>
                {isVideo && <div className="absolute right-3 top-3 z-10"><span className="sr-only">{t.ai.full}</span><AIBadge /></div>}
              </div>
            </article>
          );
        })}
      </div>
      </div>
    </section>
  );
}
