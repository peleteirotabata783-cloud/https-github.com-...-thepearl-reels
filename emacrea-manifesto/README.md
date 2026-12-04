# EMACREA Studio — *The Creator With Us*

Filme manifesto (45 s · 9:16 · 2160×3840 · 30 fps) construído em Remotion, com
tipografia experimental como protagonista e trilha original procedural.
Sem narração: a mensagem é carregada inteiramente pela tipografia.

## Linguagem tipográfica
| Momento | Tratamento | Referência |
|---|---|---|
| CRIAR | Roboto Flex (wdth 25→151) elástica + cópia derretida em streaks térmicos | Overthinking |
| IDEIAS / IMAGINAÇÃO / POSSIBILIDADES | stencil monumental · Fraunces itálica com peso em mutação · colunas condensadas rotacionadas | Burlesk |
| EMANUEL | Fraunces 900 WONK, extrusão em 14 camadas térmicas, máscara isolando EMA | — |
| CREATE | sólida → cromo líquido → condensada → inflável → contorno → derretida → cromo | Ultra Violent |
| EMA + CREA | painéis divididos, equações tipográficas, onda térmica de união | — |

Filtros SVG próprios em `src/fx.tsx` (`ChromeFilter`, `MeltFilter`), grão analógico e riscos de película.

## Logomarca original
O filme usa um wordmark provisório. Para usar a logo oficial:
1. coloque o arquivo em `public/brand/` (PNG transparente ou SVG);
2. em `src/theme.ts` defina `LOGO_SRC = "brand/arquivo.png"` e `LOGO_ASPECT` (largura/altura).

## Comandos
```bash
npm i
python3 audio/score.py                 # gera public/audio/score.wav (numpy + scipy)
npx remotion studio                    # pré-visualização
npx remotion render EmacreaManifesto out/EMACREA_Manifesto_4K.mp4 --scale=2 --crf=16 --audio-bitrate=320k
```
A linha do tempo (`T` em `src/theme.ts`) e a trilha (`audio/score.py`) compartilham os mesmos frames — cada impacto sonoro cai no frame exato da tipografia.
