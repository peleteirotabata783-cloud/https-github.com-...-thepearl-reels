// node scripts/frames.mjs <bundleDir> <outDir> [ids...] — renderiza styleframes em PNG
import { renderStill, getCompositions, openBrowser } from "@remotion/renderer";
import { existsSync } from "node:fs";
const [serveUrl, outDir, ...ids] = process.argv.slice(2);
const LOCAL = "/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell";
const browserExecutable = existsSync(LOCAL) ? LOCAL : null;
const puppeteerInstance = await openBrowser("chrome", { browserExecutable });
const comps = await getCompositions(serveUrl, { puppeteerInstance, browserExecutable });
for (const c of comps.filter((c) => ids.length === 0 || ids.includes(c.id))) {
  await renderStill({ serveUrl, composition: c, output: `${outDir}/${c.id}.png`, imageFormat: "png", puppeteerInstance, browserExecutable, scale: 1 });
  process.stdout.write(c.id + " ");
}
await puppeteerInstance.close({ silent: true });
