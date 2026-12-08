"use client";

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Bloom, EffectComposer } from "@react-three/postprocessing";
import gsap from "gsap";
import { useEffect, useLayoutEffect, useMemo, useRef, type RefObject } from "react";
import { AdditiveBlending, MathUtils, Plane, Raycaster, Vector2, Vector3, type ShaderMaterialParameters } from "three";
import { makeParticleGeometry, TEXT_WIDTH } from "./geometry";
import { fragmentShader, vertexShader } from "./shaders";
import type { GlassParticleOrigin } from "../portfolio/glass-shatter";

type SceneProps = {
  name: string;
  motion: boolean;
  opening: boolean;
  glassOrigins?: readonly GlassParticleOrigin[];
  replay: { revision: number; waiting: boolean };
  visible: boolean;
  departure?: RefObject<number>;
  onReady: () => void;
  onFormationComplete: () => void;
  onFailure: () => void;
};

function getQuality() {
  const compact = window.matchMedia("(max-width: 720px), (pointer: coarse)").matches;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  const constrained = (memory !== undefined && memory <= 4) ||
    (navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 4);
  if (constrained) return { count: compact ? 8500 : 14000, dpr: 1, bloom: 0.42 };
  if (compact) return { count: 12000, dpr: Math.min(devicePixelRatio, 1.35), bloom: 0.47 };
  return { count: 30000, dpr: Math.min(devicePixelRatio, 1.7), bloom: 0.55 };
}

function followSpring(position: number, velocity: number, target: number, dt: number) {
  const frequency = 13;
  const displacement = position - target;
  const slope = velocity + frequency * displacement;
  const decay = Math.exp(-frequency * dt);
  return [
    target + (displacement + slope * dt) * decay,
    (velocity - frequency * slope * dt) * decay,
  ] as const;
}

function ParticleField({ name, motion, replay, opening, glassOrigins, departure, onReady, onFormationComplete, onFailure, quality }: SceneProps & {
  quality: ReturnType<typeof getQuality>;
}) {
  const { gl, camera, viewport, size, invalidate, setDpr } = useThree();
  const geometry = useMemo(() => makeParticleGeometry(name, quality.count, glassOrigins), [name, quality.count, glassOrigins]);
  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uDeparture: { value: 0 },
    uFormation: { value: 0 },
    uGlassIntro: { value: 0 },
    uMouse: { value: new Vector2() },
    uInteraction: { value: 0 },
    uDpr: { value: 1 },
    uCompact: { value: 1 },
    uBounds: { value: new Vector2() },
  }), []);
  // Construct with the live uniform objects so the frame loop and GSAP share them.
  const materialArgs = useMemo<[ShaderMaterialParameters]>(() => [{
    uniforms,
    vertexShader,
    fragmentShader,
    blending: AdditiveBlending,
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  }], [uniforms]);
  const pointer = useRef({ ndc: new Vector2(), active: false, strength: 0, velocity: 0 });
  const projection = useMemo(() => ({
    ray: new Raycaster(),
    plane: new Plane(new Vector3(0, 0, 1)),
    hit: new Vector3(),
  }), []);
  const measured = useRef({ time: 0, frames: 0, low: 0, tier: 0 });
  const callbacks = useRef({ onReady, onFormationComplete, onFailure });
  useEffect(() => { callbacks.current = { onReady, onFormationComplete, onFailure }; }, [onReady, onFormationComplete, onFailure]);

  useEffect(() => () => geometry.dispose(), [geometry]);

  useEffect(() => {
    const element = gl.domElement;
    const move = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      const bounds = element.getBoundingClientRect();
      pointer.current.ndc.set(
        (event.clientX - bounds.left) / bounds.width * 2 - 1,
        1 - (event.clientY - bounds.top) / bounds.height * 2,
      );
      pointer.current.active = true;
    };
    const leave = () => { pointer.current.active = false; };
    const lost = () => callbacks.current.onFailure();
    element.addEventListener("pointermove", move);
    element.addEventListener("pointerleave", leave);
    element.addEventListener("pointercancel", leave);
    element.addEventListener("webglcontextlost", lost);
    window.addEventListener("blur", leave);
    return () => {
      element.removeEventListener("pointermove", move);
      element.removeEventListener("pointerleave", leave);
      element.removeEventListener("pointercancel", leave);
      element.removeEventListener("webglcontextlost", lost);
      window.removeEventListener("blur", leave);
    };
  }, [gl]);

  useLayoutEffect(() => {
    const formation = uniforms.uFormation;
    const fromGlass = Boolean(motion && replay.revision === 0 && glassOrigins?.length);
    uniforms.uGlassIntro.value = Number(fromGlass);
    const reveal = requestAnimationFrame(() => callbacks.current.onReady());
    if (!motion) {
      formation.value = 1;
      callbacks.current.onFormationComplete();
      uniforms.uDeparture.value = 0;
      uniforms.uInteraction.value = 0;
      camera.position.set(0, 0, 13);
      camera.lookAt(0, 0, 0);
      invalidate();
      return () => cancelAnimationFrame(reveal);
    }

    formation.value = 0;
    if (opening || replay.waiting) {
      invalidate();
      return () => cancelAnimationFrame(reveal);
    }

    const tween = gsap.to(formation, {
      value: 1,
      duration: fromGlass ? 3.1 : 4,
      ease: fromGlass ? "none" : "sine.inOut",
      onComplete: () => callbacks.current.onFormationComplete(),
    });
    return () => {
      cancelAnimationFrame(reveal);
      tween.kill();
    };
  }, [camera, glassOrigins, invalidate, motion, opening, replay, uniforms]);

  const viewAtCenter = viewport.getCurrentViewport(camera, [0, 0, 0]);
  const widthFraction = size.width < 720 ? 0.83 : 0.72;
  const scale = Math.min(viewAtCenter.width * widthFraction, viewAtCenter.height * 2.25) / TEXT_WIDTH;

  const compact = size.width <= 720;
  const countLimit = compact ? Math.min(quality.count, 12000) : quality.count;
  const dprLimit = compact ? Math.min(quality.dpr, 1.35) : quality.dpr;
  useEffect(() => {
    const { tier } = measured.current;
    geometry.setDrawRange(0, Math.floor(countLimit * Math.pow(0.77, tier)));
    setDpr(Math.max(0.8, dprLimit * Math.pow(0.83, tier)));
  }, [countLimit, dprLimit, geometry, setDpr]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const input = pointer.current;
    uniforms.uDpr.value = gl.getPixelRatio();
    uniforms.uCompact.value = MathUtils.clamp(size.width / 1150, 0.72, 1);
    uniforms.uBounds.value.set(viewAtCenter.width / scale * 0.64, viewAtCenter.height / scale * 0.72);

    if (!motion) return;

    uniforms.uTime.value += dt;
    const exit = departure?.current ?? 0;
    uniforms.uDeparture.value = exit;
    const horizontal = input.active ? input.ndc.x : 0;
    const vertical = input.active ? input.ndc.y : 0;
    camera.position.x = MathUtils.damp(camera.position.x, horizontal * 0.30 + exit * 0.35, 3.3, dt);
    camera.position.y = MathUtils.damp(camera.position.y, vertical * 0.18 + exit * 0.55, 3.3, dt);
    camera.lookAt(0, 0, 0);
    camera.updateMatrixWorld();

    if (input.active) {
      projection.ray.setFromCamera(input.ndc, camera);
      if (projection.ray.ray.intersectPlane(projection.plane, projection.hit)) {
        const mouse = uniforms.uMouse.value;
        mouse.x = MathUtils.damp(mouse.x, projection.hit.x / scale, 20, dt);
        mouse.y = MathUtils.damp(mouse.y, projection.hit.y / scale, 20, dt);
      }
    }
    [input.strength, input.velocity] = followSpring(input.strength, input.velocity, Number(input.active), dt);
    uniforms.uInteraction.value = input.strength * (1 - exit);

    const sample = measured.current;
    if (uniforms.uFormation.value < 1 || sample.tier >= 2 || document.hidden || delta > 0.25) return;
    sample.time += delta;
    sample.frames += 1;
    if (sample.time < 1.25) return;
    sample.low = sample.frames / sample.time < 42 ? sample.low + 1 : 0;
    sample.time = 0;
    sample.frames = 0;
    if (sample.low < 2) return;
    sample.low = 0;
    sample.tier += 1;
    geometry.setDrawRange(0, Math.floor(countLimit * Math.pow(0.77, sample.tier)));
    setDpr(Math.max(0.8, dprLimit * Math.pow(0.83, sample.tier)));
  });

  return (
    <points geometry={geometry} scale={scale} frustumCulled={false}>
      <shaderMaterial args={materialArgs} />
    </points>
  );
}

export default function ParticleScene(props: SceneProps) {
  const quality = useMemo(getQuality, []);
  return (
    <Canvas
      camera={{ position: [0, 0, 13], fov: 40, near: 0.1, far: 55 }}
      dpr={quality.dpr}
      frameloop={props.motion && props.visible ? "always" : "demand"}
      gl={{ alpha: false, antialias: false, powerPreference: "high-performance" }}
    >
      <color attach="background" args={["#030509"]} />
      <ParticleField {...props} quality={quality} />
      <EffectComposer multisampling={0}>
        <Bloom mipmapBlur luminanceThreshold={0.12} luminanceSmoothing={0.25} intensity={quality.bloom} />
      </EffectComposer>
    </Canvas>
  );
}
