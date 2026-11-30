import React from "react";
import { C } from "../theme";
import { Canvas } from "./Canvas";
import { BoxGlyph, Word, layoutWord, useFonts } from "../type/glyphs";
import { Arrow, Label } from "../print";

// SF3 — CREATE · vermelho-alaranjado + creme + preto (resto azul de EMANUEL saindo)
const Art: React.FC = () => {
  const fonts = useFonts();
  const hs = [560, 650, 720, 540, 690, 610];
  const cr = layoutWord(fonts, "archivo", "CREATE", { x: 128, y: 1240 - 720, width: 1060, h: hs, widths: [0.62, 1.12, 0.55, 1.45, 0.78, 1.38], gap: 10, align: "bottom" });
  const [c, , e1, a, , e2] = cr;
  const criar = layoutWord(fonts, "bricolage", "CRIAR.", { x: 128, y: 1392, width: 600, h: 210, gap: 4 });
  return (
    <>
      {/* EMANUEL empurrado para fora (continuidade) */}
      <rect x={0} y={0} width={96} height={1920} fill={C.blue} />
      <clipPath id="sliver">
        <rect x={0} y={0} width={96} height={1920} />
      </clipPath>
      <g clipPath="url(#sliver)">
        <BoxGlyph font="archivo" ch="E" x={-250} y={300} w={330} h={430} fill={C.cream} />
        <BoxGlyph font="archivo" ch="L" x={-210} y={1386} w={290} h={252} fill={C.cream} />
      </g>

      <Label x={128} y={150} size={17}>{"(03) CREATE —\nDO INGLÊS, CRIAR"}</Label>
      <Label x={1016} y={150} size={17} anchor="end">{"ESTICAR\nCOMPRIMIR\nREORGANIZAR"}</Label>

      <g filter="url(#ink)">
        <Word font="archivo" boxes={cr} fill={C.cream} />
      </g>

      {/* formas que nascem dos espaços negativos */}
      <circle cx={c.x + c.w * 0.98} cy={c.y + c.h * 0.5} r={c.w * 0.34} fill={C.black} />
      <line x1={c.x + c.w * 0.5} y1={c.y + c.h * 0.5} x2={c.x + c.w * 0.98} y2={c.y + c.h * 0.5} stroke={C.black} strokeWidth={1.6} />
      <polygon points={`${a.x + a.w / 2},${a.y - 250} ${a.x + a.w / 2 + 92},${a.y - 92} ${a.x + a.w / 2 - 92},${a.y - 92}`} fill={C.black} />
      <line x1={a.x + a.w / 2} y1={a.y - 80} x2={a.x + a.w / 2} y2={a.y + a.h * 0.55} stroke={C.black} strokeWidth={1.6} strokeDasharray="6 6" />
      {[0.12, 0.45, 0.8].map((t, i) => (
        <rect key={i} x={e2.x + e2.w * 0.55 + i * 70} y={e2.y + e2.h * t - 18} width={260} height={36} fill={C.black} />
      ))}
      <rect x={e1.x + e1.w * 0.3} y={e1.y - 140} width={e1.w * 0.4} height={96} fill="none" stroke={C.black} strokeWidth={3} />

      <Word font="bricolage" boxes={criar} fill={C.black} />
      <Arrow x={760} y={1500} size={60} dir="e" w={3} />
      <Label x={128} y={1760} size={17}>{"A FORMA NASCE\nDO ESPAÇO VAZIO."}</Label>
      <Label x={1016} y={1760} size={17} anchor="end">{"00:07 — 00:11"}</Label>
    </>
  );
};
export const SF3: React.FC = () => (
  <Canvas bg={C.red} seed={3}>
    <Art />
  </Canvas>
);
