"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";
import { NAV_ITEMS } from "@/lib/nav";
import { useLocale } from "@/i18n/LocaleProvider";
import { useReducedMotion } from "@/hooks/useMediaQuery";
import { cn } from "@/lib/cn";

function LangToggle() {
  const { locale, setLocale, t } = useLocale();
  return (
    <div role="group" aria-label={t.nav.lang} className="flex items-center font-mono text-label uppercase">
      {(["pt", "en"] as const).map((l, i) => (
        <span key={l} className="flex items-center">
          {i > 0 && <span aria-hidden className="px-1 text-warm/30">/</span>}
          <button type="button" onClick={() => setLocale(l)} aria-pressed={locale === l} lang={l}
            className={cn("px-1 py-2 transition-colors", locale === l ? "text-teal" : "text-warm/60 hover:text-warm")}>{l}</button>
        </span>
      ))}
    </div>
  );
}

export function Navigation() {
  const { t } = useLocale();
  const reduced = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [solid, setSolid] = useState(false);
  const firstLink = useRef<HTMLAnchorElement>(null);
  const toggler = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const on = () => setSolid(window.scrollY > 40);
    on(); window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    firstLink.current?.focus();
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); toggler.current?.focus(); } };
    window.addEventListener("keydown", key);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", key); };
  }, [open]);

  const dur = reduced ? 0 : 0.5;
  const items = NAV_ITEMS.map((n) => ({ ...n, label: t.nav[n.key] }));

  return (
    <header className={cn("fixed inset-x-0 top-0 z-50 transition-colors duration-500", solid || open ? "bg-void/70 backdrop-blur-md" : "bg-transparent")}>
      <nav aria-label={t.nav.main} className="frame flex items-center justify-between" style={{ height: "var(--nav-h)" }}>
        <Link href="/" className="font-display text-sm font-semibold uppercase tracking-[0.22em]" aria-label={t.brand}>
          Discovering<span className="text-teal"> Angola</span>
        </Link>

        <ul className="hidden items-center gap-8 lg:flex">
          {items.map((n) => (
            <li key={n.key}>
              {n.status === "live" ? (
                <Link href={n.href} className="font-mono text-label uppercase text-warm/80 transition-colors hover:text-teal">{n.label}</Link>
              ) : (
                <span aria-disabled="true" title={t.nav.soon} className="cursor-not-allowed font-mono text-label uppercase text-warm/30">{n.label}</span>
              )}
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-3">
          <LangToggle />
          <button ref={toggler} type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="mobile-menu"
            aria-label={open ? t.nav.close : t.nav.menu} className="grid h-11 w-11 place-items-center rounded-full border border-warm/20 lg:hidden">
            {open ? <X size={18} aria-hidden /> : <Menu size={18} aria-hidden />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div id="mobile-menu" initial={{ clipPath: "inset(0 0 100% 0)" }} animate={{ clipPath: "inset(0 0 0% 0)" }} exit={{ clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: dur, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-0 bottom-0 bg-void lg:hidden" style={{ top: "var(--nav-h)" }}>
            <ul className="frame flex h-full flex-col justify-center gap-1 pb-24">
              {items.map((n, i) => (
                <motion.li key={n.key} initial={{ y: reduced ? 0 : 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: reduced ? 0 : 0.12 + i * 0.05, duration: dur }}>
                  {n.status === "live" ? (
                    <Link ref={i === 0 ? firstLink : undefined} href={n.href} onClick={() => setOpen(false)}
                      className="flex items-baseline gap-4 border-b border-warm/10 py-4 font-display text-display-md">
                      <span className="font-mono text-label text-teal">0{i + 1}</span>{n.label}
                    </Link>
                  ) : (
                    <span aria-disabled="true" className="flex items-baseline gap-4 border-b border-warm/10 py-4 font-display text-display-md text-warm/30">
                      <span className="font-mono text-label">0{i + 1}</span>{n.label}
                      <span className="ml-auto font-mono text-label uppercase">{t.nav.soon}</span>
                    </span>
                  )}
                </motion.li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
