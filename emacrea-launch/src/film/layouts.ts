import { layoutWord, useFonts } from "../type/glyphs";
import { CW, M } from "../theme";
import { wordmarkBoxes } from "../Wordmark";

type Fonts = ReturnType<typeof useFonts>;

// Composições-chave (as mesmas dos styleframes aprovados)
export const L = {
  criarSkyline: (f: Fonts) =>
    layoutWord(f, "bricolage", "CRIAR", { x: 44, y: 1590 - 930, width: 1150, h: [700, 790, 870, 730, 930], widths: [1.0, 0.92, 1.25, 1.08, 1.22], gap: 6, align: "bottom" }),
  criarBand: (f: Fonts, cy: number) => layoutWord(f, "bricolage", "CRIAR", { x: -160, y: cy - 52, width: 1420, h: 104, gap: 10 }),
  ema: (f: Fonts) => layoutWord(f, "archivo", "EMA", { x: M, y: 352, width: CW, h: 430, gap: 12 }),
  nu: (f: Fonts) => layoutWord(f, "archivo", "NU", { x: M, y: 804, width: CW, h: 560, gap: 12 }),
  el: (f: Fonts) => layoutWord(f, "archivo", "EL", { x: M, y: 1386, width: CW, h: 252, gap: 12 }),
  emanuelLine: (f: Fonts) => layoutWord(f, "archivo", "EMANUEL", { x: M, y: 560, width: CW, h: 330, gap: 10 }),
  createA: (f: Fonts) => layoutWord(f, "archivo", "CREATE", { x: M, y: 700, width: CW, h: 420, gap: 10 }),
  createB: (f: Fonts) =>
    layoutWord(f, "archivo", "CREATE", { x: 128, y: 1240 - 720, width: 1060, h: [560, 650, 720, 540, 690, 610], widths: [0.62, 1.12, 0.55, 1.45, 0.78, 1.38], gap: 10, align: "bottom" }),
  createC: (f: Fonts) => layoutWord(f, "archivo", "CREATE", { x: -120, y: 860, width: 1320, h: 230, gap: 14, widths: [1.3, 0.8, 1.4, 0.7, 1.3, 0.9] }),
  createD: (f: Fonts) =>
    layoutWord(f, "archivo", "CREATE", { x: 128, y: 1240 - 720, width: 1060, h: [560, 650, 720, 540, 690, 610], widths: [0.62, 1.12, 0.55, 1.45, 0.78, 1.38], gap: 10, align: "bottom" }),
  criarSmall: (f: Fonts) => layoutWord(f, "bricolage", "CRIAR.", { x: 128, y: 1392, width: 600, h: 210, gap: 4 }),
  // cena 4
  wm: (f: Fonts) => wordmarkBoxes(f, 64, 836, 880, 218),
  wmGeom: { x: 64, y: 836, w: 880, h: 218 },
  criati: (f: Fonts) => layoutWord(f, "archivo", "CRIATI", { x: M, y: 214, width: CW, h: 330, gap: 10 }),
  vidade: (f: Fonts) => layoutWord(f, "archivo", "VIDADE", { x: M, y: 566, width: CW, h: 330, gap: 10 }),
  proposito: (f: Fonts) =>
    layoutWord(f, "archivo", "PROPÓSITO.", { x: M, y: 1376, width: 1100, h: 350, gap: 8, widths: [1, 1, 1, 1, 1, 1, 0.9, 1, 1, 1] }),
};

/** palavra completa na mesma escala das letras do logo (blocos da cena 4) */
export const alignTo = (f: Fonts, text: string, keep: number, target: ReturnType<typeof wordmarkBoxes>, y: number, h: number) => {
  const raw = layoutWord(f, "archivo", text, { x: 0, y, width: 1000, h, gap: h * 0.035 });
  const rawW = raw[keep - 1].x + raw[keep - 1].w - raw[0].x;
  const tgtW = target[keep - 1].x + target[keep - 1].w - target[0].x;
  const k = tgtW / rawW;
  return raw.map((b) => ({ ...b, x: target[0].x + (b.x - raw[0].x) * k, w: b.w * k }));
};
