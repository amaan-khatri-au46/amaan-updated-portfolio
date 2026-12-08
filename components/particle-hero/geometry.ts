import { BufferAttribute, BufferGeometry } from "three";
import type { GlassParticleOrigin } from "../portfolio/glass-shatter";

export const TEXT_WIDTH = 11;

export function makeParticleGeometry(text: string, count: number, origins?: readonly GlassParticleOrigin[]) {
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("Text mask could not be created");

  const font = "700 210px Arial, sans-serif";
  context.font = font;
  const bounds = context.measureText(text);
  const left = bounds.actualBoundingBoxLeft;
  const ascent = bounds.actualBoundingBoxAscent;
  const width = Math.ceil(left + bounds.actualBoundingBoxRight);
  const height = Math.ceil(ascent + bounds.actualBoundingBoxDescent);
  canvas.width = width + 4;
  canvas.height = height + 4;
  context.font = font;
  context.fillText(text, left + 2, ascent + 2);
  const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
  const pixels: number[] = [];
  const edges: number[] = [];
  const stride = canvas.width;
  const alpha = (index: number) => data[index * 4 + 3];
  for (let y = 2; y < canvas.height - 2; y++) {
    for (let x = 2; x < stride - 2; x++) {
      const index = y * stride + x;
      if (alpha(index) < 112) continue;
      pixels.push(index);
      if ([index - 2, index + 2, index - 2 * stride, index + 2 * stride].some((neighbor) => alpha(neighbor) < 112)) {
        edges.push(index);
      }
    }
  }

  const targets = new Float32Array(count * 3);
  const glassOrigin = new Float32Array(count * 3);
  const scatter = new Float32Array(count * 3);
  const traits = new Float32Array(count * 4);
  const unit = TEXT_WIDTH / width;
  let state = 214971;
  const random = () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 4294967296;
  };

  for (let i = 0; i < count; i++) {
    const seed = random();
    const edge = random() < 0.20;
    const pool = edge && edges.length ? edges : pixels;
    const cell = pool[Math.floor(random() * pool.length)];
    const kind = i % 20 === 0 ? 2 : i % 17 === 0 ? 1 : 0;
    const angle = random() * Math.PI * 2;
    const radius = Math.sqrt(random());
    const j = i * 3;
    const k = i * 4;
    scatter[j] = Math.cos(angle) * radius * 12;
    scatter[j + 1] = Math.sin(angle) * radius * 5.8;
    scatter[j + 2] = -4.8 + random() * 7;
    targets[j] = ((cell % stride) + random() - stride / 2) * unit;
    targets[j + 1] = (canvas.height / 2 - Math.floor(cell / stride) - random()) * unit;
    targets[j + 2] = (random() - 0.5) * 0.30;
    traits.set([seed, random(), kind, Number(edge)], k);
    if (origins?.length) {
      const origin = origins[Math.floor(seed * origins.length)];
      glassOrigin[j] = origin.x + scatter[j] * .014;
      glassOrigin[j + 1] = origin.y + scatter[j + 1] * .026;
      glassOrigin[j + 2] = scatter[j + 2] * .14;
    }
  }

  return new BufferGeometry()
    .setAttribute("position", new BufferAttribute(targets, 3))
    .setAttribute("aGlassOrigin", new BufferAttribute(glassOrigin, 3))
    .setAttribute("aScatter", new BufferAttribute(scatter, 3))
    .setAttribute("aTraits", new BufferAttribute(traits, 4));
}
