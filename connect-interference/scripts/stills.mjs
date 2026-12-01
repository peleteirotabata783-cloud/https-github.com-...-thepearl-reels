// Renders review stills: node scripts/stills.mjs <outDir> <frame> [frame...]
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import path from "node:path";
const [outDir, ...frames] = process.argv.slice(2);
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const composition = await selectComposition({ serveUrl, id: "ConnectInterference", browserExecutable: process.env.REMOTION_BROWSER ?? null });
for (const f of frames) {
  await renderStill({ serveUrl, composition, browserExecutable: process.env.REMOTION_BROWSER ?? null, frame: Number(f), output: path.join(outDir, `f${String(f).padStart(5, "0")}.png`), scale: 0.5 });
  console.log("still", f);
}
