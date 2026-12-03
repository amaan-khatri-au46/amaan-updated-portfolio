"use client";

import { useEffect, useRef } from "react";
import { skillGroups } from "./skills/skills-data";

const TAU = 2 * Math.PI;
const projectFields = [
  { x: 0.66, y: 0.41, width: 0.41, tilt: -0.11 },
  { x: 0.49, y: 0.35, width: 0.43, tilt: 0.13 },
  { x: 0.72, y: 0.54, width: 0.39, tilt: -0.15 },
  { x: 0.56, y: 0.46, width: 0.48, tilt: 0.07 },
  { x: 0.37, y: 0.40, width: 0.42, tilt: -0.09 },
];

const colors = ["95,183,255", "145,210,255", "213,239,255", "255,172,99"];
const clamp = (value: number) => Math.min(1, Math.max(0, value));
function smooth(from: number, to: number, value: number) {
  const t = clamp((value - from) / (to - from));
  return t * t * (3 - 2 * t);
}

export function ParticlePassage() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const element = canvas.current;
    const passage = element?.closest(".particle-passage");
    const about = passage?.querySelector(".about");
    const arrival = passage?.querySelector(".work-arrival");
    const work = passage?.querySelector<HTMLElement>(".work-stage");
    const skills = passage?.querySelector(".skills-map");
    const skillsSection = passage?.querySelector(".skills");
    const experience = passage?.querySelector(".experience");
    const contact = passage?.querySelector(".contact");
    const contactIntro = contact?.querySelector(".contact__intro");
    const milestones = Array.from(experience?.querySelectorAll("[data-experience-project]") ?? []);
    const slides = Array.from(work?.querySelectorAll(".work-slide") ?? []);
    const context = element?.getContext("2d");
    if (!element || !passage || !about || !arrival || !work || !skills || !skillsSection || !context) return;

    let seed = 29718;
    const random = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const particles = Array.from({ length: 6900 }, () => {
      const tone = random();
      return {
        x: random() + random() + random() - 1.5,
        y: random() + random() + random() - 1.5,
        angle: random() * TAU,
        radius: (random() + random() - 1) * 0.15,
        phase: random() * TAU,
        energy: random(),
        color: colors[tone < 0.37 ? 0 : tone < 0.64 ? 1 : tone < 0.85 ? 2 : 3],
      };
    });

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let aboutHeight = 0;
    let arrivalHeight = 0;
    let frame = 0;
    let visible = false;
    let formation: number | undefined;
    let previousTime = 0;
    let fieldPosition: number | undefined;

    const draw = (time: number) => {
      if (!width || !height || !arrivalHeight) return;
      const sectionTop = passage.getBoundingClientRect().top;
      const scroll = -sectionTop;
      const offset = element.getBoundingClientRect().top - sectionTop;
      const compact = width < 680;
      const baseCount = compact ? 2350 : 4400;
      const count = compact ? 3750 : particles.length;
      const clock = motion.matches ? 0 : time * 0.001;
      // Give the cloud room to gather and let it settle after a quick scroll.
      const target = smooth(aboutHeight - height * 0.98, aboutHeight, scroll);
      const elapsed = Math.min(0.05, (time - previousTime) / 1000);
      previousTime = time;
      if (formation === undefined || motion.matches || Math.abs(target - formation) < 0.001) {
        formation = target;
      } else {
        formation += (target - formation) * (1 - Math.exp(-elapsed / 0.36));
      }
      const center = height * 0.30 + Math.max(0, scroll) * 0.90;
      const haloCenter = aboutHeight + arrivalHeight * 0.53;
      const haloRadius = Math.min(width * (compact ? 0.48 : 0.37), 540);
      const entrance = smooth(-height * 0.86, height * 0.09, scroll);
      const workTop = aboutHeight + arrivalHeight;
      const intoProject = smooth(workTop - height * 0.58, workTop + height * 0.08, scroll);
      const skillBlend = 1 - smooth(height * 0.12, height * 0.86, skillsSection.getBoundingClientRect().top);
      const map = skillBlend > 0 ? skills.getBoundingClientRect() : null;
      const experienceBlend = experience
        ? 1 - smooth(height * 0.13, height * 0.8, experience.getBoundingClientRect().top)
        : 0;
      const contactTop = contact?.getBoundingClientRect().top ?? height;
      const closingBlend = 1 - smooth(height * 0.12, height * 0.84, contactTop);
      const closingBounds = closingBlend > 0 ? contactIntro?.getBoundingClientRect() : undefined;
      const closingCenter = closingBounds ? closingBounds.top + closingBounds.height * 0.42 : 0;
      let milestonePosition = 0;
      let milestoneY = height * 0.50;
      if (experienceBlend > 0 && milestones.length) {
        const focus = height * 0.51;
        const points = milestones.map((item) => {
          const rect = item.getBoundingClientRect();
          return rect.top + rect.height * 0.43;
        });
        for (let i = 0; i < points.length - 1; i++) {
          milestonePosition += clamp((focus - points[i]) / Math.max(1, points[i + 1] - points[i]));
        }
        const index = Math.min(points.length - 2, Math.floor(milestonePosition));
        milestoneY = points.length === 1 ? points[0]
          : points[index] + (points[index + 1] - points[index]) * (milestonePosition - index);
        milestoneY = Math.max(height * 0.20, Math.min(height * 0.77, milestoneY));
      }
      const exit = 1 - smooth(0, height * 0.58, height - passage.getBoundingClientRect().bottom);
      const pinned = work.dataset.pinned === "true";
      const last = projectFields.length - 1;
      let targetField = 0;
      if (pinned) {
        targetField = Number(work.style.getPropertyValue("--work-progress")) * last;
      } else if (intoProject > 0) {
        const viewCenter = height * 0.48;
        const centers = slides.map((slide) => {
          const bounds = slide.getBoundingClientRect();
          return bounds.top + bounds.height * 0.5;
        });
        for (let i = 0; i < centers.length - 1; i++) {
          targetField += clamp((viewCenter - centers[i]) / Math.max(1, centers[i + 1] - centers[i]));
        }
      }
      if (fieldPosition === undefined || motion.matches || Math.abs(targetField - fieldPosition) < 0.001) {
        fieldPosition = targetField;
      } else {
        fieldPosition += (targetField - fieldPosition) * (1 - Math.exp(-elapsed / 0.24));
      }
      const fieldIndex = Math.min(last - 1, Math.floor(fieldPosition));
      const fieldBlend = fieldPosition - fieldIndex;
      const from = projectFields[fieldIndex];
      const to = projectFields[fieldIndex + 1];
      const mix = (a: number, b: number, t: number) => a + (b - a) * t;
      const fieldX = width * mix(0.5, mix(from.x, to.x, fieldBlend), compact ? 0.38 : 1);
      const fieldY = height * mix(from.y, to.y, fieldBlend) + offset;
      const fieldWidth = width * (mix(from.width, to.width, fieldBlend) + 0.16);
      const fieldTilt = height * mix(from.tilt, to.tilt, fieldBlend);


      context.clearRect(0, 0, width, height);
      context.globalCompositeOperation = "lighter";
      const aboutAccent = 1 - formation;
      const haloSize = (compact ? 0.44 : 0.67) * formation * (1 - intoProject * 0.12);
      const extraVisibility = Math.max(aboutAccent, skillBlend * (0.72 - experienceBlend * 0.36));
      const texture = Math.sin(milestonePosition * 1.55);
      for (let i = 0; i < count; i++) {
        const particle = particles[i];
        if (i >= baseCount && extraVisibility === 0) break;
        const fall = Math.sin(clock * 0.8 + particle.phase);
        const cloudY = center + particle.y * height * 0.43 + fall * 20;
        const bend = Math.sin(cloudY / 255 - clock * 0.45) * width * 0.075;
        // Spread the continuous cloud toward the margins while keeping texture through its center.
        const spread = Math.tanh(particle.x * 1.6);
        const cloudX = spread * width * 0.50 + bend + Math.cos(clock * 0.75 + particle.phase) * 12;
        const edge = smooth(0.30, 0.90, Math.abs(spread)) * aboutAccent;

        const angle = particle.angle + clock * 0.11;
        const radius = 1 + particle.radius + Math.sin(angle * 3 - 0.4) * 0.09;
        const cos = Math.cos(angle);
        const sin = Math.sin(angle);
        const haloX = cos * haloRadius * radius;
        const haloY = haloCenter + sin * arrivalHeight * 0.28 * radius + cos * arrivalHeight * 0.10;
        // Open the ring into a dispersed field with a soft diagonal drift.
        const drift = Math.sin(particle.phase + clock * 0.32);
        const fieldOffset = Math.tanh(particle.x * 1.25);
        const projectX = fieldX - width * 0.5 + fieldOffset * fieldWidth + drift * 23;
        const projectY = fieldY + particle.y * height * 0.40 + fieldOffset * fieldTilt
          + Math.sin(fieldOffset * 4 + clock * 0.28) * height * 0.065;
        let x = width * 0.5 + mix(cloudX, mix(haloX, projectX, intoProject), formation);
        let y = mix(cloudY, mix(haloY, projectY, intoProject), formation) - offset;

        if (map) {
          const node = skillGroups[i % skillGroups.length];
          const sweep = angle + particle.phase * 0.5;
          const spread = 0.06 + Math.abs(particle.radius) * 0.85;
          const nodeX = map.left + map.width * (node.x / 100 + Math.cos(sweep) * spread);
          const nodeY = map.top + map.height * (node.y / 100 + Math.sin(sweep) * spread * 0.86);
          x = mix(x, nodeX, skillBlend);
          y = mix(y, nodeY, skillBlend);
        }
        if (experienceBlend > 0) {
          const sweep = angle + particle.phase * 0.33 + milestonePosition * 0.83;
          const spread = Math.tanh(particle.x * 1.6);
          const drift = Math.sin(clock * 0.32 + particle.y * 2.1 + milestonePosition * 0.5);
          const targetX = width * (0.5 + spread * 0.49 + drift * 0.036 + Math.cos(sweep) * 0.025);
          const targetY = milestoneY + particle.y * height * (0.37 + texture * 0.04)
            + Math.sin(sweep + fieldOffset * 3) * height * 0.08;
          x = mix(x, targetX, experienceBlend);
          y = mix(y, targetY, experienceBlend);
        }
        if (closingBounds) {
          const sweep = angle + particle.phase * 0.18;
          const cloudRadius = radius * (0.8 + Math.abs(particle.x) * 0.36);
          const closingX = width * (0.5 + Math.cos(sweep) * (compact ? 0.49 : 0.42) * cloudRadius);
          const closingY = closingCenter + Math.sin(sweep) * height * 0.32 * cloudRadius
            + Math.cos(sweep) * height * 0.095;
          x = mix(x, closingX, closingBlend);
          y = mix(y, closingY, closingBlend);
        }
        if (y < -10 || y > height + 10) continue;

        const twinkle = 0.67 + 0.33 * Math.sin(particle.phase + clock * (1.3 + particle.energy * 2.7));
        const alpha = clamp(entrance * mix(exit, compact ? 0.56 : 0.74, experienceBlend) * (1 - closingBlend * 0.22) * twinkle * (0.12 + particle.energy ** 2 * 0.54)
          * (0.76 + edge * 0.85 + formation * (0.64 - intoProject * 0.22 + skillBlend * 0.44))
          * (i < baseCount ? 1 : extraVisibility));
        const baseSize = particle.energy > 0.985 ? 1.9 : 0.65 + particle.energy * 0.68;
        const size = baseSize + aboutAccent * (compact ? 0.14 : 0.22)
          + edge * particle.energy * 0.85 + haloSize * (0.70 + particle.energy * 0.55)
          + skillBlend * (compact ? 0.34 : 0.48);
        context.fillStyle = `rgba(${particle.color}, ${alpha})`;
        context.fillRect(x, y, size, size);
        if (particle.energy > 0.97) {
          context.fillStyle = `rgba(${particle.color}, ${alpha * (0.22 + formation * 0.12)})`;
          context.fillRect(x - 2, y + size * 0.4, size + 4, 0.8);
        }
      }
    };

    const render = (time: number) => {
      frame = 0;
      draw(time);
      if (visible && !motion.matches) schedule();
    };

    function schedule() {
      if (!frame) frame = requestAnimationFrame(render);
    }

    const resize = () => {
      width = element.clientWidth;
      height = element.clientHeight;
      aboutHeight = about.clientHeight;
      arrivalHeight = arrival.clientHeight;
      const dpr = Math.min(devicePixelRatio, 1.5);
      element.width = Math.round(width * dpr);
      element.height = Math.round(height * dpr);
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      schedule();
    };

    const dimensions = new ResizeObserver(resize);
    [element, about, arrival].forEach((target) => dimensions.observe(target));
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) schedule();
      else {
        formation = undefined;
        fieldPosition = undefined;
      }
    });
    intersection.observe(passage);
    const scroll = () => { if (visible && motion.matches) schedule(); };
    window.addEventListener("scroll", scroll, { passive: true });
    motion.addEventListener("change", schedule);

    return () => {
      cancelAnimationFrame(frame);
      dimensions.disconnect();
      intersection.disconnect();
      window.removeEventListener("scroll", scroll);
      motion.removeEventListener("change", schedule);
    };
  }, []);

  return <div className="particle-passage__layer" aria-hidden="true"><canvas ref={canvas} /></div>;
}
