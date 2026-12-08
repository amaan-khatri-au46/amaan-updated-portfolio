type Point = { x: number; y: number };

const palette = ["#76bce9", "#a1d9fa", "#d0ebff", "#f1f9ff", "#efb870"] as const;

export type LetterFragment = Point & { color: string; size: number; glint: boolean };

export function sampleParticleLettering(canvas: HTMLCanvasElement, name: HTMLElement): LetterFragment[] {
  const mask = document.createElement("canvas");
  mask.width = canvas.clientWidth;
  mask.height = canvas.clientHeight;
  const context = mask.getContext("2d", { willReadFrequently: true });
  if (!context || !mask.width || !mask.height) return [];

  const style = getComputedStyle(name);
  const surface = canvas.getBoundingClientRect();
  const bounds = name.firstElementChild?.getBoundingClientRect() ?? name.getBoundingClientRect();
  context.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
  if ("letterSpacing" in context) context.letterSpacing = style.letterSpacing;
  context.textBaseline = "middle";
  context.fillText(name.textContent ?? "", bounds.left - surface.left,
    bounds.top - surface.top + bounds.height / 2, bounds.width);

  const pixels = context.getImageData(0, 0, mask.width, mask.height).data;
  const fragments: LetterFragment[] = [];
  const spacing = mask.width > 530 ? 3 : 2;
  for (let y = Math.max(0, Math.floor(bounds.top - surface.top - 8)); y < Math.min(mask.height, bounds.bottom - surface.top + 10); y += spacing) {
    for (let x = Math.max(0, Math.floor(bounds.left - surface.left - 3)); x < Math.min(mask.width, bounds.right - surface.left + 3); x += spacing) {
      if (pixels[(y * mask.width + x) * 4 + 3] <= 135) continue;
      const tone = Math.random();
      const glint = Math.random() < .032;
      fragments.push({
        x: x + (Math.random() - .5) * 2.2,
        y: y + (Math.random() - .5) * 2.2,
        color: palette[tone < .26 ? 0 : tone < .53 ? 1 : tone < .72 ? 2 : tone < .82 ? 3 : 4],
        size: glint ? 2.16 : .88 + Math.random() * .64,
        glint,
      });
    }
  }
  return fragments;
}

export function drawLetterFragment(
  context: CanvasRenderingContext2D,
  particle: LetterFragment,
  x = particle.x,
  y = particle.y,
  size = particle.size,
) {
  if (particle.glint) {
    context.fillStyle = "#d7efff30";
    context.fillRect(x - size, y - size, size * 2, size * 2);
  }
  context.fillStyle = particle.color;
  context.fillRect(x - size / 2, y - size / 2, size, size);
}

export function makeParticleField(width: number, height: number) {
  const field = document.createElement("canvas");
  field.width = width;
  field.height = height;
  const context = field.getContext("2d");
  if (!context) return field;

  const count = Math.min(210, Math.round(width * height / 1250));
  for (let index = 0; index < count; index++) {
    const x = Math.random() * width;
    const y = Math.random() * height;
    const glint = index % 17 === 0;
    const size = glint ? 1.8 : .5 + Math.random() * .62;
    context.globalAlpha = glint ? .74 : .13 + Math.random() * .4;
    drawLetterFragment(context, { x, y, size, glint, color: palette[index % palette.length] });
  }
  return field;
}

export function paintHeroParticleScene(screen: HTMLElement) {
  const surface = screen.querySelector<HTMLElement>(".m-title-stage");
  const canvas = surface?.querySelector<HTMLCanvasElement>(".m-hero-particles");
  const heading = surface?.querySelector("h1");
  if (!surface || !heading || !canvas) return;

  const paint = () => {
    const { clientWidth: width, clientHeight: height } = surface;
    if (!width || !height) return;
    const context = canvas.getContext("2d");
    if (!context) return;

    const scale = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    context.scale(scale, scale);
    const fragments = sampleParticleLettering(canvas, heading);
    if (!fragments.length) {
      delete surface.dataset.particlePainted;
      return;
    }
    context.drawImage(makeParticleField(width, height), 0, 0);
    fragments.forEach((fragment) => drawLetterFragment(context, fragment));
    surface.dataset.particlePainted = "true";
  };

  paint();
  if (typeof ResizeObserver === "undefined") return;
  const observer = new ResizeObserver(paint);
  observer.observe(surface);
  return () => observer.disconnect();
}
