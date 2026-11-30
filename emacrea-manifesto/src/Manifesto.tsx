import React from "react";
import { AbsoluteFill, Audio, Sequence, staticFile, useCurrentFrame } from "remotion";
import "./fonts";
import { C, T } from "./theme";
import { Grain, Scratches, Vignette, prog } from "./fx";
import { S1Genesis } from "./scenes/S1Genesis";
import { S2Origin } from "./scenes/S2Origin";
import { S3Emanuel } from "./scenes/S3Emanuel";
import { S4Create } from "./scenes/S4Create";
import { S5Union } from "./scenes/S5Union";
import { S6Work } from "./scenes/S6Work";
import { S7Manifesto } from "./scenes/S7Manifesto";

const Texture: React.FC = () => {
  const f = useCurrentFrame();
  // riscos de película mais presentes nos momentos térmicos
  const scratch =
    0.35 +
    prog(f, T.criarHit, T.criarHit + 10) * (1 - prog(f, T.s2 + 10, T.s2 + 20)) * 0.9 +
    prog(f, T.s3, T.s3 + 30) * (1 - prog(f, T.s4, T.s4 + 5)) * 0.6 +
    prog(f, T.unionHit, T.unionHit + 5) * (1 - prog(f, T.s6, T.s6 + 5)) * 0.8 +
    prog(f, T.logo, T.logo + 10) * 0.4;
  return (
    <>
      <Scratches intensity={scratch} />
      <Grain opacity={0.13} />
      <Vignette strength={0.55} />
    </>
  );
};

export const Manifesto: React.FC = () => {
  return (
    <AbsoluteFill style={{ background: C.black, overflow: "hidden" }}>
      <Sequence from={T.s1} durationInFrames={T.s2 - T.s1} name="01 Antes de tudo">
        <S1Genesis />
      </Sequence>
      <Sequence from={T.s2} durationInFrames={T.s3 - T.s2} name="02 Origem">
        <S2Origin />
      </Sequence>
      <Sequence from={T.s3} durationInFrames={T.s4 - T.s3} name="03 Emanuel">
        <S3Emanuel />
      </Sequence>
      <Sequence from={T.s4} durationInFrames={T.s5 - T.s4} name="04 Create">
        <S4Create />
      </Sequence>
      <Sequence from={T.s5} durationInFrames={T.s6 - T.s5} name="05 Nascimento">
        <S5Union />
      </Sequence>
      <Sequence from={T.s6} durationInFrames={T.s7 - T.s6} name="06 O que criamos">
        <S6Work />
      </Sequence>
      <Sequence from={T.s7} durationInFrames={T.end - T.s7} name="07 Manifesto">
        <S7Manifesto />
      </Sequence>

      <Texture />

      <Audio src={staticFile("audio/score.wav")} />
    </AbsoluteFill>
  );
};
