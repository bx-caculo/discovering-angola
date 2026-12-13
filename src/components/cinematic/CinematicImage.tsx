"use client";
import { getImage, imageSrcSet } from "@/lib/media";
import { useLocale } from "@/i18n/LocaleProvider";
import { AIBadge } from "@/components/ui/AIBadge";
import { cn } from "@/lib/cn";

/** Manifest-driven responsive image: srcset, blur placeholder, locale alt text. Unknown id → neutral block, never a fake path. */
export function CinematicImage({ id, sizes = "100vw", priority = false, className, objectPosition = "50% 50%" }: {
  id: string; sizes?: string; priority?: boolean; className?: string; objectPosition?: string;
}) {
  const a = getImage(id);
  const { locale } = useLocale();
  if (!a) return <div role="img" aria-label="Media unavailable" className={cn("bg-forest", className)} />;
  const largest = a.variants[a.variants.length - 1];
  return (
    <div className={cn("relative overflow-hidden bg-forest", className)} style={{ backgroundImage: `url(${a.blur})`, backgroundSize: "cover" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={largest.src} srcSet={imageSrcSet(a)} sizes={sizes} width={largest.w} height={largest.h} alt={a.alt[locale]}
        loading={priority ? "eager" : "lazy"} decoding="async" className="h-full w-full object-cover" style={{ objectPosition }} />
      {a.provenance === "ai-generated" || a.provenance === "ai-enhanced" ? <AIBadge className="absolute bottom-3 left-3" /> : null}
    </div>
  );
}
