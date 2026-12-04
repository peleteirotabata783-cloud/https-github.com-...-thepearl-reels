import React from "react";
import { AbsoluteFill, Freeze, interpolateColors, useCurrentFrame } from "remotion";
import { C, M } from "../theme";
import { BoxGlyph, LetterBox, useFonts } from "../type/glyphs";
import { Label } from "../print";
import { E, lerp, lerpBox, p } from "../anim";
import { L, alignTo } from "./layouts";
import { Reveal, Stage } from "./Stage";
import { S3 } from "./S3";
import { seamGeometry } from "../Wordmark";

// CENA 04 — 0:11–0:16 (300 frames) · O ENCONTRO
export const LOCK = 180;

/** geometria do encaixe para um conjunto de caixas do logo */
export const seamClips = (wb: LetterBox[], h: number, id: string, gapScale = 1) => {
  const { top, bot } = seamGeometry(wb);
  const g = h * 0.05 * gapScale;
  const dx = (bot.x - top.x) / (bot.y - top.y);
  const lx = (yy: number, off = 0) => top.x + off + dx * (yy - top.y);
  const ext = h * 0.16;
  const y0 = wb[0].y - ext;
  const y1 = wb[0].y + h + ext;
  const left = (
    <clipPath id={`${id}-L`}>
      <rect x={-3000} y={-6000} width={9000} height={6000 + y0} />
      <rect x={-3000} y={y1} width={9000} height={9000} />
      <polygon points={`-3000,${y0} ${lx(y0)},${y0} ${lx(y1)},${y1} -3000,${y1}`} />
    </clipPath>
  );
  const right = (
    <clipPath id={`${id}-R`}>
      <rect x={-3000} y={-6000} width={9000} height={6000 + y0} />
      <rect x={-3000} y={y1} width={9000} height={9000} />
      <polygon points={`${lx(y0, g)},${y0} 9000,${y0} 9000,${y1} ${lx(y1, g)},${y1}`} />
    </clipPath>
  );
  const slash = (t: number, grow = 1) => {
    const cy = (y0 + y1) / 2;
    const a = lerp(cy, y0, grow);
    const b = lerp(cy, y1, grow);
    return t > 0 ? <polygon points={`${lx(a)},${a} ${lx(a, g)},${a} ${lx(b, g)},${b} ${lx(b)},${b}`} fill={C.red} opacity={t} /> : null;
  };
  return { left, right, slash, lx, y0, y1, g };
};

export const S4: React.FC = () => {
  const f = useCurrentFrame();
  const fonts = useFonts();
  const G = L.wmGeom;
  const wb = L.wm(fonts);
  const em = alignTo(fonts, "EMANUEL", 3, wb.slice(0, 3), 262, G.h);
  const ct = alignTo(fonts, "CREATE", 4, wb.slice(3), 1432, G.h);
  const D = L.createD(fonts);
  const emaEnd = em[2].x + em[2].w;
  const creaEnd = ct[3].x + ct[3].w;

  const wipe = p(f, 0, 30, E.inOut);
  const wipeH = 1920 * wipe;

  // cores de destaque e travamento
  const hi = p(f, 60, 74, E.out);
  const lock = p(f, LOCK, LOCK + 16, E.out);
  const emaCol = interpolateColors(hi * (1 - lock), [0, 1], [C.black, C.blue]);
  const creaCol = interpolateColors(hi * (1 - lock), [0, 1], [C.black, C.red]);

  // máscaras
  const mIn = p(f, 84, 104, E.inOut);
  const mInR = p(f, 90, 110, E.inOut);
  const mOut = p(f, 114, 138, E.in);
  const blueX = lerp(1100, emaEnd + 18, mIn) + mOut * 1200;
  const redX = lerp(1100, creaEnd + 18, mInR) + mOut * 1200;

  // aproximação
  const move = (i: number) => p(f, 132 + i * 2, 176 + i * 2, E.inOut);
  const punch = lerp(1.03, 1, p(f, LOCK, LOCK + 26, E.out)) * (f >= LOCK ? 1 : 1);
  const clips = seamClips(wb, G.h, "s4");

  const letter = (b: LetterBox, fill: string, key: string | number) => <BoxGlyph key={key} font="archivo" ch={b.ch} x={b.x} y={b.y} w={b.w} h={b.h} fill={fill} />;

  return (
    <AbsoluteFill>
      {f < 32 ? (
        <Freeze frame={239}>
          <S3 />
        </Freeze>
      ) : null}
    <Stage>
      <rect x={0} y={0} width={1080} height={wipeH} fill={C.cream} />

      <clipPath id="s4wipe">
        <rect x={-100} y={-100} width={1300} height={wipeH + 100} />
      </clipPath>
      <g clipPath={f < 32 ? "url(#s4wipe)" : undefined} filter="url(#ink)">
        {/* EMANUEL entra pela esquerda (de onde foi empurrado) */}
        {em.map((b, i) => {
          const tin = p(f, 22 + i * 3, 58 + i * 3, E.out);
          let box: LetterBox = { ...b, x: b.x - (1 - tin) * 1200 };
          if (i < 3) box = lerpBox(box, wb[i], move(i));
          const isKeep = i < 3;
          const x = isKeep ? 0 : mOut * 1200;
          const node = letter({ ...box, x: box.x + x }, isKeep ? emaCol : C.black, `e${i}`);
          return i === 2 && f >= 128 ? <g key={i} clipPath="url(#s4-L)">{node}</g> : node;
        })}
        {/* CREATE desce da composição anterior para o bloco inferior */}
        {ct.map((b, i) => {
          const t = p(f, 26 + i * 3, 64 + i * 3, E.inOut);
          let box = lerpBox(D[i], b, t);
          if (i < 4) box = lerpBox(box, wb[3 + i], move(3 + i));
          const isKeep = i < 4;
          const x = isKeep ? 0 : mOut * 1200;
          const node = letter({ ...box, x: box.x + x }, isKeep ? creaCol : C.black, `c${i}`);
          return i === 0 && f >= 128 ? <g key={i} clipPath="url(#s4-R)">{node}</g> : node;
        })}
      </g>
      <defs>
        {clips.left}
        {clips.right}
      </defs>

      {/* máscaras gráficas */}
      <rect x={blueX} y={232} width={1200} height={G.h + 64} fill={C.blue} />
      <g opacity={mIn * (1 - mOut)}>
        <Label x={blueX + 22} y={232 + G.h + 40} size={16} color={C.cream}>— NUEL</Label>
      </g>
      <rect x={redX} y={1400} width={1200} height={G.h + 64} fill={C.red} />
      <g opacity={mInR * (1 - mOut)}>
        <Label x={redX + 22} y={1400 + G.h + 40} size={16}>— TE</Label>
      </g>

      {/* fantasmas: o lugar de onde vieram */}
      <g opacity={p(f, 132, 150)}>
        {em.slice(0, 3).map((b, i) => (
          <BoxGlyph key={i} font="archivo" ch={b.ch} x={b.x} y={b.y} w={b.w} h={b.h} stroke={C.black} strokeWidth={1.3} />
        ))}
        {ct.slice(0, 4).map((b, i) => (
          <BoxGlyph key={i} font="archivo" ch={b.ch} x={b.x} y={b.y} w={b.w} h={b.h} stroke={C.black} strokeWidth={1.3} />
        ))}
      </g>

      {/* a lâmina do encaixe */}
      <g transform={`translate(${540} ${(clips.y0 + clips.y1) / 2}) scale(${punch}) translate(${-540} ${-(clips.y0 + clips.y1) / 2})`}>
        {clips.slash(p(f, 150, 154), p(f, 150, 166, E.snap))}
      </g>

      {/* guias e rótulos após o travamento */}
      {[
        [wb[0].x, 262 + G.h + 24, G.y - 24, C.blue],
        [emaEnd, 262 + G.h + 24, G.y - 24, C.blue],
        [wb[3].x, G.y + G.h + 24, 1432 - 24, C.red],
        [creaEnd, G.y + G.h + 24, 1432 - 24, C.red],
      ].map(([x, y1, y2, c], i) => (
        <line key={i} x1={x as number} x2={x as number} y1={y1 as number} y2={lerp(y1 as number, y2 as number, p(f, LOCK + 6 + i * 3, LOCK + 30 + i * 3, E.out))} stroke={c as string} strokeWidth={1.6} strokeDasharray="2 7" />
      ))}
      <Reveal id="s4a" x={M - 4} y={100} w={500} h={40} t={p(f, 40, 64, E.out)}>
        <Label x={M} y={130} size={17}>(04) — O ENCONTRO</Label>
      </Reveal>
      <Reveal id="s4b" x={600} y={100} w={420} h={60} t={p(f, LOCK + 10, LOCK + 34, E.out)}>
        <Label x={1016} y={130} size={17} anchor="end">{"EMA + CREA\n= EMACREA"}</Label>
      </Reveal>
      <Reveal id="s4c" x={M - 4} y={1776} w={600} h={60} t={p(f, LOCK + 20, LOCK + 44, E.out)}>
        <Label x={M} y={1800} size={17}>{"DEUS CONOSCO,\nENQUANTO CRIAMOS."}</Label>
      </Reveal>
    </Stage>
    </AbsoluteFill>
  );
};
