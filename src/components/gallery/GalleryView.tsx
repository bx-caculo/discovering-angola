"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { Play, X } from "lucide-react";
import { images, videos, imageSrcSet, type ImageAsset, type VideoAsset } from "@/lib/media";
import { useLocale } from "@/i18n/LocaleProvider";
import { useIsMobile } from "@/hooks/useMediaQuery";
import { AIBadge } from "@/components/ui/AIBadge";
import { MonoLabel } from "@/components/ui/MonoLabel";
import { Footer } from "@/components/layout/Footer";
import { cn } from "@/lib/cn";

type Item = ImageAsset | VideoAsset;
const ALL: Item[] = [...videos, ...images];

/** Whole media library (36 assets) with category filter and lightbox. Uses only manifest data. */
export function GalleryView() {
  const { t, locale } = useLocale();
  const mobile = useIsMobile();
  const [cat, setCat] = useState<string>("ALL");
  const [open, setOpen] = useState<Item | null>(null);
  const dlg = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  const cats = useMemo(() => { const c = new Map<string, number>(); ALL.forEach((a) => c.set(a.category, (c.get(a.category) ?? 0) + 1)); return [...c.entries()].sort((a, b) => b[1] - a[1]); }, []);
  const shown = cat === "ALL" ? ALL : ALL.filter((a) => a.category === cat);

  useEffect(() => { const d = dlg.current; if (!d) return; if (open && !d.open) d.showModal(); if (!open && d.open) d.close(); }, [open]);
  useEffect(() => { document.body.style.overflow = open ? "hidden" : ""; return () => { document.body.style.overflow = ""; }; }, [open]);

  const label = (c: string) => (t.gallery.cats as Record<string, string>)[c] ?? c;
  const variant = open && open.type === "video" ? (mobile && open.sources.mobile.length ? open.sources.mobile : open.sources.desktop) : [];

  return (
    <>
      <div className="frame pb-24 pt-32">
        <MonoLabel as="p">{ALL.length} {t.gallery.count}</MonoLabel>
        <h1 className="mt-4 font-display text-display-lg font-semibold uppercase">{t.gallery.title}</h1>
        <p className="mt-5 max-w-xl text-lg text-warm/75">{t.gallery.intro}</p>

        <div role="group" aria-label={t.gallery.filter} className="mt-10 flex flex-wrap gap-2">
          {[["ALL", ALL.length] as const, ...cats].map(([c, n]) => (
            <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)}
              className={cn("border px-4 py-2.5 font-mono text-label uppercase transition-colors", cat === c ? "border-teal bg-teal/10 text-teal" : "border-warm/20 text-warm/75 hover:border-warm/50")}>
              {c === "ALL" ? t.gallery.all : label(c)} <span className="text-warm/40">{n}</span></button>))}
        </div>

        <ul className="mt-10 columns-2 gap-3 md:columns-3 lg:columns-4 [&>li]:mb-3 [&>li]:break-inside-avoid">
          {shown.map((a) => {
            const isVideo = a.type === "video";
            const poster = isVideo ? (a as VideoAsset).sources.poster : null; const img = !isVideo ? (a as ImageAsset) : null;
            const large = img ? img.variants[Math.min(1, img.variants.length - 1)] : null;
            return (
              <li key={a.id}>
                <button type="button" data-cursor onClick={(e) => { opener.current = e.currentTarget; setOpen(a); }} aria-label={`${isVideo ? t.gallery.video + ": " : ""}${a.title[locale]}`} className="group relative block w-full overflow-hidden bg-forest text-left">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {img && large ? <img src={large.src} width={large.w} height={large.h} alt={img.alt[locale]} loading="lazy" decoding="async" style={{ backgroundImage: `url(${img.blur})`, backgroundSize: "cover" }} className="h-auto w-full transition-transform duration-700 ease-cine group-hover:scale-105" />
                    : /* eslint-disable-next-line @next/next/no-img-element */ <img src={poster!} width={854} height={480} alt={a.alt[locale]} loading="lazy" decoding="async" className="aspect-[16/10] h-auto w-full object-cover transition-transform duration-700 ease-cine group-hover:scale-105" />}
                  <span className="scrim-bottom pointer-events-none absolute inset-0 opacity-70" />
                  {isVideo && <span className="absolute right-3 top-3 grid h-10 w-10 place-items-center rounded-full border border-warm/40 bg-void/50 backdrop-blur"><Play size={14} aria-hidden /></span>}
                  <span className="absolute inset-x-0 bottom-0 p-3"><MonoLabel tone="gold">{label(a.category)}</MonoLabel><span className="mt-1 block font-display text-sm font-semibold uppercase leading-tight">{a.title[locale]}</span></span>
                </button>
              </li>
            );
          })}
        </ul>
        <p className="mt-10 max-w-2xl font-mono text-[10px] uppercase leading-relaxed tracking-wider text-warm/50">{t.gallery.note}</p>
      </div>

      <dialog ref={dlg} aria-label={open?.title[locale] ?? t.gallery.title} onClose={() => { setOpen(null); opener.current?.focus(); }} onClick={(e) => { if (e.target === dlg.current) setOpen(null); }}
        className="m-auto w-[min(96vw,1200px)] max-w-none bg-void p-0 text-warm backdrop:bg-black/85">
        {open && (
          <div className="relative">
            {open.type === "video" ? (
              <video key={open.id} controls autoPlay playsInline poster={open.sources.poster} aria-label={open.alt[locale]} className="max-h-[78svh] w-full bg-black">{variant.map((s) => <source key={s.src} src={s.src} type={s.type} />)}</video>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={open.variants[open.variants.length - 1].src} srcSet={imageSrcSet(open)} sizes="96vw" alt={open.alt[locale]} className="max-h-[78svh] w-full bg-black object-contain" />
            )}
            <div className="flex items-center justify-between gap-4 p-4"><div><p className="font-display text-xl font-semibold uppercase">{open.title[locale]}</p><p className="mt-1 text-sm text-warm/70">{open.description[locale]}</p></div>{open.provenance === "ai-generated" && <AIBadge />}</div>
            <button type="button" onClick={() => setOpen(null)} aria-label={t.gallery.close} className="absolute right-3 top-3 grid h-11 w-11 place-items-center rounded-full border border-warm/30 bg-void/70 backdrop-blur hover:border-teal hover:text-teal"><X size={18} aria-hidden /></button>
          </div>
        )}
      </dialog>
      <Footer />
    </>
  );
}
