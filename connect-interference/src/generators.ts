// Procedural generator of purely scenographic, non-executable terminal text.
// Nothing here is a real command or touches any system: it is set dressing.
import { A3, A4, A5, A6, A7 } from "./timeline";
import { Rng, b64, bits, hex } from "./rng";

export const C = {
  RED: 0,
  DIM: 1,
  HOT: 2,
  WHITE: 3,
  GRAY: 4,
  DARK: 5,
  INV: 6,
  INVW: 7,
} as const;

export type Seg = [string, number];
export type Line = { segs: Seg[]; len: number; cost: number };

export type Kind = "main" | "hex" | "bin" | "fs" | "b64" | "code" | "err" | "proc" | "mon" | "aux";

const mk = (segs: Seg[], costPerChar: number): Line => {
  const len = segs.reduce((n, s) => n + s[0].length, 0);
  return { segs, len, cost: Math.max(0.35, len * costPerChar) };
};

export const phaseOf = (f: number): number =>
  f < A3 ? 2 : f < A4 ? 3 : f < A5 ? 4 : f < A6 ? 5 : f < A7 ? 6 : 7;

const pad = (s: string, n: number) => (s.length >= n ? s : s + " ".repeat(n - s.length));
const h4 = (r: Rng) => hex(r, 4);
const addr = (r: Rng) => "0x" + hex(r, 8, true);

const DIRS = ["/SYSTEM_DATA/", "/RESTRICTED_FILES/", "/CONFIDENTIAL/", "/UNKNOWN_IDENTITY/"];
const SUB = ["kern", "blk", "idx", "map", "seg", "cache", "vol0", "vol1", "sig", "meta", "obj", "tmp", "core", "ref"];
const EXT = [".dat", ".blk", ".idx", ".enc", ".bin", ".map", ".sig", ".lck", ".obj", ""];
const MODS = ["io.sync", "mem.map", "fs.walk", "sig.verify", "seg.read", "obj.parse", "ref.trace", "ent.scan", "vol.mount", "blk.cache"];
const ERRS3 = ["ACCESS DENIED", "FILE LOCKED", "RESTRICTED CONTENT", "ERROR", "DATA UNAVAILABLE"];
const ERRS5 = ["BLOCKED", "ERROR", "ACCESS DENIED", "FILE CONFLICT", "IDENTITY LOCKED"];

const fileName = (r: Rng) =>
  `${r.pick(DIRS)}${r.pick(SUB)}/${r.pick(["blk", "obj", "seg", "ent", "rec", "id"])}_${hex(r, 4, true)}${r.pick(EXT)}`;

const errorsFor = (f: number) => (phaseOf(f) >= 5 ? ERRS5 : ERRS3);

/** Probability that a stream emits an error line at this frame. */
const errRate = (f: number): number => {
  const p = phaseOf(f);
  if (p === 2) return 0.015;
  if (p === 3) return 0.04 + ((f - A3) / 750) * 0.08;
  if (p === 4) return 0.03;
  if (p === 5) return 0.06 + ((f - A5) / 750) * 0.25;
  if (p === 6) return 0.01;
  return 0;
};

const errorLine = (r: Rng, f: number): Line => {
  const m = r.pick(errorsFor(f));
  return mk(
    [
      [`[${hex(r, 8, true)}] `, C.DARK],
      ["ERR ", C.HOT],
      [`0x${hex(r, 8)} `, C.DIM],
      [pad(m, 18), C.HOT],
      [` ref=${h4(r)}:${h4(r)} `, C.GRAY],
      [r.chance(0.5) ? fileName(r) : `obj<${hex(r, 12, true)}>`, C.DIM],
    ],
    0.08,
  );
};

const incomplete = (r: Rng): Seg => {
  const opts = [" ...", " <?>", " ???", " <null>", " [truncated]", " --", " <eof?>", " \\0\\0\\0"];
  return [r.pick(opts), C.GRAY];
};

const clock0 = 4 * 3600 + 17 * 60;
const ts = (f: number, r: Rng) => {
  const t = clock0 + f / 30;
  const hh = Math.floor(t / 3600) % 24;
  const mm = Math.floor(t / 60) % 60;
  const ss = Math.floor(t) % 60;
  const ms = Math.floor((t * 1000) % 1000) + r.int(0, 30);
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}.${String(ms % 1000).padStart(3, "0")}`;
};

// ───────────────────────────── per-kind generators ──────────────────────────

const gMain = (r: Rng, f: number, i: number): Line => {
  if (r.chance(errRate(f))) return errorLine(r, f);
  const roll = r.next();
  const p = phaseOf(f);
  if (roll < 0.34) {
    const lvl = r.pick(["INFO", "INFO", "TRACE", "WARN", "DBG ", "TRACE"]);
    const segs: Seg[] = [
      [`${ts(f, r)} `, C.GRAY],
      [`${lvl} `, lvl === "WARN" ? C.WHITE : C.DIM],
      [pad(r.pick(MODS), 11), C.WHITE],
      [": ", C.DARK],
      [
        r.pick([
          `checksum mismatch blk=0x${hex(r, 3)} exp=${h4(r)} got=${h4(r)}`,
          `segment 0x${h4(r)} mapped -> ${addr(r)} (r--)`,
          `walk ${fileName(r)}`,
          `handle ${hex(r, 6, true)} reopened, mode=0${r.int(400, 777)}`,
          `entry ${hex(r, 16, true)} unresolved`,
          `signature block ${h4(r)}-${h4(r)} rejected`,
          `ref chain depth ${r.int(3, 64)} :: ${hex(r, 10, true)}`,
          `read ${r.int(512, 65536)}B @ ${addr(r)}`,
        ]),
        C.RED,
      ],
    ];
    if (r.chance(0.15)) segs.push(incomplete(r));
    return mk(segs, 0.33);
  }
  if (roll < 0.52) {
    return mk(
      [
        [`[${String(r.int(1000, 99999)).padStart(6)}.${hex(r, 6, true)}] `, C.DARK],
        [`proc[0x${h4(r)}]: `, C.GRAY],
        [`${r.pick(["seg", "obj", "blk", "ent"])} ${hex(r, 4)} -> ${addr(r)} `, C.RED],
        [r.pick(["(r--)", "(rw-)", "(---)", "(r-x)", "(lck)"]), C.DIM],
        [`  ${bits(r, r.int(8, 32))}`, C.DIM],
      ],
      0.3,
    );
  }
  if (roll < 0.62 && p >= 3) {
    return mk(
      [
        ["  scan ", C.GRAY],
        [pad(fileName(r), 46), C.WHITE],
        [` ${String(r.int(64, 65536)).padStart(6)}  `, C.GRAY],
        [p >= 5 ? r.pick(["[BLOCKED]", "[LOCKED]", "[CONFLICT]", "[ERR]"]) : r.pick(["[LOCKED]", "[DENIED]", "[RESTRICTED]", "[--]", "[OK?]"]), C.HOT],
      ],
      0.25,
    );
  }
  if (roll < 0.72) {
    return mk(
      [
        [`${hex(r, 8, true)}:${hex(r, 8, true)} `, C.DIM],
        [b64(r, r.int(30, 70)), C.RED],
        [r.chance(0.3) ? "==" : "", C.RED],
      ],
      0.18,
    );
  }
  if (roll < 0.8) {
    return mk(
      [
        ["$ ", C.WHITE],
        [
          r.pick([
            `trace --attach 0x${h4(r)} --raw`,
            `dump --seg ${h4(r)} --from ${addr(r)}`,
            `walk ${r.pick(DIRS)} --depth ${r.int(2, 9)}`,
            `verify --sig ${hex(r, 12, true)}`,
            `open ${fileName(r)}`,
            `decode --obj ${hex(r, 8, true)} --key 0x${h4(r)}`,
          ]),
          C.WHITE,
        ],
      ],
      1.0,
    );
  }
  return mk(
    [
      [`  ${"".padStart(r.int(0, 6))}`, C.RED],
      [hex(r, r.int(20, 60), true), C.RED],
      [" ", C.RED],
      [bits(r, r.int(8, 40)), C.DIM],
      ...(r.chance(0.2) ? [incomplete(r)] : []),
    ],
    0.15,
  );
};

const gHex = (r: Rng, f: number, i: number): Line => {
  const off = (i * 16 + 0x7f3a0000) >>> 0;
  const bytes: string[] = [];
  let ascii = "";
  for (let k = 0; k < 16; k++) {
    const v = r.chance(0.12) ? 0 : r.int(0, 255);
    bytes.push(v.toString(16).padStart(2, "0"));
    ascii += v >= 33 && v < 127 && v !== 37 ? String.fromCharCode(v) : ".";
  }
  const segs: Seg[] = [
    [off.toString(16).padStart(8, "0") + "  ", C.GRAY],
    [bytes.slice(0, 8).join(" ") + "  ", C.RED],
    [bytes.slice(8).join(" ") + "  ", C.RED],
    ["|" + ascii + "|", C.DARK],
  ];
  if (r.chance(errRate(f) * 0.5)) segs.push(["  <- " + r.pick(errorsFor(f)), C.HOT]);
  return mk(segs, 0.06);
};

const gBin = (r: Rng, f: number): Line => {
  const segs: Seg[] = [];
  const n = r.int(6, 12);
  for (let k = 0; k < n; k++) segs.push([bits(r, 8) + " ", r.chance(0.08) ? C.WHITE : r.chance(0.5) ? C.RED : C.DIM]);
  if (r.chance(0.1)) segs.push([hex(r, 8), C.GRAY]);
  return mk(segs, 0.05);
};

const gB64 = (r: Rng, f: number): Line => {
  const segs: Seg[] = [[b64(r, r.int(40, 90)), C.RED]];
  if (r.chance(0.12)) segs.push(["=", C.RED]);
  if (r.chance(0.06)) segs.push(incomplete(r));
  if (r.chance(errRate(f) * 0.4)) segs.push([" " + r.pick(errorsFor(f)), C.HOT]);
  return mk(segs, 0.06);
};

const gFs = (r: Rng, f: number, i: number): Line => {
  if (r.chance(errRate(f) * 0.6)) return errorLine(r, f);
  const perm = r.pick(["drwx------", "-r--------", "-rw-------", "d---------", "-r--r-----", "----------"]);
  const st = phaseOf(f) >= 3 ? r.pick(["LOCKED", "LOCKED", "DENIED", "RESTRICTED", "UNKNOWN", "--"]) : r.pick(["--", "--", "UNKNOWN", "LOCKED"]);
  return mk(
    [
      [`F-${h4(r)}-${h4(r)}  `, C.GRAY],
      [perm + " ", C.DARK],
      [pad(fileName(r), 48), C.RED],
      [String(r.int(64, 99999)).padStart(7) + "  ", C.GRAY],
      [`0x${hex(r, 6)}  `, C.DIM],
      [st, st === "--" ? C.DARK : C.WHITE],
    ],
    0.12,
  );
};

const CODE_LINES = (r: Rng): Seg[][] => [
  [["for", C.RED], [` (seg = 0; seg < SEG_MAX; seg++) {`, C.WHITE]],
  [["    buf", C.WHITE], ["[seg]", C.GRAY], [" = xor_fold(seg, key ^ ", C.WHITE], [`0x${hex(r, 2)}`, C.RED], [");", C.WHITE]],
  [["    if", C.RED], [" (!verify(hdr->sig)) ", C.WHITE], ["return", C.RED], [" E_LOCKED;", C.HOT]],
  [["}", C.WHITE]],
  [["struct", C.RED], [` obj_${hex(r, 4, true)} *o = resolve(ref, `, C.WHITE], [`0x${h4(r)}`, C.RED], [");", C.WHITE]],
  [["while", C.RED], [" (o && o->state != ", C.WHITE], ["ST_OPEN", C.RED], [") {", C.WHITE]],
  [["    o", C.WHITE], [" = o->next; ", C.WHITE], ["/* ", C.DARK], ["unresolved ref chain", C.GRAY], [" */", C.DARK]],
  [["    ent_scan", C.WHITE], [`(o, MASK_${hex(r, 2)});`, C.WHITE]],
  [["}", C.WHITE]],
  [["#define", C.RED], [` K_${hex(r, 3)}  `, C.WHITE], [`0x${hex(r, 8)}`, C.RED]],
  [["static", C.RED], [" uint8_t", C.RED], [` tbl_${hex(r, 2, true)}[] = { `, C.WHITE], [`0x${hex(r, 2)}, 0x${hex(r, 2)}, 0x${hex(r, 2)}, 0x${hex(r, 2)}`, C.RED], [" };", C.WHITE]],
  [["if", C.RED], [" (id->flags & ", C.WHITE], ["F_RESTRICTED", C.HOT], [") goto ", C.WHITE], ["deny", C.RED], [";", C.WHITE]],
  [["deny:", C.RED], ["  ", C.WHITE], ["/* ", C.DARK], ["access path terminated", C.GRAY], [" */", C.DARK]],
  [["    return", C.RED], [" ST_DENIED;", C.HOT]],
  [["id", C.WHITE], [" = decode(blob + ", C.WHITE], [`0x${h4(r)}`, C.RED], [", len, &ctx); ", C.WHITE], ["// ???", C.DARK]],
  [["    ", C.WHITE], ["memcpy", C.WHITE], [`(&hdr, raw + `, C.WHITE], [`0x${hex(r, 3)}`, C.RED], [`, sizeof hdr);`, C.WHITE]],
];

const gCode = (r: Rng, f: number, i: number): Line => {
  if (r.chance(errRate(f) * 0.3)) return errorLine(r, f);
  const all = CODE_LINES(r);
  const segs = all[(i + r.int(0, 2)) % all.length];
  const ln: Seg = [String(i + 1).padStart(5) + "  ", C.DARK];
  return mk([ln, ...segs], 0.9);
};

const gErr = (r: Rng, f: number, i: number): Line => {
  if (r.chance(0.25 + errRate(f) * 2)) return errorLine(r, f);
  return mk(
    [
      [`<${r.int(0, 7)}>`, C.DARK],
      [`[${String(r.int(1000, 99999)).padStart(6)}.${hex(r, 6, true)}] `, C.GRAY],
      [
        r.pick([
          `io: unexpected response from obj ${hex(r, 8, true)}`,
          `sig: block ${h4(r)} digest mismatch`,
          `fs: entry ${hex(r, 12, true)} not readable`,
          `mem: page ${addr(r)} remapped`,
          `ref: dangling handle ${hex(r, 6, true)}`,
          `ent: identity record incomplete`,
        ]),
        C.RED,
      ],
    ],
    0.2,
  );
};

const gProc = (r: Rng, f: number, i: number): Line => {
  if (i % 9 === 0)
    return mk(
      [
        ["  PID    PPID  S  ADDR              WCHAN        CMD", C.GRAY],
      ],
      0.05,
    );
  return mk(
    [
      [`${String(r.int(100, 65535)).padStart(5)}  `, C.WHITE],
      [`${String(r.int(1, 999)).padStart(5)}  `, C.GRAY],
      [`${r.pick(["R", "S", "D", "Z", "T", "?"])}  `, C.HOT],
      [`${hex(r, 16, true)}  `, C.DIM],
      [pad(r.pick(["blk_wait", "io_sched", "sig_chk", "mm_fault", "-", "lock_q", "ent_rd"]), 12), C.GRAY],
      [r.pick(["[kworker/", "[seg_scan/", "[ent_trace/", "[obj_map/", "[?/"]) + hex(r, 2, true) + "]", C.RED],
    ],
    0.12,
  );
};

const gAux = (r: Rng, f: number, i: number): Line => {
  if (r.chance(0.3 + errRate(f))) return errorLine(r, f);
  return r.chance(0.5) ? gHex(r, f, i) : gMain(r, f, i);
};

const gMon = (r: Rng, f: number, i: number): Line => {
  const st = phaseOf(f) >= 4 ? "UNLOCKED" : "LOCKED";
  if (i % 6 === 0) return mk([["TARGET   ", C.GRAY], ["/CONFIDENTIAL/PROJECT_RESTRICTED", C.WHITE]], 0.4);
  if (i % 6 === 1) return mk([["STATUS   ", C.GRAY], [st, st === "LOCKED" ? C.HOT : C.WHITE]], 0.4);
  return mk(
    [
      ["ATTEMPT  ", C.GRAY],
      [`0x${(i * 7 + 0x100).toString(16).toUpperCase().padStart(4, "0")}  `, C.RED],
      [`key=${hex(r, 16, true)}  `, C.DIM],
      [st === "LOCKED" ? r.pick(["ACCESS DENIED", "FILE LOCKED", "ACCESS DENIED", "RESTRICTED CONTENT"]) : "--", C.HOT],
    ],
    0.3,
  );
};

export const GEN: Record<Kind, (r: Rng, f: number, i: number) => Line> = {
  main: gMain,
  hex: gHex,
  bin: gBin,
  b64: gB64,
  fs: gFs,
  code: gCode,
  err: gErr,
  proc: gProc,
  mon: gMon,
  aux: gAux,
};

export const lineOf = (segs: Seg[], costPerChar = 0.5): Line => mk(segs, costPerChar);
