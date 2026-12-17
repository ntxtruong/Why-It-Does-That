// Episode 71 (v5 Short, 1080x1920, Kitchen Science, hook=try len=short look=flat, NO mascot):
// ice dropped in a warm drink cracks: the skin warms and swells, the freezer-cold core does not, brittle ice snaps
// (thermal shock; factcheck.md). Tempered ice (a few minutes out) hardly cracks.
//
// STORYBOARD (one stage: a tall glass of iced tea with ONE big cube; every step is a change ON the cube). Times from the TTS:
//  hook   0-2.71   frame 0 = cube just hit the tea, crack started, title; crack races on "Crack!" (1.75)        -> cube bobbing
//  guess  2.71-4.73 "the drop?" struck on "Not" (2.95); heat arrows on "warmth" (3.75), push-in starts          -> dive into the cube
//  reveal 4.73-9.40 skin glows on "warms" (5.4), swells (6.0); core "-18 °C" (7.15); tremble (8.0); SNAP (8.45)    -> crack through
//  why    9.40-13.32 skin pulls (10.2), strain arrows (11.15), halves tear (11.6), pop ring (12.6), pull back      -> halves floating
//  temper 13.32-17.29 new cube above, timer ring + frost fades (14.3-15.5), drops (15.5), "whole" (16.2)          -> whole cube
//  end    17.29-20.43 "Glass?" (17.45), glass glints; cubes sink; fresh cube falls in at the last frame = frame 0  -> loop
window.NOPUSH = ["hook", "guess", "reveal", "why", "temper", "end"];
window.NODIP = window.NOPUSH;

// palette: Kitchen Science v2: teal tiled wall, wooden counter, amber tea, ice white-cyan (brightest), warm orange, cold blue
const WALL_T = [18, 92, 90], WALL_B = [8, 44, 48], TILE = [140, 230, 220], WOOD = [120, 72, 40], WOOD_D = [80, 46, 24];
const TEA = [214, 120, 26], TEA_D = [120, 52, 10], TEA_L = [255, 196, 110], GLASS = [220, 244, 255];
const ICE = [226, 246, 255], ICE_E = [150, 206, 240], ICE_D = [90, 150, 200], CORE = [40, 110, 230], WARM = [255, 128, 40], WARM_L = [255, 200, 120];
const CREAM = [255, 248, 236], DTEAL = [6, 40, 44], RED = [226, 40, 60], GREEN = [60, 200, 110];
const TOT = () => TL.total;
const T_CRACK = 1.75, T_GUESS = 2.4, T_NOT = 2.95, T_WARMTH = 3.7, T_WARMS = 5.35, T_SWELLS = 5.95, T_COLD = 7.1, T_DOESNT = 8.1, T_SNAP = 8.55;
const T_STRETCH = 10.3, T_STRAIN = 11.25, T_TEARS = 11.7, T_POP = 12.75, T_SIT = 13.7, T_TIMER = 14.4, T_TIMER_E = 15.5, T_DROP = 15.65, T_LAND = 16.05, T_WHOLE = 16.35, T_GLASS = 17.52;

// ---- stage geometry (world) ----
const GX0 = 150, GX1 = 930, GTOP = 300, GBOT = 1340, LEVEL = 560, CX = 540, CY = 650, SIDE = 440;
// ---- camera [time, scale, cx, cy]: world (cx, cy) sits at screen (540, 760); Catmull-Rom ----
const C0 = [1.35, 540, 700];
const CAM = [[-2, ...C0], [-1, ...C0], [0, ...C0], [2.6, ...C0], [3.7, 1.42, 540, 690], [4.6, 1.6, 540, 680], [5.3, 1.86, 540, 668],
  [8.2, 1.9, 540, 668], [9.4, 1.84, 540, 670], [11.4, 1.92, 540, 664], [12.6, 1.7, 540, 690], [13.5, 1.3, 540, 600], [17.2, 1.3, 540, 610],
  [18.0, ...C0], [19.8, ...C0], [20.43, ...C0], [30, ...C0], [31, ...C0]];
function camAt(T) {
  let i = 1; while (i < CAM.length - 2 && T >= CAM[i + 1][0]) i++;
  const p0 = CAM[i - 1], p1 = CAM[i], p2 = CAM[i + 1], p3 = CAM[i + 2], u = clamp((T - p1[0]) / (p2[0] - p1[0]));
  const cr = k => { const m1 = (p2[k] - p0[k]) / (p2[0] - p0[0]) * (p2[0] - p1[0]), m2 = (p3[k] - p1[k]) / (p3[0] - p1[0]) * (p2[0] - p1[0]);
    const u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * p1[k] + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * p2[k] + (u3 - u2) * m2; };
  return [cr(1), cr(2), cr(3)];
}
function shake(T) { let s = 0; [[T_CRACK, 8], [T_SNAP, 22], [T_POP, 12]].forEach(([t0, k]) => { if (T > t0 && T < t0 + 0.6) s += k * Math.exp(-(T - t0) * 7); }); return s; }
function camSet(T) { const [s, cx, cy] = camAt(T), sh = shake(T); g.setTransform(s, 0, 0, s, 540 - cx * s + sh * Math.sin(T * 93), 760 - cy * s + sh * Math.cos(T * 71)); }

// ---- the crack path (cube-local, top-left edge -> through the core -> bottom-right edge) ----
const CP = [[-300, -96], [-200, -80], [-150, -112], [-86, -54], [-40, -70], [6, -8], [44, -26], [86, 40], [132, 22], [176, 86], [214, 70], [300, 120]];
const CPL = (() => { const L = [0]; for (let i = 1; i < CP.length; i++) L.push(L[i - 1] + Math.hypot(CP[i][0] - CP[i - 1][0], CP[i][1] - CP[i - 1][1])); return L; })();
function crackPts(f, from = 0) {          // the part of the path from fraction `from` to `f`
  const tot = CPL[CPL.length - 1], a = from * tot, b = f * tot, o = [];
  const at = d => { let i = 1; while (i < CPL.length - 1 && CPL[i] < d) i++; const u = (d - CPL[i - 1]) / (CPL[i] - CPL[i - 1]); return [lerp(CP[i - 1][0], CP[i][0], u), lerp(CP[i - 1][1], CP[i][1], u)]; };
  o.push(at(a)); for (let i = 0; i < CP.length; i++) if (CPL[i] > a && CPL[i] < b) o.push(CP[i]); o.push(at(b)); return o;
}
// how far the crack has run (0..1 of the path; the cube edge is at ~0.1 and ~0.9)
function crackLen(T) {
  if (T >= TOT() - 0.05) return 0.4;                                       // the falling loop cube already shows the start (= frame 0)
  if (T < T_CRACK) return 0.4 + 0.04 * eout(T / T_CRACK);
  if (T < 7.9) return 0.44 + 0.18 * eout((T - T_CRACK) / 0.25);              // races across the face on "Crack!"
  if (T < T_SNAP) return 0.62 + 0.04 * seg(T, 7.9, T_SNAP);
  return 0.66 + 0.34 * eout((T - T_SNAP) / 0.18);                            // tears through the core on "Snap!"
}
const gapOf = T => T < T_TEARS ? 3 * seg(T, T_SNAP, T_SNAP + 0.2) : 3 + 70 * eout((T - T_TEARS) / 0.5) + 40 * seg(T, T_POP, T_POP + 0.6);

// ---- drawing ----
function room() {
  g.setTransform(1, 0, 0, 1, 0, 0);
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, css(WALL_T)); gr.addColorStop(1, css(WALL_B)); g.fillStyle = gr; g.fillRect(0, 0, W, H);
}
function roomWorld() {
  for (let y = -700; y < 1400; y += 150) for (let x = -900; x < 2100; x += 150) rrect(x + 6, y + 6, 138, 138, 18, TILE, 0.06);
  g.fillStyle = css(WOOD); g.fillRect(-1400, 1360, 3800, 1600);
  line(-1400, 1360, 2600, 1360, [160, 100, 60], 1, 12);
  for (let k = 0; k < 9; k++) line(-1400, 1420 + k * 64, 2600, 1420 + k * 64 + 18 * Math.sin(k * 1.7), WOOD_D, 0.5, 6);
}
const gx = (y, side) => side < 0 ? lerp(GX0, GX0 + 40, (y - GTOP) / (GBOT - GTOP)) : lerp(GX1, GX1 - 40, (y - GTOP) / (GBOT - GTOP));   // tapered tumbler
function teaLevelY(x, T) {                 // the surface with ripples from the splashes
  let y = LEVEL;
  [[0, 1], [T_LAND, 0.8], [TOT(), 1]].forEach(([t0, k]) => { const u = T - t0 + (t0 === 0 ? 0.12 : 0); if (u > 0 && u < 2) y += k * 14 * Math.exp(-u * 2) * Math.sin((Math.abs(x - (t0 === T_LAND ? 700 : CX)) / 40) - u * 14); });
  return y + 3 * Math.sin(x / 70 + T * 2);
}
function tea(T, glow) {
  g.save(); g.beginPath(); g.moveTo(gx(LEVEL, -1), LEVEL);
  for (let x = gx(LEVEL, -1); x <= gx(LEVEL, 1); x += 12) g.lineTo(x, teaLevelY(x, T));
  g.lineTo(gx(GBOT, 1), GBOT - 30); g.lineTo(gx(GBOT, -1), GBOT - 30); g.closePath();
  const gr = g.createLinearGradient(0, LEVEL, 0, GBOT); gr.addColorStop(0, css(mix(TEA, WARM, 0.5 * glow))); gr.addColorStop(1, css(TEA_D)); g.fillStyle = gr; g.fill();
  if (glow > 0.01) { g.globalCompositeOperation = "lighter"; g.globalAlpha = 0.35 * glow; g.fillStyle = css(WARM); g.fill(); }
  g.restore();
  for (let i = 0; i < 14; i++) { const ph = (T * 0.22 + hash(i, 5)) % 1, x = lerp(GX0 + 70, GX1 - 70, hash(i, 6)), y = lerp(GBOT - 60, LEVEL + 30, ph);   // rising bubbles
    dot(x + 8 * Math.sin(T * 3 + i), y, 7 + 5 * hash(i, 7), TEA_L, 0.5 * seg(ph, 0, 0.1) * (1 - seg(ph, 0.85, 1))); }
}
function glassBack() { poly([[gx(GTOP, -1), GTOP], [gx(GBOT, -1), GBOT], [gx(GBOT, 1), GBOT], [gx(GTOP, 1), GTOP]], null, 0.1, 0, true, [200, 240, 250]); }
function glassFront(T, pulse) {
  const L = [[gx(GTOP, -1), GTOP], [gx(GBOT, -1), GBOT]], R = [[gx(GTOP, 1), GTOP], [gx(GBOT, 1), GBOT]];
  rrect(gx(GBOT, -1) - 6, GBOT - 34, gx(GBOT, 1) - gx(GBOT, -1) + 12, 44, 18, GLASS, 0.55);                // thick base
  const col = mix(GLASS, [255, 220, 120], pulse);
  [L, R].forEach(p => { line(p[0][0], p[0][1], p[1][0], p[1][1], DTEAL, 0.6, 26 + 10 * pulse); line(p[0][0], p[0][1], p[1][0], p[1][1], col, 0.9, 14 + 6 * pulse); });
  line(gx(GTOP, -1), GTOP, gx(GTOP, 1), GTOP, col, 0.7, 10);
  line(GX0 + 70, GTOP + 60, GX0 + 100, GBOT - 120, [255, 255, 255], 0.22, 22);                              // shine
  const sw = T > T_GLASS && T < T_GLASS + 1.4 ? (T - T_GLASS) / 1.4 : -1;                                   // light sweeping down on "Glass?"
  if (sw >= 0) { const y = lerp(GTOP - 100, GBOT + 100, eio(sw)); g.save(); g.globalCompositeOperation = "lighter";
    const yc = clamp(y, GTOP, GBOT - 40); [-1, 1].forEach(s => soft(gx(yc, s), yc, 160, [255, 240, 200], 0.9 * Math.sin(Math.PI * sw))); g.restore(); }
}
// the cube body in local coordinates (origin = centre). o: frost, warm, swell, core, temper, coldLbl
function cubeBody(o, T) {
  const h = SIDE / 2, sw = 1 + 0.07 * (o.swell || 0), r = 70;
  const k = o.k || 1;
  if (o.core > 0.01) {                                                     // cut-away: the warm skin around a cold core
    const so = h * sw;
    rrect(-so, -so, 2 * so, 2 * so, r, mix(ICE, WARM, 0.5 * (o.warm || 0)), 1, mix(ICE_E, [255, 236, 210], o.warm || 0), 16);
    const ci = h - 104, tr = (o.trem || 0) * 5 * Math.sin(T * 70);
    rrect(-ci + tr, -ci, 2 * ci, 2 * ci, 46, mix(ICE, CORE, o.core), 1, mix(ICE_E, [20, 60, 170], o.core), 10);
    for (let i = 0; i < 16; i++) { const x = lerp(-ci + 30, ci - 30, hash(i, 11)), y = lerp(-ci + 30, ci - 30, hash(i, 12)), tw = 0.5 + 0.5 * Math.sin(T * 6 + i * 2.1);   // frost sparkles in the core
      dot(x + tr, y, 6 + 5 * tw, [220, 240, 255], 0.75 * o.core * tw); }
    if ((o.warm || 0) > 0.01) { g.save(); g.globalCompositeOperation = "lighter"; soft(-so + 40, 0, 120, WARM_L, 0.25 * o.warm); soft(so - 40, 0, 120, WARM_L, 0.25 * o.warm); soft(0, -so + 40, 120, WARM_L, 0.25 * o.warm); g.restore(); }
    return;
  }
  const gl = o.temper || 0;
  rrect(-h, -h, 2 * h, 2 * h, r, mix(ICE, [200, 236, 255], gl), 0.95, ICE_E, 14);
  rrect(-h + 60, -h + 60, 2 * h - 120, 2 * h - 120, 50, [200, 225, 245], 0.55 * (1 - gl));                       // cloudy middle
  poly([[-h + 30, -h + 50], [-h + 50, -h + 30], [h - 70, -h + 30]], [255, 255, 255], 0.8, 14);                   // top edge highlight
  line(-h + 54, -h + 90, -h + 54, h - 110, [255, 255, 255], 0.5 + 0.4 * gl, 16);                                  // left shine
  const fr = (o.frost ?? 1) * (1 - gl);
  for (let i = 0; i < 40; i++) dot(lerp(-h + 24, h - 24, hash(i, 21)), lerp(-h + 24, h - 24, hash(i, 22)), 5 + 6 * hash(i, 23), [255, 255, 255], 0.55 * fr);
  if (gl > 0.01) { g.save(); g.globalCompositeOperation = "lighter"; soft(-h + 110, -h + 110, 150, [255, 255, 255], 0.5 * gl); g.restore(); }
}
const BR = [[[-150, -112], [-170, -170], [-140, -205], [-160, -240]], [[-86, -54], [-110, 10], [-80, 60], [-120, 120]], [[-40, -70], [-10, -140], [30, -160], [50, -230]]];
function branches(T, a = 1) {
  const pre = T < T_CRACK || T >= TOT() - 0.05, f = pre ? 0.35 : 0.35 + 0.65 * eout((T - T_CRACK) / 0.3);
  BR.forEach((b, j) => { if (j === 2 && pre) return; const pts = b.slice(0, Math.max(2, Math.round(b.length * f + 0.5)));
    poly(pts, [40, 90, 140], a, 24); poly(pts, [255, 255, 255], a, 11); });
}
function crackLine(f, gap, a = 1) {
  if (f <= 0.005 || a <= 0.01) return; const p = crackPts(f);
  if (gap > 4) { poly(p, TEA_D, a, gap + 6); return; }
  poly(p, [40, 90, 140], a, 32); poly(p, [255, 255, 255], a, 16);
}
// a whole cube at world (x, y), rotation rot, scale s
function cube(x, y, s, rot, o, T) {
  g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
  const gap = o.gap || 0, hh = SIDE / 2 * (1 + 0.07 * (o.core > 0.01 ? (o.swell || 0) : 0)) + 8;
  const clipCube = () => { g.beginPath(); g.roundRect(-hh, -hh, 2 * hh, 2 * hh, 74); g.clip(); };
  if (gap > 4) {                                                           // split: two halves pulled apart along the crack
    const A = [...CP, [300, -300], [-300, -300]], B = [...CP, [300, 300], [-300, 300]];
    [[A, -1], [B, 1]].forEach(([P, sd]) => {
      g.save(); const dx = -0.35 * sd * gap * 0.5, dy = sd * gap * 0.5, rr = sd * 0.0016 * gap;
      g.translate(dx, dy); g.rotate(rr);
      clipCube(); g.beginPath(); P.forEach(([u, v], i) => i ? g.lineTo(u, v) : g.moveTo(u, v)); g.closePath(); g.clip();
      cubeBody(o, T); poly(CP, ICE_E, 1, 22); poly(CP, [255, 255, 255], 0.95, 10); g.restore();
    });
  } else { cubeBody(o, T); g.save(); clipCube(); if (o.core > 0.01 && T < T_SNAP) { const ci = SIDE / 2 - 104 + 4; g.beginPath(); g.rect(-400, -400, 800, 800); g.roundRect(-ci, -ci, 2 * ci, 2 * ci, 46); g.clip("evenodd"); } if (o.crack) branches(T); crackLine(o.crack || 0, gap); g.restore(); }
  g.restore();
}
function underTea(T, fn) {                 // tint whatever fn draws below the tea line (submerged part)
  g.save(); g.beginPath(); g.moveTo(gx(LEVEL, -1), LEVEL + 4); for (let x = gx(LEVEL, -1); x <= gx(LEVEL, 1); x += 16) g.lineTo(x, teaLevelY(x, T) + 4);
  g.lineTo(gx(GBOT, 1), GBOT - 30); g.lineTo(gx(GBOT, -1), GBOT - 30); g.closePath(); g.clip(); fn(); g.restore();
}
function splash(x, y, t0, T, k = 1) {
  const u = T - t0 + (t0 === 0 ? 0.12 : 0); if (u < 0 || u > 0.9) return;
  g.save(); g.strokeStyle = css(TEA_L); g.globalAlpha = 0.9 * (1 - u / 0.9); g.lineWidth = 10; g.beginPath(); g.ellipse(x, y, (120 + 300 * eout(u / 0.9)) * k, (18 + 40 * eout(u / 0.9)) * k, 0, 0, TAU2); g.stroke(); g.restore();
  for (let i = 0; i < 9; i++) { const an = -Math.PI * (0.1 + 0.8 * hash(i, 31)), v = (420 + 360 * hash(i, 32)) * k, px = x + Math.cos(an) * v * u, py = y + Math.sin(an) * v * u + 1400 * u * u;
    dot(px + (i % 2 ? 1 : -1) * 250 * k, py, (12 + 10 * hash(i, 33)) * k, [255, 230, 180], 1 - u / 0.9); }
}
function shards(x, y, t0, T, n, k = 1) {
  const u = T - t0; if (u < 0 || u > 0.8) return;
  for (let i = 0; i < n; i++) { const an = TAU2 * hash(i, 41 + n), v = (300 + 500 * hash(i, 42)) * k, px = x + Math.cos(an) * v * u, py = y + Math.sin(an) * v * u + 900 * u * u, s = (14 + 14 * hash(i, 43)) * k;
    poly([[px - s, py], [px, py - s * 1.3], [px + s * 0.8, py + s * 0.4]], ICE_D, 1 - u / 0.8, 4, true, [240, 252, 255]); }
}
function flash(x, y, t0, T, r) { const u = T - t0; if (u < 0 || u > 0.6) return; g.save(); g.globalCompositeOperation = "lighter"; soft(x, y, r, [255, 255, 255], 0.95 * Math.exp(-u * 6)); g.restore(); }
function heatArrows(T) {                   // "The warmth": thick wavy orange arrows from the tea into the cube
  const a = seg(T, T_WARMTH - 0.1, T_WARMTH + 0.25) * (1 - seg(T, 6.4, 6.8)); if (a <= 0.01) return;
  const h = SIDE / 2, prog = eout((T - T_WARMTH) / 0.6);
  [[-1, 0], [1, 0], [0, 1]].forEach(([dx, dy], j) => {
    const L = 170, x0 = CX + dx * (h + 40 + L), y0 = CY + dy * (h + 40 + L), x1 = CX + dx * (h + 34), y1 = CY + dy * (h + 34), pts = [];
    for (let i = 0; i <= 20; i++) { const u = i / 20 * prog, w = 10 * Math.sin(u * 10 - T * 12); pts.push([lerp(x0, x1, u) + dy * w, lerp(y0, y1, u) + dx * w]); }
    poly(pts, CREAM, a, 40); poly(pts, WARM, a, 26);
    if (prog > 0.9) { arrow(pts[18][0], pts[18][1], x1, y1, CREAM, a, 40, 64); arrow(pts[18][0], pts[18][1], x1, y1, WARM, a, 24, 52); }
  });
}
function swellArrows(T, s) {               // outward arrows in the skin on "swells" and again on "stretches"
  const a = Math.max(win(T, T_SWELLS - 0.05, 7.6, 0.2), win(T, T_STRETCH - 0.05, 11.3, 0.2)); if (a <= 0.01) return;
  const h = SIDE / 2, pl = 18 * Math.sin(T * 8);
  [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([dx, dy]) => { const r0 = h - 70, r1 = h + 60 + pl;
    arrow(CX + dx * r0, CY + dy * r0, CX + dx * r1, CY + dy * r1, DTEAL, a, 26, 52); arrow(CX + dx * r0, CY + dy * r0, CX + dx * r1, CY + dy * r1, CREAM, a, 16, 42); });
}
function strainArrows(T) {                 // red arrows pulling the two sides of the crack apart
  const a = win(T, T_STRAIN - 0.05, 12.85, 0.2); if (a <= 0.01) return; const pl = 22 * Math.sin(T * 10);
  [[-1], [1]].forEach(([sd]) => { const x0 = CX + sd * 30, y0 = CY - sd * 40, x1 = CX + sd * (150 + pl) * 0.35, y1 = CY - sd * (150 + pl);
    arrow(x0, y0, x1, y1, CREAM, a, 30, 60); arrow(x0, y0, x1, y1, RED, a, 18, 48); });
}
function popRing(T) { const u = T - T_POP; if (u < 0 || u > 0.7) return; g.save(); g.strokeStyle = css(CREAM); g.globalAlpha = 1 - u / 0.7; g.lineWidth = 14; g.beginPath(); g.arc(CX, CY, 60 + 420 * eout(u / 0.7), 0, TAU2); g.stroke(); g.restore(); }
function worldLabel(s, x, y, size, a, fg, bgc) { chip(s, x, y, size, a, fg, bgc); }
function timerRing(x, y, R, T) {          // a kitchen-timer ring sweeping round the tempered cube
  const a = win(T, T_TIMER - 0.2, T_DROP + 0.1, 0.15); if (a <= 0.01) return; const f = eio((T - T_TIMER) / (T_TIMER_E - T_TIMER));
  g.save(); g.globalAlpha = a; g.lineCap = "round";
  g.strokeStyle = css(DTEAL); g.lineWidth = 34; g.beginPath(); g.arc(x, y, R, 0, TAU2); g.stroke();
  g.strokeStyle = css([255, 214, 90]); g.lineWidth = 20; g.beginPath(); g.arc(x, y, R, -Math.PI / 2, -Math.PI / 2 + TAU2 * clamp(f)); g.stroke();
  for (let i = 0; i < 12; i++) { const an = TAU2 * i / 12 - Math.PI / 2; line(x + (R + 22) * Math.cos(an), y + (R + 22) * Math.sin(an), x + (R + 36) * Math.cos(an), y + (R + 36) * Math.sin(an), CREAM, 0.9, 8); }
  const an = -Math.PI / 2 + TAU2 * clamp(f); dot(x + R * Math.cos(an), y + R * Math.sin(an), 22, [255, 240, 180], 1);
  g.restore();
}
function check(x, y, s, a) { if (a <= 0.01) return; dot(x, y, 70 * s, GREEN, a); poly([[x - 32 * s, y + 2 * s], [x - 8 * s, y + 26 * s], [x + 34 * s, y - 24 * s]], [255, 255, 255], a, 16 * s); }

// ---- the main cube's pose over time ----
function mainCube(T) {
  let y = CY, x = CX, rot = 0.0, s = 1;
  const drop = T < 0.9 ? -60 * Math.exp(-T * 4) * Math.cos(T * 9) + 30 * Math.exp(-T * 3) * Math.sin(T * 12) : 0;   // frame 0: just hit, plunge + bob
  y += drop + 6 * Math.sin(T * 2.2); rot = 0.03 * Math.sin(T * 1.3);
  const crackT = T > T_CRACK && T < T_CRACK + 0.4 ? 10 * Math.exp(-(T - T_CRACK) * 9) * Math.sin(T * 80) : 0; x += crackT;
  const away = seg(T, 13.2, 14.1);                                                         // halves drift left and shrink for the tempered cube
  x = lerp(x, 330, away); y = lerp(y, 700, away); s = lerp(1, 0.62, away);
  const mlt = seg(T, 18.5, 19.3); y += 260 * mlt; s *= 1 - mlt;                               // end: the old cubes sink and melt away before the loop cube falls
  return { x, y, rot, s, a: s > 0.02 ? 1 : 0 };
}
function cubeState(T) {
  const core = seg(T, 4.9, 5.4) * (1 - seg(T, 12.85, 13.4)), warm = seg(T, T_WARMS - 0.1, T_WARMS + 0.3) * (1 - seg(T, 12.85, 13.4));
  const swell = Math.min(1.3, spring(T, T_SWELLS, 10, 0.45)) * (1 - seg(T, 12.85, 13.4)) + 0.4 * win(T, T_STRETCH, 11.2, 0.2);
  return { crack: crackLen(T), gap: gapOf(T), core, warm, swell, trem: win(T, T_DOESNT - 0.05, T_SNAP, 0.1) };
}
// the tempered cube (temper scene) and the loop cube (end)
function temperCube(T) {
  if (T < T_SIT - 0.05 || T > 19.3) return null;
  const ent = 1 - clamp(spring(T, T_SIT, 9, 0.6), 0, 1.2), x = 680, hy = 360;
  let y = hy - 700 * ent; const fall = clamp((T - T_DROP) / (T_LAND - T_DROP)); if (T > T_DROP) y = lerp(hy, 650, fall * fall);
  if (T > T_LAND) y = 650 + 30 * Math.exp(-(T - T_LAND) * 3) * Math.sin((T - T_LAND) * 10) + 6 * Math.sin(T * 2.2);
  const mlt = seg(T, 18.5, 19.3); y += 260 * mlt;
  return { x, y, s: 0.74 * (1 - mlt), temper: seg(T, T_TIMER + 0.2, T_TIMER_E), rot: -0.04 + 0.03 * Math.sin(T * 1.6) };
}
function loopCube(T) {                    // falls from above and meets the tea exactly at the end (= frame 0 pose)
  const t0 = TOT() - 0.8; if (T < t0) return null; const u = clamp((T - t0) / 0.8);
  return { x: CX, y: lerp(-500, CY - 60, u * u), s: 1 };
}

// screen-space chips (one top slot, out before in)
const SLOT = 150;
function chip(s, x, y, size, a, fg = DTEAL, bgc = CREAM, strike = 0) {
  if (a <= 0.01) return; g.save(); g.font = `900 ${size}px ${FONT}`; const w = g.measureText(s).width, px = size * 0.42, h = size * 1.42; g.restore();
  rrect(x - w / 2 - px, y - h / 2, w + 2 * px, h, h * 0.3, bgc, a * 0.96, DTEAL, 8);
  text(s, x, y + size * 0.03, size, fg, "center", 900, a);
  if (strike > 0) line(x - w / 2 - 16, y, lerp(x - w / 2 - 16, x + w / 2 + 16, eout(strike)), y, RED, a, 14);
}
function titleChip(a) {
  if (a <= 0.01) return; const y = SLOT; g.save(); g.font = `900 92px ${FONT}`; const w1 = g.measureText("Why did it ").width, w2 = g.measureText("crack?").width; g.restore();
  const lx = 540 - (w1 + w2) / 2; rrect(lx - 36, y - 68, w1 + w2 + 72, 136, 36, CREAM, 0.96 * a, DTEAL, 8);
  text("Why did it ", lx, y + 4, 92, DTEAL, "left", 900, a); text("crack?", lx + w1, y + 4, 92, [214, 60, 30], "left", 900, a);
}
function dropGhost(T) {                    // the wrong guess: a dashed drop arrow above the cube
  const a = win(T, T_GUESS + 0.05, 4.2, 0.15); if (a <= 0.01) return; const x = CX + 260;
  g.save(); g.setLineDash([30, 18]); line(x, 300, x, 470, DTEAL, a, 24); line(x, 300, x, 470, CREAM, a, 14); g.restore();
  arrow(x, 440, x, 500, CREAM, a, 14, 40);
  if (T > T_NOT) { const k = eout((T - T_NOT) / 0.2); line(x - 70, 330, x - 70 + 140 * k, 330 + 140 * k, RED, a, 18); line(x + 70, 330, x + 70 - 140 * k, 330 + 140 * k, RED, a, 18); }
}

// the whole picture at global time T
function stage(T) {
  room(); camSet(T); roomWorld();
  glassBack();
  const glow = seg(T, T_WARMTH - 0.1, T_WARMTH + 0.4) * (1 - seg(T, 5.0, 5.8));
  tea(T, glow);
  const m = mainCube(T), st = cubeState(T), tc = temperCube(T), lc = loopCube(T);
  const drawAll = () => {
    if (m.a > 0.01) { g.globalAlpha = 1; cube(m.x, m.y, m.s, m.rot, st, T); }
    if (tc && tc.s > 0.02) { cube(tc.x, tc.y, tc.s, tc.rot, { temper: tc.temper, frost: 1 }, T); }
    if (lc) cube(lc.x, lc.y, lc.s, 0, { crack: 0.4 }, T);
  };
  drawAll();
  underTea(T, () => { g.globalAlpha = 0.24 * (1 - 0.8 * st.core); g.fillStyle = css(TEA); g.fillRect(-1000, LEVEL - 40, 3000, 1400); g.globalAlpha = 1; });
  if (m.a > 0.01 && st.gap <= 4 && st.core < 0.01) { g.save(); g.translate(m.x, m.y); g.rotate(m.rot); g.scale(m.s, m.s); rrect(-SIDE / 2, -SIDE / 2, SIDE, SIDE, 70, null, 0.9, ICE_E, 12); g.restore(); }
  // over the cube: splashes, heat, arrows, labels in world space
  splash(CX, LEVEL, 0, T); splash(CX, LEVEL, TOT(), T); splash(680, LEVEL, T_LAND, T, 0.8);
  heatArrows(T); swellArrows(T); strainArrows(T); popRing(T);
  flash(CX - 40, CY - 60, T_CRACK, T, 260); shards(CX - 60, CY - 80, T_CRACK, T, 7, 0.8);
  flash(CX, CY, T_SNAP, T, 520); shards(CX, CY, T_SNAP, T, 14); shards(CX, CY, T_POP, T, 10, 0.8);
  const sk = st.core * (1 - seg(T, 9.4, 9.7));
  worldLabel("warm", CX, CY - SIDE / 2 - 56, 60, seg(T, T_WARMS, T_WARMS + 0.15) * (1 - seg(T, 7.0, 7.12)), [120, 40, 0], [255, 214, 160]);
  worldLabel("\u221218 \u00b0C", CX + 10, CY + 6, 72, seg(T, T_COLD, T_COLD + 0.15) * (1 - seg(T, 8.4, 8.55)), [255, 255, 255], [20, 60, 170]);
  if (tc) timerRing(tc.x, tc.y, SIDE * 0.74 * 0.5 + 40, T);
  if (tc) check(tc.x + 90, tc.y - 90, 0.9, seg(T, T_WHOLE, T_WHOLE + 0.15) * (1 - seg(T, 17.38, 17.5)) * (0.9 + 0.1 * Math.sin(T * 8)));
  glassFront(T, win(T, T_GLASS, 19.2, 0.2) * (0.6 + 0.4 * Math.sin(T * 7)));
  dropGhost(T);
  g.setTransform(1, 0, 0, 1, 0, 0);
}

const SCENES = {};
SCENES.hook = (t, T) => { stage(T); titleChip(1 - seg(T, 2.3, 2.38)); chip("the drop?", 540, SLOT, 92, seg(T, T_GUESS, T_GUESS + 0.08)); };
SCENES.guess = (t, T) => { stage(T); chip("the drop?", 540, SLOT, 92, 1 - seg(T, 3.6, 3.7), DTEAL, CREAM, seg(T, T_NOT, T_NOT + 0.25)); };
SCENES.reveal = (t, T) => { stage(T); };
SCENES.why = (t, T) => { stage(T); };
SCENES.temper = (t, T) => { stage(T); chip("whole", 540, SLOT, 100, seg(T, T_WHOLE, T_WHOLE + 0.1) * (1 - seg(T, 17.3, 17.4)), [255, 255, 255], [30, 150, 80]); };
SCENES.end = (t, T) => {
  stage(T); const tot = TOT();
  chip("Glass?", 540, SLOT, 110, seg(T, T_GLASS, T_GLASS + 0.12) * (1 - seg(T, tot - 0.62, tot - 0.54)), DTEAL, [255, 214, 90]);
  titleChip(seg(T, tot - 0.5, tot - 0.4));
};
