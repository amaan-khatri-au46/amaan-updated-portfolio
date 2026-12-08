import { drawLetterFragment, makeParticleField, sampleParticleLettering } from "./particle-lettering";

type Point = { x: number; y: number };

const fractureTime = 720;
const scatterTime = 1220;
const splitTime = 265;
const formTime = 1620;

export function breakOpeningGlass(
  canvas: HTMLCanvasElement,
  title: HTMLElement,
  release: () => void,
  formed: (hasFragments: boolean) => void,
) {
  const { clientWidth: width, clientHeight: height } = canvas;
  const ctx = canvas.getContext("2d");
  if (!ctx || !width || !height) {
    release();
    formed(false);
    return;
  }

  const scale = Math.min(window.devicePixelRatio || 1, 1.5);
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  ctx.scale(scale, scale);

  const impact = { x: width * .48, y: height * .43 };
  const reach = Math.hypot(width * .55, height * .6);
  const spokes = 11;
  const angles = Array.from({ length: spokes }, (_, index) =>
    (index + (Math.random() - .5) * .53) * Math.PI * 2 / spokes,
  );
  const rings = [.075, .22, .49, .85, 1.72].map((ratio) => angles.map((angle) => {
    const radius = reach * ratio * (.83 + Math.random() * .34);
    const direction = angle + (Math.random() - .5) * .13;
    return { x: impact.x + Math.cos(direction) * radius, y: impact.y + Math.sin(direction) * radius };
  }));

  const cells = rings.flatMap((ring, band) => ring.flatMap((point, index) => {
    const next = (index + 1) % spokes;
    if (band === 0) return [{ band, index, points: [impact, point, ring[next]] }];
    const inner = rings[band - 1][index];
    const innerNext = rings[band - 1][next];
    if (band < 4 && (index + band) % 3 === 0) {
      return [
        { band, index, points: [inner, point, ring[next]] },
        { band, index, points: [inner, ring[next], innerNext] },
      ];
    }
    return [{ band, index, points: [inner, point, ring[next], innerNext] }];
  }));

  const shards = cells.map(({ band, index, points }) => {
    const x = points.reduce((sum, vertex) => sum + vertex.x, 0) / points.length;
    const y = points.reduce((sum, vertex) => sum + vertex.y, 0) / points.length;
    const shape = new Path2D();
    points.forEach(({ x: px, y: py }, vertex) => {
      if (vertex === 0) shape.moveTo(px - x, py - y);
      else shape.lineTo(px - x, py - y);
    });
    shape.closePath();

    const edge = new Path2D();
    edge.moveTo(points[0].x - x, points[0].y - y);
    edge.lineTo(points[1].x - x, points[1].y - y);

    const warm = (index + band * 3) % 9 === 0;
    const reflection = ctx.createLinearGradient(-86, -90, 92, 104);
    reflection.addColorStop(0, "#3559801a");
    reflection.addColorStop(.37, "#6fafd453");
    reflection.addColorStop(.48, warm ? "#ffe0a9be" : "#c9ecffb3");
    reflection.addColorStop(.52, warm ? "#d69e605e" : "#6cafe16b");
    reflection.addColorStop(1, "#182e5424");

    return {
      shape, edge, x, y, reflection, warm,
      delay: band * 32 + index * 4,
      spin: (Math.random() - .5) * 2.4,
      tilt: (Math.random() - .5) * 3.4,
    };
  });

  const mainCracks = new Path2D();
  const branches = new Path2D();
  const coreCracks = new Path2D();
  for (let index = 0; index < spokes; index++) {
    mainCracks.moveTo(impact.x, impact.y);
    for (const ring of rings) mainCracks.lineTo(ring[index].x, ring[index].y);

    const point = rings[1 + index % 2][index];
    const angle = angles[index] + (index % 2 ? -.52 : .52);
    branches.moveTo(point.x, point.y);
    const fork = { x: point.x + Math.cos(angle) * reach * .08, y: point.y + Math.sin(angle) * reach * .08 };
    branches.lineTo(fork.x, fork.y);
    branches.lineTo(point.x + Math.cos(angle + .18) * reach * .19, point.y + Math.sin(angle + .18) * reach * .19);
    branches.moveTo(fork.x, fork.y);
    branches.lineTo(fork.x + Math.cos(angle - .54) * reach * .06, fork.y + Math.sin(angle - .54) * reach * .06);

    const inner = rings[0][index];
    coreCracks.moveTo(impact.x, impact.y);
    coreCracks.lineTo(inner.x * .45 + impact.x * .55 + 3, inner.y * .45 + impact.y * .55 - 2);
    coreCracks.lineTo(inner.x * .81 + impact.x * .19, inner.y * .81 + impact.y * .19);
  }

  const impactLight = ctx.createRadialGradient(impact.x, impact.y, 1, impact.x, impact.y, width * .26);
  impactLight.addColorStop(0, "#f3fbffff");
  impactLight.addColorStop(.09, "#dbf5ffde");
  impactLight.addColorStop(.38, "#79bdff53");
  impactLight.addColorStop(1, "#438bd900");

  const chips = Array.from({ length: 31 }, (_, index) => {
    const angle = (index + Math.random() * .8) * Math.PI * 2 / 31;
    const distance = width * (.13 + Math.random() * .53);
    const size = 1.3 + Math.random() * 3.1;
    const shape = new Path2D();
    shape.moveTo(0, -size);
    shape.lineTo(size * .55, size * .35);
    shape.lineTo(-size * .42, size * .69);
    shape.closePath();
    return { shape, angle, distance, warm: index % 8 === 0, delay: index % 7 * 12 };
  });

  function shardPosition(shard: typeof shards[number], elapsed: number) {
    const progress = Math.min(1, Math.max(0, (elapsed - shard.delay) / (scatterTime - 175)));
    const drift = 1 - (1 - progress) ** 2;
    return {
      x: shard.x + (shard.x - impact.x) * .64 * drift,
      y: shard.y + (shard.y - impact.y) * .48 * drift + height * .52 * progress ** 2,
      progress, drift,
    };
  }

  const origins = shards.map((shard) => shardPosition(shard, splitTime))
    .filter(({ x, y }) => x > 10 && x < width - 10 && y > 10 && y < height - 10);
  const field = makeParticleField(width, height);
  const fragments = sampleParticleLettering(canvas, title).map((target, index) => {
    const origin = origins[(index * 13 + Math.floor(index / 3)) % origins.length] ?? impact;
    return {
      target,
      x: origin.x + (Math.random() - .5) * 30,
      y: origin.y + (Math.random() - .5) * 30,
      delay: Math.random() * 260,
      curve: (Math.random() - .5) * 62,
    };
  });

  function drawFragments(context: CanvasRenderingContext2D, scattering: number) {
    const elapsed = scattering - splitTime;
    if (elapsed < 0) return;
    context.globalAlpha = Math.min(1, elapsed / 170);
    for (const fragment of fragments) {
      const progress = Math.max(0, Math.min(1, (elapsed - fragment.delay) / 860));
      const eased = progress * progress * (3 - 2 * progress);
      const x = fragment.x + (fragment.target.x - fragment.x) * eased;
      const y = fragment.y + (fragment.target.y - fragment.y) * eased + Math.sin(progress * Math.PI) * fragment.curve;
      drawLetterFragment(context, fragment.target, x, y, fragment.target.size + 1.35 * (1 - progress));
    }
    context.globalAlpha = 1;
  }

  function drawCracks(context: CanvasRenderingContext2D, elapsed: number) {
    const travel = Math.min(1, elapsed / 390);
    const radius = Math.max(1, reach * (1 - (1 - travel) ** 2.7) * 1.75);
    context.save();
    context.beginPath();
    context.arc(impact.x, impact.y, radius, 0, Math.PI * 2);
    context.clip();

    const flash = Math.max(0, 1 - elapsed / 310);
    context.globalAlpha = flash * flash * .68;
    context.fillStyle = impactLight;
    context.fillRect(0, 0, width, height);

    context.globalAlpha = .88;
    context.lineWidth = .77;
    context.strokeStyle = "#addef6";
    for (const shard of shards) {
      context.save();
      context.translate(shard.x, shard.y);
      if (shard.warm || Math.abs(shard.y - impact.y) < width * .16) {
        context.globalAlpha = .17;
        context.fillStyle = shard.reflection;
        context.fill(shard.shape);
        context.globalAlpha = .88;
      }
      context.stroke(shard.shape);
      context.restore();
    }

    context.strokeStyle = "#60a4e24a";
    context.lineWidth = 3.1;
    context.stroke(mainCracks);
    context.strokeStyle = "#e8f8ff";
    context.lineWidth = 1.32;
    context.stroke(mainCracks);

    context.strokeStyle = "#b9dbf7ad";
    context.lineWidth = .65;
    context.stroke(branches);
    context.strokeStyle = "#f0fbff";
    context.lineWidth = .86;
    context.stroke(coreCracks);
    context.restore();
  }

  function drawChips(context: CanvasRenderingContext2D, scattering: number) {
    for (const chip of chips) {
      const progress = Math.max(0, Math.min(1, (scattering - chip.delay) / 640));
      if (progress === 1) continue;
      const travel = 1 - (1 - progress) ** 2;
      context.save();
      context.translate(impact.x + Math.cos(chip.angle) * chip.distance * travel,
        impact.y + Math.sin(chip.angle) * chip.distance * travel + height * .13 * progress ** 2);
      context.rotate(chip.angle + progress * 4);
      context.globalAlpha = (1 - progress) * Math.min(1, progress * 9);
      context.fillStyle = chip.warm ? "#ffddb1" : "#e0f4ff";
      context.fill(chip.shape);
      context.restore();
    }
  }

  let frame = 0;
  let releasedAt: number | undefined;
  const start = performance.now();

  function draw(now: number) {
    const elapsed = now - start;
    ctx!.clearRect(0, 0, width, height);
    if (elapsed < fractureTime) {
      drawCracks(ctx!, elapsed);
    } else {
      if (releasedAt === undefined) {
        releasedAt = now;
        release();
      }
      const scattering = now - releasedAt;
      ctx!.globalAlpha = Math.min(1, scattering / 750);
      ctx!.drawImage(field, 0, 0);
      ctx!.globalAlpha = 1;
      if (scattering >= formTime) {
        drawFragments(ctx!, formTime);
        formed(fragments.length > 0);
        return;
      }
      for (const shard of shards) {
        const { x, y, progress, drift } = shardPosition(shard, scattering);
        if (progress === 1) continue;
        ctx!.save();
        ctx!.translate(x, y);
        ctx!.rotate(shard.spin * drift);
        ctx!.scale(.27 + .73 * Math.abs(Math.cos(shard.tilt * drift)), 1 + progress * .10);
        ctx!.globalAlpha = (1 - progress) ** .65;
        ctx!.fillStyle = shard.reflection;
        ctx!.fill(shard.shape);
        ctx!.strokeStyle = "#b4d9f2b8";
        ctx!.lineWidth = .9;
        ctx!.stroke(shard.shape);
        ctx!.strokeStyle = shard.warm ? "#ffe0ad" : "#effaff";
        ctx!.lineWidth = 1.65;
        ctx!.stroke(shard.edge);
        ctx!.restore();
      }
      drawChips(ctx!, scattering);
      drawFragments(ctx!, scattering);
    }
    frame = requestAnimationFrame(draw);
  }

  frame = requestAnimationFrame(draw);
  return () => {
    cancelAnimationFrame(frame);
    ctx.clearRect(0, 0, width, height);
  };
}
