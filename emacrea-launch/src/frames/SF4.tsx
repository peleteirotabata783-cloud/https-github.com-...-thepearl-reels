import React from "react";
import { C, M } from "../theme";
import { Canvas } from "./Canvas";
import { LetterBox, Word, layoutWord, useFonts } from "../type/glyphs";
import { Label } from "../print";
import { Wordmark, wordmarkBoxes } from "../Wordmark";

// SF4 — O ENCONTRO · creme + preto · azul = EMANUEL, vermelho = CREATE
// Desenho de construção: os blocos-fantasma ficam exatamente acima/abaixo
// das letras que desceram/subiram para formar o nome.

/** monta a palavra completa com a mesma escala das letras do logo */
const alignWord = (fonts: ReturnType<typeof useFonts>, text: string, keep: number, target: LetterBox[], y: number, h: number) => {
  const raw = layoutWord(fonts, "archivo", text, { x: 0, y, width: 1000, h, gap: h * 0.035 });
  const rawW = raw[keep - 1].x + raw[keep - 1].w - raw[0].x;
  const tgtW = target[keep - 1].x + target[keep - 1].w - target[0].x;
  const k = tgtW / rawW;
  return raw.map((b) => ({ ...b, x: target[0].x + (b.x - raw[0].x) * k, w: b.w * k }));
};

const Art: React.FC = () => {
  const fonts = useFonts();
  const wmX = 64;
  const wmW = 880;
  const wmY = 836;
  const wmH = 218;
  const wb = wordmarkBoxes(fonts, wmX, wmY, wmW, wmH);
  const em = alignWord(fonts, "EMANUEL", 3, wb.slice(0, 3), 262, wmH);
  const ct = alignWord(fonts, "CREATE", 4, wb.slice(3), 1432, wmH);
  const emaEnd = em[2].x + em[2].w;
  const creaEnd = ct[3].x + ct[3].w;
  const guide = (x: number, y1: number, y2: number, c: string) => <line x1={x} y1={y1} x2={x} y2={y2} stroke={c} strokeWidth={1.6} strokeDasharray="2 7" />;
  return (
    <>
      <Label x={M} y={130} size={17}>(04) — O ENCONTRO</Label>
      <Label x={1016} y={130} size={17} anchor="end">{"EMA + CREA\n= EMACREA"}</Label>

      {/* EMANUEL: EMA desceu (fantasma); NUEL sai sob a máscara azul */}
      <Word font="archivo" boxes={em.slice(0, 3)} stroke={C.black} strokeWidth={1.3} />
      <Word font="archivo" boxes={em.slice(3)} fill={C.black} />
      <rect x={emaEnd + 18} y={232} width={1100 - emaEnd} height={wmH + 64} fill={C.blue} />
      <Label x={emaEnd + 40} y={232 + wmH + 40} size={16} color={C.cream}>— NUEL</Label>

      {/* CREATE: CREA subiu (fantasma); TE sai sob a máscara vermelha */}
      <Word font="archivo" boxes={ct.slice(0, 4)} stroke={C.black} strokeWidth={1.3} />
      <Word font="archivo" boxes={ct.slice(4)} fill={C.black} />
      <rect x={creaEnd + 18} y={1400} width={1100 - creaEnd} height={wmH + 64} fill={C.red} />
      <Label x={creaEnd + 40} y={1400 + wmH + 40} size={16} color={C.black}>— TE</Label>

      {/* guias de deslocamento */}
      {guide(wb[0].x, 262 + wmH + 24, wmY - 24, C.blue)}
      {guide(emaEnd, 262 + wmH + 24, wmY - 24, C.blue)}
      {guide(wb[3].x, wmY + wmH + 24, 1432 - 24, C.red)}
      {guide(creaEnd, wmY + wmH + 24, 1432 - 24, C.red)}

      {/* EMACREA — o encaixe */}
      <g filter="url(#ink)">
        <Wordmark x={wmX} y={wmY} width={wmW} h={wmH} id="sf4" />
      </g>
      <Label x={M} y={1800} size={17}>{"DEUS CONOSCO,\nENQUANTO CRIAMOS."}</Label>
      <Label x={1016} y={1800} size={17} anchor="end">00:11 — 00:16</Label>
    </>
  );
};
export const SF4: React.FC = () => (
  <Canvas bg={C.cream} seed={4}>
    <Art />
  </Canvas>
);
