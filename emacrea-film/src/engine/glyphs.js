// Typographic geometry: real font outlines -> warped, resampled vector contours.
// Everything here is deterministic (seeded) so any frame can be re-rendered identically.
import opentype from '../../node_modules/opentype.js/dist/opentype.module.js';

export async function loadFont(url) {
  const buf = await (await fetch(url)).arrayBuffer();
  return opentype.parse(buf);
}

export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Flatten opentype path commands into polylines (y flipped to y-up).
function flatten(cmds) {
  const contours = [];
  let cur = null, px = 0, py = 0;
  const push = (x, y) => { cur.push([x, -y]); px = x; py = y; };
  for (const c of cmds) {
    if (c.type === 'M') { cur = []; contours.push(cur); push(c.x, c.y); }
    else if (c.type === 'L') push(c.x, c.y);
    else if (c.type === 'Q') {
      const n = Math.max(6, Math.ceil(Math.hypot(c.x - px, c.y - py) / 4));
      const x0 = px, y0 = py;
      for (let i = 1; i <= n; i++) {
        const t = i / n, u = 1 - t;
        push(u * u * x0 + 2 * u * t * c.x1 + t * t * c.x, u * u * y0 + 2 * u * t * c.y1 + t * t * c.y);
      }
    } else if (c.type === 'C') {
      const n = Math.max(8, Math.ceil(Math.hypot(c.x - px, c.y - py) / 4));
      const x0 = px, y0 = py;
      for (let i = 1; i <= n; i++) {
        const t = i / n, u = 1 - t;
        push(
          u * u * u * x0 + 3 * u * u * t * c.x1 + 3 * u * t * t * c.x2 + t * t * t * c.x,
          u * u * u * y0 + 3 * u * u * t * c.y1 + 3 * u * t * t * c.y2 + t * t * t * c.y,
        );
      }
    }
  }
  return contours
    .map((pts) => {
      const a = pts[0], b = pts[pts.length - 1];
      if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.01) pts.pop();
      return pts;
    })
    .filter((p) => p.length > 2);
}

// Uniform arc-length resampling (clean walls, stable shading).
function resample(pts, step) {
  const n = pts.length;
  const seg = [];
  let total = 0;
  for (let i = 0; i < n; i++) {
    const a = pts[i], b = pts[(i + 1) % n];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
    seg.push(l); total += l;
  }
  const count = Math.max(12, Math.round(total / step));
  const out = [];
  let i = 0, acc = 0;
  for (let k = 0; k < count; k++) {
    const d = (k / count) * total;
    while (acc + seg[i] < d) { acc += seg[i]; i = (i + 1) % n; }
    const t = seg[i] > 0 ? (d - acc) / seg[i] : 0;
    const a = pts[i], b = pts[(i + 1) % n];
    out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
  }
  return { pts: out, length: total };
}

export function signedArea(p) {
  let s = 0;
  for (let i = 0; i < p.length; i++) {
    const a = p[i], b = p[(i + 1) % p.length];
    s += a[0] * b[1] - b[0] * a[1];
  }
  return s / 2;
}

function inside(pt, poly) {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if (yi > pt[1] !== yj > pt[1] && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}

/**
 * Build a word as individually-deformed letters.
 * Each letter: { contours:[{pts, hole, length}], cx, cy, index }
 * `letterFx(i, rand)` returns per-letter deformation parameters.
 */
export function buildWord(font, text, opts) {
  const { size, tracking = 0, seed = 7, letterFx } = opts;
  const rand = mulberry32(seed);
  const scale = size / font.unitsPerEm;
  const glyphs = font.stringToGlyphs(text);
  let x = 0;
  const letters = [];
  glyphs.forEach((g, i) => {
    const path = g.getPath(x, 0, size);
    const raw = flatten(path.commands);
    const fx = letterFx ? letterFx(i, rand, text[i]) : {};
    const {
      sy = 1, sx = 1, rot = 0, dy = 0, dx = 0, shear = 0, swell = 0, swellFreq = 1, bend = 0,
    } = fx;
    // letter bbox
    let minx = Infinity, maxx = -Infinity, miny = Infinity, maxy = -Infinity;
    raw.flat().forEach(([px, py]) => {
      minx = Math.min(minx, px); maxx = Math.max(maxx, px);
      miny = Math.min(miny, py); maxy = Math.max(maxy, py);
    });
    const cx = (minx + maxx) / 2, cy = 0; // pivot on baseline
    const h = Math.max(1, maxy - miny), w = Math.max(1, maxx - minx);
    const cr = Math.cos(rot), sr = Math.sin(rot);
    // Individual curve modification: shear + sinusoidal swelling of stems + baseline bend.
    const warp = ([px, py]) => {
      let lx = px - cx, ly = py - cy;
      const ny = (py - miny) / h, nx = (px - minx) / w;
      lx += shear * ly;
      lx += swell * Math.sin(ny * Math.PI * swellFreq) * (nx - 0.5) * w * 0.25;
      ly += bend * Math.sin(nx * Math.PI) * h;
      lx *= sx; ly *= sy;
      return [cx + lx * cr - ly * sr + dx, cy + lx * sr + ly * cr + dy];
    };
    const warped = raw.map((c) => c.map(warp));
    const contours = warped.map((c) => resample(c, opts.step || 5));
    contours.forEach((c, k) => {
      let depth = 0;
      contours.forEach((o, j) => { if (j !== k && inside(c.pts[0], o.pts)) depth++; });
      c.hole = depth % 2 === 1;
      // Normalise orientation: outers CCW, holes CW (y-up) => (dy,-dx) is always outward from ink.
      const a = signedArea(c.pts);
      if ((!c.hole && a < 0) || (c.hole && a > 0)) c.pts.reverse();
    });
    letters.push({ contours, cx: cx + dx, cy: dy, index: i, char: text[i], width: w * sx, height: h * sy });
    x += g.advanceWidth * scale + tracking;
    if (i < glyphs.length - 1) x += font.getKerningValue(g, glyphs[i + 1]) * scale;
  });
  const width = x - tracking;
  // centre the word
  letters.forEach((L) => {
    L.contours.forEach((c) => c.pts.forEach((p) => { p[0] -= width / 2; }));
    L.cx -= width / 2;
  });
  return { letters, width };
}
