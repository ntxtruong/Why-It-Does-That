// tools/stage 2/4: shapes with volume. Light direction LIGHT points FROM the object TO the key light.
let LIGHT = [-.55, -.83], RIM = "#ffd2a0", RIMA = .75;
const setLight = (d, rim, a) => { LIGHT = d; RIM = rim; RIMA = a; };
const shape = fn => { const p = new Path2D(); fn(p); return p; };
// a crescent: the part of `path` left uncovered when the same path is slid by (dx, dy); n steps make the edge soft
function crescent(path, dx, dy, color, a, n = 5) {
  g.save(); g.clip(path); g.fillStyle = col(color, 1 - Math.pow(1 - a, 1 / n * 1.6));
  for (let i = 1; i <= n; i++) { const q = new Path2D(); q.rect(-4000, -4000, 8000, 8000); q.addPath(path, new DOMMatrix([1, 0, 0, 1, dx * i / n, dy * i / n])); g.fill(q, "evenodd"); }
  g.restore();
}
// fill + soft form shadow away from the light + broad light on the lit side + a thin rim from the back light
function volume(path, base, o = {}) {
  const th = o.th || 20, sh = o.shade || mixc(base, "#1b0f3d", .55), li = o.lit || mixc(base, "#fff0d8", .45);
  g.fillStyle = col(base); g.fill(path);
  crescent(path, LIGHT[0] * th * 1.05, LIGHT[1] * th * .75, sh, o.sa ?? .62, 6);
  crescent(path, -LIGHT[0] * th * .5, -LIGHT[1] * th * .5, li, o.la ?? .4, 4);
  if (RIMA && o.rim !== 0) crescent(path, LIGHT[0] * th * .26 * (o.rim || 1), LIGHT[1] * th * .1, RIM, RIMA * (o.ra ?? 1), 2);
}
// smooth centre line through pts (Catmull-Rom), n samples per span
function curve(pts, n = 7) {
  const P = [pts[0], ...pts, pts[pts.length - 1]], out = [];
  for (let i = 1; i < P.length - 2; i++) for (let j = 0; j < n; j++) { const t = j / n, f = k => .5 * (2 * P[i][k] + (P[i + 1][k] - P[i - 1][k]) * t + (2 * P[i - 1][k] - 5 * P[i][k] + 4 * P[i + 1][k] - P[i + 2][k]) * t * t + (3 * P[i][k] - P[i - 1][k] - 3 * P[i + 1][k] + P[i + 2][k]) * t ** 3); out.push([f(0), f(1)]); }
  out.push(pts[pts.length - 1]); return out;
}
// a limb: smooth tube through pts, half-widths ws (one per point). c0 / c1: how round the start / end is (1 = half circle, .3 = almost flat, for cuffs)
function tube(pts, ws, n = 7, c0 = 1, c1 = 1) {
  const C = curve(pts, n), m = C.length, w = i => { const u = i / (m - 1) * (ws.length - 1), k = Math.min(ws.length - 2, Math.floor(u)); return lerp(ws[k], ws[k + 1], EASE.soft(u - k)); };
  const nr = i => { const a = C[Math.max(0, i - 1)], b = C[Math.min(m - 1, i + 1)], d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / d, (b[0] - a[0]) / d]; };
  const p = new Path2D(), L = [], R = [];
  for (let i = 0; i < m; i++) { const [nx, ny] = nr(i), k = w(i); L.push([C[i][0] + nx * k, C[i][1] + ny * k]); R.push([C[i][0] - nx * k, C[i][1] - ny * k]); }
  L.forEach(([x, y], i) => i ? p.lineTo(x, y) : p.moveTo(x, y));
  const e = nr(m - 1), ae = Math.atan2(e[1], e[0]); p.ellipse(C[m - 1][0], C[m - 1][1], w(m - 1), w(m - 1) * c1, ae, 0, -Math.PI, true);
  R.reverse().forEach(([x, y]) => p.lineTo(x, y));
  const s = nr(0), as = Math.atan2(-s[1], -s[0]); p.ellipse(C[0][0], C[0][1], w(0), w(0) * c0, as, 0, -Math.PI, true); p.closePath(); return p;
}
const stroke = (pts, c, lw, a = 1) => { g.save(); g.globalAlpha *= a; g.lineCap = g.lineJoin = "round"; g.strokeStyle = typeof c === "string" && c[0] !== "#" ? c : col(c); g.lineWidth = lw; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); g.restore(); };
// soft contact shadow / soft light pool: an ellipse that fades out
function pool(x, y, rx, ry, c, a) { if (a <= .01) return; g.save(); g.translate(x, y); g.scale(rx, ry); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, col(c, a)); q.addColorStop(.45, col(c, a * .55)); q.addColorStop(1, col(c, 0)); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore(); }
const add = fn => { g.save(); g.globalCompositeOperation = "lighter"; fn(); g.restore(); };       // light is added, not painted over
const glow = (x, y, r, c, a) => add(() => pool(x, y, r, r, c, a));
const lin = (x0, y0, x1, y1, ...st) => { const q = g.createLinearGradient(x0, y0, x1, y1); st.forEach(([o, c, a = 1]) => q.addColorStop(o, col(c, a))); return q; };
function vignette(a = .45, c = "#12082a") { const q = g.createRadialGradient(W / 2, H * .47, H * .3, W / 2, H * .47, H * .72); q.addColorStop(0, col(c, 0)); q.addColorStop(1, col(c, a)); g.fillStyle = q; g.fillRect(0, 0, W, H); }
// dust floating in a light beam (world units); two sizes, twinkling
function dust(t, n, x0, y0, w, h, c, a = .5) { add(() => { for (let i = 0; i < n; i++) { const x = x0 + ((hash(i, 1) * w + t * (8 + 14 * hash(i, 2)) + 18 * Math.sin(t * .8 + i)) % w), y = y0 + h - ((hash(i, 3) * h + t * (10 + 22 * hash(i, 4))) % h), r = 1.5 + 4 * hash(i, 5) ** 3; pool(x, y, r * 2, r * 2, c, a * (.45 + .55 * Math.sin(t * 1.7 + i * 2.1))); } }); }
