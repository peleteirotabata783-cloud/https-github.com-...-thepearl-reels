import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C, F } from "../theme";
import { ChromeFilter, Defs, FitLine, HeatGlow, MaskUp, MeltFilter, Micro, ease, mix, prog, vf } from "../fx";
import { Logo } from "../Logo";

// CENA 07 — O MANIFESTO FINAL (1170–1350) · frames locais 0–180
const CUTS = [0, 18, 36, 54, 72];
const LOGO = 90;

export const S7Manifesto: React.FC = () => {
  const f = useCurrentFrame();
  const idx = CUTS.filter((c) => f >= c).length - 1;
  const s = CUTS[idx];
  const pop = prog(f, s, s + 9, ease.outExpo);
  const sc = mix(1.22, 1, pop);
  const drift = mix(0, 1, prog(f, s, s + 18));

  if (f >= LOGO) {
    const p = (a: number, len = 16) => prog(f, LOGO + a, LOGO + a + len, ease.outExpo);
    return (
      <AbsoluteFill style={{ background: C.black }}>
        <HeatGlow intensity={p(0, 40)} y={50} spread={mix(0.7, 1.05, p(0, 60))} />
        <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 45% at 50% 50%, transparent 30%, ${C.black} 90%)` }} />
        <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
          <div style={{ opacity: p(2, 10), transform: `scale(${mix(0.94, 1, p(2, 50))})`, filter: `blur(${(1 - p(2, 12)) * 14}px)`, marginTop: -60 }}>
            <Logo width={880} studioOpacity={p(14)} />
          </div>
        </AbsoluteFill>
        <div style={{ position: "absolute", left: 0, right: 0, top: 1210, textAlign: "center", color: C.cream }}>
          <MaskUp p={p(22)}>
            <div style={{ fontFamily: F.wide, fontWeight: 600, fontSize: 34, letterSpacing: "0.22em" }}>CREATIVITY WITH PURPOSE.</div>
          </MaskUp>
        </div>
        <Micro x={0} y={1720} size={22} opacity={p(32)} align="left" font={F.mono}>
          <div style={{ width: 1080, textAlign: "center", letterSpacing: "0.3em" }}>RIO DE JANEIRO — BRASIL</div>
        </Micro>
        <Micro x={56} y={64} size={20} opacity={p(32) * 0.8}>{"EMACREA STUDIO ►\nMANIFESTO Nº 01"}</Micro>
        <Micro x={56} y={64} size={20} align="right" opacity={p(32) * 0.8}>{"EMANUEL + CREATE\n✦ 2026"}</Micro>
      </AbsoluteFill>
    );
  }

  const cards: { bg: string; node: React.ReactNode; label: string; ink: string }[] = [
    {
      bg: C.red,
      ink: C.black,
      label: "I.",
      node: (
        <div style={{ width: 1040 }}>
          <div style={{ fontFamily: F.italic, fontStyle: "italic", fontSize: 200, color: C.black, lineHeight: 0.8, marginLeft: 20 }}>A</div>
          <FitLine text="CRIATIVIDADE" width={1040} size={440} font={F.flex} axes={{ wdth: 25, wght: 1000, opsz: 144, YTUC: 760 }} fill={C.black} heightScale={0.8} />
        </div>
      ),
    },
    {
      bg: C.black,
      ink: C.cream,
      label: "II.",
      node: (
        <div style={{ width: 1000 }}>
          <div style={{ fontFamily: F.serif, fontStyle: "italic", fontVariationSettings: vf({ wght: 300, SOFT: 100, WONK: 1, opsz: 144 }), fontSize: 190, color: C.cream, lineHeight: 0.9 }}>
            é um
          </div>
          <div style={{ filter: "url(#endChrome)" }}>
            <FitLine text="PRESENTE." width={1000} size={230} font={F.syne} weight={800} fill="#ccc" heightScale={1.05} />
          </div>
        </div>
      ),
    },
    {
      bg: C.cream,
      ink: C.black,
      label: "III.",
      node: (
        <div
          style={{
            fontFamily: F.flex,
            fontVariationSettings: vf({ wdth: mix(151, 48, prog(f, 36, 54, ease.outElastic)), wght: 1000, opsz: 144, YTUC: 760 }),
            fontSize: 390,
            color: C.red,
            lineHeight: 0.8,
            whiteSpace: "nowrap",
            transform: `scaleY(${mix(1.6, 1.15, prog(f, 36, 50, ease.outElastic))})`,
          }}
        >
          CRIAR
        </div>
      ),
    },
    {
      bg: C.black,
      ink: C.cream,
      label: "IV.",
      node: (
        <div style={{ width: 1000 }}>
          <FitLine text="É A" width={520} size={300} font={F.druk} heightScale={1} baseline={0.86} />
          <FitLine text="NOSSA" width={1000} size={420} font={F.druk} fill={C.orange} heightScale={1} baseline={0.86} />
        </div>
      ),
    },
    {
      bg: C.red,
      ink: C.cream,
      label: "V.",
      node: (
        <div style={{ position: "relative", width: 1020 }}>
          <FitLine text="RESPOSTA." width={1020} size={230} font={F.wide} weight={900} fill={C.cream} heightScale={1} />
          <div style={{ position: "absolute", left: 0, top: 0, width: 1020, height: 900, overflow: "hidden", pointerEvents: "none" }}>
            <div style={{ transform: `scaleY(${mix(1, 4, prog(f, 74, 88, ease.outExpo))})`, transformOrigin: "50% 60%", clipPath: "inset(60% 0 0 0)", filter: "url(#endMelt)", opacity: 0.9 }}>
              <FitLine text="RESPOSTA." width={1020} size={230} font={F.wide} weight={900} fill={C.black} heightScale={1} />
            </div>
          </div>
        </div>
      ),
    },
  ];
  const card = cards[idx];

  return (
    <AbsoluteFill style={{ background: card.bg }}>
      <Defs>
        <ChromeFilter id="endChrome" liquid={mix(40, 6, prog(f, 18, 34))} freq={0.007} seed={8} goo={3} bevel={7} tint="heat" />
        <MeltFilter id="endMelt" amount={70} fx={0.016} fy={0.003} seed={f % 4} />
      </Defs>
      {idx === 1 ? <HeatGlow intensity={0.5} y={70} /> : null}
      <AbsoluteFill style={{ justifyContent: "center", alignItems: "center" }}>
        <div style={{ transform: `scale(${sc}) translateY(${-drift * 20}px) rotate(${(idx % 2 ? -1 : 1) * (1 - pop) * 3}deg)` }}>{card.node}</div>
      </AbsoluteFill>
      <Micro x={56} y={140} size={24} color={card.ink}>{`05 / MANIFESTO — ${card.label}`}</Micro>
      <Micro x={56} y={1740} size={22} color={card.ink} align="right">{"EMACREA STUDIO"}</Micro>
    </AbsoluteFill>
  );
};
