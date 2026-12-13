"use client";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { useReducedMotion } from "@/hooks/useMediaQuery";

/** Desktop-only refined cursor. Enlarges over [data-cursor] / links / buttons. Disabled for touch & reduced motion. */
export function CursorFollower() {
  const dot = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (reduced !== false || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    const el = dot.current; if (!el) return;
    el.style.opacity = "0";
    const x = gsap.quickTo(el, "x", { duration: 0.45, ease: "power3.out" });
    const y = gsap.quickTo(el, "y", { duration: 0.45, ease: "power3.out" });
    const move = (e: PointerEvent) => { gsap.set(el, { opacity: 1 }); x(e.clientX); y(e.clientY); };
    const over = (e: PointerEvent) => {
      const hot = (e.target as Element | null)?.closest("a,button,[data-cursor]");
      gsap.to(el, { scale: hot ? 2.6 : 1, duration: 0.35, ease: "power3.out" });
    };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerover", over, { passive: true });
    return () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerover", over); gsap.killTweensOf(el); };
  }, [reduced]);

  return <div ref={dot} aria-hidden className="pointer-events-none fixed left-0 top-0 z-[90] -ml-1.5 -mt-1.5 hidden h-3 w-3 rounded-full border border-teal bg-teal/20 mix-blend-screen md:block" style={{ opacity: 0 }} />;
}
