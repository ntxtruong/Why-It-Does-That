// ep74, every shot in Three.js. pose(T) and cam(T) are the only sources of truth; text, timer and light trails are crisp 2D on top.
const S0 = Object.fromEntries(TL.scenes.map(s => [s.id, s.start])), LIME = "#d9ff5b", END = TL.total, D = S0.door, HN = S0.hand, OU = S0.out, NV = S0.nerve, FL = S0.float, CR = S0.crowd, EN = S0.end;
const tPush = wordAt("door1", "push") + .12, tRelax = wordAt("out0", "relax") + .1, tFire = wordAt("nerve1", "shoulder"), tStop = wordAt("nerve0", "stopped") + .1, tWhy = wordAt("nerve2", "why"), t34 = wordAt("crowd0", "three"), tHer = wordAt("hook1", "her"), tTired = wordAt("hand0", "thirty"), tBack = wordAt("door1", "backs") + .02, tCard = HN + TL.scenes.find(s => s.id === "hand").beats[0].end + .12, tFace = tCard, cardOut = OU - .16, tRise = FL - .35;   // the 30 s race by on the clock, over the shot
const ZF = 240, A0 = 32.4;                                         // how far in front of the doorway she stands; arm angle that puts the hands on the frame
const st = toonStage(), RM = room3(st), MAI = personV3(st, LOOK3.mai), PAL = ["otis", "lena", "ken"].map(k => personV3(st, LOOK3[k])), XR = xray3(st, LOOK3.mai);
{ const b = backdrop3(st), d = dust3(st, 110); XR.root.add(b); XR.root.add(d); }
const DUST = dust3(st, 60, [1500, 1500, 900], [0, 750, 250]); DUST.material.uniforms.uA = { value: .30 };

// ---------------------------------------------------------------- the hero
const armA = key([[-1, 74], [-.3, 73], [0, 77, 'soft'], [.75, 91, 'soft'], [1.6, 78, 'soft'], [2.5, 88, 'soft'], [3.2, 80, 'soft'], [D - .12, 76, 'soft'], [D + .5, 6, 'io'], [tPush - .3, 7], [tPush - .1, 2, 'soft'], [tPush + .16, A0, 'in'], [OU, A0], [OU + .16, 27, 'out'], [OU + .62, 4, 'io'], [OU + 1, 9, 'back'], [tRise, 8], [FL + .5, 34, 'soft'], [FL + 1.5, 80, 'soft'], [FL + 2.1, 73, 'soft'], [NV + .4, 77, 'soft'], [NV + 3, 73, 'soft'], [CR, 77, 'soft'], [EN - .01, 76, 'soft'], [EN, 74], [EN + .55, 84, 'soft'], [END - .3, 73, 'soft'], [END, 77, 'soft'], [END + .75, 91, 'soft']]);
const pressing = T => seg(T, tPush + .1, tPush + .3) * (1 - seg(T, OU - .01, OU + .1));
const rootZ = key([[D - .08, ZF], [D + .6, 0, "soft"], [OU + .06, 0], [OU + 1.0, ZF, "soft"]]);
const heroWalk = stroll(t => ({ x: 0, z: rootZ(t), ry: 0 }), { cadence: 1.45, phase: .1, stand: 54, weight: () => 0 });
const stepping = T => Math.max(pulse(T, D - .08, .7), pulse(T, OU + .04, .98));
function hero(T) {
  const a = armA(T), va = clamp((armA(T) - armA(T - .1)) / .1, -160, 160), lag = clamp(va * .14, -14, 20), pr = pressing(T), tr = pr * wob(T * 22, 7), xr = seg(T, NV - .4, NV) * (1 - seg(T, CR - .3, CR));
  const float = 1 - seg(T, D - .1, D + .1) + seg(T, tRise, tRise + .5), relax = seg(T, tRelax - .3, tRelax) * (1 - seg(T, tRelax, tRelax + .45));
  const w = stepping(T), sw = Math.sin((T - OU) * 9) * w * 7, bobA = float * Math.sin(T * 2.6) * 1.6, loose = pulse(T, OU + .9, .9) * Math.sin(T * 16) * 4;
  const arm = k => { const x = a + bobA * (k > 0 ? 1 : .6) + k * loose, e = lerp(5, 13, float) * clamp(a / 40) + lag * .7 + (1 - float) * 4, h = lerp(4, 22, float) * clamp(a / 40) + lag * 1.1; return { a: lerp(x, A0 + tr * .25, pr), e: lerp(e, 0, pr), w: lerp(h, 0, pr), wf: -28 * pr, b: 12 * (1 - pr) * (1 - clamp(a / 60)) * (1 - xr), pr: lerp(-34 * (1 - clamp(a / 50)) * (1 - xr), -84, pr), f: k * sw * (1 - pr) + 5 * (1 - pr) * (1 - xr) * (1 - clamp(a / 60)) }; };
  // she looks at one hand, then the other, then at us
  const G1 = [[0, -1], [.95, -1], [1.15, 1, "out"], [tHer - .25, 1], [tHer - .1, 0, "out"], [D + .2, 0], [tRise + .3, 0], [tRise + .5, 1, "out"], [FL + 1.3, 1], [FL + 1.5, -1, "out"], [NV - .5, -1], [NV - .25, 0, "out"], [END - .7, 0], [END - .45, -1, "out"], [END, -1]], gx = key(G1)(T), hy = key([[0, -26], [.98, -26], [1.35, 24, "io"], [tHer - .22, 24], [tHer + .1, 0, "io"], [tRise + .3, 0], [tRise + .7, 24, "io"], [FL + 1.35, 24], [FL + 1.75, -22, "io"], [NV - .5, -22], [NV - .1, 0, "io"], [END - .7, 0], [END - .3, -26, "io"], [END, -26]])(T);
  const shock = Math.max(1 - seg(T, tHer - .2, tHer), seg(T, FL + .2, FL + .5, "back") * (1 - seg(T, NV - .4, NV - .1)), seg(T, END - .45, END - .1)), shy = seg(T, tHer - .15, tHer + .1) * (1 - seg(T, D, D + .2)), joy = seg(T, t34, t34 + .35) * (1 - seg(T, END - .5, END - .15)), calm = seg(T, OU + .5, OU + .9) * (1 - seg(T, FL + .1, FL + .3));
  const WK = heroWalk(T), wk = 1 - pr;
  return { x: 0, z: rootZ(T), feetW: WK.feetW, hy: WK.hy * wk, hr: WK.hr * wk, bob: WK.bob * .7 - 5 - 5 * w - relax * 5 + pr * 2, breath: Math.sin(T * 2.2) * 1.2 + relax * 4, sway: (wob(T * .7, 11) * 4) * (1 - xr) * (1 - pr) + 7 * w * Math.sin(T * 9), R: arm(1), L: arm(-1), curl: lerp(lerp(.55, .85, float), .02, pr),
    shrug: pr * (.42 + .05 * tr) + relax * .7 + shy * .7 * (1 - seg(T, tHer + .5, tHer + .8)) + shock * .15 * (1 - xr), yaw: hy * .22 * (1 - xr), pitch: (3 * w - relax * 3 - shock * 2) * (1 - xr), roll: tr * .3, hyaw: hy * .8 * (1 - xr) + tr * .5, hpitch: (4 * shock * 0 + (gx ? 15 * clamp((66 - a) / 50) - 2 : 0) + pr * 4 - relax * 7) * (1 - xr), htilt: (-hy * .16 + shy * -7 + joy * 4 * Math.sin(T * 3) + wob(T * .8, 13) * 1.4) * (1 - xr),
    face: { gx: gx * .9, gy: gx ? -.75 * clamp((66 - a) / 45) : 0, brow: shock * 1.1 + shy * .7 + joy * .6 + relax * .5, btilt: -shy * .6 - shock * .5, lid: pr > .4 ? .97 + .05 * Math.sin(T * 5) : shock > .5 ? 1.18 : blink(T, 1) * (1 - relax) * (1 + shock * .2 - calm * .1), low: joy * .45 + pr * .4 + shy * .25, open: Math.max(shock * .8 * (1 - joy), joy * .75), smile: .45 * (1 - shock) + joy * .5 + shy * .25 + calm * .15 - pr * .5, w: 22 - shock * 7 * (1 - joy) + joy * 4 , grit: pr * .3, squeeze: pr * (.5 + .2 * Math.sin(T * 4)), furrow: 0, worry: pr * .3, puff: pr * .5, blush: .32 + pr * .5 + joy * .3 } };
}

// ---------------------------------------------------------------- friends walk in, turn to us, and find out
const FW = [[-1080, -565, 470, t34 - .95, t34 - .05], [1080, 565, 470, t34 - .85, t34 + .02], [900, 0, 1080, t34 - .75, t34 + .35]].map(([x0, x1, z, a, b], i) => { const dir = Math.sign(x1 - x0), D0 = Math.abs(x1 - x0) / (b - a) * 1.12, go = t => { const u = (t - a) / (b - a); return u < 0 ? u * 1.18 : u > 1 ? 1 : u < .7 ? u * 1.18 : lerp(.826, 1, 1 - (1 - (u - .7) / .3) ** 2); }; return stroll(t => ({ x: lerp(x0, x1, go(t)), z, ry: dir * 84 * (1 - seg(t, b - .4, b + .12)) }), { cadence: 1.35, phase: i * .3, weight: t => (i % 2 ? -.5 : .5) * seg(t, b, b + .5) }); });
function friend(T, i) {
  const [x0, x1, z, a, b, up, d] = [[-1080, -565, 470, t34 - .95, t34 - .05, 1, .05], [1080, 565, 470, t34 - .85, t34 + .02, 1, .2], [900, 0, 1080, t34 - .75, t34 + .35, 0, 0]][i], u = clamp((T - a) / (b - a)), s = EASE.out(u) * .5 + u * .5, dist = Math.abs(x1 - x0) * s, dir = Math.sign(x1 - x0), amp = 1 - seg(T, b - .22, b), t0 = b + .02 + d;
  const lift = up ? key([[t0, 7], [t0 + .95, 60 + 6 * i, "back"], [t0 + 1.8, 54 + 5 * i, "soft"], [EN, 58, "soft"]])(T) : 8, sg = up ? 0 : seg(T, t34 + 1.02, t34 + 1.3, "back") * (1 - .55 * seg(T, t34 + 1.75, t34 + 2.1)), va = up ? pulse(T, t0, .9) * 10 : 0, m = Math.sin(dist / 210 * Math.PI) * 26 * amp, b1 = Math.sin(T * 2.4 + i * 2) * 1.5, look = up ? seg(T, t0, t0 + .3) : 0, side = i ? 1 : -1;
  const WK = FW[i](T), wd = clamp(WK.speed / 300), base = WK;
  const arm = k => up ? { a: lift + k * b1, e: 10 * clamp(lift / 40) + va, w: 20 * clamp(lift / 40) + va, f: WK[k > 0 ? 'R' : 'L'].f * (1 - clamp(lift / 40)), b: WK[k > 0 ? 'R' : 'L'].b * (1 - clamp(lift / 50)), pr: -36 * (1 - clamp(lift / 50)) } : { a: 6, e: 4, w: 2, f: WK[k > 0 ? 'R' : 'L'].f, pr: -34 };
  return { ...WK, bob: WK.bob - 7 * pulse(T, t0 - .1, .3) * up, R: arm(1), L: arm(-1), shrug: sg * .9, curl: up ? .8 : .5 - sg * .5, breath: b1 * .6, hyaw: WK.hyaw * wd + (1 - wd) * (up ? -side * 0 + side * 16 * look * (1 - seg(T, t0 + .9, t0 + 1.2)) : -12 + sg * 10), htilt: up ? 3 * Math.sin(T * 2.6 + i) : sg * -11, hpitch: up ? 0 : 3,
    face: { gx: up ? side * .9 * look * (1 - seg(T, t0 + .9, t0 + 1.2)) : -.8 * (1 - sg), gy: up ? -.3 * look * (1 - seg(T, t0 + .5, t0 + 1)) : .1, brow: up ? .3 + .8 * look : .3 + sg * .7, btilt: up ? -.2 : -.8 * sg, open: up ? .72 * seg(T, t0 + .25, t0 + .55) : 0, w: up ? 25 : 16, smile: up ? .9 : -.55 * seg(T, t34 + .5, t34 + .9) + .1, low: up ? .4 * seg(T, t0 + .9, t0 + 1.2) : 0, lid: blink(T, i + 3) * (up ? 1 : 1 - .15 * sg), blush: .35 } };
}

// ---------------------------------------------------------------- cameras. [target x, y, z, picture pixels per unit, yaw, pitch, roll]
const LG = k => k.map(([t, v, e]) => [t, [v[0], v[1], v[2], Math.log(v[3]), v[4], v[5], v[6]], e]);
const HOOK = [0, 655, 190, 1.02, -8, 3, -1], BOTH = [0, 580, 0, 1.50, -8, 5, 0];
const C1 = key(LG([[0, HOOK], [1.3, [0, 690, 200, 1.12, 0, 4, 0], "soft"], [2.9, [0, 690, 200, 1.08, 9, 4, .6], "soft"], [D - .05, [0, 690, 200, 1.09, 11, 4, .4], "soft"], [D + .65, [0, 600, 0, 1.24, -20, 6, 0], "io"], [tPush - .25, [0, 590, 0, 1.34, -15, 5, 0], "soft"], [tPush + .16, BOTH, "in"], [tBack, [0, 575, 0, 1.56, -5, 5, 0], "soft"]]));
const C2 = key(LG([[tBack, [226, 446, 10, 3.5, -46, 10, 2]], [tBack + .28, [228, 442, 10, 4.0, -42, 9, 1], "out"], [HN - .05, [230, 436, 10, 4.4, -32, 6, -1], "soft"]]));
const C3 = key(LG([[HN - .05, [0, 575, 20, 1.50, 9, 4, 1]], [tFace, [0, 580, 20, 1.57, 2, 4, 0], "soft"], [OU, [0, 580, 20, 1.60, -3, 4, 0], "soft"]]));
const C4 = key(LG([[OU, [0, 560, 70, 1.16, 30, 1, 1.5]], [OU + 1.0, [0, 640, ZF, 1.34, 17, 3, 0], "io"], [tRise, [0, 660, ZF, 1.38, 10, 3, 0], "soft"], [FL + .35, [44, 650, ZF, 1.44, 2, 3, 0], "io"], [FL + 1.4, [0, 700, ZF, 1.18, -9, 4, 0], "io"], [NV - .5, [0, 710, ZF, 1.22, -12, 4, 0], "soft"], [NV + .3, [0, 750, ZF, 1.27, -6, 2, 0], "io"], [tStop + .7, [0, 760, ZF, 1.31, 0, 2, 0], "soft"], [tFire + .2, [128, 740, ZF, 1.98, 12, 4, 1], "io"], [tWhy - .2, [122, 740, ZF, 2.08, 20, 5, 1], "soft"], [tWhy + .5, [0, 760, ZF, 1.36, 6, 2, 0], "io"], [CR - .1, [0, 740, ZF, 1.30, -4, 2, 0], "soft"], [t34 - .85, [0, 690, ZF, 1.06, -8, 5, 0], "io"], [t34 + .3, [0, 690, 540, .66, -5, 29, 0], "io"], [EN, [0, 690, 540, .69, 5, 27, 0], "soft"]])), C6 = key(LG([[EN, [0, 690, 190, 1.0, 12, 3, 1]], [END, HOOK, "soft"]]));
const camAt = T => T < tBack ? C1(T) : T < HN - .05 ? C2(T) : T < OU ? C3(T) : T < EN ? C4(T) : C6(T);
function aim(v, T, drift = 4, shake = 0) { st.look({ t: v.slice(0, 3), ppu: Math.exp(v[3]), yaw: v[4] + wob(T * .5, 5) * .25, pitch: v[5], roll: v[6], sx: wob(T * .7, 1) * drift + wob(T * 24, 3) * shake, sy: wob(T * .6, 2) * drift + wob(T * 24, 4) * shake }); }

// ---------------------------------------------------------------- the cutaway: brain -> nerve -> deltoid
const lensOn = T => seg(T, NV + .02, NV + .5, "back") * (1 - seg(T, CR - .22, CR + .1, "in"));
const beatAt = T => { const te = T - U3.uTravel.value, r = U3.uRate.value, on = Math.max(1 - seg(te, tStop - .02, tStop + .1), seg(te, tFire - U3.uTravel.value - .05, tFire - U3.uTravel.value + .06)), ph = ((te * r) % 1 + 1) % 1; return { on, kick: on * Math.exp(-ph * 3.2) }; };
// a round window on her own body: same camera, same pose, so the glass figure sits exactly where she stands and her arms stay up outside it
function cutaway(T, h) {
  const v = camAt(T), hold = beatAt(T), on = lensOn(T); aim(v, T); const near = seg(T, tFire - .45, tFire + .2, "io") * (1 - seg(T, tWhy - .2, tWhy + .5, "io")), A = st.project([0, 850, ZF]), B = st.project([112, 742, ZF]), c = [lerp(A[0], B[0], near), lerp(A[1], B[1], near)], R = on * Math.exp(v[3]) * lerp(258, 190, near);
  XR.show(true); RM.show(false); MAI.show(false); PAL.forEach(p => p.show(false)); DUST.visible = false; st.toon = false; XR.sync(MAI, h);
  U3.uT.value = T; U3.uE.value.set(tStop, tFire - U3.uTravel.value - .02, 1e4, 1e4); U3.uFire.value = .36 * hold.on + .16 * hold.kick; U3.uSwell.value = .36 * hold.on + .20 * hold.kick;
  const ph = ((T * U3.uRate.value) % 1 + 1) % 1, lit = Math.max(1 - seg(T, tStop - .05, tStop + .12), seg(T, tFire - U3.uTravel.value - .1, tFire - U3.uTravel.value)); U3.uHot.value = lit * (.30 + .75 * Math.exp(-ph * 3)) * (1 + .5 * seg(T, tWhy - .1, tWhy + .3));
  st.comp.range.value = 420; st.comp.vig.value = 0; st.comp.bloom.value = .42; st.comp.wipe.value = 1;
  g.save(); g.beginPath(); g.arc(c[0], c[1], Math.max(1, R), 0, TAU); g.save(); g.shadowColor = "rgba(24,8,52,.6)"; g.shadowBlur = 40; g.fillStyle = "#1a0d44"; g.fill(); g.restore(); g.clip(); st.draw(); g.restore();
  g.save(); g.lineWidth = 14; g.strokeStyle = LIME; g.beginPath(); g.arc(c[0], c[1], Math.max(1, R), 0, TAU); g.stroke(); g.restore();
}
const at3 = p => st.project([p[0], p[1], p[2] + ZF]);
const muscle = () => { const p = psiPt(52, 34, 32 * RAD), a = U3.uPR.value.x, x = p[0] - RIG3.S[0], y = p[1] - RIG3.S[1]; return at3([RIG3.S[0] + x * Math.cos(a) - y * Math.sin(a), RIG3.S[1] + x * Math.sin(a) + y * Math.cos(a), p[2]]); };

// ---------------------------------------------------------------- the room
function trails(T, a) { if (a <= .02) return; const N = 12; for (const s of ["R", "L"]) { const pts = []; for (let k = 0; k < N; k++) { MAI.poseAt(hero, T - k * .06); pts.push(st.project(MAI.tip(s))); } const len = Math.hypot(pts[0][0] - pts[N - 1][0], pts[0][1] - pts[N - 1][1]), q = a * seg(len, 70, 170); if (q > .02) add(() => { g.fillStyle = col(LIME, q * .26); g.fill(tube(pts, [15, 8, .5], 3)); g.fillStyle = col("#fffbe0", q * .5); g.fill(tube(pts, [5, 3, .3], 3)); }); } }
function room(T, h) {
  XR.show(false); RM.show(true); MAI.show(true); DUST.visible = true; st.toon = true; UW.uTime.value = T; U3.uT.value = T; const crowd = T > t34 - .95 && T < EN; PAL.forEach((p, i) => { p.show(crowd); if (crowd) p.poseAt(t => friend(t, i), T); });
  const v = camAt(T), ppu = Math.exp(v[3]); aim(v, T, 4, 14 * hit(T, tPush + .16, 9) + 2 * pressing(T));
  st.sun = { at: [v[0], v[1], v[2]], half: clamp(1250 / ppu, 420, 1900), soft: lerp(7, 15, seg(1 / ppu, .2, 1)) }; st.comp.range.value = ppu > 2 ? 210 : ppu < .9 ? 1500 : 620; st.comp.vig.value = .22; st.comp.bloom.value = .24; st.draw();
  // force marks where the hands meet the frame
  const pr = pressing(T); if (pr > .02 && T < OU) for (const s of ["R", "L"]) { const k = s === "R" ? 1 : -1, big = T >= tBack && T < HN - .05; if (big && k < 0) continue; for (let i = 0; i < 3; i++) { const u = (T * 1.5 + i / 3) % 1, al = pr * Math.sin(u * Math.PI), X = 278 + u * (big ? 34 : 70), hh = big ? 22 + 16 * u : 30, P = [[X, 440 - hh, 46], [X + (big ? 7 : 15), 440, 46], [X, 440 + hh, 46]].map(([x, y, z]) => st.project([k * x, y, z])); stroke(curve(P, 6), LIME, big ? 13 : 10, al); } }
  if (T > tPush + .16 && T < tPush + .8) { const u = (T - tPush - .16) / .64; for (let i = 0; i < 14; i++) { const s = i % 2 ? 1 : -1, [x, y] = st.project([s * (250 - u * 70 * hash(i, 1)), 440 + (hash(i, 2) - .5) * 200 * (.4 + u) + 40 * u, 40]), r = (12 + 20 * hash(i, 4)) * (1 + u); pool(x, y, r, r, "#fff0dc", .5 * (1 - u) ** 1.5); } }
  { const u = (T - tRelax - .1) / 1; if (u > 0 && u < 1) for (let i = 0; i < 7; i++) { const q = EASE.out(clamp(u * 1.15 - i * .03)), [x, y] = MAI.world(BN.head, [0, 830, 100]).reduce((a, c, k) => (a[k] = c, a), []).slice(0, 2), p = st.project([x + 20 + (60 + 22 * hash(i, 1)) * q, y + (.3 - hash(i, 2)) * 60 * q, rootZ(T) + 130]); pool(p[0], p[1], (12 + 32 * q) * ppu, (10 + 26 * q) * ppu, "#fffaf0", .42 * (1 - u) * clamp(u * 5 - .4)); } }
  const ta = T < 2.2 ? 1 - seg(T, 1.3, 1.9) : T > END - .16 ? 1 : seg(T, FL, FL + .3) * (1 - seg(T, FL + 1.5, FL + 1.9)); if (ta > 0) { trails(T, ta); MAI.poseAt(hero, T); }
}
// one clock over the shot: it starts on "thirty" and ticks once in real time, then its ring opens up around her and the other 29 s race by while she keeps pushing
function timer(T) {
  const a = seg(T, tTired - .35, tTired - .1, "back"), out = 1 - seg(T, OU - .14, OU - .01); if (a <= .02 || out <= 0) return; const fast = seg(T, tCard + .05, cardOut - .1, "soft"), left = T < tCard + .05 ? 30 - Math.max(0, T - tTired) : lerp(30 - (tCard + .05 - tTired), 0, fast), n = Math.ceil(left - .001), o = seg(T, tCard - .1, tCard + .3, "back"), done = hit(T, cardOut - .1, 6), beat = T > tTired && T < tCard ? hit((T - tTired) % 1, 0, 7) : done * (T > cardOut - .1);
  const cy = lerp(1130, 1030, o), R = lerp(122, 385, o) * (1 + .04 * beat), k = .7 + .3 * a, ny = lerp(1124, 985, o); g.save(); g.globalAlpha = clamp(a) * out; g.translate(540, 0);
  if (o < 1) { g.save(); g.globalAlpha *= 1 - clamp(o); g.shadowColor = "rgba(24,8,52,.5)"; g.shadowBlur = 30; g.fillStyle = "#2a1250"; g.beginPath(); g.arc(0, 1130, 148 * k, 0, TAU); g.fill(); g.restore(); }
  g.lineCap = "round"; g.lineWidth = lerp(20, 50, clamp(o)); g.strokeStyle = "rgba(42,18,80,.62)"; g.beginPath(); g.arc(0, cy, R * k, 0, TAU); g.stroke(); g.lineWidth = lerp(20, 30, clamp(o)); g.strokeStyle = LIME; g.beginPath(); g.arc(0, cy, R * k, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(o > 0 ? 1 - left / 30 : left / 30, .001, 1)); g.stroke();
  g.textAlign = "center"; g.textBaseline = "middle"; g.lineJoin = "round"; g.strokeStyle = "rgba(35,14,72,.9)"; const z = lerp(130, 250, clamp(o)) * k * (1 + .08 * beat); g.font = `900 ${z}px ${FONT}`; g.lineWidth = z * .11; g.strokeText(n, 0, ny); g.fillStyle = "#fffaf0"; g.fillText(n, 0, ny); const zs = lerp(44, 84, clamp(o)); g.font = `900 ${zs}px ${FONT}`; g.lineWidth = zs * .13; const sy = ny + lerp(82, 175, o); g.strokeText(o > .5 ? "seconds" : "sec", 0, sy); g.fillStyle = LIME; g.fillText(o > .5 ? "seconds" : "sec", 0, sy); g.restore();
}
function warn(T) { const u = seg(T, tPush - .15, tPush + .12, "back"); if (u <= .02 || T > cardOut) return; g.save(); g.translate(540, 236 - (1 - u) * 90); g.globalAlpha = clamp(u); g.font = `800 56px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; const s = "Sore shoulder? Skip this one.", w = g.measureText(s).width + 84; g.shadowColor = "rgba(24,8,52,.5)"; g.shadowBlur = 24; g.fillStyle = "#ffcf4a"; g.beginPath(); g.roundRect(-w / 2, -54, w, 108, 54); g.fill(); g.shadowColor = "transparent"; g.fillStyle = "#2a1250"; g.fillText(s, 0, 3); g.restore(); }
function upArrows(T) { const a = T < 2 ? 1 - seg(T, .8, 1.2) : T > EN ? seg(T, END - .4, END - .1) : seg(T, tRise + .1, tRise + .3) * (1 - seg(T, FL + 1.1, FL + 1.5)); if (a <= .02) return; const ppu = Math.exp(camAt(T)[3]); for (const s of ["R", "L"]) { const p = st.project(MAI.tip(s)), k = s === "R" ? 1 : -1; for (let i = 0; i < 2; i++) { const u = ((T * 1.6 + i / 2) % 1 + 1) % 1, y = p[1] - (60 + 110 * u) * ppu, x = p[0] + k * 34 * ppu, d = 46 * ppu; stroke([[x - d, y + d * .8], [x, y], [x + d, y + d * .8]], LIME, 22, a * Math.sin(Math.PI * u) ** .6); } } }
// ---------------------------------------------------------------- the film
function renderFrame(T) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; const h = MAI.poseAt(hero, T);
  room(T, h); if (lensOn(T) > .01) cutaway(T, h); upArrows(T);
  const keys = ["nobody", "her", "doorway", "backs", "push", "thirty", "comfortable", "step", "relax", "stopped", "didn", "debated", "why", "float", "three", "four", "yours"];
  say(T, "hook0", [3, 2], { x: 540, y: 300, size: 104, from: -1, to: wordAt("hook1", "not") - .04, all: true, keys });
  say(T, "hook1", [3], { x: 540, y: 340, size: 116, to: D + .05, keys });
  say(T, "door0", [2, 2], { x: 540, y: 1400, size: 98, to: tPush - .2, keys });
  say(T, "door1", [3, 3], { part: [0, 6], x: 540, y: 1410, size: 98, to: wordAt("door1", "into") - .05, keys });
  say(T, "door1", [3], { part: [6, 9], x: 540, y: 1460, size: 104, to: HN - .05, keys: ["frame"] });
  say(T, "hand0", [3, 3], { x: 540, y: 1420, size: 78, to: tCard, keys });
  if (T >= HN) timer(T); warn(T);
  say(T, "out0", [2, 2], { x: 540, y: 1430, size: 104, to: FL + .02, keys });
  say(T, "float0", [2, 2], { x: 540, y: 1400, size: 120, to: NV + .02, keys });
  say(T, "nerve0", [3], { x: 540, y: 1440, size: 86, to: wordAt("nerve1", "your") - .06, keys });
  say(T, "nerve1", [2, 2], { x: 540, y: 1410, size: 104, to: tWhy - .1, keys });
  say(T, "nerve2", [1, 2], { x: 540, y: 1410, size: 104, to: CR - .02, keys });
  say(T, "crowd0", [4, 4], { x: 540, y: 250, size: 92, to: EN - .02, keys });
  say(T, "end0", [2], { x: 540, y: 330, size: 132, to: END - .3, keys });
  if (T > END - .24) say(T, "hook0", [3, 2], { x: 540, y: 300, size: 104, from: END - .24, to: END + 9, all: true, keys: [] });
  if (T > NV + .5 && T < CR) { aim(camAt(T), T); const m = muscle(), b = at3([-46, 975, 60]); label(T, "brain", b[0], b[1], 250, Math.max(220, b[1] - 330), NV + .55, tFire - .5, { size: 64 }); label(T, "deltoid", m[0], m[1], 800, 330, tFire + .1, tWhy - .15, { size: 64 });
    if (T > tWhy - .1) { const a = seg(T, tWhy - .05, tWhy + .3, "back"); g.save(); g.translate(880, 300); g.rotate((8 + 5 * Math.sin(T * 5)) * RAD); g.scale(a, a); g.font = `900 300px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.shadowColor = "rgba(24,8,52,.7)"; g.shadowBlur = 40; g.fillStyle = LIME; g.fillText("?", 0, 0); g.restore(); } }
  seriesTag("Try This On Yourself", "1", 240, 160, Math.max(1 - seg(T, 2.3, 2.6), seg(T, END - .3, END - .1)));
}
st.look({ t: [0, 700, 0], ppu: 1 }); XR.show(true); st.render(); XR.show(false);          // compile every shader once while the page loads
