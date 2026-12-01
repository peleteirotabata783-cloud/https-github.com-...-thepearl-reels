// Scene 01 — the original recording, then the transmission breaks down.
import { AbsoluteFill, Freeze, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { H, W, scene1State } from "./timeline";
import { rnd } from "./rng";

const SRC = staticFile("recording.mp4");

const Picture = ({ vf, style }: { vf: number; style?: React.CSSProperties }) => (
  <Freeze frame={vf}>
    <OffthreadVideo src={SRC} muted style={{ width: W, height: H, objectFit: "cover", ...style }} />
  </Freeze>
);

export const Scene1 = () => {
  const t = useCurrentFrame();
  const s = scene1State(t);
  if (s.black) return <AbsoluteFill style={{ backgroundColor: "#000" }} />;

  const bands: { y0: number; y1: number; dx: number; vf: number }[] = [];
  if (s.bands) {
    const n = s.bands === 2 ? 9 : 5;
    const key = Math.floor(t / (s.bands === 2 ? 2 : 3));
    for (let i = 0; i < n; i++) {
      const y0 = Math.floor(rnd(11, key, i) * H * 0.92);
      const hgt = 18 + Math.floor(rnd(12, key, i) * (s.bands === 2 ? 220 : 120));
      const dx = Math.round((rnd(13, key, i) - 0.5) * (s.bands === 2 ? 900 : 380));
      const older = rnd(14, key, i) < 0.4 ? 3 + Math.floor(rnd(15, key, i) * 10) : 0;
      bands.push({ y0, y1: Math.min(H, y0 + hgt), dx, vf: Math.max(0, s.vf - older) });
    }
  }
  const blocks: { x: number; y: number; w: number; h: number; vf: number }[] = [];
  if (s.macro) {
    const key = Math.floor(t / 2);
    for (let i = 0; i < 7; i++) {
      const bw = 128 * (1 + Math.floor(rnd(21, key, i) * 4));
      const bh = 64 * (1 + Math.floor(rnd(22, key, i) * 3));
      blocks.push({
        x: Math.floor((rnd(23, key, i) * (W - bw)) / 64) * 64,
        y: Math.floor((rnd(24, key, i) * (H - bh)) / 64) * 64,
        w: bw,
        h: bh,
        vf: Math.max(0, s.vf - 6 - Math.floor(rnd(25, key, i) * 14)),
      });
    }
  }

  return (
    <AbsoluteFill style={{ backgroundColor: "#000", overflow: "hidden" }}>
      <Picture vf={s.vf} />
      {bands.map((b, i) => (
        <AbsoluteFill key={`b${i}`} style={{ clipPath: `inset(${b.y0}px 0 ${H - b.y1}px 0)` }}>
          <AbsoluteFill style={{ backgroundColor: "#000" }} />
          <Picture vf={b.vf} style={{ transform: `translateX(${b.dx}px)` }} />
        </AbsoluteFill>
      ))}
      {blocks.map((b, i) => (
        <AbsoluteFill key={`m${i}`} style={{ clipPath: `inset(${b.y}px ${W - b.x - b.w}px ${H - b.y - b.h}px ${b.x}px)` }}>
          {/* low-resolution copy scaled up = compression macro-blocks */}
          <div style={{ width: W / 32, height: H / 32, transform: "scale(32)", transformOrigin: "0 0", imageRendering: "pixelated" }}>
            <Freeze frame={b.vf}>
              <OffthreadVideo src={SRC} muted style={{ width: W / 32, height: H / 32, objectFit: "cover", imageRendering: "pixelated" }} />
            </Freeze>
          </div>
        </AbsoluteFill>
      ))}
    </AbsoluteFill>
  );
};
