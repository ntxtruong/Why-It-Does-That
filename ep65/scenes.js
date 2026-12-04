// Episode 65 (v5 Short, 1080x1920, Everyday Physics, hook=try len=short look=flat, NO mascot):
// a pin through a strip of clear tape on a balloon usually does not pop it. A hole alone does not burst a balloon:
// the stretched rubber pulls the hole into a tear that runs; tape holds the edges so the tear can't run (factcheck.md).
//
// STORYBOARD (one stage: the same red balloon on a teal wall until the bang at 18.17; every step is a change ON it)
//  hook   0-4.13  pin already dimpling the taped side; pushes on "push" (1.3), through on "through" (2.25): no bang,
//                 the balloon flinches, air puffs hiss out round the pin. Title "Tape. Pin. Pop?".        -> puffs
//  guess  4.13-7.0 push into the pin; "blocked?" in, struck on "right through" (5.64); a cut-away lens shows the
//                 tape, the wall and the pin tip just inside.                                             -> camera swings left
//  reveal 7.0-8.95 a second pin from the upper left; touches bare rubber on "bare" (7.73), pierces on "rubber"
//                 (8.09): flash, shock ring, a tear shoots out both ways and time slows ("slow-mo").       -> frozen tear
//  why    8.95-16.86 inside the same balloon: skin grid, gold arrows pull the tear open ("tight" on "pulls"),
//                 the tear tips crawl round ("rip" on "tear", 11.47); camera to the taped hole on "Tape holds":
//                 arrows stop at the tape, the hole stays a dot ("held" on "edges", 14.9), a stub tear stops (15.7).
//  speed  16.86-18.9 back to the whole balloon; slow motion lets go on "faster" (17.27), the tear zips round,
//                 BANG on "blink" (18.17): shreds and a flash.
//  end    18.9-21.62 a fresh taped balloon springs back, the pin returns to the dimple, "Pop?"; the last 0.5 s run
//                 into frame 0 (title back, same pin pose, bob period divides the total).
window.NOPUSH = ["hook", "guess", "reveal", "why", "speed", "end"];
window.NODIP = window.NOPUSH;

// palette: Everyday Physics, teal wall (not navy, not ep62's green); the red balloon is the brightest thing
const WALL_T = [30, 98, 110], WALL_B = [9, 44, 54], RED = [236, 50, 70], RED_L = [255, 132, 140], RED_D = [140, 16, 36], GAP = [52, 6, 16];
const TAPE = [210, 238, 255], STEEL = [214, 224, 236], STEEL_D = [70, 82, 100], GOLDP = [255, 212, 94], CREAM = [252, 246, 232], DTEAL = [8, 46, 54], CYANT = [120, 230, 240];
const BX = 540, BY = 760, RXB = 395, RYB = 500;
const PUSH = 1.3, PIERCE = 2.25, TOUCH2 = 7.73, PIERCE2 = 8.09, RELEASE = 17.27, BANG = 18.17, REBORN = 18.95;
const A1 = -0.55, A2 = 3.75;   // pin 1 enters the right edge through the tape; pin 2 the bare upper left

// ---- balloon state ----
const TOT = () => TL.total;
const bob = T => [7 * Math.sin(TAU2 * T * 8 / TOT()), 9 * Math.sin(TAU2 * T * 8 / TOT() + 1.1)];   // 8 cycles: loops
function dentD(T) {           // how far pin 1 pushes the rubber in (px); negative = pin not touching yet
  if (T < PUSH) return 14 + 8 * T / PUSH;
  if (T < PIERCE) return 22 + 20 * seg(T, PUSH, PIERCE - 0.05);
  if (T < REBORN) return 0;
  if (T < 20.2) return lerp(-260, 6, eout((T - 19.5) / 0.7));
  return lerp(6, 14, (T - 20.2) / (TOT() - 20.2));
}
function flinch(T) { return T > PIERCE && T < 4.5 ? 10 * Math.exp(-(T - PIERCE) * 3.5) * Math.sin((T - PIERCE) * 26) : 0; }
function balScale(T) { if (T < REBORN) return 1; return clamp(0.15 + 0.85 * spring(T, REBORN, 11, 0.5), 0, 1.08); }
function B0(T) { const [bx, by] = bob(T); return { x: BX + bx, y: BY + by, s: balScale(T) * (1 + 0.006 * flinch(T)) }; }
function bp(b, a, r = 1, dent = 0) {
  const c = Math.cos(a), sn = Math.sin(a), d = dent > 0 ? dent * Math.exp(-Math.pow(Math.atan2(Math.sin(a - A1), Math.cos(a - A1)) / 0.12, 2)) : 0;
  const rr = r * b.s, x = RXB * c * (1 - 0.13 * Math.max(0, sn)), y = RYB * sn, L = Math.hypot(x, y);
  return [b.x + rr * x - (d * x / L), b.y + rr * y - (d * y / L)];
}
const dirIn = (b, a) => { const p = bp(b, a); const dx = b.x - p[0], dy = b.y - p[1], L = Math.hypot(dx, dy); return [dx / L, dy / L]; };
function balPath(b, dent = 0) { g.beginPath(); for (let i = 0; i <= 96; i++) { const p = bp(b, TAU2 * i / 96, 1, dent); i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); } g.closePath(); }

// ---- camera [time, scale, cx, cy]: world point (cx, cy) sits at screen (540, 900); Catmull-Rom (ep 61 lesson) ----
const CAM = [[-2, 1.05, 600, 820], [-1, 1.05, 600, 820], [0, 1.05, 600, 820], [1.2, 1.07, 620, 800], [2.6, 1.2, 700, 740], [4.1, 1.2, 700, 690], [5.0, 1.28, 700, 640], [6.55, 1.3, 700, 640],
  [7.25, 1.5, 360, 620], [7.9, 1.55, 330, 610], [8.5, 1.25, 420, 740], [9.5, 1.1, 500, 860], [11.4, 1.15, 440, 780], [13.45, 1.42, 340, 620], [14.25, 1.8, 840, 560], [16.4, 1.85, 845, 555],
  [17.0, 1.1, 520, 870], [18.6, 1.0, 540, 900], [19.6, 1.05, 600, 820], [21.0, 1.05, 600, 820], [30, 1.05, 600, 820], [31, 1.05, 600, 820]];
function camAt(T) {
  let i = 1; while (i < CAM.length - 2 && T >= CAM[i + 1][0]) i++;
  const p0 = CAM[i - 1], p1 = CAM[i], p2 = CAM[i + 1], p3 = CAM[i + 2], u = clamp((T - p1[0]) / (p2[0] - p1[0]));
  const cr = k => { const m1 = (p2[k] - p0[k]) / (p2[0] - p0[0]) * (p2[0] - p1[0]), m2 = (p3[k] - p1[k]) / (p3[0] - p1[0]) * (p2[0] - p1[0]);
    const u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * p1[k] + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * p2[k] + (u3 - u2) * m2; };
  return [cr(1), cr(2), cr(3)];
}
function camSet(T) {
  let [s, cx, cy] = camAt(T); const sh = T > BANG && T < BANG + 0.5 ? 14 * Math.exp(-(T - BANG) * 8) : 0;
  g.setTransform(s, 0, 0, s, 540 - cx * s + sh * Math.sin(T * 90), 900 - cy * s + sh * Math.cos(T * 77));
}

// ---- tear (crack) from pin 2: two branches in balloon coordinates (angle a, radius fraction r) ----
function crackC(T) {          // 0..1 how far the tear has run
  if (T < PIERCE2) return 0;
  if (T < PIERCE2 + 0.25) return 0.13 * eout((T - PIERCE2) / 0.25);
  if (T < 11.3) return 0.13 + 0.07 * (T - PIERCE2 - 0.25) / (11.3 - PIERCE2 - 0.25);
  if (T < 13.9) return 0.2 + 0.32 * ss((T - 11.3) / 2.6);
  if (T < RELEASE) return 0.52 + 0.04 * (T - 13.9) / (RELEASE - 13.9);
  if (T < BANG) return 0.56 + 0.44 * Math.pow((T - RELEASE) / (BANG - RELEASE), 2.2);
  return 1;
}
const BR = [s => [A2 + 1.75 * s, 1 - 0.5 * Math.sin(Math.PI * s * 0.92)], s => [A2 - 1.55 * s, 1 - 0.36 * Math.sin(Math.PI * s)]];
function crackPts(b, k, c) {
  const n = Math.max(2, Math.round(40 * c)), pts = [];
  for (let i = 0; i <= n; i++) { const s = c * i / n, [a, r] = BR[k](s), j = i === 0 ? 0 : (hash(i, k + 3) - 0.5) * 0.035; pts.push(bp(b, a + j, Math.min(0.995, r + j * 0.6))); }
  return pts;
}
function drawCrack(b, T) {
  const c = crackC(T); if (c <= 0 || T >= BANG) return;
  for (let k = 0; k < 2; k++) {
    const p = crackPts(b, k, c), n = p.length, L = [], R = [];
    for (let i = 0; i < n; i++) {
      const q0 = p[Math.max(0, i - 1)], q1 = p[Math.min(n - 1, i + 1)], dx = q1[0] - q0[0], dy = q1[1] - q0[1], l = Math.hypot(dx, dy) || 1;
      const w = Math.min(44, 8 + 300 * c * (1 - i / n)) * (i === n - 1 ? 0.2 : 1);
      L.push([p[i][0] - dy / l * w / 2, p[i][1] + dx / l * w / 2]); R.push([p[i][0] + dy / l * w / 2, p[i][1] - dx / l * w / 2]);
    }
    poly([...L, ...R.reverse()], null, 1, 0, true, GAP);
    poly(L, RED_L, 0.95, 10); poly(R.reverse(), [255, 236, 200], 0.9, 8);
    const tip = p[n - 1]; g.save(); g.globalCompositeOperation = "lighter"; soft(tip[0], tip[1], 70, GOLDP, 0.75); g.restore();
  }
}
function pullArrows(b, T, a) {   // gold arrows pulling the tear open, perpendicular to it
  if (a <= 0.01) return; const c = crackC(T), puls = 1 + 0.25 * Math.sin(T * 7);
  for (let k = 0; k < 2; k++) {
    const p = crackPts(b, k, c), n = p.length;
    [0.3, 0.72].forEach(f => {
      const i = Math.min(n - 2, Math.max(1, Math.round(f * (n - 1)))), q0 = p[i - 1], q1 = p[i + 1], dx = q1[0] - q0[0], dy = q1[1] - q0[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l;
      [1, -1].forEach(sg => { const x0 = p[i][0] + sg * nx * 26, y0 = p[i][1] + sg * ny * 26; arrow(x0, y0, x0 + sg * nx * 78 * puls, y0 + sg * ny * 78 * puls, GOLDP, a, 11, 28); });
    });
  }
}

// ---- drawing ----
function wall(T) {
  g.setTransform(1, 0, 0, 1, 0, 0);
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, css(WALL_T)); gr.addColorStop(1, css(WALL_B)); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  soft(540, 780, 900, [70, 170, 180], 0.35);
  for (let y = 60; y < H; y += 120) for (let x = 60 + ((y / 120) % 2) * 60; x < W; x += 120) dot(x, y, 5, [255, 255, 255], 0.06);
}
function pin(tip, dir, len, a = 1) {   // dir points from the head to the tip
  if (a <= 0.01) return; const hx = tip[0] - dir[0] * len, hy = tip[1] - dir[1] * len;
  line(hx, hy, tip[0], tip[1], STEEL_D, a, 30); line(hx, hy, tip[0] - dir[0] * 6, tip[1] - dir[1] * 6, STEEL, a, 20);
  line(hx + dir[1] * 3, hy - dir[0] * 3, tip[0] - dir[0] * 30, tip[1] - dir[1] * 30, [255, 255, 255], 0.6 * a, 5);
  dot(hx, hy, 54, [190, 130, 30], a); dot(hx, hy, 47, GOLDP, a); dot(hx - 12, hy - 13, 13, [255, 250, 220], 0.85 * a);
}
function tapeBand(b, a = 1, glow = 0) {
  if (a <= 0.01) return; const c = bp(b, A1, 0.7), an = -0.62, hl = 380 * b.s, hw = 68 * b.s, ca = Math.cos(an), sa = Math.sin(an);
  const P = (u, v) => [c[0] + u * ca - v * sa, c[1] + u * sa + v * ca];
  const pts = [P(hl, -hw), P(hl, hw)]; for (let i = 0; i <= 10; i++) pts.push(P(-hl + (i % 2 ? 10 : -6), hw - 2 * hw * i / 10));
  g.save(); balPath(b); g.clip();
  g.globalAlpha = 0.42 * a; g.fillStyle = css(TAPE); g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill();
  g.globalAlpha = 1;
  line(...P(-hl, -hw), ...P(hl, -hw), [255, 255, 255], 0.8 * a, 8); line(...P(-hl, hw), ...P(hl, hw), [255, 255, 255], 0.65 * a, 8);
  line(...P(-hl * 0.6, -hw * 0.45), ...P(hl * 0.7, -hw * 0.45), [255, 255, 255], 0.35 * a, 14);
  if (glow > 0.01) { g.globalCompositeOperation = "lighter"; g.globalAlpha = 0.5 * glow; g.fillStyle = css(CYANT); g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fill(); }
  g.restore();
}
function grid(b, a) {
  if (a <= 0.01) return; g.save(); balPath(b); g.clip(); g.globalAlpha = a; g.strokeStyle = "rgba(255,255,255,0.28)"; g.lineWidth = 8;
  [-0.75, -0.4, 0, 0.4, 0.75].forEach(f => { g.beginPath(); for (let i = 0; i <= 40; i++) { const an = -Math.PI / 2 + Math.PI * i / 40, p = bp(b, an, 1); const x = b.x + (p[0] - b.x) * f, y = p[1]; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); });
  [-0.6, -0.25, 0.1, 0.45].forEach(v => { const an = Math.asin(v), p1 = bp(b, an), p2 = bp(b, Math.PI - an); g.beginPath(); g.moveTo(p2[0], p2[1]); g.quadraticCurveTo(b.x, p1[1] + 50 * b.s, p1[0], p1[1]); g.stroke(); });
  g.restore();
}
function balloon(b, T, o = {}) {
  const dent = Math.max(0, o.dent || 0);
  // string and knot
  const kn = bp(b, Math.PI / 2); g.save(); g.strokeStyle = "rgba(240,240,240,0.8)"; g.lineWidth = 12; g.beginPath(); g.moveTo(kn[0], kn[1] + 30 * b.s);
  g.bezierCurveTo(kn[0] + 50 + 20 * Math.sin(TAU2 * T * 6 / TOT()), kn[1] + 250, kn[0] - 60, kn[1] + 420, kn[0] + 10, kn[1] + 760); g.stroke(); g.restore();
  poly([[kn[0] - 30 * b.s, kn[1] + 34 * b.s], [kn[0], kn[1] - 8], [kn[0] + 30 * b.s, kn[1] + 34 * b.s]], RED_D, 1, 8, true, RED);
  const gr = g.createRadialGradient(b.x - 150 * b.s, b.y - 210 * b.s, 30 * b.s, b.x, b.y, 560 * b.s);
  gr.addColorStop(0, css(RED_L)); gr.addColorStop(0.35, css(RED)); gr.addColorStop(1, css(RED_D));
  balPath(b, dent); g.fillStyle = gr; g.fill(); g.strokeStyle = css(RED_D); g.lineWidth = 8; g.stroke();
  g.save(); balPath(b, dent); g.clip();
  g.globalCompositeOperation = "lighter"; soft(b.x - 170 * b.s, b.y - 250 * b.s, 170 * b.s, [255, 220, 220], 0.45);
  g.globalCompositeOperation = "source-over"; g.globalAlpha = 0.55; g.fillStyle = "#fff"; g.beginPath(); g.ellipse(b.x - 200 * b.s, b.y - 260 * b.s, 34 * b.s, 70 * b.s, 0.5, 0, TAU2); g.fill();
  g.restore();
  if (dent > 0.5) { const p = bp(b, A1, 1, dent); soft(p[0] - 10, p[1], 60, [80, 0, 20], 0.5 * clamp(dent / 30)); }
}
function puffs(p, T, a, d) {   // air hissing out round pin 1 (outward, along the pin)
  if (a <= 0.01) return;
  for (let i = 0; i < 9; i++) { const ph = (T * 1.3 + i / 9) % 1, j = (hash(i, Math.floor(T * 1.3 + i / 9)) - 0.5) * 120;
    dot(p[0] - d[0] * (30 + 200 * ph) - d[1] * j * ph, p[1] - d[1] * (30 + 200 * ph) + d[0] * j * ph, 10 + 22 * ph, [235, 250, 255], 0.55 * a * (1 - ph)); }
}
function lens(b, T, a) {    // cut-away of the wall at pin 1 (x axis = outward along the pin): tape, rubber wall, the tip just inside
  if (a <= 0.01) return; const p = bp(b, A1), d = dirIn(b, A1), R = 150, cx0 = p[0] - d[0] * 10, cy0 = p[1] - d[1] * 10;
  g.save(); g.translate(cx0, cy0); g.rotate(Math.atan2(-d[1], -d[0])); const cx = 0, cy = 0;
  g.save(); g.globalAlpha = a; g.beginPath(); g.arc(cx, cy, R, 0, TAU2); g.clip();
  g.fillStyle = css(WALL_T); g.fillRect(cx - R, cy - R, 2 * R, 2 * R);
  g.fillStyle = css([120, 30, 46]); g.fillRect(cx - R, cy - R, R + 4, 2 * R);          // inside the balloon (air)
  g.fillStyle = css(RED); g.fillRect(cx - 4, cy - R, 26, 2 * R);                    // rubber wall
  g.fillStyle = css(TAPE); g.globalAlpha = 0.85 * a; g.fillRect(cx + 22, cy - 90, 18, 180); g.globalAlpha = a;   // tape on the outside
  line(cx - 70, cy, cx + R, cy, STEEL_D, a, 18); line(cx - 66, cy, cx + R, cy, STEEL, a, 11);   // pin through both, tip 70 px inside
  poly([[cx - 70, cy - 8], [cx - 88, cy], [cx - 70, cy + 8]], STEEL_D, a, 4, true, STEEL);
  g.restore();
  g.globalAlpha = a; g.strokeStyle = "#fff"; g.lineWidth = 10; g.beginPath(); g.arc(cx, cy, R, 0, TAU2); g.stroke(); g.restore();
}
function shreds(T) {
  const u = T - BANG; if (u < 0 || u > 0.9) return; const a = 1 - seg(u, 0.45, 0.9);
  for (let i = 0; i < 26; i++) {
    const an = TAU2 * i / 26 + hash(i, 1) * 0.3, v = 700 + 500 * hash(i, 2), dist = v * (1 - Math.exp(-u * 4)) / 4 * 4 * 0.55;
    const p0 = bp({ x: BX, y: BY, s: 1 }, an, 0.7 + 0.25 * hash(i, 3)), x = p0[0] + Math.cos(an) * dist, y = p0[1] + Math.sin(an) * dist + 300 * u * u, r = an + u * (6 + 8 * hash(i, 4)), s = 80 + 80 * hash(i, 5);
    const pts = [0, 1, 2, 3, 4].map(k => { const q = r + TAU2 * k / 5, rr = s * (0.5 + 0.6 * hash(i, 10 + k)); return [x + rr * Math.cos(q), y + rr * 0.6 * Math.sin(q)]; });
    poly(pts, RED_D, a, 8, true, i % 3 ? RED : RED_L);
  }
  g.save(); g.globalCompositeOperation = "lighter"; soft(BX, BY, 700, [255, 230, 200], 0.9 * Math.exp(-u * 6)); g.restore();
}

// screen-space label chips (one slot, out before in)
function chip(s, x, y, size, a, fg = DTEAL, bgc = CREAM, strike = 0) {
  if (a <= 0.01) return; g.save(); g.font = `900 ${size}px ${FONT}`; const w = g.measureText(s).width, px = size * 0.42, h = size * 1.42; g.restore();
  rrect(x - w / 2 - px, y - h / 2, w + 2 * px, h, h * 0.3, bgc, a * 0.95, DTEAL, 8);
  text(s, x, y + size * 0.03, size, fg, "center", 900, a);
  if (strike > 0) line(x - w / 2 - 16, y, lerp(x - w / 2 - 16, x + w / 2 + 16, eout(strike)), y, [214, 30, 60], a, 14);
}
function title(T, aPop, aFull) {   // "Tape. Pin. Pop?" (frame 0 and the loop tail); "Pop?" alone is the end question
  const y = 168; g.save(); g.font = `900 104px ${FONT}`; const w1 = g.measureText("Tape. Pin. ").width, w2 = g.measureText("Pop?").width; g.restore();
  if (aFull > 0.01) { const lx = 540 - (w1 + w2) / 2; rrect(lx - 40, y - 76, w1 + w2 + 80, 152, 40, CREAM, 0.95 * aFull, DTEAL, 8);
    text("Tape. Pin. ", lx, y + 4, 104, DTEAL, "left", 900, aFull); text("Pop?", lx + w1, y + 4, 104, [214, 30, 60], "left", 900, aFull); }
  const ap = aPop * (1 - aFull); if (ap > 0.01) { const lx = 540 - w2 / 2; rrect(lx - 40, y - 76, w2 + 80, 152, 40, CREAM, 0.95 * ap, DTEAL, 8); text("Pop?", lx, y + 4, 104, [214, 30, 60], "left", 900, ap); }
}

// the whole picture at global time T
function stage(T) {
  wall(T); camSet(T);
  const b = B0(T), D = dentD(T), d1 = dirIn(b, A1), p1 = bp(b, A1), alive = T < BANG || T >= REBORN;
  // pin 1: the inside part is hidden behind the balloon (drawn first)
  const depth = T < PIERCE ? D : T < REBORN ? lerp(42, 95, eout((T - PIERCE) / 0.45)) : D;
  const pin1A = T < BANG ? 1 : T < REBORN ? 0 : seg(T, 19.45, 19.6);
  const tip1 = [p1[0] + d1[0] * depth, p1[1] + d1[1] * depth];
  if (alive) pin(tip1, d1, 250, pin1A);
  // pin 2 (reveal onwards): arrives from the upper left, touches on "bare", goes in on "rubber"
  const d2 = dirIn(b, A2), p2 = bp(b, A2), dep2 = T < TOUCH2 ? lerp(-420, 0, eout((T - 7.0) / (TOUCH2 - 7.0))) : T < PIERCE2 ? 12 * seg(T, TOUCH2, PIERCE2) : 12 + 40 * eout((T - PIERCE2) / 0.3);
  const pin2A = T > 7.0 && T < BANG ? 1 : 0;
  if (pin2A) pin([p2[0] + d2[0] * dep2, p2[1] + d2[1] * dep2], d2, 260, 1);
  if (alive) {
    balloon(b, T, { dent: T < PIERCE || T >= REBORN ? Math.max(0, D) : 0 });
    grid(b, seg(T, 9.15, 9.6) * (1 - seg(T, 17.0, 17.3)));
    tapeBand(b, 1, (T > 14.2 && T < 16.9 ? win(T, 14.4, 16.8, 0.3) * (0.7 + 0.3 * Math.sin(T * 8)) : 0));
    drawCrack(b, T);
    pullArrows(b, T, win(T, 10.0, 14.0, 0.2) + win(T, 16.6, 17.6, 0.2));
    // the taped hole: rubber pulls (arrows) but stops at the tape; a stub tear tries and stops
    const tp = win(T, 14.3, 16.8, 0.2);
    if (tp > 0.01) {
      const tg = [-d1[1], d1[0]];
      [1, -1].forEach(sg => { const e = [p1[0] + d1[0] * 18 + tg[0] * sg * 96, p1[1] + d1[1] * 18 + tg[1] * sg * 96]; const L = 60 * (1 + 0.15 * Math.sin(T * 7));
        arrow(e[0], e[1], e[0] + tg[0] * sg * L, e[1] + tg[1] * sg * L, GOLDP, tp, 11, 26);
        line(e[0] - d1[0] * 40, e[1] - d1[1] * 40, e[0] + d1[0] * 70, e[1] + d1[1] * 70, [255, 255, 255], tp, 10); });
      const st = T > 15.7 ? Math.min(1, (T - 15.7) / 0.18) * 46 + 4 * Math.sin(T * 40) * seg(T, 15.7, 16.0) * (1 - seg(T, 16.1, 16.4)) : 0;
      if (st > 1) [1, -1].forEach(sg => line(p1[0] + d1[0] * 18, p1[1] + d1[1] * 18, p1[0] + d1[0] * 18 + tg[0] * sg * st, p1[1] + d1[1] * 18 + tg[1] * sg * st, GAP, tp, 12));
      dot(p1[0] + d1[0] * 18, p1[1] + d1[1] * 18, 11, GAP, tp);
    }
    puffs(p1, T, (T > PIERCE + 0.05 && T < BANG ? 1 : 0) * (1 - 0.6 * seg(T, 8.2, 8.6) + 0.6 * seg(T, 14.0, 14.4)) * (T < 17.3 ? 1 : 0), d1);
    lens(b, T, win(T, 5.6, 6.9, 0.25));
    // flash + shock ring on "rubber"
    if (T > PIERCE2 && T < 9.2) { const u = T - PIERCE2; g.save(); g.globalCompositeOperation = "lighter"; soft(p2[0], p2[1], 260, [255, 240, 220], 0.95 * Math.exp(-u * 4)); g.restore();
      g.save(); g.strokeStyle = "#fff"; g.globalAlpha = Math.exp(-u * 2.2); g.lineWidth = 10; g.beginPath(); g.arc(p2[0], p2[1], 40 + 380 * eout(u / 0.9), 0, TAU2); g.stroke(); g.restore(); }
  }
  shreds(T);
  g.setTransform(1, 0, 0, 1, 0, 0);
  // slow-motion tint while the tear crawls
  const sm = seg(T, PIERCE2 + 0.1, PIERCE2 + 0.4) * (1 - seg(T, RELEASE, RELEASE + 0.3));
  if (sm > 0.01) { const gr = g.createRadialGradient(540, 900, 500, 540, 900, 1250); gr.addColorStop(0, "rgba(20,60,90,0)"); gr.addColorStop(1, `rgba(20,60,90,${0.55 * sm})`); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
}

const SLOT = 168;
const SCENES = {};
SCENES.hook = (t, T) => { stage(T); title(T, 0, 1 - seg(T, 2.7, 2.95)); };
SCENES.guess = (t, T) => { stage(T); chip("blocked?", 540, SLOT, 92, seg(T, 4.3, 4.4) * (1 - seg(T, 6.8, 6.95)), DTEAL, CREAM, seg(T, 5.64, 5.9)); };
SCENES.reveal = (t, T) => { stage(T); chip("slow-mo", 540, SLOT, 92, seg(T, 8.3, 8.4) * (1 - seg(T, 9.85, 9.98)), [255, 255, 255], [30, 80, 110]); };
SCENES.why = (t, T) => {
  stage(T);
  chip("slow-mo", 540, SLOT, 92, 1 - seg(T, 9.85, 9.98), [255, 255, 255], [30, 80, 110]);
  chip("tight", 540, SLOT, 100, seg(T, 10.05, 10.15) * (1 - seg(T, 11.3, 11.42)));
  chip("rip", 540, SLOT, 110, seg(T, 11.47, 11.57) * (1 - seg(T, 13.85, 13.98)), [255, 255, 255], [180, 20, 50]);
  chip("held", 540, SLOT, 110, seg(T, 14.9, 15.0) * (1 - seg(T, 16.7, 16.85)), DTEAL, [200, 245, 250]);
};
SCENES.speed = (t, T) => { stage(T); chip("held", 540, SLOT, 110, 1 - seg(T, 16.7, 16.85), DTEAL, [200, 245, 250]); };
SCENES.end = (t, T) => {
  stage(T); const tot = TOT();
  title(T, seg(T, 19.05, 19.15), seg(T, tot - 0.5, tot - 0.35));
};
