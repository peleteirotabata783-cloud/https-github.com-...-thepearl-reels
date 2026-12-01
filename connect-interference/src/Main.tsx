import { AbsoluteFill, Audio, Sequence, staticFile } from "remotion";
import { Scene1 } from "./Scene1";
import { Interface } from "./Interface";
import { A2, S1, TOTAL } from "./timeline";

export const Main = () => (
  <AbsoluteFill style={{ backgroundColor: "#000" }}>
    <Sequence durationInFrames={S1} name="01 Gravação original">
      <Scene1 />
    </Sequence>
    <Sequence from={A2} durationInFrames={TOTAL - A2} name="02-07 Interferência">
      <Interface />
    </Sequence>
    <Audio src={staticFile("soundtrack.wav")} />
  </AbsoluteFill>
);
