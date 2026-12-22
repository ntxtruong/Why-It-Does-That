// tools/stage 1/4: canvas, maths, easing, keyframe tracks, camera and pre-rendered layers.
// Everything is a pure function of timeline time: no clocks, no unseeded randomness.
const W = 1080, H = 1920, cv = document.getElementById("sim");
let g = cv.getContext("2d");                      // the current target; layer() swaps it while it pre-renders
const TAU = Math.PI * 2, RAD = Math.PI / 180;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), lerp = (a, b, u) => a + (b - a) * u;
const hash = (i, k = 0) => { const s = Math.sin(i * 127.1 + k * 311.7 + 17.3) * 43758.5453; return s - Math.floor(s); };
// smooth 1-D noise in [-1, 1] for hand-held drift, trembling, breathing irregularity
const wob = (t, k = 0) => { const i = Math.floor(t), f = t - i, u = f * f * (3 - 2 * f); return lerp(hash(i, k), hash(i + 1, k), u) * 2 - 1; };
const EASE = {
  lin: u => u, io: u => u < .5 ? 4 * u ** 3 : 1 - (-2 * u + 2) ** 3 / 2, soft: u => u * u * (3 - 2 * u),
  in: u => u ** 3, out: u => 1 - (1 - u) ** 3, expo: u => u >= 1 ? 1 : 1 - 2 ** (-10 * u),
  back: u => 1 + 2.7 * (u - 1) ** 3 + 1.7 * (u - 1) ** 2,                                   // overshoots, then settles
  spring: u => u >= 1 ? 1 : 1 - Math.exp(-5.5 * u) * Math.cos(11 * u) * (1 - u * .0),       // two visible bounces
  antic: u => u < .28 ? -.12 * Math.sin(u / .28 * Math.PI) : EASE.back((u - .28) / .72),    // winds up the other way first
};
// key([[t0, v0], [t1, v1, "ease"], ...])(t): the ease is the one used to ARRIVE at that key. v may be a number or an array.
const key = ks => t => {
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 1; i < ks.length; i++) if (t < ks[i][0]) {
    const [a, va] = ks[i - 1], [b, vb, e] = ks[i], u = EASE[e || "io"]((t - a) / (b - a));
    return Array.isArray(va) ? va.map((v, j) => lerp(v, vb[j], u)) : lerp(va, vb, u);
  }
  return ks[ks.length - 1][1];
};
const seg = (t, a, b, e = "soft") => EASE[e](clamp((t - a) / (b - a)));
const pulse = (t, a, d) => t < a || t > a + d ? 0 : Math.sin((t - a) / d * Math.PI);           // 0 -> 1 -> 0
const hit = (t, a, k = 7) => t < a ? 0 : Math.exp(-(t - a) * k);                               // instant attack, decays
const hex = c => Array.isArray(c) ? c : [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
const col = (c, a = 1) => { c = hex(c); return `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`; };
const mixc = (a, b, u) => { a = hex(a); b = hex(b); return a.map((v, i) => lerp(v, b[i], u)); };

// ---- pre-rendered layers: drawn once in world units, then only blitted ----
function layer(x0, y0, w, h, res, draw, blur = 0) {
  const c = document.createElement("canvas"); c.width = Math.round(w * res); c.height = Math.round(h * res);
  const paint = d => { const o = g; g = d.getContext("2d"); g.setTransform(res, 0, 0, res, -x0 * res, -y0 * res); draw(); g = o; };
  if (blur) { const r = document.createElement("canvas"); r.width = c.width; r.height = c.height; paint(r); const q = c.getContext("2d"); q.filter = `blur(${blur * res}px)`; q.drawImage(r, 0, 0); }
  else paint(c);
  return { c, x0, y0, w, h };
}
const blit = (L, a = 1) => { if (a <= .01) return; g.globalAlpha = a; g.drawImage(L.c, L.x0, L.y0, L.w, L.h); g.globalAlpha = 1; };

// ---- camera: {x, y} world point at the centre of the frame, z zoom, r roll in degrees ----
// depth 1 = the plane of the action, < 1 = further away (moves and scales less), > 1 = foreground.
function view(cam, depth, fn) {
  const z = Math.pow(cam.z, depth), k = 1 + (depth - 1) * .9;
  g.save(); g.translate(W / 2 + (cam.sx || 0), H / 2 + (cam.sy || 0)); g.rotate((cam.r || 0) * RAD); g.scale(z, z);
  // the horizon (cam.hy) is the line where all depths meet, so walls and floor stay glued together vertically
  g.translate(-cam.x * k, -lerp(cam.hy ?? cam.y, cam.y, k)); fn(); g.restore();
}
const toScreen = (cam, x, y) => { const c = Math.cos((cam.r || 0) * RAD), s = Math.sin((cam.r || 0) * RAD), a = (x - cam.x) * cam.z, b = (y - cam.y) * cam.z; return [W / 2 + (cam.sx || 0) + a * c - b * s, H / 2 + (cam.sy || 0) + a * s + b * c]; };
// adds hand-held drift and impact shake to a camera
const alive = (cam, t, drift = 5, shake = 0) => ({ ...cam, sx: (cam.sx || 0) + wob(t * .7, 1) * drift + wob(t * 24, 3) * shake, sy: (cam.sy || 0) + wob(t * .6, 2) * drift + wob(t * 24, 4) * shake, r: (cam.r || 0) + wob(t * .5, 5) * drift * .03 });
