// ep78: circle your right foot, draw a 6. All 3D; every pose, stroke and camera is a pure function of T.
// She faces +z, so HER right side is x < 0: her right hand and foot are the rig's "L". Clockwise = as she sees it, looking down.
window.renderFrame = (() => {                                      // own scope: names here cannot collide with tools/stage3d
const S0 = Object.fromEntries(TL.scenes.map(s => [s.id, s.start])), LIME = "#d9ff5b", PINK = "#ff4fa0", END = TL.total, O = S0.hook, LOOP = END - .42, LF = S0.left, WH = S0.why, EN = S0.end;
const tCirc = wordAt("hook0", "circle"), tClock = wordAt("hook0", "clockwise"), tNow = wordAt("test1", "now"), tDraw = wordAt("test1", "draw"), tDid = wordAt("reveal0", "did"), tTurn = wordAt("reveal0", "turn"), tLeft = wordAt("left0", "left"), tEasy = wordAt("left0", "often"), tFoot = wordAt("why0", "foot"), tSide = wordAt("why0", "side"), tSame = wordAt("why0", "way"), tSix = wordAt("why1", "six"), tOther = wordAt("why1", "other"), tGive = wordAt("end0", "give");
const CUT = [S0.test - .04, O + 7.28, O + 9.0, LF - .05, WH - .05, EN - .04], tRev = O + 7.95;            // 7 = the cold open (T < O) and the last .42 s, which runs into it: from her right side, hand and foot both clear | closer, both still in the picture | her face | left hand | the belt | end
const st = toonStage({ fov: 48 }), RM = den78(st), GIRL = personV3(st, { ...LOOK3.lena, wear: "sweater", top: "#ffc02e", rib: "#f0a51c", legs: "#5a45b4", shoe: "#ff6a4d", style: "bun", band: "#5fd0c4" }), DUST = dust3(st, 50, [1500, 1300, 1300], [0, 700, 200]); DUST.material.uniforms.uA = { value: .25 };


const KEY0 = UW.uKeyC.value.clone(), SKY0 = UW.uSky.value.clone(), KD = UW.uKey.value.clone(), KB = new THREE.Vector3(-.62, .74, -.02).normalize();
// ---------------------------------------------------------------- the foot. phi = turns; speed keys in turns per second, + is clockwise
const integ = (ks, t0, v0) => { const f = key(ks), d = 1 / 240, n = Math.ceil((END + 2.5 + 2.5) / d), A = new Float64Array(n + 1); for (let i = 0; i < n; i++) A[i + 1] = A[i] + f(-2.5 + (i + .5) * d) * d; const at = t => { const q = clamp((t + 2.5) / d, 0, n - 1.001), i = Math.floor(q); return lerp(A[i], A[i + 1], q - i); }, z = at(t0); return t => at(t) - z + v0; };
const W0 = 1.02, wA = [[O, W0], [O + 5.9, W0], [O + 6.5, .74, "soft"], [O + 6.9, .95, "soft"], [O + 7.35, .66, "soft"], [tRev - .22, .10, "soft"], [tRev - .05, .20, "soft"], [tRev + .1, -.12, "soft"], [tRev + .5, -1.15, "soft"], [LF, -1.15]];
const wD = [[0, W0], [tGive - .1, W0], [tGive + .2, 0, "soft"], [tGive + .5, -1.0, "soft"]], wB = [[LF, W0], [LF + 1.4, W0], [LF + 1.75, .86, "soft"], [LF + 2.2, 1.06, "soft"], [LF + 2.6, .9, "soft"], [LF + 3, W0, "soft"]];
const wHand = [[WH, .92], [tSix - .08, .92], [tSix + .22, -.9, "soft"], [END, -.9]], wFoot = [[WH, .92], [tSix + .02, .92], [tSix + .22, .40, "soft"], [EN + .1, .40]];
const wC = [[0, -.95]], wG = [[0, .55]];
const PHI = { C: integ(wC, 0, .25), G: integ(wG, 0, .48), A: integ(wA, O, .06), B: integ(wB, LF, .3), H: integ(wHand, WH, .1), F: integ(wFoot, WH, .1), D: integ(wD, END, .06) }, SPD = { C: key(wC), G: key(wG), A: key(wA), B: key(wB), H: key(wHand), F: key(wFoot), D: key(wD) };
const jam = (T, k) => k === "A" ? pulse(T, tRev - .45, .8) : k === "F" ? seg(T, tSix + .1, tSix + .3) : 0;
const FC = [-128, 122, 286], cosT = a => Math.cos(a * TAU), sinT = a => Math.sin(a * TAU);
function footAt(T, k) { const j = jam(T, k), X0 = FC[0], p = PHI[k](T) + j * .018 * wob(T * 21, 5), s = sinT(p), c = cosT(p), r = 1 - .28 * j + j * .10 * wob(T * 17, 8); return { p: [X0 - 68 * r * s, FC[1] + 9 * c + 3 * j * wob(T * 19, 2), FC[2] + 64 * r * c], yaw: -15 - 11 * r * s, pitch: -17 - 13 * r * c, toe: 0 }; }
const toeOf = f => { const a = f.pitch * RAD, y = -22, z = 86, z1 = z * Math.cos(a) + y * Math.sin(a), y1 = y * Math.cos(a) - z * Math.sin(a), b = f.yaw * RAD; return [f.p[0] + z1 * Math.sin(b), f.p[1] + y1, f.p[2] + z1 * Math.cos(b)]; }, toeAt = (T, k) => toeOf(footAt(T, k));
const dirCol = v => mixc(PINK, LIME, EASE.soft(clamp((v + .12) / .24)));
function head(H, p, d, s, c, L = 84, R = 42) { if (s < .05 || V.len(d) < 1e-4) return H.hide(); d = V.norm(d); H.update([V.add(p, V.mul(d, -4 * s)), V.add(p, V.mul(d, L * .5 * s)), V.add(p, V.mul(d, L * s))], i => [R, R * .5, .3][i] * s, () => c); }
// ---------------------------------------------------------------- the six, as the writer sees it: X to her right, Y up. The loop runs anticlockwise
const SIXP = [[.42, 1.02], [.08, .92], [-.24, .62], [-.45, .2], [-.52, -.18], [-.36, -.5], [0, -.62], [.36, -.5], [.52, -.16], [.38, .16], [.04, .27], [-.3, .13], [-.49, -.12]], SIXC = curve(SIXP, 12);
const sixAt = u => { const q = clamp(u) * (SIXC.length - 1), i = Math.min(SIXC.length - 2, Math.floor(q)); return [0, 1].map(j => lerp(SIXC[i][j], SIXC[i + 1][j], q - i)); };
const mkPen = (C, S, yaw, strokes) => { const a = yaw * RAD, pt = u => { const [X, Y] = sixAt(u); return [C[0] - X * S * Math.cos(a), C[1] + Y * S, C[2] + X * S * Math.sin(a)]; }, um = u => lerp(u, EASE.soft(u), .75); return { pt, at(T) { for (let i = 0; i < strokes.length; i++) { const [a, b] = strokes[i]; if (T < a) { if (!i) return pt(0); const p = strokes[i - 1][1], q = EASE.soft(clamp((T - p) / (a - p))); return V.add(V.mix(pt(1), pt(0), q), [0, 0, -34 * Math.sin(Math.PI * q)]); } if (T <= b) return pt(um((T - a) / (b - a))); } return pt(1); }, now(T) { for (let i = strokes.length - 1; i >= 0; i--) { const [a, b] = strokes[i], nx = strokes[i + 1] ? strokes[i + 1][0] : 1e4; if (T >= a) return { u: um(clamp((T - a) / (b - a))), a: 1 - seg(T, nx - .22, nx - .02), live: T < b, done: T - b }; } return null; } }; };
const PENR = mkPen([-262, 640, 262], 150, 50, [[tDraw + .06, tDraw + 1.22], [tDraw + 2.0, tDraw + 3.2]]), PENC = mkPen([-262, 640, 262], 150, 50, [[-1.5, -.1], [1.12, 2.2]]), PENL = mkPen([70, 625, 405], 145, 50, [[tLeft + .22, tLeft + 1.3], [tLeft + 2.15, tLeft + 3.3]]);
const TR6 = trail3(st, 90), HD6 = trail3(st, 3);
function sixTrail(T, pen) { const q = pen && pen.now(T); if (!q || q.a < .02 || q.u < .02) { TR6.hide(); HD6.hide(); return; } const P = Array.from({ length: 90 }, (_, i) => pen.pt(q.u * (1 - i / 89))), w = 14.5 * q.a * (1 + .35 * hit(q.done, 0, 6) * (q.done > 0)); TR6.update(P, (i, n) => w * Math.min(1, .35 + (n - 1 - i) / 14) , i => mixc("#ffd0ea", PINK, clamp(i / 26))); head(HD6, P[0], V.sub(pen.pt(q.u + .01), pen.pt(q.u - .01)), 0, "#ffe6f4"); }
// ---------------------------------------------------------------- the girl, seated. Seat top y = 206
const HIPY = 276 - JT.hip[1], REST = { L: [-104, 338, 118], R: [80, 338, 118] };
// where the wrist has to be so that the fingertip lands on the stroke: solved once per page load on 20 points of each six
const wristFor = (tip, s) => { const sh = [s === "L" ? -84 : 84, 724 + HIPY, 10], d = V.norm(V.sub(tip, sh)); return V.sub(tip, V.mul(d, 104)); };
const TIPD = 92, fingertip = s => GIRL.world(BN[s].hand, [(s === "R" ? 1 : -1) * armPt(JT.T + TIPD, 6)[0], armPt(JT.T + TIPD, 6)[1], 0]), FIX = { L: null, R: null };
const fixAt = (s, tip) => { const F = FIX[s]; if (!F) return [0, 0, 0]; let a = [0, 0, 0], w = 0; for (const [p, e] of F) { const k = 1 / (V.dot(V.sub(p, tip), V.sub(p, tip)) + 60) ** 2; a = V.add(a, V.mul(e, k)); w += k; } return V.mul(a, 1 / w); };
function sit(T, k, o = {}) {
  const b = Math.sin(T * 2.1), arm = (s, pen, w) => { const f = pen ? pen.at(T) : null, up = pen ? w : 0, r = [REST[s][0] + 1.5 * wob(T * .7, s === "L" ? 1 : 2), REST[s][1] + 1.2 * b, REST[s][2]], q = o["arm" + s]; if (q) return q; const to = f ? V.add(V.mix(r, V.add(wristFor(f, s), fixAt(s, f)), up), [0, 26 * Math.sin(Math.PI * up), 0]) : r, sg = s === "L" ? -1 : 1; return { a: 20, f: 30, e: 10, toW: to, ik: 1, pole: [sg * lerp(.9, .75, up), lerp(-.35, -.8, up), lerp(-.5, -.1, up)], pr: lerp(-74, -40, up), w: 0, wf: lerp(-16, 6, up), curl: [lerp(.4, .6, up), lerp(.3, .02, up), lerp(.4, 1.5, up), lerp(.45, 1.6, up), lerp(.5, 1.6, up)] }; };
  const f = footAt(T, k), sw = sinT(PHI[k](T)), cw = cosT(PHI[k](T));
  return { x: 0, z: 0, ry: 0, bob: HIPY, breath: 1.6 * b, sway: 2 * wob(T * .5, 4), hp: -3, pitch: 2 + (o.lean || 0) + .8 * cw, roll: .9 * sw + (o.roll || 0), yaw: o.yaw || 0, feetW: { L: f, R: { p: [58, 52, 196], yaw: 9, pitch: 0, toe: 0 } }, knee: 0,
    L: arm("L", o.penL, o.wL ?? 0), R: arm("R", o.penR, o.wR ?? 0), curl: .45, shrug: o.shrug || 0, hyaw: (o.hyaw || 0) - 2 * sw, hpitch: (o.hpitch || 0) + 1.5 * cw, htilt: (o.htilt || 0) + wob(T * .6, 7) * 1.5, face: { lid: blink(T, 2), brow: .25, smile: .5, w: 22, blush: .32, gx: 0, gy: 0, ...(o.face || {}) } };
}
for (const [s, pen] of [["L", PENR], ["R", PENL]]) { const F = []; for (let i = 0; i < 20; i++) { const tip = pen.pt(i / 19), still = { pt: pen.pt, at: () => tip }; let e = i ? [...F[i - 1][1]] : [0, 0, 0]; for (let q = 0; q < 4; q++) { FIX[s] = [[tip, e]]; GIRL.pose(sit(5, "A", { ["pen" + s]: still, ["w" + s]: 1, yaw: s === "L" ? -9 : 8, lean: 4, roll: s === "L" ? -3 : 2 })); e = V.add(e, V.sub(tip, fingertip(s))); } F.push([tip, e]); } FIX[s] = F; }
const lookFoot = (T, a) => ({ hyaw: -14 * a, hpitch: 17 * a, gx: -.35 * a, gy: -.7 * a });
const HERO = [
  // 1 hook: looks at the foot, then up at you on "clockwise"
  T => { const a = 1 - seg(T, tClock - .35, tClock - .05) + seg(T, O + 2.95, O + 3.2), L = lookFoot(T, a); return sit(T, "A", { hyaw: L.hyaw - 4, hpitch: L.hpitch + 4, lean: 3 * a, htilt: 5 * (1 - a), wL: 0, face: { gx: L.gx, gy: L.gy, brow: .3 + .5 * (1 - a), smile: .55 + .35 * (1 - a), open: .25 * (1 - a), w: 23 } }); },
  // 2, 3 over her shoulder: the hand comes up and writes
  T => { const up = seg(T, tNow - .55, tDraw + .02), p = PENR.at(T); return sit(T, "A", { penL: PENR, wL: up, hyaw: lerp(-14, -24 + (p[0] + 232) * .06, up), hpitch: lerp(15, -2 - (p[1] - 640) * .05, up) + 16 * seg(T, tRev + .12, tRev + .4), lean: 2 + 3 * up, roll: -3 * up, yaw: -9 * up, face: T > O + 7.5 && T < CUT[2] ? (q => ({ lid: 1 + .14 * q, brow: .25 + .8 * q, open: .5 * q, smile: .5 - .4 * q, gx: -.2 * q, gy: -.7 * q }))(seg(T, tRev + .12, tRev + .4)) : {} }); },
  null,
  // 4 her face when she sees it
  T => { const t = T - CUT[2], sh = seg(t, .42, .75, "back"), ys = seg(T, tTurn + .15, tTurn + .45); return sit(T, "A", { penL: PENR, wL: 1 - seg(t, -1.0, -.2, "io"), hyaw: -13 + 11 * ys, hpitch: 16 - 6 * sh - 9 * ys, lean: 5 - 9 * sh + 3 * ys, shrug: .55 * sh * (1 - .6 * ys), htilt: -7 * ys, face: { gx: -.3 * (1 - ys), gy: -.75 * (1 - ys), lid: 1 + .16 * sh, brow: 1.05 * sh, open: .8 * sh * (1 - .35 * ys), smile: lerp(.1, .75, ys), w: lerp(14, 22, ys) } }); },
  // 5 the other hand
  T => { const up = seg(T, tLeft - .42, tLeft + .16, "io"), p = PENL.at(T); return sit(T, "B", { penR: PENL, wR: up, hyaw: lerp(-8, 24 - (p[0] - 236) * -.06, up) - 30 * seg(T, tEasy + .5, tEasy + .95), hpitch: lerp(12, -2, up) + 14 * seg(T, tEasy + .5, tEasy + .95), lean: 2 + 2 * up, yaw: 8 * up, roll: 2 * up, face: {} }); },
  // 6 hand and foot on one belt
  T => { const p = PHI.H(T), j = seg(T, tSix + .1, tSix + .35), h = handC(T); return sit(T, "F", { armL: { a: 20, f: 30, e: 10, toW: V.add(h, [6, 26, -62]), ik: 1, pole: [-.9, -.2, -.3], pr: -80, w: 0, wf: 4, curl: [.3, .1, .12, .2, .3] }, hyaw: -9 - 5 * j + 3 * sinT(p), hpitch: 13 + 4 * j, lean: 3 + 4 * j + j * wob(T * 12, 3), roll: -2 + j * 1.5 * wob(T * 11, 6), shrug: .3 * j, face: { gx: -.3, gy: -.7, brow: .3 - .1 * j, worry: .6 * j, grit: .8 * j, smile: lerp(.6, -.2, j), lid: 1, w: 21 } }); },
  // 7 did it?
  T => { const t = T - CUT[5], up = seg(t, .1, .5, "io"), a = 0, L = lookFoot(T, a), y = 1 - a, pm = (s, k) => ({ a: 20, f: 30, e: 10, toW: V.mix(REST[s], [k * (k > 0 ? 165 : 205), 470, 150], up), ik: 1, pole: [k * .8, -.7, -.3], pr: lerp(-74, 55, up), wf: lerp(-16, 22, up), w: 0, curl: lerp(.4, .12, up) }); return sit(T, "D", { armL: pm("L", -1), hyaw: L.hyaw - 4 * a, hpitch: L.hpitch + 4 * a - 1 * y, lean: 3 * a - 1 * y, shrug: .75 * up, htilt: 8 * y, face: { gx: L.gx, gy: L.gy, brow: .3 + .55 * y, smile: .55 + .3 * y, open: .35 * up, w: 23 } }); },
  // 0 cold open: the six is on screen and the foot has already turned round
  T => { const p = PENC.at(T), q = .5 + .5 * Math.sin(T * 2.4); return sit(T, "C", { penL: PENC, wL: 1, hyaw: -24 + (p[0] + 232) * .06, hpitch: 13 - (p[1] - 640) * .03, lean: 5, roll: -3, yaw: -9, face: { lid: 1.14, brow: 1.0, open: .35 + .2 * q, smile: .15, gx: -.2, gy: -.7 } }); },
];
HERO[2] = HERO[1]; const KFOOT = ["A", "A", "A", "A", "B", "F", "D", "C"];
// ---------------------------------------------------------------- two plain rotation arrows, one round the hand, one round the foot
const HW = [-262, 452, 128], FW = [FC[0] - 18, 96, FC[2] + 84]; function handC(T) { const p = PHI.H(T), j = seg(T, tSix + .1, tSix + .4); return [HW[0] - 56 * sinT(p), HW[1] + 6 + 3 * j * wob(T * 15, 4), HW[2] + 56 * cosT(p)]; }
const tCold = wordAt("cold0", "turn");
const RING = [0, 1].map(() => trail3(st, 97, { rad: 12 })), TIP = [0, 1].map(() => trail3(st, 3, { rad: 16 })), onW = (C, p, r) => [C[0] - r * sinT(p), C[1], C[2] + r * cosT(p)];
function ring(T, n, Q, k, R, a, flip) {                             // a = how much of it is drawn; it thins out and shortens when the speed drops
  if (a < .02) { RING[n].hide(); TIP[n].hide(); return; } const v = SPD[k](T), dir = flip && v < 0 ? -1 : 1, turn = flip ? clamp(Math.abs(v) * 3) : 1, c = flip ? dirCol(v) : LIME, p0 = PHI[k](T), span = .74 * a * lerp(.3, 1, turn), P = [];
  for (let i = 0; i < 97; i++) P.push(onW(Q, p0 - dir * span * i / 96, R)); RING[n].update(P, (i, m) => 13 * a * Math.min(1, .25 + (m - 1 - i) / 30), () => c); head(TIP[n], P[0], V.sub(onW(Q, p0 + dir * .012, R), P[0]), a, c, 96, 46);
}
function arrows(T, why, k) {
  if (k === "C") { ring(T, 0, [FC[0] - 16, FC[1] - 8, FC[2] + 70], "G", 212, 1 - seg(T, tCold - .05, tCold + .25, "io"), 0); return ring(T, 1, [FC[0] - 16, FC[1] - 8, FC[2] + 70], k, 140, 1, 1); }
  if (!why) { RING[0].hide(); TIP[0].hide(); const j = jam(T, k) * wob(T * 20, 9) * 6; return ring(T, 1, [FC[0] - 16 + j, FC[1] - 8, FC[2] + 70], k, 146, 1, 1); }
  const j = seg(T, tSix + .1, tSix + .3) * 6 * wob(T * 20, 9); ring(T, 0, [HW[0], HW[1] - 34, HW[2]], "H", 126, seg(T, WH + .06, WH + .46, "io") * (1 - seg(T, tSix - .3, tSix - .1)), 1); ring(T, 1, [FW[0] + j, FW[1] - 20, FW[2]], "F", 138, seg(T, tFoot - .12, tFoot + .28, "io"), 0);
}
// ---------------------------------------------------------------- cameras [x, y, z, px per unit, yaw, pitch, roll]
const LG = k => k.map(([t, v, e]) => [t, [v[0], v[1], v[2], Math.log(v[3]), v[4], v[5], v[6] || 0], e]);
const HOOK = [-62, 440, 230, 1.50, -24, 15, -1], CAM = [
  key(LG([[O, HOOK], [tClock - .1, [-64, 430, 230, 1.60, -17, 18, 0], "soft"], [CUT[0], [-62, 420, 230, 1.66, -10, 20, .5], "soft"]])),
  key(LG([[CUT[0], [-60, 440, 170, 1.46, 236, 26, 1]], [tNow - .1, [-60, 440, 180, 1.52, 240, 26, 0], "soft"], [tDraw + .35, [-60, 440, 200, 1.40, 243, 24, 0], "io"], [CUT[1], [-60, 440, 205, 1.48, 246, 25, 0], "soft"]])),
  key(LG([[CUT[1], [-120, 400, 205, 1.70, 246, 27, -1]], [CUT[2], [-120, 395, 215, 1.84, 250, 29, 1], "soft"]])),
  key(LG([[CUT[2], [-60, 425, 180, 1.60, -20, 27, -1]], [CUT[2] + .5, [-30, 470, 170, 1.46, -14, 25, .5], "io"], [CUT[3], [-30, 460, 170, 1.56, -8, 26, 0], "soft"]])),
  key(LG([[CUT[3], [-60, 440, 190, 1.46, 254, 27, -1]], [tLeft + .3, [-60, 450, 200, 1.40, 251, 26, 0], "io"], [tEasy + .4, [-70, 440, 205, 1.50, 247, 27, 0], "soft"], [CUT[4], [-70, 430, 210, 1.58, 243, 28, 0], "soft"]])),
  key(LG([[CUT[4], [-90, 440, 170, 1.36, -30, 34, 0]], [tSide, [-100, 420, 180, 1.44, -24, 36, 0], "soft"], [tSix - .15, [-104, 410, 185, 1.48, -18, 36, 0], "soft"], [tSix + .25, [-108, 400, 185, 1.56, -21, 35, 1], "out"], [CUT[5], [-108, 395, 190, 1.62, -25, 35, 0], "soft"]])),
  key(LG([[CUT[5], [-30, 460, 170, 1.46, 0, 22, 0]], [END, [-50, 430, 190, 1.62, -8, 21, 0], "soft"]])),
  key(LG([[-.5, [-125, 392, 215, 1.50, 246, 27, 0]], [O, [-125, 388, 220, 1.66, 250, 28, 0], "soft"]])),
];
// ---------------------------------------------------------------- why: the six as she writes it, drawn next to the foot arrow, so that the two directions can be compared
function bigSix(T, cx, cy, S) {
  if (T < tSix - .1 || T >= CUT[5]) return; const a = tSix - .1, b = a + 1.1, u = T < b ? clamp((T - a) / .72) : clamp((T - b) / .72), again = T >= b, P = v => { const [X, Y] = sixAt(v); return [cx + X * S, cy - Y * S]; }, path = v => { g.beginPath(); for (let i = 0; i <= 70; i++) { const p = P(v * i / 70); i ? g.lineTo(...p) : g.moveTo(...p); } };
  g.save(); g.lineCap = g.lineJoin = "round"; const all = again ? 1 : u; path(all); g.shadowColor = "rgba(24,8,52,.6)"; g.shadowBlur = 40; g.lineWidth = 74; g.strokeStyle = "#2a1250"; g.stroke(); g.shadowColor = "transparent"; g.lineWidth = 46; g.strokeStyle = again && u < 1 ? "#a83a78" : PINK; g.stroke(); if (again) { path(Math.max(.001, u)); g.strokeStyle = PINK; g.stroke(); }
  const e = Math.max(.02, u), p = P(e), q = P(e - .02), an = Math.atan2(p[1] - q[1], p[0] - q[0]); g.translate(p[0], p[1]); g.rotate(an); g.beginPath(); g.moveTo(92, 0); g.lineTo(-44, -60); g.lineTo(-12, 0); g.lineTo(-44, 60); g.closePath(); g.lineWidth = 28; g.strokeStyle = "#2a1250"; g.stroke(); g.fillStyle = "#ffe6f4"; g.fill(); g.restore(); // long and notched: an equilateral head reads as pointing three ways
}
// ---------------------------------------------------------------- the film
const shotOf = T => { if (T < O || T >= LOOP) return 7; const i = CUT.findIndex(c => T < c); return i < 0 ? 6 : i; };
function tick(T, x, y, a) { const u = seg(T, a, a + .3, "back"); if (u <= .02) return; g.save(); g.translate(x, y); g.scale(u, u); g.shadowColor = "rgba(24,8,52,.5)"; g.shadowBlur = 24; g.fillStyle = LIME; g.beginPath(); g.arc(0, 0, 74, 0, TAU); g.fill(); g.shadowColor = "transparent"; g.lineWidth = 20; g.lineCap = g.lineJoin = "round"; g.strokeStyle = "#2a1250"; const v = seg(T, a + .1, a + .4), P = [[-32, 2], [-8, 27], [36, -26]]; g.beginPath(); g.moveTo(...P[0]); if (v < .4) g.lineTo(lerp(-32, -8, v / .4), lerp(2, 27, v / .4)); else { g.lineTo(...P[1]); g.lineTo(lerp(-8, 36, (v - .4) / .6), lerp(27, -26, (v - .4) / .6)); } g.stroke(); g.restore(); }
function sparks(p, T, a, c, n = 10, R = 150) { const s = T - a; if (s < 0 || s > .5) return; const u = s / .5; for (let i = 0; i < n; i++) { const an = i / n * TAU + .3 * hash(i, 3), r0 = 40 + R * EASE.out(u), r1 = r0 + 46 * (1 - u); stroke([[p[0] + Math.cos(an) * r0, p[1] + Math.sin(an) * r0 * .7], [p[0] + Math.cos(an) * r1, p[1] + Math.sin(an) * r1 * .7]], i % 2 ? "#fffaf0" : c, 11, 1 - u); } }
function renderFrame(T0) {
  let T = T0 >= LOOP ? T0 - END : T0;                              // the last .42 s are the cold open's run-up
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; UW.uTime.value = T; U3.uT.value = T;
  const n = shotOf(T0), k = KFOOT[n], v = CAM[n](T), ppu = Math.exp(v[3]), behind = n === 1 || n === 2 || n === 4 || n === 7, why = n === 5; RM.side(!behind); UW.uKey.value.copy(behind ? KB : KD); const dim = why ? .42 * seg(T, WH, WH + .4) : 0; UW.uKeyC.value.copy(KEY0).multiplyScalar(1 - dim); UW.uSky.value.copy(SKY0).multiplyScalar(1 - .35 * dim);
  GIRL.poseAt(HERO[n], T);  sixTrail(T, n === 1 || n === 2 ? PENR : n === 4 ? PENL : n === 7 ? PENC : null); arrows(T, why, k);
  const shake = (n === 2 ? 7 * hit(T, tRev + .1, 6) * (T > tRev + .1) : 0) + (why ? 3.5 * seg(T, tSix + .1, tSix + .3) + 12 * hit(T, tSix + .12, 8) : 0);
  st.look({ t: v.slice(0, 3), ppu, yaw: v[4] + wob(T * .5, 5) * .25, pitch: v[5], roll: v[6], sx: wob(T * .7, 1) * 3 + wob(T * 24, 3) * shake, sy: wob(T * .6, 2) * 3 + wob(T * 24, 4) * shake }); st.sun = { at: v.slice(0, 3), half: clamp(1250 / ppu, 420, 1300), soft: ppu > 2.4 ? 8 : 12 }; st.comp.range.value = ppu > 2.4 ? 420 : 760; st.comp.vig.value = .24 + .34 * dim / .42; st.comp.bloom.value = why ? .34 : .22; st.draw();
  if (n === 2) sparks(st.project(toeAt(tRev + .12, 'A')), T, tRev + .12, PINK, 14, 210); if (why) 0; if (n === 4) { const p = st.project([FC[0] - 30, 60, FC[2] + 70]); tick(T, clamp(p[0] + 210, 150, 930), clamp(p[1] - 10, 900, 1480), tEasy + .12); }
  if (n === 7) sparks(st.project(toeAt(tCold, 'C')), T, tCold, PINK, 14, 210); if (why) bigSix(T, 262, 1140, 225); T = T0;
  const keys = ["clockwise", "six", "right", "turn", "left", "easier", "same", "side", "other", "give"], o = { keys, x: 540 };
  for (const [from, to] of [[-1, O], [LOOP, END + 9]]) say(T, "cold0", [4, 3], { ...o, y: 240, size: 88, from, to, all: true, keys: ["one", "number"], accent: "#ff8cc4" });
  say(T, "hook0", [4, 3], { ...o, y: 250, size: 92, from: O + .0, to: CUT[0], all: true, keys: ["clockwise"] });
  say(T, "test0", [3], { ...o, y: 270, size: 124, to: tNow - .1 });
  say(T, "test1", [4, 3], { ...o, part: [0, 7], y: 230, size: 108, to: wordAt("test1", "with") - .05 });
  say(T, "test1", [2, 2], { ...o, part: [7, 11], y: 230, size: 116, to: tDraw + 2.0 });
  say(T, "reveal0", [3, 3], { ...o, y: 230, size: 112, to: CUT[3] - .02, accent: "#ff8cc4" });
  say(T, "left0", [2, 2], { ...o, part: [0, 4], y: 230, size: 124, to: wordAt("left0", "it's") - .05 });
  say(T, "left0", [2, 1], { ...o, part: [4, 7], y: 230, size: 124, to: CUT[4] - .1 });
  say(T, "why0", [4, 4], { ...o, part: [0, 8], y: 230, size: 100, to: wordAt("why0", "like") - .05 });
  say(T, "why0", [3, 3], { ...o, part: [8, 14], y: 230, size: 112, to: wordAt("why1", "your") - .08 });
  say(T, "why1", [3, 3], { ...o, y: 230, size: 116, to: CUT[5] - .02, accent: "#ff8cc4" });
  say(T, "end0", [3, 2], { ...o, y: 250, size: 128, to: LOOP, accent: "#ff8cc4" });
  seriesTag("Try This On Yourself", "3", 262, 118, Math.max(1 - seg(T, O + 2.6, O + 2.9), T >= LOOP ? 1 : 0));
}
RM.side(true); st.look({ t: [0, 500, 0], ppu: 1 }); st.render();
return renderFrame;
})();
