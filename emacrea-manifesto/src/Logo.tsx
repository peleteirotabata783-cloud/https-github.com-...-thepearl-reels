import React from "react";
import { Img, staticFile } from "remotion";
import { C, F, LOGO_ASPECT, LOGO_SRC } from "./theme";

/** Assinatura EMACREA — nunca deformar: só escala uniforme e opacidade. */
export const Logo: React.FC<{ width: number; showStudio?: boolean; studioOpacity?: number }> = ({ width, showStudio = true, studioOpacity = 1 }) => {
  if (LOGO_SRC) {
    return <Img src={staticFile(LOGO_SRC)} style={{ width, height: width / LOGO_ASPECT, objectFit: "contain", display: "block" }} />;
  }
  // wordmark provisório
  const size = width / 6.3;
  return (
    <div style={{ width, display: "flex", flexDirection: "column", alignItems: "flex-end" }}>
      <div
        style={{
          fontFamily: F.syne,
          fontWeight: 800,
          fontSize: size,
          letterSpacing: "-0.055em",
          lineHeight: 0.9,
          color: C.cream,
          width: "100%",
          textAlign: "center",
        }}
      >
        emacrea
      </div>
      {showStudio ? (
        <div
          style={{
            fontFamily: F.wide,
            fontWeight: 500,
            fontSize: size * 0.17,
            letterSpacing: "0.62em",
            color: C.cream,
            marginTop: size * 0.12,
            marginRight: size * 0.08,
            opacity: studioOpacity,
          }}
        >
          STUDIO
        </div>
      ) : null}
    </div>
  );
};
