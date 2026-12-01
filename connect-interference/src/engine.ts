// Terminal-pane simulation. Each pane is an independent stream that "types"
// lines at its own irregular speed. State is precomputed once per worker for
// every frame of the film, so each frame is a pure function of its number.
import { A2, A3, A4, A5, A6, A7, H, K, TOTAL, W, Interval } from "./timeline";
import { C, GEN, Kind, Line, Seg, lineOf } from "./generators";
import { Rng, hash, rnd } from "./rng";

export type FX = { a: number; b: number; type: "freeze" | "shift" | "corrupt" | "tear"; seed: number };

export type Pane = {
  id: string;
  kind: Kind;
  font: number;
  speed: number;
  open: number;
  title: string;
  /** extra speed shaping */
  env?: (f: number) => number;
  injects: { f: number; line: Line }[];
  fx: FX[];
  clears: number[];
  stopAt: number;
  clearAt: number;
  // precomputed
  lines: Line[];
  pos: Float64Array;
  clearIdx: { f: number; idx: number }[];
  typing: boolean;
};

const seg = (t: string, c: number): Seg => [t, c];

const P = (
  id: string,
  kind: Kind,
  font: number,
  speed: number,
  open: number,
  title: string,
  env?: (f: number) => number,
): Pane => ({
  id,
  kind,
  font,
  speed,
  open,
  title,
  env,
  injects: [],
  fx: [],
  clears: [],
  stopAt: TOTAL,
  clearAt: TOTAL,
  lines: [],
  pos: new Float64Array(0),
  clearIdx: [],
  typing: kind === "code" || kind === "main" || kind === "mon",
});

const ramp = (f: number, a: number, b: number) => Math.max(0, Math.min(1, (f - a) / (b - a)));

// ───────────────────────────── pane roster ──────────────────────────────────
export const PANES: Pane[] = [
  P("trace", "main", 24, 11, K.firstLine, "trace 0x7F3A --raw", (f) => {
    if (f < K.firstLine + 90) return 0.6 / 11; // the first line, typed at hand speed
    return 0.12 + 0.88 * Math.pow(ramp(f, K.firstLine + 90, K.headerOn + 40), 1.6);
  }),
  P("mem", "hex", 20, 12, K.headerOn, "dump /dev/mem 0x7f3a0000"),
  P("bits", "bin", 20, 13, K.headerOn + 25, "raw stream :: ch.03"),
  P("src", "code", 24, 3.6, K.headerOn + 45, "obj_resolve.c :: ln ?"),
  P("index", "fs", 24, 7, K.headerOn + 60, "fs walk :: /", (f) => {
    // pauses where the restricted directory is found
    if (f >= K.restrictedFound && f < K.restrictedFound + 95) return 0.04;
    return 1;
  }),
  P("enc", "b64", 20, 12, K.headerOn + 72, "enc buffer :: blk 0x00A4"),
  P("sched", "proc", 20, 9, K.headerOn + 84, "proc :: unknown owner"),
  P("klog", "err", 24, 5, K.headerOn + 96, "klog :: tail"),
  P("lockmon", "mon", 24, 1.2, K.monitorOn, "lock monitor :: PROJECT_RESTRICTED"),
  P("x1", "aux", 20, 14, A5 + 120, "seg 0x0412 :: overflow"),
  P("x2", "aux", 20, 18, A5 + 210, "ent_trace :: id conflict"),
  P("x3", "aux", 24, 14, A5 + 300, "obj_map :: ???"),
  P("x4", "aux", 20, 12, A5 + 400, "sig_chk :: fail"),
];
export const PANE = Object.fromEntries(PANES.map((p) => [p.id, p])) as Record<string, Pane>;

// ───────────────────────────── layouts ──────────────────────────────────────
export const HEADER = 38;
export const FOOTER = 38;
type Frac = [number, number, number, number];
type Layout = { f: number; chrome: boolean; rects: Record<string, Frac> };

const FULL: Record<string, Frac> = {
  mem: [0, 0, 0.22, 0.56],
  bits: [0, 0.56, 0.22, 1],
  trace: [0.22, 0, 0.62, 0.66],
  src: [0.22, 0.66, 0.62, 1],
  index: [0.62, 0, 1, 0.4],
  enc: [0.62, 0.4, 0.82, 0.7],
  sched: [0.82, 0.4, 1, 0.7],
  klog: [0.62, 0.7, 1, 1],
};
const SPLIT: Record<string, Frac> = {
  mem: [0, 0, 0.25, 0.3],
  trace: [0.25, 0, 0.5, 0.3],
  bits: [0, 0.3, 0.12, 1],
  src: [0.12, 0.3, 0.5, 1],
  enc: [0.5, 0, 0.75, 0.3],
  index: [0.75, 0, 1, 0.3],
  lockmon: [0.88, 0.3, 1, 1],
  klog: [0.5, 0.3, 0.88, 1],
};
const SPLIT5: Record<string, Frac> = {
  ...SPLIT,
};

export const LAYOUTS: Layout[] = [
  { f: A2, chrome: false, rects: { trace: [0, 0, 1, 1] } },
  { f: K.headerOn, chrome: true, rects: { trace: [0, 0, 0.6, 1], mem: [0.6, 0, 1, 1] } },
  { f: K.headerOn + 25, chrome: true, rects: { trace: [0, 0, 0.6, 1], mem: [0.6, 0, 1, 0.55], bits: [0.6, 0.55, 1, 1] } },
  {
    f: K.headerOn + 45,
    chrome: true,
    rects: { mem: [0, 0, 0.22, 1], trace: [0.22, 0, 0.62, 0.66], src: [0.22, 0.66, 0.62, 1], bits: [0.62, 0, 1, 1] },
  },
  {
    f: K.headerOn + 60,
    chrome: true,
    rects: { mem: FULL.mem, bits: FULL.bits, trace: FULL.trace, src: FULL.src, index: [0.62, 0, 1, 1] },
  },
  {
    f: K.headerOn + 72,
    chrome: true,
    rects: { mem: FULL.mem, bits: FULL.bits, trace: FULL.trace, src: FULL.src, index: FULL.index, enc: [0.62, 0.4, 1, 1] },
  },
  {
    f: K.headerOn + 84,
    chrome: true,
    rects: { mem: FULL.mem, bits: FULL.bits, trace: FULL.trace, src: FULL.src, index: FULL.index, enc: [0.62, 0.4, 0.82, 1], sched: [0.82, 0.4, 1, 1] },
  },
  { f: K.headerOn + 96, chrome: true, rects: FULL },
  { f: K.monitorOn, chrome: true, rects: { ...FULL, lockmon: FULL.sched, sched: [0, 0, 0, 0] } },
  { f: A4, chrome: true, rects: SPLIT },
  { f: A5 + 120, chrome: true, rects: { ...SPLIT5, x1: [0.25, 0, 0.5, 0.22] } },
  { f: A5 + 210, chrome: true, rects: { ...SPLIT5, x1: [0.25, 0, 0.5, 0.22], x2: [0.5, 0.78, 0.88, 1] } },
  { f: A5 + 300, chrome: true, rects: { ...SPLIT5, x1: [0.25, 0, 0.5, 0.22], x2: [0.5, 0.78, 0.88, 1], x3: [0, 0.74, 0.3, 1] } },
  {
    f: A5 + 400,
    chrome: true,
    rects: { ...SPLIT5, x1: [0.25, 0, 0.5, 0.22], x2: [0.5, 0.78, 0.88, 1], x3: [0, 0.74, 0.3, 1], x4: [0.5, 0, 0.72, 0.2] },
  },
  { f: A6, chrome: true, rects: FULL },
];

export type Rect = { x: number; y: number; w: number; h: number };
export const layoutAt = (f: number): { chrome: boolean; rects: [Pane, Rect][] } => {
  let L = LAYOUTS[0];
  for (const l of LAYOUTS) if (l.f <= f) L = l;
  const y0 = L.chrome ? HEADER : 0;
  const y1 = L.chrome ? H - FOOTER : H;
  const out: [Pane, Rect][] = [];
  for (const [id, fr] of Object.entries(L.rects)) {
    if (fr[2] - fr[0] <= 0) continue;
    const x = Math.round(fr[0] * W);
    const y = Math.round(y0 + fr[1] * (y1 - y0));
    const x2 = Math.round(fr[2] * W);
    const y2 = Math.round(y0 + fr[3] * (y1 - y0));
    out.push([PANE[id], { x, y, w: x2 - x, h: y2 - y }]);
  }
  return { chrome: L.chrome, rects: out };
};

// ───────────────────────────── narrative injections ─────────────────────────
const inj = (id: string, f: number, segs: Seg[], cpc = 0.5) => PANE[id].injects.push({ f, line: lineOf(segs, cpc) });

inj("trace", K.firstLine, [seg("$ ", C.WHITE), seg("trace --attach 0x7F3A --tty pts/3 --raw /SYSTEM_DATA", C.WHITE)], 1);
inj("trace", K.firstLine + 90, [seg("[ 0.000000] ", C.DARK), seg("session 7f3a opened by <unknown>", C.RED)], 0.4);

// directory structure surfacing in the fs walker
const tree: Seg[][] = [
  [seg("/", C.WHITE)],
  [seg("|-- ", C.DARK), seg("SYSTEM_DATA/", C.WHITE), seg("        kern/  blk/  idx/  map/  seg/", C.DIM)],
  [seg("|   |-- ", C.DARK), seg("blk_0412.dat  blk_0413.dat  blk_0414.dat  idx_00a4.idx", C.RED)],
  [seg("|-- ", C.DARK), seg("RESTRICTED_FILES/", C.WHITE), seg("   ", C.DIM), seg("[LOCKED]", C.HOT)],
  [seg("|   |-- ", C.DARK), seg("obj_7f3a.enc  obj_7f3b.enc  ref_0091.sig  ????", C.RED)],
  [seg("|-- ", C.DARK), seg("CONFIDENTIAL/", C.WHITE), seg("       ", C.DIM), seg("[RESTRICTED]", C.HOT)],
  [seg("|   |-- ", C.DARK), seg("meta/  vol0/  ", C.RED), seg("<access path incomplete>", C.GRAY)],
  [seg("|-- ", C.DARK), seg("UNKNOWN_IDENTITY/", C.WHITE), seg("   ", C.DIM), seg("[UNKNOWN]", C.HOT)],
  [seg("    |-- ", C.DARK), seg("id_????.rec  id_????.rec  ", C.RED), seg("owner: <null>", C.GRAY)],
];
tree.forEach((s, i) => inj("index", A3 + 10 + i, s, 0.25));
inj("index", K.restrictedFound - 30, [seg("walk /CONFIDENTIAL/ --depth 4", C.GRAY)], 0.2);
inj("index", K.restrictedFound, [
  seg("F-7F3A-0412  ", C.GRAY),
  seg("drwx------ ", C.DARK),
  seg("/CONFIDENTIAL/", C.RED),
  seg("PROJECT_RESTRICTED", C.WHITE),
  seg("/   ", C.RED),
  seg("STATUS: ", C.GRAY),
  seg(" LOCKED ", C.INV),
], 0.12);
for (const f of [A3 + 240, A3 + 330, A3 + 420, A3 + 500, A3 + 560]) {
  inj("trace", f, [seg(`  ref  `, C.GRAY), seg("/CONFIDENTIAL/PROJECT_RESTRICTED/", C.WHITE), seg("  STATUS: ", C.GRAY), seg("LOCKED", C.HOT), seg("  ACCESS DENIED", C.HOT)], 0.2);
}
inj("trace", K.unlocked, [seg(">> ", C.WHITE), seg("FILE UNLOCKED", C.INVW), seg("  /CONFIDENTIAL/PROJECT_RESTRICTED/", C.WHITE)], 0.15);
inj("lockmon", K.unlocked, [seg("STATUS   ", C.GRAY), seg("UNLOCKED", C.INVW)], 0.3);
inj("klog", K.unlocked, [seg("<0>", C.DARK), seg("[  4127.883012] ", C.GRAY), seg("FILE UNLOCKED: PROJECT_RESTRICTED (2 entries)", C.WHITE)], 0.1);
inj("trace", A4 + 30, [seg("$ ", C.WHITE), seg("decode --obj IDENTITY_01 IDENTITY_02 --field NAME", C.WHITE)], 1);
inj("trace", K.decode1[1], [seg(">> ", C.WHITE), seg("IDENTITY_01 :: NAME = ATIVEMAISTEEN", C.WHITE)], 0.2);
inj("trace", K.decode2[1], [seg(">> ", C.WHITE), seg("IDENTITY_02 :: NAME = ATIVEMAISJUVENTUDE", C.WHITE)], 0.2);
inj("klog", K.blocked1, [seg("<0>", C.DARK), seg("IDENTITY_01 BLOCKED", C.HOT), seg("  ref=7F3A:0001", C.GRAY)], 0.1);
inj("klog", K.blocked2, [seg("<0>", C.DARK), seg("IDENTITY_02 BLOCKED", C.HOT), seg("  ref=7F3A:0002", C.GRAY)], 0.1);
inj("trace", K.resume, [seg("[ 0.000000] ", C.DARK), seg("rebuild: object table reinitialised", C.WHITE)], 0.3);
inj("trace", K.resume + 2, [seg("$ ", C.WHITE), seg("restructure --src IDENTITY_01 IDENTITY_02 --dst 0x0001", C.WHITE)], 1);

// ───────────────────────────── local failures ───────────────────────────────
const fxDensity = (f: number): number => {
  if (f >= A3 + 280 && f < A3 + 585) return 0.006 + ((f - A3 - 280) / 305) * 0.03;
  if (f >= A4 && f < A5) return 0.002;
  if (f >= A5 && f < A5 + 705) return 0.006 + Math.pow((f - A5) / 705, 1.4) * 0.05;
  if (f >= A6 + 60 && f < A7) return 0.003;
  return 0;
};
for (const p of PANES) {
  const r = new Rng(hash(77, p.id.length, p.id.charCodeAt(0), p.id.charCodeAt(1)));
  for (let f = A3; f < A7; f++) {
    if (!r.chance(fxDensity(f))) continue;
    const type = r.pick(["freeze", "freeze", "shift", "corrupt", "tear", "shift"] as const);
    const len = type === "freeze" ? r.int(10, f > A5 ? 75 : 40) : r.int(2, 9);
    p.fx.push({ a: f, b: f + len, type, seed: r.int(0, 1e9) });
  }
}

// clears + scene 07 stops
for (const p of PANES) p.clears.push(K.resume);
{
  const order = ["klog", "sched", "bits", "enc", "mem", "index", "src", "trace"];
  order.forEach((id, i) => {
    const p = PANE[id];
    p.stopAt = A7 + 6 + i * 11 + Math.floor(rnd(5, i) * 6);
    p.clearAt = p.stopAt + 9 + Math.floor(rnd(6, i) * 10);
  });
}

// ───────────────────────────── precompute ───────────────────────────────────
const jitter = (p: Pane, f: number): number => {
  const blk = Math.floor(f / 5);
  const k = p.id.charCodeAt(0) * 31 + p.id.length;
  const v = rnd(k, blk);
  if (v < 0.06) return 0; // micro-stall
  return 0.35 + 1.5 * rnd(k, blk, 1) + 0.25 * Math.sin(f * 0.21 + k);
};

const phaseBoost = (f: number): number => {
  if (f >= A5) return 1 + 0.6 * Math.min(1, (f - A5) / 600);
  if (f >= A6) return 1.1;
  return 1;
};

const precompute = (p: Pane) => {
  const pos = new Float64Array(TOTAL + 1);
  const lines: Line[] = [];
  let inj = 0;
  const gen = (f: number) => {
    const idx = lines.length;
    lines.push(GEN[p.kind](new Rng(hash(p.id.charCodeAt(0), p.id.length, idx, 1337)), f, idx));
  };
  let cur = 0;
  let part = 0;
  for (let f = 0; f <= TOTAL; f++) {
    if (f < p.open) {
      pos[f] = 0;
      continue;
    }
    let forced = false;
    while (inj < p.injects.length && p.injects[inj].f <= f) {
      lines.push(p.injects[inj++].line);
      cur = lines.length - 1;
      part = 0;
      forced = true;
    }
    if (lines.length === 0) gen(f);
    let ticks = f >= p.stopAt ? 0 : p.speed * (p.env ? p.env(f) : 1) * jitter(p, f) * phaseBoost(f);
    if (p.id === "trace" && f < K.firstLine + 90) ticks = 0.6; // steady hand-typed first command
    let guard = 0;
    while (ticks > 0 && guard++ < 400) {
      const L = lines[cur];
      const remaining = L.cost * (1 - part);
      if (ticks >= remaining) {
        ticks -= remaining;
        cur++;
        part = 0;
        if (cur >= lines.length) gen(f);
      } else {
        part += ticks / L.cost;
        ticks = 0;
      }
    }
    void forced;
    pos[f] = cur + part;
  }
  p.lines = lines;
  p.pos = pos;
  p.clearIdx = p.clears.map((cf) => ({ f: cf, idx: Math.floor(pos[Math.min(cf, TOTAL)]) }));
};

let ready = false;
export const ensureEngine = () => {
  if (ready) return;
  for (const p of PANES) precompute(p);
  ready = true;
};

export const paneVisFrame = (p: Pane, g: number): number => {
  for (const fx of p.fx) if (fx.type === "freeze" && g >= fx.a && g < fx.b) return fx.a;
  return g;
};
export const activeFx = (p: Pane, g: number): FX[] => p.fx.filter((fx) => fx.type !== "freeze" && g >= fx.a && g < fx.b);
export const isFrozen = (p: Pane, g: number) => paneVisFrame(p, g) !== g;

/** Typing activity of all visible panes (used for keyboard sound density). */
export const activityAt = (f: number): number => {
  ensureEngine();
  if (f <= 0) return 0;
  let a = 0;
  for (const [p] of layoutAt(f).rects) {
    if (isFrozen(p, f) || f >= p.stopAt) continue;
    a += Math.min(3, (p.pos[f] - p.pos[f - 1]) * (p.typing ? 1 : 0.25));
  }
  return a;
};
