import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { C, F } from "../theme";
import { ChromeFilter, Defs, FitLine, HeatGlow, MaskUp, Micro, ease, mix, prog, vf } from "../fx";

// CENA 02 — A ORIGEM DA CRIATIVIDADE (150–330) · frames locais 0–180
type Kind = "star" | "ring" | "grid" | "chrome" | "plus" | "arc" | "glyph" | "bar";
const KINDS: Kind[] = ["star", "ring", "grid", "plus", "arc", "glyph", "bar", "star", "ring", "glyph"];
const GLYPHS = ["C", "R", "I", "A", "R", "✦", "&", "*"];
const GLYPH_FONTS = [F.serif, F.wide, F.druk, F.italic, F.stencil, F.syne];

const field = new Array(46).fill(0).map((_, i) => {
  const s = `fld${i}`;
  return {
    x: (random(s + "x") - 0.5) * 2.4,
    y: (random(s + "y") - 0.5) * 3.6,
    z: 0.6 + random(s + "z") * 7.5,
    kind: (i % 9 === 0 ? "chrome" : KINDS[Math.floor(random(s + "k") * KINDS.length)]) as Kind,
    rot: random(s + "r") * 360,
    spin: (random(s + "sp") - 0.5) * 6,
    size: 60 + random(s + "s") * 160,
    color: [C.cream, C.red, C.orange, C.cream][Math.floor(random(s + "c") * 4)],
    glyph: GLYPHS[i % GLYPHS.length],
    gfont: GLYPH_FONTS[i % GLYPH_FONTS.length],
  };
});

const Shape: React.FC<{ k: Kind; size: number; color: string; glyph: string; gfont: string; ink: string }> = ({ k, size, color, glyph, gfont, ink }) => {
  const c = color === "INK" ? ink : color;
  const s = size;
  switch (k) {
    case "star":
      return (
        <svg width={s} height={s} viewBox="-50 -50 100 100" style={{ overflow: "visible" }}>
          <path d="M0 -50 C4 -10 10 -4 50 0 C10 4 4 10 0 50 C-4 10 -10 4 -50 0 C-10 -4 -4 -10 0 -50Z" fill={c} />
        </svg>
      );
    case "ring":
      return <div style={{ width: s, height: s, borderRadius: "50%", border: `${Math.max(2, s / 18)}px solid ${c}` }} />;
    case "grid":
      return (
        <svg width={s} height={s} viewBox="0 0 100 100">
          {[0, 25, 50, 75, 100].map((v) => (
            <React.Fragment key={v}>
              <line x1={v} y1={0} x2={v} y2={100} stroke={c} strokeWidth={1.5} />
              <line x1={0} y1={v} x2={100} y2={v} stroke={c} strokeWidth={1.5} />
            </React.Fragment>
          ))}
        </svg>
      );
    case "plus":
      return (
        <svg width={s} height={s} viewBox="-50 -50 100 100">
          <rect x={-6} y={-50} width={12} height={100} fill={c} />
          <rect x={-50} y={-6} width={100} height={12} fill={c} />
        </svg>
      );
    case "arc":
      return (
        <svg width={s} height={s} viewBox="-50 -50 100 100" style={{ overflow: "visible" }}>
          <path d="M-45 20 A45 45 0 0 1 45 20" fill="none" stroke={c} strokeWidth={10} strokeLinecap="round" />
        </svg>
      );
    case "bar":
      return <div style={{ width: s * 1.6, height: s * 0.16, background: c }} />;
    case "glyph":
      return (
        <div style={{ fontFamily: gfont, fontWeight: 900, fontSize: s * 1.2, color: c, lineHeight: 1 }}>{glyph}</div>
      );
    case "chrome":
      return (
        <div
          style={{
            width: s * 1.3,
            height: s,
            borderRadius: "48% 52% 40% 60% / 55% 45% 55% 45%",
            background: "#bbb",
            filter: "url(#blobChrome)",
          }}
        />
      );
  }
};

const Field: React.FC<{ f: number; ink: string; converge: number }> = ({ f, ink, converge }) => {
  // a câmera atravessa o campo
  const camZ = mix(0, 6.5, prog(f, 0, 110, (t) => t * (0.6 + 0.4 * t)));
  return (
    <AbsoluteFill>
      {field.map((p, i) => {
        let d = p.z - camZ;
        if (d < 0.25) d += 7.5; // reciclagem infinita
        const sc = 1 / d;
        let x = 540 + p.x * 540 * sc * 1.3;
        let y = 960 + p.y * 540 * sc * 1.3;
        let s = p.size * sc;
        x = mix(x, 540, converge);
        y = mix(y, 960, converge);
        s = s * (1 - converge * 0.85);
        const op = Math.min(1, (8 - d) / 2) * (1 - prog(converge, 0.85, 1));
        if (op <= 0 || s < 2) return null;
        const blur = d < 0.7 ? (0.7 - d) * 30 : 0;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x,
              top: y,
              transform: `translate(-50%,-50%) rotate(${p.rot + f * p.spin}deg)`,
              opacity: op,
              filter: blur ? `blur(${blur}px)` : undefined,
            }}
          >
            <Shape k={p.kind} size={s} color={p.color === C.cream && ink !== C.cream ? "INK" : p.color} glyph={p.glyph} gfont={p.gfont} ink={ink} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

// letras de CRIAR se separando no início
const Shatter: React.FC<{ f: number }> = ({ f }) => {
  const t = prog(f, 0, 16, ease.inExpo);
  if (f > 16) return null;
  const L = ["C", "R", "I", "A", "R"];
  return (
    <div style={{ position: "absolute", top: 690, left: 0, right: 0, display: "flex", justifyContent: "center" }}>
      {L.map((l, i) => {
        const a = (i - 2) * 0.7 + random(`sh${i}`) - 0.5;
        return (
          <span
            key={i}
            style={{
              fontFamily: F.flex,
              fontVariationSettings: vf({ wdth: 40 + i * 6, wght: 1000, opsz: 144, YTUC: 760 }),
              fontSize: 480,
              lineHeight: 0.8,
              color: C.cream,
              display: "inline-block",
              transform: `translate(${Math.sin(a) * t * 1400}px, ${(random(`shy${i}`) - 0.5) * t * 1800}px) rotate(${(random(`shr${i}`) - 0.5) * t * 220}deg) scale(${1 + t * 2})`,
              opacity: 1 - t,
            }}
          >
            {l}
          </span>
        );
      })}
    </div>
  );
};

const WORD_A = 15;
const WORD_B = 45;
const WORD_C = 75;
const CONV = 105;
const PHRASE = 120;

export const S2Origin: React.FC = () => {
  const f = useCurrentFrame();

  let bg: string = C.black;
  let ink: string = C.cream;
  if (f >= WORD_A && f < WORD_B) {
    bg = C.red;
    ink = C.black;
  } else if (f >= WORD_B && f < WORD_C) {
    bg = C.cream;
    ink = C.black;
  } else if (f >= WORD_C && f < CONV) {
    bg = C.orange;
    ink = C.black;
  }

  const converge = prog(f, CONV, PHRASE + 4, ease.inOutCubic);

  // IDEIAS
  const pa = (i: number) => prog(f, WORD_A + i * 2, WORD_A + 9 + i * 2, ease.outExpo);
  // IMAGINAÇÃO — peso em transformação contínua
  const wImag = mix(100, 900, prog(f, WORD_B, WORD_B + 22, ease.inOutCubic));
  const softImag = mix(0, 100, prog(f, WORD_B, WORD_C));

  return (
    <AbsoluteFill style={{ background: bg }}>
      <Defs>
        <ChromeFilter id="blobChrome" liquid={30} freq={0.02} seed={f % 3} goo={3} bevel={8} />
      </Defs>

      {f < PHRASE + 10 ? <Field f={f} ink={ink} converge={converge} /> : null}
      <Shatter f={f} />

      {/* IDEIAS. — stencil monumental */}
      {f >= WORD_A && f < WORD_B ? (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
          <div style={{ display: "flex", transform: `scaleY(${mix(1.9, 2.2, prog(f, WORD_A, WORD_B))})` }}>
            {"IDEIAS.".split("").map((l, i) => (
              <MaskUp key={i} p={pa(i)}>
                <span style={{ fontFamily: F.stencil, fontWeight: 900, fontSize: 330, color: C.black, lineHeight: 0.92, display: "block" }}>{l}</span>
              </MaskUp>
            ))}
          </div>
          <Micro x={70} y={300} color={C.black} size={22}>{"01 — IDEIAS\n(SUBST. FEM. PL.)"}</Micro>
          <Micro x={70} y={1560} color={C.black} size={22} align="right">{"TUDO COMEÇA\nCOM UMA FAÍSCA ✦"}</Micro>
        </AbsoluteFill>
      ) : null}

      {/* imaginação. — serifada viva, peso em mutação */}
      {f >= WORD_B && f < WORD_C ? (
        <AbsoluteFill style={{ justifyContent: "center", paddingLeft: 60 }}>
          {["imagi—", "nação."].map((line, i) => (
            <MaskUp key={i} p={prog(f, WORD_B + i * 4, WORD_B + 12 + i * 4, ease.outExpo)}>
              <div
                style={{
                  fontFamily: F.serif,
                  fontStyle: "italic",
                  fontVariationSettings: vf({ wght: wImag, SOFT: softImag, WONK: 1, opsz: 144 }),
                  fontSize: 290,
                  color: C.black,
                  lineHeight: 0.95,
                  letterSpacing: "-0.04em",
                  marginLeft: i * 110,
                }}
              >
                {line}
              </div>
            </MaskUp>
          ))}
          <Micro x={70} y={300} color={C.black} size={22}>{"02 — IMAGINAÇÃO"}</Micro>
          <Micro x={70} y={1560} color={C.black} size={22} align="right">{"VER O QUE\nAINDA NÃO EXISTE"}</Micro>
        </AbsoluteFill>
      ) : null}

      {/* POSSIBILIDADES — colunas verticais repetidas (ref. editorial brutalista) */}
      {f >= WORD_C && f < CONV ? (
        <AbsoluteFill style={{ overflow: "hidden" }}>
          {[0, 1, 2, 3, 4].map((col) => {
            const center = col === 2;
            const drift = (col % 2 === 0 ? -1 : 1) * (f - WORD_C) * 14 * (center ? 0.3 : 1);
            const enter = prog(f, WORD_C + Math.abs(col - 2) * 2, WORD_C + 12 + Math.abs(col - 2) * 2, ease.outExpo);
            return (
              <div
                key={col}
                style={{
                  position: "absolute",
                  left: 540 + (col - 2) * 205,
                  top: 960,
                  transform: `translate(-50%,-50%) rotate(-90deg) translateX(${drift + (1 - enter) * (col % 2 ? 2000 : -2000)}px)`,
                  whiteSpace: "nowrap",
                }}
              >
                <FitLine
                  text="POSSIBILIDADES"
                  width={1820}
                  size={210}
                  font={F.druk}
                  fill={center ? C.black : C.black}
                  stroke={center ? undefined : C.black}
                  strokeWidth={2.5}
                  heightScale={0.82}
                />
              </div>
            );
          })}
          <Micro x={70} y={64} color={C.black} size={22}>{"03 — POSSIBILIDADES ∞"}</Micro>
        </AbsoluteFill>
      ) : null}

      {/* A CRIATIVIDADE É UM PRESENTE. */}
      {f >= PHRASE - 6 ? (
        <AbsoluteFill>
          <HeatGlow intensity={prog(f, PHRASE, PHRASE + 40) * 0.55} y={100} spread={1.2} />
          <div style={{ position: "absolute", left: 50, top: 520, width: 980 }}>
            <MaskUp p={prog(f, PHRASE, PHRASE + 10, ease.outExpo)}>
              <div style={{ fontFamily: F.italic, fontStyle: "italic", fontSize: 150, color: C.cream, lineHeight: 0.9 }}>A</div>
            </MaskUp>
            <MaskUp p={prog(f, PHRASE + 4, PHRASE + 16, ease.outExpo)}>
              <FitLine text="CRIATIVIDADE" width={980} size={300} font={F.flex} axes={{ wdth: 25, wght: 1000, opsz: 144, YTUC: 760 }} heightScale={0.82} />
            </MaskUp>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 30, marginTop: 10 }}>
              <MaskUp p={prog(f, PHRASE + 10, PHRASE + 22, ease.outExpo)}>
                <div style={{ fontFamily: F.serif, fontStyle: "italic", fontVariationSettings: vf({ wght: 300, SOFT: 100, WONK: 1, opsz: 144 }), fontSize: 170, color: C.cream, lineHeight: 0.95 }}>
                  é um
                </div>
              </MaskUp>
              <Micro x={0} y={0} size={20} opacity={prog(f, PHRASE + 20, PHRASE + 30)}>
                {""}
              </Micro>
            </div>
            <MaskUp p={prog(f, PHRASE + 16, PHRASE + 30, ease.outExpo)}>
              <FitLine text="PRESENTE." width={980} size={190} font={F.wide} weight={900} fill={C.red} heightScale={0.95} />
            </MaskUp>
          </div>
          <Micro x={50} y={430} size={22} opacity={prog(f, PHRASE + 6, PHRASE + 16)}>{"( 04 — A ORIGEM )"}</Micro>
          <Micro x={50} y={1420} size={22} align="right" opacity={prog(f, PHRASE + 24, PHRASE + 34)}>
            {"DO CRIADOR\nPARA AS NOSSAS MÃOS ↗"}
          </Micro>
        </AbsoluteFill>
      ) : null}
    </AbsoluteFill>
  );
};
