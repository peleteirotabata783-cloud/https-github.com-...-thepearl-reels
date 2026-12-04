import React from "react";
import { C } from "../theme";
import { Canvas } from "./Canvas";
import { BoxGlyph, layoutWord, useFonts } from "../type/glyphs";
import { Arrow, Corners, Label, Reg, Rule } from "../print";

// SF1 — CRIAR · creme + preto (+ um ponto vermelho: a faísca)
const Art: React.FC = () => {
  const fonts = useFonts();
  const hs = [700, 790, 870, 730, 930];
  const boxes = layoutWord(fonts, "bricolage", "CRIAR", { x: 44, y: 1590 - 930, width: 1150, h: hs, widths: [1.0, 0.92, 1.25, 1.08, 1.22], gap: 6, align: "bottom" });
  const I = boxes[2];
  const A = boxes[3];
  return (
    <>
      <Corners />
      <Label x={64} y={150} size={18}>(01)</Label>
      <Label x={64} y={196} size={27} weight={500} spacing={0.02}>{"DE ONDE VEM\nA CRIATIVIDADE?"}</Label>
      <Arrow x={66} y={300} size={46} dir="se" />
      <Label x={1016} y={150} size={17} anchor="end">{"EMACREA®\nLAUNCH FILM — 2026"}</Label>

      {/* resíduo da forma inicial: o traço que se expandiu */}
      <Rule x1={64} x2={1016} y={560} ticks={7} />
      <rect x={64} y={584} width={92} height={22} fill={C.black} />
      <Label x={176} y={603} size={16}>FORMA → PALAVRA</Label>

      <g filter="url(#ink)">
        {boxes.map((b, i) =>
          i === 3 ? (
            <g key={i} transform={`translate(${A.x + A.w / 2} ${A.y + A.h}) skewX(-7) translate(${-(A.x + A.w / 2)} ${-(A.y + A.h)})`}>
              <BoxGlyph font="bricolage" ch={b.ch} x={b.x} y={b.y} w={b.w} h={b.h} fill={C.black} />
            </g>
          ) : (
            <BoxGlyph key={i} font="bricolage" ch={b.ch} x={b.x} y={b.y} w={b.w} h={b.h} fill={C.black} />
          ),
        )}
      </g>
      {/* a faísca: o "pingo" que o I não tem */}
      <circle cx={I.x + I.w / 2} cy={I.y - 74} r={34} fill={C.red} />

      <Rule x1={64} x2={1016} y={1650} />
      <Label x={64} y={1700} size={18}>{"CRIAR (V.) — DAR EXISTÊNCIA\nAO QUE AINDA NÃO EXISTIA."}</Label>
      <Label x={1016} y={1700} size={18} anchor="end">{"00:00 — 00:03"}</Label>
      <Reg x={1000} y={1836} />
    </>
  );
};
export const SF1: React.FC = () => (
  <Canvas bg={C.cream} seed={1}>
    <Art />
  </Canvas>
);
