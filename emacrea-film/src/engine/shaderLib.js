// Shared GLSL: palette, deterministic noise, chromatic refraction ramp.
const hex = (h) => {
  const n = parseInt(h.slice(1), 16);
  const f = (v) => (Math.pow(v / 255, 2.2)).toFixed(4); // linearised
  return `vec3(${f((n >> 16) & 255)}, ${f((n >> 8) & 255)}, ${f(n & 255)})`;
};

export const PALETTE = {
  INK: '#08191B',
  PETROL: '#0E2427',
  DEEP: '#173438',
  ULTRA: '#1728A6',
  ORANGE: '#EF4924',
  GOLD: '#E9B75B',
  PEARL: '#F2C8D8',
  CREAM: '#EFE6D2',
  RED: '#C8201A',
  COLD: '#E8F1F2',
};

export const CHROMA_GLSL = /* glsl */ `
const vec3 INK = ${hex(PALETTE.INK)};
const vec3 PETROL = ${hex(PALETTE.PETROL)};
const vec3 DEEP = ${hex(PALETTE.DEEP)};
const vec3 ULTRA = ${hex(PALETTE.ULTRA)};
const vec3 ORANGE = ${hex(PALETTE.ORANGE)};
const vec3 GOLD = ${hex(PALETTE.GOLD)};
const vec3 PEARL = ${hex(PALETTE.PEARL)};
const vec3 CREAM = ${hex(PALETTE.CREAM)};
const vec3 RED = ${hex(PALETTE.RED)};
const vec3 COLD = ${hex(PALETTE.COLD)};
// cyclic refraction ramp: ultramarine -> ink -> red -> orange -> gold -> pearl -> orange -> ultramarine
vec3 chroma(float x){
  x = fract(x);
  vec3 c = ULTRA * 1.25;
  c = mix(c, INK,         smoothstep(0.00, 0.14, x));
  c = mix(c, RED,         smoothstep(0.14, 0.28, x));
  c = mix(c, ORANGE*1.1,  smoothstep(0.28, 0.40, x));
  c = mix(c, GOLD,        smoothstep(0.40, 0.52, x));
  c = mix(c, PEARL,       smoothstep(0.52, 0.60, x));
  c = mix(c, ORANGE,      smoothstep(0.60, 0.72, x));
  c = mix(c, ULTRA*1.3,   smoothstep(0.72, 0.88, x));
  c = mix(c, ULTRA*1.25,  smoothstep(0.88, 1.00, x));
  return c;
}
`;

export const NOISE_GLSL = /* glsl */ `
float hash12(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * 0.1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); vec2 u = f*f*(3.0-2.0*f);
  return mix(mix(hash12(i), hash12(i+vec2(1,0)), u.x), mix(hash12(i+vec2(0,1)), hash12(i+vec2(1,1)), u.x), u.y); }
float fbm(vec2 p){ float s = 0.0, a = 0.5; for(int i=0;i<5;i++){ s += a*vnoise(p); p = p*2.03 + 17.1; a *= 0.5; } return s; }
`;
