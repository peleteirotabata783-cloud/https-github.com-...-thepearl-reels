import React from "react";
import { AbsoluteFill } from "remotion";
import { InkDefs } from "../print";

export const Stage: React.FC<{ bg?: string; children: React.ReactNode }> = ({ bg, children }) => (
  <AbsoluteFill style={{ background: bg, overflow: "hidden" }}>
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" style={{ position: "absolute", inset: 0 }}>
      <InkDefs />
      {children}
    </svg>
  </AbsoluteFill>
);

/** revelação por máscara retangular: conteúdo sobe de dentro de uma janela */
export const Reveal: React.FC<{ id: string; x: number; y: number; w: number; h: number; t: number; dir?: "up" | "down" | "left" | "right"; children: React.ReactNode }> = ({
  id, x, y, w, h, t, dir = "up", children,
}) => {
  const off = 1 - t;
  const tr = dir === "up" ? `translate(0 ${off * h})` : dir === "down" ? `translate(0 ${-off * h})` : dir === "left" ? `translate(${off * w} 0)` : `translate(${-off * w} 0)`;
  return (
    <g>
      <clipPath id={id}>
        <rect x={x} y={y} width={w} height={h} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <g transform={tr}>{children}</g>
      </g>
    </g>
  );
};
