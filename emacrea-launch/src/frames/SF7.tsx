import React from "react";
import { C } from "../theme";
import { Canvas } from "./Canvas";
import { Corners, Label, Serif } from "../print";
import { Wordmark } from "../Wordmark";

// SF7 — ASSINATURA · creme + preto + o encaixe em vermelho
const Art: React.FC = () => {
  const x = 150;
  const w = 780;
  const y = 846;
  const h = 190;
  return (
    <>
      <Corners inset={40} len={22} />
      <Label x={64} y={120} size={15}>EMACREA STUDIO</Label>
      <Label x={1016} y={120} size={15} anchor="end">RIO DE JANEIRO — BR</Label>
      <g filter="url(#ink)">
        <Wordmark x={x} y={y} width={w} h={h} id="sf7" />
      </g>
      <Serif x={540} y={1160} size={52} anchor="middle">Criatividade com propósito.</Serif>
      {/* rastro do encaixe: a marca gráfica exclusiva */}
      <Label x={540} y={1800} size={14} anchor="middle">{"EMANUEL + CREATE — 2026"}</Label>
    </>
  );
};
export const SF7: React.FC = () => (
  <Canvas bg={C.cream} seed={7}>
    <Art />
  </Canvas>
);
