import React from "react";
import { AbsoluteFill, interpolateColors, useCurrentFrame } from "remotion";
import { C, F } from "../theme";
import { HeatGlow, MaskUp, Micro, ease, mix, prog, vf } from "../fx";

// CENA 03 — EMANUEL (330–540) · frames locais 0–210
const WORD = ["E", "M", "A", "N", "U", "E", "L"];
const OUT_START = 132;

export const EmanuelRow: React.FC<{
  f: number;
  color: string;
  reveal: boolean;
  wght?: number;
}> = ({ f, color, reveal, wght = 900 }) => (
  <div style={{ display: "flex", justifyContent: "center", alignItems: "flex-end" }}>
    {WORD.map((l, i) => {
      const keep = i < 3;
      const pIn = reveal ? prog(f, 2 + i * 3, 22 + i * 3, ease.outExpo) : 1;
      const k = i - 3;
      const pOut = keep ? 0 : prog(f, OUT_START + k * 4, OUT_START + 16 + k * 4, ease.inExpo);
      const collapse = keep ? 1 : 1 - prog(f, OUT_START + 10 + k * 4, OUT_START + 30 + k * 4, ease.inOutCubic);
      return (
        <div key={i} style={{ maxWidth: 420 * collapse, overflow: "hidden" }}>
          <MaskUp p={pIn * (1 - pOut)} dist={105}>
            <span
              style={{
                display: "block",
                fontFamily: F.serif,
                fontVariationSettings: vf({ wght, opsz: 144, SOFT: 0, WONK: 1 }),
                fontSize: 192,
                lineHeight: 0.86,
                letterSpacing: "-0.03em",
                color,
                padding: "0 1px",
              }}
            >
              {l}
            </span>
          </MaskUp>
        </div>
      );
    })}
  </div>
);

export const S3Emanuel: React.FC = () => {
  const f = useCurrentFrame();
  const zoom = mix(1, 1.12, prog(f, 0, 130, ease.inOutCubic)) * mix(1, 1.55, prog(f, OUT_START + 20, OUT_START + 60, ease.inOutCubic));
  const layers = 14;
  const spread = mix(0, 1, prog(f, 30, 110, ease.inOutCubic)) * (1 - prog(f, OUT_START, OUT_START + 40) * 0.6);
  const heat = prog(f, 10, 90, ease.inOutCubic);

  return (
    <AbsoluteFill style={{ background: C.black }}>
      <HeatGlow intensity={heat} y={52} spread={mix(0.6, 1.2, heat)} />

      <AbsoluteFill style={{ justifyContent: "center", transform: `scale(${zoom})` }}>
        {/* camadas de profundidade (extrusão tipográfica) */}
        {new Array(layers).fill(0).map((_, k) => {
          const n = layers - k;
          const c = interpolateColors(n / layers, [0, 0.4, 1], [C.orange, C.red, "#2a0507"]);
          return (
            <div
              key={k}
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                top: 960 - 170,
                transform: `translateY(${-n * 26 * spread}px) scale(${1 - n * 0.035 * spread}, ${1.9 - n * 0.06 * spread})`,
                transformOrigin: "50% 100%",
                opacity: spread * (0.35 + 0.65 * (1 - n / layers)),
              }}
            >
              <EmanuelRow f={f} color={c} reveal />
            </div>
          );
        })}
        <div style={{ position: "absolute", left: 0, right: 0, top: 960 - 170, transform: "scaleY(1.9)", transformOrigin: "50% 100%" }}>
          <EmanuelRow f={f} color={C.cream} reveal />
        </div>
      </AbsoluteFill>

      {/* editorial */}
      <Micro x={56} y={220} size={24} opacity={prog(f, 8, 18)}>{"01 / THE ORIGIN"}</Micro>
      <Micro x={56} y={220} size={24} align="right" opacity={prog(f, 12, 22)}>{"עִמָּנוּאֵל\nHEB. — IMMANU'EL"}</Micro>
      <div
        style={{
          position: "absolute",
          left: 56,
          top: 1290,
          color: C.cream,
          opacity: prog(f, 60, 74) * (1 - prog(f, OUT_START, OUT_START + 14)),
        }}
      >
        <div style={{ fontFamily: F.mono, fontSize: 24, letterSpacing: "0.14em" }}>EMANUEL —</div>
        <MaskUp p={prog(f, 64, 80, ease.outExpo)}>
          <div style={{ fontFamily: F.italic, fontStyle: "italic", fontSize: 150, lineHeight: 1 }}>Deus conosco.</div>
        </MaskUp>
        <div style={{ fontFamily: F.mono, fontSize: 20, letterSpacing: "0.1em", opacity: 0.7, marginTop: 8 }}>ISAÍAS 7:14 · MATEUS 1:23</div>
      </div>

      {/* EMA isolado */}
      <Micro x={56} y={1500} size={24} opacity={prog(f, OUT_START + 40, OUT_START + 52)}>{"[ EMA ]\n← DE EMANUEL"}</Micro>
      <Micro x={56} y={1500} size={24} align="right" opacity={prog(f, OUT_START + 44, OUT_START + 56)}>{"PARTE 1/2"}</Micro>
    </AbsoluteFill>
  );
};
