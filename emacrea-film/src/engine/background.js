// Layered poster ground: petrol smoke, irregular technical grid, registration crosses,
// halftone screens, chromatic hairlines and curved colour trails. All in design px (1080x1920).
import * as THREE from '../../node_modules/three/build/three.module.js';
import { CHROMA_GLSL, NOISE_GLSL } from './shaderLib.js';

export function createBackground() {
  const uniforms = {
    uPx: { value: 1 }, uTime: { value: 0 }, uRes: { value: new THREE.Vector2(1080, 1920) },
    uGridShift: { value: new THREE.Vector2(0, 0) },
    uTrail: { value: 1 },      // top trail intensity
    uTrailPhase: { value: 0 }, // trail travel
    uHaze: { value: new THREE.Vector3(540, 900, 1) }, // centre x,y + strength
    uCell: { value: 135 },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms, depthWrite: false, depthTest: false,
    vertexShader: `void main(){ gl_Position = vec4(position.xy, 0.0, 1.0); }`,
    fragmentShader: /* glsl */ `
      ${NOISE_GLSL}
      ${CHROMA_GLSL}
      uniform float uPx, uTime, uTrail, uTrailPhase, uCell; uniform vec2 uRes, uGridShift; uniform vec3 uHaze;

      float lineMask(float d, float w){ return 1.0 - smoothstep(w*0.5, w*0.5 + 0.9, abs(d)); }

      vec3 trails(vec2 p, float amt){
        // brushy sweep: enters top-centre, broadens and exits the right edge
        float x = p.x;
        float yc = -90.0 + 0.00036 * pow(x - 260.0, 2.0) + 18.0 * sin(x * 0.007 + uTrailPhase);
        float th = mix(70.0, 175.0, smoothstep(300.0, 1080.0, x));
        float s = (p.y - yc) / th;
        float body = smoothstep(-1.15, -0.8, s) * smoothstep(1.15, 0.7, s);
        float taper = smoothstep(280.0, 520.0, x);
        // fibres: several octaves of thin lines with irregular widths and dark gaps
        float f1 = fbm(vec2(s * 22.0, x * 0.0016 - uTrailPhase * 0.15));
        float f2 = fbm(vec2(s * 70.0 + 3.0, x * 0.003));
        float fib = smoothstep(0.42, 0.62, f1) * (0.45 + 0.75 * smoothstep(0.35, 0.7, f2));
        float brk = smoothstep(0.3, 0.6, fbm(vec2(x * 0.004 - uTrailPhase * 0.3, s * 4.0)));
        vec3 c = mix(RED * 1.1, ORANGE * 1.25, smoothstep(-0.9, -0.1, s + 0.2 * f2));
        c = mix(c, GOLD * 1.25, smoothstep(0.0, 0.6, s + 0.25 * f1));
        c = mix(c, CREAM, smoothstep(0.72, 0.95, s) * 0.5);
        vec3 col = c * body * taper * fib * (0.5 + 0.7 * brk) * 1.35;
        // dispersion fringe: thin cyan + ultramarine hairlines along the upper edge only
        float fr = exp(-pow((s + 0.95) * 10.0, 2.0)) * taper * smoothstep(0.4, 0.7, f2);
        col += (ULTRA * 1.8 + vec3(0.0, 0.25, 0.3)) * fr * 0.8;
        // separate cyan wisps entering from the left of the sweep
        float s2 = (p.y - (yc + 40.0 + (x - 240.0) * 0.35)) / 60.0;
        float w2 = smoothstep(0.55, 0.75, fbm(vec2(s2 * 18.0, x * 0.002)));
        float l2 = w2 * smoothstep(1.0, 0.2, abs(s2)) * smoothstep(120.0, 300.0, x) * smoothstep(560.0, 360.0, x);
        col += vec3(0.08, 0.42, 0.46) * l2 * 0.7;
        return col * amt;
      }

      void main(){
        vec2 p = vec2(gl_FragCoord.x, uRes.y * uPx - gl_FragCoord.y) / uPx; // design px, y down
        // --- ground: petrol smoke --------------------------------------------------
        float sm = fbm(p * 0.0022 + vec2(0.0, uTime * 0.02));
        float sm2 = fbm(p * 0.006 + 7.0);
        vec3 col = mix(INK * 0.55, DEEP * 0.7, smoothstep(0.25, 0.8, sm));
        col = mix(col, vec3(0.022, 0.05, 0.048), smoothstep(0.55, 0.8, sm2) * 0.5);
        // haze behind the word (photographic mid-grey/teal in reference)
        float hz = exp(-pow(length((p - uHaze.xy) / vec2(520.0, 380.0)), 2.0));
        col += vec3(0.012, 0.03, 0.028) * hz * uHaze.z * (0.5 + 0.9 * sm);
        // vignette inside the ground
        vec2 q = p / uRes - 0.5;
        col *= 1.0 - 0.75 * dot(q * vec2(1.1, 0.9), q * vec2(1.1, 0.9)) * 2.0;

        // --- halftone screens on edges -------------------------------------------
        float hsp = 15.0;
        vec2 hp = p + vec2(0.0, 0.0);
        vec2 hc = (floor(hp / hsp) + 0.5) * hsp;
        float corner = max(
          smoothstep(520.0, 0.0, length(hc - vec2(-40.0, 80.0))),
          smoothstep(560.0, 0.0, length(hc - vec2(1120.0, 60.0))));
        corner = max(corner, smoothstep(300.0, 0.0, abs(hc.x - 1090.0)) * smoothstep(1500.0, 300.0, hc.y) * 0.8);
        corner = max(corner, smoothstep(260.0, 0.0, abs(hc.x + 10.0)) * smoothstep(400.0, 1000.0, hc.y) * smoothstep(1600.0, 1100.0, hc.y) * 0.7);
        corner *= 0.55 + 0.6 * fbm(hc * 0.01);
        float r = hsp * 0.42 * clamp(corner, 0.0, 1.0);
        float dot_ = 1.0 - smoothstep(r - 0.8, r + 0.6, length(hp - hc));
        col += vec3(0.07, 0.1, 0.1) * dot_ * 0.9;

        // --- technical grid ------------------------------------------------------
        vec2 gp = p + uGridShift;
        float cell = uCell;
        vec2 gi = floor(gp / cell);
        vec2 gw = vec2(fbm(vec2(gp.y * 0.01, gi.x)), fbm(vec2(gp.x * 0.01, gi.y + 40.0))) - 0.5; // irregular lines
        vec2 gd = mod(gp + gw * 2.2, cell);
        gd = min(gd, cell - gd);
        float colX = hash12(vec2(floor((gp.x + cell * 0.5) / cell), 3.0));
        float rowY = hash12(vec2(7.0, floor((gp.y + cell * 0.5) / cell)));
        float lx = lineMask(gd.x, 1.3) * (0.35 + 0.65 * colX);
        float ly = lineMask(gd.y, 1.3) * (0.35 + 0.65 * rowY);
        // line wear: breaks and density changes
        float wear = smoothstep(0.25, 0.6, fbm(gp * 0.012 + 3.0));
        float grid = max(lx, ly) * wear;
        vec3 gcol = vec3(0.12, 0.19, 0.19);
        // lower third: warm/red grid like the reference base
        float low = smoothstep(1320.0, 1900.0, p.y);
        gcol = mix(gcol, mix(RED * 0.55, ULTRA * 0.9, step(0.5, hash12(gi + 2.0))), low * 0.85);
        col += gcol * grid * 0.55;
        // secondary fine sub-grid near halftone zones
        vec2 sd = mod(gp, cell / 3.0); sd = min(sd, cell / 3.0 - sd);
        col += vec3(0.05, 0.08, 0.08) * max(lineMask(sd.x, 0.8), lineMask(sd.y, 0.8)) * corner * 0.6;

        // --- registration crosses & dots at selected intersections ---------------
        vec2 ic = floor((gp + cell * 0.5) / cell);
        vec2 ip = ic * cell;
        vec2 dd = gp - ip;
        float h = hash12(ic + 11.0);
        float arm = 15.0, tk = 1.6;
        float cross_ = max(
          (1.0 - smoothstep(tk * 0.5, tk * 0.5 + 0.8, abs(dd.x))) * step(abs(dd.y), arm),
          (1.0 - smoothstep(tk * 0.5, tk * 0.5 + 0.8, abs(dd.y))) * step(abs(dd.x), arm));
        float isCross = step(0.72, h) * step(1.0, ic.x) * step(ic.x, 7.0);
        float isDot = step(0.45, h) * (1.0 - isCross);
        float dotm = 1.0 - smoothstep(1.4, 2.4, length(dd + vec2(cell * 0.18, -cell * 0.22) * step(0.6, h)));
        col = mix(col, COLD, cross_ * isCross * 0.92);
        col = mix(col, COLD, dotm * isDot * 0.85);

        // --- chromatic vertical hairlines -------------------------------------------
        for (int i = 0; i < 9; i++) {
          float fi = float(i);
          float xl = hash12(vec2(fi, 4.1)) * 1080.0;
          float y0 = hash12(vec2(fi, 8.3)) * 1700.0;
          float len = 90.0 + hash12(vec2(fi, 2.2)) * 420.0;
          float m = lineMask(p.x - xl, 1.0) * step(y0, p.y) * step(p.y, y0 + len);
          vec3 lc = mod(fi, 3.0) < 1.0 ? ORANGE : (mod(fi, 3.0) < 2.0 ? ULTRA * 2.0 : vec3(0.3, 0.75, 0.8));
          col += lc * m * 0.45;
          // RGB-split twin
          col += vec3(0.0, 0.3, 0.6) * lineMask(p.x - xl - 3.0, 1.0) * step(y0, p.y) * step(p.y, y0 + len) * 0.35;
        }

        // --- curved colour trails --------------------------------------------------
        col += trails(p, uTrail);

        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat);
  mesh.frustumCulled = false;
  const scene = new THREE.Scene();
  scene.add(mesh);
  const cam = new THREE.Camera();
  return { scene, camera: cam, uniforms };
}
