import React from "react";
import { useCurrentFrame } from "remotion";
import { C } from "../theme";
import { BoxGlyph, useFonts } from "../type/glyphs";
import { Arrow, Corners, Label, Reg } from "../print";
import { E, lerp, lerpBox, p } from "../anim";
import { L } from "./layouts";
import { Reveal, Stage } from "./Stage";

// CENA 01 — 0:00–0:03 (180 frames)
export const BAND_START_Y = 1500;

export const S1: React.FC = () => {
  const f = useCurrentFrame();
  const fonts = useFonts();
  const sky = L.criarSkyline(fonts);
  const band = L.criarBand(fonts, BAND_START_Y);

  // forma inicial: quadrado -> barra horizontal
  const pop = p(f, 4, 22, E.back);
  const stretch = p(f, 22, 52, E.inOut);
  const barW = lerp(26, 952, stretch);
  const barH = lerp(26, 22, stretch);
  const bar = { x: 540 - barW / 2, y: 960 - barH / 2, w: barW, h: barH };

  // letras nascem como fatias da barra
  const seed = (i: number) => ({ ch: sky[i].ch, x: 64 + i * 190.4, y: bar.y, w: 184, h: barH });
  const comp = p(f, 136, 176, E.inOut); // compressão em faixa
  const rot = -6 * p(f, 140, 178, E.inOut);
  const cx = 540;

  const lettersOn = f >= 50;
  return (
    <Stage bg={C.cream}>
      <g opacity={p(f, 30, 50) * (1 - p(f, 140, 160))}>
        <Corners />
      </g>

      {/* barra-semente */}
      {!lettersOn || f < 54 ? (
        <rect x={bar.x} y={bar.y} width={bar.w * (f < 4 ? 0 : 1)} height={bar.h} fill={C.black} transform={`translate(${540} ${960}) scale(${pop}) translate(${-540} ${-960})`} />
      ) : null}

      {/* CRIAR */}
      {lettersOn ? (
        <g filter="url(#ink)" transform={`rotate(${rot} ${cx} ${BAND_START_Y})`}>
          {sky.map((b, i) => {
            const t = p(f, 50 + i * 4, 82 + i * 4, E.out);
            const grown = lerpBox(seed(i), b, t);
            const box = lerpBox(grown, band[i], comp);
            const skew = i === 3 ? -7 * t * (1 - comp) : 0;
            const ax = box.x + box.w / 2;
            const ay = box.y + box.h;
            return (
              <g key={i} transform={skew ? `translate(${ax} ${ay}) skewX(${skew}) translate(${-ax} ${-ay})` : undefined}>
                <BoxGlyph font="bricolage" ch={box.ch} x={box.x} y={box.y} w={box.w} h={box.h} fill={C.black} />
              </g>
            );
          })}
        </g>
      ) : null}

      {/* a faísca */}
      {f >= 70 ? (
        <circle
          cx={sky[2].x + sky[2].w / 2}
          cy={sky[2].y - 74 - (1 - p(f, 70, 92, E.back)) * 40}
          r={34 * p(f, 70, 90, E.back) * (1 - p(f, 132, 146, E.in))}
          fill={C.red}
        />
      ) : null}

      {/* editorial */}
      <g opacity={1 - p(f, 132, 150)}>
        <Reveal id="s1q" x={60} y={160} w={600} h={110} t={p(f, 64, 92, E.out)}>
          <Label x={64} y={196} size={27} spacing={0.02}>{"DE ONDE VEM\nA CRIATIVIDADE?"}</Label>
        </Reveal>
        <Reveal id="s1n" x={60} y={128} w={100} h={30} t={p(f, 58, 80, E.out)}>
          <Label x={64} y={150} size={18}>(01)</Label>
        </Reveal>
        <g opacity={p(f, 84, 96)}>
          <Arrow x={66} y={300} size={46 * p(f, 84, 104, E.out)} dir="se" />
        </g>
        <Reveal id="s1t" x={600} y={128} w={420} h={60} t={p(f, 70, 94, E.out)}>
          <Label x={1016} y={150} size={17} anchor="end">{"EMACREA®\nLAUNCH FILM — 2026"}</Label>
        </Reveal>
        {/* fio graduado: rastro da forma */}
        <line x1={540 - 476 * p(f, 40, 76, E.out)} x2={540 + 476 * p(f, 40, 76, E.out)} y1={560} y2={560} stroke={C.black} strokeWidth={1.4} />
        {new Array(7).fill(0).map((_, i) => (
          <line key={i} x1={64 + i * 158.7} x2={64 + i * 158.7} y1={554} y2={566} stroke={C.black} strokeWidth={1.4} opacity={p(f, 60 + i * 2, 66 + i * 2)} />
        ))}
        <Reveal id="s1b" x={60} y={1680} w={600} h={60} t={p(f, 90, 112, E.out)}>
          <Label x={64} y={1700} size={18}>{"CRIAR (V.) — DAR EXISTÊNCIA\nAO QUE AINDA NÃO EXISTIA."}</Label>
        </Reveal>
        <line x1={64} x2={64 + 952 * p(f, 86, 120, E.out)} y1={1650} y2={1650} stroke={C.black} strokeWidth={1.4} />
        <g transform={`rotate(${p(f, 80, 120, E.out) * 90} 1000 1836)`} opacity={p(f, 80, 90)}>
          <Reg x={1000} y={1836} />
        </g>
      </g>
    </Stage>
  );
};
