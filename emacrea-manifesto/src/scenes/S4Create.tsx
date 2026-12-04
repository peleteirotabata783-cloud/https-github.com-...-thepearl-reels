import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, F } from "../theme";
import { ChromeFilter, Defs, DirBlur, HeatGlow, MeltFilter, Micro, ease, mix, prog, vf } from "../fx";

// CENA 04 — CREATE (540–720) · frames locais 0–180
type Style = "solid" | "chrome" | "condensed" | "inflate" | "outline" | "melt" | "final";
const SCHEDULE: [number, Style][] = [
  [0, "solid"],
  [27, "chrome"],
  [57, "condensed"],
  [72, "inflate"],
  [87, "outline"],
  [102, "melt"],
  [117, "final"],
];
const styleAt = (f: number) => {
  let s: [number, Style] = SCHEDULE[0];
  for (const e of SCHEDULE) if (f >= e[0]) s = e;
  return s;
};

const TE_OUT = 134;

const wordFont = (style: Style): React.CSSProperties => {
  switch (style) {
    case "solid":
      return { fontFamily: F.wide, fontWeight: 900, fontSize: 182, color: C.cream, letterSpacing: "-0.04em" };
    case "chrome":
    case "final":
      return { fontFamily: F.syne, fontWeight: 800, fontSize: 188, color: "#ccc", letterSpacing: "-0.05em" };
    case "condensed":
      return {
        fontFamily: F.flex,
        fontVariationSettings: vf({ wdth: 25, wght: 1000, opsz: 144, YTUC: 760 }),
        fontSize: 400,
        color: C.red,
        letterSpacing: "-0.01em",
      };
    case "inflate":
      return { fontFamily: F.wide, fontWeight: 900, fontSize: 178, color: "#ccc", letterSpacing: "-0.02em" };
    case "outline":
      return { fontFamily: F.wide, fontWeight: 900, fontSize: 182, color: "transparent", WebkitTextStroke: `3px ${C.cream}`, letterSpacing: "-0.04em" };
    case "melt":
      return { fontFamily: F.wide, fontWeight: 900, fontSize: 182, color: C.cream, letterSpacing: "-0.04em" };
  }
};

const CreateWord: React.FC<{ f: number; style: Style; teFilter?: boolean; extra?: React.CSSProperties }> = ({ f, style, teFilter, extra }) => {
  const teOut = prog(f, TE_OUT, TE_OUT + 22, ease.inOutCubic);
  const teCollapse = prog(f, TE_OUT + 12, TE_OUT + 36, ease.inOutCubic);
  const fs = wordFont(style);
  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", lineHeight: 0.9, whiteSpace: "nowrap", ...extra }}>
      <span style={fs}>CREA</span>
      <span
        style={{
          ...fs,
          display: "inline-block",
          maxWidth: mix(900, 0, teCollapse),
          overflow: "hidden",
          opacity: 1 - teOut,
          filter: teFilter && teOut > 0 ? "url(#teDissolve)" : undefined,
        }}
      >
        TE
      </span>
    </div>
  );
};

const TICKER: [number, string][] = [
  [12, "IMAGINE."],
  [42, "DESIGN."],
  [72, "BUILD."],
  [102, "CREATE."],
];

export const S4Create: React.FC = () => {
  const f = useCurrentFrame();
  const [since, style] = styleAt(f);
  const punch = mix(1.1, 1, prog(f, since, since + 6, ease.outExpo));

  // entrada horizontal com motion blur
  const slide = prog(f, 0, 11, ease.outExpo);
  const x = mix(1400, 0, slide);
  const blurX = (1 - slide) * 60;

  const bg = style === "condensed" ? C.cream : C.black;
  const liquid = style === "chrome" ? 26 + Math.sin(f / 4) * 14 : style === "final" ? mix(36, 8, prog(f, 117, 175, ease.inOutCubic)) : 0;
  const freq = 0.006 + Math.sin(f / 11) * 0.0015;

  let filter: string | undefined;
  if (style === "chrome" || style === "final") filter = "url(#createChrome)";
  if (style === "inflate") filter = "url(#createInflate)";
  if (style === "melt") filter = "url(#createMeltA)";
  const finalScale = style === "final" ? mix(1, 1.18, prog(f, TE_OUT + 10, 178, ease.inOutCubic)) : 1;

  const tick = TICKER.filter(([s]) => f >= s).pop();

  return (
    <AbsoluteFill style={{ background: bg }}>
      <Defs>
        <ChromeFilter id="createChrome" liquid={liquid} freq={freq} seed={5} goo={3.2} bevel={7} />
        <ChromeFilter id="createInflate" liquid={10} freq={0.01} seed={2} goo={7} bevel={16} tint="inflate" azimuth={220} />
        <MeltFilter id="createMeltA" amount={70 + Math.sin(f / 3) * 20} fx={0.02} fy={0.004} seed={f % 5} />
        <MeltFilter id="teDissolve" amount={mix(0, 260, prog(f, TE_OUT, TE_OUT + 22))} fx={0.03} fy={0.03} seed={9} />
        <DirBlur id="slideBlur" x={blurX} />
      </Defs>

      {style === "melt" || style === "final" ? <HeatGlow intensity={style === "melt" ? 0.9 : 0.45} y={58} spread={0.9} /> : null}

      {/* camadas de contorno empilhadas (estilo outline) */}
      {style === "outline"
        ? [-3, -2, -1, 1, 2, 3].map((k) => (
            <div key={k} style={{ position: "absolute", left: 0, right: 0, top: 960 - 90 + k * 175 * prog(f, 87, 95, ease.outExpo) }}>
              <CreateWord f={f} style="outline" extra={{ opacity: 1 - Math.abs(k) * 0.22 }} />
            </div>
          ))
        : null}

      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: style === "condensed" ? 960 - 190 : 960 - 120,
          transform: `translateX(${x}px) scale(${punch * finalScale})`,
          filter: blurX > 0.5 ? "url(#slideBlur)" : undefined,
        }}
      >
        <div style={{ filter }}>
          <CreateWord f={f} style={style === "outline" ? "solid" : style} teFilter={style === "final"} />
        </div>
      </div>

      {style === "melt" ? (
        <div
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 960 - 120,
            height: 900,
            overflow: "hidden",
          }}
        >
          <div
            style={{
              transform: `scaleY(${mix(1, 5, prog(f, 102, 114, ease.outExpo))})`,
              transformOrigin: "50% 55%",
              clipPath: "inset(55% 0 0 0)",
              filter: "url(#createMeltA) drop-shadow(0 0 12px #FF581C) drop-shadow(0 0 30px #E90D18)",
            }}
          >
            <CreateWord f={f} style="melt" extra={{ color: C.red }} />
          </div>
        </div>
      ) : null}

      {/* ticker editorial */}
      {tick ? (
        <div
          key={tick[1]}
          style={{
            position: "absolute",
            left: 56,
            top: 560,
            fontFamily: F.italic,
            fontStyle: "italic",
            fontSize: 96,
            color: bg === C.cream ? C.black : C.cream,
            transform: `translateY(${mix(40, 0, prog(f, tick[0], tick[0] + 8, ease.outExpo))}px)`,
            opacity: prog(f, tick[0], tick[0] + 5),
          }}
        >
          {tick[1]}
        </div>
      ) : null}
      <Micro x={56} y={1340} size={22} color={bg === C.cream ? C.black : C.cream} opacity={prog(f, 6, 14)}>
        {`02 / CREATE (v.)\nSTATE ${String(SCHEDULE.findIndex((e) => e[1] === style) + 1).padStart(2, "0")} — ${style.toUpperCase()}`}
      </Micro>
      <Micro x={56} y={1340} size={22} align="right" color={bg === C.cream ? C.black : C.cream} opacity={prog(f, 6, 14)}>
        {"CRIAR —\nDAR FORMA À IMAGINAÇÃO"}
      </Micro>
      {style === "final" ? (
        <Micro x={56} y={1500} size={24} opacity={prog(f, TE_OUT + 30, TE_OUT + 40)}>
          {"[ CREA ]\n← DE CREATE"}
        </Micro>
      ) : null}
      {style === "final" ? (
        <Micro x={56} y={1500} size={24} align="right" opacity={prog(f, TE_OUT + 34, TE_OUT + 44)}>
          {"PARTE 2/2"}
        </Micro>
      ) : null}
    </AbsoluteFill>
  );
};
