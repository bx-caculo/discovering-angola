"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { getVideo } from "@/lib/media";
import { useLocale } from "@/i18n/LocaleProvider";
import { useReducedMotion, useIsMobile } from "@/hooks/useMediaQuery";
import { AIBadge } from "@/components/ui/AIBadge";
import { cn } from "@/lib/cn";

interface Props {
  id: string;               // asset id from the media manifest
  priority?: boolean;       // above-the-fold: load immediately
  controls?: boolean;       // show accessible play/pause button
  badge?: boolean;          // show AI badge when asset is AI-generated
  className?: string;
  objectPosition?: string;
}

/**
 * Manifest-driven background video.
 * - Lazy: sources attach only near the viewport (or immediately if `priority`).
 * - Responsive: portrait mobile variant on small screens, WebM first then MP4.
 * - Resilient: poster stays underneath, error => poster fallback + message.
 * - Respectful: reduced-motion / Save-Data => poster only, manual play available.
 * - Efficient: pauses when off-screen.
 */
export function CinematicVideo({ id, priority = false, controls = false, badge = true, className, objectPosition = "50% 50%" }: Props) {
  const asset = getVideo(id);
  const { t, locale } = useLocale();
  const reduced = useReducedMotion();
  const mobile = useIsMobile();
  const wrap = useRef<HTMLDivElement>(null);
  const vid = useRef<HTMLVideoElement>(null);
  const [near, setNear] = useState(priority);
  const [visible, setVisible] = useState(false);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [manual, setManual] = useState<null | "play" | "pause">(null);
  const [playing, setPlaying] = useState(false);
  const [saveData, setSaveData] = useState(false);

  useEffect(() => {
    const c = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    setSaveData(Boolean(c?.saveData));
  }, []);

  useEffect(() => {
    const el = wrap.current; if (!el) return;
    const loadIO = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setNear(true); loadIO.disconnect(); } }, { rootMargin: "100% 0px" });
    const playIO = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { threshold: 0.1 });
    if (!priority) loadIO.observe(el);
    playIO.observe(el);
    return () => { loadIO.disconnect(); playIO.disconnect(); };
  }, [priority]);

  const motionAllowed = reduced === false && !saveData;
  const shouldPlay = near && visible && !failed && (manual === "play" || (manual === null && motionAllowed));

  useEffect(() => {
    const v = vid.current; if (!v || !near) return;
    if (shouldPlay) v.play().catch(() => { /* autoplay blocked: poster remains */ });
    else v.pause();
  }, [shouldPlay, near]);

  const toggle = useCallback(() => setManual(playing ? "pause" : "play"), [playing]);

  if (!asset) return <div className={cn("bg-forest", className)} role="img" aria-label="Media unavailable" />;

  const variant = mobile ? (asset.sources.mobile.length ? asset.sources.mobile : asset.sources.desktop) : asset.sources.desktop;
  const showVideo = near && !failed && (motionAllowed || manual === "play");
  const style = { objectPosition };

  return (
    <div ref={wrap} className={cn("relative overflow-hidden bg-forest", className)}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={asset.sources.poster} alt="" aria-hidden loading={priority ? "eager" : "lazy"} decoding="async"
        fetchPriority={priority ? "high" : "auto"} className="absolute inset-0 h-full w-full object-cover" style={style} />
      {showVideo && (
        <video key={mobile ? "m" : "d"} ref={vid} muted loop playsInline preload="metadata" aria-label={asset.alt[locale]}
          onLoadedData={() => setReady(true)} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => setFailed(true)}
          className={cn("absolute inset-0 h-full w-full object-cover transition-opacity duration-700", ready ? "opacity-100" : "opacity-0")} style={style}>
          {variant.map((s, i) => (
            <source key={s.src} src={s.src} type={s.type} onError={i === variant.length - 1 ? () => setFailed(true) : undefined} />
          ))}
        </video>
      )}
      {failed && <p role="status" className="absolute left-3 top-3 bg-void/70 px-2 py-1 font-mono text-label uppercase text-warm/70">{t.a11y.videoError}</p>}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 flex items-end justify-between gap-2 p-3 md:p-4">
        {badge && asset.provenance !== "documentary" ? <AIBadge /> : <span />}
        {controls && !failed && near && (
          <button type="button" onClick={toggle} aria-label={playing ? t.a11y.pause : t.a11y.play}
            className="pointer-events-auto grid h-10 w-10 place-items-center rounded-full border border-warm/25 bg-void/60 text-warm backdrop-blur transition hover:border-teal hover:text-teal">
            {playing ? <Pause size={16} aria-hidden /> : <Play size={16} aria-hidden />}
          </button>
        )}
      </div>
    </div>
  );
}
