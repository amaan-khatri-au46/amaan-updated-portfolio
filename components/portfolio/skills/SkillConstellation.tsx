"use client";

import { useEffect, useRef, useState } from "react";
import { skillConnections, skillGroups } from "./skills-data";

export function SkillConstellation() {
  const [selected, setSelected] = useState(0);
  const [hovered, setHovered] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const active = useRef(0);
  const redraw = useRef<(() => void) | null>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const group = skillGroups[selected];

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setPlaying(!preference.matches);
    sync();
    preference.addEventListener("change", sync);
    return () => preference.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const element = canvas.current;
    if (!element || !playing || hovered !== null) return;

    let inView = false;
    let timer: ReturnType<typeof setInterval> | undefined;
    const sync = () => {
      clearInterval(timer);
      if (!inView || document.hidden) return;
      timer = setInterval(() => {
        setSelected((current) => (current + 1) % skillGroups.length);
      }, 1000);
    };
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= 0.45;
      sync();
    }, { threshold: 0.45 });
    observer.observe(element);
    document.addEventListener("visibilitychange", sync);
    return () => {
      clearInterval(timer);
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
    };
  }, [playing, hovered]);

  useEffect(() => {
    active.current = hovered ?? selected;
    redraw.current?.();
  }, [hovered, selected]);

  useEffect(() => {
    const element = canvas.current;
    const context = element?.getContext("2d");
    if (!element || !context) return;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0, height = 0, frame = 0, last = 0;
    let visible = false;
    let drawn = -1;

    function render(now: number) {
      frame = 0;
      if (!context || !visible) return;
      const time = motion.matches ? 0 : now / 1000;
      if (motion.matches && drawn === active.current) return;
      if (!motion.matches && now - last < 24 && drawn === active.current) {
        schedule();
        return;
      }
      last = now;
      drawn = active.current;
      context.clearRect(0, 0, width, height);
      skillConnections.forEach(([from, to], index) => {
        const start = skillGroups[from];
        const end = skillGroups[to];
        const highlighted = from === drawn || to === drawn;
        const x = start.x * width / 100, y = start.y * height / 100;
        const endX = end.x * width / 100, endY = end.y * height / 100;
        context.beginPath();
        context.moveTo(x, y);
        context.lineTo(endX, endY);
        context.lineWidth = highlighted ? 1.55 : 1;
        context.strokeStyle = highlighted ? "#a9dfffcb" : "#4e789b83";
        context.stroke();

        for (let i = 0; i < 8; i++) {
          const progress = (i / 8 + index * 0.13 + time * (highlighted ? 0.18 : 0.045)) % 1;
          const dotX = x + (endX - x) * progress;
          const dotY = y + (endY - y) * progress;
          context.fillStyle = highlighted ? (i % 3 === 0 ? "#ffdaaf" : "#d4f0ff") : "#77add281";
          const size = highlighted ? 2.5 : 1.3;
          context.fillRect(dotX, dotY, size, size);
        }
      });

      if (!motion.matches) schedule();
    }

    function schedule() {
      if (!frame) frame = requestAnimationFrame(render);
    }

    const resize = new ResizeObserver(() => {
      width = element.clientWidth;
      height = element.clientHeight;
      const dpr = Math.min(devicePixelRatio, 1.5);
      element.width = Math.round(width * dpr);
      element.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawn = -1;
      schedule();
    });
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) schedule();
    });
    const refresh = () => { drawn = -1; schedule(); };
    resize.observe(element);
    intersection.observe(element);
    motion.addEventListener("change", refresh);
    redraw.current = refresh;
    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      intersection.disconnect();
      motion.removeEventListener("change", refresh);
      redraw.current = null;
    };
  }, []);

  return (
    <section id="skills" className="skills" aria-labelledby="skills-title">
      <div className="portfolio__inner skills__inner">
        <header className="skills__header" data-reveal-group>
          <h2 id="skills-title" data-reveal>Technical skills</h2>
          <div className="skills__playback" data-reveal>
            <p>Explore each category automatically or select a node.</p>
            <button type="button" onClick={() => setPlaying((value) => !value)}>
              {playing ? "Pause rotation" : "Play rotation"}
            </button>
          </div>
        </header>
        <div className="skills__layout">
          <div className="skills-map" role="group" aria-label="Skill categories">
            <canvas ref={canvas} aria-hidden="true" />
            {skillGroups.map((item, index) => (
              <button
                key={item.name}
                type="button"
                className="skills-map__node"
                style={{ left: `${item.x}%`, top: `${item.y}%` }}
                aria-label={item.name}
                aria-controls="skill-details"
                aria-pressed={selected === index}
                onPointerEnter={(event) => { if (event.pointerType === "mouse") setHovered(index); }}
                onPointerLeave={() => setHovered(null)}
                onFocus={() => setPlaying(false)}
                onClick={() => { setSelected(index); setPlaying(false); }}
              >
                <span className="skills-map__star" aria-hidden="true" />
                <span className="skills-map__label">{item.label}</span>
              </button>
            ))}
          </div>
          <div id="skill-details" className="skills-detail" aria-live={playing ? "off" : "polite"} aria-atomic="true">
            <div className="skills-detail__content" key={group.name}>
              <h3>{group.name}</h3>
              <p>{group.description}</p>
              <ul>{group.tools.map((tool) => <li key={tool}>{tool}</li>)}</ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
