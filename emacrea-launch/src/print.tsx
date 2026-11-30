import React from "react";
import { AbsoluteFill } from "remotion";
import { C, CSSFONT } from "./theme";

/** Papel: grão fino + manchas de fibra muito sutis (multiplica sobre a cor) */
export const Paper: React.FC<{ seed?: number; strength?: number; dark?: boolean }> = ({ seed = 1, strength = 1, dark = false }) => (
  <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: dark ? "screen" : "multiply", opacity: (dark ? 0.06 : 0.11) * strength }}>
    <svg width="100%" height="100%">
      <filter id={`paper${seed}`} x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves={3} seed={seed} result="fine" />
        <feTurbulence type="fractalNoise" baseFrequency="0.006 0.012" numOctaves={2} seed={seed + 7} result="fibre" />
        <feComposite in="fine" in2="fibre" operator="arithmetic" k1={0} k2={0.7} k3={0.5} k4={0} />
        <feColorMatrix type="saturate" values="0" />
        <feComponentTransfer>
          <feFuncR type="linear" slope={dark ? 1.4 : 1.6} intercept={dark ? -0.35 : -0.25} />
          <feFuncG type="linear" slope={dark ? 1.4 : 1.6} intercept={dark ? -0.35 : -0.25} />
          <feFuncB type="linear" slope={dark ? 1.4 : 1.6} intercept={dark ? -0.35 : -0.25} />
        </feComponentTransfer>
      </filter>
      <rect width="100%" height="100%" filter={`url(#paper${seed})`} />
    </svg>
  </AbsoluteFill>
);

/** Filtro de tinta: bordas levemente orgânicas, como impressão em serigrafia */
export const InkDefs: React.FC = () => (
  <defs>
    <filter id="ink" x="-2%" y="-2%" width="104%" height="104%">
      <feTurbulence type="fractalNoise" baseFrequency="0.55" numOctaves={2} seed={4} result="n" />
      <feDisplacementMap in="SourceGraphic" in2="n" scale={2.2} xChannelSelector="R" yChannelSelector="G" />
    </filter>
    <pattern id="halftone" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(18)">
      <circle cx="7" cy="7" r="3.2" fill={C.black} />
    </pattern>
  </defs>
);

/** Rótulo editorial em mono */
export const Label: React.FC<{
  x: number;
  y: number;
  children: React.ReactNode;
  color?: string;
  size?: number;
  anchor?: "start" | "end" | "middle";
  weight?: number;
  spacing?: number;
}> = ({ x, y, children, color = C.black, size = 19, anchor = "start", weight = 500, spacing = 0.06 }) => {
  const lines = String(children).split("\n");
  return (
    <text
      x={x}
      y={y}
      fill={color}
      textAnchor={anchor}
      style={{ fontFamily: CSSFONT.mono, fontSize: size, fontWeight: weight, letterSpacing: `${spacing}em`, textTransform: "uppercase" }}
    >
      {lines.map((l, i) => (
        <tspan key={i} x={x} dy={i === 0 ? 0 : size * 1.32}>
          {l}
        </tspan>
      ))}
    </text>
  );
};

/** Texto serifado itálico (contraponto editorial) */
export const Serif: React.FC<{ x: number; y: number; size: number; children: React.ReactNode; color?: string; anchor?: "start" | "end" | "middle"; italic?: boolean; spacing?: number }> = ({
  x,
  y,
  size,
  children,
  color = C.black,
  anchor = "start",
  italic = true,
  spacing = -0.01,
}) => (
  <text x={x} y={y} fill={color} textAnchor={anchor} style={{ fontFamily: CSSFONT.serif, fontStyle: italic ? "italic" : "normal", fontSize: size, letterSpacing: `${spacing}em` }}>
    {children}
  </text>
);

/** Marca de registro de gráfica */
export const Reg: React.FC<{ x: number; y: number; r?: number; color?: string }> = ({ x, y, r = 14, color = C.black }) => (
  <g stroke={color} strokeWidth={1.4} fill="none">
    <circle cx={x} cy={y} r={r * 0.62} />
    <line x1={x - r} y1={y} x2={x + r} y2={y} />
    <line x1={x} y1={y - r} x2={x} y2={y + r} />
  </g>
);

/** Fio editorial com marcações */
export const Rule: React.FC<{ x1: number; x2: number; y: number; color?: string; ticks?: number }> = ({ x1, x2, y, color = C.black, ticks = 0 }) => (
  <g stroke={color} strokeWidth={1.4}>
    <line x1={x1} y1={y} x2={x2} y2={y} />
    {new Array(ticks).fill(0).map((_, i) => {
      const x = x1 + ((x2 - x1) * i) / Math.max(1, ticks - 1);
      return <line key={i} x1={x} y1={y - 6} x2={x} y2={y + 6} />;
    })}
  </g>
);

/** Seta editorial desenhada */
export const Arrow: React.FC<{ x: number; y: number; size?: number; dir?: "se" | "e" | "s" | "ne"; color?: string; w?: number }> = ({ x, y, size = 40, dir = "se", color = C.black, w = 2.4 }) => {
  const rot = { e: 0, se: 45, s: 90, ne: -45 }[dir];
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} stroke={color} strokeWidth={w} fill="none" strokeLinecap="square">
      <line x1={0} y1={0} x2={size} y2={0} />
      <polyline points={`${size - size * 0.34},${-size * 0.34} ${size},0 ${size - size * 0.34},${size * 0.34}`} />
    </g>
  );
};

/** Moldura de canto (cantoneiras de prova gráfica) */
export const Corners: React.FC<{ color?: string; inset?: number; len?: number }> = ({ color = C.black, inset = 36, len = 26 }) => (
  <g stroke={color} strokeWidth={1.4} fill="none">
    <polyline points={`${inset},${inset + len} ${inset},${inset} ${inset + len},${inset}`} />
    <polyline points={`${1080 - inset - len},${inset} ${1080 - inset},${inset} ${1080 - inset},${inset + len}`} />
    <polyline points={`${inset},${1920 - inset - len} ${inset},${1920 - inset} ${inset + len},${1920 - inset}`} />
    <polyline points={`${1080 - inset - len},${1920 - inset} ${1080 - inset},${1920 - inset} ${1080 - inset},${1920 - inset - len}`} />
  </g>
);
