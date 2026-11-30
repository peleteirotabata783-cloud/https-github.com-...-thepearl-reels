import React, { createContext, useContext, useEffect, useState } from "react";
import opentype from "opentype.js";
import { continueRender, delayRender, staticFile } from "remotion";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "@fontsource-variable/archivo/wdth.css";
import "@fontsource/bricolage-grotesque/800.css";
import "@fontsource/unbounded/900.css";

/**
 * Motor tipográfico: letras como contornos vetoriais (opentype.js).
 * Cada glifo pode ser encaixado numa caixa arbitrária (largura/altura
 * independentes), cortado, mascarado ou usado como máscara.
 */
export type FontKey = "bricolage" | "archivo" | "unbounded" | "shoulders";
const FILES: Record<FontKey, string> = {
  bricolage: "fonts/bricolage-800.woff",
  archivo: "fonts/archivo-black.woff",
  unbounded: "fonts/unbounded-900.woff",
  shoulders: "fonts/bigshoulders-900.woff",
};

type Fonts = Record<FontKey, opentype.Font>;
let cache: Fonts | null = null;
let pending: Promise<Fonts> | null = null;

const loadAll = () => {
  if (!pending) {
    pending = Promise.all(
      (Object.keys(FILES) as FontKey[]).map(async (k) => {
        const buf = await fetch(staticFile(FILES[k])).then((r) => r.arrayBuffer());
        return [k, opentype.parse(buf)] as const;
      }),
    ).then((list) => {
      cache = Object.fromEntries(list) as Fonts;
      return cache;
    });
  }
  return pending;
};

const Ctx = createContext<Fonts | null>(null);

export const GlyphProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [fonts, setFonts] = useState<Fonts | null>(cache);
  const [handle] = useState(() => (cache ? null : delayRender("glyph fonts")));
  useEffect(() => {
    if (cache) return;
    loadAll()
      .then(async (f) => {
        await document.fonts.ready;
        await Promise.all(
          ["400 40px 'Instrument Serif'", "italic 400 40px 'Instrument Serif'", "400 40px 'IBM Plex Mono'", "500 40px 'IBM Plex Mono'", "400 40px 'Archivo Variable'", "800 40px 'Bricolage Grotesque'", "900 40px 'Unbounded'"].map((s) =>
            document.fonts.load(s, "AÉÇÃÓ"),
          ),
        );
        setFonts(f);
        if (handle !== null) continueRender(handle);
      })
      .catch((e) => {
        console.error(e);
        if (handle !== null) continueRender(handle);
      });
  }, [handle]);
  if (!fonts) return null;
  return <Ctx.Provider value={fonts}>{children}</Ctx.Provider>;
};

export const useFonts = () => {
  const f = useContext(Ctx);
  if (!f) throw new Error("GlyphProvider ausente");
  return f;
};

/* ------------------------------------------------------------------ */
export type GlyphData = { d: string; x1: number; x2: number; y1: number; y2: number; cap: number; adv: number };
const gcache = new Map<string, GlyphData>();
const UNITS = 1000;

export const glyphData = (fonts: Fonts, key: FontKey, ch: string): GlyphData => {
  const id = `${key}:${ch}`;
  const hit = gcache.get(id);
  if (hit) return hit;
  const font = fonts[key];
  const path = font.getPath(ch, 0, 0, UNITS);
  const bb = path.getBoundingBox();
  const os2 = font.tables.os2 as { sCapHeight?: number } | undefined;
  const cap = ((os2?.sCapHeight || font.unitsPerEm * 0.7) / font.unitsPerEm) * UNITS;
  const g = font.charToGlyph(ch);
  const data: GlyphData = {
    d: path.toPathData(2),
    x1: bb.x1,
    x2: bb.x2,
    y1: bb.y1,
    y2: bb.y2,
    cap,
    adv: ((g.advanceWidth ?? UNITS) / font.unitsPerEm) * UNITS,
  };
  gcache.set(id, data);
  return data;
};

/** proporção natural (largura de tinta / altura de versal) */
export const ratio = (fonts: Fonts, key: FontKey, ch: string) => {
  const g = glyphData(fonts, key, ch);
  return (g.x2 - g.x1) / g.cap;
};

/** transform SVG que encaixa a altura de versal de um glifo na caixa (x,y,w,h) */
export const boxTransform = (g: GlyphData, x: number, y: number, w: number, h: number) => {
  const sx = w / (g.x2 - g.x1);
  const sy = h / g.cap;
  return `translate(${x - g.x1 * sx} ${y + h}) scale(${sx} ${sy})`;
};

export const BoxGlyph: React.FC<{
  font: FontKey;
  ch: string;
  x: number;
  y: number;
  w: number;
  h: number;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  clipPath?: string;
  style?: React.CSSProperties;
  opacity?: number;
  filter?: string;
}> = ({ font, ch, x, y, w, h, fill = "#000", stroke, strokeWidth = 2, clipPath, style, opacity, filter }) => {
  const fonts = useFonts();
  const g = glyphData(fonts, font, ch);
  const sx = w / (g.x2 - g.x1);
  const sy = h / g.cap;
  return (
    <path
      d={g.d}
      transform={boxTransform(g, x, y, w, h)}
      fill={stroke ? "none" : fill}
      stroke={stroke}
      strokeWidth={stroke ? strokeWidth / Math.sqrt(sx * sy) : undefined}
      vectorEffect={stroke ? "non-scaling-stroke" : undefined}
      clipPath={clipPath}
      style={style}
      opacity={opacity}
      filter={filter}
    />
  );
};

export type LetterBox = { ch: string; x: number; y: number; w: number; h: number };

/**
 * Distribui uma palavra numa largura total, com fatores de largura por letra
 * (1 = proporção natural). Retorna caixas para cada letra.
 */
export const layoutWord = (
  fonts: Fonts,
  font: FontKey,
  text: string,
  opts: { x: number; y: number; width: number; h: number | number[]; widths?: number[]; gap?: number; align?: "top" | "bottom" },
): LetterBox[] => {
  const chars = [...text];
  const gap = opts.gap ?? 0;
  const hs = chars.map((_, i) => (Array.isArray(opts.h) ? opts.h[i] : opts.h));
  const maxH = Math.max(...hs);
  const nat = chars.map((c, i) => ratio(fonts, font, c) * hs[i] * (opts.widths?.[i] ?? 1));
  const sum = nat.reduce((a, b) => a + b, 0);
  const k = (opts.width - gap * (chars.length - 1)) / sum;
  let x = opts.x;
  return chars.map((ch, i) => {
    const w = nat[i] * k;
    const box = { ch, x, y: opts.align === "top" ? opts.y : opts.y + (maxH - hs[i]), w, h: hs[i] };
    x += w + gap;
    return box;
  });
};

export const Word: React.FC<{ font: FontKey; boxes: LetterBox[]; fill?: string; stroke?: string; strokeWidth?: number; filter?: string }> = ({ font, boxes, fill, stroke, strokeWidth, filter }) => (
  <g filter={filter}>
    {boxes.map((b, i) => (
      <BoxGlyph key={i} font={font} ch={b.ch} x={b.x} y={b.y} w={b.w} h={b.h} fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
    ))}
  </g>
);
