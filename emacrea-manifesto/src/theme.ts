// EMACREA — sistema de design do manifesto
export const C = {
  black: "#0D0707",
  red: "#E90D18",
  orange: "#FF581C",
  cream: "#FFF3E9",
};

export const F = {
  flex: "'Roboto Flex Variable', sans-serif", // larguras extremas (wdth 25–151)
  serif: "'Fraunces Variable', serif", // serifada experimental (SOFT / WONK)
  wide: "'Unbounded Variable', sans-serif", // futurista estendida
  syne: "'Syne Variable', sans-serif",
  druk: "'Anton', sans-serif", // condensada monumental
  italic: "'Instrument Serif', serif",
  stencil: "'Big Shoulders Stencil Display', sans-serif",
  mono: "'JetBrains Mono', monospace",
  grot: "'Space Grotesk Variable', sans-serif",
};

export const FPS = 30;
export const W = 1080;
export const H = 1920;
export const BEAT = 15; // 120 BPM -> 1 batida = 0.5s = 15 frames

// Linha do tempo (frames) — compartilhada com o gerador de trilha (audio/score.py)
export const T = {
  s1: 0, // ANTES DE TUDO
  criarHit: 105,
  s2: 150, // ORIGEM DA CRIATIVIDADE
  s3: 330, // EMANUEL
  s4: 540, // CREATE
  s5: 720, // NASCIMENTO
  unionHit: 840,
  s6: 900, // O QUE CRIAMOS
  s7: 1170, // MANIFESTO
  logo: 1260,
  end: 1350,
};

/**
 * LOGOMARCA ORIGINAL
 * Coloque o arquivo oficial em public/brand/ (PNG transparente ou SVG) e
 * aponte aqui, ex.: "brand/emacrea-logo.png". Enquanto for null, o filme usa
 * um wordmark tipográfico provisório.
 */
export const LOGO_SRC: string | null = null;
export const LOGO_ASPECT = 3.2; // largura / altura do arquivo oficial
