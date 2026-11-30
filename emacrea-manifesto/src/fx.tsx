import React from "react";
import { AbsoluteFill, interpolate, random, useCurrentFrame } from "remotion";
import { C, F } from "./theme";

/* ------------------------------------------------------------------ */
/* Curvas de aceleração                                                */
/* ------------------------------------------------------------------ */
export const ease = {
  outExpo: (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t)),
  inExpo: (t: number) => (t <= 0 ? 0 : Math.pow(2, 10 * t - 10)),
  inOutExpo: (t: number) =>
    t <= 0 ? 0 : t >= 1 ? 1 : t < 0.5 ? Math.pow(2, 20 * t - 10) / 2 : (2 - Math.pow(2, -20 * t + 10)) / 2,
  outBack: (t: number) => {
    const c1 = 2.2;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  },
  outElastic: (t: number) => {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    return Math.pow(2, -9 * t) * Math.sin((t * 10 - 0.75) * ((2 * Math.PI) / 3.2)) + 1;
  },
  inOutCubic: (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
};

/** progresso 0..1 entre dois frames, com curva */
export const prog = (f: number, a: number, b: number, fn: (t: number) => number = (t) => t) =>
  fn(interpolate(f, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));

export const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/* ------------------------------------------------------------------ */
/* Filtros SVG (aplicados a HTML via CSS filter:url(#id))             */
/* ------------------------------------------------------------------ */

type ChromeTint = "chrome" | "heat" | "inflate";

const TABLES: Record<ChromeTint, [string, string, string]> = {
  // cromado quente — bandas reflexivas tipo espelho líquido
  chrome: ["0.06 0.98 0.18 0.78 0.30 1", "0.05 0.93 0.15 0.72 0.26 0.97", "0.05 0.88 0.13 0.68 0.24 0.93"],
  // cromado térmico — reflexos em vermelho/laranja da marca
  heat: ["0.05 1 0.55 1 0.8 1", "0.03 0.55 0.10 0.36 0.2 0.95", "0.03 0.20 0.06 0.13 0.1 0.9"],
  // inflável — plástico brilhante laranja
  inflate: ["0.55 1 0.9 1", "0.12 0.42 0.30 0.85", "0.04 0.12 0.10 0.55"],
};

export const ChromeFilter: React.FC<{
  id: string;
  liquid?: number; // intensidade do derretimento líquido
  freq?: number;
  seed?: number;
  goo?: number; // arredondamento das formas
  bevel?: number; // volume / inflar
  tint?: ChromeTint;
  azimuth?: number;
}> = ({ id, liquid = 0, freq = 0.006, seed = 3, goo = 4, bevel = 9, tint = "chrome", azimuth = 235 }) => {
  const [r, g, b] = TABLES[tint];
  return (
    <filter id={id} x="-25%" y="-35%" width="150%" height="170%" colorInterpolationFilters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency={freq} numOctaves={2} seed={seed} result="n" />
      <feDisplacementMap in="SourceAlpha" in2="n" scale={liquid} xChannelSelector="R" yChannelSelector="G" result="d" />
      <feGaussianBlur in="d" stdDeviation={goo} result="b1" />
      <feColorMatrix in="b1" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 22 -9" result="goo" />
      <feGaussianBlur in="goo" stdDeviation={bevel} result="bump" />
      <feDiffuseLighting in="bump" surfaceScale={14} diffuseConstant={1.05} lightingColor="#ffffff" result="diff">
        <feDistantLight azimuth={azimuth - 170} elevation={22} />
      </feDiffuseLighting>
      <feComponentTransfer in="diff" result="env">
        <feFuncR type="table" tableValues={r} />
        <feFuncG type="table" tableValues={g} />
        <feFuncB type="table" tableValues={b} />
      </feComponentTransfer>
      <feSpecularLighting in="bump" surfaceScale={14} specularConstant={1.5} specularExponent={32} lightingColor={C.cream} result="spec">
        <feDistantLight azimuth={azimuth} elevation={48} />
      </feSpecularLighting>
      <feComposite in="spec" in2="env" operator="arithmetic" k1={0} k2={0.9} k3={1} k4={0} result="lit" />
      <feComposite in="lit" in2="goo" operator="in" />
    </filter>
  );
};

/** Ondulação térmica para letras derretidas / esticadas */
export const MeltFilter: React.FC<{ id: string; amount?: number; fx?: number; fy?: number; seed?: number }> = ({
  id,
  amount = 60,
  fx = 0.012,
  fy = 0.0025,
  seed = 7,
}) => (
  <filter id={id} x="-20%" y="-10%" width="140%" height="130%">
    <feTurbulence type="fractalNoise" baseFrequency={`${fx} ${fy}`} numOctaves={2} seed={seed} result="n" />
    <feDisplacementMap in="SourceGraphic" in2="n" scale={amount} xChannelSelector="R" yChannelSelector="B" />
  </filter>
);

/** Desfoque direcional (motion blur horizontal / vertical) */
export const DirBlur: React.FC<{ id: string; x: number; y?: number }> = ({ id, x, y = 0 }) => (
  <filter id={id} x="-50%" y="-50%" width="200%" height="200%">
    <feGaussianBlur stdDeviation={`${Math.max(0.01, x)} ${Math.max(0.01, y)}`} />
  </filter>
);

export const Defs: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <svg width={0} height={0} style={{ position: "absolute" }}>
    <defs>{children}</defs>
  </svg>
);

/* ------------------------------------------------------------------ */
/* Texturas globais                                                    */
/* ------------------------------------------------------------------ */

export const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.11 }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "overlay", opacity }}>
      <svg width="100%" height="100%">
        <filter id="grainF">
          <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves={2} seed={f % 97} stitchTiles="stitch" />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="100%" height="100%" filter="url(#grainF)" />
      </svg>
    </AbsoluteFill>
  );
};

/** Riscos e poeira de película analógica (ref. Overthinking) */
export const Scratches: React.FC<{ intensity?: number }> = ({ intensity = 1 }) => {
  const f = useCurrentFrame();
  const n = Math.floor(random(`sc-n-${f}`) * 5 * intensity);
  const items = new Array(n).fill(0).map((_, i) => {
    const s = `sc-${f}-${i}`;
    const x = random(s + "x") * 1080;
    const y = random(s + "y") * 1920;
    const len = 20 + random(s + "l") * 160;
    const ang = -30 + random(s + "a") * 60;
    return { x, y, len, ang, o: 0.25 + random(s + "o") * 0.5 };
  });
  const dust = new Array(Math.floor(6 * intensity)).fill(0).map((_, i) => ({
    x: random(`d${f}${i}x`) * 1080,
    y: random(`d${f}${i}y`) * 1920,
    r: 1 + random(`d${f}${i}r`) * 2.5,
  }));
  const line = random(`vl-${Math.floor(f / 7)}`) > 0.55;
  const lx = random(`vlx-${Math.floor(f / 7)}`) * 1080;
  return (
    <AbsoluteFill style={{ pointerEvents: "none", mixBlendMode: "screen" }}>
      <svg width={1080} height={1920}>
        {items.map((it, i) => (
          <line
            key={i}
            x1={it.x}
            y1={it.y}
            x2={it.x + Math.cos((it.ang * Math.PI) / 180) * it.len}
            y2={it.y + Math.sin((it.ang * Math.PI) / 180) * it.len}
            stroke={C.cream}
            strokeOpacity={it.o * 0.6}
            strokeWidth={1.2}
          />
        ))}
        {dust.map((d, i) => (
          <circle key={i} cx={d.x} cy={d.y} r={d.r} fill={C.cream} opacity={0.35} />
        ))}
        {line && intensity > 0.3 ? <rect x={lx} y={0} width={1.5} height={1920} fill={C.cream} opacity={0.12} /> : null}
      </svg>
    </AbsoluteFill>
  );
};

export const Vignette: React.FC<{ strength?: number }> = ({ strength = 0.7 }) => (
  <AbsoluteFill
    style={{
      pointerEvents: "none",
      background: `radial-gradient(ellipse 75% 60% at 50% 50%, transparent 55%, rgba(13,7,7,${strength}) 100%)`,
    }}
  />
);

/** Gradiente térmico da identidade — luz vermelha/laranja respirando */
export const HeatGlow: React.FC<{
  intensity?: number;
  y?: number;
  spread?: number;
  hue?: "red" | "orange";
}> = ({ intensity = 1, y = 50, spread = 1 }) => {
  const f = useCurrentFrame();
  const b = 1 + Math.sin(f / 18) * 0.06;
  const dx = Math.sin(f / 41) * 6;
  return (
    <AbsoluteFill style={{ opacity: intensity, pointerEvents: "none" }}>
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse ${62 * spread * b}% ${30 * spread * b}% at ${50 + dx}% ${y}%, ${C.cream} 0%, ${C.orange} 18%, ${C.red} 42%, rgba(233,13,24,0.35) 62%, transparent 80%)`,
          filter: "blur(40px)",
        }}
      />
      <AbsoluteFill
        style={{
          background: `radial-gradient(ellipse ${35 * spread}% ${14 * spread}% at ${50 - dx * 1.5}% ${y + 3}%, rgba(255,243,233,0.8) 0%, rgba(255,88,28,0.6) 40%, transparent 75%)`,
          filter: "blur(30px)",
          mixBlendMode: "screen",
        }}
      />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Micro-tipografia editorial                                          */
/* ------------------------------------------------------------------ */

export const Micro: React.FC<{
  children: React.ReactNode;
  x: number;
  y: number;
  color?: string;
  size?: number;
  align?: "left" | "right";
  opacity?: number;
  font?: string;
}> = ({ children, x, y, color = C.cream, size = 22, align = "left", opacity = 1, font = F.mono }) => (
  <div
    style={{
      position: "absolute",
      top: y,
      ...(align === "left" ? { left: x } : { right: x }),
      fontFamily: font,
      fontSize: size,
      letterSpacing: "0.08em",
      color,
      opacity,
      textTransform: "uppercase",
      whiteSpace: "pre",
      lineHeight: 1.25,
      textAlign: align,
    }}
  >
    {children}
  </div>
);

/** Moldura editorial recorrente (pôster suíço) */
export const Frame: React.FC<{ label: string; index: string; color?: string; opacity?: number }> = ({
  label,
  index,
  color = C.cream,
  opacity = 1,
}) => {
  const f = useCurrentFrame();
  const tc = `${String(Math.floor(f / 30)).padStart(2, "0")}:${String(f % 30).padStart(2, "0")}`;
  return (
    <AbsoluteFill style={{ opacity, pointerEvents: "none" }}>
      <Micro x={56} y={64} color={color} size={22}>
        {"EMACREA STUDIO ►\n"}
        <span style={{ fontFamily: F.italic, fontSize: 30, textTransform: "none", letterSpacing: 0 }}>The creator with us</span>
      </Micro>
      <Micro x={56} y={64} color={color} align="right" size={22}>
        {`✦ ${index}\n${tc}`}
      </Micro>
      <Micro x={56} y={1800} color={color} size={20}>
        {`↘ ${label}`}
      </Micro>
      <Micro x={56} y={1800} color={color} size={20} align="right">
        {"RIO DE JANEIRO — BR"}
      </Micro>
    </AbsoluteFill>
  );
};

/** variação de fonte variável */
export const vf = (axes: Record<string, number>) =>
  Object.entries(axes)
    .map(([k, v]) => `"${k}" ${v.toFixed(1)}`)
    .join(", ");

/** Linha tipográfica que se ajusta exatamente a uma largura (estica/comprime glifos) */
export const FitLine: React.FC<{
  text: string;
  width: number;
  size: number;
  font: string;
  weight?: number;
  axes?: Record<string, number>;
  italic?: boolean;
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  filter?: string;
  style?: React.CSSProperties;
  heightScale?: number; // altura da caixa em relação ao corpo
  baseline?: number;
}> = ({ text, width, size, font, weight = 400, axes, italic, fill = C.cream, stroke, strokeWidth = 2, filter, style, heightScale = 1, baseline = 0.8 }) => {
  const h = size * heightScale;
  return (
    <svg width={width} height={h} style={{ overflow: "visible", display: "block", ...style }}>
      <text
        x={0}
        y={h * baseline}
        textLength={width}
        lengthAdjust="spacingAndGlyphs"
        style={{
          fontFamily: font,
          fontSize: size,
          fontWeight: weight,
          fontStyle: italic ? "italic" : "normal",
          fontVariationSettings: axes ? vf(axes) : undefined,
          filter,
        }}
        fill={stroke ? "none" : fill}
        stroke={stroke}
        strokeWidth={stroke ? strokeWidth : undefined}
      >
        {text}
      </text>
    </svg>
  );
};

/** revelação por máscara: desliza de baixo dentro de uma janela */
export const MaskUp: React.FC<{ p: number; children: React.ReactNode; dist?: number; style?: React.CSSProperties }> = ({ p, children, dist = 110, style }) => (
  <div style={{ overflow: "hidden", paddingTop: 48, marginTop: -48, ...style }}>
    <div style={{ transform: `translateY(${(1 - p) * dist}%)` }}>{children}</div>
  </div>
);
