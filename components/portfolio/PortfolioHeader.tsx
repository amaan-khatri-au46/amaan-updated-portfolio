"use client";

import gsap from "gsap";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { useEffect, useRef, type MouseEvent } from "react";

const links = [
  { href: "#selected-work", label: "Work" },
  { href: "#experience", label: "Experience" },
  { href: "#contact", label: "Contact" },
] as const;

export function PortfolioHeader({ visible, onHeroReturn }: {
  visible: boolean;
  onHeroReturn: (waiting: boolean) => void;
}) {
  const scrollTween = useRef<gsap.core.Tween | null>(null);

  useEffect(() => {
    gsap.registerPlugin(ScrollToPlugin);
    return () => { scrollTween.current?.eventCallback("onInterrupt", null)?.kill(); };
  }, []);

  function scrollToSection(event: MouseEvent<HTMLAnchorElement>) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey
      || event.ctrlKey || event.shiftKey || event.altKey) return;

    const hash = event.currentTarget.hash;
    const section = document.getElementById(hash.slice(1));
    if (!section) return;
    scrollTween.current?.kill();
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    event.preventDefault();
    const offset = Number.parseFloat(getComputedStyle(section).scrollMarginTop) || 0;
    const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    const destination = gsap.utils.clamp(0, maxScroll, window.scrollY + section.getBoundingClientRect().top - offset);
    const distance = Math.abs(destination - window.scrollY);
    const returningToHero = hash === "#top";
    if (returningToHero) onHeroReturn(true);
    const complete = () => {
      scrollTween.current = null;
      if (location.hash !== hash) history.pushState(null, "", hash);
      const heading = section.querySelector<HTMLElement>("h1, h2") ?? section;
      heading.tabIndex = -1;
      heading.focus({ preventScroll: true });
      if (returningToHero) onHeroReturn(false);
    };

    if (distance < 2) {
      complete();
      return;
    }

    scrollTween.current = gsap.to(window, {
      duration: gsap.utils.clamp(0.5, 1.3, 0.58 + distance / 5600),
      ease: "power2.inOut",
      scrollTo: { y: destination, autoKill: true },
      onInterrupt: () => {
        scrollTween.current = null;
        if (returningToHero) onHeroReturn(false);
      },
      onComplete: complete,
    });
  }

  return (
    <header className="portfolio-header" data-visible={visible} inert={!visible}>
      <nav className="portfolio-header__nav" aria-label="Portfolio">
        <a className="portfolio-header__home" href="#top" onClick={scrollToSection} aria-label="Amaan Khatri, back to top">Amaan Khatri</a>
        <div className="portfolio-header__links">
          {links.map(({ href, label }) => <a key={href} href={href} onClick={scrollToSection}>{label}</a>)}
          <a className="portfolio-header__resume" href="/amaan-khatri-resume.pdf" download>Résumé</a>
        </div>
      </nav>
    </header>
  );
}
