import * as THREE from "three";

// Planet surfaces are painted on a canvas at startup, so the site needs no image files.
// Each texture is an equirectangular map (2:1) wrapped around a sphere.

const W = 1024;
const H = 512;

// Small seeded random generator so every visit paints the same planets.
function rng(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function canvas(w = W, h = H) {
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

// Horizontal bands for the gas and ice giants.
function bands(ctx, colors, rand, wobble = 6) {
  let y = 0;
  while (y < H) {
    const h = 8 + rand() * 34;
    ctx.fillStyle = colors[Math.floor(rand() * colors.length)];
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= W; x += 32) ctx.lineTo(x, y + Math.sin(x / 70 + y) * wobble * rand());
    ctx.lineTo(W, y + h);
    ctx.lineTo(0, y + h);
    ctx.fill();
    y += h;
  }
  // Soften the edges between bands.
  ctx.filter = "blur(4px)";
  ctx.drawImage(ctx.canvas, 0, 0);
  ctx.filter = "none";
}

// Soft blobs, used for land, dust and clouds.
function blobs(ctx, rand, count, color, minR, maxR, yMin = 0, yMax = H) {
  ctx.fillStyle = color;
  for (let i = 0; i < count; i++) {
    const x = rand() * W;
    const y = yMin + rand() * (yMax - yMin);
    const r = minR + rand() * (maxR - minR);
    for (let k = 0; k < 6; k++) {
      ctx.beginPath();
      ctx.ellipse(x + (rand() - 0.5) * r * 1.6, y + (rand() - 0.5) * r, r * (0.5 + rand() * 0.6), r * (0.35 + rand() * 0.4), 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function craters(ctx, rand, count, dark, light) {
  for (let i = 0; i < count; i++) {
    const x = rand() * W;
    const y = rand() * H;
    const r = 2 + rand() * rand() * 22;
    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * 0.9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = light;
    ctx.lineWidth = Math.max(1, r / 6);
    ctx.beginPath();
    ctx.arc(x - r * 0.15, y - r * 0.15, r, Math.PI * 0.9, Math.PI * 1.6);
    ctx.stroke();
  }
}

function polarCaps(ctx, color, size) {
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, W, size);
  ctx.fillRect(0, H - size, W, size);
}

function fill(ctx, color) {
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, W, H);
}

const PAINTERS = {
  Sun(ctx, r) {
    fill(ctx, "#ffae1a");
    blobs(ctx, r, 30, "rgba(230,110,0,.18)", 30, 80);
    blobs(ctx, r, 900, "rgba(255,225,120,.16)", 2, 6);
    blobs(ctx, r, 500, "rgba(220,90,0,.14)", 2, 5);
    ctx.filter = "blur(2px)";
    ctx.drawImage(ctx.canvas, 0, 0);
    ctx.filter = "none";
  },
  Mercury(ctx, r) {
    fill(ctx, "#9a938c");
    blobs(ctx, r, 40, "rgba(120,112,104,.5)", 20, 60);
    craters(ctx, r, 260, "rgba(70,64,58,.45)", "rgba(210,205,198,.35)");
  },
  Venus(ctx, r) {
    bands(ctx, ["#e8c27a", "#dcb06a", "#f0d49a", "#d4a55e"], r, 18);
    blobs(ctx, r, 80, "rgba(255,240,200,.25)", 20, 60);
  },
  Earth(ctx, r) {
    fill(ctx, "#1f5fb8");
    blobs(ctx, r, 14, "#3d8b45", 30, 70, H * 0.18, H * 0.82);
    blobs(ctx, r, 10, "#8a7a45", 14, 34, H * 0.25, H * 0.7);
    polarCaps(ctx, "#f2f6fa", 34);
    blobs(ctx, r, 90, "rgba(255,255,255,.22)", 4, 16);
    ctx.filter = "blur(3px)";
    ctx.drawImage(ctx.canvas, 0, 0);
    ctx.filter = "none";
  },
  Mars(ctx, r) {
    fill(ctx, "#c1502a");
    blobs(ctx, r, 40, "rgba(120,40,20,.5)", 16, 50);
    blobs(ctx, r, 40, "rgba(230,140,90,.35)", 10, 40);
    craters(ctx, r, 80, "rgba(90,30,15,.35)", "rgba(240,160,120,.25)");
    polarCaps(ctx, "#f5ebe4", 18);
  },
  Jupiter(ctx, r) {
    bands(ctx, ["#e8d3b0", "#c79a6b", "#f2e4c8", "#a8724a", "#d9b98f"], r, 10);
    ctx.fillStyle = "#c2543a";
    ctx.beginPath();
    ctx.ellipse(W * 0.65, H * 0.64, 46, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(240,210,180,.7)";
    ctx.lineWidth = 4;
    ctx.stroke();
  },
  Saturn(ctx, r) {
    bands(ctx, ["#f3e2b5", "#d9bb7c", "#eedaa6", "#c9a868"], r, 4);
  },
  Uranus(ctx, r) {
    bands(ctx, ["#9fe3ea", "#93dce4", "#a9e8ee"], r, 2);
  },
  Neptune(ctx, r) {
    bands(ctx, ["#3b62e0", "#3358cf", "#4570ea", "#2c4fbf"], r, 6);
    ctx.fillStyle = "#1b2f8a";
    ctx.beginPath();
    ctx.ellipse(W * 0.4, H * 0.58, 34, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    blobs(ctx, r, 12, "rgba(230,240,255,.6)", 4, 10, H * 0.3, H * 0.7);
  },
};

const cache = new Map();

export function planetTexture(name) {
  if (!cache.has(name)) {
    const [c, ctx] = canvas();
    PAINTERS[name](ctx, rng(name.length * 977 + name.charCodeAt(0)));
    cache.set(name, toTexture(c));
  }
  return cache.get(name);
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
