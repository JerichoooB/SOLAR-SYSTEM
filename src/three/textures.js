import * as THREE from "three";

// Textures drawn in code. The planet surfaces themselves are photos in public/textures.

function canvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")];
}

function toTexture(c) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

// A strip running from the inner edge of a ring to its outer edge.
// `stops` is a list of [position 0..1, css color].
export function ringTexture(stops) {
  const [c, ctx] = canvas(512, 8);
  const g = ctx.createLinearGradient(0, 0, 512, 0);
  stops.forEach(([p, col]) => g.addColorStop(p, col));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 8);
  return toTexture(c);
}

// Soft round glow, used behind the Sun and the picked planet.
let glow;
export function glowTexture() {
  if (!glow) {
    const [c, ctx] = canvas(256, 256);
    const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.25, "rgba(255,255,255,.45)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
    glow = toTexture(c);
  }
  return glow;
}
