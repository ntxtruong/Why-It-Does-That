// Episode 66 (v5 Short, 1080x1920, "Your Brain Is Tricking You", hook=try len=short look=flat, NO mascot):
// thumb at arm's length, close one eye then the other: the thumb jumps against the wall clock (parallax,
// the eyes ~6 cm apart); with both eyes open you see it where the boss (dominant) eye puts it; about 2 in 3 people
// are right-eye dominant (claims.md, factcheck.md).
//
// STORYBOARD (one first-person stage: big thumb-up hand in front of a wall clock, two eye icons at the top as the
// "which eye is shut" cue; every step is a change ON the thumb)
//  hook   0-3.86  frame 0: L eye shut, thumb mid-snap from the left-eye spot, trail; title "Your thumb will jump".
//                 Eyes alternate (0.6, 1.2 "Close one eye", 1.95 "Now the other", 2.7, 3.25, 3.8): thumb hops 320 px.
//  guess  3.86-6.18 push in; jump on "It jumps!"; "wobble?" in the top slot, struck on "didn't"; both eyes open on
//                 "move", gold outline on the still hand.                                            -> pull back
//  reveal 6.18-8.61 eye icons light in turn on "Each eye"; on "different" (7.47) the thumb splits into a cyan copy
//                 (left eye) sliding 320 px right and an orange one (right eye); burst; crossing sight beams.
//  why    8.61-11.49 on "one" (9.79) the cyan copy fades, the orange beam thickens; crown on the R eye on "boss".
//  test   11.49-15.83 R eye shuts (12.9): the thumb jumps to the cyan spot on "jumps"; R opens; L shuts (14.1): it
//                 stays; check ring on "stays" (15.15).
//  fact   15.83-19.34 "2 / 3" and three small eyes (2 orange, 1 cyan) on "two in three"; R eye + crown glow on "right".
//  end    19.34-21.97 "Left?"; L eye pulses, the cyan copy comes back; R eye shuts (21.35), thumb jumps onto it;
//                 the last 0.45 s run into frame 0 (L shuts, thumb snaps back = loop).
window.NOPUSH = ["hook", "guess", "reveal", "why", "test", "fact", "end"];
window.NODIP = window.NOPUSH;

// palette: "Your Brain" plum wall (ep 61 plum, ep 64 ink-violet: this one is warmer, rose-plum), warm skin thumb is the subject
const BGT = [92, 40, 104], BGB = [30, 12, 44], WALL2 = [120, 58, 128];
const SKINc = [246, 196, 160], SKIN_Dc = [220, 152, 118], SKIN_L = [255, 224, 200], LINE = [64, 22, 52], NAIL = [255, 214, 214];
const CYAN = [86, 232, 226], ORANGE = [255, 150, 54], GOLDC = [255, 214, 80], GREEN = [110, 236, 120];
const FACE = [252, 244, 226], RIM = [44, 20, 50], DARKV = [36, 14, 60], CREAMBG = [250, 244, 230];
const XR = 420, XL = 740;                   // thumb x seen by the right eye (= both open, R dominant) / by the left eye
const CLX = 570, CLY = 640, CLR = 305;      // wall clock
const EYE_L = [330, 262], EYE_R = [750, 262];
const SLOT_Y = 112;

// eye state events [time, shut]: "L" = left eye shut (you see with the right eye), "R" = right eye shut, "B" = both open
const EV = [[-9, "R"], [-0.12, "L"], [0.6, "R"], [1.2, "L"], [1.95, "R"], [2.7, "L"], [3.25, "R"], [3.8, "L"],
  [4.05, "R"], [4.6, "L"], [5.15, "R"], [5.6, "B"], [12.9, "R"], [13.62, "B"], [14.1, "L"], [15.5, "B"], [21.35, "R"]];
const posOf = s => s === "R" ? XL : XR;
function evIdx(T) { let i = 0; while (i < EV.length - 1 && T >= EV[i + 1][0]) i++; return i; }
function lid(T, eye) {   // 0 open .. 1 shut, for "L" or "R"
  const i = evIdx(T), cur = EV[i], prev = EV[Math.max(0, i - 1)];
  const now = cur[1] === eye ? 1 : 0, was = prev[1] === eye ? 1 : 0, u = clamp((T - cur[0]) / 0.1);
  return lerp(was, now, ss(u));
}
function thumbX(T) {
  const i = evIdx(T), cur = EV[i], prev = EV[Math.max(0, i - 1)];
  return lerp(posOf(prev[1]), posOf(cur[1]), eout((T - cur[0] - 0.05) / 0.12));
}
const lastSnap = T => { const i = evIdx(T); return EV[i][0] + 0.05; };

// camera [time, scale, cx, cy] (Catmull-Rom, continuous velocity)
const CAM = [[-2, 1.06, 575, 800], [-1, 1.06, 575, 800], [0, 1.06, 575, 800], [3.8, 1.08, 575, 790], [4.6, 1.15, 560, 740], [5.9, 1.16, 560, 740],
  [7.1, 1.0, 570, 860], [8.6, 1.0, 570, 860], [11.3, 1.06, 575, 820], [13.5, 1.1, 580, 780], [15.6, 1.06, 575, 800], [16.6, 0.97, 560, 820],
  [18.4, 1.0, 545, 820], [19.3, 1.02, 575, 830], [21.0, 1.06, 575, 800], [22.5, 1.06, 575, 800], [30, 1.06, 575, 800], [31, 1.06, 575, 800]];
function camAt(T) {
  let i = 1; while (i < CAM.length - 2 && T >= CAM[i + 1][0]) i++;
  const p0 = CAM[i - 1], p1 = CAM[i], p2 = CAM[i + 1], p3 = CAM[i + 2], u = clamp((T - p1[0]) / (p2[0] - p1[0]));
  const cr = k => { const m1 = (p2[k] - p0[k]) / (p2[0] - p0[0]) * (p2[0] - p1[0]), m2 = (p3[k] - p1[k]) / (p3[0] - p1[0]) * (p2[0] - p1[0]);
    const u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * p1[k] + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * p2[k] + (u3 - u2) * m2; };
  return [cr(1), cr(2), cr(3)];
}
let CAMN = [1, 540, 900];
function camSet(T) { CAMN = camAt(T); const [s, cx, cy] = CAMN; g.setTransform(s, 0, 0, s, 540 - cx * s, 900 - cy * s); }
const toScr = (x, y) => { const [s, cx, cy] = CAMN; return [540 + (x - cx) * s, 900 + (y - cy) * s]; };

// ---- drawing ----
function wall(T) {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, css(BGT)); gr.addColorStop(1, css(BGB)); g.fillStyle = gr; g.fillRect(-400, -400, W + 800, H + 800);
  g.save(); g.globalAlpha = 0.16; g.fillStyle = css(WALL2); for (let x = -360; x < W + 400; x += 120) g.fillRect(x, -400, 46, H + 800); g.restore();
  soft(CLX, CLY, 760, [255, 170, 200], 0.28);
  // skirting line far below the clock (depth cue)
  rrect(-400, 1240, W + 800, 18, 0, [70, 28, 76], 0.9);
}
function wallClock(T) {
  soft(CLX, CLY + 18, CLR + 70, [20, 6, 30], 0.5);
  dot(CLX, CLY, CLR + 16, RIM); dot(CLX, CLY, CLR, FACE);
  for (let i = 0; i < 60; i++) { const a = TAU2 * i / 60, big = i % 5 === 0, r0 = CLR - (big ? 46 : 22);
    line(CLX + r0 * Math.sin(a), CLY - r0 * Math.cos(a), CLX + (CLR - 10) * Math.sin(a), CLY - (CLR - 10) * Math.cos(a), DARKV, 1, big ? 10 : 5); }
  [[12, 0], [3, 1], [6, 2], [9, 3], [1, 4], [2, 5], [4, 6], [5, 7], [7, 8], [8, 9], [10, 10], [11, 11]].forEach(([n]) => {
    const a = TAU2 * n / 12, r = CLR - 92; text(String(n), CLX + r * Math.sin(a), CLY - r * Math.cos(a) + 3, n % 3 === 0 ? 64 : 48, DARKV, "center", 900); });
  // hands: 10:10 plus a sweeping second hand (6 deg/s)
  const hand = (ang, len, lw, col) => line(CLX - 30 * Math.sin(ang), CLY + 30 * Math.cos(ang), CLX + len * Math.sin(ang), CLY - len * Math.cos(ang), col, 1, lw);
  hand(TAU2 * (10.17 / 12), 150, 20, DARKV); hand(TAU2 * (2 / 12) + T * TAU2 / 3600, 225, 14, DARKV);
  hand(TAU2 * (T + 7) / 60, 250, 8, [220, 40, 70]); dot(CLX, CLY, 18, [220, 40, 70]);
}
// the hand (world coords); x = thumb axis; o: {a, fill, lineC, rim, rimA, outline}
function handAt(x, T, o = {}) {
  const a = o.a ?? 1; if (a <= 0.01) return;
  const fill = o.fill || SKINc, dk = o.dark || SKIN_Dc, lc = o.lineC || LINE, by = 4 * Math.sin(T * 2.2) + pumpY(T);
  g.save(); g.globalAlpha = a; g.translate(x - XR, by);
  const P = () => { g.beginPath(); };
  // forearm from the bottom right (your own arm)
  P(); g.moveTo(290, 1070); g.lineTo(560, 1070); g.lineTo(900, 2050); g.lineTo(420, 2050); g.closePath();
  g.fillStyle = css(dk); g.fill(); g.strokeStyle = css(lc); g.lineWidth = 9; g.lineJoin = "round"; g.stroke();
  // sleeve
  P(); g.moveTo(330, 1500); g.lineTo(700, 1500); g.lineTo(940, 2050); g.lineTo(360, 2050); g.closePath(); g.fillStyle = css(o.sleeve || [70, 110, 190]); g.fill(); g.stroke();
  // fist
  P(); g.roundRect(250, 760, 330, 350, 96); g.fillStyle = css(fill); g.fill(); g.stroke();
  // curled fingers facing you (four rolls)
  for (let i = 0; i < 4; i++) { const y = 800 + i * 74; P(); g.roundRect(236, y, 250, 80, 38); g.fillStyle = css(i % 2 ? fill : mix(fill, SKIN_L, 0.25)); g.fill(); g.lineWidth = 7; g.stroke(); }
  // thumb (capsule, slightly tilted), nail, crease
  g.save(); g.translate(XR - 10, 820); g.rotate(-0.06);
  P(); g.roundRect(-82, -440, 164, 470, 82); g.fillStyle = css(fill); g.fill(); g.lineWidth = 9; g.stroke();
  P(); g.ellipse(0, -340, 56, 74, 0, 0, TAU2); g.fillStyle = css(o.nail || NAIL); g.fill(); g.lineWidth = 6; g.stroke();
  P(); g.ellipse(-16, -366, 14, 26, -0.2, 0, TAU2); g.fillStyle = "rgba(255,255,255,0.55)"; g.fill();
  line(-46, -150, 40, -158, lc, 0.7, 7);
  g.restore();
  g.restore();
  if (o.rimA > 0.01) { g.save(); g.globalCompositeOperation = "lighter"; soft(x - 14, 520, 240, o.rim, 0.55 * o.rimA); g.restore(); }
  if (o.outline > 0.01) { g.save(); g.globalAlpha = o.outline; g.strokeStyle = css(GOLDC); g.lineWidth = 12; g.setLineDash([30, 20]);
    g.beginPath(); g.roundRect(x - XR + 220, 360 + by, 390, 770, 110); g.stroke(); g.restore(); }
}
const tipOf = x => [x - 30, 470];
// thumbs-up pumps in the fact scene (on "two in three", "people", "right eye")
const pumpY = T => [16.4, 17.2, 18.42].reduce((s, t0) => { const u = T - t0; return u > 0 && u < 0.9 ? s - 70 * Math.exp(-u * 4.5) * Math.abs(Math.sin(u * 9)) : s; }, 0);       // world point of the thumb nail
// screen-space eye icon: almond with iris, lid closing from the top
function eyeIcon(cx, cy, col, shut, T, o = {}) {
  const w = 108, h = 62, k = o.k ?? 1;
  g.save(); g.translate(cx, cy); g.scale(k, k);
  if (o.glow > 0.01) soft(0, 0, 190, col, 0.6 * o.glow);
  const alm = () => { g.beginPath(); g.moveTo(-w, 0); g.quadraticCurveTo(0, -h * 2, w, 0); g.quadraticCurveTo(0, h * 2, -w, 0); g.closePath(); };
  alm(); g.fillStyle = css(FACE); g.fill();
  g.save(); alm(); g.clip();
  dot(0, 4, 50, col); dot(0, 4, 22, [20, 10, 30]); dot(-14, -10, 9, [255, 255, 255]);
  if (shut > 0.01) { g.fillStyle = css(SKIN_Dc); g.fillRect(-w - 4, -h * 2, 2 * w + 8, h * 2 * shut * 1.06 + 2); }
  g.restore();
  alm(); g.strokeStyle = css(DARKV); g.lineWidth = 9; g.stroke();
  if (shut > 0.5) { g.strokeStyle = css(DARKV); g.lineWidth = 10; g.lineCap = "round"; g.beginPath(); g.moveTo(-w + 10, 0); g.quadraticCurveTo(0, h * 0.9, w - 10, 0); g.stroke();
    [-60, -20, 20, 60].forEach(dx => line(dx, h * 0.45, dx * 1.15, h * 0.45 + 26, DARKV, 1, 8)); }
  g.restore();
  text(o.letter, cx + (o.letter === "L" ? -160 : 160), cy + 3, 72, col, "center", 900);
}
function crown(x, y, k, a) {
  if (a <= 0.01 || k <= 0.01) return; g.save(); g.translate(x, y); g.scale(k, k); g.globalAlpha = a;
  g.beginPath(); g.moveTo(-58, 30); g.lineTo(-64, -30); g.lineTo(-30, 0); g.lineTo(0, -44); g.lineTo(30, 0); g.lineTo(64, -30); g.lineTo(58, 30); g.closePath();
  g.fillStyle = css(GOLDC); g.fill(); g.strokeStyle = css(DARKV); g.lineWidth = 8; g.lineJoin = "round"; g.stroke();
  dot(0, 12, 9, [255, 92, 120]); g.restore();
}
function beam(from, to, col, a, T, lw = 12) {
  if (a <= 0.01) return; line(from[0], from[1], to[0], to[1], col, 0.3 * a, lw * 2.6); line(from[0], from[1], to[0], to[1], col, a, lw);
  for (let i = 0; i < 3; i++) { const u = ((T * 0.9 + i / 3) % 1); dot(lerp(from[0], to[0], u), lerp(from[1], to[1], u), lw * 0.95, [255, 255, 255], a * 0.85); }
}
function chip(s, x, y, size, a, fg, bgc, strike = 0) {
  if (a <= 0.01) return; g.save(); g.font = `900 ${size}px ${FONT}`; const w = g.measureText(s).width, px = size * 0.45, h = size * 1.42; g.restore();
  rrect(x - w / 2 - px, y - h / 2, w + 2 * px, h, h * 0.32, bgc, a * 0.96, DARKV, 7);
  text(s, x, y + size * 0.03, size, fg, "center", 900, a);
  if (strike > 0) line(x - w / 2 - 16, y, lerp(x - w / 2 - 16, x + w / 2 + 16, eout(strike)), y, [220, 20, 70], a, 14);
}
function burst(x, y, T, t0, col) {
  const u = T - t0; if (u < 0 || u > 0.7) return; const k = eout(u / 0.7), a = 1 - u / 0.7;
  g.save(); g.globalCompositeOperation = "lighter"; soft(x, y, 120 + 380 * k, col, 0.6 * a); g.restore();
  g.save(); g.globalAlpha = a; g.strokeStyle = css(col); g.lineWidth = 14; g.beginPath(); g.arc(x, y, 60 + 330 * k, 0, TAU2); g.stroke(); g.restore();
  for (let i = 0; i < 10; i++) { const an = TAU2 * i / 10 + 0.3, r0 = 90 + 260 * k, r1 = r0 + 70 * (1 - k) + 20; line(x + r0 * Math.cos(an), y + r0 * Math.sin(an), x + r1 * Math.cos(an), y + r1 * Math.sin(an), col, a, 10); }
}

// the whole world for time T. o: ghost (cyan copy alpha), gx (its x), rim [col, a], outline, ring
function stage(T, o = {}) {
  g.setTransform(1, 0, 0, 1, 0, 0); camSet(T);
  wall(T); wallClock(T);
  const x = thumbX(T), ls = lastSnap(T), su = T - ls;
  // motion trail right after a snap (0.3 s)
  if (su > -0.06 && su < 0.3) { const i = evIdx(T), from = posOf(EV[Math.max(0, i - 1)][1]); if (Math.abs(from - x) > 4 || su < 0.12)
    [0.25, 0.5, 0.75].forEach((f, j) => handAt(lerp(from, x, f), T, { a: (0.32 - 0.08 * j) * (1 - clamp(su / 0.3)), fill: [255, 236, 220], dark: [240, 210, 190] })); }
  if (o.ghost > 0.01) handAt(o.gx ?? XL, T, { a: o.ghost, fill: [150, 240, 236], dark: [96, 200, 200], lineC: [20, 90, 100], nail: [210, 255, 252], sleeve: [80, 190, 200] });
  handAt(x, T, { rim: o.rim ? o.rim[0] : null, rimA: o.rim ? o.rim[1] : 0, outline: o.outline || 0 });
  if (o.ring > 0.01) { const [tx, ty] = tipOf(x); const p = 0.5 + 0.5 * Math.sin(T * 8); g.save(); g.globalAlpha = o.ring; g.strokeStyle = css(GREEN); g.lineWidth = 14; g.beginPath(); g.arc(tx, ty + 20, 150 + 12 * p, 0, TAU2); g.stroke(); g.restore(); }
  if (o.bursts) o.bursts.forEach(([t0, col, bx]) => burst(bx, 520, T, t0, col));
  g.setTransform(1, 0, 0, 1, 0, 0);
  // HUD: sight beams from the eye icons to where each eye sees the thumb
  const bL = o.beamL || 0, bR = o.beamR || 0;
  if (bL > 0.01) beam([EYE_L[0], EYE_L[1] + 40], toScr(...tipOf(o.beamLx ?? XL)), CYAN, bL, T, o.beamLw || 12);
  if (bR > 0.01) beam([EYE_R[0], EYE_R[1] + 40], toScr(...tipOf(o.beamRx ?? XR)), ORANGE, bR, T, o.beamRw || 12);
  eyeIcon(EYE_L[0], EYE_L[1], CYAN, lid(T, "L"), T, { letter: "L", glow: o.glowL || 0, k: 1 + 0.12 * (o.glowL || 0) });
  eyeIcon(EYE_R[0], EYE_R[1], ORANGE, lid(T, "R"), T, { letter: "R", glow: o.glowR || 0, k: 1 + 0.12 * (o.glowR || 0) });
  if (o.crown > 0.01) crown(EYE_R[0], EYE_R[1] - 104 - 8 * (o.crownBob || 0), clamp(o.crown, 0, 1.3), 1);
}
const pulse = (T, t0, d = 0.9) => T >= t0 && T < t0 + d ? Math.sin(Math.PI * (T - t0) / d) : 0;
const title = a => chip("Your thumb will jump", 540, SLOT_Y, 64, a, DARKV, CREAMBG);

const SCENES = {};
// 1 hook (0-3.86): frame 0 mid-snap with the title; eyes alternate on the spoken words, the thumb hops 320 px
SCENES.hook = (t, T) => { stage(T); title(1 - seg(T, 3.6, 3.85)); };
// 2 guess (3.86-6.18): jump on "It jumps!" (4.05); "wobble?" in, struck on "didn't" (5.15); eyes open on "move", gold outline
SCENES.guess = (t, T) => {
  stage(T, { outline: seg(T, 5.62, 5.8) * (1 - seg(T, 6.4, 6.7)) * (0.75 + 0.25 * Math.sin(T * 9)), bursts: [[4.1, GOLDC, XL - 30]] });
  chip("wobble?", 540, SLOT_Y, 72, seg(T, 4.35, 4.5) * (1 - seg(T, 6.05, 6.18)), DARKV, CREAMBG, seg(T, 5.15, 5.4));
};
// 3 reveal (6.18-8.61): icons light on "Each eye"; split on "different" (7.47), burst, crossing beams
const SPLIT = 7.47;
const ghostX = T => lerp(XR, XL, eout((T - SPLIT) / 0.4));
SCENES.reveal = (t, T) => {
  const sp = seg(T, SPLIT, SPLIT + 0.15);
  stage(T, { ghost: 0.82 * sp, gx: ghostX(T), rim: [ORANGE, sp], glowL: pulse(T, 6.35, 0.7), glowR: pulse(T, 6.75, 0.7),
    beamL: seg(T, SPLIT + 0.1, SPLIT + 0.3), beamLx: ghostX(T), beamR: seg(T, SPLIT + 0.1, SPLIT + 0.3), bursts: [[SPLIT, CYAN, XL - 30], [SPLIT + 0.05, ORANGE, XR - 30]] });
};
// 4 why (8.61-11.49): on "one" (9.79) cyan fades, orange beam thickens; crown on the R eye on "boss" (10.67)
const CROWN = 10.67;
const crownK = T => clamp(spring(T, CROWN, 11, 0.45), 0, 1.25);
SCENES.why = (t, T) => {
  const f = seg(T, 9.79, 10.1);
  stage(T, { ghost: lerp(0.82, 0.3, f), gx: XL, rim: [ORANGE, 1 + 0.6 * pulse(T, CROWN, 0.8)], beamL: lerp(1, 0.3, f), beamR: 1, beamRw: lerp(12, 20, f),
    glowR: Math.max(f * 0.5, pulse(T, CROWN, 0.9)), crown: crownK(T) });
};
// 5 test (11.49-15.83): R shuts (12.9) -> thumb to the cyan spot ("jumps" 13.42); R opens (13.62); L shuts (14.1) -> stays; ring on "stays"
SCENES.test = (t, T) => {
  const rShut = lid(T, "R"), lShut = lid(T, "L");
  stage(T, { ghost: 0.3 * (1 - seg(T, 11.6, 12.2)), gx: XL, rim: [rShut > 0.5 ? CYAN : ORANGE, 1], beamR: (1 - rShut), beamRw: 18, beamL: rShut, beamLx: thumbX(T),
    crown: 1, glowL: pulse(T, 13.4, 0.6) * 0.7, ring: seg(T, 15.1, 15.25) * (1 - seg(T, 15.65, 15.8)), bursts: [[13.05, CYAN, XL - 30]] });
};
// 6 fact (15.83-19.34): "2 / 3" and three small eyes on "two in three" (16.45); R eye + crown glow on "right" (18.46)
function miniEye(x, y, col, k) { if (k <= 0.01) return; g.save(); g.translate(x, y); g.scale(k, k); g.beginPath(); g.moveTo(-46, 0); g.quadraticCurveTo(0, -50, 46, 0); g.quadraticCurveTo(0, 50, -46, 0); g.closePath(); g.fillStyle = css(FACE); g.fill(); g.strokeStyle = css(DARKV); g.lineWidth = 8; g.stroke(); dot(0, 0, 20, col); dot(0, 0, 9, [20, 10, 30]); g.restore(); }
SCENES.fact = (t, T) => {
  const rg = pulse(T, 18.4, 0.9);
  stage(T, { rim: [ORANGE, 1 + rg + 0.6 * pulse(T, 17.2, 0.7)], beamR: 1, beamRw: 18 + 8 * pulse(T, 16.4, 0.8), crown: 1 + 0.2 * rg, crownBob: rg, glowR: Math.max(rg, pulse(T, 17.2, 0.7)) });
  // panel bottom-right, below the clock (clock bottom on screen ~ y 1050 here), above the caption band (1352)
  const a = seg(T, 16.4, 16.55) * (1 - seg(T, 19.2, 19.4)), k = clamp(spring(T, 16.4, 12, 0.5), 0, 1.2);
  if (a > 0.01) {
    const sx = lerp(1180, 0, eout((T - 16.3) / 0.35));
    g.save(); g.translate(sx, 0); g.globalAlpha = a; rrect(640, 1084, 410, 262, 36, CREAMBG, 0.96, DARKV, 8); g.restore();
    g.save(); g.translate(sx + 845, 1146); g.scale(k, k); text("2 / 3", 0, 0, 104, DARKV, "center", 900, a); g.restore();
    [[730, ORANGE, 16.5, 17.0], [845, ORANGE, 16.65, 17.25], [960, CYAN, 16.8, -1]].forEach(([mx, col, t0, tc], i) => {
      const hop = i < 2 ? 22 * Math.abs(Math.sin(Math.max(0, T - 17.0) * 5)) * (T > 17.0 && T < 18.9 ? 1 : 0) * (i === 0 ? 1 : 0.8) : 0;
      miniEye(sx + mx, 1296 - hop, col, a * clamp(spring(T, t0, 14, 0.5), 0, 1.2));
      if (tc > 0) crown(sx + mx, 1250 - hop, 0.5 * clamp(spring(T, tc, 12, 0.45), 0, 1.25), a);
      if (i === 2) { const w = pulse(T, 17.7, 0.5); if (w > 0.05) { g.save(); g.globalAlpha = a; g.fillStyle = css(SKIN_Dc); g.beginPath(); g.ellipse(sx + mx, 1296, 48, 46 * w, 0, 0, TAU2); g.fill(); g.restore(); } }
    });
  }
};
// end (19.34-21.97): "Left?"; L eye pulses, cyan copy returns; R shuts (21.35) and the thumb jumps onto it; tail = frame 0
SCENES.end = (t, T, B, E, dur) => {
  const tail = T - TL.total;
  if (tail > -0.45) { stage(tail); title(seg(tail, -0.45, -0.3)); return; }
  const rShut = lid(T, "R");
  stage(T, { ghost: 0.6 * seg(T, 19.7, 20.0) * (1 - seg(T, 21.45, 21.6)), gx: XL, rim: [rShut > 0.5 ? CYAN : ORANGE, 1 - seg(T, 21.3, 21.5)], beamR: (1 - rShut) * (1 - seg(T, 19.4, 19.6)) ,
    beamL: seg(T, 19.6, 19.8) * (1 - seg(T, 21.5, 21.6)), beamLx: XL, glowL: seg(T, 19.45, 19.6) * (0.6 + 0.4 * Math.sin(T * 6)), crown: 1 - seg(T, 21.2, 21.4) });
  chip("Left?", EYE_L[0], SLOT_Y + 8, 100, seg(T, 19.45, 19.55) * (1 - seg(T, TL.total - 0.5, TL.total - 0.42)), DARKV, CREAMBG);
};
