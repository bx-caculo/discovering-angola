"use client";
import Link from "next/link";
import { useLocale } from "@/i18n/LocaleProvider";
import { MonoLabel } from "@/components/ui/MonoLabel";

export function Footer() {
  const { t } = useLocale();
  return (
    <footer className="relative border-t border-warm/10 bg-void py-12">
      <div className="frame flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-display text-display-md">{t.brand}</p>
          <MonoLabel tone="gold" className="mt-3 block">{t.slogan}</MonoLabel>
        </div>
        <div className="max-w-md text-sm text-warm/60">
          <p>{t.footer.rights}</p>
          <Link href="/galeria" className="mr-5 mt-3 inline-block font-mono text-label uppercase text-teal hover:underline">{t.nav.gallery}</Link>
          <Link href="/foundation" className="mt-3 inline-block font-mono text-label uppercase text-teal hover:underline">Foundation / Design system</Link>
        </div>
      </div>
    </footer>
  );
}
