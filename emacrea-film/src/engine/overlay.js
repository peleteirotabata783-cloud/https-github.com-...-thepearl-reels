// Editorial layer drawn to a 2D canvas (white bands, technical labels, ▶ markers),
// uploaded as a texture so it receives the same grain/optics as the rest of the poster.
export async function loadOverlayFonts(base) {
  const faces = [
    new FontFace('Michroma', `url(${base}/node_modules/@fontsource/michroma/files/michroma-latin-400-normal.woff)`),
    new FontFace('PlexMono', `url(${base}/node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-500-normal.woff)`),
  ];
  for (const f of faces) { await f.load(); document.fonts.add(f); }
}

export function makeOverlayCanvas(scale) {
  const c = document.createElement('canvas');
  c.width = 1080 * scale; c.height = 1920 * scale;
  return c;
}

function spaced(ctx, text, x, y, tracking, align = 'center') {
  const chars = [...text];
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const total = widths.reduce((a, b) => a + b, 0) + tracking * (chars.length - 1);
  let cx = align === 'center' ? x - total / 2 : align === 'right' ? x - total : x;
  chars.forEach((ch, i) => { ctx.fillText(ch, cx, y); cx += widths[i] + tracking; });
  return total;
}

// band: { x, y, w, h, text, size, tracking }
export function band(ctx, b) {
  ctx.save();
  ctx.fillStyle = '#F3F1EC';
  ctx.fillRect(b.x, b.y, b.w, b.h);
  ctx.fillStyle = '#08191B';
  ctx.font = `${b.size}px ${b.font || 'Michroma'}`;
  ctx.textBaseline = 'middle';
  spaced(ctx, b.text, b.x + b.w / 2, b.y + b.h / 2 + 1, b.tracking ?? 3);
  ctx.restore();
}

export function marker(ctx, x, y, text, size = 24) {
  ctx.save();
  ctx.fillStyle = '#EF4924';
  ctx.beginPath();
  ctx.moveTo(x, y - size * 0.42); ctx.lineTo(x + size * 0.62, y); ctx.lineTo(x, y + size * 0.42); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#F3F1EC';
  ctx.font = `${size}px Michroma`;
  ctx.textBaseline = 'middle';
  spaced(ctx, text, x + size * 0.85, y + 1, 3.5, 'left');
  ctx.restore();
}

export function micro(ctx, x, y, text, align = 'left', alpha = 0.75, size = 13) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#E8F1F2';
  ctx.font = `${size}px PlexMono`;
  ctx.textBaseline = 'middle';
  spaced(ctx, text, x, y, 2, align);
  ctx.restore();
}

// Styleframe editorial composition (mirrors the reference's information architecture).
export function drawStyleframeOverlay(canvas, scale) {
  const ctx = canvas.getContext('2d');
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.clearRect(0, 0, 1080, 1920);

  // top technical row
  micro(ctx, 44, 52, 'EMA—CREA / SF.01', 'left');
  micro(ctx, 1036, 52, 'LAUNCH FILM · 1080×1920', 'right');
  // top editorial band
  band(ctx, { x: 318, y: 404, w: 444, h: 54, text: 'AGÊNCIA CRIATIVA', size: 19, tracking: 5 });
  micro(ctx, 540, 486, 'EMANUEL  +  CREATE', 'center', 0.6, 12);

  // markers row (MEDICINE / FINANCE / POLITICS analogue)
  marker(ctx, 46, 1236, 'IDEIAS', 25);
  marker(ctx, 418, 1236, 'DESIGN', 25);
  marker(ctx, 800, 1236, 'SITES', 25);

  // bottom signature bands
  band(ctx, { x: 300, y: 1618, w: 480, h: 58, text: 'CRIATIVIDADE COM PROPÓSITO', size: 17, tracking: 3 });
  band(ctx, { x: 106, y: 1702, w: 868, h: 64, text: 'EMANUEL — DEUS CONOSCO  ·  CREATE — CRIAR', size: 17, tracking: 2.5 });

  micro(ctx, 44, 1870, 'ED. 01  ·  REG. 0001', 'left', 0.55);
  micro(ctx, 1036, 1870, '© EMACREA', 'right', 0.55);
}
