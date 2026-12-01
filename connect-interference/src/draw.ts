// Canvas renderer for scenes 02–07. drawFrame(ctx, f) is a pure function of f.
import {
  A2, A3, A4, A5, A6, A7, GRID_CW, GRID_LH, H, K, NAME1, NAME2, POPUPS, STAGES, W, gvis,
} from "./timeline";
import { C, Seg } from "./generators";
import { FOOTER, HEADER, Pane, Rect, activeFx, ensureEngine, layoutAt, paneVisFrame, isFrozen } from "./engine";
import { NOISE, Rng, hash, noiseChar, rnd } from "./rng";

export const MONO = "PlexMono";
export const LOGO_FONT = "ConnectLogo";

const COL = ["#D3242B", "#6F1419", "#FF3B3B", "#EAEAEA", "#8D8D8D", "#4B4B4B"];
const RED = COL[0];
const BORDER = "#363636";

const font = (ctx: CanvasRenderingContext2D, size: number, weight = 400) => {
  ctx.font = `${weight} ${size}px ${MONO}`;
};
const cwOf = (size: number) => size * 0.6;
const lhOf = (size: number) => Math.round(size * 1.28);
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

/** Draws a run of coloured segments; returns the number of characters drawn. */
const drawSegs = (
  ctx: CanvasRenderingContext2D,
  segs: Seg[],
  x: number,
  y: number,
  cw: number,
  lh: number,
  maxChars: number,
  shown: number,
  corrupt?: (col: number) => string | null,
) => {
  let col = 0;
  const limit = Math.min(maxChars, shown);
  for (const [text, c] of segs) {
    if (col >= limit) break;
    let t = text.slice(0, limit - col);
    if (corrupt) {
      let o = "";
      for (let k = 0; k < t.length; k++) o += corrupt(col + k) ?? t[k];
      t = o;
    }
    if (c === C.INV || c === C.INVW) {
      ctx.fillStyle = c === C.INV ? RED : COL[3];
      ctx.fillRect(x + col * cw, y - 1, t.length * cw, lh - 4);
      ctx.fillStyle = "#000";
    } else {
      ctx.fillStyle = COL[c];
    }
    ctx.fillText(t, x + col * cw, y);
    col += t.length;
  }
  return col;
};

const titleOnBorder = (ctx: CanvasRenderingContext2D, text: string, x: number, y: number, color = COL[4]) => {
  font(ctx, 20);
  const w = text.length * 12;
  ctx.fillStyle = "#000";
  ctx.fillRect(x - 4, y - 12, w + 8, 24);
  ctx.fillStyle = color;
  ctx.textBaseline = "middle";
  ctx.fillText(text, x, y + 1);
  ctx.textBaseline = "top";
};

// ───────────────────────────── panes ────────────────────────────────────────
const drawPane = (ctx: CanvasRenderingContext2D, p: Pane, r: Rect, g: number, chrome: boolean) => {
  const F = p.font;
  const cw = cwOf(F);
  const lh = lhOf(F);
  if (chrome) {
    ctx.strokeStyle = BORDER;
    ctx.lineWidth = 2;
    ctx.strokeRect(r.x, r.y, r.w, r.h);
  }
  const cleared = g >= p.clearAt;
  const pv = paneVisFrame(p, g);
  const frozen = pv !== g;
  if (chrome && !cleared) {
    const st = g >= p.stopAt ? "  [idle]" : frozen ? "  [not responding]" : "";
    titleOnBorder(ctx, ` ${p.id} :: ${p.title}${st} `, r.x + 24, r.y, frozen ? COL[2] : COL[4]);
  }
  if (cleared || pv < p.open) return;

  const padX = chrome ? cw * 0.8 : 24;
  const top = chrome ? r.y + 18 : 24;
  const rows = Math.max(1, Math.floor((r.h - (top - r.y) - 6) / lh));
  const cols = Math.max(1, Math.floor((r.w - padX * 2) / cw));

  const pos = p.pos[pv];
  const cur = Math.floor(pos);
  const frac = pos - cur;
  let base = 0;
  for (const c of p.clearIdx) if (c.f <= g) base = c.idx;
  const first = Math.max(base, cur - rows + 1);

  ctx.save();
  ctx.beginPath();
  ctx.rect(r.x + 2, r.y + 2, r.w - 4, r.h - 4);
  ctx.clip();
  font(ctx, F);
  ctx.textBaseline = "top";

  const fx = activeFx(p, g);
  let shift: { r0: number; r1: number; dx: number } | null = null;
  let corruptSeed = -1;
  let tear = -1;
  for (const e of fx) {
    const rr = new Rng(e.seed);
    if (e.type === "shift") {
      const r0 = rr.int(0, rows - 1);
      shift = { r0, r1: r0 + rr.int(2, Math.max(3, Math.floor(rows / 3))), dx: rr.int(-14, 14) * cw };
    } else if (e.type === "corrupt") corruptSeed = e.seed;
    else if (e.type === "tear") tear = rr.int(Math.floor(rows / 3), rows - 2);
  }
  const gk = Math.floor(pv / 2);

  for (let li = first; li <= cur && li < p.lines.length; li++) {
    const row = li - first;
    const L = p.lines[tear >= 0 && row > tear ? Math.max(base, li - 3) : li];
    const shown = li < cur ? L.len : Math.floor(L.len * frac);
    let x = r.x + padX;
    if (shift && row >= shift.r0 && row <= shift.r1) x += shift.dx;
    const y = top + row * lh;
    const corrupt =
      corruptSeed >= 0
        ? (c: number) => (rnd(corruptSeed, row, c, gk) < 0.22 ? noiseChar(corruptSeed, row, c, gk, 9) : null)
        : undefined;
    const n = drawSegs(ctx, L.segs, x, y, cw, lh, cols, shown, corrupt);
    if (li === cur && p.typing && g < p.stopAt) {
      const blinkOn = frozen ? Math.floor(g / 15) % 2 === 0 : true;
      if (blinkOn) {
        ctx.fillStyle = RED;
        ctx.fillRect(x + n * cw, y, cw, lh - 4);
      }
    }
  }
  ctx.restore();
};

// ───────────────────────────── chrome ───────────────────────────────────────
const clock = (f: number) => {
  const t = 4 * 3600 + 17 * 60 + 9 + f / 30;
  const z = (n: number, l = 2) => String(Math.floor(n)).padStart(l, "0");
  return `${z(t / 3600)}:${z((t / 60) % 60)}:${z(t % 60)}.${z((t * 1000) % 1000, 3)}`;
};

const drawChrome = (ctx: CanvasRenderingContext2D, g: number) => {
  font(ctx, 22);
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, W, HEADER);
  ctx.fillRect(0, H - FOOTER, W, FOOTER);
  ctx.fillStyle = BORDER;
  ctx.fillRect(0, HEADER - 2, W, 2);
  ctx.fillRect(0, H - FOOTER, W, 2);
  const cw = cwOf(22);
  const y = HEADER / 2 + 1;
  const phase = g < A3 ? "TRACE ATTACHED" : g < A4 ? "SCAN /CONFIDENTIAL" : g < A5 ? "DECODE IDENTITY_01 IDENTITY_02" : g < A6 ? "CONFLICT :: IDENTITY LOCKED" : "RESTRUCTURE 0x0001";
  const left: Seg[] = [
    [" tty/pts3  ", C.GRAY],
    ["node-07  ", C.GRAY],
    ["sess 0x7F3A  ", C.WHITE],
    ["uid ?  owner <unknown>  ", C.DARK],
    [":: ", C.DARK],
    [phase, g >= A5 && g < A6 ? C.HOT : C.RED],
  ];
  drawSegs(ctx, left, 8, y - 11, cw, 30, 400, 400);
  const right = `pid 0x7F3A  irq ${String(Math.floor(rnd(3, Math.floor(g / 7)) * 900 + 100))}  ${clock(g)} `;
  ctx.fillStyle = COL[4];
  ctx.fillText(right, W - right.length * cw - 8, y);

  const fy = H - FOOTER / 2 + 1;
  const tabs = ["0:trace", "1:mem", "2:bits", "3:src", "4:index", "5:enc", "6:klog", "7:lockmon"];
  const active = g < A3 ? 0 : g < A4 ? 4 : g < A6 ? 7 : 0;
  let x = 8;
  ctx.fillStyle = COL[5];
  ctx.fillText("[7f3a] ", x, fy);
  x += 7 * cw;
  tabs.forEach((t, i) => {
    ctx.fillStyle = i === active ? RED : COL[4];
    const s = t + (i === active ? "* " : "  ");
    ctx.fillText(s, x, fy);
    x += s.length * cw;
  });
  const fr = `buf 0x${(Math.floor(g * 37) & 0xffff).toString(16).toUpperCase().padStart(4, "0")}  ovf ${g >= A5 ? Math.floor((g - A5) / 9) : 0}  "node-07" `;
  ctx.fillStyle = COL[5];
  ctx.fillText(fr, W - fr.length * cw - 8, fy);
  ctx.textBaseline = "top";
};

// ───────────────────────────── system message boxes ─────────────────────────
const drawBox = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  title: string,
  msg: string,
  detail: string,
  color: string,
  msgColor: string,
) => {
  const cw = cwOf(24);
  const wChars = Math.max(msg.length * 1.25 + 4, detail.length + 4, title.length + 6);
  const w = Math.round(wChars * cw);
  const h = 150;
  ctx.fillStyle = "#000";
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, w, h);
  titleOnBorder(ctx, ` ${title} `, x + 18, y, COL[4]);
  font(ctx, 30, 600);
  ctx.fillStyle = msgColor;
  ctx.textBaseline = "top";
  ctx.fillText(msg, x + 2 * cw, y + 34);
  font(ctx, 22);
  ctx.fillStyle = COL[4];
  ctx.fillText(detail, x + 2 * cw, y + 92);
};

const drawPopups = (ctx: CanvasRenderingContext2D, g: number) => {
  for (const p of POPUPS) {
    if (g < p.a || g >= p.b) continue;
    const age = g - p.a;
    if (age < 6 && age % 3 === 2) continue; // stutter on appearance
    drawBox(ctx, Math.round(p.col * GRID_CW), Math.round(p.row * GRID_LH), p.title, p.msg, `${p.code}  ref 0x7F3A`, COL[2], COL[2]);
  }
};

// ───────────────────────────── directory window (end of scene 03) ───────────
const DIR_LINES: Seg[][] = [
  [["$ ", C.WHITE], ["ls -la /CONFIDENTIAL/PROJECT_RESTRICTED/", C.WHITE]],
  [["total 136", C.GRAY]],
  [["drwx------  2  sys  sys    4096  ", C.GRAY], [".", C.RED]],
  [["drwx------  9  sys  sys    4096  ", C.GRAY], ["..", C.RED]],
  [["-r--------  1  ???  ???   65536  ", C.GRAY], ["IDENTITY_01", C.WHITE], ["        [ENCODED]", C.HOT]],
  [["-r--------  1  ???  ???   65536  ", C.GRAY], ["IDENTITY_02", C.WHITE], ["        [ENCODED]", C.HOT]],
  [["-r--------  1  sys  sys     512  ", C.GRAY], [".manifest", C.DIM], ["          [CORRUPT]", C.DIM]],
  [["", C.GRAY]],
  [["STATUS: ", C.GRAY], [" UNLOCKED ", C.INVW], ["   entries: 2   owner: <unknown>", C.GRAY]],
  [["", C.GRAY]],
  [["$ ", C.WHITE], ["head --bytes 96 IDENTITY_01 | xxd", C.WHITE]],
];

const drawDirWindow = (ctx: CanvasRenderingContext2D, g: number) => {
  const t = g - K.dirWindow;
  if (t < 0 || g >= A4 + 20) return;
  const full: Rect = { x: Math.round(0.235 * W), y: Math.round(0.16 * H), w: Math.round(0.37 * W), h: Math.round(0.5 * H) };
  const steps = clamp(t / 9);
  const h = Math.max(60, Math.round((full.h * Math.ceil(steps * 6)) / 6));
  ctx.fillStyle = "#000";
  ctx.fillRect(full.x, full.y, full.w, h);
  ctx.strokeStyle = COL[3];
  ctx.lineWidth = 2;
  ctx.strokeRect(full.x, full.y, full.w, h);
  titleOnBorder(ctx, " PROJECT_RESTRICTED/ :: expanded :: 2 entries ", full.x + 24, full.y, COL[3]);
  if (t < 9) return;
  ctx.save();
  ctx.beginPath();
  ctx.rect(full.x + 2, full.y + 2, full.w - 4, h - 4);
  ctx.clip();
  font(ctx, 28);
  ctx.textBaseline = "top";
  const cw = cwOf(28);
  const lh = lhOf(28) + 4;
  let y = full.y + 30;
  const tt = t - 9;
  const all: Seg[][] = [...DIR_LINES];
  const r = new Rng(4242);
  for (let i = 0; i < 12; i++) {
    const segs: Seg[] = [[`${(i * 16).toString(16).padStart(8, "0")}: `, C.GRAY]];
    let s = "";
    for (let k = 0; k < 8; k++) s += r.int(0, 65535).toString(16).padStart(4, "0") + " ";
    segs.push([s, C.RED]);
    all.push(segs);
  }
  all.forEach((segs, i) => {
    const start = i < 1 ? 0 : 22 + i * 4;
    if (tt < start) return;
    const len = segs.reduce((n, s) => n + s[0].length, 0);
    const shown = i === 0 ? Math.floor((tt - start) * 2.2) : Math.floor((tt - start) * 18);
    drawSegs(ctx, segs, full.x + 2 * cw, y, cw, lh, 200, Math.min(len, shown));
    y += lh;
  });
  ctx.restore();
};

// ───────────────────────────── identity windows ─────────────────────────────
const ID_W = Math.round(0.43 * W);
const ID_H = Math.round(0.6 * H);
const ID_Y = Math.round(0.2 * H);
const HOME: Rect[] = [
  { x: Math.round(0.035 * W), y: ID_Y, w: ID_W, h: ID_H },
  { x: W - Math.round(0.035 * W) - ID_W, y: ID_Y, w: ID_W, h: ID_H },
];
const CENTER: Rect = { x: Math.round((W - 0.42 * W) / 2), y: Math.round((H - 0.5 * H) / 2), w: Math.round(0.42 * W), h: Math.round(0.5 * H) };

const lerpRect = (a: Rect, b: Rect, t: number): Rect => {
  const q = (v: number) => Math.round(v / 12) * 12;
  return { x: q(a.x + (b.x - a.x) * t), y: q(a.y + (b.y - a.y) * t), w: q(a.w + (b.w - a.w) * t), h: q(a.h + (b.h - a.h) * t) };
};

const cipherGrid = (ctx: CanvasRenderingContext2D, r: Rect, g: number, seed: number, active: boolean) => {
  const F = 20;
  const cw = cwOf(F);
  const lh = 25;
  const x0 = r.x + 18;
  const y0 = r.y + 22;
  const cols = Math.floor((r.w - 36) / cw);
  const rows = Math.floor((r.h - 34) / lh);
  font(ctx, F);
  ctx.textBaseline = "top";
  const rowText = (row: number, e: number) => {
    const rr = new Rng(hash(seed, row, e));
    let s = "";
    while (s.length < cols) {
      const t = rr.next();
      s += t < 0.6 ? rr.int(0, 65535).toString(16).toUpperCase().padStart(4, "0") + " " : t < 0.85 ? NOISE[rr.int(0, NOISE.length - 1)] + NOISE[rr.int(0, NOISE.length - 1)] + " " : "0x" + rr.int(0, 255).toString(16).toUpperCase().padStart(2, "0") + " ";
    }
    return s.slice(0, cols);
  };
  for (let row = 0; row < rows; row++) {
    const period = 40 + Math.floor(rnd(seed, row) * 90);
    const off = Math.floor(rnd(seed, row, 2) * period);
    const gg = active ? g : Math.min(g, K.stopStart + 100);
    const e = Math.floor((gg + off) / period);
    const head = Math.floor((((gg + off) % period) / period) * 1.6 * cols);
    const now = rowText(row, e);
    const prev = rowText(row, e - 1);
    const s = now.slice(0, head) + prev.slice(head);
    ctx.fillStyle = rnd(seed, row, 3) < 0.25 ? COL[1] : COL[0];
    ctx.fillText(s, x0, y0 + row * lh);
    if (head < cols && head > 0 && active) {
      ctx.fillStyle = COL[3];
      ctx.fillText(s[head] ?? "", x0 + head * cw, y0 + row * lh);
    }
  }
};

type Glyph = { ch: string; color: string };

const resolveName = (name: string, g: number, d0: number, d1: number, seed: number): Glyph[] => {
  const out: Glyph[] = [];
  const n = name.length;
  for (let k = 0; k < n; k++) {
    const rk = d0 + (k / n) * 0.65 * (d1 - d0) + rnd(seed, k) * 0.35 * (d1 - d0);
    if (g >= rk) {
      out.push({ ch: name[k], color: COL[3] });
      continue;
    }
    const u = clamp((g - d0) / Math.max(1, rk - d0));
    const set = u < 0.35 ? "#$&*+=?@<>/\\|~^:;!{}[]" : u < 0.7 ? "0123456789" : "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    const ch = set[Math.floor(rnd(seed, k, Math.floor(g / 2)) * set.length)];
    out.push({ ch, color: g < d0 ? COL[1] : COL[0] });
  }
  return out;
};

const failName = (glyphs: Glyph[], g: number, seed: number, p: number): Glyph[] =>
  glyphs.map((gl, k) => {
    const v = rnd(seed, k, Math.floor(g / 2), 5);
    if (v < p * 0.6) return { ch: noiseChar(seed, k, g), color: COL[2] };
    if (v < p) return { ch: " ", color: COL[3] };
    return gl;
  });

const drawGlyphs = (ctx: CanvasRenderingContext2D, glyphs: Glyph[], cx: number, cy: number, size: number, weight = 600, dx = 0) => {
  const cw = cwOf(size);
  const x0 = Math.round(cx - (glyphs.length * cw) / 2) + dx;
  font(ctx, size, weight);
  ctx.textBaseline = "middle";
  glyphs.forEach((gl, k) => {
    ctx.fillStyle = gl.color;
    ctx.fillText(gl.ch, x0 + k * cw, cy);
  });
  ctx.textBaseline = "top";
  return { x0, w: glyphs.length * cw };
};

const drawIdWindow = (ctx: CanvasRenderingContext2D, which: 0 | 1, g: number, r: Rect, glyphs: Glyph[], state: string, extras?: (field: Rect) => void) => {
  const name = which === 0 ? "IDENTITY_01" : "IDENTITY_02";
  ctx.fillStyle = "#000";
  ctx.fillRect(r.x, r.y, r.w, r.h);
  ctx.save();
  ctx.beginPath();
  ctx.rect(r.x + 2, r.y + 2, r.w - 4, r.h - 4);
  ctx.clip();
  cipherGrid(ctx, r, g, 100 + which, true);
  // field
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const fw = Math.max(glyphs.length, 13) * cwOf(96) + 120;
  const field: Rect = { x: Math.round(cx - fw / 2), y: Math.round(cy - 150), w: Math.round(fw), h: 300 };
  ctx.fillStyle = "#000";
  ctx.fillRect(field.x - 24, field.y - 25, field.w + 48, field.h + 140);
  ctx.strokeStyle = "#3E3E3E";
  ctx.lineWidth = 2;
  ctx.strokeRect(field.x, field.y, field.w, field.h);
  font(ctx, 24);
  ctx.textBaseline = "top";
  ctx.fillStyle = COL[4];
  ctx.fillText(`FIELD 0x0${which + 1} :: NAME`, field.x + 24, field.y + 22);
  ctx.fillStyle = COL[5];
  ctx.fillText(`len ${String(glyphs.length).padStart(2, "0")}  enc xor/0x5A`, field.x + field.w - 24 - 26 * cwOf(24), field.y + 22);
  drawGlyphs(ctx, glyphs, cx, cy + 6, 96, 600);
  font(ctx, 24);
  ctx.textBaseline = "top";
  ctx.fillStyle = COL[4];
  ctx.fillText("STATE  ", field.x + 24, field.y + field.h - 50);
  ctx.fillStyle = state === "DECODED" ? COL[3] : COL[2];
  ctx.fillText(state, field.x + 24 + 7 * cwOf(24), field.y + field.h - 50);
  extras?.(field);
  ctx.restore();
  ctx.strokeStyle = RED;
  ctx.lineWidth = 2;
  ctx.strokeRect(r.x, r.y, r.w, r.h);
  titleOnBorder(ctx, ` ${name} :: /CONFIDENTIAL/PROJECT_RESTRICTED/${name} :: 65536 B :: ENC `, r.x + 24, r.y, COL[3]);
};

const drawX = (ctx: CanvasRenderingContext2D, field: Rect, g: number, t0: number) => {
  const t = g - t0;
  if (t < 0) return;
  const inset = 14;
  const a1 = clamp(t / 6);
  const a2 = clamp((t - 7) / 6);
  ctx.strokeStyle = "#E3242B";
  ctx.lineWidth = 16;
  ctx.lineCap = "butt";
  const L = (x0: number, y0: number, x1: number, y1: number, a: number) => {
    if (a <= 0) return;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x0 + (x1 - x0) * a, y0 + (y1 - y0) * a);
    ctx.stroke();
  };
  L(field.x + inset, field.y + inset, field.x + field.w - inset, field.y + field.h - inset, a1);
  L(field.x + field.w - inset, field.y + inset, field.x + inset, field.y + field.h - inset, a2);
};

const drawBlocked = (ctx: CanvasRenderingContext2D, field: Rect, g: number, t0: number) => {
  const t = g - t0;
  if (t < 0) return;
  const s = "BLOCKED";
  const n = Math.min(s.length, Math.floor(t / 1.5) + 1);
  const size = 64;
  const cw = cwOf(size);
  const x0 = Math.round(field.x + field.w / 2 - (s.length * cw) / 2);
  const y = field.y + field.h + 30;
  font(ctx, size, 600);
  ctx.textBaseline = "top";
  ctx.fillStyle = "#E3242B";
  ctx.fillText(s.slice(0, n), x0, y);
  if (n < s.length || Math.floor(g / 15) % 2 === 0) {
    ctx.fillRect(x0 + n * cw + 6, y + 2, cw * 0.9, size * 1.05);
  }
};

const drawIdentities = (ctx: CanvasRenderingContext2D, g: number) => {
  if (g < K.idWindows || g >= A6) return;
  const open = clamp((g - K.idWindows) / 8);
  const names = [NAME1, NAME2];
  const dec = [K.decode1, K.decode2];
  const xs = [K.x1, K.x2];
  const bl = [K.blocked1, K.blocked2];
  ([0, 1] as const).forEach((i) => {
    const home = HOME[i];
    const r: Rect = open < 1 ? { ...home, h: Math.max(60, Math.round((home.h * Math.ceil(open * 4)) / 4)) } : home;
    if (open < 1) {
      ctx.fillStyle = "#000";
      ctx.fillRect(r.x, r.y, r.w, r.h);
      ctx.strokeStyle = RED;
      ctx.lineWidth = 2;
      ctx.strokeRect(r.x, r.y, r.w, r.h);
      return;
    }
    let glyphs = resolveName(names[i], g, dec[i][0], dec[i][1], 300 + i);
    let state = g < dec[i][0] ? "ENCODED" : g < dec[i][1] ? "DECODING" : "DECODED";
    if (g >= K.nameFail) {
      const p = 0.03 + 0.22 * clamp((g - K.nameFail) / 555);
      glyphs = failName(glyphs, g, 400 + i, p).map((gl) => (g >= xs[i] && gl.color === COL[3] ? { ...gl, color: "#BDBDBD" } : gl));
      state = g >= bl[i] ? "BLOCKED" : "CONFLICT";
    }
    const jitterDx = g >= K.nameFail && rnd(i, Math.floor(g / 3), 8) < 0.08 ? Math.round((rnd(i, g) - 0.5) * 4) * 58 : 0;
    drawIdWindow(ctx, i, g, r, glyphs, state, (field) => {
      if (jitterDx) {
        ctx.fillStyle = "#000";
        ctx.fillRect(field.x + 4, field.y + 70, field.w - 8, 170);
        drawGlyphs(ctx, glyphs, field.x + field.w / 2 + 6, field.y + field.h / 2 + 6, 96, 600, jitterDx);
      }
      drawX(ctx, field, g, xs[i]);
      drawBlocked(ctx, field, g, bl[i]);
    });
  });
};

// ───────────────────────────── scene 06: restructure ────────────────────────
const scene6Name = (name: string, g: number, seed: number): Glyph[] => {
  const [c0, c1] = K.converge;
  const out: Glyph[] = [];
  const keep = g < c0 + 110 ? name.length : Math.max(0, Math.round(name.length * (1 - clamp((g - c0 - 110) / (c1 - 10 - c0 - 110)))));
  for (let k = 0; k < keep; k++) {
    const swap = c0 + k * 4 + rnd(seed, k) * 24;
    if (g >= swap) {
      out.push({ ch: "0123456789ABCDEF"[Math.floor(rnd(seed, k, Math.floor(g / 3)) * 16)], color: COL[1] });
    } else if (rnd(seed, k, Math.floor(g / 3)) < 0.3) {
      out.push({ ch: name[k], color: COL[4] });
    } else {
      out.push({ ch: noiseChar(seed, k, Math.floor(g / 3)), color: COL[0] });
    }
  }
  return out;
};

const stageGlyphs = (g: number): Glyph[] => {
  const st = K.stages;
  if (g < st[0]) return [];
  let s = 0;
  for (let i = 0; i < st.length; i++) if (g >= st[i]) s = i;
  const cur = STAGES[s];
  const white = s === STAGES.length - 1;
  const out: Glyph[] = [];
  if (s === 0) {
    for (let k = 0; k < cur.length; k++) {
      const at = st[0] + k * 3;
      if (g < at) break;
      out.push({ ch: g < at + 2 ? noiseChar(7, k, g) : cur[k], color: COL[0] });
    }
    return out;
  }
  const prev = STAGES[s - 1];
  const n = Math.max(prev.length, cur.length);
  for (let k = 0; k < n; k++) {
    const t = st[s] + Math.floor(rnd(s, k, 11) * 24);
    if (g < t - 6) {
      if (k < prev.length) out.push({ ch: prev[k], color: COL[0] });
    } else if (g < t) {
      out.push({ ch: noiseChar(s, k, g), color: COL[2] });
    } else if (k < cur.length) {
      out.push({ ch: cur[k], color: white ? COL[3] : COL[0] });
    }
  }
  return out;
};

const drawRestructure = (ctx: CanvasRenderingContext2D, g: number) => {
  if (g < K.idReappear || g >= K.monoOff) return;
  const [c0, c1] = K.converge;
  if (g < K.merged) {
    const t = clamp((g - c0) / (c1 - c0));
    const tq = Math.floor(Math.pow(t, 0.8) * 20) / 20;
    ([0, 1] as const).forEach((i) => {
      const r = lerpRect(HOME[i], CENTER, tq);
      const glyphs = scene6Name(i === 0 ? NAME1 : NAME2, g, 500 + i);
      drawIdWindow(ctx, i, g, r, glyphs, g < c0 ? "ENCODED" : "RESTRUCTURING");
    });
    return;
  }
  // merged object
  const r = CENTER;
  const frameOn = g < K.frameOff;
  const glyphs = stageGlyphs(g);
  const cx = W / 2;
  const cy = H / 2;
  if (frameOn) {
    ctx.fillStyle = "#000";
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.save();
    ctx.beginPath();
    ctx.rect(r.x + 2, r.y + 2, r.w - 4, r.h - 4);
    ctx.clip();
    if (g < A7 + 100) cipherGrid(ctx, r, g, 777, g < A7);
    const fw = 8 * cwOf(150) + 160;
    const field: Rect = { x: Math.round(cx - fw / 2), y: Math.round(cy - 170), w: Math.round(fw), h: 340 };
    ctx.fillStyle = "#000";
    ctx.fillRect(field.x - 24, field.y - 25, field.w + 48, field.h + 50);
    if (g < A7 + 60) {
      ctx.strokeStyle = "#3E3E3E";
      ctx.lineWidth = 2;
      ctx.strokeRect(field.x, field.y, field.w, field.h);
      font(ctx, 24);
      ctx.textBaseline = "top";
      ctx.fillStyle = COL[4];
      ctx.fillText("OBJ 0x0001 :: FIELD NAME", field.x + 24, field.y + 20);
      ctx.fillText("STATE  ", field.x + 24, field.y + field.h - 46);
      const resolved = g >= K.stages[4] + 30;
      ctx.fillStyle = resolved ? COL[3] : COL[2];
      ctx.fillText(resolved ? "RESOLVED" : "RESTRUCTURING", field.x + 24 + 7 * cwOf(24), field.y + field.h - 46);
    }
    ctx.restore();
    if (g < A7 + 100) {
      ctx.strokeStyle = RED;
      ctx.lineWidth = 2;
      ctx.strokeRect(r.x, r.y, r.w, r.h);
      titleOnBorder(ctx, " OBJ 0x0001 :: IDENTITY_01 + IDENTITY_02 :: RESTRUCTURED ", r.x + 24, r.y, COL[3]);
    }
  }
  // the word itself — last characters still misplaced until corrected
  let gl = glyphs;
  let lastDy = 0;
  if (g >= K.stages[4] + 30) {
    const [k0, k1] = K.correct;
    gl = glyphs.map((x, k) => {
      if (k < 5) return x;
      if (g < k0) return { ch: x.ch, color: COL[0] };
      if (g < k1) return { ch: Math.floor(g / 2) % 3 === 0 ? noiseChar(k, g) : x.ch, color: COL[2] };
      return { ch: x.ch, color: COL[3] };
    });
    lastDy = g < K.correct[1] ? 7 : 0;
  }
  const size = 150;
  const cw = cwOf(size);
  const x0 = Math.round(cx - (Math.max(gl.length, 7) * cw) / 2);
  font(ctx, size, 600);
  ctx.textBaseline = "middle";
  gl.forEach((x, k) => {
    ctx.fillStyle = x.color;
    const dy = k >= 5 ? lastDy : 0;
    const dx = k >= 5 && lastDy ? 5 : 0;
    ctx.fillText(x.ch, x0 + k * cw + dx, cy + dy);
  });
  ctx.textBaseline = "top";
  if (g < K.cursorOff && (Math.floor(g / 15) % 2 === 0 || g < K.stages[4])) {
    ctx.fillStyle = RED;
    ctx.fillRect(x0 + gl.length * cw + 10, cy - size * 0.55, cw * 0.85, size * 1.1);
  }
};

// ───────────────────────────── logo ─────────────────────────────────────────
export const drawLogo = (ctx: CanvasRenderingContext2D, g: number) => {
  const t = g - K.logoOn;
  const text = "CONNECT";
  const size = 300;
  ctx.font = `700 ${size}px ${LOGO_FONT}`;
  ctx.textBaseline = "middle";
  const track = size * 0.14;
  const widths = [...text].map((c) => ctx.measureText(c).width);
  const total = widths.reduce((a, b) => a + b, 0) + track * (text.length - 1);
  let x = W / 2 - total / 2;
  const y = H / 2 + 6;
  ctx.fillStyle = "#F4F4F4";
  [...text].forEach((c, i) => {
    // two-frame digital settle on the very first frames of the reveal
    const off = t < 2 ? Math.round((rnd(i, t, 31) - 0.5) * 40) : 0;
    ctx.fillText(c, x + off, y);
    x += widths[i] + track;
  });
  // thin red rule — the only trace of the interface left behind
  if (t >= 2) {
    ctx.fillStyle = "#D3242B";
    ctx.fillRect(W / 2 - 60, y + size * 0.52, 120, 6);
  }
  ctx.textBaseline = "top";
};

// ───────────────────────────── frame ────────────────────────────────────────
export const drawFrame = (ctx: CanvasRenderingContext2D, f: number, logoImage: CanvasImageSource | null) => {
  ensureEngine();
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, W, H);
  if (f < A2) return;
  const g = gvis(f);
  ctx.textBaseline = "top";

  if (g >= K.logoOn && g < K.logoOff) {
    if (logoImage) {
      const img = logoImage as HTMLImageElement;
      const s = Math.min((W * 0.5) / img.width, (H * 0.35) / img.height);
      ctx.drawImage(img, W / 2 - (img.width * s) / 2, H / 2 - (img.height * s) / 2, img.width * s, img.height * s);
    } else drawLogo(ctx, g);
    return;
  }
  if (g >= K.monoOff) return;

  // lone cursor before the first line
  if (g < K.firstLine) {
    if (g >= K.cursorOn && Math.floor((g - K.cursorOn) / 13) % 2 === 0) {
      ctx.fillStyle = RED;
      ctx.fillRect(24, 24, cwOf(24), 26);
    }
    return;
  }

  const { chrome, rects } = layoutAt(g);
  const chromeOn = chrome && g < K.chromeOff;
  for (const [p, r] of rects) drawPane(ctx, p, r, g, chromeOn);
  if (chromeOn) drawChrome(ctx, g);

  drawDirWindow(ctx, g);
  if (g >= K.unlocked && g < K.dirWindow + 12) {
    const x = Math.round(0.3 * W);
    const y = Math.round(0.3 * H);
    if (!(g - K.unlocked < 4 && (g - K.unlocked) % 2 === 1))
      drawBox(ctx, x, y, "sysmsg :: pid 0x7F3A", "FILE UNLOCKED", "/CONFIDENTIAL/PROJECT_RESTRICTED  :: 2 entries", COL[3], COL[3]);
  }
  drawIdentities(ctx, g);
  drawRestructure(ctx, g);
  drawPopups(ctx, g);
};

export { isFrozen };
