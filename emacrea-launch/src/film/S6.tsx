import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { C, CSSFONT, CW, M } from "../theme";
import { BoxGlyph, useFonts, layoutWord } from "../type/glyphs";
import { Label, Reg, Serif } from "../print";
import { E, lerp, p } from "../anim";
import { Reveal, Stage } from "./Stage";

// CENA 06 — 0:21–0:27 (360 frames) · interfaces que ocupam a tela
const T: React.FC<{ x: number; y: number; size: number; children: React.ReactNode; color?: string; font?: string; weight?: number; anchor?: "start" | "end" | "middle"; vs?: string; spacing?: string }> = ({
  x, y, size, children, color = C.black, font = CSSFONT.mono, weight = 400, anchor = "start", vs, spacing,
}) => (
  <text x={x} y={y} fill={color} textAnchor={anchor} style={{ fontFamily: font, fontSize: size, fontWeight: weight, fontVariationSettings: vs, letterSpacing: spacing }}>
    {children}
  </text>
);

const Editorial: React.FC<{ f: number }> = ({ f }) => {
  const r = (a: number, d = 22) => p(f, a, a + d, E.out);
  return (
    <g>
      <rect x={0} y={0} width={1080} height={640} fill={C.cream} />
      {[264, 528, 792].map((x, i) => (
        <line key={x} x1={x} y1={0} x2={x} y2={640 * r(4 + i * 3, 30)} stroke={C.black} strokeOpacity={0.08} />
      ))}
      <Reveal id="e1" x={60} y={50} w={200} h={60} t={r(20)}><Serif x={M} y={92} size={46}>Folha</Serif></Reveal>
      <Reveal id="e2" x={290} y={60} w={520} h={34} t={r(26)}><T x={300} y={84} size={14} spacing="0.12em">ENSAIOS     PROJETOS     ARQUIVO     SOBRE</T></Reveal>
      <Reveal id="e3" x={900} y={60} w={120} h={34} t={r(30)}><T x={1016} y={84} size={14} anchor="end">Nº 14 ●</T></Reveal>
      <line x1={M} y1={116} x2={M + 952 * r(22, 40)} y2={116} stroke={C.black} strokeWidth={1} />
      <Reveal id="e4" x={60} y={152} w={500} h={34} t={r(34)}><T x={M} y={176} size={14} spacing="0.12em">ARQUITETURA — LEITURA DE 12 MIN</T></Reveal>
      <Reveal id="e5" x={56} y={200} w={560} h={110} t={r(40)}><Serif x={M - 4} y={290} size={100} italic={false} spacing={-0.03}>O silêncio</Serif></Reveal>
      <Reveal id="e6" x={56} y={300} w={560} h={110} t={r(46)}><Serif x={M - 4} y={386} size={100} italic={false} spacing={-0.03}>também é</Serif></Reveal>
      <Reveal id="e7" x={56} y={396} w={560} h={110} t={r(52)}><Serif x={M - 4} y={482} size={100} spacing={-0.03}>forma.</Serif></Reveal>
      <Reveal id="e8" x={60} y={536} w={560} h={34} t={r(66)}><T x={M} y={560} size={14} spacing="0.1em">TEXTO — M. ALVES · FOTOS — ESTÚDIO NORTE</T></Reveal>
      <clipPath id="eimg"><rect x={648} y={150 + 420 * (1 - r(46, 34))} width={460} height={420} /></clipPath>
      <g clipPath="url(#eimg)">
        <rect x={648} y={150} width={460} height={420} fill={C.black} />
        <path d={`M720 570 L720 ${lerp(570, 330, r(66, 30))} A118 118 0 0 1 956 ${lerp(570, 330, r(66, 30))} L956 570 Z`} fill={C.cream} />
        <circle cx={1010} cy={230} r={26 * p(f, 86, 104, E.back)} fill={C.cream} />
      </g>
      <Reveal id="e9" x={644} y={580} w={420} h={30} t={r(90)}><T x={648} y={598} size={13} spacing="0.1em">FIG. 01 — CASA SOBRE O VAZIO</T></Reveal>
    </g>
  );
};

const Commerce: React.FC<{ f: number }> = ({ f }) => {
  const r = (a: number, d = 22) => p(f, a, a + d, E.out);
  const cursorT = p(f, 176, 216, E.inOut);
  const click = f >= 218 && f < 228;
  const count = f >= 222 ? 3 : 2;
  const pulse = 1 + 0.35 * (p(f, 222, 228, E.out) - p(f, 228, 246, E.out));
  return (
    <g>
      <rect x={0} y={900} width={1080} height={540} fill={C.acid} />
      <Reveal id="c1" x={60} y={930} w={220} h={50} t={r(108)}><T x={M} y={966} size={34} font={CSSFONT.unbounded} weight={900}>SUMO°</T></Reveal>
      <Reveal id="c2" x={320} y={940} w={420} h={30} t={r(114)}><T x={330} y={960} size={14} spacing="0.12em">LOJA    SABORES    ASSINATURA</T></Reveal>
      <g transform={`translate(1000 954) scale(${p(f, 118, 136, E.back) * pulse})`}>
        <circle r={22} fill={C.black} />
        <T x={0} y={5} size={15} color={C.acid} anchor="middle" weight={500}>{String(count)}</T>
      </g>
      <Reveal id="c3" x={50} y={1000} w={620} h={170} t={r(118, 26)}><T x={M - 6} y={1150} size={168} font={CSSFONT.unbounded} weight={900} color={C.blue} spacing="-0.04em">SUCO</T></Reveal>
      <Reveal id="c4" x={50} y={1160} w={620} h={170} t={r(126, 26)}><T x={M - 6} y={1308} size={168} font={CSSFONT.unbounded} weight={900} color={C.blue} spacing="-0.04em">VIVO.</T></Reveal>
      <Reveal id="c5" x={60} y={1360} w={560} h={30} t={r(140)}><T x={M} y={1380} size={15} spacing="0.06em">PRENSADO A FRIO · ENTREGA EM 2H · RIO</T></Reveal>
      <clipPath id="ccard"><rect x={650} y={1010 + 400 * (1 - r(128, 30))} width={366} height={400} rx={26} /></clipPath>
      <g clipPath="url(#ccard)">
        <rect x={650} y={1010} width={366} height={400} rx={26} fill={C.cream} />
        <circle cx={833} cy={1150} r={104 * p(f, 146, 170, E.back)} fill={C.red} />
        <g transform={`translate(0 ${(1 - r(156, 24)) * 240})`}>
          <rect x={803} y={1062} width={60} height={176} rx={14} fill={C.black} />
          <rect x={803} y={1130} width={60} height={46} fill={C.acid} />
        </g>
        <Reveal id="c6" x={670} y={1282} w={330} h={52} t={r(160)}>
          <T x={676} y={1300} size={15} weight={500}>LARANJA + GENGIBRE</T>
          <T x={676} y={1328} size={15}>R$ 14,90</T>
        </Reveal>
        <g transform={`translate(833 1372) scale(${click ? 0.94 : 1})`}>
          <rect x={-157} y={-22} width={314 * r(164, 20)} height={44} rx={22} fill={C.blue} />
          <T x={0} y={6} size={14} color={C.cream} anchor="middle" weight={500}>{r(170, 10) > 0.5 ? (count === 3 ? "ADICIONADO ✓" : "ADICIONAR  +") : ""}</T>
        </g>
      </g>
      <g transform={`translate(640 1012) rotate(${lerp(-60, -14, r(172, 26))}) scale(${p(f, 172, 192, E.back)})`}>
        <circle r={54} fill={C.red} />
        <text x={0} y={8} textAnchor="middle" style={{ fontFamily: CSSFONT.unbounded, fontWeight: 900, fontSize: 22 }} fill={C.black}>NOVO</text>
      </g>
      {/* cursor */}
      <g transform={`translate(${lerp(520, 900, cursorT)} ${lerp(1250, 1360, cursorT)}) scale(${click ? 0.88 : 1})`} opacity={p(f, 170, 178) * (1 - p(f, 250, 260))}>
        <path d="M0 0 l0 40 l11 -11 l8 18 l7 -3 l-8 -17 l16 0 z" fill={C.black} stroke={C.cream} strokeWidth={2} />
      </g>
    </g>
  );
};

const Institutional: React.FC<{ f: number }> = ({ f }) => {
  const r = (a: number, d = 22) => p(f, a, a + d, E.out);
  const n48 = Math.round(interpolate(f, [250, 292], [0, 48], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: E.out }));
  const n12 = Math.round(interpolate(f, [256, 292], [0, 12], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: E.out }));
  return (
    <g>
      <rect x={0} y={1600} width={1080} height={320} fill={C.black} />
      <Reveal id="i1" x={60} y={1636} w={400} h={34} t={r(228)}>
        <T x={M} y={1660} size={22} color={C.cream} font={CSSFONT.archivo} vs={'"wdth" 125, "wght" 700'} spacing="0.3em">VALE NORTE</T>
      </Reveal>
      <Reveal id="i2" x={760} y={1638} w={260} h={30} t={r(234)}><T x={1016} y={1658} size={14} color={C.cream} anchor="end" spacing="0.1em">RELATÓRIO 2026 →</T></Reveal>
      <line x1={M} y1={1686} x2={M + 952 * r(232, 40)} y2={1686} stroke={C.cream} strokeOpacity={0.35} />
      <Reveal id="i3" x={56} y={1700} w={640} h={92} t={r(242, 26)}><Serif x={M - 2} y={1776} size={74} color={C.cream} italic={false}>Construindo o que</Serif></Reveal>
      <Reveal id="i4" x={56} y={1790} w={640} h={92} t={r(250, 26)}><Serif x={M - 2} y={1852} size={74} color={C.cream}>permanece.</Serif></Reveal>
      <line x1={720} y1={1720} x2={720} y2={1720 + 160 * r(246, 30)} stroke={C.cream} strokeOpacity={0.35} />
      <g opacity={p(f, 250, 256)}>
        <T x={752} y={1800} size={80} color={C.cream} font={CSSFONT.archivo} vs={'"wdth" 62, "wght" 300'}>{String(n48).padStart(2, "0")}</T>
        <T x={752} y={1834} size={13} color={C.cream} spacing="0.12em">ANOS</T>
        <T x={890} y={1800} size={80} color={C.cream} font={CSSFONT.archivo} vs={'"wdth" 62, "wght" 300'}>{String(n12).padStart(2, "0")}</T>
        <T x={890} y={1834} size={13} color={C.cream} spacing="0.12em">ESTADOS</T>
      </g>
    </g>
  );
};

/** a página inteira num frame local (exportada para a convergência da cena 7) */
export const S6Layout: React.FC<{ f: number }> = ({ f }) => {
  const fonts = useFonts();
  const t1 = layoutWord(fonts, "archivo", "TRANSFORMAMOS", { x: M, y: 676, width: CW, h: 128, gap: 6 });
  const t2 = layoutWord(fonts, "archivo", "EXPERIÊNCIAS", { x: M, y: 1460, width: 640, h: 96, gap: 5 });
  return (
    <g>
      <Editorial f={f} />
      <rect x={0} y={640} width={1080} height={260} fill={C.black} />
      {t1.map((b, i) => {
        const t = p(f, 70 + i * 2, 100 + i * 2, E.out);
        return (
          <Reveal key={i} id={`t1${i}`} x={b.x - 4} y={b.y - 4} w={b.w + 8} h={b.h + 8} t={t}>
            <BoxGlyph font="archivo" ch={b.ch} x={b.x} y={b.y} w={b.w} h={b.h} fill={C.cream} />
          </Reveal>
        );
      })}
      <Reveal id="b1" x={56} y={820} w={400} h={74} t={p(f, 98, 122, E.out)}><Serif x={M - 2} y={876} size={64} color={C.cream}>ideias em</Serif></Reveal>
      <Reveal id="b1l" x={700} y={850} w={320} h={30} t={p(f, 104, 126, E.out)}><Label x={1016} y={870} size={14} color={C.cream} anchor="end">(06) — O QUE FAZEMOS</Label></Reveal>
      <Commerce f={f} />
      <rect x={0} y={1440} width={1080} height={160} fill={C.black} />
      {t2.map((b, i) => {
        const t = p(f, 196 + i * 2, 226 + i * 2, E.out);
        return (
          <Reveal key={i} id={`t2${i}`} x={b.x - 4} y={b.y - 30} w={b.w + 8} h={b.h + 34} t={t}>
            <BoxGlyph font="archivo" ch={b.ch} x={b.x} y={b.y} w={b.w} h={b.h} fill={C.cream} />
          </Reveal>
        );
      })}
      <Reveal id="b2" x={720} y={1480} w={340} h={96} t={p(f, 220, 246, E.out)}><Serif x={730} y={1552} size={78} color={C.acid}>digitais.</Serif></Reveal>
      <Institutional f={f} />
      {[
        [620, "01 — EDITORIAL MINIMALISTA", C.black, 96],
        [1426, "02 — COMÉRCIO", C.black, 180],
        [1904, "03 — INSTITUCIONAL", C.cream, 260],
      ].map(([y, t, c, s]) => (
        <Reveal key={t as string} id={`tg${s}`} x={700} y={(y as number) - 16} w={320} h={22} t={p(f, s as number, (s as number) + 20, E.out)}>
          <Label x={1016} y={y as number} size={12} anchor="end" color={c as string}>{t as string}</Label>
        </Reveal>
      ))}
      <Reg x={36} y={640} r={12} color={C.cream} />
      <Reg x={1044} y={1440} r={12} color={C.cream} />
    </g>
  );
};

// câmera: segue a construção de cada site e termina abrindo a página inteira
const KEYS: [number, number, number, number][] = [
  [0, 470, 700, 1.42],
  [100, 470, 700, 1.42],
  [138, 620, 1150, 1.4],
  [214, 620, 1150, 1.4],
  [244, 520, 1300, 1.55],
  [282, 520, 1300, 1.55],
  [318, 540, 960, 1],
];
export const camAt = (f: number) => {
  let i = 0;
  while (i < KEYS.length - 1 && f >= KEYS[i + 1][0]) i++;
  if (i === KEYS.length - 1) return { x: KEYS[i][1], y: KEYS[i][2], s: KEYS[i][3] };
  const [f0, x0, y0, s0] = KEYS[i];
  const [f1, x1, y1, s1] = KEYS[i + 1];
  const t = p(f, f0, f1, E.inOut);
  return { x: lerp(x0, x1, t), y: lerp(y0, y1, t), s: s0 * Math.pow(s1 / s0, t) };
};

export const S6: React.FC = () => {
  const f = useCurrentFrame();
  const cam = camAt(f);
  const scrollIn = (1 - p(f, 0, 34, E.out)) * 1920;
  return (
    <Stage bg={C.black}>
      <g transform={`translate(0 ${scrollIn})`}>
        <g transform={`translate(540 960) scale(${cam.s}) translate(${-cam.x} ${-cam.y})`}>
          <S6Layout f={f} />
        </g>
      </g>
    </Stage>
  );
};
