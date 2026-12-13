import { cn } from "@/lib/cn";
import type { ReactNode } from "react";

/** Line mask: child slides up from behind an overflow clip. Animate `[data-mask]` with GSAP. */
export function MaskReveal({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span className={cn("block overflow-hidden", className)}>
      <span data-mask className="block will-change-transform">{children}</span>
    </span>
  );
}
