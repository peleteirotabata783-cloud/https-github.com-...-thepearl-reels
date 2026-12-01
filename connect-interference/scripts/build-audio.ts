// Offline, deterministic sound design. Reads the same timeline as the picture
// and writes public/soundtrack.wav (48 kHz, 16-bit stereo).
//   npx tsx scripts/build-audio.ts
import fs from "node:fs";
import path from "node:path";
import {
  A2, A3, A4, A5, A6, A7, FPS, G0, GLOBAL_FREEZES, K, NAME1, NAME2, POPUPS, S1, STAGES, TOTAL, tension,
} from "../src/timeline";
import { PANE, activityAt, ensureEngine } from "../src/engine";
import { Rng, rnd } from "../src/rng";

const SR = 48000;
const N = Math.round((TOTAL / FPS) * SR);
const L = new Float32Array(N);
const R = new Float32Array(N);
const sec = (f: number) => f / FPS;
const at = (f: number) => Math.round(sec(f) * SR);
const db = (d: number) => Math.pow(10, d / 20);

const add = (i: number, l: number, r: number) => {
  if (i < 0 || i >= N) return;
  L[i] += l;
  R[i] += r;
};

// ───────────────────────────── source dialogue ──────────────────────────────
const readWav = (file: string) => {
  const b = fs.readFileSync(file);
  let o = 12;
  let ch = 2;
  let data = Buffer.alloc(0);
  while (o < b.length) {
    const id = b.toString("ascii", o, o + 4);
    const size = b.readUInt32LE(o + 4);
    if (id === "fmt ") ch = b.readUInt16LE(o + 10);
    if (id === "data") data = b.subarray(o + 8, o + 8 + size);
    o += 8 + size + (size % 2);
  }
  const n = data.length / 2 / ch;
  const l = new Float32Array(n);
  const r = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    l[i] = data.readInt16LE((i * ch) * 2) / 32768;
    r[i] = data.readInt16LE((i * ch + (ch > 1 ? 1 : 0)) * 2) / 32768;
  }
  return { l, r, n };
};
const dlg = readWav(path.resolve("public/recording-dialogue.wav"));
const src = (i: number): [number, number] => (i >= 0 && i < dlg.n ? [dlg.l[i], dlg.r[i]] : [0, 0]);

// Map each output sample of scene 01 to a source sample (or silence).
{
  const end = at(S1);
  const g0 = at(G0);
  const rng = new Rng(11);
  const chunk = Math.round(0.04 * SR);
  let lastGate = 1;
  const crush = (v: number, bitsN: number) => Math.round(v * bitsN) / bitsN;
  for (let i = 0; i < end; i++) {
    const t = i - g0; // samples since failure start
    const fr = t / SR * FPS; // frames since failure start
    let s = i;
    let gain = 1;
    let held = false;
    let bitsN = 0;
    if (i < g0 || fr < 40) {
      s = i;
    } else if (fr < 70) {
      // audio begins to fail: gated drop-outs and sample-rate decimation
      const c = Math.floor(t / chunk);
      const gate = rnd(21, c) < 0.38 ? 0 : 1;
      lastGate += (gate - lastGate) * 0.02;
      gain = lastGate;
      if (rnd(22, c) < 0.3) {
        held = true;
        bitsN = 24;
      }
    } else if (fr < 85) {
      // picture freezes: the buffer loops a tiny grain and dies away
      const grain = Math.round(0.028 * SR);
      const base = g0 + Math.round((70 / FPS) * SR) - grain;
      s = base + (t % grain);
      gain = Math.max(0, 0.55 - (fr - 70) / 15 * 0.55);
      bitsN = 40;
    } else if (fr < 112) {
      // the last syllable repeats
      const sl = Math.round(0.17 * SR);
      const base = g0 + Math.round((68 / FPS) * SR) - Math.round(0.05 * SR);
      const local = t - Math.round((85 / FPS) * SR);
      const rep = Math.floor(local / (sl + Math.round(0.035 * SR)));
      const inRep = local % (sl + Math.round(0.035 * SR));
      if (inRep >= sl) gain = 0;
      else {
        s = base + inRep;
        gain = Math.max(0.15, 1 - rep * 0.17) * Math.min(1, inRep / 90, (sl - inRep) / 90);
        bitsN = rep > 2 ? 30 : 0;
      }
    } else if (fr < 122) {
      // tries to return
      s = g0 + Math.round((71 / FPS) * SR) + (t - Math.round((112 / FPS) * SR));
      const c = Math.floor(t / chunk);
      gain = rnd(23, c) < 0.3 ? 0.1 : 0.9;
    } else if (fr < 150) {
      const grain = Math.round(0.018 * SR);
      const base = g0 + Math.round((80 / FPS) * SR);
      s = base + (t % grain);
      gain = Math.max(0, 0.45 - (fr - 122) / 28 * 0.45) * (rnd(24, Math.floor(t / 900)) < 0.25 ? 0 : 1);
      bitsN = 18;
    } else {
      gain = 0; // the picture vanishes: absolute silence
    }
    if (gain <= 0) continue;
    let [l, r] = src(held ? s - (s % 6) : s);
    if (bitsN) {
      l = crush(l, bitsN);
      r = crush(r, bitsN);
    }
    add(i, l * gain, r * gain);
    void rng;
  }
  // transmission noise bursts during the failure
  const nr = new Rng(31);
  for (let f = G0 + 38; f < G0 + 150; f++) {
    if (!nr.chance(0.25)) continue;
    const a = at(f);
    const len = nr.int(600, 4000);
    const lvl = db(-34 + nr.next() * 8);
    let lp = 0;
    for (let k = 0; k < len; k++) {
      const n = nr.next() * 2 - 1;
      lp += (n - lp) * 0.35;
      const env = Math.min(1, k / 60, (len - k) / 60);
      add(a + k, lp * lvl * env, (n - lp) * lvl * env * 0.6);
    }
  }
}

// ───────────────────────────── helpers ──────────────────────────────────────
const click = (i: number, lvl: number, seed: number) => {
  const r = new Rng(seed);
  const len = r.int(500, 1300);
  const f1 = 1800 + r.next() * 2600;
  const f2 = 180 + r.next() * 120;
  const pan = (r.next() - 0.5) * 0.6;
  let hp = 0;
  for (let k = 0; k < len; k++) {
    const n = r.next() * 2 - 1;
    hp = n - hp * 0.3;
    const e = Math.exp(-k / (len * 0.18));
    const body = Math.sin((2 * Math.PI * f2 * k) / SR) * Math.exp(-k / 220) * 0.5;
    const tick = Math.sin((2 * Math.PI * f1 * k) / SR) * e * 0.35 + hp * e * 0.45;
    const v = (tick + body) * lvl;
    add(i + k, v * (1 - pan), v * (1 + pan));
  }
};

const beep = (i: number, lvl: number, freq: number, durS: number, pan = 0, square = false) => {
  const len = Math.round(durS * SR);
  for (let k = 0; k < len; k++) {
    const ph = (freq * k) / SR;
    let v = square ? (ph % 1 < 0.5 ? 1 : -1) * 0.45 : Math.sin(2 * Math.PI * ph);
    v *= Math.min(1, k / 150, (len - k) / 300) * lvl;
    add(i + k, v * (1 - pan), v * (1 + pan));
  }
};

/** "Data" chirp: square tones hopping frequency every few ms, slightly crushed. */
const chirp = (i: number, durS: number, lvl: number, seed: number) => {
  const r = new Rng(seed);
  const len = Math.round(durS * SR);
  let freq = 400 + r.next() * 2400;
  let hopLeft = 0;
  let ph = 0;
  let lp = 0;
  const pan = (r.next() - 0.5) * 0.8;
  for (let k = 0; k < len; k++) {
    if (hopLeft-- <= 0) {
      freq = r.chance(0.2) ? 0 : 300 + r.next() * 3200;
      hopLeft = r.int(250, 700);
    }
    ph += freq / SR;
    const sq = freq === 0 ? 0 : ph % 1 < 0.5 ? 1 : -1;
    lp += (sq - lp) * 0.25;
    const env = Math.min(1, k / 100, (len - k) / 200);
    const v = Math.round(lp * 6) / 6 * lvl * env;
    add(i + k, v * (1 - pan), v * (1 + pan));
  }
};

// ───────────────────────────── scene 02+ layers ─────────────────────────────
ensureEngine();

// cursor appears: a single faint electrical tick
click(at(K.cursorOn), db(-34), 5);

// first command: one keystroke per character
{
  const p = PANE.trace;
  const L0 = p.lines[0];
  let prev = 0;
  for (let f = K.firstLine; f < K.firstLine + 92; f++) {
    const pos = p.pos[f];
    const chars = pos >= 1 ? L0.len : Math.floor(L0.len * pos);
    for (let c = prev; c < chars; c++) {
      const sub = (c - prev) / Math.max(1, chars - prev);
      click(at(f) + Math.round(sub * (SR / FPS)) + Math.round(rnd(c, 3) * 300), db(-21 - rnd(c, 4) * 5), 1000 + c);
    }
    prev = chars;
  }
  click(at(K.firstLine + 90), db(-18), 999); // return key
}

// keyboard / relay activity bed, density follows the interface activity
{
  const r = new Rng(77);
  for (let f = K.firstLine + 92; f < A7 + 120; f++) {
    if (GLOBAL_FREEZES.some((iv) => f >= iv.a && f < iv.b)) continue;
    const act = activityAt(f);
    const rate = Math.min(0.9, act * 0.22); // clicks per frame
    let n = 0;
    while (r.next() < rate - n * 0.3 && n < 3) {
      click(at(f) + r.int(0, SR / FPS), db(-33 - r.next() * 7), r.int(0, 1e9));
      n++;
    }
  }
}

// low frequency drone that grows with instability
{
  let ph1 = 0;
  let ph2 = 0;
  let lvl = 0;
  let lp = 0;
  const r = new Rng(91);
  for (let i = at(A2 + 100); i < at(A7 + 150); i++) {
    const f = (i / SR) * FPS;
    const frozen = GLOBAL_FREEZES.some((iv) => f >= iv.a && f < iv.b);
    let target = frozen ? 0 : tension(f);
    if (f >= A7) target = Math.max(0, 0.3 * (1 - (f - A7) / 150));
    lvl += (target - lvl) * (frozen ? 1 : 0.00004); // freezes cut instantly
    const hz = 36 + 18 * Math.min(1, Math.max(0, (f - A3) / (A5 + 705 - A3)));
    ph1 += hz / SR;
    ph2 += (hz * 2.01) / SR;
    const n = r.next() * 2 - 1;
    lp += (n - lp) * 0.004;
    const v = (Math.sin(2 * Math.PI * ph1) * 0.8 + Math.sin(2 * Math.PI * ph2) * 0.25 + lp * 1.5) * lvl * db(-13);
    add(i, v, v);
  }
}

// mains-like electrical hum, very low, present while the interface is alive
{
  let ph = 0;
  for (let i = at(K.firstLine); i < at(K.chromeOff + 20); i++) {
    const f = (i / SR) * FPS;
    if (GLOBAL_FREEZES.some((iv) => f >= iv.a && f < iv.b)) continue;
    ph += 60 / SR;
    const s = Math.sin(2 * Math.PI * ph);
    const v = (s * 0.6 + Math.sin(2 * Math.PI * ph * 3) * 0.25 + Math.sign(s) * 0.08) * db(-46);
    add(i, v, v);
  }
}

// digital interference chirps and crackle, density from tension
{
  const r = new Rng(123);
  for (let f = A2 + 160; f < A7 + 60; f++) {
    if (GLOBAL_FREEZES.some((iv) => f >= iv.a && f < iv.b + 6)) continue;
    const t = tension(f);
    if (r.chance(t * t * 0.09)) chirp(at(f) + r.int(0, 1500), 0.04 + r.next() * 0.25 * (0.5 + t), db(-35 + t * 9), r.int(0, 1e9));
    if (r.chance(t * 0.5)) {
      // crackle impulse
      const i = at(f) + r.int(0, 1500);
      const a = db(-38 + t * 12) * (r.next() * 2 - 1);
      add(i, a, a * 0.6);
      add(i + 1, -a * 0.5, -a * 0.3);
    }
  }
}

// error notifications — discrete, never two on the same frame cluster
{
  let last = -99;
  for (const p of POPUPS) {
    if (p.a - last < 4) continue;
    last = p.a;
    const pan = (p.col / 266 - 0.5) * 0.8;
    const hi = p.msg === "BLOCKED" || p.msg === "IDENTITY LOCKED";
    beep(at(p.a), db(hi ? -28 : -31), hi ? 740 : 980, 0.05, pan, true);
    beep(at(p.a) + Math.round(0.07 * SR), db(hi ? -30 : -33), hi ? 554 : 735, 0.06, pan, true);
  }
}

// FILE UNLOCKED: the only "positive" tone
beep(at(K.unlocked), db(-26), 660, 0.08);
beep(at(K.unlocked) + Math.round(0.1 * SR), db(-26), 990, 0.14);

// identity decoding: tiny data ticks as characters resolve
const resolveTicks = (name: string, d0: number, d1: number, seed: number) => {
  for (let k = 0; k < name.length; k++) {
    const rk = d0 + (k / name.length) * 0.65 * (d1 - d0) + rnd(seed, k) * 0.35 * (d1 - d0);
    beep(at(rk), db(-32), 2400 + rnd(seed, k, 1) * 800, 0.018, seed === 300 ? -0.4 : 0.4, true);
  }
  chirp(at(d0), sec(d1 - d0) * 0.5, db(-40), seed);
};
resolveTicks(NAME1, K.decode1[0], K.decode1[1], 300);
resolveTicks(NAME2, K.decode2[0], K.decode2[1], 301);

// X + BLOCKED: short harsh digital buzz
const buzz = (i: number, durS: number, lvl: number, pan: number) => {
  const len = Math.round(durS * SR);
  let ph = 0;
  for (let k = 0; k < len; k++) {
    ph += 72 / SR;
    const saw = (ph % 1) * 2 - 1;
    const v = Math.round(saw * 5) / 5 * lvl * Math.min(1, k / 80, (len - k) / 600) * (Math.floor(k / 1200) % 4 === 3 ? 0.2 : 1);
    add(i + k, v * (1 - pan), v * (1 + pan));
  }
};
buzz(at(K.x1), 0.45, db(-22), -0.35);
buzz(at(K.x2), 0.45, db(-22), 0.35);
for (const [b, pan] of [[K.blocked1, -0.35], [K.blocked2, 0.35]] as const)
  for (let c = 0; c < 7; c++) click(at(b) + Math.round(c * 1.5 * (SR / FPS)), db(-24), 4000 + c + b);

// unexpected silences in scene 05: everything is muted for a moment
{
  const gaps = [A5 + 240, A5 + 455, A5 + 560, A5 + 650];
  for (const g of gaps) {
    const a = at(g);
    const len = Math.round((0.12 + rnd(g) * 0.18) * SR);
    for (let k = 0; k < len; k++) {
      L[a + k] = 0;
      R[a + k] = 0;
    }
  }
}

// total system freeze: hard silence (already absent from layers); one final click
click(at(GLOBAL_FREEZES[1].a), db(-20), 55);
click(at(GLOBAL_FREEZES[0].a), db(-24), 56);

// resume + restructure
click(at(K.resume), db(-22), 57);
for (let i = 0; i < 5; i++) chirp(at(K.stages[i]), 0.22, db(-34), 700 + i);
chirp(at(K.converge[0]), 0.8, db(-38), 710);

// scene 07: each pane stopping → a tiny relay tick; correction glitch; logo tone
for (const id of ["klog", "sched", "bits", "enc", "mem", "index", "src", "trace"]) click(at(PANE[id].stopAt), db(-27), 800 + id.length);
chirp(at(K.correct[0]), sec(K.correct[1] - K.correct[0]), db(-36), 901);
click(at(K.correct[1]), db(-24), 902);
{
  // discreet low tone under the identity: soft attack, long decay, no hit
  const a = at(K.logoOn);
  const len = at(K.logoOff) - a;
  let ph = 0;
  for (let k = 0; k < len; k++) {
    ph += 55 / SR;
    const env = Math.min(1, k / (0.06 * SR)) * Math.exp(-k / (2.2 * SR));
    const v = (Math.sin(2 * Math.PI * ph) * 0.8 + Math.sin(4 * Math.PI * ph) * 0.15) * env * db(-16);
    add(a + k, v, v);
  }
}

// hard cut: nothing after the identity
for (let i = at(K.logoOff); i < N; i++) {
  L[i] = 0;
  R[i] = 0;
}
// nothing between the black and the cursor either
for (let i = at(S1); i < at(K.cursorOn); i++) {
  L[i] = 0;
  R[i] = 0;
}

// ───────────────────────────── master ───────────────────────────────────────
let peak = 0;
for (let i = 0; i < N; i++) {
  L[i] = Math.tanh(L[i] * 1.1) / 1.1;
  R[i] = Math.tanh(R[i] * 1.1) / 1.1;
  peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
}
const g = peak > db(-1) ? db(-1) / peak : 1;
const out = Buffer.alloc(44 + N * 4);
out.write("RIFF", 0);
out.writeUInt32LE(36 + N * 4, 4);
out.write("WAVEfmt ", 8);
out.writeUInt32LE(16, 16);
out.writeUInt16LE(1, 20);
out.writeUInt16LE(2, 22);
out.writeUInt32LE(SR, 24);
out.writeUInt32LE(SR * 4, 28);
out.writeUInt16LE(4, 32);
out.writeUInt16LE(16, 34);
out.write("data", 36);
out.writeUInt32LE(N * 4, 40);
for (let i = 0; i < N; i++) {
  out.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(L[i] * g * 32767))), 44 + i * 4);
  out.writeInt16LE(Math.max(-32767, Math.min(32767, Math.round(R[i] * g * 32767))), 46 + i * 4);
}
fs.writeFileSync(path.resolve("public/soundtrack.wav"), out);
console.log(`soundtrack.wav  ${(N / SR).toFixed(2)} s  peak ${(20 * Math.log10(peak)).toFixed(1)} dBFS  gain ${(20 * Math.log10(g)).toFixed(1)} dB`);
void A4;
void A6;
void STAGES;
