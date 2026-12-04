// node scripts/stills.mjs <bundleDir> <outDir> <scale> frame...
import { renderStill, selectComposition, openBrowser } from "@remotion/renderer";
import { existsSync } from "node:fs";
const [serveUrl, outDir, scale, ...frames] = process.argv.slice(2);
const LOCAL = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const browserExecutable = existsSync(LOCAL) ? LOCAL : null;
const puppeteerInstance = await openBrowser("chrome", { browserExecutable });
const composition = await selectComposition({ serveUrl, id: "EmacreaLaunch", puppeteerInstance, browserExecutable });
for (const f of frames) {
  await renderStill({ serveUrl, composition, frame: Number(f), output: `${outDir}/f${String(f).padStart(4, "0")}.jpg`, imageFormat: "jpeg", jpegQuality: 85, scale: Number(scale), puppeteerInstance, browserExecutable });
  process.stdout.write(f + " ");
}
await puppeteerInstance.close({ silent: true });
