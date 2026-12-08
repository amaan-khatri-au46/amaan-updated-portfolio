import { drawLetterFragment } from "./particle-lettering";

const colors = ["#76bce9", "#a1d9fa", "#d0ebff", "#f1f9ff", "#efb870"] as const;
const frameInterval = 1000 / 30;

export function startHeroParticleFlow(surface: HTMLElement, canvas: HTMLCanvasElement, screen: HTMLElement) {
  const context = canvas.getContext("2d");
  if (!context) return;

  const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const particles = Array.from({ length: 52 }, (_, index) => ({
    phase: Math.random(),
    depth: Math.random(),
    speed: .033 + Math.random() * .049,
    sway: Math.random() * Math.PI * 2,
    upper: index % 2 === 0,
    color: colors[index % colors.length],
    glint: index % 9 === 0,
    size: .65 + Math.random() * 1.25,
  }));

  let width = 0;
  let height = 0;
  let visible = !("IntersectionObserver" in window);
  let frame = 0;
  let previous = 0;
  let time = 0;

  function render() {
    context!.clearRect(0, 0, width, height);
    for (const particle of particles) {
      const progress = (particle.phase + time * particle.speed) % 1;
      const direction = particle.upper ? progress : 1 - progress;
      const x = -12 + direction * (width + 24);
      const wave = Math.sin(direction * Math.PI * 1.65 + particle.sway) * 8;
      const y = height * (particle.upper ? .12 + particle.depth * .21 : .73 + particle.depth * .21) + wave;
      context!.globalAlpha = Math.sin(progress * Math.PI) * (.23 + particle.depth * .55);
      if (particle.glint) {
        const trail = 4 + particle.depth * 7;
        context!.fillStyle = "#87bce831";
        context!.fillRect(particle.upper ? x - trail : x, y - .45, trail, .9);
      }
      drawLetterFragment(context!, { ...particle, x, y });
    }
    context!.globalAlpha = 1;
  }

  function tick(now: number) {
    if (!previous || now - previous >= frameInterval) {
      if (previous) time += Math.min(now - previous, 64) / 1000;
      previous = now;
      render();
    }
    frame = requestAnimationFrame(tick);
  }

  function sync() {
    cancelAnimationFrame(frame);
    frame = 0;
    previous = 0;
    if (motion.matches) context!.clearRect(0, 0, width, height);
    else if (visible && !document.hidden && width && height) frame = requestAnimationFrame(tick);
  }

  function resize() {
    width = surface.clientWidth;
    height = surface.clientHeight;
    const scale = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    context!.scale(scale, scale);
    sync();
  }

  const visibility = "IntersectionObserver" in window ? new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }, { root: screen }) : undefined;
  const size = "ResizeObserver" in window ? new ResizeObserver(resize) : undefined;
  visibility?.observe(surface);
  size?.observe(surface);
  document.addEventListener("visibilitychange", sync);
  motion.addEventListener("change", sync);
  resize();

  return () => {
    cancelAnimationFrame(frame);
    visibility?.disconnect();
    size?.disconnect();
    document.removeEventListener("visibilitychange", sync);
    motion.removeEventListener("change", sync);
  };
}
