import { Composition } from "remotion";
import { Manifesto } from "./Manifesto";
import { FPS, H, T, W } from "./theme";

// Composição em 1080×1920 — renderizar com --scale=2 para 2160×3840 (4K)
export const RemotionRoot: React.FC = () => {
  return (
    <Composition id="EmacreaManifesto" component={Manifesto} durationInFrames={T.end} fps={FPS} width={W} height={H} />
  );
};
