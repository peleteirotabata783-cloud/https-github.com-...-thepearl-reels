import React from "react";
import { interpolateColors, useCurrentFrame } from "remotion";
import { C, CSSFONT, M } from "../theme";
import { BoxGlyph, LetterBox, boxTransform, glyphData, useFonts } from "../type/glyphs";
import { Label, Serif } from "../print";
import { E, expLerp, lerp, p } from "../anim";
import { L, alignTo } from "./layouts";
import { Reveal, Stage } from "./Stage";
import { seamClips } from "./S4";

// CENA 05 — 0:16–0:21 (300 frames)
const ZOOM_IN = [26, 92];
const ZOOM_OUT = [96, 160];
const SMAX = 42;

/** Composição gráfica em espaço de tela — vive dentro das letras */
const Compo: React.FC<{ f: number }> = ({ f }) => {
  const drift = f * 0.6;
  return (
    <g>
      <defs>
        <pattern id="c5stripes" width="34" height="34" patternUnits="userSpaceOnUse" patternTransform={`rotate(-35) translate(${drift} 0)`}>
          <rect width="17" height="34" fill={C.black} />
        </pattern>
        <pattern id="c5dots" width="22" height="22" patternUnits="userSpaceOnUse" patternTransform={`translate(0 ${-drift * 0.5})`}>
          <circle cx="11" cy="11" r="6" fill={C.blue} />
        </pattern>
        <pattern id="c5acid" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform={`rotate(35) translate(${-drift} 0)`}>
          <rect width="20" height="40" fill={C.acid} />
        </pattern>
      </defs>
      <rect x={0} y={0} width={1080} height={560} fill={C.blue} />
      {[300, 180, 60].map((r, i) => (
        <circle key={r} cx={250} cy={380} r={r} fill="none" stroke={C.cream} strokeWidth={28} strokeDasharray={i === 0 ? "60 24" : undefined} transform={`rotate(${f * (i % 2 ? -0.5 : 0.4)} 250 380)`} />
      ))}
      <circle cx={830 + Math.sin(f / 40) * 12} cy={300} r={250} fill={C.acid} />
      <rect x={470} y={0} width={230} height={560} fill="url(#c5stripes)" />
      <rect x={0} y={556} width={540} height={360} fill={C.acid} />
      <polygon points="60,900 300,560 540,900" fill={C.blue} />
      <rect x={540} y={556} width={540} height={360} fill={C.cream} />
      <rect x={540} y={556} width={540} height={360} fill="url(#c5dots)" />
      <rect x={700 + Math.sin(f / 30) * 20} y={700} width={420} height={70} fill={C.black} />
      <circle cx={420} cy={640} r={60} fill={C.cream} />
      {/* faixa inferior (vista durante o mergulho) */}
      <rect x={0} y={916} width={1080} height={1004} fill={C.blue} />
      <rect x={0} y={916} width={1080} height={1004} fill="url(#c5acid)" opacity={0.9} />
      <circle cx={540} cy={1400} r={330} fill={C.cream} />
      <circle cx={540} cy={1400} r={210} fill={C.blue} />
      <rect x={0} y={1180} width={1080} height={60} fill={C.black} />
    </g>
  );
};

const zoomT = (P: { x: number; y: number }, S: number, k: number) => {
  const qx = lerp(P.x, 540, k);
  const qy = lerp(P.y, 960, k);
  return `translate(${qx} ${qy}) scale(${S}) translate(${-P.x} ${-P.y})`;
};

export const S5: React.FC = () => {
  const f = useCurrentFrame();
  const fonts = useFonts();
  const G = L.wmGeom;
  const wb = L.wm(fonts);
  const em = alignTo(fonts, "EMANUEL", 3, wb.slice(0, 3), 262, G.h);
  const ct = alignTo(fonts, "CREATE", 4, wb.slice(3), 1432, G.h);
  const clips = seamClips(wb, G.h, "s5");
  const crit: LetterBox[] = [...L.criati(fonts), ...L.vidade(fonts)];
  const prop = L.proposito(fonts);

  // mergulho
  const zi = p(f, ZOOM_IN[0], ZOOM_IN[1], E.inOut);
  const zo = p(f, ZOOM_OUT[0], ZOOM_OUT[1], E.inOut);
  const inPhase = f < ZOOM_OUT[0];
  const M1 = wb[1];
  const P1 = { x: M1.x + M1.w * 0.1, y: M1.y + M1.h * 0.55 };
  const I1 = crit[2];
  const P2 = { x: I1.x + I1.w / 2, y: I1.y + I1.h * 0.5 };
  const T = inPhase ? zoomT(P1, expLerp(1, SMAX, zi), zi) : zoomT(P2, expLerp(SMAX, 1, zo), 1 - zo);

  const windowOpen = p(f, 8, 34, E.inOut); // composição invade as letras
  const exitEditorial = p(f, 0, 16, E.in);
  const scroll = p(f, 272, 300, E.in) * -1920;

  const windows = inPhase ? wb : crit;
  const outside = inPhase ? C.cream : C.black;

  return (
    <Stage bg={outside}>
      <g transform={`translate(0 ${scroll})`}>
        {/* resíduos da cena 4 saindo */}
        <g opacity={1 - exitEditorial}>
          {em.slice(0, 3).map((b, i) => (
            <BoxGlyph key={i} font="archivo" ch={b.ch} x={b.x} y={b.y - exitEditorial * 60} w={b.w} h={b.h} stroke={C.black} strokeWidth={1.3} />
          ))}
          {ct.slice(0, 4).map((b, i) => (
            <BoxGlyph key={i} font="archivo" ch={b.ch} x={b.x} y={b.y + exitEditorial * 60} w={b.w} h={b.h} stroke={C.black} strokeWidth={1.3} />
          ))}
          <Label x={M} y={130} size={17}>(04) — O ENCONTRO</Label>
          <Label x={1016} y={130} size={17} anchor="end">{"EMA + CREA\n= EMACREA"}</Label>
          <Label x={M} y={1800} size={17}>{"DEUS CONOSCO,\nENQUANTO CRIAMOS."}</Label>
        </g>

        {/* letras-janela */}
        <defs>
          {clips.left}
          {clips.right}
          <clipPath id="s5win">
            {windows.map((b, i) => {
              const g = glyphData(fonts, "archivo", b.ch);
              return <path key={i} d={g.d} transform={`${T} ${boxTransform(g, b.x, b.y, b.w, b.h)}`} />;
            })}
          </clipPath>
          <clipPath id="s5wipe">
            <rect x={0} y={0} width={1080 * windowOpen} height={1920} />
          </clipPath>
        </defs>

        {/* logo em preto até a composição tomar as letras */}
        {inPhase && windowOpen < 1 ? (
          <g transform={T} filter="url(#ink)">
            {wb.map((b, i) => {
              const node = <BoxGlyph key={i} font="archivo" ch={b.ch} x={b.x} y={b.y} w={b.w} h={b.h} fill={C.black} />;
              if (i === 2) return <g key={i} clipPath="url(#s5-L)">{node}</g>;
              if (i === 3) return <g key={i} clipPath="url(#s5-R)">{node}</g>;
              return node;
            })}
          </g>
        ) : null}
        <g clipPath="url(#s5win)">
          <g clipPath={inPhase ? "url(#s5wipe)" : undefined}>
            <Compo f={f} />
          </g>
        </g>
        {inPhase ? <g transform={T}>{clips.slash(1 - p(f, 30, 60), 1)}</g> : null}

        {/* frase */}
        <Reveal id="s5p" x={40} y={940} w={1000} h={170} t={p(f, 150, 182, E.out)}>
          <Serif x={M - 2} y={1068} size={132} color={C.cream}>é um presente.</Serif>
        </Reveal>
        <line x1={M} x2={M + 952 * p(f, 166, 206, E.out)} y1={1140} y2={1140} stroke={C.cream} strokeWidth={1.4} opacity={0.6} />
        <Reveal id="s5q" x={M - 4} y={1160} w={1000} h={90} t={p(f, 180, 206, E.out)} dir="right">
          <text x={M} y={1226} fill={C.cream} style={{ fontFamily: CSSFONT.archivo, fontVariationSettings: '"wdth" 125, "wght" 900', fontSize: 64, letterSpacing: "-0.01em" }}>
            CRIAR COM DEUS É
          </text>
        </Reveal>
        <g filter="url(#ink)">
          {prop.map((b, i) => {
            const t = p(f, 200 + i * 4, 236 + i * 4, E.out);
            const h = b.h * t;
            return h > 0.5 ? <BoxGlyph key={i} font="archivo" ch={b.ch} x={b.x} y={b.y + b.h - h} w={b.w} h={h} fill={C.acid} /> : null;
          })}
        </g>
        <Reveal id="s5a" x={M - 4} y={116} w={500} h={36} t={p(f, 150, 172, E.out)}>
          <Label x={M} y={140} size={17} color={C.cream}>(05) — MANIFESTO</Label>
        </Reveal>
        <Reveal id="s5b" x={500} y={116} w={520} h={36} t={p(f, 156, 178, E.out)}>
          <Label x={1016} y={140} size={17} color={C.cream} anchor="end">CRIATIVIDADE (S.F.) — DOM.</Label>
        </Reveal>
        <Reveal id="s5c" x={M - 4} y={1776} w={600} h={60} t={p(f, 240, 262, E.out)}>
          <Label x={M} y={1800} size={17} color={interpolateColors(1, [0, 1], [C.cream, C.cream])}>{"PROPÓSITO (S.M.) — AQUILO\nPARA O QUE SE EXISTE."}</Label>
        </Reveal>
      </g>
    </Stage>
  );
};
