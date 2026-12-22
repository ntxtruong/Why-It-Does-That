// ep74, every shot in Three.js. pose(T) and cam(T) are the only sources of truth; text, timer and light trails are crisp 2D on top.
const S0 = Object.fromEntries(TL.scenes.map(s => [s.id, s.start])), LIME = "#d9ff5b", END = TL.total, D = S0.door, HN = S0.hand, OU = S0.out, NV = S0.nerve, FL = S0.float, EN = S0.end;
const tPush = wordAt("door1", "push") + .12, tRelax = wordAt("out0", "relax") + .1, tFire = wordAt("nerve1", "shoulder"), tStop = wordAt("nerve0", "stopped") + .1, tWhy = wordAt("nerve2", "why"), t34 = wordAt("float1", "three"), tHer = wordAt("hook1", "her"), tTired = wordAt("hand0", "thirty"), tFace = tTired + .12;
const ZF = 240, A0 = 32.4;                                         // how far in front of the doorway she stands; arm angle that puts the hands on the frame
const st = toonStage(), RM = room3(st), MAI = person(st, LOOK3.mai, { hand: 1.7 }), PAL = ["otis", "lena", "ken"].map(k => person(st, LOOK3[k], { hand: 1.7 })), XR = xray3(st, LOOK3.mai);
{ const b = backdrop3(st), d = dust3(st, 110); XR.root.add(b); XR.root.add(d); }
const DUST = dust3(st, 60, [1500, 1500, 900], [0, 750, 250]); DUST.material.uniforms.uA = { value: .30 };

// ---------------------------------------------------------------- the hero
const armA = key([[-.9, 34], [.15, 60, "soft"], [.7, 58, "soft"], [1.7, 70, "soft"], [2.1, 68, "soft"], [3.1, 78, "soft"], [D - .12, 76, "soft"], [D + .5, 6, "io"], [tPush - .3, 7], [tPush - .1, 2, "soft"], [tPush + .16, A0, "in"], [OU, A0], [OU + .16, 27, "out"], [OU + .62, 4, "io"], [OU + 1, 9, "back"], [tFire, 8], [tFire + 1.2, 20, "soft"], [tWhy + .2, 27, "soft"], [FL, 34, "soft"], [FL + 1.35, 82, "io"], [FL + 1.9, 75, "soft"], [FL + 2.6, 78, "soft"], [EN - .01, 76, "soft"], [EN, 74], [EN + .6, 54, "io"], [END, 60, "soft"]]);
const pressing = T => seg(T, tPush + .1, tPush + .3) * (1 - seg(T, OU - .01, OU + .1));
const rootZ = key([[D - .08, ZF], [D + .6, 0, "soft"], [OU + .06, 0], [OU + 1.0, ZF, "soft"]]);
// planted feet: [start, end, from z, to z] for every step
const STEP = { R: [[D - .06, D + .16, ZF, 90], [D + .38, D + .6, 90, 0], [OU + .04, OU + .36, 0, 125], [OU + .72, OU + 1.0, 125, ZF]], L: [[D + .14, D + .4, ZF, 0], [OU + .36, OU + .74, 0, ZF]] };
const foot = (T, s) => { let z = ZF, y = 0, p = 0; for (const [a, b, u, v] of STEP[s]) { if (T >= b) z = v; else if (T >= a) { const q = (T - a) / (b - a); z = lerp(u, v, EASE.soft(q)); y = 44 * Math.sin(q * Math.PI); p = lerp(24, -16, q) * Math.sign(v - u) * Math.sin(q * Math.PI) ** .5; } } return [z - rootZ(T), y, p]; };
const stepping = T => Math.max(pulse(T, D - .08, .7), pulse(T, OU + .04, .98));
function hero(T) {
  const a = armA(T), va = clamp((armA(T) - armA(T - .1)) / .1, -160, 160), lag = clamp(va * .14, -14, 20), pr = pressing(T), tr = pr * wob(T * 22, 7), xr = seg(T, NV - .3, NV) * (1 - seg(T, FL + .6, FL + .9));
  const float = 1 - seg(T, D - .1, D + .1) + seg(T, tFire, tFire + .5), relax = seg(T, tRelax - .3, tRelax) * (1 - seg(T, tRelax, tRelax + .45));
  const w = stepping(T), sw = Math.sin((T - OU) * 9) * w * 7, bobA = float * Math.sin(T * 2.6) * 1.6, loose = pulse(T, OU + .9, .9) * Math.sin(T * 16) * 4;
  const arm = k => { const x = a + bobA * (k > 0 ? 1 : .6) + k * loose, e = lerp(5, 13, float) * clamp(a / 40) + lag * .7 + (1 - float) * 4, h = lerp(4, 22, float) * clamp(a / 40) + lag * 1.1; return { a: lerp(x, A0 + tr * .25, pr), e: lerp(e, 0, pr), w: lerp(h, A0 - 1.5 + tr * .25, pr), f: k * sw * (1 - pr) + 5 * (1 - pr) * (1 - xr) * (1 - clamp(a / 60)) }; };
  const G1 = [[0, -1], [1.15, -1], [1.35, 1, "out"], [tHer - .25, 1], [tHer - .1, 0, "out"], [D + .2, 0], [FL + .5, 0], [FL + .7, 1, "out"], [FL + 1.5, 1], [FL + 1.7, -1, "out"], [t34 - .1, -1], [t34 + .15, 0, "out"], [EN - .01, 0], [EN, 0], [END - .45, 0], [END - .2, -1, "out"]], gx = key(G1)(T), hy = key([[0, -24], [1.18, -24], [1.55, 24, "io"], [tHer - .22, 24], [tHer + .1, 0, "io"], [D + .6, 0], [tFace, 0], [FL + .52, 0], [FL + .9, 24, "io"], [FL + 1.55, 24], [FL + 1.95, -22, "io"], [t34 - .1, -22], [t34 + .3, 0, "io"], [EN - .01, 0], [EN, 0], [END - .45, 0], [END - .03, -24, "io"]])(T);
  const shock = Math.max(1 - seg(T, tHer - .2, tHer), seg(T, FL + .45, FL + .7, "back") * (1 - seg(T, t34, t34 + .3)), seg(T, END - .42, END - .05)), shy = seg(T, tHer - .15, tHer + .1) * (1 - seg(T, D, D + .2)), joy = seg(T, t34, t34 + .35) * (1 - seg(T, END - .45, END - .1)), calm = seg(T, OU + .5, OU + .9) * (1 - seg(T, FL + .3, FL + .5));
  return { x: 0, z: rootZ(T), bob: -5 - 16 * w * (.6 + .4 * Math.cos(T * 18)) - relax * 5 + pr * 2, breath: Math.sin(T * 2.2) * 1.2 + relax * 4, sway: (wob(T * .7, 11) * 4) * (1 - xr) * (1 - pr) + 7 * w * Math.sin(T * 9), feet: { R: foot(T, "R"), L: foot(T, "L") }, R: arm(1), L: arm(-1), curl: lerp(lerp(.55, .85, float), .02, pr),
    shrug: pr * (.42 + .05 * tr) + relax * .7 + shy * .7 * (1 - seg(T, tHer + .5, tHer + .8)) + shock * .15 * (1 - xr), yaw: hy * .22 * (1 - xr), pitch: (3 * w - relax * 3 - shock * 2) * (1 - xr), roll: tr * .3, hyaw: hy * .8 * (1 - xr) + tr * .5, hpitch: (4 * shock * 0 + (gx ? 5 * clamp((62 - a) / 40) - 2 : 0) + pr * 4 - relax * 7) * (1 - xr), htilt: (-hy * .16 + shy * -7 + joy * 4 * Math.sin(T * 3) + wob(T * .8, 13) * 1.4) * (1 - xr),
    face: { gx: gx * .9, gy: gx ? -.45 * clamp((66 - a) / 30) : 0, brow: shock * 1.1 + shy * .7 + joy * .6 - pr * .25 + relax * .5, btilt: pr * .35 - shy * .6 - shock * .5, lid: shock > .5 ? 1.18 : pr > .4 ? .80 + .08 * Math.sin(T * 5) : blink(T, 1) * (1 - relax) * (1 + shock * .2 - calm * .1), low: joy * .45 + pr * .4 + shy * .25, open: Math.max(shock * .8 * (1 - joy), joy * .75), smile: .45 * (1 - shock) + joy * .5 - pr * .45 + shy * .25 + calm * .15, w: 22 - shock * 7 * (1 - joy) + joy * 4 - pr * 5, press: pr, puff: pr * (.8 + .15 * Math.sin(T * 4)), blush: .32 + pr * .55 + joy * .3 } };
}

// ---------------------------------------------------------------- friends walk in, turn to us, and find out
function friend(T, i) {
  const [x0, x1, z, a, b, up, d] = [[-1080, -565, 470, t34 - .95, t34 - .05, 1, .05], [1080, 565, 470, t34 - .85, t34 + .02, 1, .2], [900, 0, 1080, t34 - .75, t34 + .35, 0, 0]][i], u = clamp((T - a) / (b - a)), s = EASE.out(u) * .5 + u * .5, dist = Math.abs(x1 - x0) * s, dir = Math.sign(x1 - x0), amp = 1 - seg(T, b - .22, b), t0 = b + .02 + d;
  const lift = up ? key([[t0, 7], [t0 + .95, 60 + 6 * i, "back"], [t0 + 1.8, 54 + 5 * i, "soft"], [EN, 58, "soft"]])(T) : 8, sg = up ? 0 : seg(T, t34 + 1.02, t34 + 1.3, "back") * (1 - .55 * seg(T, t34 + 1.75, t34 + 2.1)), va = up ? pulse(T, t0, .9) * 10 : 0, m = Math.sin(dist / 210 * Math.PI) * 26 * amp, b1 = Math.sin(T * 2.4 + i * 2) * 1.5, look = up ? seg(T, t0, t0 + .3) : 0, side = i ? 1 : -1;
  const arm = k => up ? { a: lift + k * b1, e: 10 * clamp(lift / 40) + va, w: 20 * clamp(lift / 40) + va, f: k * m } : { a: 8 + sg * 14, e: -sg * 30, w: -sg * 10, f: k * m * 1 + sg * 26, ef: sg * 38 };
  return { x: lerp(x0, x1, s), z, ry: dir * 84 * (1 - seg(T, b - .3, b + .06)), bob: -6 - 9 * amp * (1 + Math.cos(dist / 210 * TAU)) / 2 - 7 * pulse(T, t0 - .1, .3) * up, feet: gait(dist, 210, amp), R: arm(1), L: arm(-1), shrug: sg * .9, curl: up ? .8 : .5 - sg * .5, breath: b1 * .6, hyaw: up ? -side * 0 + side * 16 * look * (1 - seg(T, t0 + .9, t0 + 1.2)) : -12 + sg * 10, htilt: up ? 3 * Math.sin(T * 2.6 + i) : sg * -11, hpitch: up ? 0 : 3,
    face: { gx: up ? side * .9 * look * (1 - seg(T, t0 + .9, t0 + 1.2)) : -.8 * (1 - sg), gy: up ? -.3 * look * (1 - seg(T, t0 + .5, t0 + 1)) : .1, brow: up ? .3 + .8 * look : .3 + sg * .7, btilt: up ? -.2 : -.8 * sg, open: up ? .72 * seg(T, t0 + .25, t0 + .55) : 0, w: up ? 25 : 16, smile: up ? .9 : -.55 * seg(T, t34 + .5, t34 + .9) + .1, low: up ? .4 * seg(T, t0 + .9, t0 + 1.2) : 0, lid: blink(T, i + 3) * (up ? 1 : 1 - .15 * sg), blush: .35 } };
}

// ---------------------------------------------------------------- cameras. [target x, y, z, picture pixels per unit, yaw, pitch, roll]
const LG = k => k.map(([t, v, e]) => [t, [v[0], v[1], v[2], Math.log(v[3]), v[4], v[5], v[6]], e]);
const HOOK = [0, 690, 190, 1.13, -20, 2, -1.5];
const C1 = key(LG([[0, HOOK], [2.9, [0, 690, 200, 1.06, 9, 4, .6], "soft"], [D - .05, [0, 690, 200, 1.07, 11, 4, .4], "soft"], [D + .65, [0, 610, 0, 1.16, -20, 6, 0], "io"], [tPush - .1, [0, 600, 0, 1.24, -15, 5, 0], "soft"], [tPush + .2, [0, 640, 0, 1.40, -12, 4, 0], "out"], [HN - .32, [0, 650, 0, 1.5, -5, 3, 0], "soft"], [HN, [236, 452, 0, 4.0, -30, 6, 3], "in"]]));
const C2 = key(LG([[HN, [232, 452, 10, 3.7, -44, 9, 2]], [HN + .28, [234, 448, 10, 4.3, -40, 8, 1], "out"], [tFace, [236, 440, 10, 4.7, -30, 5, -1], "soft"]])), C3 = key(LG([[tFace, [0, 872, 40, 2.5, 20, 1, 2]], [OU, [0, 880, 40, 3.05, 7, 3, -1], "soft"]]));
const C4 = key(LG([[OU, [0, 560, 70, 1.12, 30, 1, 1.5]], [OU + 1.0, [0, 640, ZF, 1.45, 17, 3, 0], "io"], [NV - .2, [0, 680, ZF, 1.62, 9, 3, 0], "soft"], [NV + .62, [6, 830, ZF, 2.35, 0, 0, 0], "io"], [NV + .64, [6, 830, ZF, 2.35, 0, 0, 0]]]));
const C5 = key(LG([[FL, [24, 772, ZF, 2.3, 0, 0, 0]], [FL + .6, [130, 760, ZF, 1.75, -16, 4, 0], "io"], [FL + 1.45, [0, 680, ZF, 1.06, 8, 5, 0], "io"], [t34 - .85, [0, 680, ZF, 1.02, 14, 5, 0], "soft"], [t34 + .3, [0, 690, 540, .66, -5, 29, 0], "io"], [EN, [0, 690, 540, .69, 5, 27, 0], "soft"]])), C6 = key(LG([[EN, [0, 700, 190, .98, 16, 3, 1]], [END, HOOK, "soft"]]));
const camAt = T => T < HN ? C1(T) : T < tFace ? C2(T) : T < OU ? C3(T) : T < FL ? C4(T) : T < EN ? C5(T) : C6(T);
function aim(v, T, drift = 4, shake = 0) { st.look({ t: v.slice(0, 3), ppu: Math.exp(v[3]), yaw: v[4] + wob(T * .5, 5) * .25, pitch: v[5], roll: v[6], sx: wob(T * .7, 1) * drift + wob(T * 24, 3) * shake, sy: wob(T * .6, 2) * drift + wob(T * 24, 4) * shake }); }

// ---------------------------------------------------------------- the cutaway: brain -> nerve -> deltoid
const near3 = tFire - .12, IN0 = NV + .06, IN1 = NV + .62, OUT0 = FL + .02, OUT1 = FL + .58;
const X1 = key(LG([[NV, C4(NV).map((v, i) => i === 3 ? Math.exp(v) : v)], [IN1, [6, 830, ZF, 2.35, 0, 0, 0], "io"], [tStop + .55, [14, 850, ZF, 2.75, -24, 9, -3], "soft"], [near3 + .1, [98, 690, ZF - 4, 3.75, 16, 7, 3], "io"], [near3 + .5, [98, 690, ZF - 4, 4.1, 36, 6, 3], "out"], [tWhy - .25, [94, 692, ZF - 4, 3.85, 50, 11, 2], "soft"], [tWhy + .55, [24, 830, ZF, 2.3, 14, 2, -2], "io"], [FL - .3, [16, 800, ZF, 2.15, 2, 1, 0], "soft"], [FL, [24, 772, ZF, 2.3, 0, 0, 0], "soft"]]));
const beatAt = T => { const te = T - U3.uTravel.value, r = U3.uRate.value, on = Math.max(1 - seg(te, tStop - .02, tStop + .1), seg(te, tFire - U3.uTravel.value - .05, tFire - U3.uTravel.value + .06)), ph = ((te * r) % 1 + 1) % 1; return { on, kick: on * Math.exp(-ph * 3.2) }; };
function cutaway(T, h) {
  XR.show(true); RM.show(false); MAI.show(false); PAL.forEach(p => p.show(false)); DUST.visible = false; st.toon = false; XR.sync(MAI, h); const v = T < NV + .62 ? C4(T) : T < FL ? X1(T) : C5(T), hold = beatAt(T); aim(v, T);
  U3.uT.value = T; U3.uE.value.set(tStop, tFire - U3.uTravel.value - .02, 1e4, 1e4); U3.uFire.value = .36 * hold.on + .16 * hold.kick; U3.uSwell.value = .36 * hold.on + .20 * hold.kick;
  const ph = ((T * U3.uRate.value) % 1 + 1) % 1, on = Math.max(1 - seg(T, tStop - .05, tStop + .12), seg(T, tFire - U3.uTravel.value - .1, tFire - U3.uTravel.value)); U3.uHot.value = on * (.30 + .75 * Math.exp(-ph * 3)) * (1 + .5 * seg(T, tWhy - .1, tWhy + .3));
  Object.assign(st.comp.range, { value: lerp(420, 170, seg(st.dist, 1500, 800)) }); st.comp.vig.value = .5; st.comp.bloom.value = .42; st.comp.wipe.value = T < FL ? seg(T, IN0, IN1, "lin") : 1 - seg(T, OUT0, OUT1, "lin"); st.draw(); st.comp.wipe.value = 1;
}
const at3 = p => st.project([p[0], p[1], p[2] + ZF]);
const muscle = () => { const p = psiPt(52, 34, 32 * RAD), a = U3.uPR.value.x, x = p[0] - RIG3.S[0], y = p[1] - RIG3.S[1]; return at3([RIG3.S[0] + x * Math.cos(a) - y * Math.sin(a), RIG3.S[1] + x * Math.sin(a) + y * Math.cos(a), p[2]]); };

// ---------------------------------------------------------------- the room
function trails(T, a) { if (a <= .02) return; const N = 12; for (const s of ["R", "L"]) { const pts = []; for (let k = 0; k < N; k++) { MAI.pose(hero(T - k * .06)); pts.push(st.project(MAI.tip(s))); } const len = Math.hypot(pts[0][0] - pts[N - 1][0], pts[0][1] - pts[N - 1][1]), q = a * seg(len, 70, 170); if (q > .02) add(() => { g.fillStyle = col(LIME, q * .26); g.fill(tube(pts, [15, 8, .5], 3)); g.fillStyle = col("#fffbe0", q * .5); g.fill(tube(pts, [5, 3, .3], 3)); }); } }
function room(T, h) {
  XR.show(false); RM.show(true); MAI.show(true); DUST.visible = true; st.toon = true; UW.uTime.value = T; U3.uT.value = T; const crowd = T > t34 - .95 && T < EN; PAL.forEach((p, i) => { p.show(crowd); if (crowd) p.pose(friend(T, i)); });
  const v = camAt(T), ppu = Math.exp(v[3]); aim(v, T, 4, 14 * hit(T, tPush + .16, 9) + 2 * pressing(T) + 5 * hit(T, FL + 1.35, 9));
  st.sun = { at: [v[0], v[1], v[2]], half: clamp(1250 / ppu, 420, 1900), soft: lerp(7, 15, seg(1 / ppu, .2, 1)) }; st.comp.range.value = ppu > 2 ? 210 : ppu < .9 ? 1500 : 620; st.comp.vig.value = .22; st.comp.bloom.value = .24; st.draw();
  // force marks where the hands meet the frame
  const pr = pressing(T); if (pr > .02 && T < tFace) for (const s of ["R", "L"]) { const k = s === "R" ? 1 : -1, big = T >= HN; if (big && k < 0) continue; for (let i = 0; i < 3; i++) { const u = (T * 1.5 + i / 3) % 1, al = pr * Math.sin(u * Math.PI), X = 278 + u * (big ? 34 : 70), hh = big ? 22 + 16 * u : 30, P = [[X, 440 - hh, 46], [X + (big ? 7 : 15), 440, 46], [X, 440 + hh, 46]].map(([x, y, z]) => st.project([k * x, y, z])); stroke(curve(P, 6), LIME, big ? 13 : 10, al); } }
  if (T > tPush + .16 && T < tPush + .8) { const u = (T - tPush - .16) / .64; for (let i = 0; i < 14; i++) { const s = i % 2 ? 1 : -1, [x, y] = st.project([s * (250 - u * 70 * hash(i, 1)), 440 + (hash(i, 2) - .5) * 200 * (.4 + u) + 40 * u, 40]), r = (12 + 20 * hash(i, 4)) * (1 + u); pool(x, y, r, r, "#fff0dc", .5 * (1 - u) ** 1.5); } }
  { const u = (T - tRelax - .1) / 1; if (u > 0 && u < 1) for (let i = 0; i < 7; i++) { const q = EASE.out(clamp(u * 1.15 - i * .03)), [x, y] = MAI.world(BN.head, [0, 830, 100]).reduce((a, c, k) => (a[k] = c, a), []).slice(0, 2), p = st.project([x + 20 + (60 + 22 * hash(i, 1)) * q, y + (.3 - hash(i, 2)) * 60 * q, rootZ(T) + 130]); pool(p[0], p[1], (12 + 32 * q) * ppu, (10 + 26 * q) * ppu, "#fffaf0", .42 * (1 - u) * clamp(u * 5 - .4)); } }
  const ta = T < D + .3 ? 0 : seg(T, FL + .4, FL + .7) * (1 - seg(T, t34 - .8, t34 - .4)); if (ta > 0 && T < EN) { trails(T, ta); MAI.pose(h); }
}
// 30 s fast-forwarded; carries over the cut from the hand to the face
function timer(T, cx, cy) {
  const t = T - HN, t0 = tTired - HN - .1, u = clamp((t - t0) / (OU - HN - .42 - t0)), n = Math.ceil(30 * (1 - u)), a = seg(t, .25, .55, "back"); g.save(); g.translate(cx, cy); const k = .7 + .3 * a + .03 * hit(((1 - u) * 30) % 1, 0, 6); g.scale(k, k); g.globalAlpha = clamp(a);
  g.shadowColor = "rgba(24,8,52,.5)"; g.shadowBlur = 30; g.fillStyle = "#2a1250"; g.beginPath(); g.arc(0, 0, 148, 0, TAU); g.fill(); g.shadowColor = "transparent"; g.lineWidth = 20; g.lineCap = "round"; g.strokeStyle = "rgba(255,250,240,.16)"; g.beginPath(); g.arc(0, 0, 122, 0, TAU); g.stroke(); g.strokeStyle = LIME; g.beginPath(); g.arc(0, 0, 122, -Math.PI / 2, -Math.PI / 2 + TAU * Math.max(.002, 1 - u)); g.stroke();
  g.fillStyle = "#fffaf0"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = `900 130px ${FONT}`; g.fillText(n, 0, -6); g.font = `800 40px ${FONT}`; g.fillStyle = LIME; g.fillText("sec", 0, 74); g.restore();
}
// ---------------------------------------------------------------- the film
function renderFrame(T) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; const h = hero(T); MAI.pose(h);
  const cut = T > IN0 && T < OUT1; if (!(T >= IN1 && T <= OUT0)) room(T, h); if (cut) cutaway(T, h);
  const keys = ["nobody", "her", "doorway", "backs", "push", "thirty", "comfortable", "step", "relax", "stopped", "didn", "debated", "why", "float", "three", "four", "yours"];
  if (T >= HN && T < OU) { timer(T, 868, T < tFace ? 560 : 400); say(T, "hand0", [3, 3], { x: 540, y: 1484, lh: 1.0, size: 84, to: OU - .12, keys }); return; }
  say(T, "hook0", [3, 2], { x: 540, y: 320, size: 104, from: -1, to: wordAt("hook1", "not") - .04, all: true, keys });
  say(T, "hook1", [3], { x: 540, y: 380, size: 116, to: D + .05, keys });
  say(T, "door0", [2, 2], { x: 540, y: 1400, size: 98, to: tPush - .2, keys });
  say(T, "door1", [3, 3], { part: [0, 6], x: 540, y: 1440, size: 92, to: wordAt("door1", "into") - .05, keys });
  say(T, "door1", [3], { part: [6, 9], x: 540, y: 1480, size: 104, to: HN - .12, keys: ["frame"] });
  say(T, "out0", [2, 2], { x: 540, y: 1430, size: 104, to: NV + .02, keys });
  say(T, "nerve0", [3], { x: 540, y: 1470, size: 88, to: wordAt("nerve1", "your") - .06, keys });
  say(T, "nerve1", [2, 2], { x: 540, y: 1440, size: 88, to: tWhy - .1, keys });
  say(T, "nerve2", [1, 2], { x: 540, y: 1420, size: 92, to: FL - .02, keys });
  say(T, "float0", [2, 2], { x: 540, y: 1420, size: 104, to: t34 - .75, keys });
  say(T, "float1", [4, 4], { x: 540, y: 250, size: 92, to: EN - .02, keys });
  say(T, "end0", [2], { x: 540, y: 380, size: 132, to: END + 1, keys });
  { const u = seg(T, tPush + .5, tPush + .8, "back") * (1 - seg(T, HN - .4, HN - .2)); if (u > 0) { g.save(); g.globalAlpha = clamp(u); g.font = `800 48px ${FONT}`; g.textAlign = "center"; g.lineJoin = "round"; g.lineWidth = 9; g.strokeStyle = "rgba(35,14,72,.85)"; g.strokeText("Sore shoulder? Skip this one.", 540, 170 - (1 - u) * 30); g.fillStyle = "#ffe3bd"; g.fillText("Sore shoulder? Skip this one.", 540, 170 - (1 - u) * 30); g.restore(); } }
  if (T > NV + .7 && T < FL) { const m = muscle(), b = at3([-52, 975, 60]); label(T, "deltoid", m[0], m[1], 880, 880, tFire - .1, tWhy - .1, { size: 54 }); label(T, "brain", b[0], b[1], Math.max(130, b[0] - 200), Math.max(150, b[1] - 270), NV + .95, tFire - .5, { size: 58 });
    if (T > tWhy - .1) { const q = at3([0, 925, 0]), a = seg(T, tWhy - .05, tWhy + .3, "back"); g.save(); g.translate(Math.min(q[0] + 360, 930), Math.max(q[1] - 230, 230)); g.rotate((8 + 5 * Math.sin(T * 5)) * RAD); g.scale(a, a); g.font = `900 260px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.shadowColor = "rgba(217,255,91,.6)"; g.shadowBlur = 40; g.fillStyle = LIME; g.fillText("?", 0, 0); g.restore(); } }
  seriesTag("Try This On Yourself", "1", 240, 180, Math.max(1 - seg(T, 2.3, 2.6), seg(T, EN + .5, EN + .8)));
}
st.look({ t: [0, 700, 0], ppu: 1 }); XR.show(true); st.render(); XR.show(false);          // compile every shader once while the page loads
