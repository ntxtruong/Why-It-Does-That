// Episode 70 (v5 Short, 1080x1920, "Why Is It Designed Like That?", hook=why len=short look=boil, NO mascot):
// why manhole covers are round. The lid rests on a lip, so the hole is smaller than the lid. A square lid tipped on its
// edge fits through the hole along its diagonal; a circle is the same width every way, so a round lid never fits.
// Round lids can also be rolled (claims.md, factcheck.md).
//
// STORYBOARD (one stage: top view of one big cover over its shaft; every step is a change ON it). World = screen at k=1.
//  hook   0-2.7    round lid tilted on edge, spinning over the open shaft, rim scraping the lip; flops into its seat on "round".
//  guess  2.7-5.2  "looks?" struck on "Not"; on "square" lid, hole and frame morph into squares.
//  reveal 5.2-9.5  lid lifts, turns to the diagonal, tips onto its edge on "edge"; drops in on "slips" (crash 8.05).
//  why    9.5-12.8 hole morphs round, the lid rises out on edge; ends rest on the lip; turns 180 deg leaving ghosts.
//  never  12.8-16.4 "lip"; shoved twice on "never"/"fall", ends clang on the lip; flops flat on "hole".
//  roll   16.4-19.3 stands up and rolls along the street and back; "~100 kg" on "lifting".
//  end    19.3-22.2 "Triangle?": everything morphs to triangles, the lid teeters; back to round + frame-0 spin (loop).
window.NOPUSH = ["hook", "guess", "reveal", "why", "never", "roll", "end"];
window.NODIP = window.NOPUSH;

// palette (Designed pillar): warm asphalt, safety yellow paint, bronze cast iron (brightest), steel frame, dark shaft
const ASPH_T = [104, 96, 90], ASPH_B = [70, 64, 62], PAINT = [255, 206, 46], ORANGE = [255, 128, 40];
const BRONZE = [206, 130, 66], RIDGE = [246, 186, 104], RIM = [255, 214, 92], EDGE = [118, 66, 36], LINE = [38, 26, 22];
const STEEL = [150, 152, 160], STEEL_L = [196, 198, 206], SHAFT = [30, 24, 22], SHAFT2 = [58, 48, 44];
const GOLDC = [255, 206, 60], CREAMBG = [255, 244, 226], DARK = [28, 24, 22], DUST = [214, 200, 178], RED = [214, 30, 60];
const TOT = () => TL.total;
const CX = 540, CY = 830, RH = 424, RL = 484, RF = 510;   // centre, hole, lid, frame (inradius for square / triangle)

// ---- boil (look=boil): outlines re-jitter 12 times a second; labels stay put ----
const BF = T => Math.floor(T * 12);
let BFt = 0;
function wob(pts, seed, amp = 2.4) { const f = BF(BFt); return pts.map(([x, y], j) => [x + amp * (hash(seed * 31 + j, f) - 0.5) * 2, y + amp * (hash(seed * 17 + j + 400, f) - 0.5) * 2]); }
function path(pts) { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); }
function shapeFill(pts, fill, stroke, lw = 8, a = 1) { if (a <= 0.01) return; g.save(); g.globalAlpha = a; g.lineJoin = "round"; path(pts); if (fill) { g.fillStyle = css(fill); g.fill(); } if (stroke) { g.strokeStyle = css(stroke); g.lineWidth = lw; g.stroke(); } g.restore(); }

// ---- shape morph: circle / square / triangle by a radial function (inradius = size) ----
const mS = T => seg(T, 4.2, 4.75) * (1 - seg(T, 9.5, 10.0));
const mT = T => seg(T, 19.5, 19.85) * (1 - seg(T, 20.95, 21.2));
function radial(a, T, turn = 0) {
  const s = mS(T), tr = mT(T), c = 1 - s - tr, b = a - turn;
  const sq = 1 / Math.max(Math.abs(Math.cos(b)), Math.abs(Math.sin(b)));
  let d = ((b - Math.PI / 2) % (TAU2 / 3) + TAU2) % (TAU2 / 3); if (d > Math.PI / 3) d -= TAU2 / 3;
  const tri = 0.56 / Math.cos(d);   // triangle (flat side down), inradius 0.56 so it stays inside the frame zone
  return c + s * sq + tr * tri;
}
const N = 120;
function shapePts(cx, cy, size, T, turn = 0) { const p = []; for (let i = 0; i < N; i++) { const a = TAU2 * i / N, r = size * radial(a, T, turn); p.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); } return p; }

// ---- lid state as pure functions of global T ----
const SPIN = 1.3;
const tSlip = 7.4, tCrash = 8.05;
function lidState(T) {
  const Tt = TOT();
  let x = CX, y = CY, phi = 0, c = 1, lift = 0, fall = 0, turn = 0, th = Math.PI, push = 0;
  if (T < 2.6) {   // hook: tilted spin, then flop
    phi = SPIN * Math.min(T, 2.0); th = T < 2.0 ? SPIN * T : lerp(SPIN * 2.0, Math.PI, eout((T - 2.0) / 0.35)); phi = th;
    const fl = seg(T, 1.92, 2.22); c = lerp(0.32 + 0.05 * Math.sin(T * 5), 1, fl); lift = 0.8 * (1 - fl);
  } else if (T < 9.5) {   // guess + reveal
    lift = 0.7 * seg(T, 5.4, 5.85); turn = Math.PI / 4 * eio((T - 5.6) / 0.6); phi = Math.PI / 4;
    c = lerp(1, 0.09, eio((T - 6.0) / 0.55));
    x += 6 * Math.sin(T * 9) * win(T, 6.6, 7.45, 0.1);
    fall = clamp(Math.pow(clamp((T - tSlip) / (tCrash - tSlip)), 2));
  } else if (T < 16.45) {   // why + never
    const rise = 1 - eout((T - 9.6) / 0.75); fall = rise; c = 0.12; lift = 0.12 * (1 - rise); turn = Math.PI / 4;
    phi = Math.PI / 4 + Math.PI * eio((T - 11.3) / 1.1);
    [14.12, 14.55].forEach(t0 => { const u = T - t0; if (u > -0.12 && u < 0.6) push += u < 0 ? (u + 0.12) / 0.12 : Math.exp(-u * 8) * Math.cos(u * 26); });
    const fl = seg(T, 15.25, 15.85); c = lerp(0.12, 1, fl); lift *= 1 - fl;
    th = Math.PI;
  } else if (T < 19.6) {   // roll
    const up = seg(T, 16.6, 17.05), down = seg(T, 19.15, 19.5);
    c = lerp(1, 0.2, up * (1 - down)); phi = lerp(5 * Math.PI / 4, Math.PI, eio((T - 16.6) / 0.5)); lift = 0.1 * up * (1 - down);
    const d = 320 * eio((T - 17.1) / 1.0) * (1 - eio((T - 18.25) / 0.85)); x += d;
    th = Math.PI + d / RL;   // the pattern turns like a wheel
  } else {   // end: triangle teeter, then back into the frame-0 spin
    const tri = seg(T, 19.9, 20.15) * (1 - seg(T, 20.9, 21.15));
    phi = 0.22 * Math.sin((T - 20.0) * 6) * tri; c = lerp(1, 0.5, tri); lift = 0.6 * tri; th = Math.PI;
    const back = seg(T, 21.0, 21.45), loopA = SPIN * (T - Tt);
    phi = lerp(phi, loopA, back); th = lerp(Math.PI, loopA + TAU2 / 2 * 0, back) ; th = lerp(Math.PI, loopA, back);
    c = lerp(c, 0.32 + 0.05 * Math.sin((T - Tt) * 5), back); lift = lerp(lift, 0.8, back);
  }
  return { x, y, phi, c, lift, fall, turn, th, push };
}
const lidEnds = (L, k = 1) => [1, -1].map(sg => [L.x + sg * RL * k * Math.cos(L.phi), L.y + sg * RL * k * Math.sin(L.phi)]);

// ---- background and frame ----
function background(T) {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, css(ASPH_T)); gr.addColorStop(1, css(ASPH_B)); g.fillStyle = gr; g.fillRect(-900, -900, W + 1800, H + 1800);
  for (let i = 0; i < 520; i++) { const x = hash(i, 3) * 1700 - 310, y = hash(i, 5) * 1960 - 400; dot(x, y, 3 + 4 * hash(i, 7), hash(i, 9) > 0.5 ? [140, 132, 126] : [52, 48, 46], 0.7); }
  // road paint: a yellow dashed line and an orange utility arrow
  for (let i = -3; i < 9; i++) { const x0 = i * 200 + 30; shapeFill(wob([[x0, 248], [x0 + 130, 244], [x0 + 130, 276], [x0, 280]], 200 + i, 1.6), PAINT, null, 0, 0.85); }
  // cracks
  // the kerb and sidewalk below the captions (the street goes on; no empty ground under the cover)
  for (let i = -3; i < 9; i++) { const x0 = i * 200 + 30; shapeFill(wob([[x0, 1530], [x0 + 130, 1526], [x0 + 130, 1558], [x0, 1562]], 230 + i, 1.6), PAINT, null, 0, 0.85); }
  shapeFill(wob([[-500, 1606], [1580, 1600], [1580, 1660], [-500, 1666]], 240, 1.6), [178, 172, 164], LINE, 8);
  g.fillStyle = css([150, 144, 138]); g.fillRect(-500, 1666, 2080, 900);
  for (let i = -3; i < 8; i++) { line(i * 240 + 60, 1666, i * 240 + 60, 2500, [112, 106, 100], 0.9, 8); }
  line(-500, 1900, 1580, 1900, [112, 106, 100], 0.9, 8);
  // traffic cones (top view) on the sidewalk: works going on
  [[130, 1790], [950, 1800]].forEach(([x, y], i) => { shapeFill(wob([[x - 66, y - 66], [x + 66, y - 66], [x + 66, y + 66], [x - 66, y + 66]], 250 + i, 1.4), [40, 36, 34], LINE, 6); dot(x, y, 56, ORANGE); dot(x, y, 38, [250, 246, 240]); dot(x, y, 24, ORANGE); dot(x, y, 9, [60, 40, 30]); });
  poly(wob([[1060, 380], [990, 420], [1010, 480], [960, 520]], 212, 1.6), [44, 40, 40], 0.8, 8);
}
function frame(T) {
  shapeFill(wob(shapePts(CX, CY, RF + 26, T), 11, 2.2), STEEL, LINE, 10);            // steel frame
  shapeFill(wob(shapePts(CX, CY, RL + 6, T), 13, 2.2), STEEL_L, LINE, 6);            // the seat / lip
  // bolts on the frame
  for (let i = 0; i < 8; i++) { const a = TAU2 * (i + 0.5) / 8, r = (RF + 13) * radial(a, T); dot(CX + r * Math.cos(a), CY + r * Math.sin(a), 9, [96, 98, 106], 1); }
  // the shaft: dark, with depth rings and ladder rungs
  const hp = wob(shapePts(CX, CY, RH, T), 15, 2.2);
  g.save(); path(hp); g.clip();
  const gr = g.createRadialGradient(CX, CY, 20, CX, CY, RH * 1.4); gr.addColorStop(0, css(SHAFT)); gr.addColorStop(1, css(SHAFT2)); g.fillStyle = gr; g.fillRect(CX - 700, CY - 700, 1400, 1400);
  [0.8, 0.62, 0.45].forEach((k, i) => shapeFill(shapePts(CX, CY, RH * k, T), null, [86, 72, 64], 8 - i * 2, 0.6 - i * 0.15));
  for (let i = 0; i < 6; i++) { const y = CY - 330 + i * 126, w = 130 - i * 8; line(CX - 272 + i * 15, y, CX - 272 + i * 15 + w, y, [150, 120, 96], 0.9 - i * 0.1, 14 - i); }
  g.restore();
  shapeFill(hp, null, LINE, 10);
}

// ---- the lid ----
function lidLocal(T, L, sizeK = 1) {   // draws the lid outline + pattern in lid-local coords (already transformed)
  const out = wob(shapePts(0, 0, RL * sizeK, T, L.turn), 21, 2.2);
  shapeFill(out, BRONZE, null);
  g.save(); path(out); g.clip();
  g.save(); g.rotate(L.th);
  // raised pattern: rings, spokes and a grid of bumps
  g.strokeStyle = css(RIDGE); g.lineCap = "round";
  [0.3, 0.62, 0.9].forEach(k => { g.lineWidth = 16; g.beginPath(); g.arc(0, 0, RL * k * sizeK, 0, TAU2); g.stroke(); });
  for (let i = 0; i < 8; i++) { const a = TAU2 * i / 8; g.lineWidth = 18; g.beginPath(); g.moveTo(Math.cos(a) * RL * 0.3 * sizeK, Math.sin(a) * RL * 0.3 * sizeK); g.lineTo(Math.cos(a) * RL * 1.3 * sizeK, Math.sin(a) * RL * 1.3 * sizeK); g.stroke(); }
  for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) { const x = i * 72 * sizeK, y = j * 72 * sizeK, r = Math.hypot(x, y); if (r > RL * 0.36 * sizeK && Math.abs(r - RL * 0.62 * sizeK) > 30) { g.fillStyle = css(EDGE, 0.55); g.beginPath(); g.arc(x, y, 9 * sizeK, 0, TAU2); g.fill(); } }
  g.fillStyle = css(RIDGE); g.beginPath(); g.arc(0, 0, 54 * sizeK, 0, TAU2); g.fill();
  g.restore(); g.restore();
  shapeFill(out, null, RIM, 16); shapeFill(out, null, LINE, 6);
  return out;
}
function lidXform(L, s) { g.translate(L.x, L.y); g.rotate(L.phi); g.scale(s, s * L.c); g.rotate(-L.phi); }
function lid(T, base) {
  const L = lidState(T);
  const s = (1 + 0.05 * L.lift) * lerp(1, 0.42, L.fall) * (1 - 0.05 * clamp(L.push, -1, 1));
  const hp = shapePts(CX, CY, RH, T);
  if (L.fall > 0.001) { g.save(); path(hp); g.clip(); }
  // shadow on the ground / shaft
  if (L.lift > 0.01 && L.fall < 0.01) { g.save(); g.translate(26 * L.lift, 44 * L.lift); g.globalAlpha = 0.38 * L.lift; lidXform(L, s); shapeFill(shapePts(0, 0, RL, T, L.turn), DARK, null); g.restore(); }
  // edge (side wall) seen when tilted: a darker copy just below
  const thick = 34 * s * (1 - L.c) + (L.c > 0.98 ? 0 : 6);
  if (L.c < 0.995) { g.save(); g.translate(0, thick); lidXform(L, s); shapeFill(shapePts(0, 0, RL, T, L.turn), EDGE, LINE, 6); g.restore(); }
  g.save(); lidXform(L, s); lidLocal(T, L); g.restore();
  if (L.fall > 0.001) { g.save(); g.globalAlpha = 0.42 * L.fall; g.fillStyle = css(SHAFT); g.fillRect(CX - 600, CY - 600, 1200, 1200); g.restore(); g.restore(); }
  // gleam sweep across a flat lid (keeps still beats alive)
  [3.3, 5.0, 16.0, 19.0].forEach(t0 => { const u = (T - t0) / 0.7; if (u > 0 && u < 1 && L.c > 0.9) { g.save(); lidXform(L, s); path(shapePts(0, 0, RL, T, L.turn)); g.clip(); g.globalCompositeOperation = "lighter"; const x = lerp(-600, 600, u); const gr = g.createLinearGradient(x - 90, 0, x + 90, 0); gr.addColorStop(0, "rgba(255,240,200,0)"); gr.addColorStop(0.5, "rgba(255,240,200,0.45)"); gr.addColorStop(1, "rgba(255,240,200,0)"); g.fillStyle = gr; g.fillRect(-600, -600, 1200, 1200); g.restore(); } });
  return L;
}
function spark(x, y, k, a) {
  if (a <= 0.01) return; g.save(); g.globalCompositeOperation = "lighter"; soft(x, y, 90 * k, GOLDC, 0.75 * a); g.restore();
  for (let j = 0; j < 6; j++) { const an = j / 6 * TAU2 + 0.4; line(x + Math.cos(an) * 26 * k, y + Math.sin(an) * 26 * k, x + Math.cos(an) * 70 * k, y + Math.sin(an) * 70 * k, CREAMBG, a, 9); }
}
function dustRing(T, t0, r0, dur = 0.8) {
  const u = (T - t0) / dur; if (u <= 0 || u >= 1) return; const k = eout(u);
  for (let i = 0; i < 18; i++) { const a = TAU2 * i / 18 + hash(i, t0) * 0.3, r = r0 + 120 * k * (0.6 + 0.6 * hash(i, 2)); dot(CX + r * Math.cos(a), CY + r * Math.sin(a), 22 + 26 * k, DUST, 0.75 * (1 - u)); }
}
function contacts(T, L) {   // bar ends resting on the lip: gold sparks
  if (L.c > 0.2 || L.fall > 0.05) return;
  const a = T < 9.5 ? 0 : seg(T, 10.25, 10.4) * (1 - seg(T, 15.2, 15.4));
  if (a <= 0.01) return;
  const hit = [10.42, 11.4, 11.8, 12.2, 14.12, 14.55].reduce((s, t0) => Math.max(s, T > t0 ? Math.exp(-(T - t0) * 5) : 0), 0);
  lidEnds(L, 0.96).forEach(([x, y]) => spark(x, y, 0.7 + 0.6 * hit, a * (0.55 + 0.45 * hit)));
}

// ---- camera: push into the shaft at the crash, shake on impacts ----
function camK(T) { return 1 + 0.12 * seg(T, 7.2, 8.2) * (1 - seg(T, 9.3, 10.1)) + 0.05 * seg(T, 13.9, 14.2) * (1 - seg(T, 14.9, 15.4)) - 0.08 * seg(T, 16.6, 17.1) * (1 - seg(T, 18.9, 19.4)); }
function shake(T) { let s = 0; [[tCrash, 22], [2.22, 7], [14.12, 8], [14.55, 8], [15.85, 7], [19.5, 5]].forEach(([t0, a]) => { const u = T - t0; if (u > 0 && u < 0.5) s += a * Math.exp(-u * 9); }); return [s * Math.sin(T * 83), s * Math.cos(T * 71)]; }

// ---- screen-space text ----
function chip(s, x, y, size, a, fg, bgc, strike = 0) {
  if (a <= 0.01) return; g.save(); g.font = `900 ${size}px ${FONT}`; const w = g.measureText(s).width, px = size * 0.42, h = size * 1.42; g.restore();
  const x0 = x - w / 2, r = [[x0 - px, y - h / 2], [x0 + w + px, y - h / 2], [x0 + w + px, y + h / 2], [x0 - px, y + h / 2]];
  const dn = []; r.forEach((p, i) => { const q = r[(i + 1) % 4], n = 8; for (let k = 0; k < n; k++) dn.push([lerp(p[0], q[0], k / n), lerp(p[1], q[1], k / n)]); });
  shapeFill(wob(dn, 71 + s.length, 1.6), bgc, DARK, 8, a);
  text(s, x, y + size * 0.03, size, fg, "center", 900, a);
  if (strike > 0) line(x0 - 14, y, lerp(x0 - 14, x0 + w + 14, eout(strike)), y, RED, a, 14);
}

function stage(T) {
  BFt = T;
  const k = camK(T), [sx, sy] = shake(T);
  const pan = T > 16.45 && T < 19.6 ? 0.85 * (lidState(T).x - CX) : 0;   // roll: the camera follows the lid, the hole slides away
  g.setTransform(k, 0, 0, k, CX * (1 - k) + sx - pan * k, CY * (1 - k) + sy);
  background(T); frame(T);
  // reveal: the diagonal of the square hole
  const dg = win(T, 6.25, 9.3, 0.2) * mS(T);
  if (dg > 0.01) line(CX - RH, CY - RH, CX + RH, CY + RH, GOLDC, dg, 12, [34, 22]);
  // why: ghost fan of earlier bar positions (same width every way)
  const gf = seg(T, 11.3, 11.5) * (1 - seg(T, 14.9, 15.3));
  if (gf > 0.01) { const L = lidState(T); for (let a = Math.PI / 4; a < L.phi - 0.25; a += Math.PI / 4) { line(CX - RL * Math.cos(a), CY - RL * Math.sin(a), CX + RL * Math.cos(a), CY + RL * Math.sin(a), RIDGE, 0.5 * gf, 30); dot(CX + RL * Math.cos(a), CY + RL * Math.sin(a), 20, GOLDC, 0.9 * gf); dot(CX - RL * Math.cos(a), CY - RL * Math.sin(a), 20, GOLDC, 0.9 * gf); } }
  // roll: track dots behind the rolling lid
  const L = lid(T);
  if (T > 17.1 && T < 19.2) { const ta = win(T, 17.1, 19.2, 0.2); if (L.x - CX > 8) line(CX - RL, CY, L.x - RL, CY, DUST, 0.85 * ta, 18, [34, 22]); for (let i = 0; i < 5; i++) { const x = L.x - RL - 20 - i * 40, ph = hash(i, BF(T)); dot(x, CY + (ph - 0.5) * 50, 22 - 3 * i, DUST, ta * (1 - i / 5)); } }
  contacts(T, L);
  // hook: rim scraping the lip while spinning
  if (T < 2.0 || T > 21.35) { const a = T < 2.0 ? 1 - seg(T, 1.8, 2.0) : seg(T, 21.35, 21.55); lidEnds(L, 0.97).forEach(([x, y], i) => spark(x, y + 20, 0.55 + 0.25 * Math.abs(Math.sin(T * 11 + i)), a * 0.8)); }
  // crash in the shaft
  const cu = (T - tCrash) / 0.9;
  if (cu > 0 && cu < 1) { g.save(); g.globalCompositeOperation = "lighter"; soft(CX, CY, 420 * eout(cu) + 60, GOLDC, 0.9 * (1 - cu)); g.restore();
    for (let i = 0; i < 14; i++) { const a = TAU2 * i / 14, r = 60 + 330 * eout(cu); dot(CX + r * Math.cos(a), CY + r * Math.sin(a), 26 * (1 - cu) + 8, DUST, 1 - cu); } }
  dustRing(T, 2.22, RL - 30); dustRing(T, 15.85, RL - 30); dustRing(T, 19.5, RL - 30);
  // corner to corner arrow after the drop
  const cc = win(T, 8.2, 9.35, 0.15) * mS(T);
  if (cc > 0.01) { arrow(CX - RH + 40, CY - RH + 40, CX + RH - 40, CY + RH - 40, GOLDC, cc, 16, 46); arrow(CX + RH - 40, CY + RH - 40, CX - RH + 40, CY - RH + 40, GOLDC, cc, 16, 46); }
  g.setTransform(1, 0, 0, 1, 0, 0);
  return L;
}

const SCENES = {};
const TITLE = "Why are they round?";
SCENES.hook = (t, T) => { stage(T); chip(TITLE, 540, 170, 84, 1 - seg(T, 2.55, 2.7), DARK, CREAMBG); };
SCENES.guess = (t, T) => { stage(T); chip("looks?", 540, 175, 100, seg(T, 2.72, 2.82) * (1 - seg(T, 4.0, 4.15)), DARK, CREAMBG, seg(T, 2.95, 3.2)); };
SCENES.reveal = (t, T) => { stage(T); chip("diagonal", 620, 170, 76, seg(T, 6.3, 6.42) * (1 - seg(T, 7.3, 7.42)), DARK, CREAMBG); };
SCENES.why = (t, T) => { stage(T); };
SCENES.never = (t, T) => {
  stage(T);
  const a = seg(T, 13.1, 13.22) * (1 - seg(T, 14.0, 14.12));
  if (a > 0.01) { const an = -0.85, px = CX + (RL - 10) * Math.cos(an), py = CY + (RL - 10) * Math.sin(an);
    g.save(); g.globalCompositeOperation = "lighter"; shapeFill(shapePts(CX, CY, RL - 4, T), null, GOLDC, 26, a * (0.55 + 0.35 * Math.sin(T * 12))); g.restore();
    arrow(800, 236, px + 14, py - 20, GOLDC, a, 20, 54); chip("lip", 800, 170, 90, a, DARK, CREAMBG); }
};
SCENES.roll = (t, T) => { stage(T); chip("heavy", 540, 170, 96, seg(T, 17.7, 17.82) * (1 - seg(T, 18.95, 19.07)), DARK, CREAMBG); };
SCENES.end = (t, T) => {
  stage(T);
  chip("Triangle?", 540, 136, 120, seg(T, 19.42, 19.52) * (1 - seg(T, 21.5, 21.62)), DARK, CREAMBG);
  chip(TITLE, 540, 170, 84, seg(T, 21.62, 21.75), DARK, CREAMBG);
};
