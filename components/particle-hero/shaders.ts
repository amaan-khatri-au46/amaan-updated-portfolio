export const vertexShader = /* glsl */ `
uniform float uTime;
uniform float uFormation;
uniform float uGlassIntro;
uniform float uDeparture;
uniform vec2 uMouse;
uniform float uInteraction;
uniform float uDpr;
uniform float uCompact;
uniform vec2 uBounds;

attribute vec3 aScatter;
attribute vec3 aGlassOrigin;
attribute vec4 aTraits;
varying vec3 vColor;
varying float vEnergy;
varying float vSpark;

float hash(vec3 p) {
  p = fract(p * 0.3183099 + vec3(0.13, 0.71, 0.37));
  p *= 17.0;
  return fract(p.x * p.y * p.z * (p.x + p.y + p.z));
}

float noise(vec3 p) {
  vec3 i = floor(p);
  vec3 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash(i), hash(i + vec3(1,0,0)), f.x),
        mix(hash(i + vec3(0,1,0)), hash(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(hash(i + vec3(0,0,1)), hash(i + vec3(1,0,1)), f.x),
        mix(hash(i + vec3(0,1,1)), hash(i + vec3(1,1,1)), f.x), f.y), f.z
  );
}

mat2 rotation(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, s, -s, c);
}

void main() {
  float seed = aTraits.x;
  float tone = aTraits.y;
  float kind = aTraits.z;
  float phase = seed * 6.2831853;
  float t = uTime;
  float start = tone * mix(0.33, 0.20, uGlassIntro);
  float end = mix(0.74 + seed * 0.26, 0.84 + seed * 0.16, uGlassIntro);
  float p = smoothstep(start, end, uFormation);
  float drift = noise(position * vec3(1.56, 3.2, 6.0) + vec3(t * 0.21, 0.0, -t * 0.14));

  vec3 origin = aScatter;
  origin.xy = rotation((0.12 + seed * 0.2) * sin(t * 0.42 + phase) + p * (1.35 + tone)) * origin.xy;
  origin.xz = rotation(p * 1.2 + sin(t * 0.31 + phase) * 0.13) * origin.xz;
  origin.y *= mix(1.0, 0.67, p);
  vec3 ribbon = vec3(sin(origin.y * 0.72 + t + phase), cos(origin.x * 0.4 + t * 0.71), sin(origin.x * 0.31 - t * 0.82));
  origin += ribbon * (0.35 + 1.35 * sin(p * 3.14159));

  vec3 glassOrigin = vec3(aGlassOrigin.xy * uBounds * vec2(0.78125, 0.6944444), aGlassOrigin.z);
  glassOrigin += ribbon * (0.09 + 0.35 * sin(p * 3.14159));
  origin = mix(origin, glassOrigin, uGlassIntro);

  vec3 target = position;
  float orbit = mix(0.018, 0.057, aTraits.w) + drift * 0.025;
  target += vec3(sin(t * 1.55 + phase), cos(t * 1.38 + phase), sin(t * 1.02 + phase)) * orbit;
  if (kind == 1.0) {
    float sweep = t * (0.48 + tone * 0.52) + phase + position.x * 0.18;
    target += vec3(cos(sweep) * (0.13 + tone * 0.61),
                   sin(sweep) * (0.13 + tone * 0.55),
                   cos(sweep + phase) * 0.54);
  }
  vec3 point = mix(origin, target, p);
  if (kind == 2.0) {
    point = aScatter;
    point.xy = point.xy / vec2(12.0, 5.8) * uBounds;
    point.x += sin(t * 0.16 + phase) * 0.34;
    point.y += cos(t * 0.21 + phase + point.x) * 0.27;
    point.z += sin(t * 0.22 + phase) * 0.52;
  } else {
    vec2 offset = point.xy - uMouse + vec2(0.0001);
    float distanceToMouse = length(offset);
    float force = exp(-pow(distanceToMouse / 0.68, 2.0)) * uInteraction * p;
    point.xy += normalize(offset) * force * (0.20 + seed * 0.27);
    point.z += force * 0.38;
  }

  // Seeded release times release the type into a falling cloud while retaining the original orbit at rest.
  float release = smoothstep(seed * 0.32, 0.70 + tone * 0.30, uDeparture);
  if (uDeparture > 0.0 && kind != 2.0) {
    vec3 stream = aScatter;
    stream.xy = rotation(release * (0.38 + drift * 0.55)) * stream.xy;
    stream.x *= 0.68;
    stream.y = stream.y * 0.50 - 3.5 * release + 0.28 * sin(stream.x * 0.6 + t);
    stream.z += ribbon.z * release * 2.3;
    point = mix(point, stream, release);
  }

  vec3 cyan = vec3(0.018, 0.48, 1.0);
  vec3 ice = vec3(0.16, 0.65, 1.0);
  vec3 white = vec3(0.83, 0.95, 1.0);
  vec3 gold = vec3(1.0, 0.25, 0.020);
  float warm = noise(vec3(position.xy * vec2(0.31, 1.3), 1.3));
  float heat = tone + warm * 0.32 + smoothstep(-1.0, 4.8, position.x) * 0.12;
  vColor = mix(cyan, ice, smoothstep(0.12, 0.65, tone));
  vColor = mix(vColor, white, smoothstep(0.69, 0.91, seed));
  if (heat > 0.94) vColor = mix(gold, vec3(1.0, 0.61, 0.19), seed * seed);

  float pulse = 0.5 + 0.5 * sin(t * (1.2 + tone * 4.7) + 41.0 * seed);
  float glint = pow(pulse, 12.0);
  vSpark = step(0.972, seed) * glint;
  vEnergy = mix(0.20, 0.69, seed) * (0.68 + 0.32 * pulse) + glint * 0.29 + vSpark * 1.6;
  vEnergy *= mix(0.64, 1.0, p);
  if (heat > 0.94) vEnergy *= 1.15;
  if (kind == 1.0) vEnergy *= mix(1.0, 0.53, p);
  if (kind == 2.0) vEnergy *= 0.23 + seed * 0.29;

  vEnergy *= mix(1.0, kind == 2.0 ? 0.65 : 0.22, release);

  vec4 view = modelViewMatrix * vec4(point, 1.0);
  gl_Position = projectionMatrix * view;
  float size = mix(1.18, 2.75, pow(seed, 2.2)) + vSpark * 2.1;
  size *= kind == 2.0 ? 0.85 : 1.0;
  gl_PointSize = max(1.0, size * uDpr * uCompact * clamp(13.0 / -view.z, 0.56, 1.48));
}
`;

export const fragmentShader = /* glsl */ `
varying vec3 vColor;
varying float vEnergy;
varying float vSpark;

void main() {
  vec2 uv = abs(gl_PointCoord * 2.0 - 1.0);
  float r = dot(uv, uv);
  float core = exp(-r * 5.8);
  float halo = exp(-r * 2.8) * 0.18;
  float flare = exp(-min(uv.x, uv.y) * 38.0 - max(uv.x, uv.y) * 3.9);
  float falloff = 1.0 - smoothstep(0.62, 1.0, r);
  float energy = (core + halo + flare * vSpark * 0.56) * falloff * vEnergy;
  gl_FragColor = vec4(vColor * (1.10 + 1.4 * vSpark), energy);
}
`;
