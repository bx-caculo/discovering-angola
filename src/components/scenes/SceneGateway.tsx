"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { ArrowRight, ArrowUp } from "lucide-react";
import { useLocale } from "@/i18n/LocaleProvider";
import { useGsapScope } from "@/hooks/useGsapScope";
import { useReducedMotion } from "@/hooks/useMediaQuery";
import { MonoLabel } from "@/components/ui/MonoLabel";

const GatewayVisual = dynamic(() => import("./GatewayVisual"), { ssr: false, loading: () => <div className="h-full w-full" /> });

/** SCENE 10 — DIGITAL GATEWAY. Brand conclusion: Angola's outline materialises as luminous points as the visitor arrives. */
export function SceneGateway() {
  const root = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const progress = useRef({ current: 0 });
  const { t } = useLocale();
  const reduced = useReducedMotion();
  const [near, setNear] = useState(false);
  const [failed, setFailed] = useState(false);
  const onFail = useCallback(() => setFailed(true), []);

  useEffect(() => {
    const el = stage.current; if (!el) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); io.disconnect(); } }, { rootMargin: "80% 0px" });
    io.observe(el); return () => io.disconnect();
  }, []);

  useGsapScope(root, ({ gsap, ScrollTrigger, mm }) => {
    if (reduced === true) { progress.current.current = 1; return; }
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      ScrollTrigger.create({ trigger: root.current, start: "top 70%", end: "center 40%", scrub: true, onUpdate: (self) => { progress.current.current = self.progress; } });
      gsap.fromTo("[data-word-mark]", { yPercent: 18, opacity: 0 }, { yPercent: 0, opacity: 1, ease: "none", scrollTrigger: { trigger: root.current, start: "top 80%", end: "center 50%", scrub: true } });
      gsap.from("[data-in]", { y: 36, opacity: 0, duration: 1, stagger: 0.12, ease: "expo.out", scrollTrigger: { trigger: root.current, start: "top 55%", once: true } });
    });
  }, [reduced]);

  return (
    <section ref={root} id="gateway" aria-label={t.gateway.label} className="relative isolate overflow-hidden bg-void py-24 lg:py-28">
      <div aria-hidden data-word-mark className="pointer-events-none absolute inset-x-0 top-1/2 -z-10 -translate-y-1/2 select-none text-center font-display text-[24vw] font-semibold uppercase leading-none text-transparent [-webkit-text-stroke:1px_rgba(0,214,176,.18)]">Angola</div>
      <div className="frame grid items-center gap-10 lg:min-h-[78svh] lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-16">
        <div>
          <MonoLabel as="p" data-in>{t.gateway.label}</MonoLabel>
          <h2 data-in className="mt-5 font-display font-semibold uppercase text-display-lg">{t.gateway.title}</h2>
          <p data-in className="mt-6 max-w-md text-lg text-warm/80">{t.gateway.intro}</p>
          <MonoLabel tone="gold" as="p" data-in className="mt-8">{t.slogan}</MonoLabel>
          <div data-in className="mt-10 flex flex-wrap items-center gap-3">
            <a href="#journey" data-cursor className="inline-flex items-center gap-3 bg-teal px-6 py-4 font-mono text-label uppercase text-void transition hover:bg-warm">{t.gateway.cta}<ArrowRight size={14} aria-hidden /></a>
            <a href="#portal" className="inline-flex items-center gap-2 border border-warm/30 px-5 py-4 font-mono text-label uppercase transition hover:border-teal hover:text-teal"><ArrowUp size={14} aria-hidden />{t.gateway.top}</a>
          </div>
        </div>
        <div ref={stage} className="h-[58svh] min-h-[360px] w-full lg:h-[74svh]">
          {near && <GatewayVisual progress={progress.current} reduced={reduced === true} failed={failed} onFail={onFail} label={t.gateway.alt} />}
        </div>
      </div>
      <p className="frame mt-10 font-mono text-[10px] uppercase tracking-wider text-warm/45">{t.gateway.note}</p>
    </section>
  );
}
