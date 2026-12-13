"use client";
import { bounds, provinces, svgPath } from "@/lib/geo";
import { useLocale } from "@/i18n/LocaleProvider";

/** Accessible 2D fallback (and WebGL-less devices). Same selection contract as the 3D map. */
export default function AngolaMap2D({ selectedId, onSelect }: { selectedId: string | null; onSelect: (id: string | null) => void }) {
  const { t } = useLocale();
  const pad = 0.4;
  return (
    <svg role="group" aria-label={t.explore.mapLabel} viewBox={`${-pad} ${-pad} ${bounds.w + pad * 2} ${bounds.h + pad * 2}`} className="h-full w-full">
      {provinces.map((p) => {
        const on = p.id === selectedId;
        return (
          <path key={p.id} d={svgPath(p)} role="button" tabIndex={0} aria-label={p.name} aria-pressed={on}
            onClick={() => onSelect(on ? null : p.id)} onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onSelect(on ? null : p.id); } }}
            fill={on ? "#62C8F0" : "#0B2922"} stroke="#00D6B0" strokeWidth={0.04} strokeLinejoin="round"
            className="cursor-pointer outline-none transition-colors hover:fill-[#00A98B] focus-visible:fill-[#00A98B]" />
        );
      })}
    </svg>
  );
}
