import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { C, F, T } from "../theme";
import { Defs, HeatGlow, MeltFilter, Micro, ease, mix, prog, vf } from "../fx";

// CENA 01 — ANTES DE TUDO (0–150)
const HIT = T.criarHit;

const Burst: React.FC<{ f: number }> = ({ f }) => {
  const t = prog(f, 88, 118, ease.outExpo);
  if (f < 86 || f > 135) return null;
  const fade = 1 - prog(f, 110, 135);
  const rays = new Array(56).fill(0).map((_, i) => {
    const a = (i / 56) * Math.PI * 2 + random(`ra${i}`) * 0.1;
    const r0 = 30 + t * (200 + random(`r0${i}`) * 400);
    const r1 = r0 + 40 + random(`r1${i}`) * 520 * t;
    return { a, r0, r1, w: 1 + random(`w${i}`) * 5, c: i % 3 === 0 ? C.cream : i % 3 === 1 ? C.orange : C.red };
  });
  const parts = new Array(90).fill(0).map((_, i) => {
    const a = random(`pa${i}`) * Math.PI * 2;
    const d = t * (150 + random(`pd${i}`) * 900);
    return { x: Math.cos(a) * d, y: Math.sin(a) * d, s: 2 + random(`ps${i}`) * 10, k: i % 4 };
  });
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", opacity: fade }}>
      <g transform="translate(540 960)">
        {rays.map((r, i) => (
          <line
            key={i}
            x1={Math.cos(r.a) * r.r0}
            y1={Math.sin(r.a) * r.r0}
            x2={Math.cos(r.a) * r.r1}
            y2={Math.sin(r.a) * r.r1}
            stroke={r.c}
            strokeWidth={r.w}
            strokeLinecap="round"
          />
        ))}
        {[0, 1, 2].map((k) => (
          <circle
            key={k}
            r={t * (260 + k * 260)}
            fill="none"
            stroke={k === 1 ? C.orange : C.cream}
            strokeWidth={mix(14, 1, t) / (k + 1)}
            opacity={1 - t * 0.6}
          />
        ))}
        {parts.map((p, i) =>
          p.k === 0 ? (
            <rect key={i} x={p.x} y={p.y} width={p.s * 2} height={p.s * 2} fill={C.cream} transform={`rotate(45 ${p.x} ${p.y})`} />
          ) : p.k === 1 ? (
            <circle key={i} cx={p.x} cy={p.y} r={p.s} fill={C.orange} />
          ) : p.k === 2 ? (
            <path key={i} d={`M${p.x} ${p.y - p.s * 2} L${p.x + p.s * 0.4} ${p.y} L${p.x} ${p.y + p.s * 2} L${p.x - p.s * 0.4} ${p.y} Z M${p.x - p.s * 2} ${p.y} L${p.x} ${p.y + p.s * 0.4} L${p.x + p.s * 2} ${p.y} L${p.x} ${p.y - p.s * 0.4} Z`} fill={C.cream} />
          ) : (
            <circle key={i} cx={p.x} cy={p.y} r={p.s * 0.6} fill="none" stroke={C.red} strokeWidth={2} />
          ),
        )}
      </g>
    </svg>
  );
};

const LETTERS = ["C", "R", "I", "A", "R"];

export const CriarWord: React.FC<{ f: number; local?: boolean }> = ({ f }) => {
  // impacto: entra super expandido (wdth 151) e estoura além da tela,
  // depois oscila de forma elástica letra a letra
  const t = f - HIT;
  const e = prog(f, HIT, HIT + 34, ease.outElastic);
  const scaleIn = mix(2.4, 1, prog(f, HIT, HIT + 10, ease.outExpo));
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 690,
        display: "flex",
        justifyContent: "center",
        transform: `scale(${scaleIn}, ${scaleIn * mix(1.5, 1, e)})`,
        transformOrigin: "50% 60%",
      }}
    >
      {LETTERS.map((l, i) => {
        const wave = Math.sin(t / 6 - i * 0.9) * Math.exp(-Math.max(0, t) / 40);
        const wdth = Math.max(25, Math.min(151, mix(151, 40 + i * 6, e) + wave * 60));
        const sy = 1 + wave * 0.12;
        return (
          <span
            key={i}
            style={{
              fontFamily: F.flex,
              fontVariationSettings: vf({ wdth, wght: 1000, opsz: 144, YTUC: 760, XTRA: 468 }),
              fontSize: 480,
              lineHeight: 0.8,
              color: C.cream,
              display: "inline-block",
              transform: `scaleY(${sy})`,
              transformOrigin: "50% 100%",
              letterSpacing: "-0.02em",
            }}
          >
            {l}
          </span>
        );
      })}
    </div>
  );
};

/** cópia derretida e esticada — streaks térmicos (ref. Overthinking) */
export const CriarMelt: React.FC<{ f: number }> = ({ f }) => {
  const t = prog(f, HIT + 4, HIT + 40, ease.outExpo);
  const amount = 40 + Math.sin(f / 9) * 14;
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: 690, height: 1300, overflow: "hidden", pointerEvents: "none" }}>
      <Defs>
        <MeltFilter id="meltCriar" amount={amount} fx={0.011 + Math.sin(f / 23) * 0.002} fy={0.002} seed={11} />
      </Defs>
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          transform: `translateY(${-mix(0, 30, t)}px) scaleY(${mix(1, 4.2, t)})`,
          transformOrigin: "50% 62%",
          clipPath: "inset(62% 0 0 0)",
          filter: "url(#meltCriar) drop-shadow(0 0 10px #FF581C) drop-shadow(0 0 34px #E90D18)",
          opacity: t * 0.95,
        }}
      >
        {LETTERS.map((l, i) => (
          <span
            key={i}
            style={{
              fontFamily: F.flex,
              fontVariationSettings: vf({ wdth: 40 + i * 6, wght: 1000, opsz: 144, YTUC: 760 }),
              fontSize: 480,
              lineHeight: 0.8,
              letterSpacing: "-0.02em",
              background: `linear-gradient(180deg, ${C.cream} 55%, ${C.orange} 68%, ${C.red} 82%, transparent 100%)`,
              WebkitBackgroundClip: "text",
              color: "transparent",
            }}
          >
            {l}
          </span>
        ))}
      </div>
    </div>
  );
};

export const S1Genesis: React.FC = () => {
  const f = useCurrentFrame();

  // cursor
  const cursorOn = f < 34 && Math.floor(f / 8) % 2 === 0;
  // esfera
  const born = prog(f, 28, 44, ease.outBack);
  const pulse = 1 + Math.sin(((f - 40) / 20) * Math.PI * 2) * 0.12 * prog(f, 40, 50);
  const grow = prog(f, 74, 100, ease.inExpo);
  const r = 46 * born * pulse + grow * 1500;
  const sphereOpacity = 1 - prog(f, 98, 112);

  return (
    <AbsoluteFill style={{ background: C.black }}>
      {/* calor residual após a explosão */}
      <HeatGlow intensity={prog(f, 100, 130) * 0.85} y={88} spread={1.3} />

      {f < 36 ? (
        <div
          style={{
            position: "absolute",
            left: 537,
            top: 925,
            width: 6,
            height: 70,
            background: C.cream,
            opacity: cursorOn ? 1 : 0,
            transform: `scaleY(${1 - prog(f, 26, 34)})`,
          }}
        />
      ) : null}

      {f >= 28 && f < 112 ? (
        <div
          style={{
            position: "absolute",
            left: 540 - r,
            top: 960 - r,
            width: r * 2,
            height: r * 2,
            borderRadius: "50%",
            opacity: sphereOpacity,
            background: `radial-gradient(circle at 42% 38%, ${C.cream} 0%, ${C.orange} 18%, ${C.red} 45%, #8a0610 78%, ${C.black} 100%)`,
            boxShadow: `0 0 ${40 + 60 * pulse}px ${C.red}, 0 0 ${160 * pulse}px rgba(255,88,28,0.55)`,
          }}
        />
      ) : null}

      <Burst f={f} />

      {/* ANTES DE TUDO, */}
      {f >= 92 ? (
        <div
          style={{
            position: "absolute",
            left: 70,
            top: 330,
            color: C.cream,
            opacity: prog(f, 92, 104),
            transform: `translateY(${mix(30, 0, prog(f, 92, 108, ease.outExpo))}px)`,
          }}
        >
          <div style={{ fontFamily: F.mono, fontSize: 24, letterSpacing: "0.2em", marginBottom: 18 }}>( 00 — GÊNESE )</div>
          <div style={{ fontFamily: F.italic, fontStyle: "italic", fontSize: 112, lineHeight: 0.9 }}>Antes</div>
          <div
            style={{
              fontFamily: F.wide,
              fontWeight: 800,
              fontSize: 64,
              letterSpacing: "-0.02em",
              marginLeft: 120,
            }}
          >
            DE TUDO,
          </div>
        </div>
      ) : null}

      {f >= HIT ? (
        <>
          <CriarMelt f={f} />
          <CriarWord f={f} />
          <Micro x={70} y={1240} size={22} opacity={prog(f, HIT + 10, HIT + 20)}>
            {"↘ (v.) dar existência\nàquilo que não existia"}
          </Micro>
          <Micro x={70} y={1240} size={22} align="right" opacity={prog(f, HIT + 10, HIT + 20)}>
            {"Nº 001\n/CRIAR"}
          </Micro>
        </>
      ) : null}
    </AbsoluteFill>
  );
};
