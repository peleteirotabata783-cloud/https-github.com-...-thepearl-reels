import "@fontsource-variable/roboto-flex/full.css";
import "@fontsource-variable/fraunces/full.css";
import "@fontsource-variable/fraunces/full-italic.css";
import "@fontsource-variable/unbounded/index.css";
import "@fontsource-variable/syne/index.css";
import "@fontsource-variable/space-grotesk/index.css";
import "@fontsource/anton/400.css";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource/big-shoulders-stencil-display/900";
import "@fontsource/jetbrains-mono/400.css";
import "@fontsource/jetbrains-mono/700.css";
import { continueRender, delayRender } from "remotion";

const families = [
  "900 100px 'Roboto Flex Variable'",
  "900 100px 'Fraunces Variable'",
  "italic 400 100px 'Fraunces Variable'",
  "800 100px 'Unbounded Variable'",
  "800 100px 'Syne Variable'",
  "700 100px 'Space Grotesk Variable'",
  "400 100px 'Anton'",
  "400 100px 'Instrument Serif'",
  "italic 400 100px 'Instrument Serif'",
  "900 100px 'Big Shoulders Stencil Display'",
  "400 100px 'JetBrains Mono'",
  "700 100px 'JetBrains Mono'",
];

if (typeof document !== "undefined") {
  const h = delayRender("fonts");
  Promise.all(families.map((f) => document.fonts.load(f, "EMACREAÇÃÉÍ")))
    .then(() => document.fonts.ready)
    .then(() => continueRender(h))
    .catch(() => continueRender(h));
}
