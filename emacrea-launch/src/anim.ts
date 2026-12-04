import { Easing, interpolate } from "remotion";
import { LetterBox } from "./type/glyphs";

// Curvas de movimento — cada uma com um papel
export const E = {
  out: Easing.bezier(0.16, 1, 0.3, 1), // chegada decidida, assentamento longo
  inOut: Easing.bezier(0.83, 0, 0.17, 1), // transformação: arranque e frenagem fortes
  in: Easing.bezier(0.7, 0, 0.84, 0), // saída que acelera
  snap: Easing.bezier(0.2, 0, 0, 1), // estalo seco
  back: Easing.bezier(0.34, 1.45, 0.64, 1), // leve ultrapassagem
  soft: Easing.bezier(0.45, 0, 0.55, 1),
};

export const p = (f: number, a: number, b: number, e: (t: number) => number = E.inOut) =>
  interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: e });

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const lerpBox = (A: LetterBox, B: LetterBox, t: number): LetterBox => ({
  ch: B.ch,
  x: lerp(A.x, B.x, t),
  y: lerp(A.y, B.y, t),
  w: lerp(A.w, B.w, t),
  h: lerp(A.h, B.h, t),
});

/** escala exponencial (zoom perceptualmente uniforme) */
export const expLerp = (a: number, b: number, t: number) => a * Math.pow(b / a, t);

export const FPS = 60;
export const sec = (s: number) => Math.round(s * FPS);

// Linha do tempo global (frames a 60 fps) — compartilhada com a trilha
export const TL = {
  s1: 0,
  s2: sec(3),
  s3: sec(7),
  s4: sec(11),
  s5: sec(16),
  s6: sec(21),
  s7: sec(27),
  end: sec(30),
};
