import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, staticFile } from "remotion";
import { GlyphProvider } from "../type/glyphs";
import { TL } from "../anim";
import { C } from "../theme";
import { S1 } from "./S1";
import { S2 } from "./S2";
import { S3 } from "./S3";
import { S4 } from "./S4";
import { S5 } from "./S5";
import { S6 } from "./S6";
import { S7 } from "./S7";

const SCENES: [string, number, number, React.FC][] = [
  ["01 Criar", TL.s1, TL.s2, S1],
  ["02 Emanuel", TL.s2, TL.s3, S2],
  ["03 Create", TL.s3, TL.s4, S3],
  ["04 O encontro", TL.s4, TL.s5, S4],
  ["05 Manifesto", TL.s5, TL.s6, S5],
  ["06 Interfaces", TL.s6, TL.s7, S6],
  ["07 Assinatura", TL.s7, TL.end, S7],
];

export const Film: React.FC = () => (
  <GlyphProvider>
    <AbsoluteFill style={{ background: C.cream }}>
      {SCENES.map(([name, from, to, Scene]) => (
        <Sequence key={name} name={name} from={from} durationInFrames={to - from} premountFor={30}>
          <Scene />
        </Sequence>
      ))}
      {/* papel de impressão — textura fixa, como uma folha real */}
      <Img src={staticFile("paper.png")} style={{ position: "absolute", inset: 0, width: 1080, height: 1920, mixBlendMode: "multiply", opacity: 0.55, pointerEvents: "none" }} />
      <Audio src={staticFile("audio/launch.wav")} />
    </AbsoluteFill>
  </GlyphProvider>
);
