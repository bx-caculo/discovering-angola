"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import { MEDIA, getVideo } from "@/lib/media";
import { stories } from "@/lib/content";
import { useLocale } from "@/i18n/LocaleProvider";
import { useGsapScope } from "@/hooks/useGsapScope";
import { useIsMobile } from "@/hooks/useMediaQuery";
import { AIBadge } from "@/components/ui/AIBadge";
import { MonoLabel } from "@/components/ui/MonoLabel";

/** SCENE 07 — ANGOLA STORIES. Rail of illustrative AI films (clearly labelled) + gated slot for verified creator stories. */
export function SceneStories() {
  const root = useRef<HTMLElement>(null);
  const rail = useRef<HTMLUListElement>(null);
  const dlg = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const { t, locale } = useLocale();
  const mobile = useIsMobile();
  const [open, setOpen] = useState<string | null>(null);

  useGsapScope(root, ({ gsap, mm }) => {
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from("[data-in]", { y: 36, opacity: 0, duration: 1, stagger: 0.1, ease: "expo.out", scrollTrigger: { trigger: root.current, start: "top 70%", once: true } });
    });
  }, []);

  const films = MEDIA.storyFilms.map((id) => getVideo(id)).filter((v): v is NonNullable<ReturnType<typeof getVideo>> => Boolean(v));
  const current = open ? getVideo(open) : undefined;

  const show = useCallback((id: string, el: HTMLElement) => { opener.current = el; setOpen(id); }, []);
  useEffect(() => { const d = dlg.current; if (!d) return; if (open && !d.open) d.showModal(); if (!open && d.open) d.close(); }, [open]);
  useEffect(() => { document.body.style.overflow = open ? "hidden" : ""; return () => { document.body.style.overflow = ""; }; }, [open]);

  const scrollRail = (dir: 1 | -1) => rail.current?.scrollBy({ left: dir * Math.min(rail.current.clientWidth * 0.8, 520), behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  const variant = current ? (mobile && current.sources.mobile.length ? current.sources.mobile : current.sources.desktop) : [];

  return (
    <section ref={root} id="stories" aria-label={t.stories.label} className="relative bg-void py-24 lg:py-32">
      <div className="frame">
        <header data-in className="mb-10 flex flex-col gap-6 lg:mb-14 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <MonoLabel as="p">{t.stories.label}</MonoLabel>
            <h2 className="mt-5 font-display font-semibold uppercase text-display-lg">{t.stories.title}</h2>
            <p className="mt-5 max-w-md text-lg text-warm/75">{t.stories.intro}</p>
          </div>
          <div className="hidden gap-2 lg:flex">
            {([[-1, ChevronLeft, t.stories.prev], [1, ChevronRight, t.stories.next]] as const).map(([d, Icon, label]) => (
              <button key={label} type="button" aria-label={label} onClick={() => scrollRail(d)} className="grid h-12 w-12 place-items-center rounded-full border border-warm/25 transition hover:border-teal hover:text-teal"><Icon size={18} aria-hidden /></button>
            ))}
          </div>
        </header>
      </div>

      <div data-in>
        <ul ref={rail} tabIndex={0} aria-label={t.stories.illustrativeFilms} className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-[var(--gutter)] pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {films.map((v, i) => (
            <li key={v.id} className="w-[72vw] shrink-0 snap-start sm:w-[320px] lg:w-[360px]">
              <button type="button" data-cursor onClick={(e) => show(v.id, e.currentTarget)} aria-label={`${t.stories.play}: ${v.title[locale]}`}
                className="group relative block aspect-[3/4] w-full overflow-hidden bg-forest text-left">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={v.sources.poster} alt="" aria-hidden loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover transition-transform duration-1000 ease-cine group-hover:scale-110" />
                <div className="scrim-bottom absolute inset-0" />
                <span className="absolute right-4 top-4 grid h-12 w-12 place-items-center rounded-full border border-warm/40 bg-void/40 backdrop-blur transition group-hover:bg-teal group-hover:text-void"><Play size={16} aria-hidden /></span>
                <span className="absolute inset-x-0 bottom-0 p-5">
                  <MonoLabel tone="gold">0{i + 1} · {Math.round(v.technical.durationSec)}s</MonoLabel>
                  <span className="mt-2 block font-display text-2xl font-semibold uppercase leading-tight">{v.title[locale]}</span>
                  <span className="mt-2 block text-sm text-warm/75">{v.description[locale]}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
        <p className="frame mt-4 font-mono text-[10px] uppercase tracking-wider text-warm/50">{t.stories.illustrativeFilms}</p>
      </div>

      <div className="frame mt-16 lg:mt-24">
        <div data-in className="hairline p-6 lg:p-10">
          <MonoLabel>{t.stories.creatorsTitle}</MonoLabel>
          {stories.length === 0 ? (
            <><p className="mt-4 font-display text-display-md">{t.stories.creatorsEmpty}</p><p className="mt-3 max-w-lg text-warm/70">{t.stories.creatorsRule}</p></>
          ) : (
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {stories.map((s) => (<li key={s.id} className="border border-warm/15 p-5"><h3 className="font-display text-xl font-semibold">{s.title[locale]}</h3><p className="mt-2 text-sm text-warm/70">{s.summary[locale]}</p><p className="mt-3 font-mono text-label uppercase text-gold">{t.stories.by} {s.creator.name}</p></li>))}
            </ul>
          )}
        </div>
      </div>

      <dialog ref={dlg} aria-label={current?.title[locale] ?? t.stories.play} onClose={() => { setOpen(null); opener.current?.focus(); }}
        onClick={(e) => { if (e.target === dlg.current) setOpen(null); }} className="m-auto w-[min(96vw,1100px)] max-w-none bg-void p-0 text-warm backdrop:bg-black/85">
        {current && (
          <div className="relative">
            <video key={current.id} controls autoPlay playsInline poster={current.sources.poster} aria-label={current.alt[locale]} className="max-h-[80svh] w-full bg-black">
              {variant.map((s) => <source key={s.src} src={s.src} type={s.type} />)}
            </video>
            <div className="flex items-center justify-between gap-4 p-4">
              <div><p className="font-display text-xl font-semibold uppercase">{current.title[locale]}</p><p className="mt-1 text-sm text-warm/70">{current.description[locale]}</p></div>
              <AIBadge />
            </div>
            <button type="button" onClick={() => setOpen(null)} aria-label={t.stories.close} className="absolute right-3 top-3 grid h-11 w-11 place-items-center rounded-full border border-warm/30 bg-void/70 backdrop-blur hover:border-teal hover:text-teal"><X size={18} aria-hidden /></button>
          </div>
        )}
      </dialog>
    </section>
  );
}
