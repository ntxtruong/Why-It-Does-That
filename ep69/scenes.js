// Episode 69 (v5 Short, 1080x1920, "Your Brain Is Tricking You", hook=why len=short look=flat, NO mascot):
// the cocktail-party effect. Ears pass every voice on; the brain turns most of them down (not off), and your own
// name slips through, even in sleep (claims.md, factcheck.md). One stage the whole time (storyboard.md):
// a party, a big listener's head in profile facing left, guests streaming word bubbles into the ear.
window.NOPUSH = ["hook", "guess", "reveal", "why", "sleep", "end"];
window.NODIP = window.NOPUSH;

// ---- palette (Your Brain: violet party room, peach skin, gold = the name) ----
const BGT = [74, 28, 104], BGB = [28, 10, 48], SKIN = [255, 202, 162], SKIN_D = [232, 158, 120], OUTL = [40, 14, 40];
const HAIR = [104, 58, 44], HAIR_L = [150, 92, 64], SHIRT = [38, 170, 156], SHIRT_D = [24, 120, 112];
const CREAM = [255, 246, 232], TAGRED = [226, 64, 84], INKD = [40, 22, 52], GOLDC = [255, 206, 60];
const BRAIN = [246, 164, 196], BRAIN_D = [196, 96, 140], CAV = [70, 22, 46], DESK = [36, 22, 54], SLOT = [14, 8, 22];
const VOICES = [[80, 226, 236], [186, 140, 255], [130, 230, 120], [255, 140, 120], GOLDC];   // friend, guest A, B, C, the name
const GUEST = [120, 66, 150], GUEST_D = [78, 40, 104];
const TOT = () => TL.total;

// ---- camera: [time, scale, cx, cy]; world (cx, cy) lands on screen (540, 760) ----
const C0 = [1.0, 540, 760];
const CAM = [[-2, ...C0], [-1, ...C0], [0, ...C0], [2.9, 1.0, 540, 760], [4.3, 1.28, 690, 820], [7.5, 1.34, 720, 815],
  [8.55, 1.2, 730, 640], [10.6, 1.22, 730, 650], [12.7, 1.24, 720, 660], [13.5, 1.08, 620, 700], [15.3, 1.1, 640, 700],
  [17.6, 1.18, 700, 680], [19.9, ...C0], [30, ...C0], [31, ...C0]];
function camAt(T) {
  let i = 1; while (i < CAM.length - 2 && T >= CAM[i + 1][0]) i++;
  const p0 = CAM[i - 1], p1 = CAM[i], p2 = CAM[i + 1], p3 = CAM[i + 2], u = clamp((T - p1[0]) / (p2[0] - p1[0]));
  const cr = k => { const m1 = (p2[k] - p0[k]) / (p2[0] - p0[0]) * (p2[0] - p1[0]), m2 = (p3[k] - p1[k]) / (p3[0] - p1[0]) * (p2[0] - p1[0]);
    const u2 = u * u, u3 = u2 * u; return (2 * u3 - 3 * u2 + 1) * p1[k] + (u3 - 2 * u2 + u) * m1 + (-2 * u3 + 3 * u2) * p2[k] + (u3 - u2) * m2; };
  return [cr(1), cr(2), cr(3)];
}
function camSet(T) { const [s, cx, cy] = camAt(T); g.setTransform(s, 0, 0, s, 540 - cx * s, 760 - cy * s); }

// ---- state as pure functions of T ----
const NAME1 = 2.97, NAME2 = 13.56, NAME3 = 16.75, END_Q = 18.07;
const lidOpen = T => seg(T, 7.95, 8.45) * (1 - seg(T, 19.0, 19.7));
const dimAt = T => seg(T, 15.35, 15.9) * (1 - seg(T, 17.5, 18.0));          // sleep: room lights down
const eyeClosed = T => seg(T, 15.6, 15.85) * (1 - seg(T, 17.85, 18.05));
const surprise = T => Math.max(win(T, NAME1 - 0.05, 4.1, 0.12), win(T, NAME2 - 0.02, 14.9, 0.12), win(T, 20.75, 99, 0.1));
const turnAt = T => -0.045 * Math.max(win(T, NAME1, 4.0, 0.25), win(T, NAME2, 15.0, 0.25));
// fader level per voice (0..1)
function fader(i, T) {
  const jig = (a, f) => a * Math.sin(T * f + i * 1.9);
  let v;
  if (i === 0) v = 0.78 - 0.6 * seg(T, 15.5, 16.0) + 0.6 * seg(T, 18.6, 19.2);
  else {
    const td = [0, 11.0, 11.3, 11.6, 11.9][i];
    v = 0.74 - 0.56 * seg(T, td, td + 0.25) + 0.56 * seg(T, 18.6 + 0.1 * i, 19.2 + 0.1 * i);
  }
  const listen = seg(T, 8.5, 8.9);   // all faders jiggle while the brain "listens"
  v += listen * jig(0.06, 7 + i) * (1 - seg(T, 10.9, 11.2)) + 0.02 * Math.sin(T * 9 + i);
  if (i === 4) v += 0.86 * Math.max(spring(T, NAME2 + 0.05, 14, 0.4) * (1 - seg(T, 14.6, 15.3)), 0.75 * spring(T, NAME3 + 0.02, 16, 0.35) * (1 - seg(T, 17.2, 17.7)));
  return clamp(v, 0.04, 1.05);
}
// how much a voice's bubbles show in the room (turned-down voices fade but never vanish)
const voiceVis = (i, T) => { const td = [0, 11.0, 11.3, 11.6, 11.9][i]; const down = i === 0 ? 0 : seg(T, td, td + 0.25) * (1 - seg(T, 18.6, 19.3)); return lerp(1, 0.38, down) * (1 - (i === 0 ? 0.5 : 0.4) * dimAt(T)); };

// ---- guests: mouth position, colour, scale ----
const SPK = [
  { x: 70, y: 960, r: 150, mouth: [205, 1000], col: 0, per: TOT => TOT / 10, off: 0.3, words: ["so...", "yeah", "and then", "haha", "right?"] },
  { x: 250, y: 470, r: 80, mouth: [318, 492], col: 1, per: TOT => TOT / 9, off: 0.9, words: ["blah", "wow", "no way", "lol", "um"] },
  { x: 80, y: 330, r: 62, mouth: [132, 346], col: 2, per: TOT => TOT / 8, off: 1.6, words: ["haha", "okay", "blah", "ooh"] },
  { x: 150, y: 680, r: 72, mouth: [212, 700], col: 3, per: TOT => TOT / 9, off: 0.1, words: ["yes!", "blah", "cool", "hmm"] },
];
const EAR = [778, 858];
function bpath(m, u) {   // cubic from a mouth down the front of the face, under the chin, up into the ear canal
  const P0 = m, P1 = [m[0] + 120, m[1] + 160], P2 = [470, 1185], P3 = EAR, v = 1 - u;
  return [v * v * v * P0[0] + 3 * v * v * u * P1[0] + 3 * v * u * u * P2[0] + u * u * u * P3[0], v * v * v * P0[1] + 3 * v * v * u * P1[1] + 3 * v * u * u * P2[1] + u * u * u * P3[1]];
}
const BD = 2.4;   // bubble travel time
function bubble(x, y, word, col, s, a, gold, big) {
  if (a <= 0.01 || s <= 0.02) return;
  g.save(); g.translate(x, y); g.scale(s, s); g.globalAlpha = a;
  const fs = big ? 60 : 50; g.font = `800 ${fs}px ${FONT}`; const w = g.measureText(word).width + fs * 0.9, h = fs * 1.55;
  g.fillStyle = css(gold ? GOLDC : [232, 224, 246]); g.strokeStyle = css(gold ? [150, 96, 0] : col); g.lineWidth = gold ? 10 : 9;
  g.beginPath(); g.roundRect(-w / 2, -h / 2, w, h, h * 0.45); g.moveTo(-w * 0.18, h / 2 - 2); g.lineTo(-w * 0.32, h / 2 + 22); g.lineTo(-w * 0.02, h / 2 - 2);
  g.fill(); g.stroke();
  const ta = clamp((fs * s - 38) / 5); if (ta > 0.01) { g.globalAlpha = a * ta; g.fillStyle = css(INKD); g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(word, 0, 3); }
  else { g.fillStyle = css(gold ? [150, 96, 0] : col); [-1, 0, 1].forEach(j => { g.beginPath(); g.arc(j * fs * 0.42, 3, fs * 0.13, 0, 6.2832); g.fill(); }); }
  g.restore();
}
// all regular bubbles alive at T: [x, y, scale, alpha, word, voice, u]
function bubblesAt(T) {
  const out = [];
  SPK.forEach((S, i) => {
    const P = S.per(TOT()), n = Math.round(TOT() / P);
    for (let k = -2; k <= n + 2; k++) {
      const t0 = S.off + k * P, u = (T - t0) / BD; if (u < 0 || u > 1) continue;
      const kk = ((k % n) + n) % n, word = S.words[kk % S.words.length];
      const [x, y] = bpath(S.mouth, eio(u) * 0.85 + u * 0.15);
      const vis = voiceVis(S.col, T), blur = win(T, 1.7, 2.6, 0.3);
      const sc = (0.84 + 0.16 * seg(u, 0, 0.12)) * (1 - 0.8 * seg(u, 0.62, 1)) * lerp(0.8, 1, vis);
      out.push([x + blur * 14 * Math.sin(T * 40 + k), y, sc, (1 - seg(u, 0.93, 1)) * vis, word, S.col, u, t0]);
    }
  });
  return out;
}
// gold "ALEX!" bubbles: [spawn, travel, big (swells by the face)]
const GOLDS = [[-0.95, 5.0, 1], [TOT() - 0.95, 5.0, 1], [4.4, 2.4, 0], [11.5, 1.95, 0.35], [14.75, 1.95, 0]];
function goldAt(T, G) {
  const [t0, d, big] = G, r = T - t0, u = r / d; if (u < 0 || u > 1) return null;
  const m = [140, 380];
  if (big === 1) {   // arrives next to the face, swells on "name", then dives into the ear
    const A = 3.82, p = r < A ? 0.3 * eio(r / A) : r < A + 0.55 ? lerp(0.3, 0.36, (r - A) / 0.55) : lerp(0.36, 1, eio((r - A - 0.55) / (d - A - 0.55)));
    const [x, y] = bpath(m, p), sw = r > A - 0.1 ? clamp(spring(r, A - 0.1, 12, 0.45), 0, 1.3) : 0;
    return [x, y, 1.0 * (1 + 0.35 * sw) * (1 - 0.8 * seg(p, 0.45, 0.9)), 1 - seg(u, 0.95, 1)];
  }
  const [x, y] = bpath(m, eio(u));
  const s = (0.84 + 0.16 * seg(u, 0, 0.1)) * (1 - 0.85 * seg(u, 0.7, 1)) * (big === 0.35 ? 1.1 : 1);
  return [x, y, s, (1 - seg(u, 0.93, 1)) * (G === GOLDS[4] ? 0.75 : 1)];
}
// dots travelling up the wires from the ear to the faders (reveal onwards)
const WIRE_START = [790, 790];
const faderX = i => 662 + i * 74, SLOT_Y0 = 446, SLOT_Y1 = 606;
function wirePt(i, u) {
  const A = WIRE_START, B = [faderX(i), SLOT_Y1 + 40], C = [lerp(A[0], B[0], 0.5) + 30, 720];
  const v = 1 - u; return [v * v * A[0] + 2 * v * u * C[0] + u * u * B[0], v * v * A[1] + 2 * v * u * C[1] + u * u * B[1]];
}

// ---- drawing ----
function background(T) {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, css(BGT)); gr.addColorStop(1, css(BGB)); g.fillStyle = gr; g.fillRect(-600, -600, W + 1200, H + 1200);
  // bokeh party lights drifting
  for (let i = 0; i < 16; i++) {
    const x = (hash(i, 1) * 1400 - 160 + T * (14 + 10 * hash(i, 2))) % 1400 - 100, y = 120 + hash(i, 3) * 1300 + 18 * Math.sin(T * 0.8 + i);
    const c = [[255, 120, 200], [255, 210, 90], [120, 200, 255], [190, 140, 255]][i % 4];
    soft(x, y, 50 + 40 * hash(i, 4), c, 0.22 * (0.7 + 0.3 * Math.sin(T * 2 + i)));
  }
  // string lights at the top
  const pts = []; for (let i = 0; i <= 20; i++) { const x = -60 + i * 62; pts.push([x, 52 + 40 * Math.sin(Math.PI * i / 20) + 6 * Math.sin(T * 1.6 + i * 0.4)]); }
  poly(pts, [30, 14, 40], 1, 8);
  pts.forEach(([x, y], i) => { const c = [[255, 214, 110], [255, 120, 170], [130, 220, 255]][i % 3], fl = 0.7 + 0.3 * Math.sin(T * 5 + i * 2.1); soft(x, y + 18, 46, c, 0.55 * fl); dot(x, y + 18, 14, c, 1); });
}
function guest(S, T, i) {
  const ph = T * 9 + i * 2.3, talk = Math.abs(Math.sin(ph)) * Math.abs(Math.sin(ph * 0.37));
  const col = VOICES[S.col], vis = voiceVis(S.col, T);
  g.save(); g.globalAlpha = 1;
  // body
  g.fillStyle = css(GUEST_D); g.beginPath(); g.ellipse(S.x - S.r * 0.1, S.y + S.r * 2.1, S.r * 1.25, S.r * 1.3, 0, 0, TAU2); g.fill();
  // head (facing right), rim in the voice colour
  g.fillStyle = css(GUEST); g.strokeStyle = css(col, 0.35 + 0.65 * vis); g.lineWidth = 10;
  g.beginPath(); g.ellipse(S.x, S.y, S.r, S.r * 1.12, 0, 0, TAU2); g.fill(); g.stroke();
  // nose and open mouth
  g.fillStyle = css(GUEST); g.beginPath(); g.moveTo(S.x + S.r * 0.92, S.y - S.r * 0.2); g.lineTo(S.x + S.r * 1.22, S.y + S.r * 0.12); g.lineTo(S.x + S.r * 0.9, S.y + S.r * 0.2); g.fill();
  g.fillStyle = css([40, 10, 40]); g.beginPath(); g.ellipse(S.x + S.r * 0.78, S.y + S.r * 0.45, S.r * 0.16, S.r * (0.05 + 0.14 * talk), 0, 0, TAU2); g.fill();
  // eye
  dot(S.x + S.r * 0.55, S.y - S.r * 0.25, S.r * 0.09, [30, 10, 40], 1);
  g.restore();
}
function headShape() {
  return [[1180, 300], [900, 262], [740, 280], [610, 340], [530, 440], [498, 560], [480, 660], [462, 712], [428, 780], [396, 826], [414, 850], [452, 866],
    [444, 896], [434, 916], [452, 934], [440, 958], [458, 990], [468, 1040], [520, 1084], [626, 1104], [646, 1180], [650, 1300], [1180, 1300]];
}
function smooth(pts, fill, stroke, lw = 8) {
  g.beginPath(); const n = pts.length; const mid = i => [(pts[i % n][0] + pts[(i + 1) % n][0]) / 2, (pts[i % n][1] + pts[(i + 1) % n][1]) / 2];
  let m = mid(n - 1); g.moveTo(m[0], m[1]); for (let i = 0; i < n; i++) { m = mid(i); g.quadraticCurveTo(pts[i][0], pts[i][1], m[0], m[1]); } g.closePath();
  if (fill) { g.fillStyle = css(fill); g.fill(); } if (stroke) { g.strokeStyle = css(stroke); g.lineWidth = lw; g.lineJoin = "round"; g.stroke(); }
}
function body(T) {
  // shirt and name tag
  g.save(); smooth([[140, 2100], [230, 1360], [420, 1236], [640, 1200], [960, 1212], [1200, 1260], [1220, 2100]], SHIRT, OUTL, 10);
  poly([[640, 1200], [700, 1290], [780, 1214]], SHIRT_D, 1, 10);
  const tx = 300, ty = 1238, tw = 250, th = 132;
  const tagA = 1 - seg(camAt(T)[0], 1.02, 1.06); g.save(); g.globalAlpha = tagA; g.translate(tx + tw / 2, ty + th / 2); g.rotate(-0.06);
  rrect(-tw / 2, -th / 2, tw, th, 16, CREAM, tagA, OUTL, 6);
  g.save(); g.beginPath(); g.roundRect(-tw / 2, -th / 2, tw, 46, [16, 16, 0, 0]); g.fillStyle = css(TAGRED); g.fill(); g.restore();
  text("HELLO", 0, -th / 2 + 24, 40, CREAM, "center", 900, tagA);
  text("ALEX", 0, 30, 64, INKD, "center", 900, tagA);
  g.restore(); g.restore();
}
function ear(T) {
  const [ex, ey] = [800, 850];
  g.save();
  smooth([[ex - 30, ey - 130], [ex + 40, ey - 150], [ex + 92, ey - 100], [ex + 96, ey - 10], [ex + 70, ey + 70], [ex + 50, ey + 130], [ex + 6, ey + 150], [ex - 34, ey + 120], [ex - 40, ey + 40], [ex - 56, ey - 50]], SKIN, OUTL, 9);
  // helix fold and concha
  g.strokeStyle = css(SKIN_D); g.lineWidth = 20; g.lineCap = "round"; g.beginPath(); g.moveTo(ex - 18, ey - 110); g.quadraticCurveTo(ex + 76, ey - 120, ex + 66, ey - 10); g.quadraticCurveTo(ex + 58, ey + 60, ex + 30, ey + 104); g.stroke();
  g.fillStyle = css([170, 80, 70]); g.beginPath(); g.ellipse(ex - 10, ey + 8, 34, 48, 0.1, 0, TAU2); g.fill();
  g.fillStyle = css([90, 30, 40]); g.beginPath(); g.ellipse(EAR[0], EAR[1], 15, 20, 0, 0, TAU2); g.fill();
  g.restore();
}
function eye(T) {
  const x = 516, y = 702, cl = eyeClosed(T), sp = surprise(T) * (1 - cl), h = lerp(17, 26, sp) * (1 - cl);
  const look = sp > 0.3 ? -8 : 0;
  // eyebrow (raises on surprise, twitches asleep on the name)
  const tw = win(T, NAME3, 17.4, 0.12);
  const by = 648 - 18 * sp - 12 * tw;
  line(476, by + 8, 556, by - 4, HAIR, 1, 12);
  if (cl > 0.5) { g.save(); g.strokeStyle = css(OUTL); g.lineWidth = 8; g.lineCap = "round"; g.beginPath(); g.moveTo(478, y); g.quadraticCurveTo(512, y + 16, 548, y); g.stroke(); g.restore(); return; }
  g.save(); g.beginPath(); g.moveTo(476, y); g.quadraticCurveTo(512, y - 2 * h, 550, y); g.quadraticCurveTo(512, y + 1.6 * h, 476, y); g.closePath();
  g.fillStyle = css(CREAM); g.fill(); g.strokeStyle = css(OUTL); g.lineWidth = 7; g.stroke(); g.clip();
  dot(500 + look, y + 1, 15, [52, 30, 24], 1); dot(496 + look, y - 4, 5, CREAM, 1);
  g.restore();
}
function hairBack() {
  smooth([[880, 560], [1000, 520], [1190, 560], [1200, 960], [1070, 940], [960, 760]], HAIR, OUTL, 9);
}
function lid(T) {   // the top of the hair, which lifts like a lid on "brain"
  const k = lidOpen(T); g.save();
  g.translate(1150, 360); g.rotate(1.15 * eout(k) - 0.08 * Math.sin(Math.PI * clamp(k * 1.2))); g.translate(120 * eout(k), -300 * eout(k)); g.translate(-1150, -360);
  smooth([[478, 590], [492, 450], [600, 318], [760, 248], [950, 250], [1120, 300], [1200, 420], [1200, 620], [1080, 700], [900, 706], [760, 690], [640, 650], [560, 620]], HAIR, OUTL, 10);
  // strands
  g.strokeStyle = css(HAIR_L); g.lineWidth = 12; g.lineCap = "round";
  [[560, 520, 660, 380, 820, 320], [640, 600, 760, 470, 960, 420], [780, 650, 900, 540, 1100, 520], [520, 470, 560, 380, 660, 330]].forEach(([a, b, c, d, e, f]) => { g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(c, d, e, f); g.stroke(); });
  g.restore();
}
function brain(T) {
  const k = lidOpen(T); if (k <= 0.01) return;
  g.save(); g.globalAlpha = clamp(k * 2);
  // skull cavity, then the brain
  g.fillStyle = css(CAV); g.beginPath(); g.ellipse(840, 560, 300, 210, 0, 0, TAU2); g.fill();
  const flashA = Math.max(win(T, 7.98, 8.7, 0.1), win(T, NAME2, 14.3, 0.08), 0.8 * win(T, NAME3, 17.3, 0.08));
  const gold = Math.max(win(T, NAME2, 14.6, 0.08), win(T, NAME3, 17.4, 0.08));
  const bc = mix(BRAIN, [255, 214, 120], gold * 0.6);
  smooth([[560, 560], [580, 450], [660, 380], [780, 350], [920, 352], [1050, 400], [1110, 500], [1110, 640], [1040, 720], [900, 742], [740, 736], [620, 700]], bc, BRAIN_D, 10);
  g.strokeStyle = css(BRAIN_D); g.lineWidth = 9; g.lineCap = "round";
  [[600, 520, 640, 470, 600, 430], [1080, 460, 1040, 520, 1090, 580], [640, 690, 700, 650, 760, 700], [960, 720, 1000, 680, 1060, 700], [700, 380, 740, 410, 800, 380], [900, 372, 950, 400, 1010, 390]].forEach(([a, b, c, d, e, f]) => { g.beginPath(); g.moveTo(a, b); g.quadraticCurveTo(c, d, e, f); g.stroke(); });
  // wires from the ear to the desk
  for (let i = 0; i < 5; i++) { const pts = []; for (let j = 0; j <= 16; j++) pts.push(wirePt(i, j / 16)); poly(pts, VOICES[i], 0.55 + 0.45 * clamp(fader(i, T)), 8); }
  // mixing desk
  rrect(624, 410, 382, 250, 26, DESK, 1, OUTL, 8);
  for (let i = 0; i < 5; i++) {
    const x = faderX(i), v = fader(i, T), y = lerp(SLOT_Y1, SLOT_Y0, clamp(v));
    rrect(x - 7, SLOT_Y0 - 6, 14, SLOT_Y1 - SLOT_Y0 + 12, 7, SLOT, 1);
    // level glow along the slot
    g.save(); g.globalAlpha = 0.55; g.fillStyle = css(VOICES[i]); g.fillRect(x - 5, y, 10, SLOT_Y1 + 6 - y); g.restore();
    rrect(x - 30, y - 16, 60, 32, 9, VOICES[i], 1, OUTL, 6);
    line(x - 20, y, x + 20, y, OUTL, 0.6, 5);
    // LED above: blinks while the voice is still "on"
    const led = 0.45 + 0.55 * Math.abs(Math.sin(T * 6 + i * 1.3));
    dot(x, 430, 9, VOICES[i], lerp(0.35, 1, led) * (0.4 + 0.6 * clamp(v + 0.3)));
  }
  if (flashA > 0.01) { g.globalCompositeOperation = "lighter"; soft(830, 540, 420, gold > 0.3 ? GOLDC : [255, 220, 240], 0.55 * flashA); g.globalCompositeOperation = "source-over"; }
  g.restore();
  // dots running up the wires (each bubble that reached the ear)
  const BB = bubblesAt(T - 0.0);
  if (k > 0.5) {
    SPK.forEach((S, i) => { const P = S.per(TOT()); for (let kk = -2; kk < 14; kk++) { const ta = S.off + kk * P + BD, u = (T - ta) / 0.7; if (u < 0 || u > 1) continue; const [x, y] = wirePt(S.col, eio(u)); dot(x, y, 12, VOICES[S.col], voiceVis(S.col, T) * (k - 0.5) * 2); soft(x, y, 40, VOICES[S.col], 0.4); } });
    GOLDS.forEach(G => { const ta = G[0] + G[1], u = (T - ta) / 0.45; if (u < 0 || u > 1 || G[2] === 1) return; const [x, y] = wirePt(4, eio(u)); dot(x, y, 16, GOLDC, 1); soft(x, y, 60, GOLDC, 0.6); });
  }
}
function rings(T) {   // a ring at the canal for every bubble that arrives: all the same size
  SPK.forEach(S => { const P = S.per(TOT()); for (let kk = -2; kk < 14; kk++) { const ta = S.off + kk * P + BD, u = (T - ta) / 0.6; if (u < 0 || u > 1) continue;
    g.save(); g.globalAlpha = (1 - u) * 0.8 * voiceVis(S.col, T); g.strokeStyle = css(VOICES[S.col]); g.lineWidth = 9; g.beginPath(); g.arc(EAR[0], EAR[1], 20 + 70 * eout(u), 0, TAU2); g.stroke(); g.restore(); } });
  GOLDS.forEach(G => { const ta = G[0] + G[1], u = (T - ta) / 0.6; if (u < 0 || u > 1) return;
    g.save(); g.globalAlpha = (1 - u) * 0.9; g.strokeStyle = css(GOLDC); g.lineWidth = 9; g.beginPath(); g.arc(EAR[0], EAR[1], 20 + 70 * eout(u), 0, TAU2); g.stroke(); g.restore(); });
}
function meter(T) {   // "every voice the same": five equal bars beside the ear, one shared level line
  const a = win(T, 4.92, 7.75, 0.08); if (a <= 0.01) return;
  const x0 = 896, y1 = 1050, bw = 30, sp = 34; rrect(x0 - 24, 690, 5 * sp + 44, 390, 24, DESK, a * 0.95, OUTL, 8);
  const bounce = 210 + 60 * Math.abs(Math.sin(T * 6.2));   // identical for every voice: none is louder
  for (let i = 0; i < 5; i++) {
    const gr = seg(T, 4.92 + i * 0.03, 5.07 + i * 0.03), h = bounce * gr;
    g.save(); g.globalAlpha = a; g.fillStyle = css(VOICES[i]); g.beginPath(); g.roundRect(x0 + i * sp, y1 - h, bw, h, 8); g.fill(); g.restore();
  }
  const lv = seg(T, 5.45, 5.75); if (lv > 0.01) { g.save(); g.setLineDash([22, 12]); line(x0 - 14, y1 - bounce - 14, x0 - 14 + (5 * sp + 28) * lv, y1 - bounce - 14, CREAM, a, 8); g.restore(); }
}
function zz(T) {
  const a = win(T, 15.8, 17.9, 0.3); if (a <= 0.01) return;
  for (let i = 0; i < 3; i++) { const u = ((T - 15.8) * 0.6 + i / 3) % 1; text("z", 430 - 60 * u + 20 * i, 520 - 200 * u, 56 + 20 * i, [200, 210, 255], "center", 900, a * Math.sin(Math.PI * u)); }
}
function burst(x, y, t0, T, col, n = 12, R = 190) {
  const u = (T - t0) / 0.6; if (u < 0 || u > 1) return;
  for (let i = 0; i < n; i++) { const an = TAU2 * i / n + 0.2, r0 = 50 + R * 0.4 * eout(u), r1 = 60 + R * eout(u); line(x + r0 * Math.cos(an), y + r0 * Math.sin(an), x + r1 * Math.cos(an), y + r1 * Math.sin(an), col, 1 - u, 12); }
}

// screen-space text (titles / labels), one slot at the top, one at a time
function topText(T) {
  const tA = Math.max(1 - seg(T, 3.6, 3.95), seg(T, 20.25, 20.6));
  if (tA > 0.01) plateT("Heard your name?", 540, 172, 84, CREAM, tA, 1);
  const lA = win(T, 4.15, 7.7, 0.2);
  if (lA > 0.01) { plateT("louder?", 540, 172, 92, [255, 150, 140], lA, 1); const st = seg(T, 4.53, 4.8); if (st > 0) line(540 - 190, 178, 540 - 190 + 380 * st, 166, [255, 120, 110], lA, 14); }
  const qA = seg(T, END_Q - 0.05, END_Q + 0.1) * (1 - seg(T, 20.1, 20.35));
  if (qA > 0.01) { const s = 0.7 + 0.3 * clamp(spring(T, END_Q - 0.05, 14, 0.45), 0, 1.2); plateT("Nickname?", 540, 182, 120, GOLDC, qA, s); }
}
function plateT(s, x, y, size, col, a, k) {
  g.save(); g.translate(x, y); g.scale(k, k); g.font = `900 ${size}px ${FONT}`; const w = g.measureText(s).width, h = size * 1.45;
  g.globalAlpha = a * 0.92; g.fillStyle = "rgba(30,10,46,1)"; g.beginPath(); g.roundRect(-w / 2 - size * 0.45, -h / 2, w + size * 0.9, h, h * 0.32); g.fill();
  g.restore(); g.save(); g.translate(x, y); g.scale(k, k); text(s, 0, size * 0.04, size, col, "center", 900, a); g.restore();
}

function draw(T) {
  g.setTransform(1, 0, 0, 1, 0, 0); clear(BGB);
  camSet(T);
  background(T);
  SPK.forEach((S, i) => guest(S, T, i));
  // the listener (turns a little toward the name)
  g.save(); g.translate(700, 1250); g.rotate(turnAt(T)); g.translate(-700, -1250);
  body(T);
  hairBack();
  smooth(headShape(), SKIN, OUTL, 10);
  // cheek blush and mouth
  soft(560, 860, 70, [255, 130, 140], 0.35);
  g.save(); g.strokeStyle = css([150, 60, 70]); g.lineWidth = 8; g.lineCap = "round"; g.beginPath(); g.moveTo(450, 935); g.quadraticCurveTo(470, 944 + 8 * surprise(T), 492, 936); g.stroke(); g.restore();
  eye(T);
  brain(T);
  ear(T);
  lid(T);
  g.restore();
  meter(T);
  rings(T);
  // bubbles in the room (drawn over everything: they travel to the ear)
  bubblesAt(T).forEach(([x, y, s, a, w, c]) => bubble(x, y, w, VOICES[c], s, a, false));
  GOLDS.forEach(G => { const q = goldAt(T, G); if (q) bubble(q[0], q[1], "ALEX!", GOLDC, q[2], q[3], true, G[2] === 1); });
  burst(360, 760, NAME1 - 0.05, T, GOLDC, 12, 220);
  burst(830, 540, 8.0, T, [255, 230, 250], 14, 300);
  burst(faderX(4), SLOT_Y0, NAME2 + 0.05, T, GOLDC, 12, 200);
  burst(faderX(4), SLOT_Y0, NAME3 + 0.02, T, GOLDC, 10, 150);
  zz(T);
  // sleep: the room goes dark around the head, the brain still glows
  const d = dimAt(T);
  if (d > 0.01) { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 0.3 * d; g.fillStyle = "rgb(8,4,24)"; g.fillRect(0, 0, W, H); g.globalAlpha = 1; camSet(T);
    if (win(T, NAME3, 17.4, 0.08) > 0.01) { g.globalCompositeOperation = "lighter"; soft(830, 540, 380, GOLDC, 0.5 * win(T, NAME3, 17.4, 0.08)); g.globalCompositeOperation = "source-over"; } }
  g.setTransform(1, 0, 0, 1, 0, 0);
  topText(T);
}
const SCENES = {}; ["hook", "guess", "reveal", "why", "sleep", "end"].forEach(id => { SCENES[id] = (t, T) => draw(T); });
