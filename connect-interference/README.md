# CONNECT — Transmissão Interrompida

Filme em Remotion + React + TypeScript, 3840 × 2160, 30 fps. A interface da interferência é um único `<canvas>` 4K redesenhado a cada frame por um gerador procedural determinístico (nenhum código exibido é executável ou acessa qualquer sistema: é cenografia).

## Estrutura

| Arquivo | Função |
| --- | --- |
| `src/timeline.ts` | Fonte única de tempo: cenas, momentos-chave, congelamentos globais, caixas de erro. Usado pela imagem **e** pelo som. |
| `src/generators.ts` | Gerador de texto cenográfico (hexdump, binário, base64, logs, sintaxe, árvore de diretórios, erros). |
| `src/engine.ts` | Simulação dos painéis: cada fluxo "digita" caractere por caractere com velocidade irregular própria, congelamentos locais, deslocamentos, corrupção e rasgos. Estado pré-calculado por frame. |
| `src/draw.ts` | Renderizador Canvas das cenas 02–07 (painéis, janelas, decodificação, X de bloqueio, convergência, CONNECT, identidade). |
| `src/Scene1.tsx` | Cena 01: gravação original + congelamentos, faixas deslocadas horizontalmente, macroblocos, corte para preto. |
| `scripts/build-audio.ts` | Design sonoro sintetizado e sincronizado ao frame (falhas do áudio original, repetição da última sílaba, digitação, interferências, graves crescentes, notificações de erro, silêncios). |
| `src/brand.ts` | Ponto de troca do logotipo oficial. |

## Uso

```bash
npm install
npm run prepare-media -- /caminho/da/gravacao.mov   # gera public/recording.mp4, o áudio limpo e src/media.json
npm run audio                                       # gera public/soundtrack.wav
npm run studio                                      # pré-visualização
npm run render                                      # out/connect-4k.mp4
```

Sem acesso ao download do Chromium do Remotion, defina `REMOTION_BROWSER=/caminho/do/chrome`.

## Duração

A Cena 01 dura o tempo da gravação (limitado a 59 s) + 1 s de falha; as cenas 02–07 duram exatamente 120 s. Com uma gravação de 60 s o filme tem **exatamente 180 s / 5.400 frames**. Com a gravação atual (11,8 s), tem 132,8 s.

## Logotipo oficial

Coloque o arquivo aprovado em `public/` (PNG/SVG transparente, arte clara) e defina `LOGO_FILE` em `src/brand.ts`. Enquanto estiver `null`, é exibida uma marca tipográfica provisória.
