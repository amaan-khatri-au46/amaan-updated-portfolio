import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { MobileAppShell } from "../components/mobile/MobileAppShell";
import { PortfolioViewport } from "../components/mobile/PortfolioViewport";
import "./globals.css";
import "./selected-work.css";
import "./skills.css";
import "./experience.css";
import "./contact.css";
import "./mobile.css";

export const viewport: Viewport = { viewportFit: "cover" };

export const metadata: Metadata = {
  title: "Amaan Khatri",
  description: "Amaan Khatri’s portfolio.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <PortfolioViewport>
          <MobileAppShell>{children}</MobileAppShell>
        </PortfolioViewport>
      </body>
    </html>
  );
}
