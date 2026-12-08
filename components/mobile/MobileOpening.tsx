"use client";

import { useLayoutEffect, useRef, useState, type RefObject } from "react";
import { breakOpeningGlass } from "./opening-glass";

const mobileMotion = "(width < 768px) and (prefers-reduced-motion: no-preference)";

export function MobileOpening({ name, screen, onFinish }: {
  name: string;
  screen: RefObject<HTMLElement | null>;
  onFinish: (docked: boolean) => void;
}) {
  const glass = useRef<HTMLCanvasElement>(null);
  const sound = useRef<HTMLAudioElement>(null);
  const title = useRef<HTMLDivElement>(null);
  const welcome = useRef<HTMLParagraphElement>(null);
  const skip = useRef<HTMLButtonElement>(null);
  const role = useRef<HTMLParagraphElement>(null);
  const finish = useRef<() => void>(() => {});
  const [hasFragments, setHasFragments] = useState(true);
  const [phase, setPhase] = useState<"glass" | "forming" | "formed" | "dock">("glass");

  useLayoutEffect(() => {
    const surface = glass.current;
    const glassAudio = sound.current;
    const lettering = title.current;
    const caption = welcome.current;
    const preference = window.matchMedia(mobileMotion);
    if (!surface || !lettering || !caption || !preference.matches) {
      onFinish(false);
      return;
    }

    if (glassAudio) {
      glassAudio.preload = "auto";
      glassAudio.load();
    }

    let active = true;
    let dockTimer: number | undefined;
    let deadline: number | undefined;
    let disposeGlass: (() => void) | undefined;
    let travelingTitle: HTMLCanvasElement | undefined;
    let particlesReady = false;
    let glassSoundStarted = false;
    let glassSoundPending = false;
    const pane = surface.parentElement;
    const animations: Animation[] = [];

    function playGlassSound() {
      if (!active || !glassAudio || glassSoundStarted || glassSoundPending) return;
      glassSoundPending = true;
      void glassAudio.play().then(() => {
        glassSoundStarted = true;
      }).catch(() => {
        // The browser may require a tap on this document before playing sound.
      }).finally(() => {
        glassSoundPending = false;
      });
    }

    const onPaneClick = (event: MouseEvent) => {
      if (event.target instanceof Element && event.target.closest("button")) return;
      if (!particlesReady) playGlassSound();
    };

    function complete(docked: boolean) {
      if (!active) return;
      active = false;
      onFinish(docked);
    }

    function skipOpening() {
      const restoreFocus = document.activeElement === skip.current;
      const main = screen.current;
      complete(false);
      if (restoreFocus) requestAnimationFrame(() => main?.focus({ preventScroll: true }));
    }

    finish.current = skipOpening;

    const moveIntoHero = () => {
      const heading = screen.current?.querySelector("[data-home-title]");
      const from = Array.from(lettering.children);
      const to = Array.from(heading?.children ?? []);
      if (!active || !from.length || from.length !== to.length || !lettering.animate) {
        complete(false);
        return;
      }

      setPhase("dock");
      const options: KeyframeAnimationOptions = { duration: 840, easing: "cubic-bezier(.65,0,.22,1)", fill: "forwards" };
      const origin = from[0].getBoundingClientRect();
      const target = to[0].getBoundingClientRect();
      const scale = target.width / origin.width;
      const translate = `translate(${target.left - origin.left}px, ${target.top - origin.top}px) scale(${scale})`;
      const steps = [{ transform: "none" }, { transform: translate }];

      if (particlesReady && surface.parentElement) {
        const snapshot = document.createElement("canvas");
        const context = snapshot.getContext("2d");
        const cropMargin = 5;
        const bounds = surface.getBoundingClientRect();
        const ratio = surface.width / bounds.width;
        const x = origin.left - bounds.left - cropMargin;
        const y = origin.top - bounds.top - cropMargin;
        const width = origin.width + cropMargin * 2;
        const height = origin.height + cropMargin * 2;
        if (context) {
          snapshot.className = "m-opening-traveling-title";
          snapshot.setAttribute("aria-hidden", "true");
          snapshot.width = Math.round(width * ratio);
          snapshot.height = Math.round(height * ratio);
          snapshot.style.left = `${x}px`;
          snapshot.style.top = `${y}px`;
          snapshot.style.width = `${width}px`;
          snapshot.style.height = `${height}px`;
          snapshot.style.transformOrigin = `${cropMargin}px ${cropMargin}px`;
          context.drawImage(surface, x * ratio, y * ratio, width * ratio, height * ratio,
            0, 0, snapshot.width, snapshot.height);
          surface.parentElement.append(snapshot);
          travelingTitle = snapshot;
          animations.push(snapshot.animate(steps, options));
        }
      }

      if (!travelingTitle) animations.push(from[0].animate(steps, options));
      for (const label of [caption, role.current]) {
        if (!label) continue;
        animations.push(label.animate([
          { opacity: 1, transform: "none" },
          { opacity: 0, transform: "translateY(-14px)" },
        ], { duration: 430, easing: "ease-out", fill: "forwards" }));
      }
      void Promise.allSettled(animations.map((animation) => animation.finished)).then(() => complete(true));
    };

    const glassTimer = window.setTimeout(() => {
      if (!active) return;
      disposeGlass = breakOpeningGlass(
        surface,
        lettering,
        () => {
          if (!active) return;
          setPhase("forming");
          playGlassSound();
        },
        (fragments) => {
          if (!active) return;
          particlesReady = fragments;
          setHasFragments(fragments);
          setPhase("formed");
          window.clearTimeout(deadline);
          deadline = window.setTimeout(skipOpening, 3500);
          dockTimer = window.setTimeout(moveIntoHero, 900);
        },
      );
    }, 160);

    deadline = window.setTimeout(skipOpening, 5200);
    const onPreferenceChange = () => { if (!preference.matches) skipOpening(); };
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") skipOpening(); };

    pane?.addEventListener("click", onPaneClick);
    preference.addEventListener("change", onPreferenceChange);
    window.addEventListener("keydown", onKey);
    return () => {
      active = false;
      finish.current = () => {};
      window.clearTimeout(glassTimer);
      window.clearTimeout(dockTimer);
      window.clearTimeout(deadline);
      disposeGlass?.();
      travelingTitle?.remove();
      glassAudio?.pause();
      animations.forEach((animation) => animation.cancel());
      pane?.removeEventListener("click", onPaneClick);
      preference.removeEventListener("change", onPreferenceChange);
      window.removeEventListener("keydown", onKey);
    };
  }, [onFinish, screen]);

  return (
    <div className="m-opening" data-phase={phase} data-particle-title={hasFragments}>
      <canvas ref={glass} className="m-opening-glass" aria-hidden="true" />
      <div className="m-opening-copy" aria-hidden={phase === "glass"}>
        <p ref={welcome}>Welcome to the Frontend</p>
        <div ref={title} className="m-opening-name" aria-label={name}>
          <span className="m-opening-word">{name}</span>
        </div>
        <p ref={role} className="m-opening-role">Building fast, thoughtful interfaces for the web.</p>
      </div>
      <audio ref={sound} src="/glass-break.wav" preload="none" aria-hidden="true" />
      <button ref={skip} className="m-opening-skip" type="button" onClick={() => finish.current()}>
        Skip intro
      </button>
    </div>
  );
}
