// ep81: the rubbery pencil. All 3D; pose, pencil, smear and camera are pure functions of T. While it is bounced the picture shows what the viewer SEES: the far end lags (BD, "how much" = rub(T)), so it whips like rubber. The moment it is stopped, and in the slow-motion explanation, the pencil is the rigid straight one.
{ // own block: tools/stage3d already uses short global names (renderFrame still becomes global)
const S0 = Object.fromEntries(TL.scenes.map(s => [s.id, s.start])), END = TL.total, HO = S0.how, RE = S0.reveal, WH = S0.why, MO = S0.more, EN = S0.end, ACC = "#ffe14a", PINK = "#ff7fb0", CY = "#7df3ff";
const tLoose = wordAt("how0", "loosely"), tNear = wordAt("how0", "near"), tBounce = wordAt("how1", "bounce"), tNever = wordAt("reveal0", "never"), tEvery = wordAt("reveal1", "every"), tPerf = wordAt("reveal1", "perfectly"), tMoves = wordAt("why0", "moves"), tTilts = wordAt("why0", "tilts"), tBlur = wordAt("why1", "blur"), tAnd = wordAt("why1", "and"), tCurved = wordAt("why1", "curved"), tOnly = wordAt("more0", "only"), tCant = wordAt("more1", "can't");
const st = toonStage(); study3(st); const OT = personV3(st, { ...LOOK3.otis, wear: "hoodie", top: "#3a4cc0", rib: "#2b3a9a", jeans: "#d8d2ea" }), PA = pencil3(st), PB = pencil3(st, 30), RUL = ruler3(st), DUST = dust3(st, 40, [1200, 900, 700], [0, 800, 0]); DUST.material.uniforms.uA = { value: .22 }; UW.uKey.value.set(-.42, .70, .70).normalize();
const LG = k => k.map(([t, v, e]) => [t, [v[0], v[1], v[2], Math.log(v[3]), v[4], v[5], v[6] || 0], e]);

// ---------------------------------------------------------------- the motion: the hand goes up and down (A) while the pencil tilts (B), a third of a cycle apart. That is the mix that looks most rubbery (about 3 per second, 120 degrees: Thaler et al. 2007)
const A = 30, B = 16, PHI = .42, HZ = 3, P0 = .80, LAG = 2.1, lift = p => A * Math.sin(TAU * p), tilt = p => B * Math.sin(TAU * (p + PHI));
const run = (ks, t0, v0) => { const f = key(ks), d = 1 / 240, a = [v0], n = Math.ceil(6 / d); for (let i = 0; i < n; i++) a.push(a[i] + f(t0 + (i + .5) * d) * d); return t => { const u = clamp((t - t0) / d, 0, n - 1.01), i = Math.floor(u); return lerp(a[i], a[i + 1], u - i); }; };
const tFrz = RE + .06, phHow = run([[tBounce, 0], [tBounce + .45, HZ, "soft"]], HO, 0), pStop = (() => { const p = phHow(tFrz); return Math.floor(p) + (p % 1 < .55 ? .55 : 1.55); })();
const STEP = [tEvery + .02, tEvery + .34, tEvery + .68, tPerf - .06], phRe = T => phHow(tFrz) + (pStop - phHow(tFrz)) * seg(T, tFrz, tFrz + .14, "out") + STEP.reduce((s, t, i) => s + [.27, .24, .26, .23][i] * seg(T, t, t + .11, "io"), 0);
const W0 = WH + .15, W1 = tBlur - .12, phWh = T => .15 + seg(T, W0, W1, "lin") + .9 * Math.max(0, T - W1 - .35);   // after the melt one crisp, straight pencil keeps sweeping slowly inside the blur
const ph = T => T < HO ? P0 + HZ * T : T < RE ? phHow(T) : T < WH ? phRe(T) : T < MO ? phWh(T) : T < EN ? HZ * (T - MO) + .1 : P0 + HZ * (T - END);
const amp = T => T >= HO && T < tFrz ? seg(T, tBounce, tBounce + .5) : 1;
const rub = T => T < HO ? 1 : T < tFrz ? seg(T, tBounce, tBounce + .45) : T < WH ? 1 - seg(T, tFrz, tFrz + .34, "back") : T < MO ? 0 : 1, BD = (r, k) => [TAU * (r + PHI), B * RAD, LAG, k];
// the smear: how much of the last cycle is still in the eye (about 0.07 s at 3 per second)
const WIN = .17, win = T => T < RE ? WIN * amp(T) : T < WH ? WIN * (1 - seg(T, tFrz, tFrz + .2)) : WIN;
const loose = T => 6 * Math.sin((T - HO) * 9) * Math.exp(-(T - HO) * 2) + 13 * Math.sin((T - tLoose) * 8.5) * seg(T, tLoose, tLoose + .12) * Math.exp(-(T - tLoose) * 1.25);

// ---------------------------------------------------------------- the boy
const WR = [166, 690, 186], WL = [-84, 640, 196], CURL = [.2, 1.25, .95, .8, .65], two = T => false, hold2 = T => T >= tFrz && T < WH;   // hold2: the other hand lays the ruler along the pencil
function boy(T) {
  const joy = T > tBounce && T < RE ? seg(T, tBounce + .8, tBounce + 1.2) : 0, br = Math.sin(T * 2.2), wow = T < HO || T >= EN, frz = T >= tFrz && T < WH, wh = T >= WH && T < MO, mo = T >= MO && T < EN, I = idle3(T, .3);
  return { ...I, x: 0, z: 0, ry: 0, breath: br * 1.6, yaw: 4 + (mo ? 5 * Math.sin(T * 1.6) : 0), htilt: (wow ? 6 * Math.sin(T * 1.3 + .5) : frz ? -7 * seg(T, tFrz + .1, tFrz + .5) : mo ? 5 * Math.sin((T - MO) * 1.7) : 3 * wob(T * .7, 3)) + 2, hyaw: 6 + (mo ? 4 * Math.sin((T - MO) * 1.6) : 5 * wob(T * .6, 5)), hpitch: wow ? -2 + 2 * Math.sin(T * 5) : frz ? 5 : mo ? -1 : 4,
    shrug: mo ? .9 * seg(T, tCant - .1, tCant + .25) * (1 - seg(T, tCant + 1, tCant + 1.5)) : 0,
    face: { gx: mo ? -.3 + .2 * Math.sin((T - MO) * 2.6) : .1 + .12 * wob(T * 1.1, 9), gy: wow ? -.5 : -.6, lid: (frz ? 1.16 : 1.05) * blink(T + .9, 1), brow: wow ? .75 : frz ? 1.0 * seg(T, tFrz, tFrz + .2) : mo ? .6 : .35, worry: mo ? .5 * seg(T, tCant - .1, tCant + .2) : 0, open: wow ? .42 + .12 * Math.sin(T * 6) : frz ? .5 * pulse(T, tFrz, 1.5) : .45 * joy, smile: wow ? .95 : frz ? .3 : mo ? .15 : .6 + .35 * joy, w: wow ? 24 : 21, blush: .35 },
    R: { a: 30, f: 40, e: 10, w: 4, pr: 60, toW: WR, pole: [.8, -.6, .1], ik: 1, curl: CURL }, L: hold2(T) ? { a: 30, f: 40, e: 10, w: 4, pr: 60, toW: WL, pole: [-.8, -.6, .1], ik: 1, curl: CURL } : { a: 12, f: 6, e: 6, b: 14, w: 6, pr: -38 } };
}
// where thumb and first finger meet, read from the posed hand
const JH = MODELS3.v3_hand.joints, HG = OT.parts.filter(m => m.name === "hand").map(m => m.geometry), tips = [0, 1].map(f => { const a = HG[0].attributes.rest, o = [], c = JH[f][3]; for (let i = 0; i < a.count; i++) if (Math.hypot(a.getX(i) - c[0], a.getY(i) - c[1], a.getZ(i) - c[2]) < 11) o.push(i); return o; });
const pinch = h => { const p = HG[h].attributes.position, m = tips.map(I => { const s = [0, 0, 0]; for (const i of I) { s[0] += p.getX(i); s[1] += p.getY(i); s[2] += p.getZ(i); } return s.map(v => v / I.length); }); return V.mix(m[0], m[1], .5); };
// the springs of poseAt would swallow a shake at 3 per second, so the wrist target is set after them
function poseBoy(T, yR, yL) { const { P, lag } = OT.flow(boy, T); P.R.toW = [WR[0], WR[1] + yR, WR[2]]; if (hold2(T)) P.L.toW = rulerHand(T); OT.pose(P, lag); return [pinch(0), null]; }
const rulIn = T => seg(T, tFrz + .2, tFrz + .6, "out"), rulM = T => M4.mul(M4.t(gripAt[0], gripAt[1] + lift(ph(T)), gripAt[2]), M4.rz(-tilt(ph(T))), M4.t(-262 - 330 * (1 - rulIn(T)), -PR * .9 - 20, 5), M4.s(.78, 1, 1));
const gripAt = [...WR]; const rulerHand = T => { const v = new THREE.Vector3(-14, -26, 0).applyMatrix4(rulM(T)); return [v.x + HOFF[0], v.y + HOFF[1], v.z + HOFF[2]]; }, HOFF = [-10, -14, 0];
const pen = (c, dy, a, s = 1) => M4.mul(M4.t(c[0], c[1] + dy, c[2]), M4.ry(s > 0 ? 180 : 0), M4.rz(a));

// ---------------------------------------------------------------- cameras [x, y, z, picture px per unit, yaw, pitch, roll]
const K0 = [46, 708, 120, 3.0, 0, 2, 0], C1 = key(LG([[0, K0], [HO, [52, 700, 120, 3.3, 5, 3, 1], "soft"]]));
const C2 = key(LG([[HO, [44, 706, 150, 2.75, 9, 5, 0]], [tNear, [36, 704, 160, 2.95, 6, 4, 0], "soft"], [tBounce - .05, [36, 702, 160, 3.02, 3, 4, 0], "soft"], [tBounce + .5, [44, 702, 130, 3.0, -4, 2, 0], "io"], [RE, [42, 700, 130, 3.05, 3, 2, -1], "soft"]]));
const C3 = key(LG([[RE, [42, 700, 130, 3.05, 3, 2, -1]], [tFrz + .25, [24, 690, 140, 2.95, 0, 1, 1], "out"], [WH, [24, 686, 140, 3.05, -4, 2, 0], "soft"]]));
const C4 = key(LG([[WH, [46, 692, 150, 3.05, 4, 1, 0]], [tBlur, [44, 690, 150, 3.1, 0, 0, 0], "soft"], [MO, [40, 688, 150, 3.35, -3, 0, 0], "soft"]]));
const C5 = key(LG([[MO, [46, 712, 130, 2.8, 9, 3, 0]], [EN, [40, 690, 150, 3.7, -7, 2, 1], "soft"]]));
const C6 = key(LG([[EN, [56, 696, 130, 3.5, -7, 3, 0]], [END, K0, "io"]]));
const camAt = T => T < HO ? C1(T) : T < RE ? C2(T) : T < WH ? C3(T) : T < MO ? C4(T) : T < EN ? C5(T) : C6(T);

// ---------------------------------------------------------------- flat layer
function arrow2(p, q, w, c, a) { if (a <= .02) return; { const m = Math.min(0, 1012 - w * 1.2 - Math.max(p[0], q[0])); p = [p[0] + m, p[1]]; q = [q[0] + m, q[1]]; } const L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, u = [(q[0] - p[0]) / L, (q[1] - p[1]) / L], n = [-u[1], u[0]], hd = w * 2, s = (d, o) => [d[0] + n[0] * o, d[1] + n[1] * o], bk = (d, k) => [d[0] - u[0] * k, d[1] - u[1] * k], pts = [s(bk(p, -hd), w / 2), s(bk(q, hd), w / 2), s(bk(q, hd), w * 1.2), q, s(bk(q, hd), -w * 1.2), s(bk(q, hd), -w / 2), s(bk(p, -hd), -w / 2), s(bk(p, -hd), -w * 1.2), p, s(bk(p, -hd), w * 1.2)]; g.save(); g.globalAlpha = a; g.lineJoin = "round"; g.beginPath(); pts.forEach((v, i) => g[i ? "lineTo" : "moveTo"](...v)); g.closePath(); g.lineWidth = 16; g.strokeStyle = "rgba(24,8,52,.75)"; g.stroke(); g.lineWidth = 4; g.fillStyle = c; g.strokeStyle = c; g.fill(); g.stroke(); g.restore(); }
function arc2(o, r, a0, a1, w, c, a) { if (a <= .02) return; const pts = []; for (let i = 0; i <= 20; i++) { const u = lerp(a0, a1, i / 20); pts.push([o[0] + Math.cos(u) * r, o[1] + Math.sin(u) * r]); } g.save(); g.globalAlpha = a; stroke(pts, "rgba(24,8,52,.75)", w + 14); stroke(pts, c, w); for (const [e, d] of [[a0, -1], [a1, 1]]) { const x = o[0] + Math.cos(e) * r, y = o[1] + Math.sin(e) * r, t = [-Math.sin(e) * d, Math.cos(e) * d], n = [Math.cos(e), Math.sin(e)]; g.beginPath(); g.moveTo(x + t[0] * w * 2.1, y + t[1] * w * 2.1); g.lineTo(x + n[0] * w * 1.3, y + n[1] * w * 1.3); g.lineTo(x - n[0] * w * 1.3, y - n[1] * w * 1.3); g.closePath(); g.lineWidth = 14; g.strokeStyle = "rgba(24,8,52,.75)"; g.lineJoin = "round"; g.stroke(); g.fillStyle = c; g.fill(); } g.restore(); }
const lineG = (pts, c, w, blur = 26) => { g.save(); g.shadowColor = c; g.shadowBlur = blur; stroke(pts, "rgba(24,8,52,.6)", w + 10); stroke(pts, c, w); g.shadowBlur = 0; stroke(pts, "#ffffff", w * .4); g.restore(); };
// the edge of the smear: the furthest every point of the pencil ever gets (computed from the same motion, not drawn by hand)
const edge = (() => { const o = []; for (let i = 0; i <= 40; i++) { const x = lerp(-PE, PL, i / 40); let m = 0; for (let k = 0; k < 90; k++) m = Math.max(m, lift(k / 90) + x * Math.sin(tilt(k / 90) * RAD)); o.push([x, m + PR]); } return o; })();

function renderFrame(T) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; UW.uTime.value = T; U3.uT.value = T;
  const p = ph(T), k = amp(T), wh = T >= WH && T < MO, mo = two(T), dg = T >= HO && T < tBounce + .4 ? loose(T) * (1 - seg(T, tBounce, tBounce + .3)) : 0, still = T >= HO && T < tBounce, yB = lift(p + .5);
  if (hold2(T)) { const [q] = poseBoy(T, k * lift(p), 0); gripAt[0] = q[0]; gripAt[1] = q[1] - k * lift(p); gripAt[2] = q[2]; } const [cR, cL] = poseBoy(T, k * lift(p), k * yB), base = [cR[0], cR[1] - k * lift(p), cR[2]];
  // what the eye keeps: older positions are fainter
  const eye = (PX, c0, q, w, s, n) => i => { const u = i / n, r = q - w * u; return [pen(c0, k * lift(r), k * tilt(r) + dg, s), .11 * (1 - .8 * u) * 44 / n, BD(r, rub(T))]; };
  PB.solid(null); PB.ghosts(null); RUL.set(null);
  if (wh) { // slow motion: 9 moments of one swing are left standing, then they melt into the smear
    const m = seg(T, tBlur - .08, tBlur + .5), done = clamp((p - .15)) * 9; PA.solid(pen(base, lift(p), tilt(p)));
    PA.ghosts(i => { if (i < 9) { if (i > done) return null; const r = .15 + i / 9; return [pen(base, lift(r), tilt(r)), .8 * (1 - m) * clamp((done - i) * 3)]; } const r = .15 + (i - 9) / 35; return [pen(base, lift(r), tilt(r)), .13 * m]; });
  } else { const w = win(T); const b = BD(p, rub(T)); if (still || w < .012) { PA.ghosts(null); PA.solid(pen(base, k * lift(p), k * tilt(p) + dg), b); } else { PA.solid(pen(base, k * lift(p), k * tilt(p) + dg), b); PA.ghosts(eye(PA, base, p, w, 1, 44)); } }
  if (hold2(T)) RUL.set(rulM(T));
  const glint = T >= RE && T < WH ? seg(T, tPerf + .3, tPerf + .95, "soft") : 0, gA = lift(p), gB = tilt(p) * RAD;
  const v = camAt(T), ppu = Math.exp(v[3]), sh = 7 * hit(T, tFrz + .05, 9); st.look({ t: v.slice(0, 3), ppu, yaw: v[4], pitch: v[5], roll: v[6], sx: wob(T * 24, 3) * sh, sy: wob(T * 24, 4) * sh }); st.sun = { at: [v[0] * .5, v[1], 60], half: clamp(1500 / ppu, 400, 900), soft: 9 }; st.comp.range.value = 420; st.comp.vig.value = .2; st.draw();
  const P3 = (x, y, z = base[2]) => st.project([x, y, z]);
  if (T >= HO && T < tBounce + .1) { // where to hold it: short side, long side
    const u = seg(T, tNear - .02, tNear + .25, "back") * (1 - seg(T, tBounce - .1, tBounce + .05)), br = (x0, x1, y, c) => { const a = P3(base[0] - x0, base[1] + y), b = P3(base[0] - x1, base[1] + y), x = lerp(a[0], b[0], clamp(u)); g.save(); g.globalAlpha = clamp(u); for (const [q, w] of [["rgba(24,8,52,.75)", 28], [c, 14]]) stroke([[a[0], a[1] + 34], a, [x, b[1]], [x, b[1] + 34]], q, w); g.restore(); };
    if (u > .02) { br(-PE, 2, 50, CY); br(14, PL, 50, "#fffaf0"); } }
  if (T > tBounce - .1 && T < RE) { const u = seg(T, tBounce - .05, tBounce + .2, "back") * (1 - seg(T, tBounce + .9, tBounce + 1.2)), y = base[1] + 6 * Math.sin(TAU * ph(T)); arrow2(P3(base[0] + 82, y + 58 * u), P3(base[0] + 82, y - 58 * u), 32, CY, clamp(u)); }
  if (glint > 0 && glint < 1) { const x = lerp(-PE, PL, glint), q = P3(base[0] - x * Math.cos(gB), base[1] + gA + x * Math.sin(gB) + 4), a = Math.sin(Math.PI * glint); glow(q[0], q[1], 130, "#fff6c0", .8 * a); g.save(); g.translate(q[0], q[1]); g.rotate(T * 1.5); g.globalAlpha = a; g.fillStyle = "#ffffff"; g.beginPath(); for (let i = 0; i < 8; i++) { const r = i % 2 ? 11 : 62, u = i / 8 * TAU; g[i ? "lineTo" : "moveTo"](Math.cos(u) * r, Math.sin(u) * r); } g.closePath(); g.fill(); g.restore(); }
  if (wh) { const o1 = 1 - seg(T, tBlur - .25, tBlur - .05), u = seg(T, tMoves - .02, tMoves + .22, "back") * o1, v2 = seg(T, tTilts - .02, tTilts + .22, "back") * o1; arrow2(P3(base[0] + 78, base[1] + 56 * u), P3(base[0] + 78, base[1] - 56 * u), 30, CY, clamp(u)); { const o = P3(...base); arc2(o, ppu * 243, Math.PI - .33 * v2, Math.PI + .33 * v2, 24, PINK, clamp(v2)); }
    const d = seg(T, tCurved - .35, tCurved + .25, "io") * (1 - seg(T, MO - .22, MO - .04)); if (d > .01) for (const s of [1, -1]) { const n = Math.max(2, Math.ceil(d * 41)); lineG(edge.slice(0, n).map(([x, m]) => P3(base[0] - x, base[1] + s * m)), PINK, 13); } }
  const o = { accent: ACC, keys: ["rubbery", "loosely", "end", "bounce", "bends", "straight", "moves", "tilts", "blur", "curved", "part", "can't"], x: 540, y: 1430 };
  const cap = (id, n, part, to) => say(T, id, n, { ...o, from: id === "hook0" && !part[0] ? -1 : undefined, part, all: true, size: 110, y: 1420, to });
  cap("hook0", [3], [0, 3], wordAt("hook0", "make") - .06); cap("hook0", [3, 1], [3, 7], HO - .02);
  cap("how0", [3], [0, 3], tNear - .06); cap("how0", [3], [3, 6], tBounce - .28); cap("how1", [2, 2], [0, 4], tBounce + 1.6);
  cap("reveal0", [3], [0, 3], tEvery - .06); cap("reveal1", [2], [0, 2], wordAt("reveal1", "it's") - .05); cap("reveal1", [2, 1], [2, 5], WH - .02);
  cap("why0", [2, 2], [0, 4], wordAt("why0", "at") - .05); cap("why0", [2, 2], [4, 8], WORDS.why1[0].t - .08); cap("why1", [3, 2], [0, 5], wordAt("why1", "together") - .05); cap("why1", [1], [5, 6], tAnd - .05); cap("why1", [3, 2], [6, 11], MO - .02);
  cap("more0", [3, 2], [0, 5], WORDS.more1[0].t - .06); cap("more1", [2, 2], [0, 4], wordAt("more1", "explain") - .02); cap("more1", [1, 2], [4, 7], EN - .02); cap("end0", [3, 1], [0, 4], END - .32);
  if (T >= MO && T < EN) { const u = seg(T, tOnly, tOnly + .3, "back") * (1 - seg(T, EN - .2, EN)); if (u > .02) { g.save(); g.translate(935, 400); g.rotate((8 + 6 * Math.sin(T * 5)) * RAD); g.scale(u, u); g.font = `900 320px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.shadowColor = "rgba(24,8,52,.6)"; g.shadowBlur = 40; g.fillStyle = ACC; g.fillText("?", 0, 0); g.restore(); } }
  if (T > END - .3) say(T, "hook0", [3], { ...o, part: [0, 3], size: 110, y: 1420, from: END - .3, to: END + 9, all: true, keys: [] });
  seriesTag("Try This On Yourself", "4", 260, 150, Math.max(1 - seg(T, 2.1, 2.4), seg(T, END - .4, END - .2)), ACC);
}
st.look({ t: [0, 700, 0], ppu: 1 }); PA.ghosts(i => [pen([0, 0, 0], 0, 0), .5]); PB.ghosts(i => [pen([0, 0, 0], 0, 0), .5]); st.render(); PA.ghosts(null); PB.ghosts(null);
}
