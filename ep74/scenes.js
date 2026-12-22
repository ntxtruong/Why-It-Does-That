// ep74: the Kohnstamm effect. One hero, one room, one timeline: hero(T) and camera(T) are the only sources of truth.
const S0 = Object.fromEntries(TL.scenes.map(s => [s.id, s.start])), LIME = "#d9ff5b", CORAL = "#ff6f59", END = TL.total;
const D = S0.door, HN = S0.hand, OU = S0.out, NV = S0.nerve, FL = S0.float, EN = S0.end;
const tPush = wordAt("door1", "push") + .12, tRelax = wordAt("out0", "relax") + .1, tFire = wordAt("nerve1", "shoulder"), tStop = wordAt("nerve0", "stopped") + .1, tWhy = wordAt("nerve2", "why"), tFloat = wordAt("float0", "arms"), t34 = wordAt("float1", "three"), tHer = wordAt("hook1", "her"), tTired = wordAt("hand0", "thirty"), tYours = wordAt("end0", "yours");
const HOLE = 262, TOP = -1140;

// ---------------------------------------------------------------- the set (drawn once)
const X0 = -1500, Y0 = -2400, WW = 3000, HH = 4200;
const grain = (x, y, w, h, n, c, a, k) => { for (let i = 0; i < n; i++) { g.globalAlpha = a * hash(i, k + 3); g.fillStyle = c; g.fillRect(x + hash(i, k) * w, y + hash(i, k + 1) * h, 2, 2 + 26 * hash(i, k + 2)); } g.globalAlpha = 1; };
const farRoom = layer(-700, -1500, 1400, 1700, .7, () => {       // the sunny room behind the door, out of focus
  g.fillStyle = lin(0, -1500, 0, -150, [0, "#ffbf85"], [.6, "#ffd9a0"], [1, "#ffcb92"]); g.fillRect(-700, -1500, 1400, 1400);
  g.fillStyle = lin(0, -150, 0, 200, [0, "#d98a5c"], [1, "#f3b27c"]); g.fillRect(-700, -150, 1400, 400);
  g.fillStyle = "#fffbe6"; g.fillRect(-190, -1060, 330, 560); pool(-20, -780, 520, 620, "#fff6cf", .9);
  g.fillStyle = "#f0a873"; g.fillRect(-34, -1060, 18, 560); g.fillRect(-190, -800, 330, 16);
  for (const [x, w] of [[-300, 120], [140, 120]]) for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? "#f58f74" : "#ffab8a"; g.fillRect(x + i * w / 6, -1110, w / 6 + 1, 780); }
  g.fillStyle = "#b5604f"; g.beginPath(); g.roundRect(-420, -330, 420, 210, 40); g.fill(); g.fillStyle = "#cf7a5e"; g.beginPath(); g.roundRect(-400, -250, 380, 110, 30); g.fill();
  g.fillStyle = "#3f8f6d"; for (let i = 0; i < 9; i++) { g.save(); g.translate(215, -330); g.rotate((i - 4) * .3); g.beginPath(); g.ellipse(0, -140, 26, 130, 0, 0, TAU); g.fill(); g.restore(); } g.fillStyle = "#8f4a4a"; g.fillRect(170, -340, 90, 190);
}, 9);
const wall = layer(X0, Y0, WW, HH, 1, () => {
  g.fillStyle = lin(0, Y0, 0, 0, [0, "#2b1757"], [.45, "#4a2c8a"], [1, "#5b379c"]); g.fillRect(X0, Y0, WW, -Y0);
  for (let x = X0; x < 1500; x += 120) { g.fillStyle = "rgba(255,220,255,.035)"; g.fillRect(x, Y0, 60, 2400); }
  grain(X0, Y0, WW, 2400, 5000, "#e8c8ff", .06, 1);
  // floor boards in perspective
  g.fillStyle = lin(0, 0, 0, 1500, [0, "#6b3a77"], [.3, "#5a2f70"], [1, "#331a55"]); g.fillRect(X0, 0, WW, 1800);
  for (let i = -22; i <= 22; i++) stroke([[i * 95, 0], [i * 330, 1800]], "#2d1550", 4, .55);
  for (let i = 0; i < 40; i++) { const r = 1 + Math.floor(hash(i, 6) * 8), y = 1500 * (hash(i, 5)) ** 1.8, k = Math.floor(hash(i, 7) * 40) - 20, f = x => x * 95 + (x * 330 - x * 95) * y / 1800; stroke([[f(k), y], [f(k + 1), y]], "#2d1550", 3, .5); }
  // skirting, picture, second picture, switch: simple props with a soft shadow each
  const box = (x, y, w, h, c, r = 6) => { g.save(); g.shadowColor = "rgba(20,5,45,.6)"; g.shadowBlur = 30; g.shadowOffsetX = x < 0 ? -12 : 12; g.shadowOffsetY = 18; g.fillStyle = c; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); g.restore(); };
  box(X0, -74, WW, 74, "#7a4fc0", 0); g.fillStyle = "#9c72dc"; g.fillRect(X0, -74, WW, 7);
  box(-760, -900, 300, 380, "#d8a65e"); g.fillStyle = "#ffe3bd"; g.fillRect(-738, -878, 256, 336); g.fillStyle = CORAL; g.beginPath(); g.arc(-610, -740, 74, 0, TAU); g.fill(); g.fillStyle = "#3a2470"; g.beginPath(); g.moveTo(-738, -542); g.lineTo(-738, -640); g.quadraticCurveTo(-640, -720, -560, -630); g.quadraticCurveTo(-520, -600, -482, -650); g.lineTo(-482, -542); g.fill();
  box(500, -960, 230, 230, "#efe0cc"); g.fillStyle = "#12a99c"; g.fillRect(518, -942, 194, 194); g.fillStyle = "#ffe28a"; g.beginPath(); g.arc(615, -845, 56, Math.PI, 0); g.fill();
  box(520, -640, 190, 260, "#3a2470"); g.fillStyle = "#ff9f7a"; g.fillRect(536, -624, 158, 228); g.fillStyle = "#fff0d8"; for (let i = 0; i < 4; i++) g.fillRect(556, -596 + i * 46, 118 - 24 * (i % 2), 16);
  box(398, -640, 52, 78, "#e9ddf6", 10); g.fillStyle = "#c3aee6"; g.fillRect(416, -620, 16, 36);
  // light leaking on the wall around the opening
  pool(0, -560, 760, 1000, "#ffb27a", .34);
  // casing with bevels, inner reveal
  g.save(); g.shadowColor = "rgba(20,5,45,.7)"; g.shadowBlur = 34; g.shadowOffsetY = 10; g.fillStyle = "#f0dfd2"; g.fillRect(-HOLE - 74, TOP - 78, 2 * HOLE + 148, -TOP + 80); g.restore();
  g.fillStyle = "#d9bfc4"; g.fillRect(-HOLE - 74, TOP - 78, 12, -TOP + 78); g.fillRect(HOLE + 62, TOP - 78, 12, -TOP + 78); g.fillStyle = "#fff6ea"; g.fillRect(-HOLE - 50, TOP - 54, 2 * HOLE + 100, 8); g.fillRect(-HOLE - 50, TOP - 54, 8, -TOP + 54); g.fillRect(HOLE + 42, TOP - 54, 8, -TOP + 54);
  g.fillStyle = "#c7a3b0"; g.fillRect(-HOLE - 74, -30, 74, 30); g.fillRect(HOLE, -30, 74, 30);
  g.clearRect(-HOLE, TOP, 2 * HOLE, -TOP);
  g.fillStyle = lin(-HOLE, 0, -HOLE + 26, 0, [0, "#ffd9ae"], [1, "#e2a27e"]); g.fillRect(-HOLE, TOP, 24, -TOP); g.fillStyle = lin(HOLE, 0, HOLE - 26, 0, [0, "#ffd9ae"], [1, "#e2a27e"]); g.fillRect(HOLE - 24, TOP, 24, -TOP); g.fillStyle = "#c98a72"; g.fillRect(-HOLE, TOP, 2 * HOLE, 24);
  // the light the doorway throws on the floor
  g.save(); g.filter = "blur(16px)"; g.globalCompositeOperation = "lighter"; g.fillStyle = lin(0, 0, 0, 1000, [0, "#ff9d5c", .75], [.5, "#ff8a5c", .32], [1, "#ff8a5c", 0]); g.beginPath(); g.moveTo(-HOLE, 0); g.lineTo(HOLE, 0); g.lineTo(720, 1000); g.lineTo(-720, 1000); g.fill(); g.restore();
  g.fillStyle = "#a55f55"; g.fillRect(-HOLE, -4, 2 * HOLE, 14);
});
const beam = layer(-900, TOP, 1800, 2200, .4, () => { g.fillStyle = lin(0, TOP, 0, 700, [0, "#ffc890", .3], [.6, "#ffb070", .16], [1, "#ffb070", 0]); g.beginPath(); g.moveTo(-HOLE, TOP); g.lineTo(HOLE, TOP); g.lineTo(640, 900); g.lineTo(-640, 900); g.fill(); }, 34);
const leaves = layer(-500, -900, 1000, 1000, .6, () => { for (let i = 0; i < 9; i++) { g.save(); g.rotate((i - 4) * .27); g.translate(0, -330 - 60 * hash(i)); g.fillStyle = lin(-70, 0, 70, 0, [0, "#160a35"], [1, i % 2 ? "#2f2a6b" : "#23205a"]); g.beginPath(); g.moveTo(0, 330); g.bezierCurveTo(-90, 120, -90, -120, 0, -330); g.bezierCurveTo(90, -120, 90, 120, 0, 330); g.fill(); stroke([[0, 320], [0, -300]], "#4c4390", 5, .6); g.restore(); } }, 9);

// ---------------------------------------------------------------- the hero
const armA = key([[-.9, 34], [.15, 62, "soft"], [.7, 60, "soft"], [1.7, 72, "soft"], [2.1, 70, "soft"], [3.1, 80, "soft"], [D - .12, 78, "soft"], [D + .5, 5, "io"], [tPush - .3, 6], [tPush - .1, 1, "soft"], [tPush + .16, 30.2, "in"], [OU, 30.2], [OU + .16, 27, "out"], [OU + .62, 3, "io"], [OU + 1, 8, "back"], [tFire, 7], [tFire + 1.2, 20, "soft"], [tWhy + .2, 27, "soft"], [FL, 34, "soft"], [FL + 1.35, 84, "io"], [FL + 1.9, 77, "soft"], [FL + 2.6, 80, "soft"], [EN, 78, "soft"], [EN + .7, 52, "io"], [END, 62, "soft"]]);
const pressing = T => seg(T, tPush + .1, tPush + .3) * (1 - seg(T, OU - .3, OU - .12));
const near = key([[0, 1], [D - .05, 1], [D + .55, 0, "io"], [OU + .1, 0], [OU + .95, 1, "io"], [END, 1]]);     // 0 = in the doorway, 1 = in front of it
function hero(T) {
  const a = armA(T), va = (armA(T) - armA(T - .1)) / .1, lag = clamp(va * .16, -16, 22), pr = pressing(T), n = near(T), tr = pr * wob(T * 26, 7);
  const walk = Math.max(pulse(T, OU + .08, .44), 0), walk2 = pulse(T, OU + .46, .44), back = pulse(T, D - .02, .3), back2 = pulse(T, D + .24, .32);
  const float = seg(T, 0, .01) * (1 - seg(T, D - .1, D)) + seg(T, tFire, tFire + .5), bobA = float * Math.sin(T * 2.6) * 1.6;
  const relax = seg(T, tRelax - .3, tRelax) * (1 - seg(T, tRelax, tRelax + .45));
  const arm = k => { const x = a + bobA * k * .7 + tr * .5; return pr > .5 ? { a: x, e: 2, w: x - 2 + tr } : { a: x, e: lerp(4, 14, float) * clamp(a / 40) + lag * .8 + (1 - float) * 3, w: lerp(0, 22, float) * clamp(a / 40) + lag * 1.3 }; };
  const loose = pulse(T, OU + .85, 1.1) * Math.sin(T * 17) * 5, L = arm(-1), R = arm(1); L.a += loose; R.a -= loose; L.e += loose * 1.6; R.e -= loose * 1.6; if (pr > 0 && pr <= .5) { for (const q of [L, R]) { q.e = lerp(q.e, 2, pr * 2); q.w = lerp(q.w, q.a - 2, pr * 2); } }
  const gx = key([[0, -1], [1.15, -1], [1.35, 1, "out"], [tHer - .25, 1], [tHer - .1, 0, "out"], [D + .2, 0], [tPush - .1, 0], [OU + .9, 0], [NV, 0], [FL + .5, 1, "out"], [FL + 1.5, 1], [FL + 1.7, -1, "out"], [t34 - .1, -1], [t34 + .15, 0, "out"], [EN + .5, 0], [END - .35, 0], [END - .1, -1, "out"]])(T);
  const yaw = key([[0, -.8], [1.2, -.8], [1.55, .8, "io"], [tHer - .25, .8], [tHer + .05, 0, "io"], [FL + .5, 0], [FL + .85, .8, "io"], [FL + 1.55, .8], [FL + 1.95, -.7, "io"], [t34 - .1, -.7], [t34 + .3, 0, "io"], [END - .4, 0], [END, -.8, "io"]])(T);
  const shock = Math.max(seg(T, -1, 0) * (1 - seg(T, tHer - .2, tHer)), seg(T, FL + .45, FL + .7, "back") * (1 - seg(T, t34, t34 + .3)), seg(T, END - .4, END - .05)), shy = Math.max(seg(T, tHer - .15, tHer + .1) * (1 - seg(T, D, D + .2)), 0), joy = seg(T, t34, t34 + .35) * (1 - seg(T, END - .45, END - .1));
  const calm = seg(T, OU + .5, OU + .9) * (1 - seg(T, FL + .3, FL + .5));
  return {
    x: 0, y: lerp(6, 150, n), s: lerp(1, 1.14, n), L, R, shrug: pr * (.55 + .06 * tr) + relax * .75 + shy * .7 * (1 - seg(T, tHer + .5, tHer + .8)) + float * .12, lean: wob(T * .9, 11) * .7 + tr * .25,
    stepL: walk + back * .5, stepR: walk2 + back2 * .5, bob: -12 * (walk + walk2 + back * .5 + back2 * .5) + pr * 5 - relax * 6 - 8 * hit(T, FL + .45, 5) + Math.sin(T * 2.2) * 1.8, sq: 1 - .022 * hit(T, tPush + .16, 8) - .015 * hit(T, OU + .92, 7),
    breath: Math.sin(T * 2.2) + relax * 3, yaw, pitch: -.35 * shock - relax * .8 + pr * .35, tilt: yaw * 3.5 + shy * 6 + joy * -4 + tr * .4 + wob(T * .8, 13) * 1.2, hairLag: (yaw - key([[0, -.8], [1.35, -.8], [1.75, .8, "io"], [tHer - .1, .8], [tHer + .25, 0, "io"], [FL + .65, 0], [FL + 1.05, .8, "io"], [FL + 1.7, .8], [FL + 2.15, -.7, "io"], [t34 + .1, -.7], [t34 + .5, 0, "io"], [END, 0]])(T)) * 5 + tr * 1.3 + 5 * hit(T, OU + .5, 5) * Math.sin(T * 14),
    curl: lerp(.35, .95, float) * (1 - pr) + pr * .05,
    face: { gx: gx * .85, gy: gx ? -.05 - .4 * clamp((a - 50) / 40) : 0, brow: shock * 1.1 + shy * .7 + joy * .5 - pr * .7 + relax * .5, tilt: pr * .8 - shy * .7 - shock * .75, lid: (1 + shock * .22 - pr * (.6 + .14 * Math.sin(T * 5)) - calm * .12 - relax * .5) * (shock > .5 || pr > .5 ? 1 : blink(T, 1)), open: shock * .85 * (1 - joy) + joy * .8, smile: .3 * (1 - shock) + joy * .75 - pr * .3 + shy * .3 - shock * .25, grit: pr, blush: .3 + pr * .7 * seg(T, tPush, HN) + joy * .3 + calm * .3, sweat: pr > .5 ? T * .8 : 0 },
  };
}

// ---------------------------------------------------------------- cameras for the room shots
const cam = T => {
  const h = hero(T), hand = jointWorld(h, armOf(h, 1).tip), sh = jointWorld(h, armOf(h, 1).s);
  const z = key([[0, 1.14], [2.9, 1.03, "soft"], [D - .1, 1.03, "soft"], [D + .55, 1.12, "io"], [tPush - .1, 1.2, "soft"], [tPush + .2, 1.3, "out"], [HN - .32, 1.38, "soft"], [HN, 3.4, "in"], [OU, 1.22], [OU + .95, 1.5, "io"], [NV - .2, 1.62, "soft"], [NV + .75, 2.3, "io"], [tFire - .1, 2.4, "soft"], [tFire + .25, 2.62, "out"], [tWhy - .25, 2.5, "soft"], [tWhy + .3, 2.15, "io"], [FL + .05, 2.0, "soft"], [FL + 1.45, 1.03, "io"], [t34 - .75, .98, "soft"], [t34 + .25, .56, "io"], [EN - .15, .53, "soft"], [EN + .75, 1.1, "io"], [END, 1.14, "soft"]])(T);
  const mid = [0, -700], door = [0, -590], jamb = [HOLE - 10, -505 + 0], bust = [62 * h.s, h.y - 775 * h.s], head = [30, h.y - 850 * h.s];
  const p = key([[0, [0, -735]], [2.9, [0, -700], "soft"], [D, [0, -690]], [D + .55, [0, -560], "io"], [tPush - .1, [0, -590]], [tPush + .2, [0, -640], "out"], [HN - .32, [0, -650], "soft"], [HN, jamb, "in"], [OU, [0, -620]], [OU + .95, [0, -655], "io"], [NV - .2, [0, -665], "soft"], [NV + .75, bust, "io"], [tWhy - .25, bust], [tWhy + .3, head, "io"], [FL + .05, [70, h.y - 800 * h.s], "soft"], [FL + .55, [hand[0] * .55, lerp(hand[1], h.y - 760 * h.s, .5)], "io"], [FL + 1.45, [0, -670], "io"], [t34 - .75, [0, -680], "soft"], [t34 + .25, [0, -180], "io"], [EN - .15, [0, -180]], [EN + .75, [0, -720], "io"], [END, [0, -735], "soft"]])(T);
  const r = key([[0, -1.5], [2.9, .8, "soft"], [D, 0, "io"], [tPush, 0], [HN - .1, 0], [HN, 3, "in"], [OU, 1.5], [OU + 1, 0, "io"], [NV + .75, -2, "io"], [FL, 1.5, "soft"], [FL + 1.4, 0, "io"], [EN + .75, 0], [END, -1.5, "soft"]])(T);
  return alive({ x: p[0], y: p[1], z, r, hy: -600 }, T, 4, 14 * hit(T, tPush + .16, 9) + 2.2 * pressing(T) * (T < HN) + 5 * hit(T, FL + 1.35, 9));
};
// curved light trails behind the hands while the arms move by themselves
function trails(T, sd, a, c = LIME) { if (a <= .01) return; const pts = Array.from({ length: 14 }, (_, k) => { const h = hero(T - k * .06); return jointWorld(h, armOf(h, sd).tip); }); a *= seg(Math.hypot(pts[0][0] - pts[13][0], pts[0][1] - pts[13][1]), 70, 170); if (a < .02) return; add(() => { g.fillStyle = col(c, a * .3); g.fill(tube(pts, [17, 9, .5], 3)); g.fillStyle = col("#fffbe0", a * .6); g.fill(tube(pts, [5, 3, .3], 3)); }); }
const friend = (T, i) => { const [k, x, y, s, up, d] = [["otis", -520, 440, 1.2, 1, 0], ["lena", 520, 450, 1.18, 1, .16], ["ken", 0, 830, 1.3, 0, .1]][i];
  const pop = seg(T, t34 - .75 + i * .1, t34 + .05 + i * .1, "out") * (1 - seg(T, EN - .1 + .05 * (2 - i), EN + .5, "in")), off = 1 - pop, a = up ? key([[t34 - .1 + d, 8], [t34 + 1.1 + d, 52 + 8 * i, "back"], [END, 50, "soft"]])(T) : 9 + 3 * Math.sin(T * 2), sg = up ? 0 : seg(T, t34 + 1.05, t34 + 1.35, "back") * (1 - .5 * seg(T, t34 + 1.9, t34 + 2.2)), va = clamp((T > t34 + d && T < t34 + d + .8 && up) ? 14 : 0), b = Math.sin(T * 2.4 + i * 2) * 1.6;
  return { k, a: pop, P: { x: x + [-620, 620, 0][i] * off, y: y + (i === 2 ? 1500 : 0) * off, s, L: up ? { a: a + b, e: 15, w: 20 } : { a: 9 + sg * 9, e: -sg * 26, w: -sg * 34 }, R: up ? { a: a - b, e: 15, w: 20 } : { a: 9 + sg * 9, e: -sg * 26, w: -sg * 34 }, shrug: sg, bob: b, sq: 1, curl: .8, tilt: up ? (i ? -5 : 5) : sg * 8, yaw: i === 0 ? .4 : -.5, hairLag: Math.sin(T * 3 + i) * 1.5,
    face: { gx: up ? (i ? -.6 : .6) : -.8, brow: up ? .9 : .4 + sg * .5, tilt: up ? 0 : -.6 * sg, open: up ? .8 * seg(T, t34 + d + .3, t34 + d + .6) : 0, smile: up ? .8 : -.35, lid: blink(T, i + 3), blush: .35 } } }; };

// ---------------------------------------------------------------- anatomy, drawn in the hero's own units (follows the arm)
const inside = (T, u) => (J, hx, hy) => {
  if (u <= .02) return; const A = J.R, L = (p, q, k) => [lerp(p[0], q[0], k), lerp(p[1], q[1], k)], fire = Math.max(1 - seg(T, tStop, tStop + .35), seg(T, tFire - .05, tFire + .25)), beat = fire * (.55 + .45 * Math.cos((T - tFire) * 9)), why = seg(T, tWhy - .1, tWhy + .3);
  g.save(); g.globalAlpha = u;
  // bones
  const bone = "#8f9be8", BO = { th: 9, ra: .3, lit: "#e6ebff" }; g.globalAlpha = u * .62;
  volume(tube([[14, -757], [48, -768], [90, -752]], [6, 5, 8], 5), bone, BO); volume(tube([[-14, -757], [-48, -768], [-90, -752]], [6, 5, 8], 5), bone, BO);
  for (let i = 0; i < 6; i++) volume(shape(p => p.roundRect(-13, -806 + i * 22, 26, 15, 6)), bone, { th: 7, ra: .3, lit: "#e6ebff" });
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) stroke(curve([[s * 12, -738 + i * 30], [s * 58, -736 + i * 32], [s * 70, -700 + i * 32], [s * 30, -690 + i * 34]], 6), bone, 7, .5);
  const top = [A.s[0] + 2, A.s[1] + 2]; volume(tube([top, L(top, A.el, .5), L(A.s, A.el, .97)], [15, 9, 13], 6), bone, BO); volume(tube([L(A.el, A.wr, .06), L(A.el, A.wr, .95)], [9, 7]), bone, BO);
  g.globalAlpha = u;
  // deltoid: a fan of fibres from collar bone and shoulder blade down to the middle of the upper arm; it shortens and swells when it fires
  const ins = L(A.s, A.el, .66 - .05 * beat), n = [Math.cos(0), 0], out = [Math.cos(A.R || 0), 0], dir = [A.el[0] - A.s[0], A.el[1] - A.s[1]], dl = Math.hypot(...dir), nx = dir[1] / dl, ny = -dir[0] / dl;
  glow(A.s[0] + 22, A.s[1] + 40, 150, CORAL, u * (.12 + .5 * beat));
  for (let i = 0; i < 9; i++) { const k = i / 8, o = [lerp(48, 108, k), lerp(-764, -738, k * k)], bul = lerp(-6, 44, k) + 12 * beat * k, m = L(o, ins, .5), pts = [o, [m[0] + nx * bul, m[1] + ny * bul], [ins[0] + nx * lerp(-3, 9, k), ins[1] + ny * lerp(-3, 9, k)]]; volume(tube(pts, [7, 10.5 + 2.5 * beat, 4], 8), mixc("#b93a4e", "#ff7a5e", clamp(.2 + .75 * beat + .2 * (i % 2))), { th: 9, lit: mixc("#ff9a8a", "#fff2b8", beat), la: .7, sa: .5, ra: .5 }); }
  // brain
  const by = -918, bp = shape(p => { p.moveTo(0, by + 44); p.bezierCurveTo(-34, by + 58, -78, by + 34, -70, by - 6); p.bezierCurveTo(-72, by - 50, -26, by - 66, 0, by - 52); p.bezierCurveTo(26, by - 66, 72, by - 50, 70, by - 6); p.bezierCurveTo(78, by + 34, 34, by + 58, 0, by + 44); });
  g.translate(hx, hy); glow(0, by, 170, "#ff9ad0", u * (.22 + .2 * fire + .25 * why * (.5 + .5 * Math.sin(T * 7))));
  volume(tube([[0, by + 34], [2, -846], [0, -812]], [17, 14, 11]), "#d977a8", { th: 12, ra: .3 }); volume(bp, "#f59ac0", { th: 26, lit: "#ffe3ee", la: .6, ra: .6 });
  g.save(); g.clip(bp); const gy = "#b14f86"; stroke([[0, by - 60], [0, by + 50]], gy, 5, .8);
  for (const s of [-1, 1]) [[[4, -36], [26, -44], [34, -28], [56, -34]], [[6, -12], [24, -20], [40, -4], [70, -14]], [[4, 12], [22, 4], [38, 20], [68, 10]], [[8, 34], [26, 24], [44, 38], [60, 28]]].forEach(q => stroke(curve(q.map(([a, b]) => [s * a, by + b]), 6), gy, 4.5, .75)); g.restore(); g.translate(-hx, -hy);
  // cord, then the nerve that serves the deltoid (leaves the neck, wraps round the shoulder)
  const cord = curve([[hx * .8, by + 46 + hy], [2, -848], [0, -800], [0, -778]], 10), nerve = [...cord, ...curve([[0, -778], [26, -772], [60, -748], [A.s[0] + 10, A.s[1] + 6], L(A.s, A.el, .3).map((v, i) => v + [nx, ny][i] * 24)], 12)];
  const live = lerp(.35, 1, fire); stroke([[0, -778], [0, -640]], "#ffe28a", 9, .35); stroke(nerve, "#5a4a1c", 13, .9); stroke(nerve, mixc("#c9a94a", "#fff3a0", live), 7);
  [[.55, .1], [.72, .22], [.86, -.1]].forEach(([k, d]) => { const p = nerve[Math.floor(k * (nerve.length - 1))]; stroke(curve([p, [p[0] + 14, p[1] + 16 + d * 40], [p[0] + 34, p[1] + 26 + d * 90]], 5), "#e6c65a", 3.5, .6); });
  // travelling signals
  if (fire > 0) add(() => { const N = nerve.length - 1; for (let i = 0; i < 5; i++) { const q = (T * 1.25 + i / 5) % 1, k = q * N, a = Math.floor(k), P = L(nerve[a], nerve[Math.min(N, a + 1)], k - a), f = fire * Math.min(1, q * 8, (1 - q) * 8 + .4); pool(P[0], P[1], 34, 34, LIME, f * .8); pool(P[0], P[1], 11, 11, "#ffffff", f); } });
  g.restore();
};
const xray = T => seg(T, NV + .1, NV + .85) * (1 - seg(T, FL + .02, FL + .6));

const C3 = typeof cut3d === "undefined" ? null : cut3d;         // cutaway3d.js, only loaded after tools/stage3d/build.js
function room(T) {
  if (C3 && C3.on(T) && C3.full(T)) return C3.draw(T);
  const face = T >= HN && T < OU, c = face ? alive({ x: -6, y: -800, z: lerp(2.6, 3.15, (T - tFace) / (OU - tFace)), r: lerp(2.5, -1, (T - tFace) / (OU - tFace)), hy: -600 }, T, 4, 2.5 * pressing(T)) : cam(T), h = hero(T), x = C3 ? 0 : xray(T), n = near(T), crowd = T > t34 - .8 && T < EN + .55 ? 1 : 0;
  setLight([-.55, -.83], mixc("#ffcf9a", "#7fd8ff", x), lerp(.8, .95, x));
  g.fillStyle = "#2a1250"; g.fillRect(0, 0, W, H);
  view(c, .82, () => blit(farRoom)); view(c, 1, () => blit(wall));
  view(c, 1, () => { add(() => blit(beam, .55 + .1 * Math.sin(T * 1.3))); });
  if (x > 0) { g.fillStyle = `rgba(14,10,46,${.86 * x})`; g.fillRect(0, 0, W, H); view(c, .9, () => { glow(80, -760, 620, "#3b57d8", .4 * x); dust(T, 22, -400, -1300, 900, 900, "#8fb4ff", .5 * x); }); }
  view(c, 1, () => {
    if (T < D + .6 || (T > tFire && x < .6)) { const a = (T < D + .6 ? 1 - seg(T, D + .3, D + .6) : seg(T, FL + .2, FL + .5)) * (1 - seg(T, EN, EN + .3) * .5); trails(T, -1, a); trails(T, 1, a); }
    if (x < 1) { g.globalAlpha = 1 - x; footShadow(h, n); g.globalAlpha = 1; }
    { const pr = pressing(T); if (pr > .02) for (const s of [-1, 1]) glow(s * (HOLE - 4), -400, 105 + 12 * Math.sin(T * 12), LIME, pr * .32); }
    figure({ ...h, inside: inside(T, x) }, { ...LOOKS.mai, x });
    if (crowd > 0) [0, 1, 2].map(i => friend(T, i)).forEach(q => { footShadow(q.P, .8); figure(q.P, LOOKS[q.k]); });
    // pressure where the hands meet the frame
    const pr = pressing(T); if (pr > .02) for (const s of [-1, 1]) { const y = -400; for (let i = 0; i < 3; i++) { const u = (T * 1.6 + i / 3) % 1, X = s * (HOLE + 22 + u * 56); stroke([[X, y - 26], [X + s * 20, y], [X, y + 26]], LIME, 11, pr * Math.sin(u * Math.PI)); } }
    if (x < 1) dust(T, 34, -620, -1250, 1240, 1700, "#ffe2b0", .75 * (1 - x));
  });
  // impact puffs off the frame
  if (T > tPush + .16 && T < tPush + .9) view(c, 1.02, () => { const u = (T - tPush - .16) / .74; for (let i = 0; i < 14; i++) { const s = i % 2 ? 1 : -1, r = 12 + 26 * hash(i, 4); pool(s * (HOLE - 14 - u * 90 * hash(i, 1)), -400 + (hash(i, 2) - .5) * 240 * (.4 + u) - 40 * u, r * (1 + u), r * (1 + u), "#fff0dc", .5 * (1 - u) ** 1.5); } });
  { const u = (T - tRelax - .1) / 1; if (u > 0 && u < 1) view(c, 1, () => { for (let i = 0; i < 7; i++) { const q = EASE.out(clamp(u * 1.15 - i * .03)); pool(h.x + 8 + (70 + 26 * hash(i, 1)) * q, h.y - 820 * h.s + (hash(i, 2) - .3) * 70 * q, 16 + 40 * q, 14 + 34 * q, "#fffaf0", .5 * (1 - u)); } }); }
  const lf = (1 - x) * seg(c.z, .8, 1); if (lf > 0) { const sw = Math.sin(T * .9) * .025; view(c, 1.55, () => { g.save(); g.translate(-560, 330); g.scale(.8, .8); g.rotate(sw + .3); blit(leaves, lf); g.restore(); g.save(); g.translate(650, -1370); g.scale(.62, .62); g.rotate(Math.PI + .5 - sw); blit(leaves, lf); g.restore(); }); g.globalAlpha = 1; }
  if (T > D - .1 && T < D + .5) { const u = pulse(T, D - .1, .6); add(() => { for (let i = 0; i < 18; i++) { const a = hash(i, 8) * TAU, r0 = 620 + 200 * hash(i, 9), r1 = r0 + 300 + 260 * u; stroke([[W / 2 + Math.cos(a) * r0, 900 + Math.sin(a) * r0 * 1.4], [W / 2 + Math.cos(a) * r1, 900 + Math.sin(a) * r1 * 1.4]], "#ffe6c0", 5, .3 * u); } }); }
  vignette(.5);
  if (C3 && C3.on(T)) C3.draw(T);
}

// ---------------------------------------------------------------- close-up: the back of the hand against the frame (screen units)
const closeBg = layer(-200, -200, 1480, 2320, .5, () => {
  g.fillStyle = lin(0, 0, 700, 0, [0, "#f5996c"], [.55, "#ffd091"], [1, "#ffe9bd"]); g.fillRect(-200, -200, 1480, 2320); pool(330, 620, 520, 760, "#fffbe0", .9); g.fillStyle = "#e07a63"; g.fillRect(-200, -200, 230, 2320); g.fillStyle = "#c8624f"; g.beginPath(); g.roundRect(-160, 1420, 640, 600, 90); g.fill(); g.fillStyle = "#4b9a72"; for (let i = 0; i < 6; i++) { g.save(); g.translate(60, 1500); g.rotate((i - 2) * .3); g.beginPath(); g.ellipse(0, -240, 46, 230, 0, 0, TAU); g.fill(); g.restore(); }
}, 30);
const JX = 662, jamb = layer(JX, -200, 640, 2320, 1, () => {
  g.fillStyle = lin(JX, 0, JX + 640, 0, [0, "#c98a72"], [.02, "#d9a082"], [.11, "#e6b99c"], [.12, "#a97784"], [.13, "#f1d9cd"], [.5, "#cfa9b4"], [.52, "#8d6aa8"], [1, "#5b3f92"]); g.fillRect(JX, -200, 640, 2320);
  for (let i = 0; i < 70; i++) { const x = JX + 6 + hash(i, 1) * 320, y = -200 + hash(i, 2) * 2300, l = 120 + 420 * hash(i, 3); stroke(curve([[x, y], [x + 5 * wob(i, 2), y + l * .5], [x + 3, y + l]], 5), i % 3 ? "#b98a8c" : "#fff4e4", 2.4, .22); }
  stroke([[JX + 84, -200], [JX + 84, 2100]], "#a97f8c", 5, .7); stroke([[JX + 332, -200], [JX + 332, 2100]], "#6d4b8c", 9, .7);
});
function closeup(T) {
  const t = T - HN, z = key([[0, 1.32], [.28, 1.06, "out"], [tFace - HN, 1.17, "soft"]])(t), tr = wob(T * 24, 3), leave = 0, sq = 1 + .02 * Math.sin(T * 9) + .06 * hit(t, 0, 7), px = 12 + 3 * tr - leave * 190, py = 2 * wob(T * 22, 5) + leave * 60;
  setLight([-.8, -.6], "#fff0c8", .8);
  g.fillStyle = "#f5b27e"; g.fillRect(0, 0, W, H); const C = d => { const k = 1 + (z - 1) * d; g.translate(600 + wob(T * .8, 1) * 6 * d + tr * 2.5 * d, 960 + wob(T * .7, 2) * 6 * d); g.scale(k, k); g.rotate((-1.6 + t * .5) * RAD); g.translate(-600, -960); };
  g.save(); C(.5); blit(closeBg); g.restore();
  g.save(); C(1); dust(T, 26, -100, 0, 800, 1900, "#fffbe0", .8); blit(jamb);
  // the hand's shadow and the pressure glow on the wood
  pool(JX + 40, 1010 + py, 120, 420, "#5a2a55", .6 * (1 - leave)); const gl = (.55 + .25 * Math.sin(T * 11)) * (1 - leave); add(() => { pool(JX + 8, 980, 200, 430, LIME, .3 * gl); });
  for (let i = 0; i < 4; i++) { const u = (T * 1.1 + i / 4) % 1, a = Math.sin(u * Math.PI) * (1 - leave) * .8; stroke(curve([[JX + 40 + u * 110, 800 - u * 60], [JX + 74 + u * 150, 980], [JX + 40 + u * 110, 1160 + u * 60]], 8), LIME, 13 * (1 - u * .5), a); }
  const sk = "#eba67f", O = { th: 40, sa: .5, la: .5, ra: .8 }, P = (x, y) => [x + px, y + py], cr = (q, w = 4, al = .5) => stroke(curve(q, 5), "#a14e4c", w, al);
  // fingers, far to near: they lie along the wood, tips a little curled
  const fin = (dx, len, w, d) => { const b = 985, pts = [P(618 - dx, b - 40), P(622 - dx, b + len * .36), P(616 - dx * 1.2, b + len * .68), P(602 - dx * 1.7, b + len)]; volume(tube(pts, [w * 1.05, w, w * .92, w * .72], 9), mixc(sk, "#8e3f52", d), O); for (const k of [1, 2]) { const q = pts[k]; cr([[q[0] - w * .85, q[1] - 5], [q[0] - w * .5, q[1] + 3], [q[0] - w * .2, q[1] - 2]]); } };
  fin(80, 262, 33, .36); fin(56, 326, 36, .25); fin(30, 372, 38, .13);
  // wrist, palm and index finger are one continuous shape: no joint rings
  const main = tube([P(440, 560), P(508, 700), P(560, 830), P(590, 950), P(616, 1060), P(626, 1150), P(624, 1240), P(612, 1332)], [80, 78, 92, 80, 50, 41, 39, 29], 12);
  volume(main, sk, { ...O, th: 54 }); g.save(); g.clip(main); pool(JX - 4, 960 + py, 26, 330, "#fff3d8", .55 * (1 - leave)); g.restore();       // skin pressed pale where it meets the wood
  cr([P(588, 1148), P(602, 1156), P(622, 1150)]); cr([P(588, 1238), P(602, 1246), P(620, 1240)]); cr([P(556, 1040), P(572, 1056), P(594, 1060)], 5, .4);
  // thumb with nail, relaxed in front of the palm; its base melts into the palm
  const th = tube([P(520, 770), P(462, 880), P(446, 1000), P(474, 1116)], [60, 48, 41, 30], 10); volume(th, sk, O);
  g.save(); g.clip(main); pool(...P(545, 790), 74, 92, sk, 1); pool(...P(540, 780), 60, 80, sk, 1); g.restore();
  const nail = shape(p => p.ellipse(...P(476, 1100), 17, 28, -.28, 0, TAU)); volume(nail, "#ffd6c4", { th: 14, lit: "#ffffff", la: .8 }); cr([P(420, 996), P(442, 1005), P(466, 998)], 5, .45);
  // sleeve comes in from the top left, ribbed cuff
  const slv = tube([P(150, 0), P(320, 320), P(446, 552)], [176, 142, 108], 10, 1, .3); volume(slv, "#12a99c", { th: 95 });
  const fd = "#0a5f6b"; g.save(); g.clip(slv); [[[150, 200], [250, 190], [330, 120]], [[230, 340], [320, 330], [400, 250]], [[330, 470], [390, 450], [440, 390]], [[300, 60], [360, 110], [440, 120]]].forEach(q => stroke(curve(q.map(p => P(...p)), 6), fd, 11, .38)); g.restore();
  const cuff = tube([P(424, 512), P(478, 612)], [116, 110], 5, .25, .25); volume(cuff, "#0f8f8d", { th: 46 }); g.save(); g.clip(cuff); for (let i = -7; i <= 7; i++) { const q = i * 16; stroke([P(424 + .88 * q - 8, 512 - .475 * q - 15), P(478 + .85 * q + 14, 612 - .46 * q + 26)], fd, 6, .45); } g.restore();
  g.restore();
  timer(T, 868, 560);
  vignette(.4);
}

// 30 s fast-forwarded; carries over the cut from the hand to the face
function timer(T, cx, cy) {
  const t = T - HN;  const t0 = tTired - HN - .1, u = clamp((t - t0) / (OU - HN - .42 - t0)), n = Math.ceil(30 * (1 - u)), a = seg(t, .25, .55, "back"); g.save(); g.translate(cx, cy); const k = .7 + .3 * a + .03 * hit(((1 - u) * 30) % 1, 0, 6); g.scale(k, k); g.globalAlpha = clamp(a);
  g.shadowColor = "rgba(24,8,52,.5)"; g.shadowBlur = 30; g.fillStyle = "#2a1250"; g.beginPath(); g.arc(0, 0, 148, 0, TAU); g.fill(); g.shadowColor = "transparent"; g.lineWidth = 20; g.lineCap = "round"; g.strokeStyle = "rgba(255,250,240,.16)"; g.beginPath(); g.arc(0, 0, 122, 0, TAU); g.stroke(); g.strokeStyle = LIME; g.beginPath(); g.arc(0, 0, 122, -Math.PI / 2, -Math.PI / 2 + TAU * Math.max(.002, 1 - u)); g.stroke();
  g.fillStyle = "#fffaf0"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `900 130px ${FONT}`; g.fillText(n, 0, -6); g.font = `800 40px ${FONT}`; g.fillStyle = LIME; g.fillText("sec", 0, 74); g.restore();
}
const tFace = tTired + .12;     // cut from the hand to the straining face
// ---------------------------------------------------------------- the film
function renderFrame(T) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
  const keys = ["nobody", "her", "doorway", "backs", "push", "thirty", "comfortable", "step", "relax", "stopped", "didn", "debated", "why", "float", "three", "four", "yours"];
  if (T >= HN && T < OU) { if (T < tFace) closeup(T); else { room(T); timer(T, 868, 440); } say(T, "hand0", [3, 3], { x: 540, y: 1484, lh: 1.0, size: 84, to: OU - .12, keys }); return; }
  room(T);
  say(T, "hook0", [3, 2], { x: 540, y: 330, size: 104, from: -1, to: wordAt("hook1", "not") - .04, all: true, keys });
  say(T, "hook1", [3], { x: 540, y: 400, size: 116, to: D + .05, keys });
  say(T, "door0", [2, 2], { x: 540, y: 1400, size: 98, to: tPush - .2, keys });
  say(T, "door1", [3, 3], { part: [0, 6], x: 540, y: 1440, size: 92, to: wordAt("door1", "into") - .05, keys });
  say(T, "door1", [3], { part: [6, 9], x: 540, y: 1480, size: 104, to: HN - .12, keys: ["frame"] });
  say(T, "out0", [2, 2], { x: 540, y: 1430, size: 104, to: NV + .02, keys });
  say(T, "nerve0", [3], { x: 540, y: 1470, size: 88, to: wordAt("nerve1", "your") - .06, keys });
  say(T, "nerve1", [2, 2], { x: 540, y: 1440, size: 88, to: tWhy - .1, keys });
  say(T, "nerve2", [1, 2], { x: 540, y: 1420, size: 92, to: FL - .02, keys });
  say(T, "float0", [2, 2], { x: 540, y: 1420, size: 104, to: t34 - .75, keys });
  say(T, "float1", [4, 4], { x: 540, y: 250, size: 92, to: EN - .1, keys });
  say(T, "end0", [2], { x: 540, y: 400, size: 132, to: END + 1, keys });
  { const u = seg(T, tPush + .5, tPush + .8, "back") * (1 - seg(T, HN - .4, HN - .2)); if (u > 0) { g.save(); g.globalAlpha = clamp(u); g.font = `800 44px ${FONT}`; g.textAlign = "center"; g.fillStyle = "#ffe3bd"; g.fillText("Sore shoulder? Skip this one.", 540, 170 - (1 - u) * 30); g.restore(); } }
  // labels in the cutaway
  const h = hero(T), c = cam(T), pt = (x, y) => { const p = jointWorld(h, [x, y]); return toScreen(c, p[0], p[1]); };
  if (T > NV + .7 && T < FL) { const m = C3 ? C3.muscle() : pt(128, -690), b = C3 ? C3.at([-46, 940, 40]) : pt(-40, -935); label(T, "deltoid", m[0], m[1], C3 ? 900 : 800, 930, tFire - .1, tWhy - .1, { size: 48 }); label(T, "brain", b[0], b[1], C3 ? Math.max(130, b[0] - 170) : 190, C3 ? Math.max(120, b[1] - 250) : 420, NV + .95, C3 ? tFire - .5 : tFire + .9, { size: 54 }); if (T > tWhy - .1) { const q = C3 ? C3.at([0, 925, 0]) : pt(0, -925), a = seg(T, tWhy - .05, tWhy + .3, "back"); g.save(); g.translate(q[0] + (C3 ? 290 : 235), q[1] - 200); g.rotate((8 + 5 * Math.sin(T * 5)) * RAD); g.scale(a, a); g.font = `900 260px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.shadowColor = "rgba(217,255,91,.6)"; g.shadowBlur = 40; g.fillStyle = LIME; g.fillText("?", 0, 0); g.restore(); } }
  const tg = Math.max(1 - seg(T, 2.3, 2.6), seg(T, EN + .5, EN + .8)); seriesTag("Try This On Yourself", "1", 240, 190, tg);
}
