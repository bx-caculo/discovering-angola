"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { provinces, geoMeta } from "@/lib/geo";
import { useLocale } from "@/i18n/LocaleProvider";
import { useGsapScope } from "@/hooks/useGsapScope";
import { useReducedMotion } from "@/hooks/useMediaQuery";
import { MonoLabel } from "@/components/ui/MonoLabel";
import AngolaMap2D from "@/components/map/AngolaMap2D";
import { cn } from "@/lib/cn";

// Three.js is justified here (extruded, interactive terrain) and only loaded near the viewport.
const AngolaMap3D = dynamic(() => import("@/components/map/AngolaMap3D"), { ssr: false, loading: () => <div className="h-full w-full animate-pulse bg-forest/40" /> });

/** SCENE 04 — EXPLORE ANGOLA. Verified boundaries only; unrepresented 2024 provinces are disclosed in the UI. */
export function SceneExplore() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const { t } = useLocale();
  const reduced = useReducedMotion();
  const [near, setNear] = useState(false);
  const [failed, setFailed] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);

  useEffect(() => {
    const el = stage.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: "60% 0px" });
    io.observe(el); return () => io.disconnect();
  }, []);

  useGsapScope(root, ({ gsap, mm }) => {
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from("[data-in]", { y: 36, opacity: 0, duration: 1, stagger: 0.1, ease: "expo.out", scrollTrigger: { trigger: root.current, start: "top 70%", once: true } });
    });
  }, []);

  const current = useMemo(() => provinces.find((p) => p.id === selected) ?? null, [selected]);
  const hovered = useMemo(() => provinces.find((p) => p.id === hover) ?? null, [hover]);

  return (
    <section ref={root} id="explore" aria-label={t.explore.label} className="relative bg-void py-24 lg:py-32">
      <div className="frame grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.5fr)] lg:gap-x-16">
        <header data-in>
          <MonoLabel as="p">{t.explore.label}</MonoLabel>
          <h2 className="mt-5 font-display font-semibold uppercase text-display-lg">{t.explore.title}</h2>
          <p className="mt-5 max-w-md text-lg text-warm/75">{t.explore.intro}</p>
        </header>

        <div data-in ref={stage} className="relative lg:col-start-2 lg:row-span-3 lg:row-start-1">
          <div className="hairline relative h-[min(68svh,560px)] w-full overflow-hidden bg-forest/20 lg:h-full lg:min-h-[640px]">
            {near && (failed
              ? <AngolaMap2D selectedId={selected} onSelect={setSelected} />
              : <AngolaMap3D selectedId={selected} onSelect={setSelected} onHover={setHover} reduced={reduced === true} onFail={() => setFailed(true)} />)}
            <MonoLabel as="p" tone="gold" className="pointer-events-none absolute left-4 top-4" aria-hidden>{hovered?.name ?? (failed ? t.explore.fallback : "")}</MonoLabel>
            <p className="pointer-events-none absolute inset-x-4 bottom-3 font-mono text-[10px] uppercase leading-relaxed tracking-wider text-warm/45">{t.explore.source}</p>
          </div>
          <span className="sr-only" role="status" aria-live="polite">{current?.name ?? ""}</span>
        </div>

        <div data-in className="space-y-6">
          <div className="hairline min-h-[168px] p-5" aria-live="polite">
            {current ? (
              <>
                <MonoLabel tone="digital">{t.explore.code} · {current.id}</MonoLabel>
                <h3 className="mt-3 font-display text-display-md font-semibold uppercase">{current.name}</h3>
                {current.splitInto2024 && <p className="mt-3 text-sm text-gold">{t.explore.split} {current.splitInto2024.join(", ")}</p>}
                <p className="mt-3 text-sm text-warm/60">{t.explore.status}</p>
              </>
            ) : (<><MonoLabel tone="muted">{t.explore.none}</MonoLabel><p className="mt-3 text-warm/70">{t.explore.pick}</p></>)}
          </div>

          <p className="border-l-2 border-gold/60 pl-4 text-sm text-warm/65">{t.explore.notice}</p>

          <div>
            <MonoLabel tone="muted" as="p">{t.explore.list} · {provinces.length}</MonoLabel>
            <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-2 xl:grid-cols-3">
              {provinces.map((p) => (
                <li key={p.id}>
                  <button type="button" aria-pressed={p.id === selected} onClick={() => setSelected(p.id === selected ? null : p.id)}
                    onPointerEnter={() => setHover(p.id)} onPointerLeave={() => setHover(null)}
                    className={cn("w-full border px-3 py-2.5 text-left font-mono text-[11px] uppercase tracking-wider transition-colors", p.id === selected ? "border-digital bg-digital/10 text-digital" : "border-warm/15 text-warm/75 hover:border-teal hover:text-teal")}>
                    {p.name}
                  </button>
                </li>
              ))}
            </ul>
            <p className="sr-only">{geoMeta.source}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
