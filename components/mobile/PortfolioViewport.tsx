"use client";

import dynamic from "next/dynamic";
import { useSyncExternalStore, type ReactNode } from "react";

const DesktopPortfolio = dynamic(() => import("../portfolio/DesktopPortfolio"), { ssr: false });
const desktopQuery = "(min-width: 768px)";

function subscribe(callback: () => void) {
  const media = window.matchMedia(desktopQuery);
  media.addEventListener("change", callback);
  return () => media.removeEventListener("change", callback);
}

export function PortfolioViewport({ children }: { children: ReactNode }) {
  const desktop = useSyncExternalStore(subscribe, () => window.matchMedia(desktopQuery).matches, () => false);

  return (
    <>
      <div className="mobile-viewport">{children}</div>
      {desktop && <DesktopPortfolio />}
    </>
  );
}
