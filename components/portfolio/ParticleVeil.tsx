"use client";

import { useEffect, useRef } from "react";

export function ParticleVeil({ className }: { className: string }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const element = canvas.current;
    const context = element?.getContext("2d");
    if (!element || !context) return;

    function draw() {
      if (!element || !context) return;
      const { clientWidth: width, clientHeight: height } = element;
      if (!width || !height) return;
      const dpr = Math.min(window.devicePixelRatio, 1.5);
      element.width = Math.round(width * dpr);
      element.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);

      let seed = 8413;
      function random() {
        seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
        return seed / 4294967296;
      }

      const colors = ["103, 193, 255", "193, 229, 255", "241, 164, 94"];
      const count = Math.min(7200, Math.round(width * height / 65));
      for (let i = 0; i < count; i++) {
        const angle = random() * Math.PI * 2;
        const scatter = (random() + random() + random() - 1.5) * (0.035 + random() * 0.16);
        const radius = 0.34 + scatter + Math.sin(angle * 3 - 0.4) * 0.038;
        const distance = Math.abs(scatter);
        const x = width * (0.51 + Math.cos(angle) * radius + 0.016 * Math.sin(angle * 4));
        const y = height * (0.48 + Math.sin(angle) * radius * 0.68 + Math.cos(angle) * 0.15);
        const sparkle = random();
        const alpha = (0.07 + sparkle ** 3 * 0.49) * Math.max(0.12, 1 - distance * 7);
        const color = colors[Math.cos(angle + 1.4) > 0.43 && random() > 0.63 ? 2 : sparkle > 0.79 ? 1 : 0];
        const size = sparkle > 0.992 ? 2.1 : 0.42 + sparkle * 0.78;
        context.fillStyle = `rgba(${color}, ${alpha})`;
        context.fillRect(x, y, size, size);
        if (sparkle > 0.992) {
          context.fillStyle = `rgba(${color}, ${alpha * 0.14})`;
          context.fillRect(x - 2, y + 0.55, size + 4, 0.8);
        }
      }
    }

    const observer = new ResizeObserver(draw);
    observer.observe(element);
    draw();
    return () => observer.disconnect();
  }, []);

  return <canvas ref={canvas} className={className} aria-hidden="true" />;
}
