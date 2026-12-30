// ep86: one finger on the forehead. All 3D; poses, camera and the balance point are pure functions of T. The balance point is computed from the posed body (segment weights below), not drawn by hand.
{
const S0 = Object.fromEntries(TL.scenes.map(s => [s.id, s.start])), END = TL.total, HO = S0.how, WH = S0.why, LE = S0.lean, BL = S0.block, EN = S0.end, ACC = "#ffe14a", PINK = "#ff4fa0", LIME = "#8dff5a";
const w = wordAt, tSit = w("how0", "sit"), tFeet = w("how0", "feet"), tFlat = w("how0", "flat"), tArms = w("how0", "arms"), tCross = w("how0", "crossed"), tFing = w("how1", "finger"), tFore = w("how1", "forehead"), tNow = w("how2", "now"), tStand = w("how2", "stand"), tBal = w("why0", "balance"), tHas = w("why1", "has"), tOver = w("why1", "over"), tFt = w("why1", "feet"), tLean = w("lean0", "lean"), tUp = w("lean1", "up"), tWay = w("block0", "way"), tBF = w("block0", "finger");
const TOUCH = tFore + .02;
const st = toonStage(); lounge3(st);
const SIT = personV3(st, { ...LOOK3.otis, wear: "sweater", top: "#ffc531", rib: "#f0a81c", jeans: "#f6e8d6", shoe: "#ff5f7a" }), FR = personV3(st, { ...LOOK3.mai, top: "#ef5a6f", rib: "#d8465c", jeans: "#33407e", band: "#ffc531", shoe: "#fff1e2" }), DUST = dust3(st, 40, [1200, 900, 700], [100, 700, 0]); DUST.material.uniforms.uA = { value: .2 }; UW.uKey.value.set(.06, .55, .83).normalize();
const LG = k => k.map(([t, v, e]) => [t, [v[0], v[1], v[2], Math.log(v[3]), v[4], v[5], v[6] || 0], e]);

// ---------------------------------------------------------------- effort: he pushes in surges, the finger stays. e(T) 0..1; the last frame continues into frame 0
// one attempt = push up fast, hang there trembling, drop back. att(u): u in seconds from the start of the push
const PER = 1.3, att = u => u <= 0 || u >= 1.02 ? 0 : seg(u, 0, .24, "out") * (1 - seg(u, .84, 1.0, "in")), loopE = T => att((((T / PER + .30) % 1 + 1) % 1) * PER);
const TRY = [tStand - .02, tStand + 1.45], tAsk = w("why1", "stand"), eff = T => T < HO ? loopE(T) * (1 - seg(T, HO - .3, HO - .05)) : T < WH ? att(T - TRY[0]) + att(T - TRY[1]) : T < LE ? .8 * att(T - tAsk) : T < EN + .2 ? 0 : loopE(T - END);
// "in the way": the finger waits in front of him, he swings forward into it twice, stops dead and is bounced back
const HIT = [tBF - .02, tWay + .02], swing = T => T < BL || T >= EN + .3 ? 0 : HIT.reduce((q, t) => Math.max(q, seg(T, t - .5, t - .04, "io") * (1 - seg(T, t + .3, t + .66))), 0), ready = T => T < BL ? 0 : 1 - seg(T, HIT[1] + .5, EN + .15);
const lean = T => T < LE || T >= BL ? 0 : seg(T, tLean - .1, tLean + 1.45, "io") * (1 - seg(T, tUp - .2, tUp + .68)), rise = T => T < LE || T >= BL ? 0 : seg(T, tUp - .32, tUp + .55, "io");
const open = T => T >= HO && T < tCross + .3 ? 1 - seg(T, tArms + .05, tCross + .15) : 0;      // 1 = arms not crossed
const FX = 170, HIPY = 252;
function sitter(T) {
  const e = eff(T), L = lean(T), r = rise(T), back = T >= HO && T < tFlat + .5 ? 1 - seg(T, tSit, tSit + .45) : 0, off = seg(L, .72, 1) * (1 - r), I = idle3(T, 0, .6), joy = seg(T, tUp + .3, tUp + .7) * (T < BL ? 1 : 0), sit = 1 - r;
  const x = 46 * e + 44 * back + lerp(0, 30, off) + r * FX * 1.02, hop = 34 * Math.sin(Math.PI * clamp((T - tUp - .75) / .36)) * (T < BL ? 1 : 0);
  const foot = (z, yaw, k) => { // heels lift a little with each push; in "feet flat" both feet come down one after the other
    const tap = T >= HO && T < WH ? 1 - seg(T, k ? tFlat - .06 : tFeet - .02, k ? tFlat + .14 : tFeet + .18) : 0, th = 24 * e * (k ? .6 : 1), [dz, dy] = footV3(th); return { p: [FX + (tap ? 46 * tap : 0) + dz + 4, 52 + dy + 48 * tap + hop, z], yaw, pitch: th - 24 * tap, toe: th * .8 }; };
  const s = T < HO || T >= EN || (T >= tStand && T < WH) || (T >= BL && swing(T) > .5);
  return { x, z: 0, ry: 90, bob: HIPY - 418 + 40 * e + 3 * e * Math.sin(T * 47) + r * (418 - HIPY - 4) + hop, breath: I.breath, hp: 38 * L - 3 - 16 * e + 16 * swing(T), pitch: -4 + 48 * L - 1 * e - 4 * ready(T) * (1 - swing(T)) + 27 * swing(T), yaw: 7 * wob(T * 5, 4) * e, hpitch: -10 * e - 24 * L + 3 - 14 * HIT.reduce((q, t) => q + (T > t ? hit(T, t, 4) : 0), 0) * (T >= BL ? 1 : 0), hyaw: T >= HO && T < tFing ? 14 * pulse(T, tCross, 1.2) : 0, htilt: 5 * wob(T * 4.2, 6) * e, shrug: .75 * e, knee: .02,
    feetW: { R: foot(-46, 97, 0), L: foot(46, 83, 1) },
    face: { gx: T >= WH && T < LE ? .1 : .15, gy: (T >= tFing && T < tStand) ? .8 : T >= WH && T < LE ? -.45 : .2 + .3 * e, lid: 1.05 * blink(T + .6, 2), brow: joy ? .8 : T >= tFing && T < tStand ? .8 : .1, strain: s ? .75 * e : .25 * e, open: joy ? .6 * joy : s ? .1 : 0, smile: joy ? .95 : T >= HO && T < tStand ? .55 : L ? .5 : .25, w: 22, blush: .3 + .2 * e, worry: T >= WH && T < LE ? .45 : 0 },
    R: { a: 20, f: 14, e: 8, b: 26, w: 4, pr: -30, curl: .45, k: 1 - open(T) }, L: { a: 20, f: 14, e: 8, b: 26, w: 4, pr: -30, curl: .45, k: 1 - open(T) } };
}
const XR = [-50, 668, 100], XL = [22, 640, 70];
function poseSitter(T) {
  const { P, lag } = SIT.flow(sitter, T); const arms = (s, q) => { const k = P[s].k; if (k > .01) { P[s].toW = SIT.world(1, q); P[s].ik = clamp(k); P[s].pole = [(s === "R" ? .8 : -.8), -.7, .1]; } };
  SIT.pose(P, lag); arms("R", XR); arms("L", XL); P.R.pr = lerp(P.R.pr, 90, P.R.k); P.L.pr = lerp(P.L.pr, 90, P.L.k); SIT.pose(P, lag);
}
const FORE = [0, 968, 90], forehead = () => SIT.world(2, FORE);

// a higher hairline, so the fingertip lands on bare skin
{ const a = SIT.parts.find(m => m.name === "hair").geometry.attributes.position; for (let i = 0; i < a.count; i++) { const y = a.getY(i), z = a.getZ(i); a.setY(i, y + 44 * EASE.soft(clamp((z - 10) / 60)) * EASE.soft(clamp((1030 - y) / 70))); } a.needsUpdate = true; }
// where the finger waits in the "in the way" scene: the forehead at the moment of the first hit
let WAIT = null; const waitAt = () => { if (!WAIT) { poseSitter(HIT[0] + .03); WAIT = forehead(); } return WAIT; };

// ---------------------------------------------------------------- the friend
const OX = 418;
const walkA = stroll(t => ({ x: OX + 330 * seg(t, LE + .1, LE + 1.0), z: 0, ry: -90 }), { phase: .2, cadence: 1.5 }), walkB = stroll(t => ({ x: OX, z: 0, ry: -90 }), { phase: .2, cadence: 1.5 }), walkC = stroll(t => ({ x: OX + 128, z: 0, ry: -90 }), { phase: .2, cadence: 1.5 }), walk = t => t < BL ? walkA(t) : t < EN ? walkC(t) : walkB(t);
const on = T => T < HO ? 1 - seg(T, HO - .12, HO + .02) * 0 : T < tFing ? 1 - seg(T, HO, HO + .4) : T < LE ? seg(T, tFing + .1, TOUCH, "io") : T < BL ? 1 - seg(T, LE, LE + .35) : 1;   // 1 = fingertip on the forehead
function friend(T) { const o = on(T), up = T > HO && T < tFore ? seg(T, tFing - 1.25, tFing - .85, "back") * (1 - seg(T, tFore - .4, tFore - .08)) : 0, W2 = walk(T), smug = T < HO || T >= BL || (T > tStand && T < WH); return { ...W2, hyaw: 4 + (T >= EN ? 16 * seg(T, EN + .2, EN + .7) * (1 - seg(T, END - .6, END - .1)) : 0), hpitch: 6 + 1.5 * Math.sin(T * 2), htilt: smug ? 4 * Math.sin(T * 1.7) : 0,
  face: { gx: 0, gy: -.25, lid: 1.02 * blink(T + 1.7, 5), brow: smug ? .6 : .3, smile: smug ? .85 : .6, open: smug ? .12 : 0, w: 23, blush: .25 },
  R: { a: lerp(12, 40, o), f: lerp(lerp(-10, 60, o), 38, up), e: lerp(5, 10, o), b: lerp(18, 12, o) + 92 * up + 9 * up * Math.sin(T * 13), w: 2, pr: 40, hand: "point", wf: 0 }, L: { a: 12, f: 4, e: 6, b: 18, w: 6, pr: -38 } }; }
const HG = FR.parts.filter(m => m.name === "hand")[0].geometry, TIP = (() => { const a = HG.attributes.rest, c = MODELS3.v3_hand.joints[1][3], o = []; for (let i = 0; i < a.count; i++) if (Math.hypot(a.getX(i) - c[0], a.getY(i) - c[1], a.getZ(i) - c[2]) < 11) o.push(i); return o; })();
const tipAt = () => { const p = HG.attributes.position, s = [0, 0, 0]; for (const i of TIP) { s[0] += p.getX(i); s[1] += p.getY(i); s[2] += p.getZ(i); } return s.map(v => v / TIP.length); };
function poseFriend(T, goal) { // the wrist is moved until the fingertip sits on the goal
  const { P, lag } = FR.flow(friend, T), o = on(T); if (o < .02) { FR.pose(P, lag); return; } const q = V.add(goal, V.mul([120, 80, 30], 1 - o)); P.R.ik = clamp(o * 2.2); P.R.pole = [.5, -.85, -.1]; P.R.toW = V.add(q, [92, 0, 6]);
  for (let i = 0; i < 9; i++) { FR.pose(P, lag); const d = V.sub(q, tipAt()); if (i === 8 || V.len(d) < 1) break; P.R.toW = V.add(P.R.toW, d); }
}

// ---------------------------------------------------------------- balance point: rough segment weights (share of body weight) times where each segment is
const SEGM = [[2, [0, 900, 0], .08], [1, [0, 640, 0], .30], [0, [0, 490, 0], .20], [BN.R.hand, [200, 600, 0], .05], [BN.L.hand, [-200, 600, 0], .05], [BN.R.leg, [46, 326, 0], .10], [BN.L.leg, [-46, 326, 0], .10], [BN.R.shin, [49, 143, 0], .045], [BN.L.shin, [-49, 143, 0], .045], [BN.R.foot, [50, 30, 20], .015], [BN.L.foot, [-50, 30, 20], .015]];
const com = () => SEGM.reduce((s, [b, p, m]) => V.add(s, V.mul(SIT.world(b, p), m)), [0, 0, 0]), HEEL = FX - 44, TOE = FX + 92;

// ---------------------------------------------------------------- cameras [x, y, z, px per unit, yaw, pitch, roll]
const K0 = [186, 590, 0, 1.44, 17, 4, 0], WIDE = [110, 300, 0, 1.30, 13, 5, 0];
const cams = [[0, [[0, K0], [HO, [166, 630, 0, 1.66, 20, 4, -1], "soft"]]],
  [HO, [[HO, [150, 420, 0, 1.36, 24, 6, 0]], [tFeet, [140, 390, 0, 1.40, 21, 6, 0], "soft"], [tFeet + 1.4, [150, 430, 0, 1.40, 20, 6, 0], "soft"], [tFing - .1, [172, 560, 0, 1.46, 18, 5, 0], "io"], [TOUCH + .15, [112, 720, 0, 2.15, 24, 3, 0], "io"], [tNow, [112, 715, 0, 2.2, 23, 3, 0], "soft"], [tStand + .3, [165, 480, 0, 1.46, 15, 5, 0], "io"], [TRY[1] - .1, [160, 490, 0, 1.5, 15, 5, 0], "soft"], [TRY[1] + .5, [140, 600, 0, 1.82, 17, 4, 0], "io"], [WH, [140, 590, 0, 1.86, 16, 4, 1], "soft"]]],
  [WH, [[WH, [140, 590, 0, 1.86, 16, 4, 1]], [tBal + .2, [122, 228, 0, 1.30, 12, 5, 0], "io"], [tOver - .25, [126, 226, 0, 1.33, 9, 6, 0], "soft"], [tFt, [128, 150, 0, 2.1, 6, 6, 0], "io"], [LE - .15, [128, 148, 0, 2.18, 4, 6, 0], "soft"], [LE, [128, 150, 0, 2.1, 4, 6, 0], "soft"]]],
  [LE, [[LE, [128, 150, 0, 2.1, 4, 6, 0]], [LE + .8, [130, 225, 0, 1.28, 12, 5, 0], "io"], [tUp - .1, [140, 225, 0, 1.30, 13, 5, 0], "soft"], [tUp + .7, [160, 262, 0, 1.05, 17, 4, 0], "io"], [BL, [165, 262, 0, 1.08, 21, 4, 0], "soft"]]],
  [BL, [[BL, [160, 240, 0, 1.35, 9, 5, 0]], [EN - .25, [166, 236, 0, 1.40, 13, 5, 0], "soft"], [EN + .15, [160, 500, 0, 1.46, 16, 4, 0], "io"]]],
  [EN, [[EN, [145, 350, 0, 1.39, 14, 4.5, 0]], [EN + .4, [172, 630, 0, 1.6, 20, 4, 0], "out"], [END, K0, "io"]]]].map(([t, k]) => [t, key(LG(k))]);
const camAt = T => { let f = cams[0][1]; for (const [t, k] of cams) if (T >= t) f = k; return f(T); };

// ---------------------------------------------------------------- flat layer
const P3 = (x, y, z = 0) => st.project([x, y, z]);
function balance(T) { // the dot, its plumb line, and the ground under the feet
  const a = T >= WH && T < BL ? seg(T, tBal - .1, tBal + .15) : T >= BL && T < EN ? 1 - seg(T, EN - .25, EN) : 0; if (a <= .01) return; const lineU = T < LE ? seg(T, tBal + .35, tBal + .85, "io") : 1, z = T < LE ? seg(T, tFt - .5, tFt - .15) : 1, c = com(), ok = seg(c[0], HEEL - 12, HEEL + 14), C = `rgb(${mixc(PINK, LIME, ok).map(Math.round).join(",")})`, pop = T < LE ? EASE.back(seg(T, tBal - .1, tBal + .3, "lin")) : 1, air = clamp((T - tUp - .7) / .5) * 0;
  const d = P3(...c), f = P3(c[0], 0, c[2]);
  if (z > .01) { const q = [[HEEL, 88], [TOE, 88], [TOE, -88], [HEEL, -88]].map(([x, y]) => P3(x, 8, y)), pu = .5 + .5 * Math.sin(T * 7); g.save(); g.globalAlpha = a * z; g.beginPath(); q.forEach((p, i) => g[i ? "lineTo" : "moveTo"](...p)); g.closePath(); g.lineJoin = "round"; g.fillStyle = `rgba(141,255,90,${.30 + .18 * pu + .2 * ok})`; g.shadowColor = LIME; g.shadowBlur = 40; g.fill(); g.lineWidth = 9; g.strokeStyle = LIME; g.stroke(); g.restore(); }
  g.save(); g.globalAlpha = a; const e = [d[0], lerp(d[1], f[1], lineU)]; g.lineCap = "round"; g.setLineDash([4, 34]); g.lineDashOffset = -T * 40; for (const [s, W0] of [["rgba(24,8,52,.75)", 32], [C, 20]]) { g.strokeStyle = s; g.lineWidth = W0; g.beginPath(); g.moveTo(...d); g.lineTo(...e); g.stroke(); } g.setLineDash([]);
  if (lineU > .95) { g.beginPath(); g.ellipse(f[0], f[1], 30, 12, 0, 0, TAU); g.fillStyle = C; g.fill(); g.lineWidth = 6; g.strokeStyle = "rgba(24,8,52,.75)"; g.stroke(); }
  // the missing distance: a big arrow from the dot to where it has to be, above the feet
  const gp = (T < LE ? seg(T, tOver - .05, tOver + .4, "io") : 1) * (1 - ok), bad = T >= BL ? Math.max(...HIT.map(t => T < t ? 0 : hit(T, t, 2.2))) : 0;
  if (gp > .02) { const q = P3(FX + 26, c[1], 0), x0 = d[0] + 56, x1 = lerp(x0, q[0] - 48, seg(gp, 0, .9)), y = d[1], cA = `rgb(${mixc(ACC, "#ff3b30", clamp(bad * 1.6)).map(Math.round).join(",")})`, hd = clamp((x1 - x0) / 60) * 38;
    g.save(); g.globalAlpha = a * clamp(gp * 3); g.lineWidth = 10; g.setLineDash([20, 14]); g.lineDashOffset = -T * 30; g.strokeStyle = "rgba(24,8,52,.75)"; g.lineWidth = 20; g.beginPath(); g.arc(...q, 38, 0, TAU); g.stroke(); g.strokeStyle = LIME; g.lineWidth = 11; g.beginPath(); g.arc(...q, 38, 0, TAU); g.stroke(); g.setLineDash([]);
    if (x1 - x0 > 16) for (const [k, W0] of [["rgba(24,8,52,.8)", 38], [cA, 22]]) { g.strokeStyle = k; g.lineWidth = W0; g.lineJoin = "round"; g.beginPath(); g.moveTo(x0, y); g.lineTo(x1, y); g.moveTo(x1 - hd, y - hd); g.lineTo(x1, y); g.lineTo(x1 - hd, y + hd); g.stroke(); } g.restore(); }
  const R = 34 * pop * (1 + .10 * Math.sin(T * 6) + .35 * hit(T, tBal, 5)); g.shadowColor = C; g.shadowBlur = 50; g.fillStyle = C; g.beginPath(); g.arc(...d, R, 0, TAU); g.fill(); g.shadowBlur = 0; g.lineWidth = 9; g.strokeStyle = "#fffaf0"; g.stroke(); g.beginPath(); g.arc(d[0] - R * .3, d[1] - R * .32, R * .24, 0, TAU); g.fillStyle = "rgba(255,255,255,.85)"; g.fill();
  g.restore();
}
function bump(T, t, q) { const u = (T - t) / .5; if (u < 0 || u > 1) return; g.save(); g.fillStyle = `rgba(255,40,40,${.13 * (1 - u) ** 2})`; g.fillRect(0, 0, W, H); g.lineCap = "round"; g.globalAlpha = 1 - u * u; for (let i = 0; i < 9; i++) { const n = (i / 9 + .03) * TAU; if (Math.sin(n) > .45) continue; const r0 = 50 + 90 * EASE.out(u), r1 = r0 + 60 * (1 - u); for (const [c, W0] of [["rgba(24,8,52,.75)", 26], ["#ff3b30", 15]]) { g.strokeStyle = c; g.lineWidth = W0; g.beginPath(); g.moveTo(q[0] + Math.cos(n) * r0, q[1] + Math.sin(n) * r0); g.lineTo(q[0] + Math.cos(n) * r1, q[1] + Math.sin(n) * r1); g.stroke(); } } g.restore(); }
function ring(T, t, q) { const u = (T - t) / .55; if (u < 0 || u > 1) return; g.save(); g.globalAlpha = (1 - u) ** .8; g.lineWidth = 14 * (1 - u * .5); g.strokeStyle = ACC; g.beginPath(); g.arc(q[0], q[1], 30 + 130 * EASE.out(u), 0, TAU); g.stroke(); g.restore(); }
// short strokes that fly off his head while he pushes
function strainMarks(T, e, q) { if (e < .3) return; g.save(); g.lineCap = "round"; const a = (e - .3) / .7; for (const [an, l] of [[-150, 60], [-122, 74], [-96, 60]]) { const c = Math.cos(an * RAD), s = Math.sin(an * RAD), r0 = 178 + 24 * a; for (const [k, W0] of [["rgba(24,8,52,.7)", 22], ["#fffaf0", 11]]) { g.globalAlpha = clamp(a * 1.6); g.strokeStyle = k; g.lineWidth = W0; g.beginPath(); g.moveTo(q[0] + c * r0, q[1] + s * r0); g.lineTo(q[0] + c * (r0 + l * a), q[1] + s * (r0 + l * a)); g.stroke(); } } g.restore(); }

function renderFrame(T) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; UW.uTime.value = T; U3.uT.value = T;
  const wt = T >= BL && T < EN ? waitAt() : null; poseSitter(T); const fh = forehead(); poseFriend(T, wt ? V.mix(fh, [Math.max(wt[0], fh[0]), wt[1], wt[2]], ready(T)) : fh); const e = eff(T);
  const v = camAt(T), ppu = Math.exp(v[3]), sh = 5 * hit(T, TOUCH, 9) + 5 * hit(T, tUp + 1.1, 9) + 2.2 * e + HIT.reduce((q, t) => q + 12 * hit(T, t, 9), 0) + TRY.reduce((q, t) => q + 9 * hit(T, t + .98, 10), 0); st.look({ t: v.slice(0, 3), ppu, yaw: v[4], pitch: v[5], roll: v[6], sx: wob(T * 24, 3) * sh * (T < BL && T > LE ? .5 : 1), sy: wob(T * 24, 4) * sh }); st.sun = { at: [150, v[1], 0], half: clamp(1250 / ppu, 500, 1000), soft: 9 }; st.comp.range.value = 700; st.comp.vig.value = .2; st.draw();
  const F = P3(...fh); if (T < HO || T >= BL || (T >= tStand && T < WH)) { const h = P3(...SIT.world(2, [0, 930, -20])); strainMarks(T, e, h); }
  ring(T, TOUCH, F); HIT.forEach(t => bump(T, t, F)); TRY.forEach(t => ring(T, t + .2, F)); balance(T);
  if (T >= LE && T < BL) { const c = com(), t = tLean + 1.0; ring(T, t, P3(c[0], 0, 0)); }
  const o = { accent: ACC, keys: ["finger", "stuck", "back", "flat", "crossed", "forehead", "stand", "balance", "over", "feet", "lean", "up", "way"], x: 540, y: 1430, all: true, size: 104 };
  const cap = (id, n, part, to, x = {}) => say(T, id, n, { ...o, from: id === "hook0" && !part[0] ? -1 : undefined, part, to, ...x });
  cap("hook0", [2, 2], [0, 4], w("hook0", "you") - .06); cap("hook0", [2, 3], [4, 9], HO - .02);
  cap("how0", [2], [0, 2], tFeet - .06); cap("how0", [2], [2, 4], tArms - .06); cap("how0", [2], [4, 6], w("how1", "a") - .06); cap("how1", [2, 2], [0, 4], tFing - .06); cap("how1", [2, 2], [4, 8], tNow - .06); cap("how2", [3], [0, 3], WH - .03);
  cap("why0", [3], [0, 3], tBal - .05); cap("why0", [2], [3, 5], w("why1", "to") - .06); cap("why1", [2], [0, 2], w("why1", "it") - .06); cap("why1", [3], [2, 5], tOver - .4); cap("why1", [2, 2], [5, 9], LE - .02);
  cap("lean0", [1], [0, 1], w("lean0", "you") - .06); cap("lean0", [2, 2], [1, 5], w("lean1", "then") - .06); cap("lean1", [2, 2], [0, 4], BL - .1); cap("block0", [3], [0, 3], w("block0", "is") - .06); cap("block0", [2, 2], [3, 7], EN - .04); cap("end0", [2, 2], [0, 4], END - .32);
  if (T > END - .3) say(T, "hook0", [2, 2], { ...o, part: [0, 4], from: END - .3, to: END + 9, keys: [] });
  seriesTag("Try This On Yourself", "6", 260, 150, Math.max(1 - seg(T, 2.4, 2.7), seg(T, END - .4, END - .2)), ACC);
}
window.EV = { HO, tSit, tFeet, tFlat, tCross, tFing, TOUCH, tStand, WH, tBal, tOver, tFt, LE, tLean, tUp, BL, tBF, tWay, EN, END, PER };
}
