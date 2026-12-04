import React from "react";
import { useCurrentFrame } from "remotion";
import { C } from "../theme";
import { BoxGlyph, LetterBox, useFonts } from "../type/glyphs";
import { Label, Serif } from "../print";
import { E, lerp, lerpBox, p } from "../anim";
import { L } from "./layouts";
import { Reveal, Stage } from "./Stage";
import { BAND_START_Y } from "./S1";

// CENA 02 — 0:03–0:07 (240 frames)
export const BAND_END_Y = 210;
export const REORG = [132, 176];

/** EMANUEL na posição final desta cena (usado também pela cena 3) */
export const emanuelFinal = (fonts: ReturnType<typeof useFonts>) => L.emanuelLine(fonts);

export const Band: React.FC<{ cy: number; fill?: string; dx?: number }> = ({ cy, fill = C.black, dx = 0 }) => {
  const fonts = useFonts();
  const band = L.criarBand(fonts, cy);
  return (
    <g transform={`translate(${dx} 0) rotate(-6 540 ${cy})`}>
      {band.map((b, i) => (
        <BoxGlyph key={i} font="bricolage" ch={b.ch} x={b.x} y={b.y} w={b.w} h={b.h} fill={fill} />
      ))}
    </g>
  );
};

export const S2: React.FC = () => {
  const f = useCurrentFrame();
  const fonts = useFonts();
  const travel = p(f, 0, 46, E.inOut);
  const cy = lerp(BAND_START_Y, BAND_END_Y, travel);
  const blueTop = cy - 40 - travel * 300;
  const blueBot = BAND_START_Y + 40 + p(f, 0, 40, E.in) * 900;

  const lines: LetterBox[][] = [L.ema(fonts), L.nu(fonts), L.el(fonts)];
  const flat = lines.flat();
  const final = emanuelFinal(fonts);
  const reorg = (i: number) => p(f, REORG[0] + i * 3, REORG[1] + i * 3, E.inOut);
  const lineClip = [
    { y: 352, h: 430 },
    { y: 804, h: 560 },
    { y: 1386, h: 252 },
  ];

  let idx = 0;
  return (
    <Stage bg={C.cream}>
      {/* azul revelado pela passagem da faixa */}
      <rect x={-700} y={blueTop} width={2480} height={Math.max(0, blueBot - blueTop)} fill={C.blue} transform={`rotate(-6 540 ${cy})`} />

      <Label x={64} y={104} size={17} color={C.cream}>
        {f > 40 ? "(02) — A ORIGEM DO NOME" : ""}
      </Label>

      {/* EMA / NU / EL — cada linha cresce de dentro da sua janela */}
      <g filter="url(#ink)">
        {lines.map((line, li) =>
          line.map((b, j) => {
            const i = idx++;
            const tin = p(f, 34 + li * 12 + j * 5, 72 + li * 12 + j * 5, E.out);
            const r = reorg(i);
            const clip = lineClip[li];
            const enter = { ...b, y: b.y + (1 - tin) * b.h * 1.05 };
            const box = lerpBox(enter, final[i], r);
            // enquanto a letra está na janela da linha, a janela recorta; ao se reorganizar, solta
            const clipped = r < 0.001;
            return clipped ? (
              <g key={i}>
                <clipPath id={`l${i}`}>
                  <rect x={0} y={clip.y - 2} width={1080} height={clip.h + 4} />
                </clipPath>
                <g clipPath={`url(#l${i})`}>
                  <BoxGlyph font="archivo" ch={box.ch} x={box.x} y={box.y} w={box.w} h={box.h} fill={C.cream} />
                </g>
              </g>
            ) : (
              <BoxGlyph key={i} font="archivo" ch={box.ch} x={box.x} y={box.y} w={box.w} h={box.h} fill={C.cream} />
            );
          }),
        )}
      </g>
      {void flat}

      {/* faixa CRIAR (sobre o azul) */}
      <Band cy={cy} />

      {/* tradução */}
      <Reveal id="s2d" x={40} y={1040} w={1000} h={190} t={p(f, 180, 214, E.out)}>
        <Serif x={60} y={1190} size={168} color={C.cream}>Deus conosco.</Serif>
      </Reveal>
      <Reveal id="s2l" x={40} y={1250} w={1000} h={70} t={p(f, 196, 222, E.out)}>
        <Label x={64} y={1290} size={17} color={C.cream}>{"EMANUEL — DO HEBRAICO IMMANU'EL · IS 7:14"}</Label>
      </Reveal>
      <Reveal id="s2m" x={600} y={80} w={430} h={40} t={p(f, 140, 170, E.out)}>
        <Label x={1016} y={104} size={17} color={C.cream} anchor="end">EMA + NU + EL</Label>
      </Reveal>
    </Stage>
  );
};
