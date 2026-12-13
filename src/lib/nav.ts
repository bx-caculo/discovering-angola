import type { Dictionary } from "@/i18n/dictionary";
/** `live` items link to real sections; `planned` render as disabled until their scene ships. */
export interface NavItem { key: keyof Dictionary["nav"]; href: string; status: "live" | "planned" }
export const NAV_ITEMS: NavItem[] = [
  { key: "discover", href: "/#horizon", status: "live" },
  { key: "explore", href: "/#explore", status: "live" },
  { key: "experiences", href: "/#experiences", status: "live" },
  { key: "hospitality", href: "/#hospitality", status: "live" },
  { key: "stories", href: "/#stories", status: "live" },
  { key: "gallery", href: "/galeria", status: "live" },
  { key: "journey", href: "/#journey", status: "live" },
];
