"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { ParticleHero } from "../particle-hero/ParticleHero";
import { PortfolioHeader } from "./PortfolioHeader";
import { achievements } from "./about-content";

export function ScrollStory({ children }: { children: ReactNode }) {
  const story = useRef<HTMLElement>(null);
  const departure = useRef(0);
  const [headerVisible, setHeaderVisible] = useState(false);
  const [heroReplay, setHeroReplay] = useState({ revision: 0, waiting: false });
  const showHeader = useCallback(() => setHeaderVisible(true), []);

  useEffect(() => {
    if (headerVisible) return;
    const showWhenNavigating = () => {
      if (window.scrollY > 64) showHeader();
    };
    showWhenNavigating();
    window.addEventListener("scroll", showWhenNavigating, { passive: true });
    return () => window.removeEventListener("scroll", showWhenNavigating);
  }, [headerVisible, showHeader]);

  useLayoutEffect(() => {
    const root = story.current;
    const cue = root?.querySelector<HTMLElement>(".hero-exit__link");
    if (!root || !cue) return;
    gsap.registerPlugin(ScrollTrigger);
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const setCurtain = gsap.quickSetter(".hero-exit__curtain", "opacity");

      ScrollTrigger.create({
        trigger: ".hero-exit",
        start: "top top",
        end: "bottom 33%",
        onUpdate: ({ progress }) => {
          departure.current = progress;
          setCurtain(gsap.utils.clamp(0, 1, (progress - 0.36) / 0.64));
          const cueOpacity = 1 - gsap.utils.clamp(0, 1, (progress - 0.08) / 0.33);
          cue.style.opacity = String(cueOpacity);
          cue.style.visibility = cueOpacity === 0 ? "hidden" : "";
        },
      });

      for (const group of gsap.utils.toArray<HTMLElement>("[data-reveal-group]")) {
        if (group.getBoundingClientRect().top < window.innerHeight * 0.85) continue;
        const items = Array.from(group.querySelectorAll<HTMLElement>("[data-reveal]"))
          .filter((item) => item.closest("[data-reveal-group]") === group);
        if (!items.length) continue;
        gsap.from(items, {
          y: 25,
          opacity: 0,
          duration: 0.82,
          stagger: 0.11,
          ease: "power3.out",
          scrollTrigger: { trigger: group, start: "top 86%", once: true },
        });
      }

      for (const element of gsap.utils.toArray<HTMLElement>("[data-metric-value]")) {
        const metric = achievements[Number(element.dataset.metricValue)];
        if (element.getBoundingClientRect().top < window.innerHeight * 0.85) continue;
        const counter = { value: metric.from };
        const render = () => { element.textContent = String(Math.round(counter.value)); };
        render();
        gsap.to(counter, {
          value: metric.to,
          duration: 0.95,
          ease: "power2.out",
          onUpdate: render,
          scrollTrigger: { trigger: element, start: "top 94%", once: true },
        });
      }

      gsap.fromTo(".work-arrival__line", { scaleX: 0 }, {
        scaleX: 1, ease: "none",
        scrollTrigger: { trigger: ".work-arrival", start: "top 87%", end: "top 27%", scrub: true },
      });

      return () => {
        departure.current = 0;
        setCurtain(0);
        cue.style.removeProperty("opacity");
        cue.style.removeProperty("visibility");
        gsap.utils.toArray<HTMLElement>("[data-metric-value]").forEach((element) => {
          element.textContent = String(achievements[Number(element.dataset.metricValue)].to);
        });
      };
    }, root);

    return () => media.revert();
  }, []);

  return (
    <main id="top" ref={story} className="portfolio">
      <PortfolioHeader visible={headerVisible} onHeroReturn={(waiting) => {
        setHeroReplay(({ revision }) => ({ revision: revision + Number(waiting), waiting }));
      }} />
      <div className="hero-exit">
        <div className="hero-exit__stage">
          <ParticleHero name="Amaan Khatri" departure={departure} replay={heroReplay} onFormationComplete={showHeader} />
          <div className="hero-exit__curtain" aria-hidden="true" />
          <a className="hero-exit__link" href="#about">
            About <span aria-hidden="true" />
          </a>
        </div>
      </div>
      {children}
    </main>
  );
}
