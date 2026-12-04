import React from "react";
import { AbsoluteFill } from "remotion";
import { GlyphProvider } from "../type/glyphs";
import { InkDefs, Paper } from "../print";

/** Folha de impressão: cor sólida + SVG em 1080×1920 + papel */
export const Canvas: React.FC<{ bg: string; dark?: boolean; seed?: number; children: React.ReactNode; overlay?: React.ReactNode }> = ({ bg, dark, seed = 1, children, overlay }) => (
  <GlyphProvider>
    <AbsoluteFill style={{ background: bg, overflow: "hidden" }}>
      <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
        <InkDefs />
        {children}
      </svg>
      {overlay}
      <Paper seed={seed} dark={dark} />
    </AbsoluteFill>
  </GlyphProvider>
);
