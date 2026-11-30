// STYLEFRAME 01 — EMACREA. Deterministic: render(t) always yields the same image for the same t.
import * as THREE from '../node_modules/three/build/three.module.js';
import { loadFont, buildWord } from './engine/glyphs.js';
import { createChromaType } from './engine/typeMesh.js';
import { createBackground } from './engine/background.js';
import { createPost } from './engine/post.js';
import { loadOverlayFonts, makeOverlayCanvas, drawStyleframeOverlay } from './engine/overlay.js';

const W = 1080, H = 1920;

export async function createStyleframe(canvas, { scale = 2, base = '..', ...opts } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true, stencil: true });
  renderer.setPixelRatio(1);
  renderer.setSize(W * scale, H * scale, false);
  renderer.autoClear = false;

  const font = await loadFont(`${base}/node_modules/@fontsource/fraunces/files/fraunces-latin-900-italic.woff`);
  await loadOverlayFonts(base);

  // ---------------- word: individually deformed letters ----------------
  const text = 'Emacrea';
  const fx = [
    { sy: 1.61, sx: 1.04, rot: 0.03, dy: 34, shear: 0.06, swell: 0.25, bend: 0.0 },   // E
    { sy: 1.39, sx: 1.02, rot: -0.05, dy: 4, shear: 0.14, swell: 0.4, swellFreq: 2, bend: 0.04 }, // m
    { sy: 1.65, sx: 0.98, rot: 0.06, dy: -6, shear: 0.04, swell: -0.3, bend: -0.05 }, // a
    { sy: 1.48, sx: 1.06, rot: -0.03, dy: 16, shear: 0.12, swell: 0.35, bend: 0.03 },  // c
    { sy: 1.74, sx: 1.0, rot: 0.04, dy: -18, shear: 0.08, swell: 0.2, swellFreq: 2 },   // r
    { sy: 1.45, sx: 1.05, rot: -0.06, dy: 8, shear: 0.15, swell: -0.25, bend: 0.05 },  // e
    { sy: 1.69, sx: 1.0, rot: 0.05, dy: -10, shear: 0.05, swell: 0.3, bend: -0.04 },  // a
  ];
  const probe = font.getAdvanceWidth(text, 100);
  const size = (100 * 1150) / probe; // overshoot the frame like the reference
  const word = buildWord(font, text, { size, tracking: -size * 0.045, step: 4.5, seed: 11, letterFx: (i) => fx[i] });

  const type = createChromaType(word, { steps: 160, scale, holeStrands: opts.holeStrands ?? false });
  const U = type.uniforms;

  // ---------------- scene & camera ----------------
  const scene = new THREE.Scene();
  const fov = 38;
  const camera = new THREE.PerspectiveCamera(fov, W / H, 10, 20000);
  const dist = (H / 2) / Math.tan(THREE.MathUtils.degToRad(fov / 2));
  scene.add(type.group);

  const bg = createBackground();
  const post = createPost();
  const rt = new THREE.WebGLRenderTarget(W * scale, H * scale, {
    type: THREE.HalfFloatType, samples: 4, colorSpace: THREE.NoColorSpace, stencilBuffer: true,
  });
  const overlayCanvas = makeOverlayCanvas(scale);
  drawStyleframeOverlay(overlayCanvas, scale);
  const overlayTex = new THREE.CanvasTexture(overlayCanvas);
  overlayTex.premultiplyAlpha = true;
  overlayTex.colorSpace = THREE.NoColorSpace;

  [bg.uniforms, post.uniforms, U].forEach((u) => { u.uPx.value = scale; });
  post.uniforms.tScene.value = rt.texture;
  post.uniforms.tOverlay.value = overlayTex;
  post.uniforms.uRes.value.set(W, H);
  post.uniforms.uPx.value = scale;

  // Approved look for STYLEFRAME 01 (tuned against the Confluence reference).
  const DEFAULTS = {
    wordY: 800, rotX: -0.04, back: 60, len: 1650, fan: 1.2, fwd: 2400, grow: 0.5,
    curl: 200, wig: 110, rimPow: 34, // rimPow = angular aperture (deg) of strand optics
  };

  function render(t = 0, overrides = {}) {
    const params = { ...DEFAULTS, ...overrides };
    // word placement (design px, y down -> world y up, origin at frame centre)
    const wordY = params.wordY ?? 820;
    type.group.position.set(params.wordX ?? -10, H / 2 - wordY, 0);
    type.group.rotation.set(params.rotX ?? -0.12, params.rotY ?? 0.0, params.rotZ ?? 0.035);
    camera.position.set(params.camX ?? 0, params.camY ?? 140, dist * (params.camZ ?? 1.0));
    camera.lookAt(params.lookX ?? 0, params.lookY ?? 60, 0);

    type.group.children.forEach((m, i) => { m.visible = !(params.hide || []).includes(i); });
    U.uTime.value = t;
    U.uLen.value = params.len ?? 1350;
    U.uFan.value = params.fan ?? 0.75;
    U.uBack.value = params.back ?? 320;
    U.uFwd.value = params.fwd ?? 1250;
    U.uGrow.value = params.grow ?? 0.18;
    U.uWig.value = params.wig ?? 140;
    U.uReveal.value = params.reveal ?? 1;
    U.uCurl.value = params.curl ?? 0;
    U.uRimPow.value = params.rimPow ?? 1.2;
    U.uSideMix.value = params.sideMix ?? 0.5;
    U.uDebug.value = params.debug ?? 0;
    bg.uniforms.uTime.value = t;
    bg.uniforms.uHaze.value.set(540, wordY + 40, 1);
    post.uniforms.uTime.value = t;
    post.uniforms.uLens.value.set(540, wordY, 460, params.lens ?? 0.05);

    renderer.setRenderTarget(rt);
    renderer.setClearColor(0x000000, 1);
    renderer.clear();
    renderer.render(bg.scene, bg.camera);
    renderer.clearDepth(); renderer.clearStencil();
    renderer.render(scene, camera);
    renderer.setRenderTarget(null);
    renderer.clear();
    renderer.render(post.scene, post.camera);
  }

  return { render, renderer, word };
}
