"use client";
import { useEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

let registered = false;
export function registerGsap() {
  if (!registered && typeof window !== "undefined") { gsap.registerPlugin(ScrollTrigger); registered = true; }
}

export interface ScopeApi { gsap: typeof gsap; ScrollTrigger: typeof ScrollTrigger; mm: gsap.MatchMedia }

/**
 * Runs `setup` inside a scoped gsap.context + gsap.matchMedia and guarantees full cleanup
 * (tweens, ScrollTriggers, pins, listeners) on unmount. Use mm.add() for responsive/reduced-motion branches.
 */
export function useGsapScope(scope: RefObject<HTMLElement | null>, setup: (api: ScopeApi) => void, deps: unknown[] = []) {
  useEffect(() => {
    registerGsap();
    const mm = gsap.matchMedia();
    const ctx = gsap.context(() => setup({ gsap, ScrollTrigger, mm }), scope.current ?? undefined);
    return () => { mm.revert(); ctx.revert(); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
