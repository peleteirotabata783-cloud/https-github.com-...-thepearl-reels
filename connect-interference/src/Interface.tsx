// Scenes 02–07 — the whole interface is a single 4K canvas redrawn per frame.
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AbsoluteFill, cancelRender, continueRender, delayRender, staticFile, useCurrentFrame } from "remotion";
import { LOGO_FONT, MONO, drawFrame } from "./draw";
import { A2, H, W } from "./timeline";
import { LOGO_FILE } from "./brand";

let assets: Promise<HTMLImageElement | null> | null = null;
const loadAssets = () => {
  if (!assets) {
    const fonts = [
      new FontFace(MONO, `url(${staticFile("mono-400.woff2")})`, { weight: "400" }),
      new FontFace(MONO, `url(${staticFile("mono-600.woff2")})`, { weight: "600" }),
      new FontFace(LOGO_FONT, `url(${staticFile("logo-700.woff2")})`, { weight: "700" }),
    ];
    assets = Promise.all(fonts.map((f) => f.load())).then(async (loaded) => {
      loaded.forEach((f) => document.fonts.add(f));
      if (!LOGO_FILE) return null;
      const img = new Image();
      img.src = staticFile(LOGO_FILE);
      await img.decode();
      return img;
    });
  }
  return assets;
};

export const Interface = () => {
  const frame = useCurrentFrame() + A2;
  const ref = useRef<HTMLCanvasElement>(null);
  const [handle] = useState(() => delayRender("fonts"));
  const [logo, setLogo] = useState<HTMLImageElement | null | undefined>(undefined);

  useEffect(() => {
    loadAssets()
      .then((img) => {
        setLogo(img);
        continueRender(handle);
      })
      .catch((e) => cancelRender(e));
  }, [handle]);

  useLayoutEffect(() => {
    if (logo === undefined || !ref.current) return;
    const ctx = ref.current.getContext("2d");
    if (ctx) drawFrame(ctx, frame, logo);
  }, [frame, logo]);

  return (
    <AbsoluteFill style={{ backgroundColor: "#000" }}>
      <canvas ref={ref} width={W} height={H} style={{ width: "100%", height: "100%" }} />
    </AbsoluteFill>
  );
};
