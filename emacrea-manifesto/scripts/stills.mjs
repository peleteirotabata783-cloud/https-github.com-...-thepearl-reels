// Renderiza frames-chave para revisão: node scripts/stills.mjs <bundleDir> <outDir> <scale> frame1 frame2 ...
import { renderStill, selectComposition, openBrowser } from "@remotion/renderer";
const [serveUrl, outDir, scale, ...frames] = process.argv.slice(2);
const browserExecutable = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const puppeteerInstance = await openBrowser("chrome", { browserExecutable });
const composition = await selectComposition({ serveUrl, id: "EmacreaManifesto", puppeteerInstance, browserExecutable });
for (const f of frames) {
  await renderStill({ serveUrl, composition, frame: Number(f), output: `${outDir}/f${String(f).padStart(4, "0")}.jpg`, imageFormat: "jpeg", jpegQuality: 85, scale: Number(scale), puppeteerInstance, browserExecutable });
  process.stdout.write(f + " ");
}
await puppeteerInstance.close({ silent: true });
