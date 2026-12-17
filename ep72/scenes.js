// Episode 72 (v5 Short, 1080x1920, "Animals Explained", hook=why len=short look=boil, NO mascot):
// why a cat's tongue feels like sandpaper. Filiform papillae: hundreds of backward-pointing keratin hooks; each tip carries a
// U-shaped scoop that wicks saliva; in a lick the hooks reach through the fur and leave the saliva at the skin, combing as they go
// (Noel & Hu, PNAS 2018; claims.md, factcheck.md).
//
// STORYBOARD (one subject: the tongue; face view -> zoom-through -> macro side section of the tongue -> back out).
//  hook   0-2.6    ginger cat licking a finger, white hooks on the pink tongue; scratch streaks on "sandpaper".
//  guess  2.6-5.0  "taste buds?" struck on "Not"; dive into the tongue on "Look closer" (zoom-through into the macro).
//  reveal 5.0-8.8  macro: hooks sprout on "Hundreds"; all snap backward on "backward" (7.48), slab drags, skin scratched.
//  scoop  8.8-12.3 push into one hook tip; tip cut open on "hollow"; blue spit bead runs down and is soaked up ("0.1 s").
//  fur    12.3-15.9 finger skin -> cat's own fur; hooks dig down to the skin on "dig"; spit released on "spit"/"skin" ("~2 mm").
//  comb   15.9-18.4 slab drags: strands bend and spring back, a tangle is pulled apart; shine on "washes".
//  end    18.4-20.7 "Dogs?"; back out to the face licking the finger; title back = frame 0 (loop).
window.NOPUSH = ["hook", "guess", "reveal", "scoop", "fur", "comb", "end"];
window.NODIP = window.NOPUSH;

// palette (Animals Explained): deep teal room, ginger cat, pink tongue, cream keratin, sky-blue saliva
const TEAL_T = [28, 92, 96], TEAL_B = [14, 52, 58], GINGER = [238, 142, 58], GINGER_D = [190, 92, 34], CREAM = [255, 236, 206];
const PINK = [240, 120, 146], PINK_D = [200, 78, 108], PINK_L = [255, 170, 186], KER = [252, 242, 226], LINE = [52, 26, 34];
const SKIN = [242, 192, 166], SKIN_D = [214, 150, 124], CATSKIN = [232, 178, 176], SPIT = [120, 206, 255], SPIT_L = [210, 240, 255];
const DARK = [28, 26, 32], CREAMBG = [255, 246, 230], RED = [214, 30, 60], GOLDC = [255, 206, 60], AIR = [44, 24, 34];
const TOT = () => TL.total;

// ---- boil (look=boil): outlines re-jitter 12 times a second; labels stay put ----
const BF = T => Math.floor(T * 12);
let BFt = 0;
function wob(pts, seed, amp = 2.4) { const f = BF(BFt); return pts.map(([x, y], j) => [x + amp * (hash(seed * 31 + j, f) - 0.5) * 2, y + amp * (hash(seed * 17 + j + 400, f) - 0.5) * 2]); }
function path(pts, close = true) { g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); if (close) g.closePath(); }
function shapeFill(pts, fill, stroke, lw = 8, a = 1) { if (a <= 0.01) return; g.save(); g.globalAlpha = a; g.lineJoin = "round"; path(pts); if (fill) { g.fillStyle = css(fill); g.fill(); } if (stroke) { g.strokeStyle = css(stroke); g.lineWidth = lw; g.stroke(); } g.restore(); }
function ell(cx, cy, rx, ry, n = 48, rot = 0) { const p = []; for (let i = 0; i < n; i++) { const a = TAU2 * i / n, x = rx * Math.cos(a), y = ry * Math.sin(a); p.push([cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]); } return p; }
function star(x, y, r, a) { if (a <= 0.01) return; line(x - r, y, x + r, y, SPIT_L, a, 8); line(x, y - r, x, y + r, SPIT_L, a, 8); }

// ---- timing ----
const LICK = () => TOT() / 23;                    // lick period: a whole number of licks over the video (loop)
const lickPh = T => Math.sin(TAU2 * T / LICK());
const tSnap = 7.48;
const kFace = T => T < 10 ? (1 + 0.14 * eio(T / 3.8)) * (1 + 4.5 * eio((T - 3.85) / 1.05)) : 1 + 4.5 * (1 - eio((T - 18.8) / 0.8));
const bob = T => 14 * lickPh(T);                     // head nods with each lick
const fdx = T => 26 * Math.sin(TAU2 * T / LICK() + 1.2);   // finger dragged sideways by the tongue
// magnifier lens (review 10): from frame 0 a lens beside the tongue shows the macro (hooks raking the finger skin);
// the dive on "Look closer" goes through that lens, so the finger/skin anchor never leaves the screen.
const dv = T => T < 10 ? eio((T - 3.85) / 1.05) : 1 - eio((T - 18.8) / 0.8);
const LENS = [820, 1215], LR = 185, LS0 = 0.42;
const mZoomIn = T => 1;

// ================= FACE VIEW (world = screen at k=1) =================
const FP = LENS;   // the lens: the dive target
function room() {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, css(TEAL_T)); gr.addColorStop(1, css(TEAL_B)); g.fillStyle = gr; g.fillRect(-2000, -2000, W + 4000, H + 4000);
  g.save(); g.globalCompositeOperation = "lighter"; soft(860, 240, 520, [90, 150, 150], 0.35); g.restore();
  // knitted blanket below the captions
  shapeFill(wob([[-300, 1500], [1400, 1490], [1400, 2600], [-300, 2600]], 3, 2), CREAM, LINE, 8);
  for (let i = -4; i < 14; i++) for (let j = 0; j < 7; j++) { const x = i * 90 + (j % 2) * 45, y = 1560 + j * 70; poly(wob([[x - 28, y - 18], [x, y + 18], [x + 28, y - 18]], 40 + i * 9 + j, 1.4), [220, 196, 160], 0.9, 9); }
}
function catBody() {
  shapeFill(wob(ell(540, 1330, 560, 420), 5), GINGER, LINE, 8);
  for (let i = 0; i < 5; i++) poly(wob([[120 + i * 40, 1060 + i * 70], [220 + i * 30, 1120 + i * 70], [300 + i * 20, 1100 + i * 70]], 50 + i, 1.5), GINGER_D, 0.9, 16);
  for (let i = 0; i < 5; i++) poly(wob([[960 - i * 40, 1060 + i * 70], [860 - i * 30, 1120 + i * 70], [780 - i * 20, 1100 + i * 70]], 60 + i, 1.5), GINGER_D, 0.9, 16);
  // paws on the blanket
  [[250, 1610], [450, 1640]].forEach(([x, y], i) => { shapeFill(wob(ell(x, y, 110, 70), 70 + i), GINGER, LINE, 8); [-50, 0, 50].forEach(d => line(x + d, y + 20, x + d, y + 60, LINE, 0.8, 8)); });
}
function catHead(T) {
  g.save(); g.translate(0, bob(T));
  const sq = 0.55 + 0.25 * Math.max(0, lickPh(T));                 // eyes half closed, squinting with each lick
  // ears
  const et = 24 * Math.max(0, lickPh(T + 0.2)); shapeFill(wob([[200, 470], [190 - et, 70 + et * 0.4], [430, 300]], 7), GINGER, LINE, 8); shapeFill(wob([[235, 410], [230, 160], [380, 310]], 8), PINK_L, null);
  shapeFill(wob([[880, 470], [890, 70], [650, 300]], 9), GINGER, LINE, 8); shapeFill(wob([[845, 410], [850, 160], [700, 310]], 10), PINK_L, null);
  // head and cheek fluff
  const hd = []; for (let i = 0; i < 60; i++) { const a = TAU2 * i / 60, fl = (a > 0.2 && a < 2.9) ? 18 * Math.abs(Math.sin(i * 1.7)) : 0; hd.push([540 + (410 + fl) * Math.cos(a), 600 + (350 + fl) * Math.sin(a)]); }
  shapeFill(wob(hd, 11), GINGER, LINE, 8);
  // forehead stripes
  [[-90, 0], [0, -10], [90, 0]].forEach(([dx, dy], i) => poly(wob([[540 + dx - 20, 300 + dy], [540 + dx, 400 + dy], [540 + dx + 20, 300 + dy]], 20 + i, 1.4), GINGER_D, 1, 20));
  [[160, 560], [920, 560]].forEach(([x, y], i) => { const s = i ? -1 : 1; poly(wob([[x, y], [x + s * 100, y + 20]], 24 + i), GINGER_D, 1, 18); poly(wob([[x + s * 10, y + 70], [x + s * 100, y + 76]], 26 + i), GINGER_D, 1, 18); });
  // eyes (content squint)
  [[375, 590], [705, 590]].forEach(([x, y], i) => {
    const e = ell(x, y, 92, 58 * (1 - sq * 0.75), 40, i ? -0.18 : 0.18);
    shapeFill(wob(e, 30 + i), [150, 205, 96], LINE, 9);
    g.save(); path(e); g.clip(); dot(x, y, 22, DARK); g.fillStyle = css(DARK); g.fillRect(x - 10, y - 60, 20, 120); g.restore();
  });
  // muzzle
  shapeFill(wob(ell(465, 800, 115, 88), 33), CREAM, null); shapeFill(wob(ell(615, 800, 115, 88), 34), CREAM, null);
  shapeFill(wob([[500, 730], [580, 730], [540, 778]], 35), PINK_D, LINE, 8);
  // whiskers
  [[-1, 0], [-1, 1], [1, 0], [1, 1]].forEach(([s, k], i) => poly(wob([[540 + s * 150, 800 + k * 40], [540 + s * 330, 770 + k * 70 + 6 * Math.sin(T * 3 + i)], [540 + s * 470, 760 + k * 110]], 36 + i), CREAM, 1, 8));
  // open mouth
  shapeFill(wob(ell(540, 872, 140, 60), 38), AIR, LINE, 8);
  g.restore();
}
function finger(T) {
  const tw = 9 * Math.sin(T * 40) * win(T, 1.75, 2.5, 0.1);
  g.save(); g.translate(fdx(T), tw);
  shapeFill(wob([[300, 1150], [1300, 1130], [1300, 1340], [300, 1330], [240, 1240]], 41), SKIN, LINE, 9);
  shapeFill(wob([[262, 1180], [350, 1172], [356, 1300], [262, 1296], [240, 1240]], 42), [255, 214, 206], LINE, 8);   // nail
  [620, 900].forEach((x, i) => { poly(wob([[x, 1170], [x + 14, 1230], [x, 1300]], 43 + i), SKIN_D, 1, 9); poly(wob([[x + 34, 1180], [x + 46, 1230], [x + 34, 1290]], 45 + i), SKIN_D, 1, 9); });
  // scratch streaks on "sandpaper" (and on every pull-back near the end)
  const sa = Math.max(win(T, 1.72, 2.6, 0.12), 0.55 * clamp(-lickPh(T) * 2 - 0.6)) + 0.6 * win(T, 19.9, 20.4, 0.1);
  for (let i = 0; i < 7; i++) { const x = 400 + i * 45; line(x, 1170 + (i % 3) * 30, x + 40, 1155 + (i % 3) * 30, [255, 250, 245], clamp(sa) * 0.95, 9); }
  // wet sheen where the tongue has passed
  g.save(); g.globalCompositeOperation = "lighter"; soft(560, 1180, 170, SPIT, 0.25 + 0.1 * lickPh(T)); g.restore();
  g.restore();
}
function tongueFace(T) {
  const p = lickPh(T), Lt = 320 + 80 * p, dx = fdx(T), x0 = 540 + dx, top = 860 + bob(T), w = 118;
  const pts = [[x0 - w, top]]; for (let i = 0; i <= 20; i++) { const a = Math.PI * i / 20; pts.push([x0 - w * Math.cos(a), top + Lt - 70 + 70 * Math.sin(a) + 0 * a]); } pts.push([x0 + w, top]);
  const tp = wob(pts, 51);
  shapeFill(tp, PINK, LINE, 9);
  g.save(); path(tp); g.clip();
  line(x0, top, x0, top + Lt - 40, PINK_D, 0.9, 12);
  // the hooks: white chevrons pointing back to the throat (up), rows over the whole tongue
  for (let r = 0; r < 12; r++) for (let c = -3; c <= 3; c++) { const y = top + 40 + r * 34, x = x0 + c * 38 + (r % 2) * 19; poly([[x - 13, y + 10], [x, y - 7], [x + 13, y + 10]], KER, 1, 8); }
  g.restore();
  shapeFill(tp, null, LINE, 9);
}
function faceView(T) {
  room(); catBody(); finger(T); catHead(T); tongueFace(T);
}

// ================= MACRO VIEW (side section of the tongue, screen space at zoom 1) =================
const NH = 9, SPC = 170, LH = 340;
const oscA = T => 1 - win(T, 8.5, 16.3, 0.3);
const xoff = T => (T < 5.2 ? 70 : 40) * lickPh(T) * oscA(T) - 88.31 * clamp(T - 12.6, 0, 3.85) - SPC * eio((T - tSnap) / 0.5) - SPC * eio((T - 8.0) / 0.6) - 2 * SPC * eio((T - 16.45) / 0.9) - SPC * eio((T - 17.25) / 0.8);
const slabY = T => {
  let y = lerp(470, 600, eout((T - tSnap) / 0.35));
  y = lerp(y, 900, eio((T - 12.85) / 0.75));
  y = lerp(y, 600, eio((T - 18.2) / 0.45));
  y = lerp(y, 470, eio((T - 19.2) / 1.0));
  return y;
};
const skinY = T => lerp(T < 10 ? lerp(640, 850, eio((T - 4.9) / 0.7)) : lerp(850, 640, eio((T - 19.2) / 1.0)), 1240, seg(T, 12.3, 12.9) * (1 - seg(T, 18.2, 18.65)));
const furA = T => seg(T, 12.3, 12.9) * (1 - seg(T, 18.2, 18.65));
const dig = T => eio((T - 12.85) / 0.75) * (1 - eio((T - 18.2) / 0.45));   // hooks more upright and longer while digging
const hookL = T => LH * (1 + 0.12 * dig(T));
function hookX(i, T) { const X = xoff(T); return ((i * SPC + X + 200) % (NH * SPC) + NH * SPC) % (NH * SPC) - 200; }
function sprout(i, T) { return T < 9 ? 0.6 + 0.4 * spring(T, 5.13 + 0.11 * i, 11, 0.5) : lerp(1, 0.6, eio((T - 19.2) / 1.0)); }   // left to right, overshoot
function tilt(x, T) {
  const d = (1080 - x) / 1080 * 0.35, s = clamp(spring(T, tSnap + d, 13, 0.42), 0, 1.25);
  const rip = 0.16 * Math.sin(T * 10 - x / 120) * seg(T, 6.1, 6.4) * (1 - seg(T, 7.35, 7.5));
  return lerp(lerp(lerp(0.06, 0.8, s) + rip, 0.5, dig(T)), 0.06, eio((T - 19.2) / 1.0));
}
// centre line and half-width of a hook, in screen space
function hookGeom(x, y, th, L) {
  const C = [], Wd = []; let px = x, py = y;
  const n = 14;
  for (let k = 0; k <= n; k++) { const s = k / n, a = th * (0.35 + 0.9 * s); if (k) { px -= (L / n) * Math.sin(a); py += (L / n) * Math.cos(a); } C.push([px, py, a]); Wd.push(62 * Math.pow(1 - s, 0.85) + 7); }
  return { C, Wd };
}
function hookPath(G) {
  const Lp = [], Rp = [];
  G.C.forEach(([x, y, a], k) => { const nx = Math.cos(a), ny = Math.sin(a), w = G.Wd[k]; Lp.push([x - nx * w, y - ny * w]); Rp.push([x + nx * w, y + ny * w]); });
  return [...Lp, ...Rp.reverse()];
}
function drawHook(x, y, th, L, o = {}) {
  if (L < 4) return null;
  const G = hookGeom(x, y, th, L), P = wob(hookPath(G), 80 + (o.seed || 0), 1.8);
  shapeFill(P, o.back ? [214, 196, 186] : KER, LINE, o.back ? 7 : 9, o.a ?? 1);
  if (!o.back) { const hl = G.C.slice(1, 10).map(([cx, cy, a], k) => [cx + Math.cos(a) * G.Wd[k + 1] * 0.45, cy + Math.sin(a) * G.Wd[k + 1] * 0.45]); poly(hl, [255, 255, 255], 0.7 * (o.a ?? 1), 9); }
  // the scoop: an open groove at the tip (shown when cut open), filled with spit
  const cut = o.cut || 0, fill = o.fill || 0;
  if (cut > 0.01 || fill > 0.01) {
    const k0 = 9, gr = [];
    for (let k = k0; k <= 14; k++) { const [cx, cy, a] = G.C[k], w = G.Wd[k] * 0.55; gr.push([cx - Math.cos(a) * w, cy - Math.sin(a) * w]); }
    for (let k = 14; k >= k0; k--) { const [cx, cy, a] = G.C[k], w = G.Wd[k] * 0.55; gr.push([cx + Math.cos(a) * w, cy + Math.sin(a) * w]); }
    shapeFill(gr, PINK_D, LINE, 8, Math.max(cut, fill > 0.01 ? 1 : 0) * (o.a ?? 1));
    if (fill > 0.01) {   // spit rises from the open tip up the groove
      const kk = Math.round(lerp(14, k0, clamp(fill))), sp = [];
      for (let k = kk; k <= 14; k++) { const [cx, cy, a] = G.C[k], w = G.Wd[k] * 0.48; sp.push([cx - Math.cos(a) * w, cy - Math.sin(a) * w]); }
      for (let k = 14; k >= kk; k--) { const [cx, cy, a] = G.C[k], w = G.Wd[k] * 0.48; sp.push([cx + Math.cos(a) * w, cy + Math.sin(a) * w]); }
      if (sp.length > 2) { shapeFill(sp, SPIT, null, 0, o.a ?? 1); g.save(); g.globalCompositeOperation = "lighter"; const [tx, ty] = G.C[12]; soft(tx, ty, 60, SPIT, 0.5 * clamp(fill)); g.restore(); }
    }
  }
  return G;
}
function slab(T, yS) {
  const pts = [[-300, -400], [1380, -400]]; for (let i = 0; i <= 30; i++) { const x = 1380 - i * 56; pts.push([x, yS + 6 * Math.sin(x / 70 + xoff(T) / 70)]); }
  const P = wob(pts, 90);
  shapeFill(P, PINK, null);
  g.save(); path(P); g.clip();
  for (let i = 0; i < 26; i++) { const x = ((hash(i, 1) * 1500 + xoff(T)) % 1500 + 1500) % 1500 - 200, y = yS - 40 - hash(i, 2) * 900; dot(x, y, 22 + 30 * hash(i, 3), PINK_L, 0.55); }
  for (let i = 0; i < 4; i++) { const y = yS - 160 - i * 170; poly(wob([[-100, y], [300, y - 30], [700, y + 20], [1200, y - 10]].map(([x, yy]) => [x + xoff(T) * 0.6, yy]), 95 + i), PINK_D, 0.55, 10); }
  // saliva film along the underside
  const sf = seg(T, 10.55, 10.85) * (1 - seg(T, 15.0, 15.6));
  if (sf > 0.01) line(-300, yS - 6, 1400, yS - 6, SPIT, 0.7 * sf, 14);
  g.restore();
  shapeFill(P, null, LINE, 9);
}
function skinFinger(T, yK, a) {
  if (a <= 0.01) return;
  g.save(); g.globalAlpha = a;
  shapeFill(wob([[-300, yK], [1400, yK], [1400, 2400], [-300, 2400]], 101, 2), SKIN, LINE, 9);
  const sd = T < 5.4 ? 0.45 * xoff(T) * Math.exp(-0) : 0;
  for (let j = 0; j < 18; j++) { const y0 = yK + 60 + j * 66, p = [], dd = sd * Math.exp(-j / 3); for (let x = -40; x <= 1120; x += 40) p.push([x + dd, y0 + 12 * Math.sin(x / 70 + j * 0.9)]); poly(p, SKIN_D, 0.75, 10); }
  // raked scratches from frame 0 (each lick), gone before the sprout
  const s0 = (1 - seg(T, 4.95, 5.4)) * (0.6 + 0.4 * clamp(-lickPh(T)));
  for (let i = 0; i < 9; i++) { const x = -60 + i * SPC + xoff(T) * 0.8; line(x + 110, yK + 16, x - 60, yK + 16, [255, 250, 245], 0.9 * s0, 12); line(x + 80, yK + 44, x - 30, yK + 44, [255, 220, 210], 0.75 * s0, 9); }
  // scratches where the snapped hooks dragged across
  const sc = seg(T, 7.55, 7.9) * (1 - seg(T, 11.5, 12.3)), ext = 120 * seg(T, 8.0, 8.6);
  for (let i = 0; i < 7; i++) { const x = 80 + i * SPC; line(x + 120, yK + 10, x - 40 - ext, yK + 10, [255, 250, 245], 0.95 * sc, 12); line(x + 90, yK + 34, x - 10 - ext * 0.7, yK + 34, [255, 225, 215], 0.8 * sc, 9); line(x + 60, yK + 58, x - ext * 0.4, yK + 58, [255, 215, 205], 0.6 * sc, 8); }
  g.restore();
}
function furStrands(T, yK, a, front) {
  if (a <= 0.01) return;
  const grow = seg(T, 12.3, 12.85) * (1 - seg(T, 18.2, 18.6)), hx = []; for (let i = 0; i < NH; i++) hx.push(hookX(i, T));
  const vel = (xoff(T) - xoff(T - 0.05)) / 0.05;   // drag speed (px/s), negative = to the left
  const untang = seg(T, 16.55, 17.0);
  for (let i = 0; i < 44; i++) {
    if ((i % 3 === 0) !== front) continue;   // every third strand in front of the hooks
    const xr = -20 + i * 26 + 8 * hash(i, 4), Lf = (300 + 40 * hash(i, 5)) * grow;
    let lean = 14 * Math.sin(T * 2.2 + i * 0.7);
    hx.forEach(x => { const d = xr - (x - 180); lean += clamp(vel / 600, -1.2, 0.2) * 220 * Math.exp(-(d * d) / (90 * 90)); });
    const col = i % 2 ? GINGER : [250, 190, 120];
    poly(wob([[xr, yK], [xr + lean * 0.3, yK - Lf * 0.5], [xr + lean, yK - Lf]], 120 + i, 1.4), col, a, 11);
  }
  // the tangle
  if (!front) {
    const A = a * (1 - untang) * seg(T, 12.6, 12.9);
    if (A > 0.01) { const kx = 600 - 0.3 * 88.31 * clamp(T - 12.6, 0, 3.85), ky = yK - 150, p = []; for (let k = 0; k <= 70; k++) { const u = k / 70 * TAU2 * 3; p.push([kx + 120 * Math.cos(u) + 46 * Math.cos(u * 2.3), ky + 74 * Math.sin(u) + 30 * Math.sin(u * 1.7)]); } poly(wob(p, 150, 1.6), [90, 40, 12], A, 26); poly(wob(p, 151, 1.6), [255, 214, 90], A, 11); }
  }
}
function catSkin(T, yK, a) {
  if (a <= 0.01) return;
  g.save(); g.globalAlpha = a;
  shapeFill(wob([[-300, yK], [1400, yK], [1400, 2400], [-300, 2400]], 160, 2), CATSKIN, LINE, 9);
  for (let i = 0; i < 44; i++) dot(-20 + i * 26 + 8 * hash(i, 4), yK + 4, 9, [196, 140, 140], 1);
  for (let i = 0; i < 40; i++) dot(hash(i, 11) * 1080, yK + 120 + hash(i, 12) * 600, 8 + 6 * hash(i, 13), [214, 158, 158], 0.8);
  for (let i = 0; i < 44; i++) { const x = -20 + i * 26 + 8 * hash(i, 4), d = 110 + 40 * hash(i, 6); line(x, yK + 6, x + 6, yK + d, [176, 112, 112], 0.9, 7); dot(x + 6, yK + d, 11, [160, 96, 96], 0.9); }
  const soak = seg(T, 15.05, 15.9) * (1 - seg(T, 18.2, 18.6));
  if (soak > 0.01) { g.save(); g.globalCompositeOperation = "lighter"; for (let i = 0; i < NH; i++) soft(hookX(i, T) - 150, yK + 30 + 60 * soak, 90 + 60 * soak, SPIT, 0.45 * soak); g.restore(); }
  g.restore();
}
function spitPuddles(T, yK) {
  const u = seg(T, 14.45, 15.3) * (1 - seg(T, 18.2, 18.6));
  if (u <= 0.01) return;
  for (let i = 0; i < NH; i++) {
    const x = hookX(i, T), G = hookGeom(x, slabY(T), tilt(x, T), hookL(T)), [tx] = G.C[14];
    shapeFill(ell(tx, yK - 4, 40 + 70 * u, 14 + 10 * u, 30), SPIT, null, 0, 0.85);
  }
  const gl = win(T, 15.0, 16.0, 0.25);
  if (gl > 0.01) { g.save(); g.globalCompositeOperation = "lighter"; line(-100, yK, 1200, yK, SPIT, 0.8 * gl, 18); g.restore(); }
}

// macro camera: zoom-through entry/exit and the push into one hook tip
function heroTip(T) { const x = SPC * 4 - SPC, G = hookGeom(x, slabY(T), tilt(x, T), LH); return G.C[12]; }
function macroCam(T) {
  const zi = mZoomIn(T), push = eio((T - 8.85) / 0.75) * (1 - eio((T - 12.27) / 0.6));
  const [hx, hy] = heroTip(Math.max(T, 8.9));
  const fz = eio((T - 12.6) / 0.7) * (1 - eio((T - 18.2) / 0.45));   // fur scenes: push 1.3x onto the fur band
  const ps = eio((T - 7.6) / 1.2), zr = 1.7 * (1 + 0.12 * eio((T - 5.2) / 2.2)) * (1 + 0.26 * ps), sh = T > tSnap && T < tSnap + 0.5 ? 18 * Math.sin((T - tSnap) * 70) * (1 - (T - tSnap) / 0.5) : 0;
  const z = zi * lerp(lerp(zr, 2.1, fz), 3.4, push), px = lerp(lerp(540, 600, fz), hx, push), py = lerp(lerp(700, 1070, fz), hy, push), qx = 540 + sh * (1 - push), qy = lerp(lerp(960 + 60 * ps, 980, fz), 1220, push) + sh * 0.5 * (1 - push);
  return { z, px, py, qx, qy };
}
function macroView(T) {
  const yS = slabY(T), yK = skinY(T), fa = furA(T);
  // air between tongue and skin
  g.fillStyle = css(AIR); g.fillRect(-2000, -2000, 5000, 6000);
  skinFinger(T, yK, 1 - fa);
  catSkin(T, yK, fa);
  furStrands(T, yK, fa, false);
  // back row of hooks (another row behind: hundreds of them)
  for (let i = 0; i < NH; i++) { const x = hookX(i, T) + SPC / 2; drawHook(x, yS - 30, tilt(x, T) * 0.95, LH * 0.72 * sprout(i, T), { back: true, a: 0.75, seed: 40 + i }); }
  slab(T, yS);
  const sel = SPC * 4 - SPC;
  const bead = seg(T, 10.6, 11.12);
  for (let i = 0; i < NH; i++) {
    const x = hookX(i, T), hero = Math.abs(x - sel) < 2 && T > 8.7 && T < 12.6;
    const cut = hero ? seg(T, 9.6, 9.95) : seg(T, 11.6, 12.1) * (1 - seg(T, 18.3, 18.7));
    let fill = hero ? eout((T - 11.12) / 0.35) : seg(T, 11.7, 12.2);
    fill *= 1 - seg(T, 14.45, 15.1) * (1 - seg(T, 18.3, 18.7));
    const G = drawHook(x, yS, tilt(x, T), hookL(T) * sprout(i, T), { seed: i, cut: T > 18.7 ? 0 : cut, fill: T > 18.7 ? 0 : fill });
    // the spit bead runs down the hero hook into the tip
    if (hero && bead > 0 && bead < 1 && G) { const k = Math.round(lerp(1, 12, bead)), [bx, by] = G.C[k]; dot(bx, by, 30, SPIT, 0.95); dot(bx - 8, by - 8, 9, SPIT_L, 0.95); }
    // spit running from the tips down the fur while the hooks dig (12.9-14.45)
    if (G && T > 12.95 && T < 14.5) { const [tx, ty] = G.C[14]; for (let q = 0; q < 2; q++) { const u = ((T - 12.95) / 0.55 + q * 0.5 + 0.13 * i) % 1; dot(tx - 6, lerp(ty, yK - 8, u), 15, SPIT, 0.9 * (1 - u * 0.5) * seg(T, 12.95, 13.2)); } }
    // drops leaving the tips at the skin
    if (G) { const du = (T - 14.45 - 0.04 * i) / 0.5; if (du > 0 && du < 1) { const [tx, ty] = G.C[14]; dot(tx, lerp(ty, yK - 6, du), 22 * (1 - 0.4 * du), SPIT, 0.95); } }
  }
  g.save(); g.beginPath(); g.rect(-400, yS + 4, 2000, 3000); g.clip(); furStrands(T, yK, fa, true); g.restore();
  spitPuddles(T, yK);
  // the snap flash
  const fu = (T - tSnap - 0.1) / 0.6;
  if (fu > 0 && fu < 1) { g.save(); g.globalCompositeOperation = "lighter"; soft(540, yS + 200, 700 * eout(fu) + 100, [255, 230, 210], 0.55 * (1 - fu)); g.restore(); }
  // shine sweep on "washes"
  const wu = (T - 17.21) / 0.75;
  if (wu > 0 && wu < 1) { g.save(); g.globalCompositeOperation = "lighter"; const x = lerp(-200, 1300, wu), gr = g.createLinearGradient(x - 160, 0, x + 160, 0); gr.addColorStop(0, "rgba(220,245,255,0)"); gr.addColorStop(0.5, "rgba(220,245,255,0.5)"); gr.addColorStop(1, "rgba(220,245,255,0)"); g.fillStyle = gr; g.fillRect(-200, yS, 1600, yK - yS + 20); g.restore();
    for (let i = 0; i < 6; i++) star(lerp(-200, 1300, wu) - 60 + 50 * hash(i, 9), yS + 120 + hash(i, 8) * (yK - yS - 160), 24, 1 - Math.abs(wu - 0.5) * 2); }
  // ~2 mm bracket on one hook in the fur
  const ba = win(T, 13.65, 14.45, 0.12);
  if (ba > 0.01) { let bi = 0; for (let i = 1; i < NH; i++) if (Math.abs(hookX(i, 13.65) - 560) < Math.abs(hookX(bi, 13.65) - 560)) bi = i; const x = hookX(bi, T), G = hookGeom(x, yS, tilt(x, T), hookL(T)), bx = x + 110, ty = G.C[14][1]; line(bx, yS, bx, ty, GOLDC, ba, 8); line(bx - 22, yS, bx + 22, yS, GOLDC, ba, 8); line(bx - 22, ty, bx + 22, ty, GOLDC, ba, 8); }
}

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
  const d = dv(T), k = kFace(T), qx = lerp(FP[0], 540, d), qy = lerp(FP[1], 800, d), C = macroCam(T);
  if (d < 0.999) {
    g.setTransform(k, 0, 0, k, qx - k * FP[0], qy - k * FP[1]);
    faceView(T);
    // callout cone from the tongue tip to the lens
    const tx = 540 + fdx(T) + 70, ty = 860 + bob(T) + 300 + 80 * lickPh(T);
    g.save(); g.globalAlpha = 0.85 * (1 - d); g.fillStyle = "rgba(210,240,255,0.25)"; g.beginPath(); g.moveTo(tx, ty); g.lineTo(LENS[0] - LR * 0.9, LENS[1] - LR * 0.45); g.lineTo(LENS[0] - LR * 0.55, LENS[1] + LR * 0.83); g.closePath(); g.fill(); g.restore();
    g.setTransform(1, 0, 0, 1, 0, 0);
  }
  const Lr = k * LR, s = lerp(LS0, 1, d), cx = lerp(qx, 540, d), cy = lerp(qy, 960, d), Y0 = lerp(800, 960, d);
  g.save();
  if (d < 0.999) { g.beginPath(); g.arc(qx, qy, Lr, 0, TAU2); g.clip(); }
  g.setTransform(s * C.z, 0, 0, s * C.z, cx + s * (C.qx - C.z * C.px - 540), cy + s * (C.qy - C.z * C.py - Y0));
  macroView(T);
  g.restore();
  g.setTransform(1, 0, 0, 1, 0, 0);
  if (d < 0.999) {   // lens rim
    const ra = 1 - seg(d, 0.6, 0.95);
    g.save(); g.globalAlpha = ra; g.strokeStyle = css(DARK); g.lineWidth = 30; g.beginPath(); g.arc(qx, qy, Lr + 8, 0, TAU2); g.stroke();
    g.strokeStyle = css(CREAM); g.lineWidth = 14; g.beginPath(); g.arc(qx, qy, Lr + 8, 0, TAU2); g.stroke(); g.restore();
  }
}

const SCENES = {};
const TITLE = "Why so scratchy?";
SCENES.hook = (t, T) => { stage(T); };
function partLabels(T) {   // what the macro shows, while the viewer finds their feet after the dive
  const a = seg(T, 4.7, 4.85) * (1 - seg(T, 6.05, 6.17));
  chip("cat tongue", 540, 400, 64, a, DARK, PINK_L); chip("your finger", 540, 1300, 64, a, DARK, SKIN);
}
SCENES.guess = (t, T) => { stage(T); partLabels(T); chip("taste buds?", 540, 175, 92, seg(T, 2.64, 2.74) * (1 - seg(T, 3.72, 3.84)), DARK, CREAMBG, seg(T, 2.78, 3.05)); };
SCENES.reveal = (t, T) => {
  stage(T); partLabels(T);
  chip("keratin", 540, 175, 92, seg(T, 6.2, 6.32) * (1 - seg(T, 7.36, 7.46)), DARK, CREAMBG);
};
SCENES.scoop = (t, T) => {
  stage(T);
  const a = seg(T, 11.25, 11.37) * (1 - seg(T, 12.15, 12.27));
  if (a > 0.01) { chip("0.1 s", 540, 175, 96, a, DARK, CREAMBG); }
};
SCENES.fur = (t, T) => { stage(T); chip("~2 mm", 540, 175, 92, seg(T, 13.65, 13.77) * (1 - seg(T, 14.35, 14.47)), DARK, CREAMBG); };
SCENES.comb = (t, T) => {
  stage(T);
  const a = seg(T, 15.95, 16.07) * (1 - seg(T, 16.95, 17.07));
  if (a > 0.01) { const C = macroCam(T), ky = C.qy + C.z * (skinY(T) - 150 - 90 - C.py), kx = C.qx + C.z * (600 - 26.5 * clamp(T - 12.6, 0, 3.85) - C.px); arrow(kx, 300, kx, ky - 20, DARK, a, 36, 70); arrow(kx, 300, kx, ky - 20, GOLDC, a, 20, 60); chip("tangle", kx, 230, 92, a, DARK, CREAMBG); }
};
SCENES.end = (t, T) => {
  stage(T);
  chip("Dogs?", 540, 170, 130, seg(T, 18.55, 18.65) * (1 - seg(T, 19.45, 19.57)), DARK, CREAMBG);
};
