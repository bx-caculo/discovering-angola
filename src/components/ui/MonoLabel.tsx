import { cn } from "@/lib/cn";
import type { ElementType, HTMLAttributes, ReactNode } from "react";

type Props = HTMLAttributes<HTMLElement> & {
  children: ReactNode; as?: ElementType; tone?: "teal" | "digital" | "gold" | "muted";
  [k: `data-${string}`]: string | boolean | undefined;
};

/** Technical label in IBM Plex Mono: scene numbers, captions, metadata. */
export function MonoLabel({ children, as: Tag = "span", tone = "teal", className, ...rest }: Props) {
  const tones = { teal: "text-teal", digital: "text-digital", gold: "text-gold", muted: "text-warm/60" } as const;
  return <Tag {...rest} className={cn("font-mono text-label uppercase", tones[tone], className)}>{children}</Tag>;
}
