// Episode 67 (v5 Short, 1080x1920, "Your Body, Explained", hook=why len=short look=boil, NO mascot):
// ears pop on landing. The eardrum seals the canal; the middle ear's only air route is the Eustachian tube to the
// back of the nose, closed at rest, opened by swallowing. Descent: outside pressure rises, drum bows in, until a swallow
// lets air up the tube (pop). Climb: middle-ear air slips out by itself (claims.md, factcheck.md).
//
// STORYBOARD (one stage: one big ear in a frontal cutaway; every step is a change ON it). World coords = screen at frame 0.
//  hook    0-3.7    pinna + cutaway: drum bowed in under a gold arrow, canal crowded with air dots, middle ear sparse,
//                   window clouds rising (descent), sound arcs dim; "Why the pop?". Pop on "pop" (2.38): drum snaps flat.
//                   Push in on the drum while it bows in again.                                    -> wax blob in the canal
//  guess   3.7-7.0  "blocked?" + wax struck on "not your ear canal", wax melts; drum glows as a wall on "seals", a dot
//                   bounces off it.                                                                -> camera tilts down
//  reveal  7.0-9.3  the cutaway tears DOWN along the hidden tube to the back of the nose (7.45-8.65); the tube flashes
//                   cyan on "nose" (8.72).                                                         -> bubble waiting at the airway
//  why     9.3-13.3 airway squeezes on "swallow" (10.95), tube opens, bubbles race up, drum snaps flat on "evens" (12.45).
//  landing 13.3-18.6 "up": clouds run down, middle-ear air leaks out by itself; "down": clouds rise, the tube is
//                   squeezed shut, drum bows in; a swallow (17.8) lets a little air through.
//  tip     18.6-21.3 the window turns into a face inset: fingers gently pinch the nose, a gulp (20.51); bubbles up, drum flat.
//  end     21.3-23.9 "Gum?"; gum drops into the mouth, the jaw chews; clouds rise, drum bows in again, the cutaway closes:
//                   last frame = frame 0 (loop).
window.NOPUSH = ["hook", "guess", "reveal", "why", "landing", "tip", "end"];
window.NODIP = window.NOPUSH;

// palette: Your Body, warm teal cabin + peach skin (ear is the brightest, most saturated thing), coral flesh, cyan air
const BGT = [22, 92, 96], BGB = [8, 40, 44], SKINc = [255, 196, 150], SKIN_D = [236, 160, 118], LINE = [70, 26, 30];
const FLESH = [226, 104, 98], FLESH_D = [178, 66, 70], BONE = [250, 230, 196], AIR = [206, 242, 240], AIRD = [30, 120, 128];
const CYAN = [70, 236, 230], GOLDC = [255, 206, 60], DRUMc = [255, 248, 240], CREAMBG = [255, 244, 226], DARK = [24, 30, 40];
const WAX = [214, 160, 40], SKY = [120, 190, 250], SKY2 = [200, 232, 255], GUM = [255, 120, 180];
const TOT = () => TL.total;

// ---- boil (look=boil, Animation rules item 8): outlines re-jitter 12 times a second; labels and the drum stay put ----
const BF = T => Math.floor(T * 12);
let BFt = 0;
function wob(pts, seed, amp = 2.6) { const f = BF(BFt); return pts.map(([x, y], j) => [x + amp * (hash(seed * 31 + j, f) - 0.5) * 2, y + amp * (hash(seed * 17 + j + 400, f) - 0.5) * 2]); }
function blob(pts, fill, stroke, lw = 8, a = 1) {
  if (a <= 0.01) return; g.save(); g.globalAlpha = a; g.beginPath(); const n = pts.length;
  const mid = i => [(pts[i % n][0] + pts[(i + 1) % n][0]) / 2, (pts[i % n][1] + pts[(i + 1) % n][1]) / 2];
  let m = mid(n - 1); g.moveTo(m[0], m[1]);
  for (let i = 0; i < n; i++) { m = mid(i); g.quadraticCurveTo(pts[i][0], pts[i][1], m[0], m[1]); }
  g.closePath(); if (fill) { g.fillStyle = css(fill); g.fill(); } if (stroke) { g.strokeStyle = css(stroke); g.lineWidth = lw; g.lineJoin = "round"; g.stroke(); } g.restore();
}
const ell = (cx, cy, rx, ry, n = 22) => Array.from({ length: n }, (_, i) => [cx + rx * Math.cos(TAU2 * i / n), cy + ry * Math.sin(TAU2 * i / n)]);
function rectPts(x0, y0, x1, y1, step = 50) {
  const pts = [], side = (ax, ay, bx, by) => { const n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / step)); for (let i = 0; i < n; i++) pts.push([lerp(ax, bx, i / n), lerp(ay, by, i / n)]); };
  side(x0, y0, x1, y0); side(x1, y0, x1, y1); side(x1, y1, x0, y1); side(x0, y1, x0, y0); return pts;
}
// densify a polygon so the boil jitters every edge
function dens(pts, step = 50) { const out = []; pts.forEach((p, i) => { const q = pts[(i + 1) % pts.length], n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / step)); for (let k = 0; k < n; k++) out.push([lerp(p[0], q[0], k / n), lerp(p[1], q[1], k / n)]); }); return out; }

// ---- camera [time, scale, cx, cy] through Catmull-Rom; world point (cx, cy) lands on screen (540, 700) ----
const C0 = [1.08, 528, 770];
const CAM = [[-2, ...C0], [-1, ...C0], [0, ...C0], [2.2, 1.1, 525, 770], [2.6, 1.11, 522, 772], [3.7, 1.45, 470, 760], [6.7, 1.52, 480, 765],
  [7.4, 1.42, 560, 830], [8.65, 1.1, 690, 1010], [9.9, 1.3, 690, 990], [11.0, 1.38, 740, 1060], [12.3, 1.4, 665, 860], [13.25, 1.4, 665, 860],
  [13.9, 1.33, 690, 985], [15.4, 1.34, 690, 985], [18.2, 1.36, 690, 985], [19.0, 1.12, 640, 905], [21.2, 1.12, 640, 905], [22.9, ...C0], [30, ...C0], [31, ...C0]];
function camAt(T) {
  let i = 1; while (i < CAM.length - 2 && T >= CAM[i + 1][0]) i++;
  const p0 = CAM[i - 1], p1 = CAM[i], p2 = CAM[i + 1], p3 = CAM[i + 2], u = clamp((T - p1[0]) / (p2[0] - p1[0]));
  const cr = k => { const m1 = (p2[k] - p0[k]) / (p2[0] - p0[0]) * (p2[0] - p1[0]), m2 = (p3[k] - p1[k]) / (p3[0] - p1[0]) * (p2[0] - p1[0]);
    const u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * p1[k] + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * p2[k] + (u3 - u2) * m2; };
  return [cr(1), cr(2), cr(3)];
}
let CAMNOW = [1, 540, 700];
function camSet(T) { CAMNOW = camAt(T); const [s, cx, cy] = CAMNOW; g.setTransform(s, 0, 0, s, 540 - cx * s, 700 - cy * s); }
const toScreen = (x, y) => { const [s, cx, cy] = CAMNOW; return [540 + (x - cx) * s, 700 + (y - cy) * s]; };

// ---- state as pure functions of global time T ----
const SNAPS = [2.38, 12.45, 18.0, 20.65];
function bowAt(T) {   // eardrum bulge in px, + = pushed into the head (outside pressure higher)
  let v;
  if (T < 2.38) v = 38 + 8 * seg(T, 0, 2.3);
  else if (T < 12.45) v = 40 * seg(T, 2.9, 3.8);
  else if (T < 13.6) v = 0;
  else if (T < 15.5) v = -30 * seg(T, 13.6, 14.15) * (1 - seg(T, 14.3, 15.2));
  else if (T < 17.85) v = 36 * seg(T, 15.6, 17.0);
  else if (T < 20.55) v = lerp(36, 12, seg(T, 17.85, 18.1));
  else if (T < 21.8) v = lerp(12, 0, seg(T, 20.55, 20.75));
  else v = 38 * seg(T, 21.8, 23.5);
  SNAPS.forEach(t0 => { const u = T - t0; if (u > 0 && u < 1.2) v += 14 * Math.exp(-u * 7) * Math.sin(u * 38); });
  if (v > 20) v += 2.2 * Math.sin(T * 31) * clamp((v - 20) / 20);   // strained drum trembles
  return v;
}
function tubeOpen(T) {
  return Math.max(win(T, 2.28, 2.55, 0.06), win(T, 10.95, 13.1, 0.15), win(T, 13.9, 15.2, 0.15) * (0.6 + 0.4 * Math.abs(Math.sin(T * 14))),
    win(T, 17.8, 18.35, 0.08), win(T, 20.5, 21.0, 0.1));
}
const GULPS = [10.95, 17.79, 20.51];
const squeeze = T => GULPS.reduce((s, t0) => Math.max(s, win(T, t0 - 0.08, t0 + 0.42, 0.14)), 0);
const cutB = T => seg(T, 7.45, 8.65) * (1 - seg(T, 22.6, 23.4));    // the cutaway along the tube
// bubbles: [spawn, dur, dir] dir +1 = up the tube (nose -> middle ear), -1 = down and out
const BUBS = [];
for (let i = 0; i < 8; i++) BUBS.push([11.0 + i * 0.14, 1.0, 1]);
for (let i = 0; i < 7; i++) BUBS.push([13.95 + i * 0.17, 0.9, -1]);
[17.85, 18.0].forEach(t0 => BUBS.push([t0, 0.8, 1]));
[20.55, 20.7, 20.85].forEach(t0 => BUBS.push([t0, 0.9, 1]));
// cloud offset: clouds rise during descent (90 px/s), sink while climbing; corrected so the loop closes
const cloudRate = T => 90 * (1 - 2 * win(T, 13.4, 15.45, 0.25));
function cloudRaw(T) { let s = 0; const dt = 0.02; for (let u = 0; u < T; u += dt) s += cloudRate(u) * Math.min(dt, T - u); return s; }
const CP = 160;
function cloudOff(T) { const R = cloudRaw(TOT()); return cloudRaw(T) + (Math.round(R / CP) * CP - R) * T / TOT(); }

// ---- geometry ----
const KY = 1.4, YM = y => 740 + (y - 740) * KY, YP = pts => pts.map(([x, y]) => [x, YM(y)]);   // the ear band is drawn 1.4x taller
const DX = 600, DY0 = YM(662), DY1 = YM(818), CY0 = YM(672), CY1 = YM(808);   // drum line x, canal top/bottom
const TP = [[722, 905], [770, 1110], [890, 1230], [985, 1330]];    // tube (bezier) from middle ear to the airway
function bz(u) { const [a, b, c, d] = TP, m = 1 - u; return [m * m * m * a[0] + 3 * m * m * u * b[0] + 3 * m * u * u * c[0] + u * u * u * d[0], m * m * m * a[1] + 3 * m * m * u * b[1] + 3 * m * u * u * c[1] + u * u * u * d[1]]; }
function bzN(u) { const p = bz(Math.max(0, u - 0.01)), q = bz(Math.min(1, u + 0.01)), dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; }

function background() {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, css(BGT)); gr.addColorStop(1, css(BGB)); g.fillStyle = gr; g.fillRect(-400, -400, W + 800, H + 800);
}
function head() {
  // side of the head (skin), extends past the frame so camera moves never show an edge
  const p = dens([[300, 1900], [300, 980], [300, 600], [330, 470], [440, 418], [620, 404], [900, 400], [1500, 400], [1500, 2100], [300, 2100]], 60);
  blob(wob(p, 3, 2.2), SKINc, LINE, 10);
}
function pinna(T) {
  const out = dens(YP([[300, 520], [250, 452], [170, 430], [95, 466], [55, 560], [48, 680], [66, 800], [104, 900], [124, 985], [160, 1062], [215, 1084], [258, 1044], [274, 962], [300, 900]]), 46);
  blob(wob(out, 5, 2.6), SKINc, LINE, 11);
  // helix rim shading
  const rim = wob(YP([[262, 488], [175, 462], [100, 500], [80, 600], [80, 720], [104, 830], [140, 920]]), 7, 2);
  poly(rim, SKIN_D, 1, 22);
  // antihelix and concha (the dark hollow that leads into the canal)
  poly(wob(YP([[232, 540], [150, 568], [126, 680], [158, 820], [226, 876]]), 9, 2), LINE, 0.55, 10);
  blob(wob(ell(250, 742, 60, 92 * KY, 18), 11, 2), [150, 62, 56], LINE, 9);
  // lobe crease
  poly(wob(YP([[170, 1000], [200, 1036], [238, 1030]]), 13, 1.6), LINE, 0.4, 8);
}
function cutA() {
  const p = dens(YP([[300, 612], [420, 584], [600, 568], [780, 556], [946, 588], [976, 720], [956, 892], [800, 924], [640, 906], [470, 884], [300, 864]]), 44);
  blob(wob(p, 17, 2.4), FLESH, LINE, 10);
  blob(wob(ell(790, 735, 200, 168 * KY, 26), 19, 2.2), BONE, null);   // temporal bone around the middle ear
}
function cutBDraw(T) {
  const k = cutB(T); if (k <= 0.005) return;
  const n = 30, pts = []; for (let i = 0; i <= n; i++) pts.push(bz(k * i / n));
  // flesh "trench" along the tube, outlined, plus the airway block once the tear reaches the nose
  g.save(); g.lineCap = "round"; g.lineJoin = "round";
  poly(pts, LINE, 1, 214); poly(pts, FLESH, 1, 196); g.restore();
  const ka = seg(k, 0.82, 1);
  if (ka > 0.01 && k > 0.9) { const w = lerp(0, 560, ka); blob(wob(rectPts(985 - 60, 1238, 985 - 60 + w, 1472, 48), 23, 2.2), FLESH, LINE, 10); }
}
function airway(T) {
  const k = seg(cutB(T), 0.88, 1); if (k <= 0.01) return;
  const sq = squeeze(T), top = 1306 + 44 * sq, bot = 1446 - 30 * sq;
  g.save(); g.globalAlpha = k; g.beginPath(); g.rect(930, 1240, 700, 230); g.clip();
  blob(wob(rectPts(940, top, 1600, bot, 46), 29, 2), AIR, LINE, 9);
  // breathing: air dots drift along the airway
  for (let i = 0; i < 12; i++) { const x = 960 + ((i * 97 + T * 60 * (i % 2 ? 1 : -1)) % 560 + 560) % 560, y = lerp(top + 18, bot - 18, hash(i, 5)); dot(x, y, 8, AIRD, 0.8); }
  g.restore();
}
function tube(T, o = {}) {
  const k = cutB(T); if (k <= 0.01) return;
  const op = tubeOpen(T), w = lerp(12, 54, op), n = 34;
  const L = [], R = [], C = [];
  for (let i = 0; i <= n; i++) { const u = i / n * k, p = bz(u), nn = bzN(u), ww = w * (0.85 + 0.25 * u); C.push(p); L.push([p[0] + nn[0] * ww / 2, p[1] + nn[1] * ww / 2]); R.push([p[0] - nn[0] * ww / 2, p[1] - nn[1] * ww / 2]); }
  poly([...L, ...R.reverse()], null, 1, 0, true, AIR);
  poly(wob(L, 31, 2), FLESH_D, 1, 10); poly(wob(R.reverse(), 37, 2), FLESH_D, 1, 10);
  // light along the tube: flash on "nose", soft glow while it carries air
  const fl = (T > 8.72 ? Math.exp(-(T - 8.72) * 2.2) : 0) + 0.45 * (o.lit || 0);
  if (fl > 0.01) { g.save(); g.globalCompositeOperation = "lighter"; poly(C, CYAN, Math.min(1, fl), 46); C.filter((_, i) => i % 4 === 0).forEach(p => soft(p[0], p[1], 90, CYAN, 0.35 * Math.min(1, fl))); g.restore(); }
  // tear front: bright sparks while the cutaway runs down
  if (k < 1 && T > 7.4 && T < 9.5) { const p = bz(k); soft(p[0], p[1], 120, GOLDC, 0.8); dot(p[0], p[1], 16, CREAMBG, 1); }
  // landing: gold arrows squeeze the tube shut
  const sa = win(T, 15.9, 17.75, 0.2);
  if (sa > 0.01) { [0.35, 0.62].forEach(u => { const p = bz(u), nn = bzN(u), d = 96 + 10 * Math.sin(T * 9); [1, -1].forEach(sg => arrow(p[0] + sg * nn[0] * d, p[1] + sg * nn[1] * d, p[0] + sg * nn[0] * 34, p[1] + sg * nn[1] * 34, GOLDC, sa, 14, 32)); }); }
}
function bubbles(T) {
  if (cutB(T) < 0.98) return;
  BUBS.forEach(([t0, d, dir], i) => {
    const u = (T - t0) / d; if (u < 0 || u > 1.25) return;
    if (u <= 1) { const p = bz(dir > 0 ? 1 - u : u), j = 8 * Math.sin(i * 3 + T * 10); dot(p[0] + j, p[1], 17, CYAN, 1); dot(p[0] + j - 5, p[1] - 5, 6, [255, 255, 255], 0.9); }
    else if (dir > 0) { const v = (u - 1) / 0.25; dot(lerp(722, 690, v), lerp(862, 760 - 40 * hash(i, 3), v), 17 * (1 - v), CYAN, 1 - v); }
  });
}
function middleEar(T, bow, o = {}) {
  // air pocket, ossicles, cochlea
  blob(wob(ell(700, 742, 112, 136 * KY, 22), 41, 2), AIR, LINE, 9);
  const nme = Math.round(22 * clamp(1 - bow / 60, 0.3, 1.8));
  g.save(); g.beginPath(); g.ellipse(700, 742, 102, 126 * KY, 0, 0, TAU2); g.clip();
  for (let i = 0; i < nme; i++) { const f = BF(T); dot(608 + 184 * hash(i, 61) + 6 * (hash(i, f) - 0.5), YM(624 + 236 * hash(i, 67)) + 6 * (hash(i + 9, f) - 0.5), 8, AIRD, 0.9); }
  g.restore();
  // ossicles: a small chain from the drum's centre toward the cochlea, moving with the drum
  const cx = DX + bow * 0.9;
  poly([[cx, 742], [cx + 40, 712], [cx + 86 + bow * 0.3, 700], [cx + 132 + bow * 0.15, 700]], BONE, 1, 20);
  poly([[cx, 742], [cx + 40, 712], [cx + 86 + bow * 0.3, 700], [cx + 132 + bow * 0.15, 700]], LINE, 0.8, 6);
  // cochlea spiral
  g.save(); g.strokeStyle = css(FLESH_D); g.lineWidth = 12; g.lineCap = "round"; g.beginPath();
  for (let a = 0; a < 4.2 * Math.PI; a += 0.2) { const r = 78 - a * 4.9, x = 880 + r * Math.cos(a), y = 704 + r * Math.sin(a); a ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); g.restore();
}
function canal(T, bow, o = {}) {
  blob(wob(rectPts(260, CY0, DX + 4, CY1, 40), 43, 2), AIR, LINE, 9);
  // air dots: the canal is always open to the cabin, so it stays crowded on descent
  g.save(); g.beginPath(); g.rect(266, CY0 + 6, DX - 270 + Math.max(0, bow) * 0.4, CY1 - CY0 - 12); g.clip();
  const f = BF(T); for (let i = 0; i < 24; i++) dot(290 + 300 * hash(i, 71) + 6 * (hash(i, f) - 0.5), CY0 + 18 + (CY1 - CY0 - 36) * hash(i, 73) + 6 * (hash(i + 5, f) - 0.5), 8, AIRD, 0.9);
  // sound arcs travelling in; dull (grey, small) while the drum is strained
  const dull = clamp(bow / 34), br = 1 - 0.7 * dull;
  for (let i = 0; i < 3; i++) { const x = 300 + ((T * 150 + i * 100) % 290), r = lerp(80, 44, dull);
    g.save(); g.globalAlpha = 0.95 * br; g.strokeStyle = css(mix([150, 160, 170], [255, 255, 255], br)); g.lineWidth = 9; g.lineCap = "round"; g.beginPath(); g.arc(x - r, 740, r, -0.9, 0.9); g.stroke(); g.restore(); }
  g.restore();
  // wax (the wrong guess)
  const wx = o.wax || 0; if (wx > 0.01) blob(wob(ell(440, 760, 74 * wx, 70 * wx, 16), 47, 3), WAX, [120, 80, 10], 8);
}
function drum(T, bow, o = {}) {
  const pts = [[DX, DY0], [DX + bow * 1.9 * 0.5, 740 - 50], [DX + bow, 740], [DX + bow * 0.95, 740 + 50], [DX, DY1]];
  const gl = o.wall || 0;
  if (gl > 0.01) { g.save(); g.globalCompositeOperation = "lighter"; soft(DX + bow * 0.6, 740, 140, GOLDC, 0.7 * gl); g.restore(); poly(pts, GOLDC, gl, 34); }
  g.save(); g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = css(LINE); g.lineWidth = 22; g.beginPath(); g.moveTo(DX, DY0); g.quadraticCurveTo(DX + bow * 2.2, 740, DX, DY1); g.stroke();
  g.strokeStyle = css(DRUMc); g.lineWidth = 12; g.beginPath(); g.moveTo(DX, DY0); g.quadraticCurveTo(DX + bow * 2.2, 740, DX, DY1); g.stroke(); g.restore();
  // pressure arrows: outside air pushing the drum in (descent) / middle-ear air pushing it out (climb)
  const ain = clamp(bow / 24), aout = clamp(-bow / 14);
  if (ain > 0.01) arrow(360, 740, DX + bow * 0.7 - 30, 740, GOLDC, ain, 18, 46);
  if (aout > 0.01) arrow(790, 740, DX + bow + 40, 740, GOLDC, aout, 18, 46);
  // pop burst
  SNAPS.forEach(t0 => { const u = T - t0; if (u > 0 && u < 0.5) { const k = eout(u / 0.5);
    g.save(); g.globalCompositeOperation = "lighter"; soft(DX, 740, 220 * k + 40, CYAN, 0.8 * (1 - k)); g.restore();
    for (let j = 0; j < 8; j++) { const an = j / 8 * TAU2; line(DX + Math.cos(an) * 70 * k, 740 + Math.sin(an) * 70 * k, DX + Math.cos(an) * 150 * k, 740 + Math.sin(an) * 150 * k, CREAMBG, 1 - k, 10); } } });
}
function bounceDot(T) {   // a cabin-air dot runs at the sealed drum and bounces back
  [[5.85, 0], [6.1, 60], [6.35, -60]].forEach(([t0, dy]) => {
    const u = (T - t0) / 0.7; if (u < 0 || u > 1) return; const x = u < 0.5 ? lerp(330, DX - 22, u / 0.5) : lerp(DX - 22, 380, (u - 0.5) / 0.5);
    dot(x, 740 + dy, 14, [12, 90, 100], 1 - seg(u, 0.8, 1)); dot(x, 740 + dy, 26, GOLDC, 0.25 * (1 - seg(u, 0.8, 1)));
  });
}

// ---- screen-space elements ----
function chip(s, x, y, size, a, fg, bgc, strike = 0, align = "center") {
  if (a <= 0.01) return; g.save(); g.font = `900 ${size}px ${FONT}`; const w = g.measureText(s).width, px = size * 0.42, h = size * 1.42;
  const x0 = align === "left" ? x : x - w / 2;
  const p = wob(rectPts(x0 - px, y - h / 2, x0 + w + px, y + h / 2, 60), 71 + s.length, 1.8);
  g.restore(); blob(p, bgc, DARK, 8, a);
  text(s, x0 + w / 2, y + size * 0.03, size, fg, "center", 900, a);
  if (strike > 0) line(x0 - 14, y, lerp(x0 - 14, x0 + w + 14, eout(strike)), y, [210, 20, 70], a, 14);
}
let WX = 780, WY = 104, WW = 230, WH = 310;
const slotK = T => eio(clamp((T - 9.2) / 0.8)) * (1 - eio(clamp((T - 22.55) / 0.7)));   // 0 = top right, 1 = lower-left band
function windowPane(T, a) {
  const k = slotK(T); WX = lerp(780, 70, k); WY = lerp(104, 990, k); WW = lerp(230, 270, k); WH = lerp(310, 360, k);
  if (a <= 0.01) return;
  g.save(); g.globalAlpha = a;
  const frame = wob(rectPts(WX - 22, WY - 22, WX + WW + 22, WY + WH + 22, 40), 81, 2);
  blob(frame, [236, 240, 244], DARK, 9);
  g.beginPath(); g.roundRect(WX, WY, WW, WH, 90); g.clip();
  const gr = g.createLinearGradient(0, WY, 0, WY + WH); gr.addColorStop(0, css(SKY)); gr.addColorStop(1, css(SKY2)); g.fillStyle = gr; g.fillRect(WX, WY, WW, WH);
  const off = cloudOff(T);
  for (let i = -1; i < 4; i++) { const y = WY + WH + 40 - (((off + i * CP) % (CP * 3)) + CP * 3) % (CP * 3) + 40, x = WX + 40 + 130 * hash(((Math.floor((off + i * CP) / (CP * 3)) * 7 + i) % 9 + 9) % 9, 2);
    [[0, 0, 46], [40, 8, 38], [-36, 10, 32], [10, 22, 40]].forEach(([dx, dy, r]) => dot(x + dx, y + dy, r, [255, 255, 255], 0.95)); }
  // wing
  poly([[WX - 10, WY + WH - 40], [WX + WW + 10, WY + WH - 70], [WX + WW + 10, WY + WH + 10], [WX - 10, WY + WH + 10]], null, 1, 0, true, [190, 200, 214]);
  g.restore();
  g.save(); g.globalAlpha = a; g.strokeStyle = css(DARK); g.lineWidth = 9; g.beginPath(); g.roundRect(WX, WY, WW, WH, 90); g.stroke(); g.restore();
}
// face inset (tip + end): profile facing right, fingers gently pinch the nose, a gulp, then gum
let IX = 300, IY = 1160, IR = 220;
function faceInset(T, a) {
  if (a <= 0.01) return;
  const k = slotK(T); IX = lerp(895, 300, k); IY = lerp(259, 1160, k); IR = lerp(165, 220, k);
  g.save(); g.globalAlpha = a;
  blob(wob(ell(IX, IY, IR + 10, IR + 10, 28), 91, 2), [236, 240, 244], DARK, 9);
  g.beginPath(); g.arc(IX, IY, IR, 0, TAU2); g.clip(); g.fillStyle = css([190, 228, 232]); g.fillRect(IX - IR, IY - IR, 2 * IR, 2 * IR);
  g.translate(IX - 40 * IR / 165, IY - 10 * IR / 165); g.scale(IR / 165, IR / 165);
  const chew = T > 21.8 && T < 23.1 ? 7 * Math.abs(Math.sin((T - 21.8) * 9)) : 0;
  const face = [[-260, -200], [-20, -200], [30, -150], [48, -80], [44, -44], [132, -6], [130, 16], [56, 24], [58, 44], [72, 54], [60, 62 + chew * 0.5], [68, 76 + chew], [52, 102 + chew], [40, 132 + chew], [6, 148 + chew], [0, 260], [-260, 260]];
  blob(wob(face, 93, 2), SKINc, LINE, 9);
  dot(18, -66, 11, DARK, 1);                                   // eye
  poly([[0, -96], [36, -102]], LINE, 1, 8);                    // brow
  blob(wob(ell(-110, -30, 30, 44, 14), 95, 1.6), SKIN_D, LINE, 8);   // ear
  // gulp: a bump slides down the throat
  const gu = (T - 20.51) / 0.5; if (gu > 0 && gu < 1) { const y = lerp(150, 230, gu); blob(ell(12, y, 16, 22, 12), SKIN_D, LINE, 6, 1 - seg(gu, 0.8, 1)); }
  // fingers: in on "pinch" (19.48), out after the swallow; nothing pushes hard (no blowing shown)
  const fin = seg(T, 19.05, 19.5) * (1 - seg(T, 21.0, 21.35)), fx = lerp(220, 0, fin);
  if (fin > 0.01) {   // a hand from the right: index finger above the nose, thumb below, a soft pinch (no force shown)
    const pinch = 10 * seg(T, 19.45, 19.6);
    const fing = (x1, y1, x2, y2) => { poly([[x1, y1], [x2, y2]], LINE, 1, 44); poly([[x1, y1], [x2, y2]], SKINc, 1, 32); };
    fing(230 + fx, -70, 128 + fx * 0.6, -26 + pinch); fing(230 + fx, 60, 126 + fx * 0.6, 34 - pinch);
    blob(wob(ell(260 + fx, -5, 70, 90, 16), 97, 1.6), SKINc, LINE, 8); }
  // gum: drops in on "Gum?" (21.42) and goes into the mouth
  const gd = (T - 21.3) / 0.45; if (gd > 0 && gd < 1.2) { const y = lerp(-200, 52, eout(clamp(gd))), al = 1 - seg(gd, 1.0, 1.2); g.save(); g.translate(88, y); g.rotate(-0.4); rrect(-34, -12, 68, 24, 8, GUM, al, DARK, 6); g.restore(); }
  g.restore();
}

function stage(T, o = {}) {
  BFt = T; camSet(T); const bow = bowAt(T);
  background(); head(); cutA(); cutBDraw(T); airway(T); tube(T, o); middleEar(T, bow); canal(T, bow, o); drum(T, bow, o); bubbles(T); bounceDot(T); pinna(T);
  g.setTransform(1, 0, 0, 1, 0, 0);
  const inset = win(T, 18.65, 23.25, 0.3);
  windowPane(T, 1 - inset); faceInset(T, inset);
  // window labels (one at a time, out before in): "up" while climbing, "down" while landing
  const au = win(T, 13.45, 15.3, 0.12), ad = win(T, 15.5, 18.45, 0.12), ax = WX + WW + 70, ay = WY + WH / 2, bob = 14 * Math.sin(T * 6);
  if (au > 0.01) arrow(ax, ay + 110 + bob, ax, ay - 110 + bob, GOLDC, au, 22, 54);
  if (ad > 0.01) arrow(ax, ay - 110 + bob, ax, ay + 110 + bob, GOLDC, ad, 22, 54);
}

const SCENES = {};
// 1 hook (0-3.7): strained drum, rising clouds, dull arcs; snap flat on "pop" (2.38); push in while it bows again
SCENES.hook = (t, T) => {
  stage(T, { wax: spring(T, 3.25, 12, 0.5) });
  chip("Why the pop?", 540, 1270, 92, 1 - seg(T, 3.05, 3.2), DARK, CREAMBG);
  const [lx, ly] = toScreen(440, 560); chip("blocked?", lx, ly - 30, 64, seg(T, 3.3, 3.42), DARK, CREAMBG);
};
// 2 guess (3.7-7.0): "blocked?" struck on "not" (4.2), the wax melts; the drum glows as a wall on "seals" (5.93)
SCENES.guess = (t, T) => {
  stage(T, { wax: clamp(spring(T, 3.25, 12, 0.5)) * (1 - seg(T, 4.65, 5.1)), wall: win(T, 5.85, 6.9, 0.15) });
  const [lx, ly] = toScreen(440, 560); chip("blocked?", lx, ly - 30, 64, 1 - seg(T, 5.15, 5.3), DARK, CREAMBG, seg(T, 4.18, 4.45));
};
// 3 reveal (7.0-9.3): the cutaway tears down the tube to the airway; tube flashes on "nose" (8.72)
SCENES.reveal = (t, T) => { stage(T); };
// 4 why (9.3-13.3): "Eustachian" label; swallow at 10.95, bubbles up, the drum snaps flat on "evens" (12.45)
SCENES.why = (t, T) => {
  stage(T, { lit: tubeOpen(T) });
};
// 5 landing (13.3-18.6): climb = air slips out; landing = tube squeezed shut, drum bows in; a swallow lets a little through
SCENES.landing = (t, T) => { stage(T, { lit: tubeOpen(T) }); };
// 6 tip (18.6-21.3): face inset, gentle pinch, gulp, bubbles up, drum flat
SCENES.tip = (t, T) => { stage(T, { lit: tubeOpen(T) }); };
// end (21.3-23.9): "Gum?"; gum into the mouth; clouds rise, drum bows in, cutaway closes; title back for the loop
SCENES.end = (t, T, B, E, dur) => {
  stage(T);
  chip("Gum?", 760, 260, 130, seg(T, 21.38, 21.48) * (1 - seg(T, TOT() - 0.62, TOT() - 0.5)), DARK, CREAMBG);
  chip("Why the pop?", 540, 1270, 92, seg(T, TOT() - 0.5, TOT() - 0.42), DARK, CREAMBG);
};
