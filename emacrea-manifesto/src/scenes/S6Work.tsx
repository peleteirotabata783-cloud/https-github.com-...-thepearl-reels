import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, F } from "../theme";
import { FitLine, MaskUp, Micro, ease, mix, prog, vf } from "../fx";

// CENA 06 — O QUE CRIAMOS (900–1170) · frames locais 0–270
const PHRASES = [0, 62, 124, 186];

/* ---------- blocos de interface conceitual ---------- */
const Bar: React.FC<{ w: number | string; h: number; c: string; p: number; r?: number; style?: React.CSSProperties }> = ({ w, h, c, p, r = 4, style }) => (
  <div style={{ width: w, height: h, borderRadius: r, background: c, transform: `scaleX(${p})`, transformOrigin: "0 50%", ...style }} />
);

const SiteNoir: React.FC<{ f: number }> = ({ f }) => {
  const p = (a: number, b = 14) => prog(f, a, a + b, ease.outExpo);
  return (
    <div style={{ width: "100%", height: "100%", background: "#141010", padding: 34, boxSizing: "border-box", position: "relative", overflow: "hidden" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", opacity: p(2) }}>
        <div style={{ fontFamily: F.wide, fontWeight: 800, fontSize: 22, color: C.cream, letterSpacing: "-0.02em" }}>NOIR®</div>
        <div style={{ display: "flex", gap: 18 }}>
          {[0, 1, 2, 3].map((i) => (
            <Bar key={i} w={46} h={6} c="#6b5d58" p={p(4 + i * 2)} />
          ))}
        </div>
      </div>
      <div style={{ marginTop: 44 }}>
        <MaskUp p={p(10)}>
          <div style={{ fontFamily: F.serif, fontVariationSettings: vf({ wght: 300, opsz: 144, SOFT: 100 }), fontStyle: "italic", fontSize: 74, color: C.cream, lineHeight: 0.95 }}>
            Espaços que
          </div>
        </MaskUp>
        <MaskUp p={p(15)}>
          <div style={{ fontFamily: F.wide, fontWeight: 900, fontSize: 70, color: C.cream, lineHeight: 0.95, letterSpacing: "-0.04em" }}>RESPIRAM.</div>
        </MaskUp>
      </div>
      <div style={{ display: "flex", gap: 16, marginTop: 34 }}>
        {[0, 1, 2].map((i) => (
          <div
            key={i}
            style={{
              flex: 1,
              height: 190,
              borderRadius: 10,
              background: [
                `linear-gradient(160deg, ${C.red}, #3a0406)`,
                `linear-gradient(200deg, ${C.orange}, ${C.red})`,
                `linear-gradient(140deg, #2b2120, #5b4a45)`,
              ][i],
              clipPath: `inset(${(1 - p(24 + i * 5, 16)) * 100}% 0 0 0)`,
            }}
          />
        ))}
      </div>
      <div style={{ display: "flex", gap: 14, marginTop: 26, alignItems: "center" }}>
        <div style={{ padding: "12px 26px", borderRadius: 40, background: C.cream, fontFamily: F.grot, fontWeight: 700, fontSize: 18, color: C.black, transform: `scale(${p(40)})` }}>
          Ver projetos →
        </div>
        <Bar w={180} h={6} c="#6b5d58" p={p(44)} />
      </div>
    </div>
  );
};

const SiteSolar: React.FC<{ f: number }> = ({ f }) => {
  const p = (a: number, b = 14) => prog(f, a, a + b, ease.outExpo);
  return (
    <div style={{ width: "100%", height: "100%", background: C.cream, padding: 34, boxSizing: "border-box", overflow: "hidden" }}>
      <div style={{ display: "flex", justifyContent: "space-between", opacity: p(0) }}>
        <div style={{ fontFamily: F.italic, fontStyle: "italic", fontSize: 30, color: C.black }}>solar.</div>
        <div style={{ fontFamily: F.mono, fontSize: 14, color: C.black }}>MENU ●</div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: 18, marginTop: 30 }}>
        <div>
          <MaskUp p={p(4)}>
            <div style={{ fontFamily: F.flex, fontVariationSettings: vf({ wdth: 25, wght: 1000, opsz: 144 }), fontSize: 150, lineHeight: 0.82, color: C.black }}>
              CAFÉ
            </div>
          </MaskUp>
          <MaskUp p={p(8)}>
            <div style={{ fontFamily: F.flex, fontVariationSettings: vf({ wdth: 25, wght: 1000, opsz: 144 }), fontSize: 150, lineHeight: 0.82, color: C.red }}>
              & LUZ
            </div>
          </MaskUp>
        </div>
        <div style={{ borderRadius: "50%", background: `radial-gradient(circle at 40% 35%, ${C.cream}, ${C.orange} 40%, ${C.red})`, transform: `scale(${p(12, 20)})`, aspectRatio: "1" }} />
      </div>
      <div style={{ display: "flex", gap: 12, marginTop: 26 }}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{ flex: 1, height: 90, borderRadius: 8, border: `2px solid ${C.black}`, transform: `translateY(${(1 - p(20 + i * 3)) * 60}px)`, opacity: p(20 + i * 3) }} />
        ))}
      </div>
    </div>
  );
};

const PhoneSite: React.FC<{ f: number }> = ({ f }) => {
  const p = (a: number, b = 14) => prog(f, a, a + b, ease.outExpo);
  const scroll = mix(0, -260, prog(f, 70, 200, ease.inOutCubic));
  return (
    <div style={{ width: "100%", height: "100%", background: C.orange, overflow: "hidden", position: "relative" }}>
      <div style={{ transform: `translateY(${scroll}px)`, padding: 22 }}>
        <div style={{ fontFamily: F.wide, fontWeight: 900, fontSize: 18, color: C.black, opacity: p(6) }}>KAIRO ✦</div>
        <MaskUp p={p(12)}>
          <div style={{ fontFamily: F.syne, fontWeight: 800, fontSize: 76, lineHeight: 0.86, color: C.black, letterSpacing: "-0.05em", marginTop: 26 }}>
            tempo
            <br />
            certo.
          </div>
        </MaskUp>
        <div style={{ height: 220, borderRadius: 16, background: C.black, marginTop: 20, clipPath: `inset(0 ${(1 - p(22, 18)) * 100}% 0 0 round 16px)`, position: "relative" }}>
          <div style={{ position: "absolute", inset: 24, borderRadius: "50%", border: `3px solid ${C.orange}`, transform: `scale(${p(34)})` }} />
        </div>
        {[0, 1, 2, 3, 4].map((i) => (
          <Bar key={i} w={`${90 - i * 12}%`} h={12} c={C.black} p={p(40 + i * 4)} style={{ marginTop: 16, opacity: 0.85 }} />
        ))}
        <div style={{ height: 160, borderRadius: 16, background: C.cream, marginTop: 22, transform: `scale(${p(60)})` }} />
      </div>
    </div>
  );
};

const Window: React.FC<{ w: number; h: number; children: React.ReactNode; label: string }> = ({ w, h, children, label }) => (
  <div style={{ width: w, height: h, borderRadius: 18, overflow: "hidden", background: "#1d1716", boxShadow: "0 60px 120px rgba(0,0,0,0.6), 0 0 0 2px rgba(255,243,233,0.15)" }}>
    <div style={{ height: 40, display: "flex", alignItems: "center", gap: 9, padding: "0 16px", background: "#231b1a" }}>
      {[C.red, C.orange, C.cream].map((c) => (
        <div key={c} style={{ width: 12, height: 12, borderRadius: 6, background: c, opacity: 0.9 }} />
      ))}
      <div style={{ marginLeft: 18, flex: 1, height: 20, borderRadius: 10, background: "#120d0c", fontFamily: F.mono, fontSize: 12, color: "#8a7c77", display: "flex", alignItems: "center", paddingLeft: 12 }}>
        {label}
      </div>
    </div>
    <div style={{ height: h - 40 }}>{children}</div>
  </div>
);

const Phone: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ width: 330, height: 680, borderRadius: 54, padding: 12, background: "#0b0606", boxShadow: "0 50px 110px rgba(0,0,0,0.65), inset 0 0 0 2px #4a3c38" }}>
    <div style={{ width: "100%", height: "100%", borderRadius: 44, overflow: "hidden", position: "relative" }}>
      {children}
      <div style={{ position: "absolute", top: 12, left: "50%", width: 96, height: 26, borderRadius: 14, background: "#0b0606", transform: "translateX(-50%)" }} />
    </div>
  </div>
);

/* ---------- frases cinéticas ---------- */
const Phrase: React.FC<{ f: number }> = ({ f }) => {
  const idx = PHRASES.filter((s) => f >= s).length - 1;
  const s = PHRASES[idx];
  const p = (d: number, len = 12) => prog(f, s + d, s + d + len, ease.outExpo);
  const out = idx < 3 ? prog(f, PHRASES[idx + 1] - 6, PHRASES[idx + 1]) : 0;
  const box: React.CSSProperties = { position: "absolute", left: 56, top: 190, width: 968, opacity: 1 - out };
  const ink = idx === 3 ? C.black : C.cream;
  switch (idx) {
    case 0:
      return (
        <div style={box}>
          <MaskUp p={p(0)}>
            <FitLine text="CRIAMOS" width={968} size={200} font={F.wide} weight={900} heightScale={0.86} />
          </MaskUp>
          <MaskUp p={p(5)}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 24 }}>
              <span style={{ fontFamily: F.italic, fontStyle: "italic", fontSize: 220, color: C.orange, lineHeight: 0.9 }}>sites.</span>
              <span style={{ fontFamily: F.mono, fontSize: 22, color: C.cream, letterSpacing: "0.1em" }}>(WEB / UI / DEV)</span>
            </div>
          </MaskUp>
        </div>
      );
    case 1: {
      const wdth = mix(25, 100, prog(f, s, s + 40, ease.inOutCubic));
      return (
        <div style={box}>
          <MaskUp p={p(0)}>
            <FitLine text="TRANSFORMAMOS" width={mix(700, 968, prog(f, s, s + 40, ease.inOutCubic))} size={170} font={F.flex} axes={{ wdth, wght: 1000, opsz: 144, YTUC: 760 }} heightScale={0.85} />
          </MaskUp>
          <MaskUp p={p(6)}>
            <div style={{ fontFamily: F.serif, fontStyle: "italic", fontVariationSettings: vf({ wght: 900, opsz: 144, SOFT: 100, WONK: 1 }), fontSize: 230, color: C.red, lineHeight: 0.92, letterSpacing: "-0.04em" }}>
              ideias.
            </div>
          </MaskUp>
        </div>
      );
    }
    case 2:
      return (
        <div style={box}>
          <MaskUp p={p(0)}>
            <FitLine text="CONSTRUÍMOS" width={968} size={250} font={F.druk} heightScale={1.02} baseline={0.86} />
          </MaskUp>
          <MaskUp p={p(5)}>
            <FitLine text="EXPERIÊNCIAS." width={968} size={220} font={F.stencil} weight={900} fill={C.orange} heightScale={1.0} baseline={0.86} />
          </MaskUp>
        </div>
      );
    default:
      return (
        <div style={box}>
          <MaskUp p={p(4)}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 22 }}>
              <span style={{ fontFamily: F.syne, fontWeight: 800, fontSize: 165, color: ink, letterSpacing: "-0.06em", lineHeight: 0.9 }}>design</span>
              <span style={{ fontFamily: F.italic, fontStyle: "italic", fontSize: 100, color: ink }}>com</span>
            </div>
          </MaskUp>
          <MaskUp p={p(9)}>
            <FitLine text="PROPÓSITO." width={968} size={190} font={F.wide} weight={900} fill={C.cream} heightScale={0.96} />
          </MaskUp>
        </div>
      );
  }
};

export const S6Work: React.FC = () => {
  const f = useCurrentFrame();
  const enter = prog(f, 0, 26, ease.outExpo);
  const orbit = mix(-26, 18, prog(f, 0, 270, ease.inOutCubic));
  const redWipe = prog(f, PHRASES[3] - 4, PHRASES[3] + 10, ease.inOutExpo);
  const swap = prog(f, 118, 132, ease.inOutExpo); // troca de site no navegador
  const exit = prog(f, 258, 270, ease.inExpo);

  return (
    <AbsoluteFill style={{ background: C.black, overflow: "hidden" }}>
      {/* grid suíço */}
      <svg width={1080} height={1920} style={{ position: "absolute", opacity: 0.16 }}>
        {new Array(7).fill(0).map((_, i) => (
          <line key={`v${i}`} x1={56 + i * 161.3} y1={0} x2={56 + i * 161.3} y2={1920} stroke={C.cream} strokeWidth={1} />
        ))}
        {new Array(13).fill(0).map((_, i) => (
          <line key={`h${i}`} x1={0} y1={i * 160} x2={1080} y2={i * 160} stroke={C.cream} strokeWidth={1} />
        ))}
      </svg>
      {/* virada para o vermelho em PROPÓSITO */}
      <AbsoluteFill style={{ background: C.red, clipPath: `inset(${(1 - redWipe) * 100}% 0 0 0)` }} />

      {/* palco 3D */}
      <AbsoluteFill style={{ perspective: 1900, perspectiveOrigin: "50% 60%" }}>
        <div
          style={{
            position: "absolute",
            left: 540,
            top: 1230,
            transformStyle: "preserve-3d",
            transform: `translateY(${(1 - enter) * 700 + exit * 900}px) rotateX(${mix(26, 14, enter)}deg) rotateY(${orbit}deg) rotateZ(-3deg)`,
          }}
        >
          {/* navegador */}
          <div style={{ position: "absolute", transform: "translate(-560px,-330px) translateZ(-60px)", transformStyle: "preserve-3d" }}>
            <Window w={900} h={600} label={swap < 0.5 ? "noir.studio/arquitetura" : "solar.cafe"}>
              <div style={{ position: "relative", width: "100%", height: "100%" }}>
                <div style={{ position: "absolute", inset: 0 }}>
                  <SiteNoir f={f - 8} />
                </div>
                <div style={{ position: "absolute", inset: 0, clipPath: `inset(0 0 0 ${(1 - swap) * 100}%)` }}>
                  <SiteSolar f={f - 126} />
                </div>
              </div>
            </Window>
          </div>
          {/* smartphone */}
          <div style={{ position: "absolute", transform: `translate(120px,-240px) translateZ(${mix(120, 260, prog(f, 30, 200))}px) rotateY(-18deg) translateY(${Math.sin(f / 16) * 14}px)` }}>
            <Phone>
              <PhoneSite f={f - 20} />
            </Phone>
          </div>
          {/* chips flutuantes */}
          <div style={{ position: "absolute", transform: `translate(-600px,190px) translateZ(220px) translateY(${Math.sin(f / 13) * 10}px)`, display: "flex", gap: 10, opacity: prog(f, 40, 52) }}>
            {[C.black, C.red, C.orange, C.cream].map((c) => (
              <div key={c} style={{ width: 62, height: 62, borderRadius: 31, background: c, boxShadow: "0 0 0 2px rgba(255,243,233,0.4)" }} />
            ))}
          </div>
          <div
            style={{
              position: "absolute",
              transform: `translate(-140px,250px) translateZ(300px) rotateZ(-6deg) translateY(${Math.cos(f / 15) * 10}px)`,
              background: C.cream,
              borderRadius: 14,
              padding: "14px 22px",
              opacity: prog(f, 70, 82),
              display: "flex",
              alignItems: "center",
              gap: 16,
            }}
          >
            <span style={{ fontFamily: F.serif, fontVariationSettings: vf({ wght: 900, opsz: 144, WONK: 1 }), fontSize: 64, color: C.black, lineHeight: 1 }}>Aa</span>
            <span style={{ fontFamily: F.mono, fontSize: 15, color: C.black }}>FRAUNCES / 900{"\n"}</span>
          </div>
          {/* cursor */}
          <svg
            width={46}
            height={56}
            viewBox="0 0 24 30"
            style={{
              position: "absolute",
              transform: `translate(${mix(-200, 170, prog(f, 40, 80, ease.inOutCubic))}px, ${mix(-60, 30, prog(f, 40, 80, ease.inOutCubic))}px) translateZ(340px) scale(${f > 80 && f < 86 ? 0.85 : 1})`,
              opacity: prog(f, 36, 44) * (1 - prog(f, 110, 118)),
            }}
          >
            <path d="M2 2 L2 24 L8 18 L12 28 L16 26 L12 17 L21 17 Z" fill={C.cream} stroke={C.black} strokeWidth={1.6} />
          </svg>
        </div>
      </AbsoluteFill>

      <Phrase f={f} />
      <Micro x={56} y={120} size={20} color={f >= PHRASES[3] ? C.black : C.cream}>
        {`04 / O QUE CRIAMOS — ${String(PHRASES.filter((s) => f >= s).length).padStart(2, "0")}/04`}
      </Micro>
      <Micro x={56} y={120} size={20} align="right" color={f >= PHRASES[3] ? C.black : C.cream}>
        {"CONCEPT INTERFACES ©2026"}
      </Micro>
    </AbsoluteFill>
  );
};
