"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { contact } from "../portfolio/contact/contact-data";
import { Icon } from "./icons";
import { MobileOpening } from "./MobileOpening";
import { tabs } from "./navigation";
import { paintHeroParticleScene } from "./particle-lettering";
import { startHeroParticleFlow } from "./hero-particle-flow";
import { usePresentationMotion } from "./usePresentationMotion";

export function MobileAppShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const screen = useRef<HTMLElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const positions = useRef(new Map<string, number>());
  const deckPositions = useRef(new Map<string, number>());
  const previousPath = useRef(path);
  const pendingProject = useRef<string | null>(null);
  const [intro, setIntro] = useState<"pending" | "docked" | "skipped">(() => path === "/" ? "pending" : "skipped");
  const opening = path === "/" && intro === "pending";
  const finishOpening = useCallback((docked: boolean) => setIntro(docked ? "docked" : "skipped"), []);
  const detail = path.startsWith("/mobile/projects/");
  const selected = detail ? tabs[1] : tabs.find((tab) => tab.path === path) ?? tabs[0];

  useLayoutEffect(() => {
    const element = screen.current;
    if (!element || previousPath.current === path) return;

    if (pendingProject.current === path) {
      window.history.replaceState({ ...window.history.state, portfolioProjectBack: path }, "");
    }
    pendingProject.current = null;
    previousPath.current = path;
    dialog.current?.close();
    element.focus({ preventScroll: true });
    element.scrollTop = positions.current.get(path) ?? 0;
    const deck = element.querySelector<HTMLElement>("[data-swipe-deck]");
    if (deck) deck.scrollLeft = deckPositions.current.get(path) ?? 0;
  }, [path]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 768px)");
    const closeOnDesktop = () => { if (desktop.matches) dialog.current?.close(); };
    desktop.addEventListener("change", closeOnDesktop);
    return () => desktop.removeEventListener("change", closeOnDesktop);
  }, []);

  useLayoutEffect(() => {
    const root = screen.current;
    if (opening || !root) return;

    const stopTitle = paintHeroParticleScene(root);
    const stage = root.querySelector<HTMLElement>(".m-title-stage");
    const canvas = stage?.querySelector<HTMLCanvasElement>(".m-hero-particle-flow");
    const stopFlow = stage && canvas ? startHeroParticleFlow(stage, canvas, root) : undefined;

    return () => {
      stopFlow?.();
      stopTitle?.();
    };
  }, [opening, path]);

  usePresentationMotion(screen, path, opening, path === "/" && intro === "docked");

  function goBack() {
    if (window.history.state?.portfolioProjectBack === path) router.back();
    else router.replace(tabs[1].path, { scroll: false });
  }

  return (
    <div className="m-app" data-opening={opening || undefined} data-intro-docked={intro === "docked" || undefined}>
      <header className="m-header">
        {detail ? (
          <button type="button" className="m-icon-button" aria-label="Back from project" onClick={goBack}>
            <Icon name="back" />
          </button>
        ) : <span className="m-monogram" aria-hidden="true">AK</span>}
        <span>{detail ? "Case study" : path === "/" ? "Portfolio" : selected.label}</span>
        <button type="button" className="m-icon-button m-header-contact" aria-label="Contact options"
          aria-haspopup="dialog" onClick={(event) => {
            event.currentTarget.focus({ preventScroll: true });
            dialog.current?.showModal();
          }}>
          <Icon name="mail" />
        </button>
      </header>

      <main ref={screen} tabIndex={-1} className="m-screen" aria-label={detail ? "Project details" : selected.label}
        onScroll={(event) => positions.current.set(path, event.currentTarget.scrollTop)}
        onScrollCapture={(event) => {
          const target = event.target;
          if (target instanceof HTMLElement && target.hasAttribute("data-swipe-deck")) {
            deckPositions.current.set(path, target.scrollLeft);
          }
        }}
        onClickCapture={(event) => {
          if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
          const target = event.target;
          const link = target instanceof Element ? target.closest<HTMLAnchorElement>("a[data-project-link]") : null;
          if (link) pendingProject.current = link.pathname;
        }}>
        <div key={path} className="m-screen-content">{children}</div>
      </main>

      <nav className="m-tabs" aria-label="Portfolio sections"
        style={{ "--tab-index": tabs.indexOf(selected) } as CSSProperties}>
        {tabs.map((tab) => (
          <Link key={tab.path} href={tab.path} scroll={false} prefetch={false}
            aria-current={selected === tab ? (detail ? "location" : "page") : undefined}>
            <span className="m-tab-icon"><Icon name={tab.icon} /></span>
            {tab.label}
          </Link>
        ))}
      </nav>

      {opening && <MobileOpening name="Amaan Khatri" screen={screen} onFinish={finishOpening} />}

      <dialog ref={dialog} className="m-sheet" aria-labelledby="m-contact-title"
        onClick={(event) => { if (event.target === event.currentTarget) event.currentTarget.close(); }}>
        <div className="m-sheet-content">
          <div className="m-row m-between">
            <h2 id="m-contact-title">Get in touch</h2>
            <button type="button" className="m-icon-button" aria-label="Close contact options"
              onClick={() => dialog.current?.close()}><Icon name="close" /></button>
          </div>
          <a className="m-action m-primary" href={`mailto:${contact.email}`}><Icon name="mail" /> Email Amaan</a>
          <a className="m-action" href={contact.linkedin}><Icon name="external" /> Connect on LinkedIn</a>
          <a className="m-action" href={contact.resume} download><Icon name="download" /> Download résumé</a>
        </div>
      </dialog>
    </div>
  );
}
