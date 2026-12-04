import React from "react";
import { C, CSSFONT, CW, M } from "../theme";
import { Canvas } from "./Canvas";
import { BoxGlyph, Word, layoutWord, useFonts } from "../type/glyphs";
import { Label, Serif } from "../print";

// SF5 — MANIFESTO · preto + azul + creme + verde ácido (sem vermelho)
// As letras de CRIATIVIDADE são janelas: composições gráficas vivem dentro delas.
const Art: React.FC = () => {
  const fonts = useFonts();
  const l1 = layoutWord(fonts, "archivo", "CRIATI", { x: M, y: 214, width: CW, h: 330, gap: 10 });
  const l2 = layoutWord(fonts, "archivo", "VIDADE", { x: M, y: 566, width: CW, h: 330, gap: 10 });
  const prop = layoutWord(fonts, "archivo", "PROPÓSITO.", { x: M, y: 1376, width: 1100, h: 350, gap: 8, widths: [1, 1, 1, 1, 1, 1, 0.9, 1, 1, 1] });
  return (
    <>
      <defs>
        <clipPath id="criat">
          {[...l1, ...l2].map((b, i) => (
            <BoxGlyph key={i} font="archivo" ch={b.ch} x={b.x} y={b.y} w={b.w} h={b.h} />
          ))}
        </clipPath>
        <pattern id="stripes" width="34" height="34" patternUnits="userSpaceOnUse" patternTransform="rotate(-35)">
          <rect width="17" height="34" fill={C.black} />
        </pattern>
        <pattern id="dots" width="22" height="22" patternUnits="userSpaceOnUse">
          <circle cx="11" cy="11" r="6" fill={C.blue} />
        </pattern>
      </defs>

      <Label x={M} y={140} size={17} color={C.cream}>(05) — MANIFESTO</Label>
      <Label x={1016} y={140} size={17} color={C.cream} anchor="end">CRIATIVIDADE (S.F.) — DOM.</Label>

      {/* composições dentro das letras */}
      <g clipPath="url(#criat)">
        <rect x={0} y={200} width={1080} height={360} fill={C.blue} />
        {[300, 240, 180, 120, 60].map((r, i) => (
          <circle key={r} cx={250} cy={380} r={r} fill="none" stroke={C.cream} strokeWidth={28} opacity={i % 2 ? 0.0 : 1} />
        ))}
        <circle cx={830} cy={300} r={250} fill={C.acid} />
        <rect x={470} y={200} width={230} height={360} fill="url(#stripes)" />
        <rect x={0} y={556} width={540} height={360} fill={C.acid} />
        <polygon points="60,900 300,560 540,900" fill={C.blue} />
        <rect x={540} y={556} width={540} height={360} fill={C.cream} />
        <rect x={540} y={556} width={540} height={360} fill="url(#dots)" />
        <rect x={700} y={700} width={420} height={70} fill={C.black} />
        <circle cx={420} cy={640} r={60} fill={C.cream} />
      </g>

      <Serif x={M - 2} y={1068} size={132} color={C.cream}>é um presente.</Serif>
      <line x1={M} y1={1140} x2={1016} y2={1140} stroke={C.cream} strokeWidth={1.4} opacity={0.6} />
      <text x={M} y={1226} fill={C.cream} style={{ fontFamily: CSSFONT.archivo, fontVariationSettings: '"wdth" 125, "wght" 900', fontSize: 64, letterSpacing: "-0.01em" }}>
        CRIAR COM DEUS É
      </text>
      <g filter="url(#ink)">
        <Word font="archivo" boxes={prop} fill={C.acid} />
      </g>
      <Label x={M} y={1800} size={17} color={C.cream}>{"PROPÓSITO (S.M.) — AQUILO\nPARA O QUE SE EXISTE."}</Label>
      <Label x={1016} y={1800} size={17} color={C.cream} anchor="end">00:16 — 00:21</Label>
    </>
  );
};
export const SF5: React.FC = () => (
  <Canvas bg={C.black} seed={5} dark>
    <Art />
  </Canvas>
);
