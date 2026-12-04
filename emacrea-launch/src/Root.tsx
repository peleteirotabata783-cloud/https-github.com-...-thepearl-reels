import React from "react";
import { Composition, Still } from "remotion";
import { Film } from "./film/Film";
import { TL } from "./anim";
import { H, W } from "./theme";
import { SF1 } from "./frames/SF1";
import { SF2 } from "./frames/SF2";
import { SF3 } from "./frames/SF3";
import { SF4 } from "./frames/SF4";
import { SF5 } from "./frames/SF5";
import { SF6 } from "./frames/SF6";
import { SF7 } from "./frames/SF7";

const FRAMES: [string, React.FC][] = [
  ["SF1-Criar", SF1],
  ["SF2-Emanuel", SF2],
  ["SF3-Create", SF3],
  ["SF4-Encontro", SF4],
  ["SF5-Manifesto", SF5],
  ["SF6-Interfaces", SF6],
  ["SF7-Assinatura", SF7],
];

export const RemotionRoot: React.FC = () => (
  <>
    <Composition id="EmacreaLaunch" component={Film} durationInFrames={TL.end} fps={60} width={W} height={H} />
    {FRAMES.map(([id, C]) => (
      <Still key={id} id={id} component={C} width={W} height={H} />
    ))}
  </>
);
