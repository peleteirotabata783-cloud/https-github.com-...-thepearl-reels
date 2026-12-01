// Prints the timeline and pane statistics (sanity check, no rendering).
import { A2, A3, A4, A5, A6, A7, TOTAL, S1, POPUPS } from "../src/timeline";
import { ensureEngine, PANES } from "../src/engine";
const t0 = Date.now();
ensureEngine();
console.log("engine ms", Date.now() - t0);
console.log({ S1, A2, A3, A4, A5, A6, A7, TOTAL, seconds: TOTAL / 30, popups: POPUPS.length });
for (const p of PANES) console.log(p.id.padEnd(8), "lines", p.lines.length, "final pos", p.pos[TOTAL].toFixed(1));
