import React from "react";
import { useCurrentFrame } from "remotion";
import { C } from "../theme";
import { BoxGlyph, LetterBox, useFonts } from "../type/glyphs";
import { Arrow, Label, Serif } from "../print";
import { E, lerp, lerpBox, p } from "../anim";
import { L } from "./layouts";
import { Reveal, Stage } from "./Stage";
import { BAND_END_Y, Band, emanuelFinal } from "./S2";

// CENA 03 — 0:07–0:11 (240 frames)
export const SLIVER = 96;
export const STATES = { ab: [60, 84], bc: [104, 128], cd: [148, 172] };

/** estado de CREATE num frame local desta cena */
export const createAt = (fonts: ReturnType<typeof useFonts>, f: number): LetterBox[] => {
  const A = L.createA(fonts);
  const B = L.createB(fonts);
  const Cc = L.createC(fonts);
  const D = L.createD(fonts);
  return A.map((a, i) => {
    const tin = p(f, 8 + i * 4, 48 + i * 4, E.out);
    let b: LetterBox = { ...a, x: a.x + (1 - tin) * 1150 };
    b = lerpBox(b, B[i], p(f, STATES.ab[0] + i * 2, STATES.ab[1] + i * 2, E.inOut));
    b = lerpBox(b, Cc[i], p(f, STATES.bc[0] + i * 2, STATES.bc[1] + i * 2, E.inOut));
    b = lerpBox(b, D[i], p(f, STATES.cd[0] + (5 - i) * 2, STATES.cd[1] + (5 - i) * 2, E.inOut));
    return b;
  });
};

export const S3: React.FC = () => {
  const f = useCurrentFrame();
  const fonts = useFonts();
  const push = p(f, 0, 38, E.inOut);
  const redX = lerp(1080, SLIVER, push);
  const dx = redX - 1080;
  const em = emanuelFinal(fonts);
  const cr = createAt(fonts, f);
  const D = L.createD(fonts);
  const [c, , e1, a, , e2] = D;
  const criar = L.criarSmall(fonts);

  const born = (s: number, d = 26, e = E.out) => p(f, s, s + d, e);
  const circR = c.w * 0.34 * born(178, 20, E.back);
  const circX = lerp(c.x + c.w * 0.5, c.x + c.w * 0.98, born(186, 26));
  const triY = lerp(a.y + a.h * 0.55, a.y - 92, born(184, 30));
  const triS = born(184, 18, E.back);
  return (
    <Stage bg={C.blue}>
      {/* EMANUEL empurrado lateralmente */}
      <g transform={`translate(${dx} 0)`}>
        <Band cy={BAND_END_Y} />
        <g filter="url(#ink)">
          {em.map((b, i) => (
            <BoxGlyph key={i} font="archivo" ch={b.ch} x={b.x} y={b.y} w={b.w} h={b.h} fill={C.cream} />
          ))}
        </g>
        <Serif x={60} y={1190} size={168} color={C.cream}>Deus conosco.</Serif>
        <Label x={64} y={1290} size={17} color={C.cream}>{"EMANUEL — DO HEBRAICO IMMANU'EL · IS 7:14"}</Label>
      </g>

      {/* plano vermelho invasor */}
      <rect x={redX} y={0} width={1200} height={1920} fill={C.red} />

      <clipPath id="redArea">
        <rect x={redX} y={0} width={1200} height={1920} />
      </clipPath>
      <g clipPath="url(#redArea)">
        <g filter="url(#ink)">
          {cr.map((b, i) => (
            <BoxGlyph key={i} font="archivo" ch={b.ch} x={b.x} y={b.y} w={b.w} h={b.h} fill={C.cream} />
          ))}
        </g>

        {/* formas nascidas dos espaços negativos */}
        {f >= 178 ? (
          <>
            <circle cx={circX} cy={c.y + c.h * 0.5} r={circR} fill={C.black} />
            <line x1={c.x + c.w * 0.5} y1={c.y + c.h * 0.5} x2={circX} y2={c.y + c.h * 0.5} stroke={C.black} strokeWidth={1.6} />
            <g transform={`translate(${a.x + a.w / 2} ${triY}) scale(${triS})`}>
              <polygon points="0,-158 92,0 -92,0" fill={C.black} />
            </g>
            <line x1={a.x + a.w / 2} y1={triY + 12} x2={a.x + a.w / 2} y2={a.y + a.h * 0.55} stroke={C.black} strokeWidth={1.6} strokeDasharray="6 6" opacity={born(196, 10)} />
            {[0.12, 0.45, 0.8].map((t, i) => (
              <rect key={i} x={e2.x + e2.w * 0.3 + born(190 + i * 4, 30) * (e2.w * 0.25 + i * 70)} y={e2.y + e2.h * t - 18} width={260 * born(190 + i * 4, 16)} height={36} fill={C.black} />
            ))}
            <rect x={e1.x + e1.w * 0.3} y={lerp(e1.y + 60, e1.y - 140, born(200, 26))} width={e1.w * 0.4} height={96} fill="none" stroke={C.black} strokeWidth={3} opacity={born(200, 6)} />
          </>
        ) : null}

        {/* CRIAR. */}
        <Reveal id="s3c" x={100} y={1380} w={700} h={240} t={born(204, 30)}>
          <g>
            {criar.map((b, i) => (
              <BoxGlyph key={i} font="bricolage" ch={b.ch} x={b.x} y={b.y} w={b.w} h={b.h} fill={C.black} />
            ))}
          </g>
        </Reveal>
        <g opacity={born(222, 10)}>
          <Arrow x={760} y={1500} size={60 * born(222, 18)} dir="e" w={3} />
        </g>

        {/* editorial */}
        <Reveal id="s3a" x={124} y={126} w={500} h={60} t={born(40, 24)}>
          <Label x={128} y={150} size={17}>{"(03) CREATE —\nDO INGLÊS, CRIAR"}</Label>
        </Reveal>
        {["ESTICAR", "COMPRIMIR", "REORGANIZAR"].map((w, i) => (
          <Reveal key={w} id={`s3w${i}`} x={700} y={130 + i * 22.5} w={320} h={24} t={born([STATES.ab[0], STATES.bc[0], STATES.cd[0]][i], 20)}>
            <Label x={1016} y={150 + i * 22.4} size={17} anchor="end">{w}</Label>
          </Reveal>
        ))}
        <Reveal id="s3b" x={124} y={1736} w={500} h={60} t={born(214, 22)}>
          <Label x={128} y={1760} size={17}>{"A FORMA NASCE\nDO ESPAÇO VAZIO."}</Label>
        </Reveal>
      </g>
    </Stage>
  );
};
