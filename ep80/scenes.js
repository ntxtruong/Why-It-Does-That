// ep80: caught in a rip current. All 3D; every pose, current and camera is a pure function of T. The shore is always towards +z (screen bottom, or left in side views).
{ // own block: tools/stage3d already uses short global names (renderFrame still becomes global)
const S0 = Object.fromEntries(TL.scenes.map(s => [s.id, s.start])), END = TL.total, GU = S0.guess, WA = S0.what, FL = S0.float, SI = S0.side, SA = S0.safe, EN = S0.end, ACC = "#ffd23a", RED = "#ff4a3a";
const tNo = wordAt("guess1", "no"), tBack = wordAt("guess0", "back"), tAway = wordAt("what0", "away"), tNot = wordAt("what0", "not"), tUnder = wordAt("what0", "under"), tFight = wordAt("float0", "fight"), tFloat = wordAt("float0", "float."), tWave = wordAt("float0", "wave"), tYell = wordAt("float0", "yell"), tSideW = wordAt("side0", "sideways"), tAlong = wordAt("side0", "along"), tWhen = wordAt("side1", "when"), tEase = wordAt("side1", "eases"), tAngle = wordAt("side1", "angle");
const tSee = wordAt("safe0", "see"), tDont = wordAt("safe0", "don"), tGet = wordAt("safe1", "get"), tCall = wordAt("safe1", "call"), tThrow = wordAt("safe1", "throw"), tFloats = wordAt("safe1", "floats");
const st = toonStage({ far: 26000 }), SEA = sea3(st), HERO = personV3(st, { ...LOOK3.mai, wear: "sweater", skin: "#e9a583", hair: "#4a241e", shine: "#c9805a", top: "#ff5a36", rib: "#ffd23a", jeans: "#24407c", shoe: "#ffd23a", iris: "#4a2a18" }), VIC = personV3(st, { ...LOOK3.otis, wear: "tee", top: "#8a5cf0", stripe: "#fff3e4", jeans: "#e0457a", shoe: "#fff3e4" }), KEN = personV3(st, { ...LOOK3.ken, wear: "tee", glasses: 0, top: "#ffd23a", stripe: "#ffd23a", jeans: "#e23b30", shoe: "#fff3e4" });
UW.uKey.value.set(-.46, .74, .56).normalize(); st.comp.vig.value = .16; st.comp.bloom.value = .2;
const LG = k => k.map(([t, v, e]) => [t, [v[0], v[1], v[2], Math.log(v[3]), v[4], v[5], v[6] || 0], e]);
function aim(v, T, shake = 0) { const ppu = Math.exp(v[3]); st.look({ t: v.slice(0, 3), ppu, yaw: v[4] + wob(T * .5, 5) * .3, pitch: v[5], roll: v[6], sx: wob(T * .7, 1) * 4 + wob(T * 24, 3) * shake, sy: wob(T * .6, 2) * 4 + wob(T * 24, 4) * shake }); st.sun = { at: [v[0], Math.max(v[1], 0), v[2]], half: clamp(1200 / ppu, 420, 2400), soft: lerp(7, 15, seg(1 / ppu, .2, 1)) }; st.comp.range.value = ppu > 2 ? 420 : 2200; }
const P3 = (x, y, z) => st.project([x, y, z]), ppuAt = p => { const v = new THREE.Vector3(...p).applyMatrix4(st.cam.matrixWorldInverse); return U3.uPx.value * (H / st.h) / -v.z; };
const bobY = (x, z, T) => (seaH(x, z, T) + seaH(x, z + 40, T) + seaH(x, z - 40, T)) / 3;

// ---------------------------------------------------------------- bodies in water. c = chest point in the world, rx = tilt (0 upright, +80 on the front, -80 on the back)
const rootOf = (c, ry, rx, h = 640) => { const m = M4.mul(M4.ry(ry), M4.rx(rx)), v = new THREE.Vector3(0, h, 0).applyMatrix4(m); return { x: c[0] - v.x, y: c[1] - v.y, z: c[2] - v.z, ry, rx }; };
// front crawl. p = arm cycles so far
function crawl(T, c, ry, p, o = {}) { const y = bobY(c[0], c[2], T), arm = (k, q) => { const u = fr1(q), rec = u > .52 ? Math.sin(Math.PI * (u - .52) / .48) : 0; return { a: 14 + 26 * rec, e: 6 + 26 * rec, b: 12 + 46 * rec, f: 176 - 360 * q, w: 4, pr: -10 }; }, s = Math.sin(TAU * p), kick = Math.sin(T * 17); return { ...rootOf([c[0], (o.up ?? -18) + y, c[2]], ry, o.rx ?? 74), pitch: -10, hpitch: -46 + 5 * Math.sin(T * 5), hyaw: 9 * s, roll: 7 * s, yaw: 9 * s, feet: { R: [55 * kick, 16 + 16 * kick, 45], L: [-55 * kick, 16 - 16 * kick, 45] }, R: arm(1, p), L: arm(-1, p + .5), curl: .12, face: { strain: .0, furrow: .7, lid: .95 * blink(T, 3), open: .34 + .22 * Math.sin(T * 9), smile: -.2, w: 21, blush: .7, ...(o.face || {}) } }; }
// upright, treading water
function tread(T, c, ry, o = {}) { const y = bobY(c[0], c[2], T), w = T * 6.2, k = o.k ?? 1; return { ...rootOf([c[0], (o.y ?? -128) + y, c[2]], ry, o.rx ?? 0), breath: 2 * Math.sin(T * 5), feet: { R: [90 * k * Math.sin(w), 30 + 30 * k * Math.cos(w), 30], L: [-90 * k * Math.sin(w), 30 - 30 * k * Math.cos(w), 30] }, spread: 6, R: { a: 62 + 14 * Math.sin(w * .8), e: 8, b: 24, f: 24 + 20 * Math.cos(w * .8), w: 6 }, L: { a: 62 + 14 * Math.sin(w * .8 + .6), e: 8, b: 24, f: 24 + 20 * Math.cos(w * .8 + .6), w: 6 }, curl: .12, hyaw: 6 * wob(T * .8, 3), hpitch: -8 + 3 * Math.sin(T * 2.3), htilt: 3 * wob(T, 5), face: { lid: 1.08 * blink(T, 2), brow: .7, worry: .6, open: .3, smile: -.15, w: 18, blush: .6 }, ...(o.P || {}) }; }

// ---------------------------------------------------------------- shot 1 and shot 7 are one move: she stands waist-deep, the water takes her feet, she slides out. tau = 0 is frame 0
const vR = t => 300 * seg(t, -1.15, .15), ZH = (() => { const a = [0], h = 1 / 60; for (let i = 1; i < 60 * 9; i++) a.push(a[i - 1] + vR(-5 + i * h) * h); const o = a[180]; return t => { const u = clamp((t + 5) * 60, 0, a.length - 2), i = Math.floor(u); return -300 - (lerp(a[i], a[i + 1], u - i) - o); }; })();
function dragged(t) {
  const z = ZH(t), lift = seg(t, -1.15, -.2, "io"), stand = 1 - lift, x = 10 * wob(t * .9, 2), g0 = sandY(0, z), wv = bobY(x, z, t + 40), y = lerp(g0, -742 + wv, seg(t, -1.1, .5, "io")), pull = lift, scare = seg(t, -1.0, -.72, "back"), re = seg(t, -.75, -.15, "back"), w = t * 7, slap = Math.sin(t * 7.5) * stand;
  const A = (k, ph) => ({ a: lerp(58 + 12 * slap * k, 16 + 7 * Math.sin(w + ph), re), e: 8, b: lerp(26, 8 + 10 * Math.sin(w + ph), re), f: lerp(26 + 12 * slap * k, 96 + 24 * Math.sin(w + ph), re), w: 4, pr: -10 });
  return { x, y, z, ry: 0, pitch: 12 * pull - 7 * pulse(t, -1.1, .5) + 4 * Math.sin(w * .5) * pull, bob: -30 * stand + 10 * Math.sin(t * 5) * stand, sway: 14 * Math.sin(t * 2.5) * stand + 6 * Math.sin(w) * pull, roll: 5 * Math.sin(w * .5) * pull, breath: 2 * Math.sin(t * 5), shrug: .5 * scare, feet: { R: [lift * (70 + 80 * Math.sin(w)), lift * (50 + 40 * Math.cos(w)), 24 * lift], L: [lift * (70 - 80 * Math.sin(w)), lift * (50 - 40 * Math.cos(w)), 24 * lift] }, spread: 7, R: A(1, 0), L: A(-1, Math.PI), curl: lerp(.35, .04, re), hyaw: 14 * Math.sin(t * 1.9) * stand + 5 * wob(t, 6), hpitch: lerp(2, -12, pull), htilt: 5 * wob(t * .8, 7), face: { lid: lerp(1, 1.22, scare) * blink(t + 30, 1), brow: lerp(.3, 1, scare), worry: .7 * scare, open: lerp(.35, .72 + .12 * Math.sin(t * 6), scare), smile: lerp(.95, -.2, scare), w: lerp(24, 16, scare), gy: 0, gx: .2 * wob(t, 8), blush: .6 } };
}
const FR0 = [0, 60, -560, 1.5, 0, 31, 0], C1 = key(LG([[0, FR0], [GU * .45, [0, 60, -690, 1.3, 2, 30, -1], "soft"], [GU, [0, 60, -970, 1.1, 4, 28, 1], "soft"]]));
const CE = key(LG([[EN, [-40, 330, -290, 1.42, -13, 13, 0]], [END - 1.2, [-10, 300, -330, 1.56, -6, 16, 0], "soft"], [END, FR0, "io"]]));

// ---------------------------------------------------------------- shot 2: from above, straight at the beach (screen bottom), going backwards
const zFight = key([[GU - 2, -560], [GU, -640], [GU + 1.0, -655, "lin"], [tNo, -790, "in"], [WA + .2, -985, "lin"]]), armP = T => 1.55 * T - .35 * Math.max(0, T - tNo);
function fight(T) { const tired = seg(T, tNo, tNo + .5), P = crawl(T, [0, 0, zFight(T)], 0, armP(T), { rx: lerp(72, 58, tired) }); return { ...P, htilt: 6 * wob(T, 4), face: { ...P.face, furrow: .8 * (1 - tired), worry: tired, brow: tired * .6, open: lerp(P.face.open, .75, tired), lid: 1.0 + .1 * tired } }; }
const C2 = key(LG([[GU, [0, 0, -520, 1.02, 0, 56, 0]], [tNo - .1, [0, 0, -560, 1.08, 0, 58, 0], "soft"], [WA, [0, 0, -600, 1.0, 0, 60, 0], "soft"]]));

// ---------------------------------------------------------------- shot 3: cut open from the side. The water runs out level; her head stays up
const zSide = T => -850 - 118 * (T - WA) - 60 * seg(T, tAway - .1, tAway + .5);
function side(T) { return { ...tread(T, [0, 0, zSide(T)], 28, { y: -112 }), hyaw: -8 + 6 * wob(T, 3) }; }
const C3 = key(LG([[WA, [0, -240, -820, .88, 74, 8, 0]], [WA + .8, [0, -270, -860, .86, 86, 3, 0], "soft"], [FL, [0, -265, -1090, .92, 92, 2, 0], "soft"]]));

// ---------------------------------------------------------------- shot 4: stop fighting, roll back, float, one arm up, shout
const zF = T => -1150 - 85 * (T - FL), rollB = T => seg(T, tFloat - .42, tFloat + .42, "io");
function float(T) {
  const u = rollB(T), th = 1 - seg(T, tFight - .1, tFight + .5), w = T * 9, wv = seg(T, tWave - .28, tWave + .16, "io"), sw = Math.sin((T - tWave) * 9.5) * wv, y = bobY(0, zF(T), T), yl = seg(T, tYell - .1, tYell + .08) * (.75 + .25 * Math.sin(T * 16)), br = Math.sin(T * 2.3);
  return { ...rootOf([0, lerp(-110, -4 + 4 * br, u) + y, zF(T)], -24, -80 * u), breath: 2 + 2 * br, pitch: -5 * u, feet: { R: [lerp(80 * Math.sin(w), 6 + 10 * Math.sin(T * 3), u), lerp(40, 4, u), 30], L: [lerp(-80 * Math.sin(w), 6 - 10 * Math.sin(T * 3), u), lerp(40, 4, u), 30] }, spread: 5 + 5 * u,
    R: { a: lerp(66 + 26 * th * Math.sin(w), 40, u) * (1 - wv) + wv * (33 + 15 * sw), e: 6, b: lerp(26, 10, u) + 8 * wv, f: lerp(lerp(40 + 30 * th * Math.cos(w), 4, u), 104, wv), w: 4 + 12 * sw, pr: -14 }, L: { a: lerp(66 - 26 * th * Math.sin(w), 80 + 4 * br, u), e: 6, b: lerp(26, 10, u), f: lerp(40 - 30 * th * Math.cos(w), 4, u), w: 4 }, curl: .1, hpitch: lerp(-6, -4 + 10 * yl, u), hyaw: lerp(5 * wob(T, 2), 8, u), htilt: 3 * wob(T * .7, 4), face: { lid: lerp(1.15, 1, u) * blink(T, 4), brow: .8 - .5 * u, worry: .8 * (1 - u), open: Math.max(.6 * (1 - u), .16 * (1 + br) * u, .95 * yl), smile: lerp(-.2, .3, u), w: 20 + 3 * yl, blush: .6 } };
}
const C4 = key(LG([[FL, [0, 60, -1165, 1.5, -10, 32, 0]], [tFloat, [0, 40, -1225, 1.3, -5, 48, 0], "soft"], [SI, [-10, 60, -1330, 1.34, 5, 52, 0], "soft"]]));

// ---------------------------------------------------------------- shot 5: from above. Sideways out of the lane, then a slant back to the beach
const XO = 640, Z5 = -1180, PATH = key([[SI - 2, [-60, Z5]], [SI + .3, [-45, Z5 - 20], "lin"], [tEase - .1, [XO, Z5 - 130], "soft"], [SA + .1, [XO + 420, -400], "soft"]]), RY5 = key([[SI + .05, 20], [SI + .7, 92, "io"], [tEase - .5, 90], [tEase + .3, 30, "io"]]);
function sideways(T) { const p = PATH(T), go = seg(T, tSideW - .5, tSideW - .1), P = crawl(T, [p[0], 0, p[1]], RY5(T), 1.35 * T, { rx: 76, face: { furrow: .2, smile: .15 } }); return P; }
const C5 = key(LG([[SI, [190, 0, -1060, .86, 0, 60, 0]], [tAlong, [330, 0, -1010, .80, 0, 60, 0], "soft"], [tEase, [520, 0, -900, .72, 0, 58, 0], "soft"], [SA, [760, 0, -560, .78, 0, 54, 0], "soft"]]));

// ---------------------------------------------------------------- shot 6: somebody else is caught, out past the breakers in the same rip. She stays on the sand: guard, phone, ring
const RX6 = 395, vicC = T => [-70 + 12 * wob(T, 3), 0, -2450 - 22 * (T - SA)], tRel = tThrow + .28, tLand = tRel + 1.08;
const walk6 = stroll(t => ({ x: RX6, z: 620 - 230 * seg(t, SA - .5, tDont - .1, "soft") + 40 * seg(t, tDont + .1, tDont + .8), ry: 192 + 98 * seg(t, tGet - .3, tGet + .2, "io") - 98 * seg(t, tThrow - .42, tThrow + .02, "io") }), { cadence: 1.5 });
function rescuer(T) {
  const W = walk6(T), stop = seg(T, tDont - .1, tDont + .12) * (1 - seg(T, tGet - .25, tGet)), pt = seg(T, tGet - .05, tGet + .25) * (1 - seg(T, tCall - .4, tCall - .12)), call = seg(T, tCall - .35, tCall - .02) * (1 - seg(T, tThrow - .3, tThrow - .02)), wind = seg(T, tThrow - .25, tRel - .18, "io"), rel = seg(T, tRel - .16, tRel + .08, "in"), aft = seg(T, tLand, tLand + .3), hold = wind * (1 - rel);
  return { ...W, y: sandY(0, W.z), yaw: W.yaw + 10 * pt + 14 * hold - 24 * rel * (1 - aft), pitch: W.pitch - 7 * stop - 6 * hold + 14 * rel * (1 - aft), hyaw: W.hyaw + 8 * pt - 10 * hold, hpitch: -2, bob: W.bob - 16 * hold, shrug: .4 * stop,
    R: { ...W.R, a: lerp(lerp(18, 20, wind), 24, rel), f: lerp(lerp(8 + 14 * stop, -48, wind), 128, rel) * (1 - .8 * aft), b: lerp(30, 12, wind), hand: "grip" }, L: { ...W.L, a: lerp(W.L.a, 14, pt), f: lerp(lerp(W.L.f, 72, stop), 96, pt), b: lerp(lerp(W.L.b, 12, stop), 6, pt), w: 6 + 26 * stop, to: [-150, 800, 60], pole: [-.7, -.6, .2], ik: call, hand: pt > .5 ? "point" : call > .3 ? "grip" : "open" }, curl: .3,
    face: { lid: 1.1 * blink(T, 2), brow: .7, worry: .6 * (1 - aft), open: Math.max(.6 * stop, .75 * pt, call * (.2 + .4 * Math.abs(Math.sin(T * 11))), .4 * rel * (1 - aft)), smile: lerp(-.15, .7, aft), w: 21, blush: .5 } };
}
function caught(T) { const c = vicC(T), gr = seg(T, tLand - .1, tLand + .3), w = Math.sin(T * 10), P = tread(T, c, 6, { y: lerp(-130, -100, gr) }); return { ...P, R: { a: lerp(26 + 24 * w, 40, gr), f: lerp(158, 82, gr), e: 6, b: 10, w: 10 * w * (1 - gr) }, L: { ...P.L, a: lerp(P.L.a, 40, gr), f: lerp(P.L.f, 82, gr) }, face: { ...P.face, open: lerp(.7 + .2 * w, .3, gr), smile: lerp(-.2, .6, gr) } }; }
// the lifeguard: hears her, comes running along the sand, arm up to signal, eyes on the swimmer
const tRun = tGet - .35, runG = stroll(t => { const u = seg(t, tRun, tCall + .4, "soft"); return { x: -290 + 70 * u, z: 640 - 260 * u, ry: 60 + 60 * seg(t, tGet - .3, tGet) + 40 * seg(t, tGet + .3, tCall + .3, "io") }; }, { cadence: 2.5 });
const KEN_RY = T => runG(T).ry;
function guard(T) { const W = runG(T), k = clamp(W.speed / 380), up = seg(T, tCall + .2, tCall + .55, "back"), sw = Math.sin(T * 10); return { ...W, y: sandY(0, W.z), L: { ...W.L, b: W.L.b + 35 * k, hand: "grip" }, R: { ...W.R, b: lerp(W.R.b + 55 * k, 8, up), f: lerp(W.R.f, 160, up), a: lerp(W.R.a, 20 + 13 * sw, up), w: 8 * sw * up }, hyaw: W.hyaw + 10 * up, pitch: W.pitch + 7 * k, face: { lid: 1.12 * blink(T, 6), brow: .5, worry: .5, furrow: .3, open: .5 + .25 * Math.sin(T * 13), smile: -.2, w: 21 } }; }
const C6 = key(LG([[SA, [0, 620, 100, .70, 5, 23, 0]], [tGet, [0, 625, 100, .72, 4, 22, 0], "soft"], [tThrow, [0, 630, 90, .73, 3, 22, 0], "soft"], [EN, [0, 640, 60, .76, 0, 22, 0], "soft"]]));
HERO.poseAt(rescuer, tRel); const REL = HERO.palm("R");

// ---------------------------------------------------------------- drops, arrows, type
function drop2(x, y, r, a) { if (r < 1.2 || a <= .02) return; g.globalAlpha = a; g.fillStyle = "#d8f6ff"; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.fillStyle = "#ffffff"; g.beginPath(); g.arc(x - r * .28, y - r * .3, r * .5, 0, TAU); g.fill(); g.globalAlpha = 1; }
function splash(tau, c, k = 1, n = 40, seed = 0, y0 = 0) { if (tau < 0 || tau > 1.2) return; const q = ppuAt([c[0], y0, c[1]]); for (let i = 0; i < n; i++) { const a = hash(i, 60 + seed) * TAU, v = k * (380 + 1050 * hash(i, 61 + seed) ** 1.4), o = k * (90 + 330 * hash(i, 62 + seed)), t = tau - .08 * hash(i, 63 + seed); if (t < 0) continue; const y = v * t - 2300 * t * t; if (y < -10) continue; const [X, Y] = P3(c[0] + Math.cos(a) * (50 + o * t), y0 + y, c[1] + Math.sin(a) * (50 + o * t)); drop2(X, Y, (4 + 11 * hash(i, 64) ** 2) * q, .95 * clamp(1.3 - tau)); } }
// water thrown up by arms and legs: a small splash every `per` seconds at a moving point
function churn(T, at, per, k, a, seed) { if (a <= .02) return; const n0 = Math.floor(T / per); for (let j = 0; j < 3; j++) { const n = n0 - j, t0 = n * per, p = at(t0, n); g.save(); splash(T - t0, p, k * a, 13, 100 + seed + (n % 17) * 3, p[2] || 0); g.restore(); } }
function arrow(p, q, w, c, a = 1, edge = "rgba(10,40,80,.55)") { if (a <= .02) return; const L = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, u = [(q[0] - p[0]) / L, (q[1] - p[1]) / L], n = [-u[1], u[0]], hd = Math.min(w * 2.1, L * .8), s = (d, o) => [q[0] - u[0] * d + n[0] * o, q[1] - u[1] * d + n[1] * o], pts = [s(L, w / 2), s(hd, w / 2), s(hd, w * 1.25), s(0, 0), s(hd, -w * 1.25), s(hd, -w / 2), s(L, -w / 2)]; g.save(); g.globalAlpha = a; g.lineJoin = "round"; g.beginPath(); pts.forEach((v, i) => g[i ? "lineTo" : "moveTo"](...v)); g.closePath(); g.lineWidth = 14; g.strokeStyle = edge; g.stroke(); g.lineWidth = 5; g.fillStyle = c; g.strokeStyle = c; g.fill(); g.stroke(); g.restore(); }
function cross(x, y, r, u) { if (u <= .02) return; g.save(); g.translate(x, y); g.scale(u, u); for (const [c, w] of [["#fffaf0", 50], [RED, 32]]) for (const s of [-1, 1]) stroke([[-r, -r * s], [r, r * s]], c, w); g.restore(); }
function chip(s, x, y, u, c, ink, size = 58) { if (u <= .02) return; g.save(); g.translate(x, y); g.scale(u, u); g.font = `900 ${size}px ${FONT}`; g.textAlign = "center"; g.textBaseline = "middle"; const w = g.measureText(s).width; g.shadowColor = "rgba(8,30,70,.45)"; g.shadowBlur = 20; g.fillStyle = c; g.beginPath(); g.roundRect(-w / 2 - 34, -size * .82, w + 68, size * 1.64, size * .8); g.fill(); g.shadowColor = "transparent"; g.fillStyle = ink; g.fillText(s, 0, 4); g.restore(); }
const T0 = { y: 300, x: 540, accent: ACC, edge: "rgba(8,44,92,.92)", shadow: "rgba(4,28,66,.7)" };
function safety(T) {
  const on = seg(T, SA + .02, SA + .3, "out"), PH0 = 442; g.save(); g.globalAlpha = on; g.translate(0, 20 - 30 * (1 - on)); g.shadowColor = "rgba(8,20,54,.45)"; g.shadowBlur = 40; g.fillStyle = "rgba(10,38,84,.95)"; g.beginPath(); g.roundRect(44, 100, 992, PH0, 40); g.fill(); g.shadowColor = "transparent"; g.fillStyle = ACC; g.beginPath(); g.roundRect(44, 100, 16, PH0, [40, 0, 0, 40]); g.fill(); g.textAlign = "left"; g.textBaseline = "alphabetic";
  const row = (parts, y, size) => { let x = 92; for (const [s, t] of parts) { const lit = T >= t; g.font = `900 ${size}px ${FONT}`; g.fillStyle = lit ? (T < t + .9 && t > SA + .15 ? ACC : "#ffffff") : "#8fb0d8"; g.fillText(s, x, y); x += g.measureText(s).width; } };
  row([["Someone caught? ", SA], ["Don't go in.", tDont]], 182, 54); row([["Get a lifeguard ", tGet], ["or call:", tCall]], 266, 60); row([["911 (US) / 112 (EU)", tCall]], 346, 60); row([["Throw something that floats.", tThrow]], 426, 60); g.font = `600 40px ${FONT}`; g.fillStyle = "#b9d6ef"; g.fillText("US National Weather Service, NOAA, RNLI", 92, 500); g.restore();
}
const foamAt = (x, z, r, a = 1) => [x, z, r, a];

function renderFrame(T) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
  const s1 = T < GU, s2 = T >= GU && T < WA, s3 = T >= WA && T < FL, s4 = T >= FL && T < SI, s5 = T >= SI && T < SA, s6 = T >= SA && T < EN, s7 = T >= EN, tau = s7 ? T - END : T, wt = s7 || s1 ? tau + 40 : T + 40; UW.uTime.value = wt; U3.uT.value = wt;
  VIC.show(s6); KEN.show(s6); HERO.show(true); SU.uLane.value = 1;
  if (s1 || s7) {
    HERO.poseAt(dragged, tau); const z = ZH(tau), v = s1 ? C1(T) : CE(T); SEA.set({ foam: [foamAt(0, z, 150)] }); aim(v, T, s1 ? 10 * hit(T, 0, 4) : 3 * pulse(T, END - 1.1, .5)); st.draw();
    const dr = clamp(vR(tau) / 300); churn(tau + 40, (t, n) => [(n % 2 ? 120 : -120) + 30 * hash(n, 3), ZH(t - 40) + 90], .19, .72, dr * (tau < 2.6 ? 1 : 1), 0); if (s7) churn(tau + 40, (t, n) => [(n % 2 ? 190 : -190), ZH(t - 40) + 60], .42, .55, 1 - seg(tau, -1.5, -1.1), 5);
  } else if (s2) {
    HERO.poseAt(fight, T); const z = zFight(T); SEA.set({ foam: [foamAt(0, z + 90, 150), foamAt(0, z - 380, 100, .9)] });
    // the pull: red arrows on the water, both sides of her, all pointing out to sea
    const u2 = seg(T, GU + .1, GU + .5), big = 1 + .25 * pulse(T, tNo, .5); SEA.flow(Array.from({ length: 8 }, (_, i) => { const ph = fr1((T - GU) * (.34 + .0 * i) + (i >> 1) / 4 + (i % 2) * .125), zz = lerp(-170, -1240, ph); return [laneX(zz) + (i % 2 ? 196 : -196), zz, 88, 44 * big, 0, u2 * clamp(Math.min(ph, 1 - ph) * 7)]; }), wt);
    aim(C2(T), T, 14 * hit(T, tNo, 6)); st.draw();
    churn(T, (t, n) => [(n % 2 ? 95 : -95), zFight(t) + 250], .32, .62, 1 - .4 * seg(T, tNo, tNo + .5), 0); churn(T + .1, (t, n) => [30 * (hash(n, 4) - .5), zFight(t - .1) - 400], .15, .55, 1, 9);
    // her plan: straight down to the beach
    { const zz = z + 330, u1 = seg(T, GU + .3, GU + .65, "back"), p = P3(0, 20, zz), q = P3(0, 20, zz + 330 * u1); if (u1 > 0) arrow(p, q, 62, "#ffffff", clamp(u1) * (1 - .3 * seg(T, tNo + .1, tNo + .3))); const m = P3(0, 20, zz + 165); cross(m[0], m[1], 92, seg(T, tNo - .03, tNo + .14, "back")); }
  } else if (s3) {
    HERO.poseAt(side, T); const z = zSide(T); SEA.set({ cut: 150, foam: [foamAt(0, z, 130)] }); aim(C3(T), T); st.draw();
    const on = seg(T, WA + .25, WA + .6), big = 1 + .25 * pulse(T, tAway - .05, .5); for (const [y, k, n] of [[-95, 1, 0], [-300, .8, 1], [-505, .6, 2]]) for (let i = 0; i < 4; i++) { const ph = fr1((T - WA) * .30 * (1 - .12 * n) + i / 4 + n * .13), zz = lerp(-90, -1500, ph), a = on * k * (n && zz < z ? 1 - seg(T, tNot - .4, tNot - .15) : 1) * clamp(Math.min(ph, 1 - ph) * 7) * (sandY(0, zz + 150) < y - 60 ? 1 : 0); if (Math.abs(zz - z) < 175) continue; arrow(P3(150, y, zz + 105), P3(150, y, zz - 105), 40 * big, i % 4 === 0 ? RED : "#ff7a5c", a); }
    { const x = 150, zz = z - 235, u = seg(T, tNot - .25, tNot + .05, "back"), p = P3(x, -390, zz), q = P3(x, -390 - 290 * u, zz); if (u > 0) { arrow(p, [p[0], p[1] + Math.max(60, q[1] - p[1])], 60, "#ffffff", clamp(u) * (1 - .35 * seg(T, tUnder, tUnder + .2))); cross(p[0], p[1] + 130, 78, seg(T, tUnder - .06, tUnder + .12, "back")); } }
  } else if (s4) {
    HERO.poseAt(float, T); const z = zF(T), u = rollB(T); SEA.set({ foam: [foamAt(0, z - 40 * u, lerp(150, 175, u)), foamAt(110 * u, z + 260 * u, lerp(1, 120, u), u * .6)] }); aim(C4(T), T, 3 * (1 - seg(T, tFight, tFight + .4))); st.draw(); const th = 1 - seg(T, tFight, tFight + .5); churn(T, (t, n) => [(n % 2 ? 190 : -190), zF(t) + 40], .2, .8, th, 0); splash(T - tFloat + .05, [-40, zF(tFloat) - 330], .7, 40, 4);
    const m = P3(...HERO.world(BN.head, [0, 830, 120])); for (let i = 0; i < 3; i++) { const t = T - tYell - i * .13; if (t < 0 || t > .7) continue; const r = 90 + 420 * t; g.save(); g.globalAlpha = clamp(1.3 - t * 2); g.lineCap = "round"; g.lineWidth = 16; g.strokeStyle = "rgba(8,44,92,.6)"; for (const w of [26, 14]) { g.lineWidth = w; g.strokeStyle = w > 20 ? "rgba(8,44,92,.55)" : ACC; for (const a0 of [-Math.PI * .86, -Math.PI * .14]) { g.beginPath(); g.arc(m[0], m[1], r, a0 - .32, a0 + .32); g.stroke(); } } g.restore(); }
  } else if (s5) {
    HERO.poseAt(sideways, T); const p = PATH(T), a = RY5(T) * RAD, d = [Math.sin(a), Math.cos(a)]; SEA.set({ right: 1, foam: [foamAt(p[0] + d[0] * 120, p[1] + d[1] * 120, 130), foamAt(p[0] - d[0] * 360, p[1] - d[1] * 360, 95, .9)] }); 
    SEA.flow(Array.from({ length: 5 }, (_, i) => { const ph = fr1((T - SI) * .28 + i / 5), zz = lerp(-330, -1900, ph); return [laneX(zz) - 60, zz, 100, 58, 0, clamp(Math.min(ph, 1 - ph) * 6)]; }), wt); aim(C5(T), T); st.draw();
    // where to go: dots light up ahead of her
    const wp = [[-30, Z5 - 40], [XO, Z5 - 130], [XO + 420, -400]], L1 = 9, L2 = 9; for (let i = 0; i <= L1 + L2; i++) { const u = i <= L1 ? V.mix(wp[0], wp[1], i / L1) : V.mix(wp[1], wp[2], (i - L1) / L2), t0 = i <= L1 ? SI + .12 + i * .09 : tWhen + (i - L1) * .09, s = seg(T, t0, t0 + .2, "back"), past = (u[0] - p[0]) * d[0] + (u[1] - p[1]) * d[1] < 330 && (i <= L1 || T > tEase); if (s <= 0 || past) continue; const [X, Y] = P3(u[0], 26, u[1]); g.save(); g.fillStyle = "rgba(8,44,92,.6)"; g.beginPath(); g.arc(X, Y, 22 * s, 0, TAU); g.fill(); g.fillStyle = ACC; g.beginPath(); g.arc(X, Y, 15 * s, 0, TAU); g.fill(); g.restore(); if (i === L1 + L2) arrow(P3(...[wp[1], wp[2]].map(q => q)[0].length ? [lerp(wp[1][0], wp[2][0], .9), 26, lerp(wp[1][1], wp[2][1], .9)] : [0, 0, 0]), P3(lerp(wp[1][0], wp[2][0], 1.12), 26, lerp(wp[1][1], wp[2][1], 1.12)), 34, ACC, s); }
    churn(T, (t, n) => { const q = PATH(t), b = RY5(t) * RAD; return [q[0] + Math.sin(b) * 240 + Math.cos(b) * (n % 2 ? 90 : -90), q[1] + Math.cos(b) * 240 - Math.sin(b) * (n % 2 ? 90 : -90)]; }, .36, .55, 1, 0); churn(T, (t, n) => { const q = PATH(t), b = RY5(t) * RAD; return [q[0] - Math.sin(b) * 400, q[1] - Math.cos(b) * 400]; }, .17, .5, 1, 7);
    { const q = P3(laneX(-420) - 20, 10, -330); chip("rip", q[0], q[1], seg(T, SI + .15, SI + .4, "back") * (1 - seg(T, tEase, tEase + .3)), RED, "#fffaf0", 60); }
  } else {
    HERO.poseAt(rescuer, T); VIC.poseAt(caught, T); KEN.poseAt(guard, T); const c = vicC(T), by = bobY(c[0], c[2], T); SEA.set({ foam: [foamAt(c[0], c[2], 170)] });
    SEA.flow(Array.from({ length: 5 }, (_, i) => { const ph = fr1((T - SA) * .26 + i / 5), zz = lerp(-260, -2150, ph); return [laneX(zz) - 25, zz, 135, 74, 0, clamp(Math.min(ph, 1 - ph) * 6)]; }), wt);
    const h = HERO.palm("R"), f = clamp((T - tRel) / (tLand - tRel)); let M; if (f <= 0) M = M4.mul(M4.t(h[0], h[1] - 96 * (1 - seg(T, tRel - .16, tRel, "in")), h[2]), M4.ry(60)); else { const ld = [c[0] + 10, 16 + by, c[2] + 190], b = V.mix(REL, ld, f); b[1] += 4 * 420 * f * (1 - f); M = M4.mul(M4.t(b[0], b[1] + (f >= 1 ? 6 * Math.sin(T * 5) : 0), b[2]), M4.ry(60 * (1 - f)), M4.rx(-78 * EASE.soft(f)), M4.rz(280 * f), M4.s(lerp(1, 1.35, f), lerp(1, 1.35, f), lerp(1, 1.35, f))); } SEA.buoy.visible = true; SEA.buoy.matrix.copy(M); SEA.buoy.matrixWorldNeedsUpdate = true;
    const onCall = T > tCall - .3 && T < tThrow - .1; if (onCall) { SEA.phone.visible = true; const q = HERO.palm("L"); SEA.phone.matrix.copy(M4.mul(M4.t(q[0], q[1] + 22, q[2] + 14), M4.ry(20), M4.rz(-12), M4.s(1.9, 1.9, 1.9))); SEA.phone.matrixWorldNeedsUpdate = true; }
    SEA.station.visible = true; SEA.station.position.set(-470, sandY(-470, 560), 560); SEA.station.scale.setScalar(.82); SEA.station.rotation.y = .06; { const q = KEN.palm("L"); SEA.tube.visible = true; SEA.tube.matrix.copy(M4.mul(M4.t(q[0], q[1] - 90, q[2]), M4.ry(KEN_RY(T)), M4.rx(14))); SEA.tube.matrixWorldNeedsUpdate = true; }
    SEA.grass.visible = false; aim(C6(T), T, 6 * hit(T, tDont, 7)); st.draw(); churn(T, (t, n) => [c[0] + (n % 2 ? 120 : -120), c[2] + 40], .24, .9, 1 - seg(T, tLand, tLand + .3), 0); splash(T - tLand, [c[0] + 10, c[2] + 190], 1.0, 44, 3);
    { const u = seg(T, tDont - .02, tDont + .16, "back") * (1 - seg(T, tGet - .15, tGet)); if (u > .02) { arrow(P3(230, 40, 60), P3(60, 40, -420), 50, "#ffffff", clamp(u) * .95); cross(...P3(150, 40, -165), 74, u); } }
    { const q = P3(...HERO.world(BN.head, [0, 830, 0])); if (onCall && T > tCall - .06) for (let i = 0; i < 2; i++) { const t = fr1(T * 2.2 + i / 2), r = 150 + 70 * t; g.save(); g.lineCap = "round"; for (const [w, k] of [[22, "rgba(8,44,92,.6)"], [12, ACC]]) { g.globalAlpha = 1 - t * .7; g.lineWidth = w; g.strokeStyle = k; g.beginPath(); g.arc(q[0], q[1], r, Math.PI - .1, Math.PI + .75); g.stroke(); } g.restore(); } }
    { const q = P3(-70, 10, -210); chip("rip", q[0], q[1], seg(T, SA + .15, SA + .4, "back") * (1 - seg(T, tGet - .2, tGet)), RED, "#fffaf0", 56); }
  }
  const keys = ["rip", "drags", "straight", "no.", "away", "not", "under", "don", "float", "wave", "yell", "sideways", "along", "eases", "angle", "back"], o = { ...T0, keys };
  say(T, "hook0", [3, 3, 2], { ...o, y: 290, size: 112, from: -1, all: true, to: GU - .02, keys: ["rip", "current", "drags"] });
  say(T, "guess0", [2, 1], { ...o, size: 118, to: tNo - .06 });
  say(T, "guess1", [1], { ...o, y: 330, size: 190, to: WA - .02, accent: RED, edge: "#fffaf0" });
  say(T, "what0", [4, 2], { ...o, part: [0, 6], y: 240, size: 104, to: tNot - .06 });
  say(T, "what0", [2], { ...o, part: [6, 8], y: 290, size: 124, to: FL - .02 });
  say(T, "float0", [3], { ...o, part: [0, 3], y: 1470, size: 112, to: tFloat - .06 });
  say(T, "float0", [1], { ...o, part: [3, 4], y: 1480, size: 150, to: tWave - .06 });
  say(T, "float0", [3], { ...o, part: [4, 7], y: 1470, size: 118, to: SI - .02 });
  say(T, "side0", [4], { ...o, part: [0, 4], y: 260, size: 104, to: wordAt("side0", "go") - .05 });
  say(T, "side0", [2, 3], { ...o, part: [4, 9], y: 260, size: 104, to: tWhen - .06 });
  say(T, "side1", [2, 2], { ...o, part: [0, 4], y: 260, size: 108, to: tAngle - .05 });
  say(T, "side1", [3], { ...o, part: [4, 7], y: 290, size: 116, to: SA - .02 });
  if (s6) safety(T);
  say(T, "end0", [4, 2], { ...o, y: 250, size: 84, to: END - .42, keys: ["straight", "back"] });
  if (T > END - .3) say(T, "hook0", [3, 3, 2], { ...o, y: 290, size: 112, from: END - .3, to: END + 9, all: true, keys: [] });
  seriesTag("What If You...", "2", 330, 150, Math.max(1 - seg(T, 2.3, 2.6), seg(T, END - .4, END - .2)), ACC);
}
st.look({ t: [0, 700, 0], ppu: 1 }); SEA.set({ cut: 150 }); st.render(); SEA.set({});
}
