// ep76: slow-blink at a cat. All 3D; hero poses, cameras and lids are pure functions of T.
const S0 = Object.fromEntries(TL.scenes.map(s => [s.id, s.start])), PINK = "#ff9fd0", RED = "#ff4a5e", END = TL.total, HW = S0.how, CA = S0.cat, ST = S0.study, HA = S0.hand, WH = S0.why, EN = S0.end;
const tBack = wordAt("hook1", "back"), tDo = wordAt("hook1", "do"), tSoft = wordAt("how0", "soften"), tSmile = wordAt("how0", "smile"), tClose = wordAt("how1", "close"), tNar = wordAt("study0", "narrowed"), tHand = wordAt("hand0", "hand."), tStr = wordAt("hand0", "stranger"), tStare = wordAt("why0", "staring"), tThreat = wordAt("why0", "threat"), tSlow = wordAt("why1", "slow"), tBreak = wordAt("why1", "breaks"), tYour = wordAt("end0", "your");
const tTwo = wordAt("why0", "feels") - .05;                                                                    // cut from her eyes to the two-shot
const st = toonStage(), DEN = den3(st), LENA = person(st, { ...LOOK3.lena, top: "#ff6fa8", rib: "#ee5594", legs: "#4f6fd0" }, { hand: 1.9 }), OTIS = person(st, LOOK3.otis, { hand: 1.7 }), POUF = pouf3(st, -330, 700, 120, "#ff9a7a");
const LK = { ginger: { ...LOOKC.ginger, collar: "#ff5d8f" }, tux: { coat: "#413a5e", dark: "#2c2646", pale: "#fff4ea", iris: "#f0c23a", nose: "#e88a98", collar: "#ffd24a" }, grey: { coat: "#a9b2c6", dark: "#6f7a96", pale: "#ffffff", iris: "#4fae7a", nose: "#e88a98", collar: "#3fb8d8" }, cream: { coat: "#f7dcb4", dark: "#b98258", pale: "#fffaf0", iris: "#4aa8e8", nose: "#c9736a", collar: "#7f6be0" }, choc: { coat: "#a8683f", dark: "#70402a", pale: "#ffe9cf", iris: "#e8b030", nose: "#d8707a", collar: "#58c08a" } };
const GIN = cat3(st, LK.ginger), GANG = ["tux", "grey", "cream", "choc"].map(k => cat3(st, LK[k])), WAL = catWalk3(st, LK.ginger), DUST = dust3(st, 60, [1500, 1300, 900], [0, 700, 250]); DUST.material.uniforms.uA = { value: .3 };
const KEY0 = UW.uKeyC.value.clone(), SKY0 = UW.uSky.value.clone();
const OPEN = 1.02, sblink = (T, a, dn, hold, up, half = .0) => T < a ? 0 : T < a + dn ? EASE.soft((T - a) / dn) : T < a + dn + hold ? 1 : 1 - seg(T, a + dn + hold, a + dn + hold + up);     // 0 open .. 1 shut
const quick = (T, a) => pulse(T, a, .2), flick = (T, t) => 16 * pulse(T, t, .16) + 9 * pulse(T, t + .22, .14);
const swish = (T, k = 0, v = 1) => i => { const p = T * 2.4 * v - i * .42 + k; return [(4 + i * 1.1) * Math.sin(p) - 6, i < 6 ? 0 : 7 + 6 * Math.sin(p - .6)]; };

// ---------------------------------------------------------------- how much each one looks through half-shut eyes
const lenaShut = T => { if (T < HW) return T < .6 ? .55 + .45 * seg(T, 0, .6) : 1 - seg(T, 1.15, 1.55); if (T < CA) return Math.max(seg(T, tSoft + .1, tSoft + .8) * .34 + seg(T, tSmile - .15, tSmile + .3) * .14, seg(T, tClose, tClose + .6)); if (T < EN) return T < tTwo ? 0 : seg(T, tSlow, tSlow + .55) * (1 - .0 * seg(T, tBreak + .5, tBreak + 1)); return seg(T, EN - .1, EN) - .45 * seg(T, END - .5, END - .05); };
const catShut = T => { if (T < HW) return Math.max(1 - seg(T, .12, .5), sblink(T, tDo + .02, .75, 9, .3)); if (T < EN) return T < tTwo ? 0 : T < tBreak ? 0 : seg(T, tBreak + .25, tBreak + .95) * .88; const u = T; return Math.max(.88 * (1 - seg(u, EN, EN + .35)), sblink(u, tYour + .1, .5, .45, .5), seg(u, END - .5, END - .04)); };

// ---------------------------------------------------------------- girl on the sofa
function lena(T) {
  const sh = lenaShut(T), stare = T > WH && T < EN ? 1 - seg(T, tSlow, tSlow + .4) : 0, soft = T >= HW && T < CA ? seg(T, tSoft, tSoft + .7) : T < HW ? .8 : 1 - stare, sm = T >= HW && T < CA ? Math.max(.6 * seg(T, tSoft + .1, tSoft + .7), seg(T, tSmile - .2, tSmile + .35)) : soft, joy = seg(T, tBreak + .3, tBreak + .8) * (T < EN + 9 ? 1 : 0), glad = T < HW ? seg(T, tBack, tBack + .4) : 0;
  return { x: -225, z: 165, ry: 50, bob: -112 + Math.sin(T * 2.1) * 1, breath: Math.sin(T * 2.1) * 1.6, sway: wob(T * .6, 11) * 3, pitch: 5 + 3 * soft + 5 * stare, feet: { R: [172, 74 + 5 * Math.sin(T * 2.2), 12 + 6 * Math.sin(T * 2.2)], L: [180, 70 + 5 * Math.sin(T * 2.2 + 2), 12 + 6 * Math.sin(T * 2.2 + 2)] }, spread: 5,
    R: { a: 9, e: 14, w: 4, f: 20, ef: 44 }, L: { a: 9, e: 14, w: 4, f: 20, ef: 44 }, curl: .5, hyaw: (T >= HW && T < CA ? 0 : 6) + wob(T * .5, 3) * 1.5, hpitch: 6 + 3 * sm - 3 * stare + 2 * sh, htilt: -4 * sm + wob(T * .6, 4) * 1.5,
    face: { gx: T >= HW && T < CA ? 0 : .25, gy: T >= HW && T < CA ? 0 : -.35, lid: T >= HW && T < CA ? OPEN * (1 - sh) * (1 - .9 * quick(T, HW + .02) * 0) : lerp(OPEN + .16 * stare, 0, sh), low: .7 * sm * (1 - .3 * sh), brow: .25 + .35 * sm - .1 * stare + .5 * glad, btilt: -.15 * sm + .45 * stare, smile: lerp(.12, .95, sm) - .35 * stare, open: glad * .35 + (T > EN ? 0 : joy * .25), w: 20 + 5 * sm - 3 * stare, press: stare * .3, blush: .3 + .35 * sm } };
}
// ---------------------------------------------------------------- ginger cat on the sofa beside her
function ginger(T) {
  const sh = catShut(T), stare = T > WH && T < EN ? 1 - seg(T, tBreak, tBreak + .5) : 0, tr = stare * wob(T * 18, 9), toUs = T >= EN ? seg(T, EN - .0, EN + .5) * (1 - seg(T, END - .75, END - .1)) : 0, pop = T < HW ? pulse(T, .16, .5) : 0;
  return { x: 225, y: 230, z: 135, ry: -46, headYaw: -4 + 50 * toUs + 1.5 * wob(T * .5, 8) + tr * .8, headPitch: -9 + 7 * sh + 5 * toUs + 5 * stare - 4 * pop, headTilt: 5 * sh - 6 * toUs + tr, breath: Math.sin(T * 2.6) * (1 + stare), lean: 2.5 * stare * -1, eyeT: .1, sink: 3, lid: lerp(OPEN + .12 * stare + .1 * pop, 0, sh), low: .55 * sh, gx: -.15 * (1 - toUs), gy: .3 * (1 - toUs), slit: .62 + .3 * stare + .25 * pop, ear: [flick(T, .22) + 34 * stare + 6 * sh + tr * 2, flick(T, .3) + 34 * stare + 6 * sh + flick(T, EN + .55) - tr * 2], tail: swish(T, 0, 1) };
}
// ---------------------------------------------------------------- five cats: [x, y, z, answers]
const SEAT = [[-335, 230, 120, 0], [335, 230, 120, 1], [-195, 0, 560, 1], [195, 0, 560, 1]], GDEL = [0, .55, .22, .4];
const starCat = T => { const a = CA + .75, sh = Math.max(sblink(T, a, .95, .35, .6), .8 * seg(T, tNar - .1, tNar + .55)); return { x: 0, y: 230, z: 130, ry: 0, headYaw: -3 + wob(T * .4, 6) * 2, headPitch: 1 + 4 * sh, headTilt: key([[CA, 0], [CA + .7, 5, "io"], [ST, -5, "soft"], [ST + 2, 3, "soft"]])(T), breath: Math.sin(T * 2.4), eyeT: .1, sink: 3, lid: OPEN * (1 - sh), low: .55 * sh, gx: key([[CA, .5], [CA + .28, .5], [CA + .42, 0, "out"]])(T), gy: 0, slit: .55 + .25 * pulse(T, CA + .3, .8), ear: [flick(T, CA + .3), flick(T, CA + .2) + flick(T, ST + 1.4)], tail: swish(T) }; };
function gang(T, i) {
  const [x, y, z, yes] = SEAT[i], t = tNar + GDEL[i], sh = yes ? .82 * seg(T, t, t + .6) + .18 * sblink(T, t + .5, .3, .5, .4) : quick(T, ST + 1.0), off = yes ? 0 : seg(T, tNar + .5, tNar + .95, "io");
  return { x, y, z, ry: -x * .035, headYaw: -x * .02 + (yes ? 0 : -38 * off) + wob(T * .4, 20 + i) * 4, headPitch: 3 + 4 * sh - 10 * off, headTilt: (i % 2 ? 6 : -6) * sh + wob(T * .5, 30 + i) * 3, breath: Math.sin(T * 2.4 + i * 1.7), eyeT: .1, sink: 3, lid: OPEN * (1 - sh), low: .55 * sh, gx: -.8 * off, gy: .3 * off, slit: .6, ear: [flick(T, ST + .5 + i * .37), flick(T, ST + 1.2 + i * .5) + (yes ? 0 : flick(T, tNar + 1.1))], tail: swish(T, i * 1.3) };
}
// ---------------------------------------------------------------- stranger and the walking cat. The cat stops with its nose at the fingers.
const RYW = -62, STOP = [0, 0], tStop = tHand - .12, tGo = HA - .5, WALKD = 540, sWalk = T => { const u = clamp((T - tGo) / (tStop - tGo)); return WALKD * (u < .8 ? u / .8 * .87 : .87 + .13 * EASE.out((u - .8) / .2)); };
function walker(T) {
  const s = sWalk(T), l = WALKD - s, amp = 1 - seg(T, tStop - .3, tStop + .05), rub = seg(T, tStop + .15, tStop + .6), r = RAD * RYW;
  return { x: STOP[0] - Math.sin(r) * l, z: STOP[1] - Math.cos(r) * l, ry: RYW, dist: s, amp, reach: 16 * seg(T, tStop - .5, tStop) + 14 * rub, headYaw: 22 - 10 * seg(T, tStop - .5, tStop) + 5 * Math.sin(s * .02) * amp + 8 * rub, headPitch: -5 + 5 * rub, headTilt: 15 * rub + 3 * Math.sin(T * 5) * rub, lid: OPEN * (1 - .95 * rub), low: .28 * rub, eyeT: .1, sink: 3, gx: 0, gy: .1, slit: .6, ear: [flick(T, HA + .5) + 8 * rub, flick(T, HA + 1.3) + 8 * rub], breath: Math.sin(T * 2.6), tail: i => [3.2 * Math.sin(T * 3.4 - i * .5) + (i > 5 ? 7 : 0), i < 2 ? -7 : i > 5 ? 9 : 1] };
}
function otis(T) {
  const tch = seg(T, tStop - .05, tStop + .35), a = seg(T, HA - .3, HA + .3, "back");
  return { x: -330, z: 690, ry: 74, bob: -262, breath: Math.sin(T * 2) * 1.5, pitch: 13, feet: { R: [205, 0, 0], L: [225, 0, 0] }, spread: 6, R: { a: 10, e: 6, w: 10, f: 30, ef: 34 }, L: { a: 6, e: 4 + 3 * tch, w: 8 + 14 * tch, f: 60 + 5 * a, ef: 14 - 6 * a, curl: .28 + .12 * Math.sin(T * 2.2) * (1 - tch) }, hyaw: 0, hpitch: 6 + 4 * tch, htilt: 5 * tch, curl: .5, face: { gx: .1, gy: -.5, lid: (OPEN - .1 - .55 * tch) * (1 - sblink(T, HA + .15, .35, .6, .35)), low: .45 * tch, brow: .4 + .4 * tch, smile: .45 + .45 * tch, open: .25 * tch, w: 21 + 3 * tch, blush: .3 } };
}

// ---------------------------------------------------------------- cameras [x, y, z, picture px per unit, yaw, pitch, roll]
const LG = k => k.map(([t, v, e]) => [t, [v[0], v[1], v[2], Math.log(v[3]), v[4], v[5], v[6]], e]);
const TWO = [8, 668, 130, 1.72, -4, 3, 0], C1 = key(LG([[0, TWO], [HW, [14, 660, 130, 1.78, 5, 4, 0], "soft"]])), HX = [-210, 762, 185];
const C2 = key(LG([[HW, [HX[0], HX[1] - 28, HX[2], 2.55, 56, 3, 1]], [CA, [HX[0], HX[1], HX[2], 3.25, 49, 1, -1], "soft"]]));
const C3 = key(LG([[CA, [0, 640, 150, 2.75, -9, 2, 1.5]], [CA + .3, [0, 645, 150, 2.95, -7, 2, 1], "out"], [ST - .1, [0, 652, 150, 3.35, 3, 1, 0], "soft"], [tNar - .1, [0, 455, 330, 1.12, 5, 9, 0], "io"], [HA, [0, 455, 330, 1.2, -4, 8, 0], "soft"]]));
const C4 = key(LG([[HA, [40, 440, 640, 1.18, 16, 6, 0]], [tStop, [-10, 455, 690, 1.34, 4, 5, 0], "soft"], [WH, [10, 465, 700, 1.46, -4, 4, 0], "soft"]]));
const C5 = key(LG([[WH, [HX[0], 786, HX[2], 3.7, 50, 0, 2]], [tTwo, [HX[0], 786, HX[2], 5.0, 50, 0, 0], "soft"]])), C6 = key(LG([[tTwo, [12, 690, 130, 1.86, -8, 1, -2]], [tBreak, [12, 690, 130, 2.0, -3, 1, -1.5], "soft"], [EN, [30, 680, 130, 1.8, 0, 2, 0], "soft"], [EN + .75, [130, 660, 130, 2.15, -8, 2, 0], "io"], [END - .95, [140, 660, 130, 2.25, -8, 2, 0], "soft"], [END, TWO, "io"]]));
const camAt = T => T < HW ? C1(T) : T < CA ? C2(T) : T < HA ? C3(T) : T < WH ? C4(T) : T < tTwo ? C5(T) : C6(T);

const eyeL = () => st.project(LENA.world(BN.head, [43, 893, 100])), eyeC = () => st.project(new THREE.Vector3(-45, 450, 120).applyMatrix4(GIN.uB.value[2]).toArray());
// the stare as a tight line between two eyes; it snaps on "breaks"
function stareLine(T) {
  const a = eyeL(), b = eyeC(), u = seg(T, tTwo + .02, tTwo + .22, "out"), s = T - tBreak, N = 40; if (u <= 0 || s > .75) return; const amp = 5 + 6 * seg(T, tTwo, tBreak); g.save(); g.lineCap = "round"; g.lineJoin = "round";
  const draw = pts => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.globalCompositeOperation = "source-over"; g.shadowColor = RED; g.shadowBlur = 46; g.strokeStyle = RED; g.lineWidth = 20; g.stroke(); g.shadowBlur = 0; g.strokeStyle = "#ffe3e0"; g.lineWidth = 7; g.stroke(); };
  if (s < 0) { const P = []; for (let i = 0; i <= N; i++) { const v = i / N; if (v > u) break; P.push([lerp(a[0], b[0], v), lerp(a[1], b[1], v) + Math.sin(v * Math.PI) * amp * Math.sin(T * 62 + v * 9)]); } if (P.length > 1) draw(P); }
  else { g.globalAlpha = clamp(1 - s / .7) ** 1.3; for (const [p, q] of [[a, b], [b, a]]) { const L = .5 * (1 - EASE.out(clamp(s / .6)) * .8), P = []; for (let i = 0; i <= N; i++) { const v = i / N; P.push([lerp(p[0], q[0], v * L) , lerp(p[1], q[1], v * L) + 260 * s * v * v + Math.sin(v * 8 - s * 20) * 40 * v * clamp(s * 6)]); } draw(P); } }
  if (s >= 0 && s < .5) { const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; g.globalAlpha = 1 - s / .5; for (let i = 0; i < 12; i++) { const an = i / 12 * TAU + .2, r0 = 30 + 190 * EASE.out(s / .5), r1 = r0 + 50 * (1 - s / .5); stroke([[m[0] + Math.cos(an) * r0, m[1] + Math.sin(an) * r0], [m[0] + Math.cos(an) * r1, m[1] + Math.sin(an) * r1]], i % 2 ? "#fffaf0" : PINK, 10); } } g.restore();
}
// two seconds, counted by two dots
function dots(T) { const a = tClose + .35; if (T < a - .1 || T >= CA) return; for (let i = 0; i < 2; i++) { const x = 540 + (i ? 118 : -118), y = 235, f = clamp(T - a - i * .98), p = seg(T, a - .1 + i * .08, a + .2 + i * .08, "back"); g.save(); g.translate(x, y); const k = p * (1 + .1 * hit(T, a + (i + 1) * .98, 7)); g.scale(k, k); g.shadowColor = "rgba(24,8,52,.5)"; g.shadowBlur = 26; g.fillStyle = "#2a1250"; g.beginPath(); g.arc(0, 0, 96, 0, TAU); g.fill(); g.shadowColor = "transparent"; g.lineWidth = 18; g.lineCap = "round"; g.strokeStyle = "rgba(255,250,240,.2)"; g.beginPath(); g.arc(0, 0, 76, 0, TAU); g.stroke(); if (f > 0) { g.strokeStyle = PINK; g.beginPath(); g.arc(0, 0, 76, -Math.PI / 2, -Math.PI / 2 + TAU * f); g.stroke(); } g.fillStyle = f > 0 ? "#fffaf0" : "rgba(255,250,240,.45)"; g.font = `900 96px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(i + 1, 0, 5); g.restore(); } }

// put the end of the walk where the nose meets the fingers
{ OTIS.pose(otis(tStop + .3)); const p = OTIS.tip("L"), r = RYW * RAD, d = 318; STOP[0] = p[0] - Math.sin(r) * d; STOP[1] = p[2] - Math.cos(r) * d; window.__tip = p; }
function pill(T, s, x, y, a, b) { const u = seg(T, a, a + .25, "back") * (1 - seg(T, b - .12, b)); if (u <= .02) return; g.save(); g.translate(x, y); g.scale(u, u); g.font = `900 64px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; const w = g.measureText(s).width; g.shadowColor = "rgba(24,8,52,.5)"; g.shadowBlur = 20; g.fillStyle = PINK; g.beginPath(); g.roundRect(-w / 2 - 38, -50, w + 76, 100, 50); g.fill(); g.shadowColor = "transparent"; g.fillStyle = "#2a1250"; g.fillText(s, 0, 4); g.restore(); }
function renderFrame(T) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; UW.uTime.value = T; U3.uT.value = T;
  const two = T < CA || T >= WH, many = T >= CA && T < HA, walk = T >= HA && T < WH; LENA.show(two); GIN.show(two || many); GANG.forEach((c, i) => { const v = many && T > ST - .15; c.show(v); if (v) c.pose(gang(T, i)); }); OTIS.show(walk); POUF.visible = walk; WAL.show(walk);
  if (two) { LENA.pose(lena(T)); GIN.pose(ginger(T)); } if (many) GIN.pose(starCat(T)); if (walk) { OTIS.pose(otis(T)); WAL.pose(walker(T)); }
  const v = camAt(T), ppu = Math.exp(v[3]), tense = T >= WH && T < EN ? 1 - seg(T, tBreak, tBreak + .45) : 0, sh = tense * (T > tTwo ? 3 : 1.5) + 12 * hit(T, tBreak, 9) * (T < EN ? 1 : 0);
  UW.uKeyC.value.copy(KEY0).multiplyScalar(1 - .34 * tense); UW.uSky.value.copy(SKY0).multiplyScalar(1 - .15 * tense);
  st.look({ t: v.slice(0, 3), ppu, yaw: v[4] + wob(T * .5, 5) * .25, pitch: v[5], roll: v[6], sx: wob(T * .7, 1) * 4 * 0 + wob(T * 24, 3) * sh, sy: wob(T * 24, 4) * sh });
  st.sun = { at: [v[0], v[1], v[2]], half: clamp(1250 / ppu, 420, 1500), soft: ppu > 2.2 ? 8 : 12 }; st.comp.range.value = ppu > 2.2 ? 230 : 480; st.comp.vig.value = .22 + .5 * tense; st.comp.bloom.value = .24; st.draw();
  if (T >= tTwo && T < EN) stareLine(T); if (T > HW) dots(T);
  const keys = ["this", "back", "soften", "smile", "close", "two", "watch", "narrowed", "more", "approach", "stranger", "threat", "slow", "blink", "breaks"], o = { accent: PINK, keys };
  say(T, "hook0", [3, 2], { ...o, x: 540, y: 330, size: 124, from: -1, to: S0.hook + TL.scenes[0].beats[1].start - .06, all: true });
  say(T, "hook1", [3, 2], { ...o, x: 540, y: 330, size: 124, to: HW - .02 });
  say(T, "how0", [2, 3, 2], { ...o, part: [0, 2], x: 540, y: 1480, size: 104, to: wordAt("how0", "like") - .08 });
  say(T, "how0", [3, 1], { ...o, part: [3, 7], x: 540, y: 1430, size: 104, to: HW + TL.scenes[1].beats[1].start - .06 });
  say(T, "how1", [3, 3], { ...o, x: 540, y: 1430, size: 104, to: CA - .02 });
  say(T, "cat0", [2], { ...o, x: 540, y: 330, size: 132, to: ST - .1 });
  say(T, "study0", [4], { ...o, part: [0, 4], x: 540, y: 250, size: 100, to: wordAt("study0", "cats") - .06 });
  say(T, "study0", [2, 2], { ...o, part: [4, 8], x: 540, y: 250, size: 100, to: wordAt("study0", "back") - .04 });
  say(T, "study0", [3], { ...o, part: [8, 11], x: 540, y: 290, size: 110, to: HA - .02 });
  say(T, "hand0", [3, 2], { ...o, part: [0, 5], x: 540, y: 250, size: 104, to: wordAt("hand0", "to") - .05 });
  say(T, "hand0", [3, 2], { ...o, part: [5, 10], x: 540, y: 250, size: 104, to: WH - .02 });
  say(T, "why0", [2, 1], { ...o, part: [0, 3], x: 540, y: 270, size: 116, to: tTwo - .03, accent: "#ff8a8a" });
  say(T, "why0", [4], { ...o, part: [3, 7], x: 540, y: 330, size: 104, to: WH + TL.scenes[5].beats[1].start - .06, accent: "#ff8a8a" });
  say(T, "why1", [4, 2], { ...o, x: 540, y: 300, size: 110, to: EN - .02 });
  say(T, "end0", [3, 2], { ...o, x: 540, y: 330, size: 124, to: END - .42 });
  pill(T, "18 cats studied", 540, 372, wordAt("study0", "small"), wordAt("study0", "cats") + .1);
  if (T > END - .3) say(T, "hook0", [3, 2], { ...o, x: 540, y: 330, size: 124, from: END - .3, to: END + 9, all: true, keys: [] });
  seriesTag("Animals", "1", 420, 170, Math.max(1 - seg(T, 2.5, 2.8), seg(T, END - .4, END - .2)), PINK);
}
st.look({ t: [0, 700, 0], ppu: 1 }); st.render();
