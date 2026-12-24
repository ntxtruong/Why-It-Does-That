// ep83: the finger that won't lift. One 3D hand on a table; pose, camera, X-ray and overlays are pure functions of T.
{
const S0 = Object.fromEntries(TL.scenes.map(s => [s.id, s.start])), END = TL.total, HO = S0.how, TR = S0.try, EA = S0.easy, WH = S0.why, EN = S0.end, ACC = "#ffe14a", CY = "#7df3ff";
const tDown = wordAt("how0", "down"), tFold = wordAt("how0", "fold"), tUnder = wordAt("how0", "under"), tOther = wordAt("how1", "other"), tLift = wordAt("try0", "lift"), tTry = TL.scenes[2].start + TL.scenes[2].beats[0].end, tForce = wordAt("try1", "force"), tThumb = wordAt("easy0", "thumb"), tIndex = wordAt("easy0", "index"), tLit = wordAt("easy0", "little"), tEasy = wordAt("easy0", "easier"), tPart = wordAt("why0", "partly"), tBack = wordAt("why0", "back"), tLink = wordAt("why0", "linked"), tAnd = WORDS.why1[0].t, tNerve = wordAt("why1", "nerves"), tShare = wordAt("why1", "share");
const st = toonStage(); table83(st); const HD = hand83(st), DUST = dust3(st, 30, [1500, 700, 1100], [0, 420, 200]); DUST.material.uniforms.uA = { value: .2 }; UW.uKey.value.set(-.52, .74, .42).normalize();

// ---------------------------------------------------------------- the hand
const DP = .70, drum = p => Math.pow(Math.abs(Math.cos(Math.PI * p)), .8);              // drumming: up, tap, up; tap at p = .5, 1.5 ...
const COUNT = [tTry + .12, tTry + 1.12, tTry + 2.12], TRY1 = tLift + .1;
// effort of the ring finger, 0..1: a sudden push, then it fades a little, then the next push
const push = (T, a, d) => T < a || T > a + d ? 0 : seg(T, a, a + .09, "out") * (1 - .35 * seg(T, a + .2, a + d - .2)) * (1 - seg(T, a + d - .18, a + d));
const eff = T => T < HO ? .25 + .75 * tug(T) : T < TR ? 0 : T < tForce - .1 ? Math.max(push(T, TRY1, 1.25), ...COUNT.map(t => push(T, t, .92))) : T < tEasy - .1 ? 0 : T < WH ? 0 : T < EN ? Math.max(push(T, WH + .75, .9), push(T, tBack - .05, .6), push(T, tBack + .65, .6), push(T, tLink - .1, 1.1), push(T, tNerve + .1, .7), push(T, tShare - .05, 1.2)) : seg(T, EN, EN + .3) * (.25 + .75 * tug(T - END));
const tug = t => Math.max(push(t, -1.62, .8), push(t, -.62, .55), push(t, .16, .85), push(t, 1.2, .9));   // hook time, negative = the end of the loop
const tri = t => .55 * Math.sin(t * 52) + .45 * Math.sin(t * 37 + 1);
const yT = key([[HO, 0], [HO + .30, 52, "out"], [tDown - .06, 50, "soft"], [tDown + .08, 0, "in"], [tFold - .08, 0], [tFold + .38, 40, "io"], [tUnder - .18, 40], [tUnder + .16, 0, "in"], [tForce - .15, 0], [tForce + .22, 13, "out"], [EA - .12, 0, "io"]]);
const archT = key([[0, 1], [HO, 1], [HO + .32, .1, "io"], [tDown, 0], [tFold - .1, 0], [tFold + .45, 1, "io"]]), foldT = key([[0, 1], [HO + .06, 1], [HO + .42, 0, "io"], [tFold + .1, 0], [tUnder - .1, 1, "io"]]);
const LAND = [tOther + .56, 0, tOther + .90, tOther + 1.24, tOther + .22];             // thumb, index, ring, little touch down one after the other
const POP = [tIndex, 0, 0, tLit, tThumb];
const ALL = tLit + .52, nxt = i => i === 4 ? tIndex : i === 0 ? tLit : ALL + 9;
// the easy fingers: one at a time on its word, then all three together with two waves
function lift(T, i) { const o = 1 - seg(T, WH - .05, WH + .35, "io"), solo = seg(T, POP[i] - .1, POP[i] + .15, "back") * (1 - seg(T, nxt(i) - .1, nxt(i) + .1, "io")), all = i === 3 ? 0 : seg(T, ALL - .1, ALL + .18, "back"), dip = .5 * (pulse(T, tEasy - .1 + i * .05, .34) + pulse(T, tEasy + .34 + i * .05, .34)); return Math.max(0, (Math.max(solo, all) - dip + .05 * Math.sin(T * 7 + i) * seg(T, ALL, ALL + .3)) * o); }
const lit = (T, i) => Math.max(seg(T, POP[i] - .12, POP[i] + .06) * (1 - seg(T, nxt(i) - .08, nxt(i) + .12)), i === 3 ? 0 : seg(T, ALL - .1, ALL + .15)) * (1 - seg(T, WH - .1, WH + .2));
function hand(T) {
  const t = T >= EN ? T - END : T, loopy = T < HO ? 1 : T >= EN ? seg(T, EN + .05, EN + .4) : 0, e = eff(T), tr = e * tri(T), k = T >= HO && T < HO + .32 ? 1 - seg(T, HO, HO + .3) : loopy;
  const up = [0, 0, 0, 0]; let th = 0;
  up[0] += 11 * k * drum(t / DP); up[3] += 10 * k * drum(t / DP + .36); th += .16 * k * drum(t / DP + .20);
  if (T >= HO && T < TR + .2) { const air = i => (T < tDown ? 9 * seg(T, HO, HO + .3) * (1 - seg(T, tDown - .05, tDown + .1, "in")) : [24, 0, 15, 19, 11][i] * seg(T, tFold, tFold + .4) * (1 - seg(T, LAND[i] - .16, LAND[i], "in")) + 2.2 * wob(T * 3, i) * seg(T, tFold + .3, tFold + .5) * (1 - seg(T, LAND[i] - .2, LAND[i]))); for (const i of [0, 2, 3]) up[i] += air(i); th += air(4) / 26; }
  if (T >= EA - .1 && T < WH + .5) { up[0] += 31 * lift(T, 0); up[3] += 42 * lift(T, 3); th += 1.0 * lift(T, 4); }
  const tg = T < HO || T >= EN ? tug(t) * loopy : 0; up[2] += e * 2.4 + tr * 1.0; up[0] += Math.max(0, e * .5) * (T > TR && T < EA ? 1 : 0); 
  const sh = T >= WH && T < EN ? push(T, tShare + .12, 1.2) : 0, sn = T >= WH && T < EN ? push(T, tNerve + .42, .7) * .5 : 0; up[3] += (sh + sn) * (9 + 1.5 * tri(T)); up[2] += (sh + sn) * 1.5;   // the command leaks: the neighbour moves too
  const rl = T > tForce - .2 && T < EA ? Math.sin((T - tForce) * 9) * seg(T, tForce, tForce + .2) * (1 - seg(T, EA - .35, EA - .1)) : 0, slap = hit(T, tDown + .08, 9) * Math.sin((T - tDown - .08) * 40);
  return { x: 0, z: 0, y: yT(T) + Math.max(0, slap) * 2, yaw: 1.5 * wob(T * .5, 4) + (T > tForce - .2 && T < EA ? rl * 1.5 : 0), arch: archT(T) + tg * (.18 + .03 * tri(T)), fold: foldT(T), up, thumb: th, pitch: -yT(T) * .10 + e * .9 + tr * .25, roll: rl * 5 + e * -.7 + .5 * wob(T * .9, 6), curl: [0, 0, e * -2.5, 0], cord: [.1 * e, .3 * e, 1.25 * e, .35 * e] };
}

// ---------------------------------------------------------------- cameras [x, y, z, picture px per unit, yaw, pitch, roll]
const LG = k => k.map(([t, v, e]) => [t, [v[0], v[1], v[2], Math.log(v[3]), v[4], v[5], v[6] || 0], e]);
const K0 = [-46, 62, 420, 1.55, -5, 11, 0];
const CAM = key(LG([[0, K0], [HO, [-52, 62, 422, 1.66, -1, 11, -1], "soft"], [tDown, [0, 74, 372, 1.18, 14, 30, 0], "io"], [tFold + .1, [0, 70, 372, 1.18, 18, 27, 0], "soft"], [tUnder - .15, [-24, 122, 350, 1.42, 42, 9, 0], "io"], [tUnder + .35, [-14, 76, 370, 1.30, 38, 11, 0], "soft"], [LAND[4] + .3, [4, 60, 355, 1.24, 31, 15, 0], "io"], [TR - .1, [-20, 50, 370, 1.24, 20, 19, 0], "io"],
  [TRY1 + .2, [-58, 58, 440, 1.66, 3, 13, 0], "io"], [tTry + 1.4, [-64, 58, 440, 1.78, -2, 12, 1], "soft"], [tForce - .2, [-66, 52, 430, 1.86, -8, 14, 0], "soft"], [EA, [2, 46, 345, 1.20, 6, 30, 0], "io"], [WH - .1, [2, 50, 345, 1.24, 12, 28, 0], "soft"],
  [WH + .95, [-4, 60, 335, 1.42, 4, 60, 0], "io"], [tLink - .2, [-26, 70, 345, 1.70, -4, 62, 2], "soft"], [tAnd - .1, [-34, 80, 365, 1.98, -7, 60, 2], "soft"], [tNerve + .3, [-14, 60, 315, 1.50, 2, 58, 0], "io"], [EN - .25, [-18, 60, 345, 1.60, 8, 52, 0], "soft"], [EN + .55, [-52, 62, 424, 1.64, -2, 12, 0], "io"], [END, K0, "soft"]]));

// ---------------------------------------------------------------- flat layer
function arrowUp(x, y, h, w, a) { if (a <= .02 || h < 10) return; const hd = w * 1.25; g.save(); g.globalAlpha = a; g.lineJoin = "round"; g.beginPath(); [[x - w / 2, y], [x - w / 2, y - h + hd], [x - w * 1.15, y - h + hd], [x, y - h], [x + w * 1.15, y - h + hd], [x + w / 2, y - h + hd], [x + w / 2, y]].forEach((p, i) => g[i ? "lineTo" : "moveTo"](...p)); g.closePath(); g.lineWidth = 18; g.strokeStyle = "rgba(24,8,52,.8)"; g.stroke(); g.lineWidth = 6; g.fillStyle = g.strokeStyle = "#fffaf0"; g.fill(); g.stroke(); g.restore(); }
const tip = i => HD.at(i, 3), P3 = p => st.project(p), circ = (c, r, colr, w, a) => { if (a <= .02) return; const pts = []; for (let i = 0; i <= 40; i++) { const u = i / 40 * TAU; pts.push(P3([c[0] + Math.cos(u) * r, 3, c[2] + Math.sin(u) * r])); } g.save(); g.globalAlpha = a; stroke(pts, "rgba(24,8,52,.45)", w + 8); stroke(pts, colr, w); g.restore(); };
function renderFrame(T) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; UW.uTime.value = T; U3.uT.value = T;
  HD.pose(hand(T), 1.45); const u = HD.u, e = eff(T), wh = T >= WH && T < EN + .3;
  u.uGlow.value = T < HO ? 1 : T < TR ? 1 - seg(T, HO, HO + .3) : T < tForce ? seg(T, TR + .05, TR + .35) * (.75 + .25 * e) : T < EA ? .75 * (1 - seg(T, tForce, tForce + .4)) : T < EN ? 0 : seg(T, EN, EN + .4);
  for (const i of [0, 3, 4]) u.uHi.value[i] = T > EA - .2 && T < WH + .3 ? lit(T, i) : 0;
  for (const i of [0, 2, 3, 4]) HD.contact(i, tip(i)); HD.contact(1, HD.at(1, 1), 1.35);
  u.uX.value = wh ? seg(T, WH + .3, tPart + .85, "soft") * (1 - seg(T, EN - .2, EN + .25, "io")) : 0; u.uLink.value = wh ? seg(T, tLink - .12, tLink + .16) : 0; u.uTight.value = wh ? push(T, tLink, 1.05) + .0 : 0; u.uPull.value = wh ? 14 * e : 0; u.uTen.value = wh ? 1 - .62 * seg(T, tNerve - .1, tNerve + .25) : 1; if (wh) u.uLink.value *= 1 - .7 * seg(T, tNerve - .1, tNerve + .25);
  { const s = seg(T, tNerve - .15, tNerve + .1) * (1 - seg(T, EN - .15, EN + .1)); u.uSig.value.set(-46 + (T - tNerve) * 130, wh ? s : 0, 0, 0); }
  const v = CAM(T), ppu = Math.exp(v[3]), sh = 9 * hit(T, tDown + .08, 10) + 6 * hit(T, tUnder + .16, 10) + 5 * hit(T, TRY1, 9) + (T > TR && T < EA ? 1.6 * e : 0);
  st.look({ t: v.slice(0, 3), ppu, yaw: v[4] + .5 * wob(T * .6, 2) * Math.min(1, T, END - T), pitch: v[5], roll: v[6], sx: wob(T * 24, 3) * sh, sy: wob(T * 24, 4) * sh }); st.sun = { at: [30, 60, 250], half: 950, soft: 8 }; st.comp.range.value = 900; st.comp.vig.value = .2; st.draw();
  // finger ends touching the table
  for (const i of [0, 2, 3, 4]) { const w = (T - LAND[i]) / .5; if (w > 0 && w < 1) circ(tip(i), 40 + 90 * EASE.out(w), i === 2 ? ACC : "#fffaf0", 12, 1 - w); }
  { const w = (T - tUnder - .16) / .55; if (w > 0 && w < 1) circ(HD.at(1, 1), 50 + 110 * EASE.out(w), "#fffaf0", 14, 1 - w); }
  // the arrow: "up!", again and again, while the finger stays
  { const on = T < HO ? 1 - seg(T, HO - .12, HO) : T < TR ? 0 : T < tForce ? seg(T, tLift - .1, tLift + .1) * (1 - seg(T, tForce - .25, tForce - .05)) : T >= EN ? seg(T, EN + .25, EN + .5) : 0, t = T >= EN ? T - END : T, b = T < HO || T >= EN ? tug(t) : e; if (on > .02) { const q = P3(tip(2)); arrowUp(q[0], q[1] - 62 - 34 * b, 170 + 70 * b, 66, on); } }
  // three clean seconds
  COUNT.forEach((c, i) => { const w = T - c; if (w < 0 || w > .98) return; const s = seg(w, 0, .18, "back"), a = 1 - seg(w, .82, .98); g.save(); g.globalAlpha = a; g.translate(540, 330); g.scale(s, s); g.lineWidth = 26; g.strokeStyle = "rgba(24,8,52,.55)"; g.beginPath(); g.arc(0, 0, 122, 0, TAU); g.stroke(); g.lineWidth = 18; g.lineCap = "round"; g.strokeStyle = ACC; g.beginPath(); g.arc(0, 0, 122, -Math.PI / 2, -Math.PI / 2 + TAU * (1 - clamp(w / .95)) + .001); g.stroke(); g.font = `900 170px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 16; g.lineJoin = "round"; g.strokeStyle = "rgba(24,8,52,.8)"; g.strokeText(String(3 - i), 0, 10); g.fillStyle = "#fffaf0"; g.fillText(String(3 - i), 0, 10); g.restore(); });
  const cap = (id, n, part, to, o = {}) => say(T, id, n, { accent: ACC, keys: ["lifting", "palm", "fold", "table", "lift", "force", "thumb", "index", "little", "easier", "tendons", "linked", "nerves", "share"], x: 540, y: 1420, size: 108, part, all: true, to, ...o });
  cap("hook0", [3, 2], [0, 5], HO - .02, { from: -1 });
  cap("how0", [2], [0, 2], tFold - .06); cap("how0", [3, 2], [2, 7], tOther - .08); cap("how1", [2, 3], [0, 5], TR - .02);
  cap("try0", [2, 3], [0, 5], tTry + .1); cap("try1", [3], [0, 3], EA - .04);
  cap("easy0", [2, 2], [0, 4], wordAt("easy0", "usually") - .05); cap("easy0", [1, 1], [4, 6], WH - .02);
  cap("why0", [2, 1], [0, 3], WORDS.why0[3].t - .06); cap("why0", [3, 3], [3, 9], wordAt("why0", "they're") - .05); cap("why0", [2, 1], [9, 12], tAnd - .08);
  cap("why1", [2, 1], [0, 3], WORDS.why1[3].t - .06); cap("why1", [2, 1], [3, 6], wordAt("why1", "some") - .05); cap("why1", [2, 2], [6, 10], EN - .02); cap("end0", [2, 1], [0, 3], END - .36);
  if (T > END - .34) say(T, "hook0", [3, 2], { x: 540, y: 1420, size: 108, part: [0, 5], from: END - .34, to: END + 9, all: true, keys: [], accent: ACC });
  seriesTag("Try This On Yourself", "5", 260, 150, Math.max(1 - seg(T, 2.0, 2.3), seg(T, END - .4, END - .2)), ACC);
}
window.renderFrame = renderFrame; window.EV = { HO, tDown, tFold, tUnder, LAND, TRY1, COUNT, tForce, POP, tEasy, WH, tPart, tLink, tAnd, tNerve, tShare, EN, END };
}
