import React from "react";
import { C, CSSFONT, CW, M } from "../theme";
import { Canvas } from "./Canvas";
import { Word, layoutWord, useFonts } from "../type/glyphs";
import { Label, Reg, Serif } from "../print";

// SF6 — O QUE FAZEMOS · as interfaces ocupam a tela, recortadas em faixas.
// 01 editorial minimalista (creme/preto) · 02 comércio colorido (ácido/azul/vermelho) · 03 institucional (preto/creme)
const T: React.FC<{ x: number; y: number; size: number; children: React.ReactNode; color?: string; font?: string; weight?: number; anchor?: "start" | "end"; vs?: string; spacing?: string }> = ({
  x, y, size, children, color = C.black, font = CSSFONT.mono, weight = 400, anchor = "start", vs, spacing,
}) => (
  <text x={x} y={y} fill={color} textAnchor={anchor} style={{ fontFamily: font, fontSize: size, fontWeight: weight, fontVariationSettings: vs, letterSpacing: spacing }}>
    {children}
  </text>
);

const Editorial: React.FC = () => (
  <g>
    <rect x={0} y={0} width={1080} height={640} fill={C.cream} />
    {[264, 528, 792].map((x) => (
      <line key={x} x1={x} y1={0} x2={x} y2={640} stroke={C.black} strokeOpacity={0.08} />
    ))}
    <Serif x={M} y={92} size={46}>Folha</Serif>
    <T x={300} y={84} size={14} spacing="0.12em">ENSAIOS     PROJETOS     ARQUIVO     SOBRE</T>
    <T x={1016} y={84} size={14} anchor="end">Nº 14 ●</T>
    <line x1={M} y1={116} x2={1016} y2={116} stroke={C.black} strokeWidth={1} />
    <T x={M} y={176} size={14} spacing="0.12em">ARQUITETURA — LEITURA DE 12 MIN</T>
    <Serif x={M - 4} y={290} size={100} italic={false} spacing={-0.03}>O silêncio</Serif>
    <Serif x={M - 4} y={386} size={100} italic={false} spacing={-0.03}>também é</Serif>
    <Serif x={M - 4} y={482} size={100} spacing={-0.03}>forma.</Serif>
    <T x={M} y={560} size={14} spacing="0.1em">TEXTO — M. ALVES · FOTOS — ESTÚDIO NORTE</T>
    {/* imagem */}
    <rect x={648} y={150} width={460} height={420} fill={C.black} />
    <path d="M720 570 L720 330 A118 118 0 0 1 956 330 L956 570 Z" fill={C.cream} />
    <rect x={648} y={470} width={460} height={100} fill={C.black} opacity={0.0} />
    <circle cx={1010} cy={230} r={26} fill={C.cream} />
    <T x={648} y={598} size={13} spacing="0.1em">FIG. 01 — CASA SOBRE O VAZIO</T>
  </g>
);

const Commerce: React.FC = () => (
  <g>
    <rect x={0} y={900} width={1080} height={540} fill={C.acid} />
    <T x={M} y={966} size={34} font={CSSFONT.unbounded} weight={900}>SUMO°</T>
    <T x={330} y={960} size={14} spacing="0.12em">LOJA    SABORES    ASSINATURA</T>
    <circle cx={1000} cy={954} r={22} fill={C.black} />
    <T x={1000} y={960} size={15} color={C.acid} anchor="end" weight={500}>{"  2"}</T>
    <T x={M - 6} y={1150} size={168} font={CSSFONT.unbounded} weight={900} color={C.blue} spacing="-0.04em">SUCO</T>
    <T x={M - 6} y={1308} size={168} font={CSSFONT.unbounded} weight={900} color={C.blue} spacing="-0.04em">VIVO.</T>
    <T x={M} y={1380} size={15} spacing="0.06em">PRENSADO A FRIO · ENTREGA EM 2H · RIO</T>
    {/* card de produto */}
    <rect x={650} y={1010} width={366} height={400} rx={26} fill={C.cream} />
    <circle cx={833} cy={1150} r={104} fill={C.red} />
    <rect x={803} y={1062} width={60} height={176} rx={14} fill={C.black} />
    <rect x={803} y={1130} width={60} height={46} fill={C.acid} />
    <T x={676} y={1300} size={15} weight={500}>LARANJA + GENGIBRE</T>
    <T x={676} y={1328} size={15}>R$ 14,90</T>
    <rect x={676} y={1350} width={314} height={44} rx={22} fill={C.blue} />
    <T x={833} y={1378} size={14} color={C.cream} anchor="start" weight={500}>{"     ADICIONAR  +"}</T>
    {/* selo */}
    <g transform="translate(640 1012) rotate(-14)">
      <circle r={54} fill={C.red} />
      <T x={0} y={8} size={22} font={CSSFONT.unbounded} weight={900} color={C.black} anchor="start">{""}</T>
    </g>
    <text x={640} y={1020} textAnchor="middle" transform="rotate(-14 640 1012)" style={{ fontFamily: CSSFONT.unbounded, fontWeight: 900, fontSize: 22 }} fill={C.black}>NOVO</text>
    {/* cursor */}
    <path d="M930 1366 l0 40 l11 -11 l8 18 l7 -3 l-8 -17 l16 0 z" fill={C.black} stroke={C.cream} strokeWidth={2} />
  </g>
);

const Institutional: React.FC = () => (
  <g>
    <rect x={0} y={1600} width={1080} height={320} fill={C.black} />
    <T x={M} y={1660} size={22} color={C.cream} font={CSSFONT.archivo} vs={'"wdth" 125, "wght" 700'} spacing="0.3em">VALE NORTE</T>
    <T x={1016} y={1658} size={14} color={C.cream} anchor="end" spacing="0.1em">RELATÓRIO 2026 →</T>
    <line x1={M} y1={1686} x2={1016} y2={1686} stroke={C.cream} strokeOpacity={0.35} />
    <Serif x={M - 2} y={1776} size={74} color={C.cream} italic={false}>Construindo o que</Serif>
    <Serif x={M - 2} y={1852} size={74} color={C.cream}>permanece.</Serif>
    <line x1={720} y1={1720} x2={720} y2={1880} stroke={C.cream} strokeOpacity={0.35} />
    <T x={752} y={1800} size={80} color={C.cream} font={CSSFONT.archivo} vs={'"wdth" 62, "wght" 300'}>48</T>
    <T x={752} y={1834} size={13} color={C.cream} spacing="0.12em">ANOS</T>
    <T x={890} y={1800} size={80} color={C.cream} font={CSSFONT.archivo} vs={'"wdth" 62, "wght" 300'}>12</T>
    <T x={890} y={1834} size={13} color={C.cream} spacing="0.12em">ESTADOS</T>
  </g>
);

const Art: React.FC = () => {
  const fonts = useFonts();
  const t1 = layoutWord(fonts, "archivo", "TRANSFORMAMOS", { x: M, y: 676, width: CW, h: 128, gap: 6 });
  const t2 = layoutWord(fonts, "archivo", "EXPERIÊNCIAS", { x: M, y: 1460, width: 640, h: 96, gap: 5 });
  return (
    <>
      <Editorial />
      {/* faixa 1 */}
      <rect x={0} y={640} width={1080} height={260} fill={C.black} />
      <Word font="archivo" boxes={t1} fill={C.cream} />
      <Serif x={M - 2} y={876} size={64} color={C.cream}>ideias em</Serif>
      <Label x={1016} y={870} size={14} color={C.cream} anchor="end">(06) — O QUE FAZEMOS</Label>
      <Commerce />
      {/* faixa 2 */}
      <rect x={0} y={1440} width={1080} height={160} fill={C.black} />
      <Word font="archivo" boxes={t2} fill={C.cream} />
      <Serif x={730} y={1552} size={78} color={C.acid}>digitais.</Serif>
      <Institutional />
      {/* etiquetas e registro */}
      {[
        [620, "01 — EDITORIAL MINIMALISTA", C.black],
        [1426, "02 — COMÉRCIO", C.black],
        [1904, "03 — INSTITUCIONAL", C.cream],
      ].map(([y, t, c]) => (
        <Label key={t as string} x={1016} y={y as number} size={12} anchor="end" color={c as string}>{t as string}</Label>
      ))}
      <Reg x={36} y={640} r={12} color={C.cream} />
      <Reg x={1044} y={1440} r={12} color={C.cream} />
    </>
  );
};
export const SF6: React.FC = () => (
  <Canvas bg={C.cream} seed={6}>
    <Art />
  </Canvas>
);
