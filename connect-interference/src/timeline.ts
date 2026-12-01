// Single source of truth for timing. Imported by the renderer AND by the
// offline sound-design script so picture and sound stay frame-locked.
import media from "./media.json";
import { Rng } from "./rng";

export const FPS = 30;
export const W = 3840;
export const H = 2160;

/** Frames of the original recording that can be played before the drop-out. */
export const RECORDING_FRAMES: number = media.recordingFrames;
/** Scene 01 = recording (capped so a 60 s source gives exactly 60 s) + 30 frames of failure. */
export const PLAYABLE = Math.min(RECORDING_FRAMES, 1770);
export const S1 = PLAYABLE + 30;

export const A2 = S1; //            Scene 02 — início da interferência   (15 s)
export const A3 = A2 + 450; //      Scene 03 — arquivos confidenciais    (25 s)
export const A4 = A3 + 750; //      Scene 04 — identidades codificadas   (20 s)
export const A5 = A4 + 600; //      Scene 05 — bloqueio das identidades  (25 s)
export const A6 = A5 + 750; //      Scene 06 — reestruturação dos dados  (20 s)
export const A7 = A6 + 600; //      Scene 07 — revelação final           (15 s)
export const TOTAL = A7 + 450;

// ───────────────────────────── Scene 01 — failure choreography ──────────────
// G0 = start of the failure sequence (4 s before the recording would end).
export const G0 = PLAYABLE - 120;

export type S1State = {
  /** Source frame of the recording to show (full picture). */
  vf: number;
  /** Horizontal band displacement active. */
  bands: number; // 0 = none, 1 = light, 2 = heavy
  macro: boolean; // compression macro-blocks
  black: boolean;
};

export const scene1State = (t: number): S1State => {
  const base: S1State = { vf: t, bands: 0, macro: false, black: false };
  if (t < G0) return base;
  const r = t - G0;
  if (r < 8) return { ...base, vf: G0 }; // brief freeze
  if (r < 70) return base; // picture returns (audio starts failing at 40)
  if (r < 112) {
    // longer freeze, fragments displaced horizontally from r=85
    return { ...base, vf: G0 + 70, bands: r >= 85 ? 1 : 0, macro: r >= 96 };
  }
  if (r < 122) {
    // transmission tries to come back: lagging motion
    return { ...base, vf: G0 + 71 + (r - 112), bands: r < 115 ? 1 : 0 };
  }
  if (r < 150) {
    // locks again, heavier displacement
    const held = G0 + 80;
    return { ...base, vf: held, bands: r >= 130 ? 2 : 1, macro: r >= 138 };
  }
  return { ...base, black: true };
};

// ───────────────────────────── Global freezes ───────────────────────────────
export type Interval = { a: number; b: number };
export const GLOBAL_FREEZES: Interval[] = [
  { a: A3 + 585, b: A3 + 612 }, // brief freeze before FILE UNLOCKED
  { a: A5 + 705, b: A6 + 34 }, // total system freeze (end of scene 05)
];
/** Frame actually displayed by the interface (holds during global freezes). */
export const gvis = (f: number): number => {
  for (const iv of GLOBAL_FREEZES) if (f >= iv.a && f < iv.b) return iv.a;
  return f;
};
export const inGlobalFreeze = (f: number) => gvis(f) !== f;

// ───────────────────────────── Key moments ──────────────────────────────────
export const K = {
  cursorOn: A2 + 75,
  firstLine: A2 + 100,
  headerOn: A2 + 190,
  monitorOn: A3 + 60,
  restrictedFound: A3 + 150,
  unlocked: A3 + 612,
  dirWindow: A3 + 650,
  idWindows: A4 + 20,
  decode1: [A4 + 90, A4 + 330] as const,
  decode2: [A4 + 150, A4 + 420] as const,
  nameFail: A5 + 150,
  x1: A5 + 380,
  blocked1: A5 + 394,
  x2: A5 + 470,
  blocked2: A5 + 484,
  resume: A6 + 34,
  idReappear: A6 + 48,
  converge: [A6 + 120, A6 + 300] as const,
  merged: A6 + 300,
  stages: [A6 + 330, A6 + 390, A6 + 445, A6 + 500, A6 + 555] as const,
  stopStart: A7 + 0,
  chromeOff: A7 + 110,
  frameOff: A7 + 135,
  correct: [A7 + 225, A7 + 258] as const,
  cursorOff: A7 + 262,
  monoOff: A7 + 270,
  logoOn: A7 + 285,
  logoOff: A7 + 438,
};

export const STAGES = ["C0_NX_01", "C_NN_XT", "C0NN3CT", "C_NNECT", "CONNECT"] as const;
export const NAME1 = "ATIVEMAISTEEN";
export const NAME2 = "ATIVEMAISJUVENTUDE";

// ───────────────────────────── System message boxes ─────────────────────────
export type Popup = {
  a: number;
  b: number;
  col: number; // grid position (cells of the 24px grid)
  row: number;
  msg: string;
  code: string;
  title: string;
  kind: "error" | "ok";
};

const MSG3 = ["ACCESS DENIED", "FILE LOCKED", "RESTRICTED CONTENT", "ERROR", "DATA UNAVAILABLE", "ACCESS DENIED"];
const MSG5 = ["BLOCKED", "ERROR", "ACCESS DENIED", "BLOCKED", "FILE CONFLICT", "BLOCKED", "ERROR", "IDENTITY LOCKED", "BLOCKED"];
const CODES = ["E_PERM", "E_LOCK", "E_ACCES", "E_NODATA", "E_IO", "E_CONFLICT", "E_SIG", "E_AUTH"];

export const GRID_CW = 14.4; // 24px IBM Plex Mono advance
export const GRID_LH = 30;
export const COLS = Math.floor(W / GRID_CW);
export const ROWS = Math.floor(H / GRID_LH);

/** Exclusion zones (grid cells) where boxes must not cover the identity names. */
const NAME_ZONES = [
  { c0: 9, c1: 125, r0: 26, r1: 50 },
  { c0: 141, c1: 258, r0: 26, r1: 50 },
];

const buildPopups = (): Popup[] => {
  const out: Popup[] = [];
  const r = new Rng(9091);
  const density = (f: number): number => {
    if (f >= A3 + 200 && f < A3 + 585) return 0.02 + ((f - A3 - 200) / 385) * 0.16;
    if (f >= A4 + 440 && f < A5) return 0.01;
    if (f >= A5 + 40 && f < A5 + 705) return 0.03 + Math.pow((f - A5 - 40) / 665, 1.6) * 0.5;
    return 0;
  };
  for (let f = A3; f < A6; f++) {
    if (!r.chance(density(f))) continue;
    const s5 = f >= A4;
    const msg = s5 ? r.pick(MSG5) : r.pick(MSG3);
    const w = Math.max(msg.length, 22) + 6;
    let col = 0;
    let row = 0;
    let ok = false;
    for (let attempt = 0; attempt < 8 && !ok; attempt++) {
      col = r.int(2, COLS - w - 2);
      row = r.int(3, ROWS - 9);
      ok = !s5 || !NAME_ZONES.some((z) => col < z.c1 && col + w > z.c0 && row < z.r1 && row + 6 > z.r0);
    }
    if (!ok) continue;
    const dur = r.int(8, s5 ? 52 : 40);
    out.push({
      a: f,
      b: Math.min(f + dur, s5 ? A5 + 760 : A3 + 600),
      col,
      row,
      msg,
      code: `${r.pick(CODES)} 0x${Math.floor(r.next() * 0xffff).toString(16).toUpperCase().padStart(4, "0")}`,
      title: `sysmsg :: pid 0x${Math.floor(r.next() * 0xffff).toString(16).toUpperCase().padStart(4, "0")}`,
      kind: "error",
    });
  }
  return out;
};
export const POPUPS: Popup[] = buildPopups();

/** Activity curve (0..1) used by the sound design for tension. */
export const tension = (f: number): number => {
  if (f < A2 + 100) return 0;
  if (f < A3) return 0.15 + ((f - A2 - 100) / 350) * 0.2;
  if (f < A4) return 0.35 + ((f - A3) / 750) * 0.3;
  if (f < A5) return 0.5;
  if (f < A5 + 705) return 0.55 + ((f - A5) / 705) * 0.45;
  if (f < A6) return 0;
  if (f < A7) return 0.3 + ((f - A6) / 600) * 0.15;
  return Math.max(0, 0.4 - (f - A7) / 120);
};
