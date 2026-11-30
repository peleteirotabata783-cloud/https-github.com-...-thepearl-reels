# EMACREA — Experimental Brand Motion Film

Etapa atual: **STYLEFRAME 01 (aguardando aprovação)**. A animação completa só começa após aprovação.

## Render
```bash
npm install
NODE_PATH=$(npm root -g) npm run styleframe   # 2160×3840, determinístico
```
Parâmetros podem ser sobrescritos: `node scripts/render-still.mjs out.png <scale> <t> '{"fan":1.4}'`.

## Arquitetura (pronta para Remotion: `render(t)` é puro por frame)
| Módulo | Função |
|---|---|
| `src/engine/glyphs.js` | Fraunces Black Italic → contornos vetoriais reais; deformação individual por letra (shear, swell, bend, escala, rotação) |
| `src/engine/typeMesh.js` | Face frontal petróleo, contorno pérola, refração interna laranja/vermelha e halo ultramar (máscara stencil), **extrusão procedural** varrida ao longo de trajetória curva (queda, leque, curl, expansão, perspectiva) com óptica de silhueta em screen-space |
| `src/engine/background.js` | Fumaça petróleo, grid técnico irregular, cruzes de registro, retículas, hairlines cromáticas, rastros curvos |
| `src/engine/post.js` | Distorção óptica localizada, aberração cromática, halation estocástica, desgaste de impressão, granulação analógica |
| `src/engine/overlay.js` | Faixas editoriais brancas, marcadores ▶, micro-labels técnicos |
