// Chromatic-extruded type: dark front face, pearl contour, refractive rims,
// and a continuous procedural extrusion swept along a curved trajectory.
import * as THREE from '../../node_modules/three/build/three.module.js';
import { CHROMA_GLSL, NOISE_GLSL } from './shaderLib.js';

// ---------- trajectory of the extrusion ----------
// Every contour point is swept along this path; parameters can be animated per frame
// (passed as uniforms) so the extrusion bends live while the geometry stays fixed.
const SWEEP_GLSL = /* glsl */ `
uniform float uLen;      // vertical drop
uniform float uFan;      // horizontal fanning from word centre
uniform float uBack;     // initial recession into depth
uniform float uFwd;      // late return toward camera
uniform float uGrow;     // contour expansion along path
uniform float uWig;      // organic wiggle amplitude
uniform float uTime;
uniform float uReveal;   // 0..1 how much of the extrusion exists
uniform float uCurl;     // lateral curl of the far end
uniform float uSideMix;  // 0 = physical normal, 1 = contour normal (luminous tubes)
attribute float aT;
attribute vec2 aCenter;  // letter centre (x,y)
attribute float aSeed;
vec3 sweep(vec3 p, float t){
  float tt = t * uReveal;
  float drop = uLen * pow(tt, 1.18);
  vec2 rel = p.xy - aCenter;
  float g = 1.0 + uGrow * pow(tt, 1.8) + 0.05 * sin(tt * 5.0 + aSeed * 6.28) * tt;
  vec3 q = vec3(aCenter + rel * g, p.z);
  q.y -= drop;
  float fanAmt = uFan * pow(tt, 1.55);
  q.x += (aCenter.x * 1.0 + rel.x * 0.35) * fanAmt;
  q.x += uWig * pow(tt, 2.0) * sin(tt * 4.2 + aSeed * 9.0 + uTime * 0.6 + p.x * 0.004);
  q.x += uCurl * pow(tt, 3.0) * sign(aCenter.x + 1.0);
  float sb = smoothstep(0.0, 0.3, tt);
  q.z += -uBack * sb + uFwd * pow(smoothstep(0.15, 1.0, tt), 2.0);
  return q;
}
`;

function miterNormals(pts) {
  const n = pts.length;
  return pts.map((p, i) => {
    const a = pts[(i - 1 + n) % n], b = pts[(i + 1) % n];
    let e1x = p[0] - a[0], e1y = p[1] - a[1];
    let e2x = b[0] - p[0], e2y = b[1] - p[1];
    const l1 = Math.hypot(e1x, e1y) || 1, l2 = Math.hypot(e2x, e2y) || 1;
    e1x /= l1; e1y /= l1; e2x /= l2; e2y /= l2;
    const n1 = [e1y, -e1x], n2 = [e2y, -e2x];
    let mx = n1[0] + n2[0], my = n1[1] + n2[1];
    const ml = Math.hypot(mx, my) || 1;
    mx /= ml; my /= ml;
    const d = Math.max(0.45, mx * n2[0] + my * n2[1]);
    return [mx / d, my / d];
  });
}

// Smooth normals so walls do not facet; small smoothing radius.
function smoothNormals(norms, k = 2) {
  const n = norms.length;
  return norms.map((_, i) => {
    let x = 0, y = 0;
    for (let j = -k; j <= k; j++) { const q = norms[(i + j + n) % n]; x += q[0]; y += q[1]; }
    const l = Math.hypot(x, y) || 1;
    return [x / l, y / l];
  });
}

// ---------- extrusion walls ----------
function buildWalls(letters, steps, holes = true) {
  const pos = [], tA = [], uA = [], cen = [], seed = [], nrm2 = [], idx = [];
  let base = 0;
  letters.forEach((L) => {
    const s = ((L.index * 0.6180339) % 1);
    L.contours.filter((c) => holes || !c.hole).forEach((c) => {
      const pts = c.pts, n = pts.length;
      const norms = smoothNormals(miterNormals(pts).map(([x, y]) => { const l = Math.hypot(x, y); return [x / l, y / l]; }));
      for (let k = 0; k <= steps; k++) {
        const t = k / steps;
        for (let i = 0; i < n; i++) {
          pos.push(pts[i][0], pts[i][1], 0);
          tA.push(t); uA.push(i / n);
          cen.push(L.cx, L.cy + L.height * 0.35); seed.push(s);
          nrm2.push(norms[i][0], norms[i][1]);
        }
      }
      for (let k = 0; k < steps; k++) {
        for (let i = 0; i < n; i++) {
          const a = base + k * n + i, b = base + k * n + ((i + 1) % n);
          const c2 = a + n, d = b + n;
          idx.push(a, b, d, a, d, c2);
        }
      }
      base += (steps + 1) * n;
    });
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aT', new THREE.Float32BufferAttribute(tA, 1));
  g.setAttribute('aU', new THREE.Float32BufferAttribute(uA, 1));
  g.setAttribute('aCenter', new THREE.Float32BufferAttribute(cen, 2));
  g.setAttribute('aSeed', new THREE.Float32BufferAttribute(seed, 1));
  g.setAttribute('aN2', new THREE.Float32BufferAttribute(nrm2, 2));
  g.setIndex(idx);
  return g;
}

// ---------- front cap ----------
function buildCap(letters) {
  const geos = [];
  letters.forEach((L) => {
    const outers = L.contours.filter((c) => !c.hole);
    const holes = L.contours.filter((c) => c.hole);
    outers.forEach((o) => {
      const shape = new THREE.Shape(o.pts.map(([x, y]) => new THREE.Vector2(x, y)));
      holes.forEach((h) => {
        // assign hole to the outer that contains it (cheap bbox test)
        shape.holes.push(new THREE.Path(h.pts.map(([x, y]) => new THREE.Vector2(x, y))));
      });
      geos.push(new THREE.ShapeGeometry(shape));
    });
  });
  return mergeGeos(geos);
}

function mergeGeos(geos) {
  const pos = [], idx = [];
  let off = 0;
  geos.forEach((g) => {
    const p = g.attributes.position.array;
    for (let i = 0; i < p.length; i++) pos.push(p[i]);
    const ix = g.index ? g.index.array : [...Array(p.length / 3).keys()];
    for (let i = 0; i < ix.length; i++) idx.push(ix[i] + off);
    off += p.length / 3;
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  return g;
}

// ---------- contour rings (outline / inner refraction / outer halo) ----------
// a ring band between offsets o0..o1 (negative = inside ink, positive = outside).
function buildRing(letters, o0, o1) {
  const pos = [], v = [], idx = [], arc = [];
  let base = 0;
  letters.forEach((L) => L.contours.forEach((c) => {
    const pts = c.pts, n = pts.length;
    const nr = miterNormals(pts);
    for (let i = 0; i < n; i++) {
      const [x, y] = pts[i], [nx, ny] = nr[i];
      pos.push(x + nx * o0, y + ny * o0, 0, x + nx * o1, y + ny * o1, 0);
      v.push(0, 1); arc.push(i / n + L.index, i / n + L.index);
    }
    for (let i = 0; i < n; i++) {
      const a = base + i * 2, b = base + ((i + 1) % n) * 2;
      idx.push(a, b, b + 1, a, b + 1, a + 1);
    }
    base += n * 2;
  }));
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('aV', new THREE.Float32BufferAttribute(v, 1));
  g.setAttribute('aArc', new THREE.Float32BufferAttribute(arc, 1));
  g.setIndex(idx);
  return g;
}

export function createChromaType(word, opts = {}) {
  const { steps = 120, scale = 1 } = opts;
  const group = new THREE.Group();
  const common = {
    uLen: { value: 1500 }, uFan: { value: 0.55 }, uBack: { value: 260 }, uFwd: { value: 900 },
    uGrow: { value: 0.35 }, uWig: { value: 120 }, uTime: { value: 0 }, uReveal: { value: 1 },
    uCurl: { value: 0 }, uPx: { value: scale }, uHeat: { value: 1 }, uRimPow: { value: 1.2 }, uSideMix: { value: 0.5 }, uDebug: { value: 0 },
  };

  // Walls -------------------------------------------------------------
  const wallMat = new THREE.ShaderMaterial({
    uniforms: common,
    side: THREE.DoubleSide,
    vertexShader: /* glsl */ `
      ${SWEEP_GLSL}
      attribute float aU; attribute vec2 aN2;
      varying vec3 vN; varying vec3 vView; varying float vT; varying float vU; varying float vS; varying vec2 vWorld; varying float vRim; varying float vSide;
      void main(){
        float e = 0.004;
        vec3 p0 = sweep(position, aT);
        vec3 p1 = sweep(position, min(1.0, aT + e));
        vec3 pm = sweep(position, max(0.0, aT - e));
        vec3 tangT = normalize(p1 - pm);
        // screen-space optical model: a contour point is a silhouette (bright strand core)
        // when its normal is perpendicular to the projected sweep direction; face sheets stay dark.
        vec4 c0 = projectionMatrix * modelViewMatrix * vec4(p0, 1.0);
        vec4 c1 = projectionMatrix * modelViewMatrix * vec4(p1 + (p1 - pm) * step(0.999, aT), 1.0);
        vec4 cm = projectionMatrix * modelViewMatrix * vec4(pm, 1.0);
        vec2 sd = c1.xy / c1.w - cm.xy / cm.w;
        sd = length(sd) > 1e-6 ? normalize(sd) : vec2(0.0, -1.0);
        vec2 perpT = vec2(-sd.y, sd.x);
        vec4 cn = projectionMatrix * modelViewMatrix * vec4(p0 + vec3(aN2, 0.0) * 2.0, 1.0);
        vec2 sn = cn.xy / cn.w - c0.xy / c0.w;
        sn = length(sn) > 1e-7 ? normalize(sn) : vec2(1.0, 0.0);
        vRim = abs(dot(sn, perpT));
        vSide = dot(sn, perpT);
        vec4 mv = modelViewMatrix * vec4(p0, 1.0);
        vN = normalize(normalMatrix * vec3(aN2, 0.0));
        vView = mv.xyz; vT = aT; vU = aU; vS = aSeed; vWorld = p0.xy;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      ${NOISE_GLSL}
      ${CHROMA_GLSL}
      uniform float uTime; uniform float uPx; uniform float uHeat; uniform float uRimPow; uniform float uDebug;
      varying vec3 vN; varying vec3 vView; varying float vT; varying float vU; varying float vS; varying vec2 vWorld; varying float vRim; varying float vSide;
      void main(){
        vec3 r = vec3(vSide, vT, 0.0);
        // optical profile of each strand: dark body -> ultramarine -> red/orange -> gold -> cream core
        float rim = vRim;
        // slight dispersion wobble driven by reflected direction (chromatic refraction)
        float wob = 0.06 * sin(r.y * 7.0 + r.x * 4.0 + vS * 12.0 + vT * 5.0 - uTime * 0.4);
        float ang = degrees(acos(clamp(rim, 0.0, 1.0)));   // angle between contour tangent and sweep
        float x = clamp(pow(1.0 - clamp(ang / uRimPow, 0.0, 1.0), 1.6) + wob * 0.5, 0.0, 1.0);
        vec3 base = mix(INK, PETROL, 0.4 + 0.5 * fbm(vWorld * 0.004));
        vec3 col = base;
        col = mix(col, ULTRA * 1.8, smoothstep(0.12, 0.3, x));
        col = mix(col, RED * 1.1, smoothstep(0.38, 0.46, x));
        col = mix(col, ORANGE * 1.25, smoothstep(0.44, 0.54, x));
        col = mix(col, GOLD * 1.1, smoothstep(0.58, 0.7, x));
        float core = smoothstep(0.68, 0.84, x);
        // the core shifts along the depth: cream, then pale mint/blue blocks (reference)
        float blk = smoothstep(0.34, 0.35, vT) * smoothstep(0.43, 0.42, vT)
                  + smoothstep(0.62, 0.63, vT) * smoothstep(0.69, 0.68, vT);
        vec3 coreC = mix(CREAM * 1.1, mix(vec3(0.45, 0.62, 0.6), vec3(0.32, 0.48, 0.18), step(0.5, fract(vS * 3.7))), blk);
        col = mix(col, coreC, core);
        col *= uHeat;
        // fine longitudinal striation
        col *= 0.86 + 0.14 * sin(vU * 700.0 + vS * 40.0);
        // depth fade: strands dim in the middle, re-lit close to camera
        col *= mix(1.0, 0.7, smoothstep(0.1, 0.45, vT) * (1.0 - smoothstep(0.65, 1.0, vT)));
        // dithered transparency: face-on dark body is thin smoked glass, rims are solid
        float a = smoothstep(0.08, 0.24, x);
        a = max(a, 1.0 - smoothstep(0.0, 0.012, vT));
        float dth = hash12(gl_FragCoord.xy + vS * 31.0);
        if (dth > a) discard;
        // integrated grain
        float gr = hash12(gl_FragCoord.xy / uPx + fract(uTime) * 91.7);
        col *= 0.8 + 0.4 * gr;
        gl_FragColor = vec4(col, 1.0);
        if (uDebug > 0.5) gl_FragColor = vec4(vT, fract(vT * 10.0), x, 1.0);
      }`,
  });
  const walls = new THREE.Mesh(buildWalls(word.letters, steps, opts.holeStrands ?? true), wallMat);
  walls.renderOrder = 1;
  group.add(walls);

  // Front face ---------------------------------------------------------
  const capMat = new THREE.ShaderMaterial({
    uniforms: common,
    polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    vertexShader: /* glsl */ `varying vec2 vP; void main(){ vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);} `,
    fragmentShader: /* glsl */ `
      ${NOISE_GLSL}
      ${CHROMA_GLSL}
      uniform float uPx; uniform float uTime;
      varying vec2 vP;
      void main(){
        float f = fbm(vP * 0.006 + 3.1);
        vec3 c = mix(INK, PETROL * 1.35, f * 0.8);
        // faint reflected grid inside the face (polished dark lacquer)
        vec2 g = abs(fract(vP / 90.0) - 0.5);
        c += vec3(0.02, 0.05, 0.05) * smoothstep(0.485, 0.5, max(g.x, g.y));
        float gr = hash12(gl_FragCoord.xy / uPx + 13.0 + fract(uTime)*7.0);
        c *= 0.8 + 0.4 * gr;
        gl_FragColor = vec4(c, 1.0);
      }`,
  });
  // stencil: the cap marks the ink area so refraction rims stay inside / halo stays outside
  Object.assign(capMat, { stencilWrite: true, stencilRef: 1, stencilFunc: THREE.AlwaysStencilFunc, stencilZPass: THREE.ReplaceStencilOp });
  const cap = new THREE.Mesh(buildCap(word.letters), capMat);
  cap.position.z = 0.6;
  cap.renderOrder = 2;
  group.add(cap);

  // Inner refraction band (orange/red/blue inside the outline) ---------
  const innerMat = new THREE.ShaderMaterial({
    uniforms: common, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: /* glsl */ `attribute float aV; attribute float aArc; varying float vV; varying float vA; varying vec2 vP;
      void main(){ vV = aV; vA = aArc; vP = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0);} `,
    fragmentShader: /* glsl */ `
      ${NOISE_GLSL}
      ${CHROMA_GLSL}
      uniform float uPx; uniform float uTime; uniform float uHeat;
      varying float vV; varying float vA; varying vec2 vP;
      void main(){
        // vV: 0 at contour, 1 deep inside
        float w = vV;
        float flick = 0.55 + 0.45 * fbm(vec2(vA * 22.0, uTime * 0.3));
        vec3 c = mix(ORANGE * 1.2, RED * 1.05, smoothstep(0.2, 0.55, w));
        c = mix(c, ULTRA * 1.5, smoothstep(0.65, 1.0, w) * 0.8);
        // bands become thicker on lower half (light comes from below, like reference)
        float lower = smoothstep(120.0, -20.0, vP.y);
        float a = (1.0 - smoothstep(0.0, mix(0.35, 1.0, lower) * flick, w));
        a *= 0.85 * uHeat;
        float gr = hash12(gl_FragCoord.xy / uPx + 5.0);
        a *= 0.6 + 0.6 * gr;
        gl_FragColor = vec4(c, a);
      }`,
  });
  Object.assign(innerMat, { stencilWrite: true, stencilRef: 1, stencilFunc: THREE.EqualStencilFunc, stencilZPass: THREE.KeepStencilOp });
  const inner = new THREE.Mesh(buildRing(word.letters, -3.4, -15 * (opts.rimScale || 1)), innerMat);
  inner.position.z = 1.0; inner.renderOrder = 3;
  group.add(inner);

  // Outer halo (ultramarine/violet refraction outside the outline) -----
  const haloMat = new THREE.ShaderMaterial({
    uniforms: common, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
    vertexShader: innerMat.vertexShader,
    fragmentShader: /* glsl */ `
      ${NOISE_GLSL}
      ${CHROMA_GLSL}
      uniform float uPx; uniform float uTime; uniform float uHeat;
      varying float vV; varying float vA; varying vec2 vP;
      void main(){
        float a = pow(1.0 - vV, 2.6) * 0.38 * uHeat;
        vec3 c = mix(ULTRA * 2.2 + vec3(0.06, 0.0, 0.1), ULTRA, vV);
        a *= 0.5 + 0.5 * fbm(vec2(vA * 15.0, 2.0 + uTime*0.2));
        a *= 0.7 + 0.6 * hash12(gl_FragCoord.xy / uPx);
        gl_FragColor = vec4(c * a, 1.0);
      }`,
  });
  Object.assign(haloMat, { stencilWrite: true, stencilRef: 1, stencilFunc: THREE.NotEqualStencilFunc, stencilZPass: THREE.KeepStencilOp });
  const halo = new THREE.Mesh(buildRing(word.letters, 1.8, 10), haloMat);
  halo.position.z = 0.9; halo.renderOrder = 3;
  group.add(halo);

  // Pearl contour line ---------------------------------------------------
  const lineMat = new THREE.ShaderMaterial({
    uniforms: common, transparent: true, depthWrite: false, side: THREE.DoubleSide,
    vertexShader: innerMat.vertexShader,
    fragmentShader: /* glsl */ `
      ${NOISE_GLSL}
      ${CHROMA_GLSL}
      uniform float uPx;
      varying float vV; varying float vA;
      void main(){
        float a = smoothstep(0.0, 0.25, vV) * smoothstep(1.0, 0.75, vV);
        vec3 c = PEARL * 1.2;
        a *= 0.85 + 0.25 * hash12(gl_FragCoord.xy / uPx + 2.0);
        gl_FragColor = vec4(c, a);
      }`,
  });
  const line = new THREE.Mesh(buildRing(word.letters, -2.4 * (opts.lineScale || 1), 2.0 * (opts.lineScale || 1)), lineMat);
  line.position.z = 1.2; line.renderOrder = 4;
  group.add(line);

  return { group, uniforms: common };
}
