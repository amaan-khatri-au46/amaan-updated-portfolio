"use client";

import { useLayoutEffect, useRef, type RefObject } from "react";

export function usePresentationMotion(
  screen: RefObject<HTMLElement | null>,
  path: string,
  paused: boolean,
  openingAlreadyRevealed: boolean,
) {
  const seenByRoute = useRef(new Map<string, Set<number>>());

  useLayoutEffect(() => {
    const root = screen.current;
    if (paused || !root || !("IntersectionObserver" in window)) return;

    const motion = window.matchMedia("(width < 768px) and (prefers-reduced-motion: no-preference)");
    const scenes = Array.from(root.querySelectorAll<HTMLElement>("[data-scene]"));
    const seen = seenByRoute.current.get(path) ?? new Set<number>();
    seenByRoute.current.set(path, seen);
    const order = new Map(scenes.map((scene, index) => [scene, index]));
    let observer: IntersectionObserver | undefined;

    function reset() {
      observer?.disconnect();
      observer = undefined;
      for (const scene of scenes) {
        delete scene.dataset.sceneState;
        scene.style.removeProperty("--scene-delay");
      }
    }

    function configure() {
      reset();
      if (!motion.matches) return;

      observer = new IntersectionObserver((entries) => {
        const entering = entries.filter((entry) => entry.isIntersecting)
          .sort((left, right) => order.get(left.target as HTMLElement)! - order.get(right.target as HTMLElement)!);

        entering.forEach(({ target }, index) => {
          const scene = target as HTMLElement;
          const home = path === "/";
          const treatment = scene.dataset.scene;
          const maxDelay = treatment === "control" ? 250 : home ? 660 : 460;
          const minimum = treatment === "deck" ? 420 : 0;
          const delay = Math.max(minimum, Math.min(index * (home ? 165 : 115), maxDelay));
          scene.style.setProperty("--scene-delay", `${delay}ms`);
          scene.dataset.sceneState = "enter";
          seen.add(order.get(scene)!);
          observer?.unobserve(scene);
        });
      }, { root, rootMargin: "0px 0px -10px" });

      scenes.forEach((scene, index) => {
        if (seen.has(index) || (openingAlreadyRevealed && scene.hasAttribute("data-home-title"))) return;
        scene.dataset.sceneState = "waiting";
        observer?.observe(scene);
      });
    }

    configure();
    motion.addEventListener("change", configure);
    return () => {
      motion.removeEventListener("change", configure);
      reset();
    };
  }, [path, paused, screen, openingAlreadyRevealed]);
}
