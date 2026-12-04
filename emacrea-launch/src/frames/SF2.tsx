import React from "react";
import { C, CW, M } from "../theme";
import { Canvas } from "./Canvas";
import { Word, layoutWord, useFonts } from "../type/glyphs";
import { Label, Serif } from "../print";

// SF2 — EMANUEL · azul elétrico + creme (+ faixa preta: CRIAR comprimido)
const Art: React.FC = () => {
  const fonts = useFonts();
  const band = layoutWord(fonts, "bricolage", "CRIAR", { x: -160, y: 158, width: 1420, h: 104, gap: 10 });
  const ema = layoutWord(fonts, "archivo", "EMA", { x: M, y: 352, width: CW, h: 430, gap: 12 });
  const nu = layoutWord(fonts, "archivo", "NU", { x: M, y: 804, width: CW, h: 560, gap: 12 });
  const el = layoutWord(fonts, "archivo", "EL", { x: M, y: 1386, width: CW, h: 252, gap: 12 });
  return (
    <>
      <Label x={M} y={104} size={17} color={C.cream}>(02) — A ORIGEM DO NOME</Label>
      <Label x={1016} y={104} size={17} color={C.cream} anchor="end">EMA / NU / EL</Label>
      <g transform="rotate(-6 540 210)">
        <Word font="bricolage" boxes={band} fill={C.black} />
      </g>
      <g filter="url(#ink)">
        <Word font="archivo" boxes={ema} fill={C.cream} />
        <Word font="archivo" boxes={nu} fill={C.cream} />
        <Word font="archivo" boxes={el} fill={C.cream} />
      </g>
      <Serif x={M - 4} y={1790} size={124} color={C.cream}>Deus conosco.</Serif>
      <Label x={1016} y={1716} size={16} color={C.cream} anchor="end">{"EMANUEL — DO HEBRAICO\nIMMANU'EL · IS 7:14"}</Label>
    </>
  );
};
export const SF2: React.FC = () => (
  <Canvas bg={C.blue} seed={2} dark>
    <Art />
  </Canvas>
);
