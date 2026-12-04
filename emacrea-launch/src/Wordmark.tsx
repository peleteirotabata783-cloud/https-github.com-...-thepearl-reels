import React from "react";
import { BoxGlyph, LetterBox, layoutWord, useFonts } from "./type/glyphs";
import { C } from "./theme";

/**
 * Logotipo EMACREA — o "ENCAIXE".
 * O A de EMA e o C de CREA se sobrepõem e são cortados pela mesma diagonal
 * (paralela à perna do A). O corte é a assinatura da marca: duas palavras
 * que se completam numa única linha. `seamMark` desenha a barra do encaixe.
 */
export const seamGeometry = (boxes: LetterBox[]) => {
  const a = boxes[2];
  const o = -a.w * 0.04;
  const top = { x: a.x + a.w * 0.5 + o, y: a.y - a.h * 0.02 };
  const bot = { x: a.x + a.w + o, y: a.y + a.h * 1.02 };
  return { top, bot, a };
};

export const wordmarkBoxes = (fonts: ReturnType<typeof useFonts>, x: number, y: number, width: number, h: number) => {
  const raw = layoutWord(fonts, "archivo", "EMACREA", { x: 0, y, width: 1000, h, gap: h * 0.035 });
  // C e seguintes avançam sobre o A (sobreposição de 34% da largura do A)
  const a = raw[2];
  const shift = raw[3].x - (a.x + a.w * 0.66);
  const shifted = raw.map((b, i) => (i >= 3 ? { ...b, x: b.x - shift } : b));
  const total = shifted[6].x + shifted[6].w - shifted[0].x;
  const k = width / total;
  return shifted.map((b) => ({ ...b, x: x + (b.x - shifted[0].x) * k, w: b.w * k }));
};

export const Wordmark: React.FC<{
  x: number;
  y: number;
  width: number;
  h: number;
  color?: string;
  seamColor?: string;
  gap?: number;
  seamMark?: number; // 0..1 visibilidade da barra
  id?: string;
  colors?: string[];
}> = ({ x, y, width, h, color = C.black, seamColor = C.red, gap, seamMark = 1, id = "wm", colors }) => {
  const fonts = useFonts();
  const boxes = wordmarkBoxes(fonts, x, y, width, h);
  const { top, bot } = seamGeometry(boxes);
  const g = gap ?? h * 0.05;
  const ext = h * 0.16;
  const dx = (bot.x - top.x) / (bot.y - top.y);
  const lx = (yy: number, off = 0) => top.x + off + dx * (yy - top.y);
  const Y0 = -6000;
  const Y1 = 9000;
  const leftPoly = `-9000,${Y0} ${lx(Y0)},${Y0} ${lx(Y1)},${Y1} -9000,${Y1}`;
  const rightPoly = `${lx(Y0, g)},${Y0} 19000,${Y0} 19000,${Y1} ${lx(Y1, g)},${Y1}`;
  const lineAt = lx;
  return (
    <g>
      <defs>
        <clipPath id={`${id}-L`}>
          <polygon points={leftPoly} />
        </clipPath>
        <clipPath id={`${id}-R`}>
          <polygon points={rightPoly} />
        </clipPath>
      </defs>
      {boxes.map((b, i) => {
        const fill = colors?.[i] ?? color;
        const glyph = <BoxGlyph key={i} font="archivo" ch={b.ch} x={b.x} y={b.y} w={b.w} h={b.h} fill={fill} />;
        if (i === 2) return <g key={i} clipPath={`url(#${id}-L)`}>{glyph}</g>;
        if (i === 3) return <g key={i} clipPath={`url(#${id}-R)`}>{glyph}</g>;
        return glyph;
      })}
      {seamMark > 0 ? (
        <polygon
          points={`${lineAt(y - ext, 0)},${y - ext} ${lineAt(y - ext, g)},${y - ext} ${lineAt(y + h + ext, g)},${y + h + ext} ${lineAt(y + h + ext, 0)},${y + h + ext}`}
          fill={seamColor}
          opacity={seamMark}
        />
      ) : null}
    </g>
  );
};
