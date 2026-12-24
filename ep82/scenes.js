// ep82: a real cat greets a cardboard one. All 3D; every pose, turn, tail and camera is a pure function of T.
{ // own block: tools/stage3d already uses short names (renderFrame still becomes global)
const S0 = Object.fromEntries(TL.scenes.map(s => [s.id, s.start])), END = TL.total, TE = S0.test, SU = S0.study, DO = S0.down, WH = S0.why, YO = S0.you, EN = S0.end, PINK = "#ff9fd0";
const tHello = wordAt("hook1", "hello"), tUp = wordAt("test1", "straight"), tFast = wordAt("study0", "faster"), tTail = wordAt("study0", "tail"), tDn = wordAt("down0", "down"), tSw = wordAt("down1", "swished"), tTk = wordAt("down1", "tucked"), tFr = wordAt("why0", "friendly"), tUs = wordAt("you0", "us");
const st = toonStage(); hall3(st);
const LK = { ginger: { ...LOOKC.ginger, collar: "#3f7fe8" }, grey: { coat: "#a9b3c9", dark: "#717c9a", pale: "#ffffff", iris: "#4fae7a", nose: "#e88a98", collar: "#ff5d8f" }, choc: { coat: "#a8683f", dark: "#70402a", pale: "#ffe9cf", iris: "#e8b030", nose: "#e88a98", collar: "#58c08a" } };
const GIN = catV3(st, LK.ginger), GRE = catV3(st, LK.grey), CHO = catV3(st, LK.choc), CATS = [GIN, GRE, CHO], LENA = personV3(st, { ...LOOK3.lena, top: "#ffb02e", legs: "#5a4fb8" }), C1 = cardCat(st), C2 = cardCat(st), ZU = 690, ZD = -310, XC = -345, RUN = [lane3(st, ZU, "#ff8fb4", "#fff1e2"), lane3(st, ZD, "#8fd6c8", "#fff1e2"), finish3(st, XC + 300, ZD - 170, ZU + 170)];
const LG = k => k.map(([t, v, e]) => [t, [v[0], v[1], v[2], Math.log(v[3]), v[4], v[5], v[6] || 0], e]);
const flick = (T, a) => 20 * pulse(T, a, .13) + 11 * pulse(T, a + .2, .13);
// tail: 0 = low, 1 = straight up with a small hook at the tip, -1 = tucked under
const UPT = [-80, 10, 24, 27, 24, 10, -6, -30], LOWT = [66, 40, 30, 20, 4, -24, -28, -16], TUCK = [118, 52, 46, 44, 30, 16, 8, 0];
const tailAt = (u, side) => i => [side ? side(i) : 0, u >= 0 ? lerp(LOWT[i], UPT[i], u) : lerp(LOWT[i], TUCK[i], -u)];
const walkC = (p, o) => { const f = strollCat(p, o); return T => ({ ...f(T), sit: 0 }); }; // standing, tail free
const quiver = (T, a = 2.2) => i => a * Math.sin(T * 9 - i * .7) * (i > 2 ? 1 : .3), lazy = (T, a = 5, v = 3) => i => a * Math.sin(T * v - i * .55) * (.5 + i * .12);
const NX = 296; // nose of a cat facing -x reaches x = 0 from here

// ---------------------------------------------------------------- hook (and the last scene, one lap earlier): she walks in, the other cat spins and is only cardboard, she says hello anyway
const xH = key([[-4, 1330], [-.2, 640, "lin"], [.55, 480, "out"], [1.75, 470, "soft"], [tHello - .25, NX + 26, "soft"], [tHello + .15, NX + 2, "soft"], [9, NX + 2]]), WH1 = walkC(t => ({ x: xH(t), z: 0, ry: -90 }), { cadence: 1.35 });
const spin = T => 360 * (seg(T, .28, .85, "in") * .27 + seg(T, .85, 1.15, "lin") * .20 + seg(T, 1.15, 1.75, "out") * .53);
function ginHook(T) { const W = WH1(T), see = seg(T, .35, .6) * (1 - seg(T, 1.6, 1.95)), hi = pulse(T, tHello + .05, .5), sn = seg(T, tHello - .75, tHello - .5) * (1 - seg(T, tHello + .05, tHello + .2)), up = T < 0 ? 1 - seg(T, -1.05, -.4, "io") : 0; return { ...W, headPitch: 3 - 10 * see + 5 * hi + sn * (9 + 7 * Math.sin(T * 17)), headTilt: 12 * see * Math.sin(T * 4) + 11 * Math.sin((T - tHello) * 4.5) * seg(T, tHello, tHello + .4), headYaw: 9 * Math.cos((T - tHello) * 4.5) * seg(T, tHello, tHello + .4), reach: 20 * seg(T, tHello - .8, tHello - .4) - 6 * seg(T, tHello + .1, tHello + .4), breath: Math.sin(T * 2.4), lid: 1.02 + .1 * see - 1.02 * seg(T, tHello + .1, tHello + .35) * (1 - seg(T, tHello + 1.05, tHello + 1.25)), low: .5 * seg(T, tHello + .1, tHello + .35) * (1 - seg(T, tHello + 1.05, tHello + 1.25)), slit: lerp(.6, .95, see), ear: [flick(T, .5) - 6 * see, flick(T, 1.2) - 6 * see], tail: tailAt(up, i => up * quiver(T, 3)(i) + (1 - up) * lazy(T, 6, 3.6)(i)) }; }
// ---------------------------------------------------------------- the same meeting from the side: the tail starts low and goes straight up
const xT = key([[TE - 3, 900], [TE, 500, "lin"], [tUp - .1, NX + 10, "soft"], [TE + 9, NX + 10]]), WT1 = walkC(t => ({ x: xT(t), z: 0, ry: -90 }), { cadence: 1.4 });
const ginTest = T => { const u = seg(T, tUp - .12, tUp + .3, "back"); return { ...WT1(T), headPitch: 2 - 6 * u, headYaw: 8 * wob(T * .8, 3), breath: Math.sin(T * 2.4), slit: .6, ear: [flick(T, tUp), flick(T, TE + .5)], tail: tailAt(u, i => (1 - u) * lazy(T, 6, 5)(i) + u * quiver(T, 2.6)(i)) }; };
// ---------------------------------------------------------------- the study: a race seen from the side, one lane each. The cat walking to the raised tail crosses the line first
const XF = XC + 248 + NX, tArr = 9.25, tArr2 = DO + .5, goS = (z, x0, x1, a, b, c) => walkC(t => ({ x: t < a ? x0 - (t - a) * 60 : lerp(x0, x1, seg(t, a, b, "soft")), z, ry: -90 }), { cadence: c }), WS = [goS(ZU, 700, XF, SU, tArr, 2), walkC(t => ({ x: lerp(690, XF + 110, (t - SU) / (DO + .6 - SU)), z: ZD, ry: -90 }), { cadence: 1.05 })];
const ginStudy = T => { const u = seg(T, SU - .3, SU + .1), g2 = seg(T, tArr, tArr + .4); return { ...WS[0](T), headPitch: -4 + 5 * wob(T, 2) * (1 - g2) + 6 * Math.sin((T - tArr) * 5) * g2, headTilt: 10 * Math.sin((T - tArr) * 3.2) * g2, reach: 14 * seg(T, tArr - .2, tArr + .3), lid: 1.02 - .95 * seg(T, tTail - .1, tTail + .2) * (1 - seg(T, tTail + .8, tTail + 1)), breath: Math.sin(T * 2.4), ear: [flick(T, tArr), flick(T, tTail)], tail: tailAt(u, quiver(T, 3)) }; };
const greStudy = T => ({ ...WS[1](T), headPitch: 4, headYaw: 20 + 10 * wob(T * .8, 9), breath: Math.sin(T * 2.4 + 1), ear: [flick(T, SU + 1.6), flick(T, tTail + .3)], tail: tailAt(.08, lazy(T, 7, 3.4)) });
// ---------------------------------------------------------------- tail down: this cardboard cat has its tail down from the first frame; the grey cat stops, swishes, then tucks
const xD = key([[DO - 2, 660], [DO + .1, 430, "lin"], [tSw - .3, NX + 60, "soft"], [tTk, NX + 60], [tTk + .7, NX + 110, "soft"], [WH + 5, NX + 110]]), WD = walkC(t => ({ x: xD(t), z: 0, ry: -90 }), { cadence: 1.3 });
const greDown = T => { const sw = seg(T, tDn + .45, tDn + .8) * (1 - seg(T, tTk - .15, tTk + .1)), tk = seg(T, tTk - .1, tTk + .3), sh = hit(T, tDn + .25, 5); return { ...WD(T), crouch: .2 * sh + .12 * tk, headPitch: 4 - 8 * sh + 6 * tk, headYaw: 74 * seg(T, tDn + .5, tDn + .9) + 5 * wob(T, 4), breath: Math.sin(T * 3), lid: 1.08, slit: .5 + .4 * tk, ear: [-10 * (sw + tk) + flick(T, tDn + .3), -10 * (sw + tk)], tail: tailAt(-tk, i => (i < 3 ? 27 : 7) * Math.sin((T - tSw) * 9 - i * .15) * sw + 3 * Math.sin(T * 3 - i) * (1 - sw) * (1 - tk)) }; };
const DOWN = 134, tCut = DO + TL.scenes[3].beats[1].start - .06, cardTail = T => DOWN - 11 * hit(T, tDn, 3) * Math.abs(Math.sin((T - tDn) * 9)); // down for the whole scene; it only sways on "down"
// ---------------------------------------------------------------- two real cats: tails up, nose to nose, a cheek rub
const wM = s => walkC(t => ({ x: s * lerp(560, NX - 6, seg(t, WH - .5, WH + 1.0, "soft")) , z: s * 26 * seg(t, tFr - .3, tFr + .1), ry: -90 * s }), { cadence: 1.4 }), WM = [wM(1), wM(-1)];
const meet = (T, i) => { const rub = seg(T, tFr - .3, tFr + .1), s = i ? -1 : 1; return { ...WM[i](T), reach: 22 * rub, headPitch: 6 * Math.sin((T - tFr) * 6 + i) * rub, headTilt: s * (16 + 5 * Math.sin(T * 5)) * rub, headYaw: s * (22 + 12 * rub), breath: Math.sin(T * 2.4 + i), lid: 1.02 - 1.02 * rub, low: .5 * rub, slit: .6, ear: [flick(T, WH + .6 + i * .2), flick(T, WH + 1.2)], tail: tailAt(1, quiver(T + i, 3)) }; };
// ---------------------------------------------------------------- and people: she comes to a kneeling girl and pushes her head into the hand
const wY = walkC(t => ({ x: lerp(640, 262, seg(t, YO - .5, tUs - .05, "soft")), z: lerp(-170, 20, seg(t, YO - .5, tUs - .05, "soft")), ry: -64 }), { cadence: 1.5 }), HAND = T => [-46 + 12 * Math.sin((T - tUs) * 5) * seg(T, tUs - .1, tUs + .2), 508 + 10 * Math.cos((T - tUs) * 5) * seg(T, tUs - .1, tUs + .2) - 60 * (1 - seg(T, YO, tUs - .1)), -14];
const ginYou = T => { const r = seg(T, tUs - .2, tUs + .15); return { ...wY(T), headYaw: 26, headPitch: -14 * r + 5 * Math.sin((T - tUs) * 5) * r, headTilt: 12 * Math.sin((T - tUs) * 2.5) * r, breath: Math.sin(T * 2.4), lid: 1.02 - .22 * r, low: .3 * r, ear: [flick(T, YO + .4), 0], tail: tailAt(1, quiver(T, 3)) }; };
const lenaYou = T => { const br = Math.sin(T * 2), r = seg(T, tUs - .1, tUs + .3); return { x: -400, z: 10, ry: 90, bob: -222 + 2 * br, pitch: 15, hp: 14, breath: 1.4 * br, feet: { R: [-196, -20, 62], L: [-196, -20, 62] }, spread: 7, hyaw: 14, hpitch: 4, htilt: 8 * r + 2 * wob(T * .7, 3), shrug: .1 + .1 * r, R: { a: 30, e: 10, w: 4, f: 40, toW: HAND(T), pole: [.9, -.4, -.2], ik: 1 }, L: { a: 16, e: 24, w: 4, f: 40 }, curl: .2, face: { gy: -.5, gx: 0, lid: blink(T, 5) * .95 * (1 - .4 * r), low: .15 + .2 * r, brow: .4 + .3 * r, smile: .8 + .2 * r, open: .3 * r, w: 23, blush: .5 } }; };

// ---------------------------------------------------------------- cameras [x, y, z, picture px per unit, yaw, pitch, roll]
const TOP = [-8, 384, 0, 1.2, -54, 9, 0];
const K1 = key(LG([[0, TOP], [1.1, [-10, 380, 0, 1.24, -50, 8, 0], "soft"], [tHello - .5, [30, 385, 0, 1.24, -50, 8, 0], "soft"], [TE, [90, 410, 0, 1.36, -46, 7, 0], "soft"]]));
const K2 = key(LG([[TE, [400, 330, 0, 1.2, -26, 8, 0]], [tUp - .1, [365, 340, 0, 1.28, -22, 8, 0], "soft"], [SU, [300, 390, 0, 1.28, -30, 7, 0], "soft"]]));
const K3 = key(LG([[SU, [40, 400, 150, .92, -4, 36, 0]], [tArr, [0, 400, 160, .97, -6, 35, 0], "soft"], [DO, [-15, 400, 185, 1.0, -8, 33, 0], "soft"]]));
const K4A = key(LG([[DO, [-275, 330, 0, 1.08, -8, 8, 0]], [tCut, [-285, 325, 0, 1.13, -5, 8, 0], "soft"]])); // the whole cut-out, tail included, until the caption changes; then a cut to the grey cat
const K4B = key(LG([[tCut, [425, 360, 0, 1.28, 46, 9, 0]], [tSw + .2, [455, 360, 0, 1.34, 52, 9, 0], "soft"], [tTk, [450, 360, 0, 1.36, 50, 9, 0], "soft"], [tTk + .6, [420, 355, 0, 1.4, 26, 8, 0], "soft"], [WH, [430, 350, 0, 1.46, 14, 6, 0], "soft"]])), K4 = T => T < tCut ? K4A(T) : K4B(T);
const K5 = key(LG([[WH, [0, 420, 0, .92, -16, 9, 0]], [YO, [0, 420, 0, 1.02, -6, 7, 0], "soft"]])), K6 = key(LG([[YO, [30, 420, 0, 1.1, 20, 8, 0]], [EN, [20, 425, 0, 1.2, 12, 6, 0], "soft"]]));
const K7 = key(LG([[EN, [900, 372, 0, 1.4, -40, 9, 0]], [END, TOP, "soft"]]));
const camAt = T => T < TE ? K1(T) : T < SU ? K2(T) : T < DO ? K3(T) : T < WH ? K4(T) : T < YO ? K5(T) : T < EN ? K6(T) : K7(T);

function renderFrame(T) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; UW.uTime.value = T; U3.uT.value = T;
  const hook = T < TE, tst = T >= TE && T < SU, stu = T >= SU && T < DO, dwn = T >= DO && T < WH, why = T >= WH && T < YO, you = T >= YO && T < EN, end = T >= EN, on = new Map();
  if (hook) on.set(GIN, ginHook); if (tst) on.set(GIN, ginTest); if (stu) { on.set(GIN, ginStudy); on.set(GRE, greStudy); } if (dwn) on.set(GRE, greDown); if (why) { on.set(GIN, t => meet(t, 0)); on.set(CHO, t => meet(t, 1)); } if (you) on.set(GIN, ginYou); if (end) on.set(GIN, t => ginHook(t - END));
  CATS.forEach(c => { c.show(on.has(c)); if (on.has(c)) c.poseAt(on.get(c), T); }); LENA.show(you); if (you) LENA.poseAt(lenaYou, T);
  C1.show(!why && !you); C2.show(stu); RUN.forEach(m => m.visible = stu);
  const nudge = hit(T, tHello + .1, 5) * Math.sin((T - tHello - .1) * 22);
  if (stu) { const j = hit(T, tArr, 5) * Math.sin((T - tArr) * 20); C1.set({ x: XC, z: ZU, s: .8, rz: 2 * j, tail: 9 * hit(T, tTail, 3) * Math.sin((T - tTail) * 15) }); C2.set({ x: XC, z: ZD, s: .8, tail: 142 }); }
  else C1.set({ x: -NX - 6, z: 0, ry: hook ? spin(T) : 0, rz: hook ? 1.6 * nudge : dwn ? 1.4 * hit(T, tDn + .16, 6) * Math.sin((T - tDn) * 26) : 0, tail: dwn ? cardTail(T) : 0 });
  const v = camAt(T), ppu = Math.exp(v[3]), sh = 5 * hit(T, tDn + .16, 9) * (dwn ? 1 : 0); st.look({ t: v.slice(0, 3), ppu, yaw: v[4], pitch: v[5], roll: v[6], sx: wob(T * 24, 3) * sh, sy: wob(T * 24, 4) * sh });
  st.sun = { at: [v[0], v[1], v[2]], half: clamp(1300 / ppu, 320, 1500), soft: 12 }; st.comp.range.value = 900; st.comp.vig.value = .2; st.draw();
  // captions: a whole line at a time, centred, one place and one size; the key words light up as they are spoken
  const keys = ["isn't", "real", "hello", "tail", "straight", "faster", "flat", "down", "swished", "tucked", "friendly", "us"], o = { accent: PINK, keys, x: 540, y: 300, size: 104, all: true };
  const cap = (id, lines, part, to, q = {}) => say(T, id, lines, { ...o, ...(part ? { part } : {}), to, ...q });
  cap("hook0", [2, 2], 0, S0.hook + TL.scenes[0].beats[1].start - .06, { size: 124, from: -1 });
  cap("hook1", [3, 3], 0, TE - .02);
  cap("test0", [3], 0, tUp - .08);
  cap("test1", [2], 0, SU - .02, { size: 124 });
  cap("study0", [3], [0, 3], wordAt("study0", "cats") - .05);
  cap("study0", [2, 1], [3, 6], wordAt("study0", "faster") + .42);
  cap("study0", [4], [6, 10], wordAt("study0", "with") - .04);
  cap("study0", [4], [10, 14], DO - .02);
  cap("down0", [2], 0, DO + TL.scenes[3].beats[1].start - .06, { size: 124 });
  cap("down1", [2, 2], [0, 4], wordAt("down1", "their") - .04);
  cap("down1", [2, 1], [4, 7], WH - .02);
  cap("why0", [3, 2], [0, 5], wordAt("why0", "i'm") - .04);
  cap("why0", [2], [5, 7], YO - .02);
  cap("you0", [4, 3], 0, EN - .02);
  cap("end0", [4, 3], 0, END - .42);
  if (T > END - .36) cap("hook0", [2, 2], 0, END + 9, { size: 124, from: END - .36, keys: [] });
  seriesTag("Animals", "3", 420, 150, Math.max(1 - seg(T, 2.5, 2.8), seg(T, END - .4, END - .2)), PINK);
}
st.look({ t: [0, 700, 0], ppu: 1 }); st.render();
}
