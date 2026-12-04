import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { C, F } from "../theme";
import { ChromeFilter, Defs, HeatGlow, MaskUp, MeltFilter, Micro, ease, mix, prog, vf } from "../fx";
import { Logo } from "../Logo";

// CENA 05 — O NASCIMENTO DA EMACREA (720–900) · frames locais 0–180
const HIT = 120;
const L1 = 70; // EMANUEL + CREATE
const L2 = 95; // EMA + CREA

export const S5Union: React.FC = () => {
  const f = useCurrentFrame();

  const approach = prog(f, 0, HIT, (t) => t * t);
  const shakeAmp = prog(f, 40, HIT) * 7;
  const shake = (k: string) => (random(`${k}${f}`) - 0.5) * shakeAmp;
  const split = 1 - prog(f, HIT - 4, HIT + 6, ease.inExpo); // painéis colapsam
  const wave = prog(f, HIT, HIT + 22, ease.outExpo);
  const born = prog(f, HIT + 2, HIT + 26, ease.outExpo);
  const meltIn = 1 - prog(f, HIT + 2, HIT + 30, ease.outExpo);

  return (
    <AbsoluteFill style={{ background: C.black, overflow: "hidden" }}>
      <Defs>
        <ChromeFilter id="unionChrome" liquid={mix(30, 0, born)} freq={0.008} seed={4} goo={3} bevel={8} tint="heat" />
        <MeltFilter id="unionMelt" amount={meltIn * 160} fx={0.01} fy={0.002} seed={13} />
      </Defs>

      {/* Painéis divididos */}
      {split > 0 ? (
        <>
          <div
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: 540,
              height: 1920,
              background: C.black,
              transform: `scaleX(${split})`,
              transformOrigin: "0% 50%",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                position: "absolute",
                left: 270 + approach * 150 + shake("a"),
                top: 960 + shake("b"),
                transform: "translate(-50%,-50%) rotate(-90deg)",
                fontFamily: F.serif,
                fontVariationSettings: vf({ wght: 900, opsz: 144, SOFT: 0, WONK: 1 }),
                fontSize: 560,
                lineHeight: 0.8,
                color: C.cream,
                letterSpacing: "-0.04em",
              }}
            >
              EMA
            </div>
            <Micro x={40} y={110} size={20} opacity={prog(f, 4, 14)}>{"EMANUEL\nDEUS CONOSCO"}</Micro>
          </div>
          <div
            style={{
              position: "absolute",
              left: 540,
              top: 0,
              width: 540,
              height: 1920,
              background: C.red,
              transform: `scaleX(${split})`,
              transformOrigin: "100% 50%",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                position: "absolute",
                left: 270 - approach * 150 + shake("c"),
                top: 960 + shake("d"),
                transform: "translate(-50%,-50%) rotate(90deg)",
                fontFamily: F.wide,
                fontWeight: 900,
                fontSize: 380,
                lineHeight: 0.8,
                color: C.black,
                letterSpacing: "-0.05em",
              }}
            >
              CREA
            </div>
            <Micro x={40} y={1740} size={20} color={C.black} align="right" opacity={prog(f, 4, 14)}>{"CREATE\nCRIAR"}</Micro>
          </div>
          {/* costura central */}
          <div style={{ position: "absolute", left: 539, top: 0, width: 2, height: 1920, background: C.cream, opacity: 0.6 * split }} />
        </>
      ) : null}

      {/* Equações tipográficas */}
      {f >= L1 && f < HIT ? (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
          <div
            style={{
              background: C.cream,
              padding: "26px 40px 18px",
              transform: `rotate(${f < L2 ? -4 : 3}deg) scale(${mix(1.25, 1, prog(f, f < L2 ? L1 : L2, (f < L2 ? L1 : L2) + 7, ease.outExpo))})`,
              boxShadow: `0 0 80px rgba(233,13,24,0.5)`,
            }}
          >
            {f < L2 ? (
              <div style={{ fontFamily: F.druk, fontSize: 150, color: C.black, lineHeight: 1, letterSpacing: "0.01em" }}>
                EMANUEL <span style={{ color: C.red }}>+</span> CREATE
              </div>
            ) : (
              <div style={{ fontFamily: F.wide, fontWeight: 900, fontSize: 132, color: C.black, lineHeight: 1, letterSpacing: "-0.03em" }}>
                EMA<span style={{ color: C.red, fontFamily: F.italic, fontWeight: 400, fontStyle: "italic" }}> + </span>CREA
              </div>
            )}
          </div>
        </AbsoluteFill>
      ) : null}

      {/* Onda térmica de união */}
      {f >= HIT - 2 ? (
        <>
          <AbsoluteFill
            style={{
              background: `linear-gradient(180deg, transparent ${mix(-40, 120, wave) - 30}%, ${C.red} ${mix(-40, 120, wave) - 14}%, ${C.orange} ${mix(-40, 120, wave) - 4}%, ${C.cream} ${mix(-40, 120, wave)}%, ${C.orange} ${mix(-40, 120, wave) + 4}%, ${C.red} ${mix(-40, 120, wave) + 14}%, transparent ${mix(-40, 120, wave) + 30}%)`,
              opacity: 1 - prog(f, HIT + 16, HIT + 26),
              filter: "blur(18px)",
            }}
          />
          <HeatGlow intensity={born} y={56} spread={1.1} />
        </>
      ) : null}

      {/* EMACREA — fusão: EMA serifada + CREA futurista -> logomarca */}
      {f >= HIT ? (
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
          <div
            style={{
              position: "absolute",
              top: 840,
              display: "flex",
              alignItems: "baseline",
              opacity: 1 - prog(f, HIT + 14, HIT + 24),
              filter: "url(#unionMelt)",
              transform: `scale(${mix(1.3, 1, born)})`,
            }}
          >
            <span style={{ fontFamily: F.serif, fontVariationSettings: vf({ wght: 900, opsz: 144, WONK: 1 }), fontSize: 150, color: C.cream, letterSpacing: "-0.04em" }}>EMA</span>
            <span style={{ fontFamily: F.syne, fontWeight: 800, fontSize: 150, color: "#ccc", letterSpacing: "-0.05em", filter: "url(#unionChrome)" }}>CREA</span>
          </div>
          <div
            style={{
              position: "absolute",
              top: 800,
              opacity: prog(f, HIT + 12, HIT + 22),
              transform: `scale(${mix(0.92, 1, prog(f, HIT + 12, HIT + 60, ease.outExpo))})`,
              filter: `blur(${(1 - prog(f, HIT + 12, HIT + 22)) * 12}px)`,
            }}
          >
            <Logo width={860} studioOpacity={prog(f, HIT + 26, HIT + 36)} />
          </div>
        </AbsoluteFill>
      ) : null}

      {f >= HIT + 20 ? (
        <>
          <div style={{ position: "absolute", left: 56, top: 1270, color: C.cream }}>
            <MaskUp p={prog(f, HIT + 22, HIT + 36, ease.outExpo)}>
              <div style={{ fontFamily: F.mono, fontSize: 26, letterSpacing: "0.12em" }}>
                EMA<span style={{ opacity: 0.45 }}>NUEL</span> + CREA<span style={{ opacity: 0.45 }}>TE</span>
              </div>
            </MaskUp>
            <MaskUp p={prog(f, HIT + 26, HIT + 42, ease.outExpo)}>
              <div style={{ fontFamily: F.italic, fontStyle: "italic", fontSize: 76, lineHeight: 1.05, marginTop: 14 }}>
                Deus conosco,
                <br />
                enquanto criamos.
              </div>
            </MaskUp>
          </div>
          <Micro x={56} y={540} size={22} opacity={prog(f, HIT + 24, HIT + 34)}>{"03 / THE NAME"}</Micro>
          <Micro x={56} y={540} size={22} align="right" opacity={prog(f, HIT + 24, HIT + 34)}>{"EST. RIO DE JANEIRO"}</Micro>
        </>
      ) : null}
    </AbsoluteFill>
  );
};
