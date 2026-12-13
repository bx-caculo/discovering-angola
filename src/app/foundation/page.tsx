import type { Metadata } from "next";
import { videos, images, manifestDate } from "@/lib/media";
import { MonoLabel } from "@/components/ui/MonoLabel";

export const metadata: Metadata = { title: "Foundation — Discovering Angola", robots: { index: false } };

const palette = [
  ["void", "#080B0B", "Primary background"], ["forest", "#0B2922", "Deep forest"], ["teal", "#00D6B0", "Electric teal"],
  ["digital", "#62C8F0", "Digital blue"], ["gold", "#C9A66B", "African gold"], ["warm", "#F3F2EC", "Warm white"],
] as const;

const scenes = [
  ["01", "The Portal", "implemented"], ["02", "Beyond the Horizon", "implemented"], ["03", "The Beauty of Angola", "implemented"],
  ["04", "Explore Angola (3D map)", "implemented · 18-province data, 21 pending"], ["05", "Experiences", "implemented"], ["06", "Hospitality", "implemented · 0 verified partners"],
  ["07", "Angola Stories", "implemented · illustrative films, 0 creator stories"], ["08", "People and Culture", "implemented · 0 verified voices"], ["09", "Start Your Journey", "implemented · send channel not configured"], ["10", "Digital Gateway", "implemented"],
] as const;

const all = [...videos, ...images];
const kb = (n: number) => `${Math.round(n / 1024)} KB`;

export default function Foundation() {
  return (
    <div className="frame space-y-20 pb-24 pt-32">
      <header>
        <MonoLabel as="p">Foundation · manifest {manifestDate}</MonoLabel>
        <h1 className="mt-4 font-display text-display-lg font-semibold uppercase">Design system &amp; media library</h1>
      </header>

      <section aria-labelledby="pal"><h2 id="pal" className="mb-6 font-display text-display-md">Palette</h2>
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-6">
          {palette.map(([n, hex, d]) => (
            <li key={n} className="hairline overflow-hidden">
              <div className="h-24" style={{ background: hex }} />
              <div className="p-3"><p className="font-display text-sm">{n}</p><p className="font-mono text-label uppercase text-warm/60">{hex}</p><p className="mt-1 text-xs text-warm/50">{d}</p></div>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="typo" className="space-y-4"><h2 id="typo" className="font-display text-display-md">Typography</h2>
        <p className="font-display text-display-lg font-semibold uppercase leading-none">Space Grotesk</p>
        <p className="max-w-2xl font-sans text-lg text-warm/80">Inter for body copy — generous spacing, calm hierarchy and legible long-form reading on every device.</p>
        <MonoLabel as="p" tone="digital">IBM Plex Mono · technical labels · captions</MonoLabel>
      </section>

      <section aria-labelledby="story"><h2 id="story" className="mb-6 font-display text-display-md">Storyboard status</h2>
        <ol className="divide-y divide-warm/10 border-y border-warm/10">
          {scenes.map(([n, name, st]) => (
            <li key={n} className="flex items-baseline gap-4 py-3"><MonoLabel>{n}</MonoLabel><span className="font-display text-lg">{name}</span>
              <MonoLabel tone={st.startsWith("implemented") ? "teal" : "muted"} className="ml-auto">{st}</MonoLabel></li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="media"><h2 id="media" className="mb-2 font-display text-display-md">Media manifest ({videos.length} videos · {images.length} images)</h2>
        <p className="mb-6 max-w-2xl text-sm text-warm/60">Locations are unconfirmed and AI/provenance is flagged. No place names are shown publicly until a human validates them.</p>
        <div className="overflow-x-auto"><table className="w-full min-w-[720px] text-left text-sm">
          <thead className="font-mono text-label uppercase text-warm/50"><tr>{["ID", "Provenance", "Resolution", "Size", "Flags"].map((h) => <th key={h} className="py-2 pr-4 font-normal">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-warm/10">
            {all.map((a) => {
              const flags = [a.locationStatus === "unconfirmed" && "location?", a.type === "video" ? (a.technical.lowResolutionForFullscreen && "low-res") : (a.technical.lowResolution && "low-res"), a.provenance === "unknown" && "origin?"].filter(Boolean).join(" · ");
              const bytes = a.type === "video" ? a.sources.desktop.find((s) => s.type === "video/mp4")?.bytes ?? 0 : a.variants[a.variants.length - 1].bytes;
              return (<tr key={a.id}><td className="py-2 pr-4 font-mono text-xs">{a.id}</td><td className="pr-4">{a.provenance}</td><td className="pr-4 font-mono text-xs">{a.technical.originalResolution}</td><td className="pr-4 font-mono text-xs">{kb(bytes)}</td><td className="text-gold">{flags}</td></tr>);
            })}
          </tbody></table></div>
      </section>
    </div>
  );
}
