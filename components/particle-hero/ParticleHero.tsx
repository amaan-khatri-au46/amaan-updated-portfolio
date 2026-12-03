"use client";

import dynamic from "next/dynamic";
import { Component, useEffect, useRef, useState, type ReactNode, type RefObject } from "react";

const ParticleScene = dynamic(() => import("./ParticleScene"), { ssr: false });

class SceneBoundary extends Component<
  { children: ReactNode; onFailure: () => void },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onFailure();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function ParticleHero({ name, departure, replay, onFormationComplete }: {
  name: string;
  departure?: RefObject<number>;
  replay: { revision: number; waiting: boolean };
  onFormationComplete: () => void;
}) {
  const root = useRef<HTMLElement>(null);
  const [visible, setVisible] = useState(true);
  const [motion, setMotion] = useState<boolean | null>(null);
  const [rendered, setRendered] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setMotion(!preference.matches);
    sync();
    preference.addEventListener("change", sync);
    return () => preference.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (!root.current) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(root.current);
    return () => observer.disconnect();
  }, []);

  const showFallback = () => {
    setFailed(true);
    onFormationComplete();
  };

  return (
    <section ref={root} aria-label={name} className="particle-hero" data-rendered={rendered && !failed} data-failed={failed}>
      <h1 className="particle-hero__title">{name}</h1>
      {motion !== null && !failed && (
        <div className="particle-hero__canvas" aria-hidden="true">
          <SceneBoundary onFailure={showFallback}>
            <ParticleScene
              name={name}
              departure={departure}
              visible={visible}
              motion={motion}
              replay={replay}
              onFormationComplete={onFormationComplete}
              onReady={() => setRendered(true)}
              onFailure={showFallback}
            />
          </SceneBoundary>
        </div>
      )}
    </section>
  );
}
