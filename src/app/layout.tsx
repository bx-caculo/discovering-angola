import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "@fontsource-variable/space-grotesk";
import "@fontsource-variable/inter";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "./globals.css";
import { LocaleProvider } from "@/i18n/LocaleProvider";
import { Navigation } from "@/components/layout/Navigation";
import { CursorFollower } from "@/components/cinematic/CursorFollower";

export const metadata: Metadata = {
  title: "Discovering Angola — Feel Angola. Explore the Extraordinary.",
  description: "A cinematic digital gateway to Angola.",
};
export const viewport: Viewport = { themeColor: "#080B0B", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt">
      <body>
        <LocaleProvider>
          <a href="#main" className="skip-link">Skip to content</a>
          <Navigation />
          <CursorFollower />
          <main id="main">{children}</main>
        </LocaleProvider>
      </body>
    </html>
  );
}
