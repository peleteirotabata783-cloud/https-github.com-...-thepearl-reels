import { Composition } from "remotion";
import { Main } from "./Main";
import { FPS, H, TOTAL, W } from "./timeline";

export const RemotionRoot = () => (
  <Composition id="ConnectInterference" component={Main} durationInFrames={TOTAL} fps={FPS} width={W} height={H} />
);
