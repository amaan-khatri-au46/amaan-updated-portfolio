type Point = { x: number; y: number };
export type GlassParticleOrigin = Readonly<Point>;

const crackDuration = 360;
const scatterDuration = 980;

const clamp = (value: number) => Math.max(0, Math.min(1, value));

export function playGlassShatter(
  impact: Point,
  onRelease: () => void,
  onFinish: () => void,
  surface?: HTMLElement,
) {
  const width = surface?.clientWidth ?? window.innerWidth;
  const height = surface?.clientHeight ?? window.innerHeight;
  if (!width || !height) return null;
  const compact = width < 700 || (navigator.hardwareConcurrency || 8) < 6;
  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) return null;

  const scale = Math.min(window.devicePixelRatio || 1, compact ? 1 : 1.5);
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  canvas.className = "glass-shatter";
  canvas.setAttribute("aria-hidden", "true");
  (surface ?? document.body).append(canvas);
  context.scale(scale, scale);

  const spokes = compact ? 11 : 19;
  const angles = Array.from({ length: spokes }, (_, index) =>
    (index + (Math.random() - 0.5) * 0.58) * Math.PI * 2 / spokes
  );
  const reach = Math.hypot(Math.max(impact.x, width - impact.x), Math.max(impact.y, height - impact.y));
  const rings = [0.045, 0.15, 0.34, 0.65, 1.25].map((ratio) =>
    angles.map((angle) => {
      const distance = ratio * reach * (0.83 + Math.random() * 0.34);
      const offset = angle + (Math.random() - 0.5) * 0.12;
      return { x: impact.x + Math.cos(offset) * distance, y: impact.y + Math.sin(offset) * distance };
    })
  );

  const cells = rings.flatMap((ring, band) => ring.flatMap((point, index) => {
    const next = (index + 1) % spokes;
    if (band === 0) return [{ band, index, points: [impact, point, ring[next]] }];
    const inner = rings[band - 1][index];
    const innerNext = rings[band - 1][next];
    if (band < 4 && (index + band) % 3 === 1) {
      return [
        { band, index, points: [inner, point, ring[next]] },
        { band, index, points: [inner, ring[next], innerNext] },
      ];
    }
    return [{ band, index, points: [inner, point, ring[next], innerNext] }];
  }));

  const fractures = new Path2D();
  const branches = new Path2D();
  for (let index = 0; index < spokes; index++) {
    fractures.moveTo(impact.x, impact.y);
    for (const ring of rings) fractures.lineTo(ring[index].x, ring[index].y);
    for (const band of [0, 1, 2]) {
      const point = rings[band][index];
      const angle = angles[index] + (index % 2 ? -.67 : .58);
      const length = reach * (.026 + band * .019);
      const x = point.x + Math.cos(angle) * length;
      const y = point.y + Math.sin(angle) * length;
      branches.moveTo(point.x, point.y);
      branches.lineTo(x, y);
      branches.lineTo(x + Math.cos(angle + .26) * length * .63, y + Math.sin(angle + .26) * length * .63);
    }
  }

  const shards = cells.map(({ band, index, points }) => {
    const x = points.reduce((sum, vertex) => sum + vertex.x, 0) / points.length;
    const y = points.reduce((sum, vertex) => sum + vertex.y, 0) / points.length;
    const shape = new Path2D();
    const edge = new Path2D();
    points.forEach((point, vertex) => {
      if (vertex === 0) shape.moveTo(point.x - x, point.y - y);
      else shape.lineTo(point.x - x, point.y - y);
    });
    shape.closePath();
    edge.moveTo(points[0].x - x, points[0].y - y);
    edge.lineTo(points[1].x - x, points[1].y - y);

    const warm = (index + band * 3) % 11 === 0;
    const glossWidth = Math.min(width, height) * (.085 + Math.random() * .14);
    const reflection = context.createLinearGradient(-glossWidth, -glossWidth, glossWidth, glossWidth);
    reflection.addColorStop(0, "#264d7820");
    reflection.addColorStop(.35, "#679cce35");
    reflection.addColorStop(.46, warm ? "#ffe0aca6" : "#c7edffc5");
    reflection.addColorStop(.51, warm ? "#d9945940" : "#80b7e477");
    reflection.addColorStop(1, "#1027472e");

    return {
      points, shape, edge, reflection, warm, x, y,
      dx: (x - impact.x) * (.27 + Math.random() * .58),
      dy: (y - impact.y) * (.24 + Math.random() * .46),
      spin: (Math.random() - .5) * 2.1,
      tilt: (Math.random() - .5) * 4.6,
      delay: band * 28 + Math.random() * 62,
    };
  });

  const flash = context.createRadialGradient(impact.x, impact.y, 0, impact.x, impact.y, Math.min(width, height) * .24);
  flash.addColorStop(0, "#f6fdff");
  flash.addColorStop(.09, "#d7eeffb8");
  flash.addColorStop(.34, "#7abaff51");
  flash.addColorStop(1, "#416ce300");

  const dust = Array.from({ length: compact ? 28 : 48 }, (_, index) => ({
    angle: Math.random() * Math.PI * 2,
    travel: Math.min(width, height) * (.12 + Math.random() * .33),
    size: .9 + Math.random() * 2.3,
    warm: index % 9 === 0,
  }));

  function shardMotion(shard: typeof shards[number], elapsed: number) {
    const progress = clamp((elapsed - crackDuration - shard.delay) / scatterDuration);
    const travel = 1 - (1 - progress) ** 2;
    return {
      progress,
      x: shard.x + shard.dx * travel,
      y: shard.y + shard.dy * travel + height * 0.42 * progress ** 2,
      rotation: shard.spin * travel,
      scaleX: Math.cos(shard.tilt * progress) * (1 + progress * 0.16),
      scaleY: 1 + progress * 0.24,
    };
  }

  const origins: GlassParticleOrigin[] = shards.flatMap((shard) => {
    const motion = shardMotion(shard, crackDuration + 495);
    const cos = Math.cos(motion.rotation);
    const sin = Math.sin(motion.rotation);
    return [shard, ...shard.points.map((point) => ({
      x: (point.x + shard.x) / 2,
      y: (point.y + shard.y) / 2,
    }))].flatMap((point) => {
      const localX = (point.x - shard.x) * motion.scaleX;
      const localY = (point.y - shard.y) * motion.scaleY;
      const x = (motion.x + localX * cos - localY * sin) / width;
      const y = (motion.y + localX * sin + localY * cos) / height;
      return x > 0 && x < 1 && y > 0 && y < 1 ? [{ x: x * 2 - 1, y: 1 - y * 2 }] : [];
    });
  });

  function drawCrackPattern(ctx: CanvasRenderingContext2D, elapsed: number) {
    const travel = clamp(elapsed / (crackDuration * .85));
    ctx.save();
    ctx.beginPath();
    ctx.arc(impact.x, impact.y, Math.max(1, reach * 1.35 * (1 - (1 - travel) ** 2.5)), 0, Math.PI * 2);
    ctx.clip();

    ctx.globalAlpha = .80 * (1 - elapsed / crackDuration) ** 2;
    ctx.fillStyle = flash;
    ctx.fillRect(0, 0, width, height);

    ctx.globalAlpha = .84;
    ctx.strokeStyle = "#a9d7f2";
    ctx.lineWidth = .82;
    for (const shard of shards) {
      ctx.save();
      ctx.translate(shard.x, shard.y);
      if (shard.warm || Math.abs(shard.y - impact.y) < height * .12) {
        ctx.globalAlpha = .18;
        ctx.fillStyle = shard.reflection;
        ctx.fill(shard.shape);
        ctx.globalAlpha = .84;
      }
      ctx.stroke(shard.shape);
      ctx.restore();
    }

    ctx.strokeStyle = "#82baff44";
    ctx.lineWidth = 3;
    ctx.stroke(fractures);
    ctx.strokeStyle = "#e0f4ff";
    ctx.lineWidth = 1.35;
    ctx.stroke(fractures);
    ctx.strokeStyle = "#b3dbf7ac";
    ctx.lineWidth = .66;
    ctx.stroke(branches);
    ctx.restore();
  }

  function drawDust(ctx: CanvasRenderingContext2D, scattering: number) {
    const progress = clamp(scattering / 580);
    if (progress === 1) return;
    const drift = 1 - (1 - progress) ** 2;
    ctx.save();
    ctx.globalAlpha = Math.min(1, progress * 7) * (1 - progress);
    for (const fleck of dust) {
      const x = impact.x + Math.cos(fleck.angle) * fleck.travel * drift;
      const y = impact.y + Math.sin(fleck.angle) * fleck.travel * drift + height * .16 * progress ** 2;
      ctx.fillStyle = fleck.warm ? "#ffd6a0" : "#d4eeff";
      ctx.fillRect(x, y, fleck.size, fleck.size * .66);
    }
    ctx.restore();
  }

  let frame = 0;
  let released = false;
  let elapsed = 0;
  let previousFrame: number | undefined;
  const dispose = () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("resize", onResize);
    canvas.remove();
  };
  function release() {
    if (released) return;
    released = true;
    onRelease();
  }
  function finish() {
    dispose();
    release();
    onFinish();
  }

  function draw(now: number) {
    if (previousFrame !== undefined) elapsed += Math.min(75, now - previousFrame);
    previousFrame = now;
    if (elapsed >= crackDuration + scatterDuration + 160) return finish();
    context!.clearRect(0, 0, width, height);
    if (elapsed < crackDuration) {
      drawCrackPattern(context!, elapsed);
    } else {
      release();
      for (const shard of shards) {
        const { progress, x, y, rotation, scaleX, scaleY } = shardMotion(shard, elapsed);
        if (progress === 1) continue;
        context!.save();
        context!.globalAlpha = (1 - progress) ** .85;
        context!.translate(x, y);
        context!.rotate(rotation);
        context!.scale(scaleX, scaleY);
        context!.fillStyle = shard.reflection;
        context!.fill(shard.shape);
        context!.lineWidth = .85;
        context!.strokeStyle = "#b8ddf5b0";
        context!.stroke(shard.shape);
        context!.lineWidth = 1.45;
        context!.strokeStyle = shard.warm ? "#ffe0ad" : "#e9f9ff";
        context!.stroke(shard.edge);
        context!.restore();
      }
      drawDust(context!, elapsed - crackDuration);
    }
    frame = requestAnimationFrame(draw);
  }

  function onResize() {
    if (!surface || surface.clientWidth !== width || surface.clientHeight !== height) finish();
  }

  window.addEventListener("resize", onResize);
  frame = requestAnimationFrame(draw);
  return { dispose, origins };
}
