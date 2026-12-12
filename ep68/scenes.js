// Episode 68 (v5 Short, 1080x1920, Kitchen Science, hook=try len=short look=flat, NO mascot):
// honey poured from high falls straight, stops dead where it lands (no-slip), the arriving thread is squashed and
// buckles sideways, and the steady buckling winds into a coil (liquid rope coiling; factcheck.md, Brun 2017).
//
// STORYBOARD (one stage: spoon, falling thread, toast with a turning coil; every step is a change ON it). Times by char share:
//  hook   0-3.56   frame 0 = coil already turning, title "Why does it coil?"; ring pulse on "rope" (2.86)     -> camera rises
//  guess  3.56-6.69 corkscrew + "twisting?" struck on "twisting" (4.35); plumb line on "falls straight" (5.27) -> dots race down
//  reveal 6.69-10.04 dive to the toast; on "stops" (7.98) flash + ring + slow-mo, "stuck!", dots bunch up    -> bunched dots
//  why    10.04-15.18 "piling" (10.93) arrow from above, bottom shortens/thickens ("squeeze"); "squashed" (12.91)
//                  arrow from below; "buckles" (13.78) bottom springs out sideways ("bend!")                   -> bend swings
//  coil   15.18-19.28 slow-mo lets go on "pushed round" (16.5), gold round arrow; pulse along the coil on "A coil" (18.54)
//  rope   19.28-22.10 pull out + pan right: a rope drops on "Drop" (19.43), lands 19.9, coils the same way
//  end    22.10-24.83 "Shampoo?" (22.25) + bottle; rope slides out; camera back to frame 0; title back (loop)
window.NOPUSH = ["hook", "guess", "reveal", "why", "coil", "rope", "end"];
window.NODIP = window.NOPUSH;

// palette: Kitchen Science, wine-red wall, warm wood table, honey gold is the brightest thing
const WALL_T = [104, 26, 50], WALL_B = [46, 9, 24], WOOD = [110, 60, 34], WOOD_D = [70, 36, 20];
const HONEY = [255, 184, 30], HONEY_D = [168, 88, 6], HONEY_L = [255, 240, 170], CRUMB = [246, 214, 150], CRUMB_D = [214, 160, 86], CRUST = [150, 76, 26];
const STEEL = [214, 222, 232], STEEL_D = [96, 104, 120], CREAM = [255, 246, 228], DWINE = [70, 12, 32], CORALP = [255, 110, 96], ROPE = [70, 176, 240], ROPE_D = [20, 70, 130];
const TOT = () => TL.total;
const T_COILS = 1.93, T_ROPE = 2.86, T_TWIST = 4.35, T_STRAIGHT = 5.27, T_STOP = 7.98, T_PILE = 10.93, T_SQUASH = 12.91, T_BUCKLE = 13.78, T_ROUND = 16.5, T_COIL = 18.54, T_DROP = 19.43, T_SHAMPOO = 22.25;

// ---- honey time: slow motion from "stops" to "pushed round"; the coil and the dots run on warped clocks ----
const rateC = T => 1 - 0.93 * seg(T, T_STOP - 0.05, T_STOP + 0.3) * (1 - seg(T, T_ROUND, T_ROUND + 0.7));
const rateD = T => Math.max(rateC(T), 0.3);
function integ(rf) { const DT = 0.004, A = [0]; for (let i = 1; i * DT <= TOT() + 0.01; i++) A.push(A[i - 1] + rf((i - 0.5) * DT) * DT);
  return T => { const x = clamp(T, 0, TOT()) / 0.004, i = Math.min(A.length - 2, Math.floor(x)); return lerp(A[i], A[i + 1], x - i) + (T < 0 ? T : 0); }; }
const Wc = integ(rateC), Wd = integ(rateD);
const WC_TOT = Wc(TOT()), WD_TOT = Wd(TOT());
const FREQ = Math.round(1.15 * WC_TOT) / WC_TOT;            // turns per warped second, whole turns over the video (loop)
const DOTV = Math.round(0.9 * WD_TOT) / WD_TOT;             // dot cycles per warped second (loop)
const PHI = -TAU2 * FREQ * Wc(T_BUCKLE);                     // the bend on "buckles" points sideways (angle 0 = right)
const theta = T => TAU2 * FREQ * Wc(T) + PHI;

// ---- stage geometry (world = screen at camera 1, centre (540, 700)) ----
const SPX = 540, SPY = 574, CX = 540, CY = 1150, HP = 118, R0 = 94, AGE = 3.0, YTOP = CY - HP;
function bk(T) {                         // contact-point radius factor: 1 = steady coil, ~0 = squashed straight down
  if (T < T_PILE) return 1;
  if (T < T_BUCKLE) return lerp(1, 0.06, eio((T - T_PILE) / (T_SQUASH - T_PILE)));
  return 0.06 + 0.94 * clamp(spring(T, T_BUCKLE, 9, 0.38), 0, 1.6);
}
const squash = T => seg(T, T_PILE, T_SQUASH) * (1 - seg(T, T_BUCKLE, T_BUCKLE + 0.6));
const Lb = T => 168 - 60 * squash(T);
function ringPt(th, a) {                 // a point of the laid coil at warped age a (0 = just laid)
  const u = clamp(a / AGE), r = R0 * (1 + 0.62 * u), y = YTOP + HP * Math.pow(u, 0.85);
  return [CX + r * Math.cos(th), y + 0.36 * r * Math.sin(th)];
}
function contact(T) { const th = theta(T), r = R0 * bk(T); return [CX + r * Math.cos(th), YTOP + 0.36 * r * Math.sin(th)]; }

// ---- camera [time, scale, cx, cy]: world point (cx, cy) sits at screen (540, 700); Catmull-Rom ----
const C0 = [1.3, 540, 829];   // frame-0 pose (phase C: subject fills the width; toast bottom sits on the caption band)
const CAM = [[-2, ...C0], [-1, ...C0], [0, ...C0], [1.5, 1.32, 540, 833], [3.2, 1.35, 540, 836],
  [4.2, 1.4, 540, 820], [5.6, 1.42, 540, 822], [6.6, 1.46, 540, 850], [7.7, 1.9, 545, 1000], [8.4, 2.0, 550, 1030], [9.9, 2.05, 550, 1030],
  [11.2, 1.85, 540, 960], [13.0, 2.1, 545, 990], [14.7, 2.0, 560, 1010], [16.3, 1.8, 545, 1010], [17.6, 1.4, 540, 980], [18.9, 1.18, 620, 960],
  [19.9, 1.14, 640, 975], [21.9, 1.16, 650, 975], [22.6, 1.16, 680, 960], [23.7, 1.2, 690, 945], [24.3, ...C0], [24.83, ...C0], [30, ...C0], [31, ...C0]];
function camAt(T) {
  let i = 1; while (i < CAM.length - 2 && T >= CAM[i + 1][0]) i++;
  const p0 = CAM[i - 1], p1 = CAM[i], p2 = CAM[i + 1], p3 = CAM[i + 2], u = clamp((T - p1[0]) / (p2[0] - p1[0]));
  const cr = k => { const m1 = (p2[k] - p0[k]) / (p2[0] - p0[0]) * (p2[0] - p1[0]), m2 = (p3[k] - p1[k]) / (p3[0] - p1[0]) * (p2[0] - p1[0]);
    const u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * p1[k] + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * p2[k] + (u3 - u2) * m2; };
  return [cr(1), cr(2), cr(3)];
}
function camSet(T) {
  const [s, cx, cy] = camAt(T), sh = T > T_STOP && T < T_STOP + 0.5 ? 12 * Math.exp(-(T - T_STOP) * 8) : 0;
  g.setTransform(s, 0, 0, s, 540 - cx * s + sh * Math.sin(T * 90), 700 - cy * s + sh * Math.cos(T * 77));
}

// ---- drawing ----
function room() {
  g.setTransform(1, 0, 0, 1, 0, 0);
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, css(WALL_T)); gr.addColorStop(1, css(WALL_B)); g.fillStyle = gr; g.fillRect(0, 0, W, H);
}
function roomWorld() {                    // tile dots on the wall and the wooden table (in world space, so the camera moves them)
  for (let y = -600; y < 1240; y += 120) for (let x = -900 + ((y / 120) & 1) * 60; x < 2100; x += 120) dot(x, y, 6, [255, 220, 230], 0.07);
  g.fillStyle = css(WOOD); g.fillRect(-1200, 1240, 3600, 1600);
  line(-1200, 1240, 2400, 1240, [150, 88, 52], 1, 10);
  for (let k = 0; k < 9; k++) line(-1200, 1300 + k * 70, 2400, 1300 + k * 70 + 20 * Math.sin(k), WOOD_D, 0.5, 6);
}
function toast() {
  rrect(96, 1000, 888, 352, 70, CRUST, 1);                                 // crust side (thickness)
  rrect(96, 968, 888, 352, 70, CRUMB, 1, CRUST, 30);                       // top face
  const gr = g.createRadialGradient(540, 1120, 60, 540, 1140, 520); gr.addColorStop(0, "rgba(255,240,200,0.5)"); gr.addColorStop(1, "rgba(200,130,60,0.35)");
  g.fillStyle = gr; g.beginPath(); g.roundRect(111, 983, 858, 322, 58); g.fill();
  for (let i = 0; i < 60; i++) { const x = 150 + 780 * hash(i, 1), y = 1010 + 270 * hash(i, 2); if (Math.hypot((x - CX) / 300, (y - CY) / 110) < 1) continue;
    g.globalAlpha = 0.45; g.fillStyle = css(CRUMB_D); g.beginPath(); g.ellipse(x, y, 6 + 8 * hash(i, 3), 3 + 4 * hash(i, 4), 0, 0, TAU2); g.fill(); g.globalAlpha = 1; }
}
function puddle() {
  g.save(); g.fillStyle = css(HONEY_D); g.beginPath(); g.ellipse(CX, CY + 14, 262, 96, 0, 0, TAU2); g.fill();
  g.fillStyle = css(HONEY); g.beginPath(); g.ellipse(CX, CY + 8, 252, 88, 0, 0, TAU2); g.fill();
  g.globalAlpha = 0.5; g.fillStyle = css(HONEY_L); g.beginPath(); g.ellipse(CX - 120, CY - 30, 70, 16, -0.15, 0, TAU2); g.fill(); g.restore();
}
function tubeSeg(p, q, w, a, layer) {
  if (layer === 0) line(p[0], p[1], q[0], q[1], HONEY_D, a, w + 12);
  else if (layer === 1) line(p[0], p[1], q[0], q[1], HONEY, a, w);
  else line(p[0] - w * 0.18, p[1] - w * 0.2, q[0] - w * 0.18, q[1] - w * 0.2, HONEY_L, 0.65 * a, w * 0.3);
}
function pile(T, pulse) {                 // the laid coil: back halves first, then front halves, old to new
  const w0 = Wc(T), N = 150, pts = [];
  for (let i = 0; i <= N; i++) { const a = AGE * (1 - i / N), th = TAU2 * FREQ * (w0 - a) + PHI; pts.push({ p: ringPt(th, a), back: Math.sin(th) < 0, a }); }
  for (const half of [true, false]) for (let layer = 0; layer < 3; layer++) for (let i = 0; i < N; i++) {
    const A = pts[i], B = pts[i + 1]; if (A.back !== half) continue;
    const al = clamp((AGE - A.a) / 0.6); tubeSeg(A.p, B.p, 30, al, layer);
  }
  if (pulse > 0.01) {                    // light running down the coil on "A coil"
    g.save(); g.globalCompositeOperation = "lighter";
    for (let i = 0; i < N; i += 2) { const d = Math.abs(pts[i].a - pulse * AGE); if (d < 0.5) soft(pts[i].p[0], pts[i].p[1], 46, [255, 240, 190], 0.5 * (1 - d / 0.5)); }
    g.restore();
  }
  return pts;
}
function bezPts(P0, P1, P2, P3, n = 24) { const o = []; for (let i = 0; i <= n; i++) { const u = i / n, v = 1 - u;
  o.push([v * v * v * P0[0] + 3 * v * v * u * P1[0] + 3 * v * u * u * P2[0] + u * u * u * P3[0], v * v * v * P0[1] + 3 * v * v * u * P1[1] + 3 * v * u * u * P2[1] + u * u * u * P3[1]]); } return o; }
function thread(T) {
  const L = Lb(T), ys = YTOP - L, c = contact(T), sq = squash(T), wb = 22 + 16 * sq;
  const bez = bezPts([SPX, ys], [SPX, ys + 0.55 * L], [c[0], c[1] - 0.42 * L], c);
  // straight part, tapering 46 -> 22 px (gravity stretches it thin)
  const tw = y => lerp(46, 22, Math.pow(clamp((y - SPY) / (ys - SPY)), 0.5)) + (wb - 22) * seg(y, ys - 160, ys);
  for (let layer = 0; layer < 3; layer++) {
    for (let y = SPY; y < ys; y += 20) tubeSeg([SPX, y], [SPX, Math.min(ys, y + 22)], tw(y + 10), 1, layer);
    for (let i = 0; i < bez.length - 1; i++) tubeSeg(bez[i], bez[i + 1], wb, 1, layer);
  }
  if (bk(T) < 0.6) { const a = 1 - bk(T) / 0.6; dot(c[0], c[1] + 4, 30 * a + 6, HONEY_D, a); dot(c[0], c[1], 26 * a + 4, HONEY, a); }
  return { ys, bez, c };
}
function flowDots(T, th) {               // light dots falling down the thread (they accelerate), bunching at the bottom when it stops
  const ph0 = Wd(T) * DOTV, ys = th.ys, N = 7;
  for (let k = 0; k < N; k++) { const ph = (ph0 + k / N) % 1, s = ph * ph, y = SPY + 20 + (ys + 40 - SPY) * s;
    dot(SPX - 4, y, 8, [255, 252, 235], 0.85 * seg(ph, 0, 0.08) * (1 - seg(ph, 0.9, 1))); }
  const crowd = seg(T, T_STOP, T_STOP + 1.6) * (1 - seg(T, T_ROUND, T_ROUND + 0.5)), n = Math.round(4 + 9 * squash(T));
  if (crowd > 0.01) for (let k = 0; k < n; k++) { const b = th.bez[Math.min(th.bez.length - 1, Math.round((1 - k / (n + 1.5)) * (th.bez.length - 1)))];
    dot(b[0] + 3 * Math.sin(T * 9 + k), b[1], 8, [255, 252, 235], 0.85 * crowd); }
}
function spoon(T) {
  g.save(); g.translate(560, 520); g.rotate(-0.32);
  line(110, -8, 820, -40, STEEL_D, 1, 46); line(110, -14, 820, -46, STEEL, 1, 34);
  g.fillStyle = css(STEEL_D); g.beginPath(); g.ellipse(0, 0, 138, 62, 0, 0, TAU2); g.fill();
  g.fillStyle = css(STEEL); g.beginPath(); g.ellipse(0, -4, 128, 54, 0, 0, TAU2); g.fill();
  g.fillStyle = css(HONEY); g.beginPath(); g.ellipse(-6, 2, 108, 40, 0, 0, TAU2); g.fill();
  g.globalAlpha = 0.6; g.fillStyle = css(HONEY_L); g.beginPath(); g.ellipse(-40, -12, 46, 10, 0, 0, TAU2); g.fill(); g.globalAlpha = 1;
  g.restore();
  poly([[SPX - 30, SPY - 44], [SPX + 30, SPY - 40], [SPX + 22, SPY + 6], [SPX - 22, SPY + 6]], HONEY_D, 1, 6, true, HONEY);   // honey over the lip
}
function corkscrew(T) {                  // the wrong guess: a twisting path round the thread
  const a = win(T, 3.62, 4.75, 0.2); if (a <= 0.01) return; const amp = 70 * (1 - seg(T, T_TWIST, T_TWIST + 0.3));
  const pts = []; for (let y = SPY + 70; y <= 960; y += 8) pts.push([SPX + amp * Math.sin(y / 40 - T * 9), y]);
  g.save(); g.setLineDash([30, 18]); poly(pts, DWINE, a, 22); poly(pts, CORALP, a, 14); g.restore();
  arrow(SPX + amp, 965, SPX + amp * 0.2, 1010, CORALP, a, 14, 34);
}
function plumb(T) {                      // "falls straight": a plumb line drops beside the thread
  const a = seg(T, T_STRAIGHT - 0.05, T_STRAIGHT + 0.1) * (1 - seg(T, 7.0, 7.4)); if (a <= 0.01) return;
  const x = SPX - 120, y1 = SPY + 30 + 380 * eout((T - T_STRAIGHT) / 0.45);
  g.save(); g.setLineDash([28, 16]); line(x, SPY + 30, x, y1, DWINE, a, 20); line(x, SPY + 30, x, y1, CREAM, a, 12); g.restore();
  poly([[x - 26, y1], [x + 26, y1], [x, y1 + 56]], DWINE, a, 6, true, [255, 210, 80]);
}
function stopFlash(T, c) {
  if (T < T_STOP || T > T_STOP + 1.2) return; const u = T - T_STOP;
  g.save(); g.globalCompositeOperation = "lighter"; soft(c[0], c[1], 240, [255, 245, 220], 0.95 * Math.exp(-u * 4)); g.restore();
  g.save(); g.strokeStyle = css(CREAM); g.globalAlpha = Math.exp(-u * 2.4); g.lineWidth = 10; g.beginPath(); g.ellipse(c[0], c[1], 40 + 300 * eout(u / 0.9), 14 + 110 * eout(u / 0.9), 0, 0, TAU2); g.stroke(); g.restore();
}
function squeezeArrows(T, th) {
  const a1 = seg(T, T_PILE - 0.1, T_PILE + 0.15) * (1 - seg(T, 14.6, 14.9)), a2 = seg(T, T_SQUASH - 0.1, T_SQUASH + 0.15) * (1 - seg(T, 14.6, 14.9)), pl = 1 + 0.18 * Math.sin(T * 9);
  if (a1 > 0.01) arrow(SPX - 74, th.ys - 230, SPX - 74, th.ys - 230 + 190 * pl, CORALP, a1, 16, 40);
  if (a2 > 0.01) arrow(SPX + 150, YTOP + 150, SPX + 150, YTOP + 150 - 150 * pl, CORALP, a2, 16, 40);
  const bg = seg(T, T_BUCKLE, T_BUCKLE + 0.15) * (1 - seg(T, 15.4, 15.9));
  if (bg > 0.01) { g.save(); g.globalCompositeOperation = "lighter"; th.bez.forEach((b, i) => { if (i % 3 === 0) soft(b[0], b[1], 60, [255, 220, 120], 0.45 * bg); }); g.restore(); }
}
function roundArrow(T) {
  const a = win(T, T_ROUND - 0.1, 18.4, 0.25); if (a <= 0.01) return; const th = theta(T), rx = 2.7 * R0, ry = 0.4 * rx, pts = [];
  for (let k = 0; k <= 30; k++) { const q = th - 2.4 + 2.2 * k / 30; pts.push([CX + rx * Math.cos(q), YTOP + 40 + ry * Math.sin(q)]); }
  poly(pts, DWINE, a, 30); poly(pts, [255, 214, 90], a, 18); const p = pts[30], q = pts[28]; arrow(q[0], q[1], p[0] + (p[0] - q[0]) * 0.8, p[1] + (p[1] - q[1]) * 0.8, [255, 214, 90], a, 18, 52);
}
// ---- the rope (same coiling, on the table) ----
const RX = 900, RBASE = 1450, RR = 150, T_LAND = 19.9;
function ropeSeg(p, q, a, layer) {
  if (layer === 0) line(p[0], p[1], q[0], q[1], ROPE_D, a, 66);
  else if (layer === 1) line(p[0], p[1], q[0], q[1], ROPE, a, 52);
  else { g.save(); g.setLineDash([14, 14]); line(p[0], p[1], q[0], q[1], [255, 214, 90], 0.8 * a, 16); g.restore(); }
}
function rope(T) {
  if (T < T_DROP - 0.05 || T > 22.7) return;
  const out = 900 * eio((T - 22.0) / 0.6), a = 1;
  g.save(); g.translate(out, 0);
  const land = T >= T_LAND, th0 = theta(T_LAND), rf = 1.35;
  const thR = tau => th0 + TAU2 * rf * (tau - T_LAND), hR = tau => 44 * rf * (tau - T_LAND);
  const ptR = tau => [RX + RR * Math.cos(thR(tau)), RBASE - hR(tau) + 0.36 * RR * Math.sin(thR(tau))];
  if (!land) { const yEnd = lerp(-500, RBASE - 20, eio((T - T_DROP) / (T_LAND - T_DROP)));
    for (let layer = 0; layer < 3; layer++) ropeSeg([RX, -700], [RX, yEnd], a, layer); dot(RX, yEnd, 26, ROPE_D, a); g.restore(); return; }
  const n = Math.max(2, Math.round((T - T_LAND) * 60)), pts = [];
  for (let i = 0; i <= n; i++) { const tau = T_LAND + (T - T_LAND) * i / n; pts.push({ p: ptR(tau), back: Math.sin(thR(tau)) < 0 }); }
  const c = pts[n].p, top = RBASE - hR(T) - 220, hang = bezPts([RX, top], [RX, top + 120], [c[0], c[1] - 90], c);
  for (const half of [true, false]) for (let layer = 0; layer < 3; layer++) for (let i = 0; i < n; i++) if (pts[i].back === half) ropeSeg(pts[i].p, pts[i + 1].p, a, layer);
  for (let layer = 0; layer < 3; layer++) { ropeSeg([RX, -700], [RX, top], a, layer); for (let i = 0; i < hang.length - 1; i++) ropeSeg(hang[i], hang[i + 1], a, layer); }
  if (T < T_LAND + 0.5) { const u = T - T_LAND; g.save(); g.strokeStyle = css(CREAM); g.globalAlpha = 1 - u / 0.5; g.lineWidth = 8; g.beginPath(); g.ellipse(RX, RBASE + 10, 60 + 200 * u, 20 + 70 * u, 0, 0, TAU2); g.stroke(); g.restore(); }
  g.restore();
}
const T_SAME = 20.69;
function arcArrow(cx, cy, rx, th, a) {    // a gold round arrow that turns with the coil
  const ry = 0.4 * rx, pts = []; for (let k = 0; k <= 30; k++) { const q = th - 2.4 + 2.2 * k / 30; pts.push([cx + rx * Math.cos(q), cy + ry * Math.sin(q)]); }
  poly(pts, DWINE, a, 30); poly(pts, [255, 214, 90], a, 18); const p = pts[30], q = pts[28]; arrow(q[0], q[1], p[0] + (p[0] - q[0]) * 0.8, p[1] + (p[1] - q[1]) * 0.8, [255, 214, 90], a, 18, 52);
}
function sameArrows(T) {                  // "Same thing.": both coils get the same turning arrow at once
  const a = win(T, T_SAME - 0.05, 22.0, 0.2); if (a <= 0.01) return; const k = 1 + 0.12 * Math.exp(-(T - T_SAME) * 5);
  arcArrow(CX, YTOP + 40, 2.5 * R0 * k, theta(T), a);
  const thR = theta(T_LAND) + TAU2 * 1.35 * (T - T_LAND); arcArrow(RX, RBASE - 44 * 1.35 * (T - T_LAND) - 10, 1.55 * RR * k, thR, a);
}
// shampoo: the bottle turns upside down, a teal thread falls and coils on the table like the honey (end question)
const BX = 960, BNZ = 1000, SBASE = 1450, SR_ = 110, S_IN = 22.0, S_FLIP = 22.2, S_POUR = 22.5, S_LAND = 22.78, S_OUT = 23.8;
const SH = [70, 200, 210], SH_D = [16, 92, 110], SH_L = [200, 250, 250];
function shSeg(p, q, a, layer, w) {
  if (layer === 0) line(p[0], p[1], q[0], q[1], SH_D, a, w + 12); else if (layer === 1) line(p[0], p[1], q[0], q[1], SH, a, w);
  else line(p[0] - 4, p[1] - 4, q[0] - 4, q[1] - 4, SH_L, 0.7 * a, w * 0.3);
}
function bottle(T) {
  if (T < S_IN - 0.05) return;
  const out = 900 * eio((T - S_OUT) / 0.55), ent = 700 * (1 - clamp(spring(T, S_IN, 10, 0.5), 0, 1.3));
  g.save(); g.translate(out + ent, 0);
  if (T > S_POUR) {                       // stream, then the coil on the table
    if (T < S_LAND) { const yEnd = lerp(BNZ, SBASE - 10, eio((T - S_POUR) / (S_LAND - S_POUR))); for (let l = 0; l < 3; l++) shSeg([BX, BNZ], [BX, yEnd], 1, l, 24); dot(BX, yEnd, 18, SH_D, 1); }
    else {
      const rf = 1.6, thS = tau => theta(S_LAND) + TAU2 * rf * (tau - S_LAND), hS = tau => 40 * rf * (tau - S_LAND);
      const ptS = tau => [BX + SR_ * Math.cos(thS(tau)), SBASE - hS(tau) + 0.36 * SR_ * Math.sin(thS(tau))];
      const n = Math.max(2, Math.round((T - S_LAND) * 70)), pts = [];
      for (let i = 0; i <= n; i++) { const tau = S_LAND + (T - S_LAND) * i / n; pts.push({ p: ptS(tau), back: Math.sin(thS(tau)) < 0 }); }
      const c = pts[n].p, top = SBASE - hS(T) - 170, hang = bezPts([BX, top], [BX, top + 90], [c[0], c[1] - 70], c);
      for (const half of [true, false]) for (let l = 0; l < 3; l++) for (let i = 0; i < n; i++) if (pts[i].back === half) shSeg(pts[i].p, pts[i + 1].p, 1, l, 34);
      for (let l = 0; l < 3; l++) { shSeg([BX, BNZ], [BX, top], 1, l, 24); for (let i = 0; i < hang.length - 1; i++) shSeg(hang[i], hang[i + 1], 1, l, 26); }
      if (T < S_LAND + 0.45) { const u = T - S_LAND; g.save(); g.strokeStyle = css(CREAM); g.globalAlpha = 1 - u / 0.45; g.lineWidth = 8; g.beginPath(); g.ellipse(BX, SBASE + 8, 40 + 170 * u, 14 + 60 * u, 0, 0, TAU2); g.stroke(); g.restore(); }
    }
  }
  // the bottle: nozzle at the origin; drawn cap-down after the flip (body above), squeezed while it pours
  const flip = Math.PI * (1 - eio((T - S_FLIP) / 0.3)), sq = T > S_POUR ? 0.05 * Math.sin((T - S_POUR) * 10) : 0;
  g.translate(BX, BNZ); g.rotate(flip + 0.05 * Math.sin(T * 3)); g.scale(0.95 * (1 + sq), 0.95);
  rrect(-34, -40, 68, 60, 14, [240, 240, 250], 1, SH_D, 10);
  rrect(-100, -420, 200, 380, 54, SH, 1, SH_D, 12);
  rrect(-62, -320, 124, 170, 22, [240, 250, 252], 0.92);
  rrect(-70, -390, 24, 300, 12, SH_L, 0.45);
  g.restore();
}

// screen-space label chips (one slot, out before in)
const SLOT = 150;
function chip(s, x, y, size, a, fg = DWINE, bgc = CREAM, strike = 0) {
  if (a <= 0.01) return; g.save(); g.font = `900 ${size}px ${FONT}`; const w = g.measureText(s).width, px = size * 0.42, h = size * 1.42; g.restore();
  rrect(x - w / 2 - px, y - h / 2, w + 2 * px, h, h * 0.3, bgc, a * 0.96, DWINE, 8);
  text(s, x, y + size * 0.03, size, fg, "center", 900, a);
  if (strike > 0) line(x - w / 2 - 16, y, lerp(x - w / 2 - 16, x + w / 2 + 16, eout(strike)), y, [214, 30, 60], a, 14);
}
function titleChip(a) {
  if (a <= 0.01) return; const y = SLOT; g.save(); g.font = `900 96px ${FONT}`; const w1 = g.measureText("Why does it ").width, w2 = g.measureText("coil?").width; g.restore();
  const lx = 540 - (w1 + w2) / 2; rrect(lx - 38, y - 70, w1 + w2 + 76, 140, 38, CREAM, 0.96 * a, DWINE, 8);
  text("Why does it ", lx, y + 4, 96, DWINE, "left", 900, a); text("coil?", lx + w1, y + 4, 96, [196, 96, 0], "left", 900, a);
}

// the whole picture at global time T
function stage(T) {
  room(); camSet(T); roomWorld();
  spoon(T); toast(); puddle();
  const back = T >= 0;   // (always) coil behind the falling thread's bottom
  pile(T, T > T_COIL && T < T_COIL + 0.8 ? (T - T_COIL) / 0.8 : (T > T_ROPE && T < T_ROPE + 0.6 ? (T - T_ROPE) / 0.6 * 0.5 : 0));
  rope(T); bottle(T); sameArrows(T);
  const th = thread(T);
  flowDots(T, th); corkscrew(T); plumb(T); squeezeArrows(T, th); roundArrow(T); stopFlash(T, th.c);
  g.setTransform(1, 0, 0, 1, 0, 0);
  const sm = seg(T, T_STOP + 0.05, T_STOP + 0.35) * (1 - seg(T, T_ROUND, T_ROUND + 0.5));   // slow-motion tint
  if (sm > 0.01) { const gr = g.createRadialGradient(540, 760, 480, 540, 760, 1250); gr.addColorStop(0, "rgba(30,10,40,0)"); gr.addColorStop(1, `rgba(30,10,40,${0.6 * sm})`); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
}

const SCENES = {};
SCENES.hook = (t, T) => { stage(T); titleChip(1 - seg(T, 3.47, 3.55)); };
SCENES.guess = (t, T) => { stage(T); chip("twisting?", 540, SLOT, 92, seg(T, 3.57, 3.64) * (1 - seg(T, 6.4, 6.55)), DWINE, CREAM, seg(T, T_TWIST, T_TWIST + 0.25)); };
SCENES.reveal = (t, T) => { stage(T); chip("stuck!", 540, SLOT, 104, seg(T, T_STOP, T_STOP + 0.1) * (1 - seg(T, 10.6, 10.75)), [255, 255, 255], [190, 30, 60]); };
SCENES.why = (t, T) => {
  stage(T);
  chip("stuck!", 540, SLOT, 104, 1 - seg(T, 10.6, 10.75), [255, 255, 255], [190, 30, 60]);
  chip("squeeze", 540, SLOT, 100, seg(T, T_PILE, T_PILE + 0.1) * (1 - seg(T, 13.55, 13.7)));
  chip("bend!", 540, SLOT, 110, seg(T, T_BUCKLE, T_BUCKLE + 0.1) * (1 - seg(T, 15.0, 15.15)), DWINE, [255, 214, 90]);
};
SCENES.coil = (t, T) => { stage(T); chip("bend!", 540, SLOT, 110, 1 - seg(T, 15.0, 15.15), DWINE, [255, 214, 90]); };
SCENES.rope = (t, T) => { stage(T); };
SCENES.end = (t, T) => {
  stage(T); const tot = TOT();
  chip("Shampoo?", 540, SLOT, 110, seg(T, T_SHAMPOO, T_SHAMPOO + 0.12) * (1 - seg(T, tot - 0.62, tot - 0.54)), [255, 255, 255], [20, 120, 140]);
  titleChip(seg(T, tot - 0.5, tot - 0.4));
};
