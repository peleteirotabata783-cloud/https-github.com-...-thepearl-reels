import React from "react";
import { useCurrentFrame } from "remotion";
import { C } from "../theme";
import { BoxGlyph, useFonts } from "../type/glyphs";
import { Corners, Label, Serif } from "../print";
import { E, lerp, p } from "../anim";
import { Reveal, Stage } from "./Stage";
import { S6Layout } from "./S6";
import { seamClips } from "./S4";
import { wordmarkBoxes } from "../Wordmark";

// CENA 07 — 0:27–0:30 (180 frames) · tudo converge para a assinatura
const WM = { x: 150, y: 846, w: 780, h: 190 };
const LINE_Y = WM.y + WM.h; // a linha de base do logotipo
const BANDS: [number, number][] = [
  [0, 640],
  [640, 900],
  [900, 1440],
  [1440, 1600],
  [1600, 1920],
];

export const S7: React.FC = () => {
  const f = useCurrentFrame();
  const fonts = useFonts();
  const wb = wordmarkBoxes(fonts, WM.x, WM.y, WM.w, WM.h);

  // a lâmina: entra por cima e abre o encaixe
  const blade = p(f, 86, 104, E.snap);
  const gapScale = p(f, 90, 108, E.out);
  const clips = seamClips(wb, WM.h, "s7", Math.max(0.001, gapScale));
  const bladeDrop = (1 - blade) * -700;

  const lineW = f < 52 ? 1080 : lerp(1080, WM.w, p(f, 52, 80, E.inOut));
  const lineH = lerp(4, 0, p(f, 74, 92, E.in));

  return (
    <Stage bg={C.cream}>
      {/* convergência: cada faixa da página se achata sobre a linha de base */}
      {f < 50
        ? BANDS.map(([y0, y1], k) => {
            const d = Math.abs((y0 + y1) / 2 - LINE_Y) / 1920;
            const t = p(f, d * 14, 38 + d * 14, E.inOut);
            const yc = (y0 + y1) / 2;
            return (
              <g key={k}>
                <clipPath id={`b7${k}`}>
                  <rect x={0} y={y0} width={1080} height={y1 - y0} />
                </clipPath>
                <g transform={`translate(0 ${lerp(yc, LINE_Y, t)}) scale(1 ${lerp(1, 0.002, t)}) translate(0 ${-yc})`}>
                  <g clipPath={`url(#b7${k})`}>
                    <S6Layout f={360} />
                  </g>
                </g>
              </g>
            );
          })
        : null}

      {/* a linha que restou */}
      {f >= 34 && lineH > 0 ? <rect x={540 - lineW / 2} y={LINE_Y - lineH / 2} width={lineW} height={lineH} fill={C.black} /> : null}

      {/* logotipo nasce da linha */}
      <defs>
        {clips.left}
        {clips.right}
        <clipPath id="s7rise">
          <rect x={0} y={0} width={1080} height={LINE_Y} />
        </clipPath>
      </defs>
      <g clipPath="url(#s7rise)" filter="url(#ink)">
        {wb.map((b, i) => {
          const t = p(f, 46 + i * 3, 80 + i * 3, E.out);
          const node = <BoxGlyph key={i} font="archivo" ch={b.ch} x={b.x} y={b.y + (1 - t) * (b.h + 10)} w={b.w} h={b.h} fill={C.black} />;
          if (i === 2) return <g key={i} clipPath="url(#s7-L)">{node}</g>;
          if (i === 3) return <g key={i} clipPath="url(#s7-R)">{node}</g>;
          return node;
        })}
      </g>
      <g transform={`translate(0 ${bladeDrop})`}>{clips.slash(p(f, 86, 88), 1)}</g>

      <Reveal id="s7t" x={100} y={1100} w={880} h={80} t={p(f, 108, 136, E.out)}>
        <Serif x={540} y={1160} size={52} anchor="middle">Criatividade com propósito.</Serif>
      </Reveal>
      <g opacity={p(f, 124, 140)}>
        <Corners inset={40} len={22 * p(f, 124, 150, E.out)} />
      </g>
      <Reveal id="s7a" x={60} y={100} w={400} h={30} t={p(f, 128, 150, E.out)}>
        <Label x={64} y={120} size={15}>EMACREA STUDIO</Label>
      </Reveal>
      <Reveal id="s7b" x={620} y={100} w={400} h={30} t={p(f, 132, 154, E.out)}>
        <Label x={1016} y={120} size={15} anchor="end">RIO DE JANEIRO — BR</Label>
      </Reveal>
      <Reveal id="s7c" x={300} y={1780} w={480} h={30} t={p(f, 136, 158, E.out)}>
        <Label x={540} y={1800} size={14} anchor="middle">EMANUEL + CREATE — 2026</Label>
      </Reveal>
    </Stage>
  );
};
