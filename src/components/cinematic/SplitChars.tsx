import { cn } from "@/lib/cn";

/** Splits text into masked characters for GSAP reveals. Screen readers get the full string once. */
export function SplitChars({ text, className }: { text: string; className?: string }) {
  return (
    <span className={cn("inline-block", className)} aria-label={text}>
      {Array.from(text).map((ch, i) => (
        <span key={i} aria-hidden className="inline-block overflow-hidden pb-[0.08em] align-bottom">
          <span data-char className="inline-block will-change-transform">{ch === " " ? "\u00A0" : ch}</span>
        </span>
      ))}
    </span>
  );
}
