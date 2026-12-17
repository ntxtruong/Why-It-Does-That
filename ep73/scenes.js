// Episode 73 (v5 Short, 1080x1920, "Why Is It Designed Like That?", hook=why len=long look=flat, NO mascot):
// why coins have ridged (reeded) edges. Old coins were silver; clippers shaved metal off the rim and spent the coin as if whole,
// selling the shavings. Ridges all the way round make a shaved rim obvious. Today's coins are base metal; the ridges stayed
// (harder to fake, tell coins apart by touch). Quarter 119 reeds, dime 118 (claims.md, factcheck.md).
//
// STORYBOARD (one stage: a baize counting mat, one big tilted coin whose edge band shows the ridges; see storyboard.md)
//  hook  0-3.6     coin turning, ridge stripes sliding; light wave on "ridges".
//  guess 3.6-6.0   "grip?" struck; blade arrives on "thieves".
//  clip  6.0-12.5  ridges sink (old silver coin, 1690); blade runs round the rim on "shaved", a ring peels off, drops; ghost of the lost size.
//  pile  12.5-16.4 camera pulls back; small coins ride under the blade, rings fly onto a pile; "cash".
//  fix   16.4-24.3 ridges pop out all the way round; blade cuts an arc, ridges vanish, push into the smooth gap.
//  today 24.3-29.4 gap regrows, 2025, "silver" struck, blade falls away, glow wave on "stayed".
//  touch 29.4-36.9 fake with red X; dime + penny, dimmed room, fingertip: bumpy vs smooth.
//  end   36.9-41.9 back to the big coin, ridges count to 119, "Dime?", title back (loop).
window.NOPUSH = ["hook", "guess", "clip", "pile", "fix", "today", "touch", "end"];
window.NODIP = window.NOPUSH;

// palette (Designed pillar, ep73 variant): walnut wood, baize green, silver (brightest), gold accents
const FELT_T = [34, 100, 76], FELT_B = [18, 62, 48], WOOD = [104, 64, 38], WOOD_D = [70, 42, 26], WOOD_L = [140, 92, 56];
const SILV_NEW = [204, 209, 218], SILV_OLD = [228, 222, 204], SILV_FAKE = [196, 186, 150], COPPER = [204, 118, 70];
const LINE = [26, 30, 34], GOLDC = [255, 206, 60], CREAM = [255, 246, 228], DARK = [22, 26, 24], RED = [226, 48, 60], SKIN = [238, 196, 164], SKIN_D = [196, 146, 116];
const TOT = () => TL.total;
const NR = 119, RB = 500, CB = 0.6, THB = 150;   // reeds on the quarter, base radius, tilt (vertical squash), edge thickness

// ---- coin rotation: exactly two turns over the video (loop) ----
const rot = T => 2 * TAU2 * T / TOT();
const frac1 = x => x - Math.floor(x);
const angD = (a, b) => { let d = (b - a) % TAU2; if (d < 0) d += TAU2; return d; };   // ccw distance from a to b in [0, 2pi)

// ---- the first shave (all the way round): blade screen angle 0 -> 2pi over 8.52-9.9 ----
const S1A = 8.52, S1B = 9.9;
const s1p = T => eio((T - S1A) / (S1B - S1A));
const TH1 = 0.3 * Math.PI;
const blade1 = T => TH1 + (TAU2 + rot(S1B) - rot(S1A) + 0.03) * s1p(T);
const lam1s = TH1 - rot(S1A);
const s1Swept = T => { if (T <= S1A) return 0; const u = Math.min(T, S1B); return Math.min(TAU2, blade1(u) - TH1 - (rot(u) - rot(S1A)) + 1e-6); };
// shave 1 lasts until the new milled coin at 17.17
const s1On = T => 1 - seg(T, 17.17, 17.6);
// ---- the second shave (an arc on the front): blade 0.2pi -> 0.75pi over 19.75-20.9 ----
const S2A = 19.75, S2B = 20.9, TH2A = 0.2 * Math.PI, TH2B = 0.75 * Math.PI;
const blade2 = T => lerp(TH2A, TH2B, eio((T - S2A) / (S2B - S2A)));
const lam2s = TH2A - rot(S2A);
const s2Swept = T => { if (T <= S2A) return 0; const u = Math.min(T, S2B); return blade2(u) - rot(u) - lam2s; };
const s2On = T => seg(T, S2A - 0.01, S2A) * (1 - seg(T, 24.42, 25.0));
const lam2End = () => blade2(S2B) - rot(S2B);

// ---- hook gap: a shaved smooth patch at the front of the rim in frame 0 (the odd thing); heals on "ridges", returns at the loop ----
const GH0 = Math.PI / 2 - 0.3, GHW = 0.6;   // local angles (rot(0) = 0, rot(TOT) = 4pi: same place at both ends)
const inGapH = lam => angD(GH0, lam) < GHW;
const gapHPos = lam => angD(GH0, lam) / GHW;
const gapHHeal = (lam, T) => seg(T, 1.95 + 0.45 * gapHPos(lam), 2.07 + 0.45 * gapHPos(lam));   // ridges pop back one by one
const gapHOpen = T => seg(T, 41.28, 41.62);
function gapHK(lam, T) { if (!inGapH(lam)) return 1; return Math.max(0, gapHHeal(lam, T) - gapHOpen(T)); }
const gapHGlow = T => (1 - seg(T, 2.0, 2.45)) + gapHOpen(T);
// reed amplitude per local angle (0 = smooth rim)
function reedA(lam, T) {
  if (T < 6.14) return gapHK(lam, T);
  if (T > 40) return gapHK(lam, T);
  const ph = angD(0, lam) / TAU2;   // wave order round the coin
  if (T < 17.17) return 1 - seg(T, 6.14 + 0.75 * ph, 6.14 + 0.75 * ph + 0.2);
  let a = seg(T, 17.17 + 1.4 * ph, 17.17 + 1.4 * ph + 0.15);
  if (T > S2A) { const d = angD(lam2s, lam); if (d < s2Swept(T)) a *= 1 - s2On(T); }
  return a;
}
// radius per local angle (shaved parts are smaller)
function radiusAt(lam, T) {
  let r = RB;
  if ((T < 2.6 || T > 41) && inGapH(lam)) r -= 12 * (1 - gapHK(lam, T));
  if (T > S1A) { const d = angD(lam1s, lam); if (d < s1Swept(T)) r -= 26 * s1On(T); }
  if (T > S2A) { const d = angD(lam2s, lam); if (d < s2Swept(T)) r -= 14 * s2On(T); }
  return r;
}
const oldK = T => seg(T, 6.14, 6.6) * (1 - seg(T, 24.42, 24.9));

// ---- main coin layout (world coords at camera 1) ----
function mainPose(T) {
  let x = 540, y = 760, s = 1;
  const u1 = eio((T - 29.5) / 0.45), u2 = eio((T - 31.6) / 0.5), u3 = eio((T - 36.95) / 0.6);
  x = lerp(x, 730, u1); y = lerp(y, 780, u1); s = lerp(s, 0.68, u1);
  x = lerp(x, 285, u2); y = lerp(y, 800, u2); s = lerp(s, 0.58, u2);
  x = lerp(x, 540, u3); y = lerp(y, 760, u3); s = lerp(s, 1, u3);
  // hop on "spent"
  const h = T - 10.5; if (h > 0 && h < 0.8) y -= 70 * Math.exp(-h * 4) * Math.abs(Math.sin(h * 9));
  return { x, y, s };
}

// ---- background ----
function background(T) {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, css(FELT_T)); gr.addColorStop(1, css(FELT_B)); g.fillStyle = gr; g.fillRect(-900, -900, W + 1800, H + 1800);
  for (let i = 0; i < 700; i++) { const x = hash(i, 3) * 1900 - 410, y = hash(i, 5) * 2300 - 200; dot(x, y, 2 + 3 * hash(i, 7), hash(i, 9) > 0.5 ? [52, 120, 94] : [14, 50, 38], 0.6); }
  // walnut rails: top and bottom (bottom below the captions)
  const rail = (y0, y1, seed) => { g.fillStyle = css(WOOD); g.fillRect(-900, y0, W + 1800, y1 - y0); for (let i = 0; i < 9; i++) { const yy = y0 + (y1 - y0) * (i + 0.5) / 9; line(-900, yy + 6 * Math.sin(i * 1.7 + seed), W + 900, yy - 6 * Math.sin(i * 1.3 + seed), i % 2 ? WOOD_D : WOOD_L, 0.55, 8); } line(-900, y0, W + 900, y0, LINE, 1, 10); line(-900, y1, W + 900, y1, LINE, 1, 10); };
  rail(-900, 96, 1); rail(1560, 2700, 2);
  // a few coins resting on the bottom rail (decor, below the captions)
  [[150, 1700, 1], [300, 1760, 0], [880, 1720, 2]].forEach(([x, y, k]) => { coin({ x, y, R: 120, c: 0.5, thick: 34, rot: 0.7 * k + rot(T) * 0.25, col: k === 1 ? COPPER : SILV_NEW, A: () => (k === 1 ? 0 : 1), r: () => RB, face: false, nr: 60 }); });
}

// ---- one coin, tilted: top face ellipse + edge band with ridge stripes ----
// o: { x, y, R, c, thick, rot, col, A(lam), r(lam), face, text, date, a, nr, glow(k) }
function coin(o) {
  const M = o.nr ? o.nr * 8 : 952, nr = o.nr || NR, sc = o.R / RB, tooth = 14 * sc, AL = o.a ?? 1;
  if (AL <= 0.01) return;
  const pt = (a, dy = 0) => { const lam = a - o.rot, ph = frac1(lam / TAU2 * nr), r = o.r(lam) * sc - (ph > 0.5 ? tooth * o.A(lam) : 0); return [o.x + r * Math.cos(a), o.y + r * o.c * Math.sin(a) + dy]; };
  g.save(); g.globalAlpha = AL;
  // shadow on the mat
  g.save(); g.globalAlpha = 0.35 * AL; g.fillStyle = css([6, 30, 22]); g.beginPath(); g.ellipse(o.x + 26 * sc, o.y + o.thick + 30 * sc, o.R * 1.02, o.R * o.c * 1.02, 0, 0, TAU2); g.fill(); g.restore();
  // edge band (front half)
  const front = [], back = [];
  for (let i = 0; i <= M / 2; i++) { const a = Math.PI * i / (M / 2); front.push(pt(a)); }
  for (let i = M / 2; i >= 0; i--) { const a = Math.PI * i / (M / 2); back.push(pt(a, o.thick)); }
  const dk = mix(o.col, [60, 64, 72], 0.45), lt = mix(o.col, [255, 255, 255], 0.35);
  const bgr = g.createLinearGradient(0, o.y, 0, o.y + o.R * o.c + o.thick); bgr.addColorStop(0, css(mix(o.col, [90, 96, 106], 0.2))); bgr.addColorStop(1, css(mix(o.col, [40, 44, 52], 0.5)));
  g.beginPath(); [...front, ...back].forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = bgr; g.fill();
  // ridge stripes on the band: dark grooves + light crests, sliding as the coin turns
  g.save(); g.clip();
  for (let k = 0; k < nr; k++) {
    [[0.75, dk, 11], [0.25, lt, 7]].forEach(([off, col, w]) => {
      const lam = TAU2 * (k + off) / nr, a = lam + o.rot, sn = Math.sin(a); if (sn < 0.04) return;
      const A = o.A(lam); if (A < 0.02) return;
      const r = o.r(lam) * sc, x = o.x + r * Math.cos(a), y = o.y + r * o.c * Math.sin(a);
      const lit = o.glow ? o.glow(k, lam) : 0;
      line(x, y + 3, x, y + o.thick - 3, lit > 0.01 && off === 0.25 ? mix(col, GOLDC, lit) : col, A, Math.max(2.5, w * sc * 1.4 * Math.pow(sn, 0.6)) * (lit > 0.01 && off === 0.25 ? 1 + 0.6 * lit : 1));
    });
  }
  // smooth-rim sheen (old coin): a soft horizontal highlight band
  g.restore();
  g.lineJoin = "round"; g.strokeStyle = css(LINE); g.lineWidth = 6; g.beginPath(); [...front, ...back].forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.stroke();
  // top face
  const top = []; for (let i = 0; i < M; i++) top.push(pt(TAU2 * i / M));
  const fg = g.createRadialGradient(o.x - o.R * 0.3, o.y - o.R * o.c * 0.5, o.R * 0.1, o.x, o.y, o.R * 1.15);
  fg.addColorStop(0, css(mix(o.col, [255, 255, 255], 0.45))); fg.addColorStop(1, css(mix(o.col, [70, 76, 86], 0.3)));
  g.beginPath(); top.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.closePath(); g.fillStyle = fg; g.fill();
  g.strokeStyle = css(LINE); g.lineWidth = 6; g.stroke();
  if (o.face !== false) faceDesign(o, sc);
  g.restore();
}
function arcText(s, rad, a0, size, col, dir = 1) {
  g.font = `900 ${size}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = css(col);
  const step = size * 0.78 / rad; const n = s.length; let a = a0 - dir * step * (n - 1) / 2;
  for (const ch of s) { g.save(); g.rotate(a); g.translate(0, -dir * rad); if (dir < 0) g.rotate(Math.PI); g.fillText(ch, 0, 0); g.restore(); a += dir * step; }
}
function faceDesign(o, sc) {
  const relief = mix(o.col, [255, 255, 255], 0.55), deep = mix(o.col, [50, 56, 66], 0.55);
  g.save(); g.translate(o.x, o.y); g.scale(sc, sc * o.c); g.rotate(o.rot);
  g.strokeStyle = css(deep); g.lineWidth = 10; g.beginPath(); g.arc(0, 0, 430, 0, TAU2); g.stroke();
  g.strokeStyle = css(relief); g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 446, 0, TAU2); g.stroke();
  // profile bust facing left, in relief
  g.lineJoin = "round"; g.lineCap = "round";
  g.beginPath(); g.moveTo(-60, 250); g.lineTo(-40, 120); g.quadraticCurveTo(-150, 90, -150, 20); g.lineTo(-190, -10); g.lineTo(-150, -40);
  g.quadraticCurveTo(-170, -200, -20, -220); g.quadraticCurveTo(140, -220, 150, -60); g.quadraticCurveTo(150, 60, 80, 110); g.lineTo(110, 250); g.closePath();
  g.fillStyle = css(relief); g.fill(); g.strokeStyle = css(deep); g.lineWidth = 9; g.stroke();
  g.beginPath(); g.arc(70, -130, 70, 0, TAU2); g.fillStyle = css(relief); g.fill(); g.stroke();   // hair bun
  g.beginPath(); g.moveTo(-100, -40); g.lineTo(-70, -38); g.stroke();   // eye
  g.beginPath(); g.moveTo(-10, -200); g.quadraticCurveTo(60, -40, 130, -10); g.stroke();   // hair line
  // legend and date
  g.globalAlpha *= 0.95;
  arcText(o.text || "LIBERTY", 340, 0, 80, deep, 1);
  if (o.date) { g.font = `900 80px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = css(deep); g.fillText(o.date, 0, 340); }
  g.restore();
}

// ---- the blade (craft knife), tip at (x, y), pointing along angle an ----
function blade(x, y, an, a = 1, sc = 1) {
  if (a <= 0.01) return; g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(an); g.scale(sc, sc);
  // handle
  g.fillStyle = css([60, 44, 34]); g.strokeStyle = css(LINE); g.lineWidth = 7; g.beginPath(); g.roundRect(190, -38, 300, 76, 30); g.fill(); g.stroke();
  g.fillStyle = css([180, 60, 46]); g.beginPath(); g.roundRect(170, -44, 40, 88, 10); g.fill(); g.stroke();
  // steel blade
  g.beginPath(); g.moveTo(0, 0); g.lineTo(180, -42); g.lineTo(180, 40); g.closePath();
  const bg = g.createLinearGradient(0, -42, 0, 40); bg.addColorStop(0, css([250, 252, 255])); bg.addColorStop(1, css([150, 160, 176])); g.fillStyle = bg; g.fill(); g.stroke();
  g.strokeStyle = css([255, 255, 255]); g.lineWidth = 6; g.beginPath(); g.moveTo(14, 2); g.lineTo(176, 36); g.stroke();
  g.restore();
}
function spark(x, y, k, a) {
  if (a <= 0.01) return; g.save(); g.globalCompositeOperation = "lighter"; soft(x, y, 90 * k, GOLDC, 0.75 * a); g.restore();
  for (let j = 0; j < 6; j++) { const an = j / 6 * TAU2 + 0.4; line(x + Math.cos(an) * 24 * k, y + Math.sin(an) * 24 * k, x + Math.cos(an) * 66 * k, y + Math.sin(an) * 66 * k, CREAM, a, 9); }
}

// ---- small mat coins for the pile scene and the pile ----
const PILE = [870, 1420];
const strikes = [13.0, 13.45, 13.9, 14.35];
function ring(x, y, R, c, a = 1, rotA = 0) { if (a <= 0.01) return; g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(rotA); g.lineWidth = 22; g.strokeStyle = css(LINE); g.beginPath(); g.ellipse(0, 0, R, R * c, 0, 0, TAU2); g.stroke(); g.lineWidth = 12; g.strokeStyle = css(mix(SILV_OLD, [255, 255, 255], 0.3)); g.stroke(); g.restore(); }
function pileRings(T) {
  const out = [];
  if (T > 10.0) out.push({ t0: 10.0, i: 0 });
  strikes.forEach((t0, i) => { if (T > t0 + 0.05) out.push({ t0: t0 + 0.05, i: i + 1 }); });
  return out;
}
function pile(T) {
  const a = 1 - seg(T, 16.5, 17.1); if (a <= 0.01 || T < 9.95) return;
  pileRings(T).forEach(({ t0, i }) => {
    const u = clamp((T - t0) / 0.45), tx = PILE[0] + (hash(i, 1) - 0.5) * 120, ty = PILE[1] - i * 16;
    let x, y, R, c;
    if (i === 0) { const P = mainPose(10.0); x = lerp(P.x, tx, eio(u)); y = lerp(P.y, ty, eio(u)) - 120 * Math.sin(Math.PI * u); R = lerp(RB - 10, 150, eio(u)); c = lerp(CB, 0.32, u); }
    else { x = lerp(440, tx, u); y = lerp(1290, ty, u) - 220 * Math.sin(Math.PI * u); R = lerp(150, 120, u); c = lerp(0.6, 0.32, u); }
    ring(x, y, R, c, a, (hash(i, 4) - 0.5) * 0.3 * u);
  });
  // glow on "pile" / "silver"
  const gl = win(T, 14.85, 16.2, 0.25);
  if (gl > 0.01) { g.save(); g.globalCompositeOperation = "lighter"; soft(PILE[0], PILE[1] - 30, 300, GOLDC, 0.55 * gl * (0.75 + 0.25 * Math.sin(T * 9))); g.restore(); }
  if (T > 15.25 && T < 16.2) spark(PILE[0] - 60, PILE[1] - 70, 0.9, 1 - seg(T, 15.7, 16.2));
}
function matCoins(T) {
  if (T < 12.6 || T > 16.4) return;
  strikes.forEach((ts, i) => {
    const x = 440 + (T - ts) * 760; if (x < -220 || x > 1300) return;
    const shaved = T > ts ? 1 : 0;
    coin({ x, y: 1330, R: 150 - 10 * shaved, c: CB, thick: 46, rot: rot(T) * 2 + i, col: SILV_OLD, A: () => 0, r: () => RB, face: true, text: "REX", date: "1690", nr: 40 });
  });
}

// ---- the main stage ----
function mainCoin(T, extra = {}) {
  const P = mainPose(T), ok = oldK(T);
  let col = mix(SILV_NEW, SILV_OLD, ok);
  if (T > 31.6 && T < 37.3) col = SILV_NEW;
  const dime = T > 31.85 && T < 37.25;
  const glow = (k, lam) => {
    let v = 0;
    const wave = (t0, dur) => { const u = (T - t0) / dur; if (u < -0.1 || u > 1.3) return 0; const p = angD(0, lam) / TAU2; return Math.exp(-Math.pow((u - p) * 9, 2)); };
    v = Math.max(v, wave(1.94, 1.2), wave(27.95, 1.1));
    if (T > 37.8 && T < 39.4) { const cnt = 119 * eout((T - 37.85) / 1.05); v = Math.max(v, k < cnt ? 0.9 : 0); }
    if (T >= 39.4 && T < 40.2) v = Math.max(v, 0.9 * (1 - seg(T, 39.6, 40.2)));
    return v;
  };
  coin({ x: P.x, y: P.y, R: RB * P.s, c: CB, thick: THB * P.s, rot: rot(T), col, A: lam => reedA(lam, T), r: lam => radiusAt(lam, T),
    text: dime ? "ONE DIME" : ok > 0.5 ? "• REX •" : "LIBERTY", date: dime ? "" : ok > 0.5 ? "1690" : "2025", glow, ...extra });
  return P;
}
const rimPt = (P, th, dy = 0) => [P.x + RB * P.s * Math.cos(th), P.y + RB * P.s * CB * Math.sin(th) + dy];

function bladeState(T) {
  // returns { x, y, an, a } in world coords, or null
  const P = mainPose(T);
  const tipAt = (th, out = 0) => { const [x, y] = rimPt(P, th, THB * 0.45 * Math.max(0, Math.sin(th))); return [x + out * Math.cos(th), y + out * Math.sin(th) * CB]; };
  if (T > 5.1 && T < 12.75) {
    const enter = eout((T - 5.17) / 0.45), leave = eio((T - 10.4) / 0.4);
    const th = T < S1A ? TH1 : blade1(Math.min(T, S1B));
    let [x, y] = tipAt(th, 4); x += 700 * (1 - enter) + 700 * leave; y -= 500 * leave;
    return { x, y, an: -0.8 + 0.1 * Math.sin(T * 3), a: 1 };   // handle up and to the right, over the coin
  }
  if (T >= 12.75 && T < 16.3) { const e = eout((T - 12.75) / 0.35), l = eio((T - 15.7) / 0.5); return { x: lerp(1300, 440, e) + 800 * l, y: lerp(1000, 1215, e) - 40 * Math.abs(Math.sin((T - 12.9) * 7)) * (1 - l), an: -Math.PI / 2 + 0.5, a: 1 }; }
  if (T > 19.2 && T < 22.0) {
    const enter = eout((T - 19.29) / 0.4), leave = eio((T - 21.35) / 0.4);
    const th = T < S2A ? TH2A : blade2(Math.min(T, S2B));
    let [x, y] = tipAt(th, 4); x += 700 * (1 - enter) + 700 * leave; y += 200 * leave;
    return { x, y, an: -0.8 + 0.1 * Math.sin(T * 3), a: 1 };
  }
  if (T > 26.2 && T < 28.3) {   // nobody bothers: blade comes in, hesitates, falls away
    const enter = eout((T - 26.3) / 0.35), fall = (T - 27.0) > 0 ? Math.pow(T - 27.0, 2) * 0.8 : 0;
    const [x0, y0] = tipAt(0.3 * Math.PI, 30);
    return { x: x0 + 600 * (1 - enter) + 200 * fall, y: y0 + 1500 * fall, an: -0.8 + 3 * fall, a: 1 - seg(T, 27.35, 27.7) };
  }
  return null;
}

// ---- camera ----
function camera(T) {
  let k = 1, ox = 0, oy = 0;
  const uh = (1 - eio((T - 1.15) / 0.8)) + eio((T - 41.22) / 0.6);   // macro on the hook gap
  if (uh > 0.001) {
    const P = mainPose(T), a = GH0 + GHW / 2 + rot(T), [px, py] = rimPt(P, a, THB * 0.5);
    const K = 1.6 + 0.12 * seg(T, 0, 1.15) * (T < 20 ? 1 : 0), u = Math.min(1, uh);
    k = lerp(1, K, u); ox = lerp(0, 540 - K * px, u); oy = lerp(0, 1000 - K * py, u);
    return [k, ox, oy];
  }
  const u1 = seg(T, 12.45, 13.0) * (1 - seg(T, 16.45, 17.0));   // pull back for the pile
  if (u1 > 0) { k = lerp(1, 0.8, u1); ox = 540 * (1 - k); oy = 420 * (1 - k); }
  const u2 = eio((T - 22.25) / 0.45) * (1 - eio((T - 24.0) / 0.6));   // push into the smooth gap
  if (u2 > 0) {
    const P = mainPose(T), lm = (lam2s + lam2End()) / 2, a = lm + rot(T), [px, py] = rimPt(P, a, THB * 0.5);
    const K = 1.2; k = lerp(1, K, u2); ox = lerp(0, 540 - K * P.x, u2); oy = lerp(0, 900 - K * py, u2);   // coin stays centred: even crop both sides
  }
  return [k, ox, oy];
}
function shake(T) { let s = 0; [[8.55, 14], [10.05, 10], [30.3, 12], [17.2, 5], [21.25, 6]].forEach(([t0, a]) => { const u = T - t0; if (u > 0 && u < 0.5) s += a * Math.exp(-u * 9); }); return [s * Math.sin(T * 83), s * Math.cos(T * 71)]; }

// ---- screen-space label: one at a time, top-left pill ----
function chip(s, x, y, size, a, strike = 0, fg = CREAM, bgc = [12, 44, 34]) {
  if (a <= 0.01) return; g.save(); g.font = `900 ${size}px ${FONT}`; const w = g.measureText(s).width, px = size * 0.42, h = size * 1.42; g.restore();
  rrect(x - px, y - h / 2, w + 2 * px, h, h * 0.28, bgc, a * 0.94, GOLDC, 6);
  text(s, x, y + size * 0.03, size, fg, "left", 900, a);
  if (strike > 0) { const x1 = lerp(x - 12, x + w + 12, eout(strike)); line(x - 12, y, x1, y, DARK, a, 24); line(x - 12, y, x1, y, RED, a, 14); }
}
const LX = 70, LY = 200;

function stage(T) {
  const [k, ox, oy] = camera(T), [sx, sy] = shake(T);
  g.setTransform(k, 0, 0, k, ox + sx, oy + sy);
  background(T);
  // ghost of the coin's old size (gold dashed) after the first shave
  const P = mainCoin(T);
  const gh = seg(T, 10.85, 11.1) * (1 - seg(T, 17.17, 17.5));
  if (gh > 0.01) { g.save(); g.globalAlpha = gh; g.setLineDash([30, 22]); g.strokeStyle = css(GOLDC); g.lineWidth = 10; g.beginPath(); g.ellipse(P.x, P.y, RB * P.s + 14, (RB * P.s + 14) * CB, 0, 0, TAU2); g.stroke(); g.restore(); }
  if (T > 12.5 && T < 16.6) matCoins(T);
  pile(T);
  // the peeling ring during shave 1
  if (T > S1A && T < 10.05) {
    const sw = s1Swept(T), R0 = RB * P.s; g.save(); g.lineCap = "round";
    const pts = []; for (let i = 0; i <= 120; i++) { const lam = lam1s + sw * (1 - i / 120), a = lam + rot(T), rr = R0 + 6 + 26 * (i / 120); pts.push([P.x + rr * Math.cos(a), P.y + rr * CB * Math.sin(a) + 30 * (i / 120)]); }
    if (sw > 0.05) { poly(pts, LINE, 1, 24); poly(pts, mix(SILV_OLD, [255, 255, 255], 0.35), 1, 13); }
    g.restore();
  }
  // hook gap: red glow on the smooth patch, sparks as the ridges pop back
  const hg = gapHGlow(T);
  if (hg > 0.01 && (T < 2.6 || T > 41)) {
    g.save(); g.globalAlpha = Math.min(1, hg) * (0.8 + 0.2 * Math.sin(T * 9)); g.strokeStyle = css(RED); g.lineWidth = 16; g.lineCap = "round"; g.beginPath();
    for (let i = 0; i <= 40; i++) { const lam = GH0 + GHW * i / 40, a = lam + rot(T), r = RB * P.s - 12; const x = P.x + r * Math.cos(a), y = P.y + r * CB * Math.sin(a) + THB * P.s + 16; i ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.stroke(); g.restore();
  }
  if (T > 1.95 && T < 2.7) { const u = (T - 1.95) / 0.5, a = GH0 + GHW * Math.min(1, u) + rot(T), [x, y] = rimPt(P, a, THB * P.s * 0.5); spark(x, y, 0.7, 1 - seg(T, 2.35, 2.7)); }
  // shave 2: red glow on the smooth strip
  const rg = seg(T, 20.87, 21.1) * (1 - seg(T, 23.9, 24.4));
  if (rg > 0.01) {
    g.save(); g.globalAlpha = rg * (0.75 + 0.25 * Math.sin(T * 10)); g.strokeStyle = css(RED); g.lineWidth = 14; g.lineCap = "round"; g.beginPath();
    for (let i = 0; i <= 40; i++) { const lam = lam2s + (lam2End() - lam2s) * i / 40, a = lam + rot(T), r = RB * P.s - 14; const x = P.x + r * Math.cos(a), y = P.y + r * CB * Math.sin(a) + THB * P.s + 14; i ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.stroke(); g.restore();
  }
  // blade + sparks
  const B = bladeState(T);
  if (B) {
    blade(B.x, B.y, B.an, B.a);
    const cutting = (T > S1A && T < S1B) || (T > S2A && T < S2B);
    if (cutting) spark(B.x, B.y, 0.8 + 0.3 * Math.abs(Math.sin(T * 13)), 0.95);
    if (T > 12.9 && T < 14.6) strikes.forEach(t0 => { const u = T - t0; if (u > -0.05 && u < 0.3) spark(440, 1260, 0.8, 1 - u / 0.3); });
  }
  // silver shine on "silver" (light is added)
  const sh = win(T, 7.25, 8.2, 0.2);
  if (sh > 0.01) { g.save(); g.globalCompositeOperation = "lighter"; soft(P.x - 120, P.y - 60, 520, [255, 250, 230], 0.45 * sh); g.restore(); [[-260, -120], [180, -150], [60, 140]].forEach(([dx, dy], i) => spark(P.x + dx, P.y + dy, 0.6 + 0.2 * i, sh)); }
  // glint running along the edge band (always: periodic so the loop matches)
  const gp = frac1(T * 12 / TOT()), ga = Math.PI * (0.1 + 0.8 * gp);
  if (T < 29.4 || T > 37.3) { const [gx, gy] = rimPt(P, ga, THB * P.s * 0.5); g.save(); g.globalCompositeOperation = "lighter"; soft(gx, gy, 110 * P.s, [255, 252, 240], 0.5 * Math.sin(Math.PI * gp)); g.restore(); }
  g.setTransform(1, 0, 0, 1, 0, 0);
  return P;
}

// ---- touch scene extras (screen space; camera is 1 there) ----
function fakeCoin(T) {
  const e = eout((T - 29.6) / 0.4), l = eio((T - 31.3) / 0.45); if (T < 29.55 || T > 31.8) return;
  const x = lerp(-420, 300, e) - 800 * l, y = 780, s = 0.62;
  coin({ x, y, R: RB * s, c: CB, thick: THB * s, rot: -rot(T) * 0.5, col: SILV_FAKE, A: () => 0, r: () => RB, text: "LIBERTV", date: "2O25" });
  const xk = spring(T, 30.29, 14, 0.45); if (xk > 0.01) { const r = 210 * Math.min(1.2, xk); line(x - r, y - r * 0.7, x + r, y + r * 0.7, RED, 1 - l, 30); line(x + r, y - r * 0.7, x - r, y + r * 0.7, RED, 1 - l, 30); }
}
function penny(T) {
  if (T < 31.8 || T > 37.4) return null;
  const e = eout((T - 31.8) / 0.5), l = eio((T - 36.95) / 0.4), s = 0.62;
  const P = { x: lerp(1500, 800, e) + 800 * l, y: 800, s };
  coin({ x: P.x, y: P.y, R: RB * s, c: CB, thick: THB * s, rot: rot(T) + 1, col: COPPER, A: () => 0, r: () => RB, text: "ONE CENT", date: "" });
  return P;
}
function finger(x, y, a = 1) {
  if (a <= 0.01) return; g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(-0.18);
  g.fillStyle = css(SKIN); g.strokeStyle = css(LINE); g.lineWidth = 8;
  g.beginPath(); g.moveTo(-62, -900); g.lineTo(-62, -40); g.quadraticCurveTo(-62, 30, 0, 30); g.quadraticCurveTo(62, 30, 62, -40); g.lineTo(62, -900); g.closePath(); g.fill(); g.stroke();
  g.fillStyle = css([248, 222, 204]); g.beginPath(); g.roundRect(-40, -110, 80, 100, 30); g.fill(); g.strokeStyle = css(SKIN_D); g.lineWidth = 6; g.stroke();   // nail
  g.strokeStyle = css(SKIN_D); g.lineWidth = 6; [-240, -270].forEach(yy => { g.beginPath(); g.moveTo(-40, yy); g.quadraticCurveTo(0, yy + 14, 40, yy); g.stroke(); });
  g.restore();
}
function touchLayer(T, D, Pn) {
  if (T < 31.5 || T > 37.4) return;
  // the room dims: spotlight on the fingertip ("people who can't see")
  const front = (P) => [P.x, P.y + RB * P.s * CB + THB * P.s * 0.5];
  const [dx, dy] = front(D), [px, py] = Pn ? front(Pn) : [790, 1000];
  let fx, fy, fa = 1, bump = 0;
  const e = eout((T - 32.35) / 0.45);
  if (T < 35.35) { fx = dx + 110 * Math.sin((T - 32.8) * 2.6) * seg(T, 32.8, 33.0); fy = lerp(-150, dy, e); bump = seg(T, 32.8, 32.9) * (1 - seg(T, 35.25, 35.35)); }
  else if (T < 35.75) { const u = eio((T - 35.35) / 0.4); fx = lerp(dx + 110 * Math.sin((35.35 - 32.8) * 2.6), px, u); fy = lerp(dy, py, u) - 140 * Math.sin(Math.PI * u); }
  else { fx = px + 110 * Math.sin((T - 35.75) * 2.6); fy = py - 260 * eio((T - 36.85) / 0.4); }
  fa = seg(T, 32.3, 32.4);
  if (bump > 0.01) fx += 4 * Math.sin(T * 90);
  const dim = seg(T, 32.15, 32.55) * (1 - seg(T, 33.9, 34.4));
  if (dim > 0.01) { g.save(); g.globalAlpha = 0.42 * dim; g.fillStyle = css([4, 14, 10]); g.beginPath(); g.rect(0, 0, W, H); g.arc(fx, fy - 40, 420, 0, TAU2, true); g.fill(); g.restore(); }
  finger(fx, fy, fa);
  if (bump > 0.01) for (let i = 0; i < 3; i++) { const ph = frac1(T * 6 + i / 3), r = 80 + 70 * ph; [-1, 1].forEach(sd => { const x = fx + sd * r, y = fy - 10; poly([[x, y - 40], [x + sd * 14, y - 20], [x, y], [x + sd * 14, y + 20]], GOLDC, bump * (1 - ph), 9); }); }
}

const SCENES = {};
const TITLE = "Why the ridges?";
function common(T) {
  const P = stage(T);
  fakeCoin(T);
  const Pn = penny(T);
  touchLayer(T, P, Pn);
  return P;
}
SCENES.hook = (t, T) => { common(T); chip(TITLE, LX, LY, 86, 1 - seg(T, 3.4, 3.55)); };
SCENES.guess = (t, T) => { common(T); chip("grip?", LX, LY, 120, seg(T, 3.62, 3.72) * (1 - seg(T, 5.0, 5.12)), seg(T, 3.8, 4.05)); };
SCENES.clip = (t, T) => { common(T); chip("lost", LX, LY, 100, seg(T, 11.15, 11.27) * (1 - seg(T, 12.3, 12.42))); };
SCENES.pile = (t, T) => { common(T); chip("cash", LX, LY, 100, seg(T, 15.25, 15.37) * (1 - seg(T, 16.25, 16.37))); };
SCENES.fix = (t, T) => { common(T); chip("smooth gap", LX, LY, 88, seg(T, 22.9, 23.02) * (1 - seg(T, 24.0, 24.12))); };
SCENES.today = (t, T) => { common(T); chip("silver", LX, LY, 100, seg(T, 24.95, 25.07) * (1 - seg(T, 26.1, 26.22)), seg(T, 25.25, 25.55)); };
SCENES.touch = (t, T) => { common(T); chip("bumpy", LX, LY, 100, seg(T, 34.9, 35.02) * (1 - seg(T, 35.55, 35.67))); chip("smooth", LX, LY, 100, seg(T, 36.05, 36.17) * (1 - seg(T, 36.8, 36.92))); };
SCENES.end = (t, T) => {
  const P = common(T);
  const cn = seg(T, 37.75, 37.87) * (1 - seg(T, 39.3, 39.45));
  if (cn > 0.01) { const v = Math.round(119 * eout((T - 37.85) / 1.05)); g.save(); g.globalAlpha = cn; rrect(P.x - 200, P.y - 110, 400, 220, 40, [12, 44, 34], 0.92, GOLDC, 8); g.restore(); text(String(Math.max(0, v)), P.x, P.y + 6, 170, GOLDC, "center", 900, cn); }
  chip("Dime?", LX, LY, 130, seg(T, 39.41, 39.51) * (1 - seg(T, 41.05, 41.17)));
  chip(TITLE, LX, LY, 86, seg(T, 41.2, 41.32));
};
