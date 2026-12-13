"use client";
import { Sparkles } from "lucide-react";
import { useLocale } from "@/i18n/LocaleProvider";
import { cn } from "@/lib/cn";

/** Mandatory label for any AI-generated or AI-enhanced visual. Keeps documentary vs illustrative explicit. */
export function AIBadge({ className }: { className?: string }) {
  const { t } = useLocale();
  return (
    <span title={t.ai.full} aria-label={t.ai.full}
      className={cn("pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-warm/20 bg-void/60 px-2.5 py-1.5 font-mono text-label uppercase text-warm/80 backdrop-blur", className)}>
      <Sparkles aria-hidden size={11} className="text-digital" />{t.ai.badge}
    </span>
  );
}
