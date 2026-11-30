// Print/optics finishing pass: localised lens distortion, chromatic aberration,
// halation, editorial overlay composite, analogue grain and worn print texture.
import * as THREE from '../../node_modules/three/build/three.module.js';
import { NOISE_GLSL } from './shaderLib.js';

export function createPost() {
  const uniforms = {
    tScene: { value: null }, tOverlay: { value: null },
    uRes: { value: new THREE.Vector2(1080, 1920) }, uPx: { value: 1 }, uTime: { value: 0 },
    uCA: { value: 1.0 }, uGrain: { value: 1.0 }, uLens: { value: new THREE.Vector4(540, 880, 420, 0.06) },
    uBloom: { value: 0.55 }, uWear: { value: 1.0 },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms, depthTest: false, depthWrite: false,
    vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy,0.0,1.0);} `,
    fragmentShader: /* glsl */ `
      ${NOISE_GLSL}
      uniform sampler2D tScene, tOverlay; uniform vec2 uRes; uniform float uPx, uTime, uCA, uGrain, uBloom, uWear; uniform vec4 uLens;
      varying vec2 vUv;
      vec3 S(vec2 uv){ return texture2D(tScene, uv).rgb; }
      void main(){
        vec2 p = vec2(vUv.x, 1.0 - vUv.y) * uRes; // design px, y down
        // localised optical bulge (lens over the word) + faint horizontal shear bands
        vec2 d = p - uLens.xy;
        float k = exp(-dot(d, d) / (uLens.z * uLens.z));
        vec2 pp = p - d * k * uLens.w;
        float band = smoothstep(0.82, 0.98, vnoise(vec2(p.y * 0.012, floor(uTime * 6.0))));
        pp.x += band * 6.0 * (vnoise(vec2(p.y * 0.3, uTime)) - 0.5);
        vec2 uv = vec2(pp.x / uRes.x, 1.0 - pp.y / uRes.y);
        // radial chromatic aberration
        vec2 c = uv - 0.5;
        float ca = uCA * (0.0012 + 0.006 * dot(c, c));
        vec3 col;
        col.r = S(uv + c * ca * 1.0).r;
        col.g = S(uv).g;
        col.b = S(uv - c * ca * 1.2).b;
        // halation: cheap ring blur of highlights
        vec3 bl = vec3(0.0);
        vec2 px = 1.0 / (uRes * uPx);
        // stochastic halation: per-pixel rotated disc (no discrete ghost copies)
        float rot = hash12(gl_FragCoord.xy) * 6.2831;
        for (int i = 0; i < 24; i++) {
          float fi = float(i);
          float a = fi * 2.39996 + rot;
          float r = (2.0 + 18.0 * sqrt((fi + hash12(gl_FragCoord.xy + fi)) / 24.0)) * uPx;
          vec3 s = S(uv + vec2(cos(a), sin(a)) * r * px);
          bl += max(s - 0.35, 0.0);
        }
        col += bl / 24.0 * uBloom * vec3(1.0, 0.85, 0.85);
        // editorial overlay (premultiplied canvas, sRGB -> linear)
        vec4 ov = texture2D(tOverlay, vec2(vUv.x, vUv.y));
        ov.rgb = pow(ov.rgb, vec3(2.2));
        col = col * (1.0 - ov.a) + ov.rgb;
        // print wear: ink loss patches + dust
        float wear = fbm(p * 0.02 + 40.0);
        col *= 1.0 - 0.18 * smoothstep(0.62, 0.8, wear) * uWear;
        float dust = step(0.9965, hash12(floor(p * 0.5) + floor(uTime * 12.0)));
        col = mix(col, vec3(0.55, 0.6, 0.6), dust * 0.35 * uWear);
        float scratch = smoothstep(0.996, 1.0, vnoise(vec2(p.x * 0.9, p.y * 0.004 + floor(uTime * 8.0))));
        col += scratch * 0.05 * uWear;
        // vignette
        vec2 q = vUv - 0.5;
        col *= 1.0 - 0.35 * pow(length(q * vec2(1.0, 0.8)) * 1.35, 2.5);
        // tone: gentle filmic shoulder, then encode
        col = col / (1.0 + col * 0.22);
        col = pow(max(col, 0.0), vec3(1.0 / 2.2));
        // analogue grain (luma weighted) in display space
        float g = hash12(gl_FragCoord.xy + fract(uTime * 7.13) * 1000.0) - 0.5;
        float g2 = hash12(floor(gl_FragCoord.xy / (2.0 * uPx)) + 17.0 + fract(uTime * 3.1) * 500.0) - 0.5;
        float lum = dot(col, vec3(0.299, 0.587, 0.114));
        col += (g * 0.11 + g2 * 0.07) * uGrain * (0.55 + 0.6 * (1.0 - abs(lum - 0.45) * 1.4));
        col += vec3(-0.012, 0.006, 0.004) * g2 * uGrain; // colour grain
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
  mesh.frustumCulled = false;
  const scene = new THREE.Scene();
  scene.add(mesh);
  return { scene, camera: new THREE.Camera(), uniforms };
}
