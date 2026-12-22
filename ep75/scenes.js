// ep75: Troxler fading. Between T_ON and T_GO the ring, the dot and the background are the same pixels in every frame.
const E3 = eye3, END = TL.total, LIME = "#d9ff5b", CX = 540, CY = 700, R0 = 390, BG = "#aaa2bd", RING = "#d891ba", HOT = "#ff5fae";
const tVan = wordAt("hook0", "vanish"), T_ON = 2.4, T_GO = wordAt("back0", "follow"), tThere = wordAt("back1", "there"), tNever = wordAt("back1", "never"), CE = TL.scenes[3].start, tEyes = wordAt("cells0", "eyes"), tBrain = wordAt("cells0", "brain") - .04, tTune = wordAt("cells0", "tune"), tStays = wordAt("cells0", "stays"), tSame = wordAt("cells0", "same"), tMove = wordAt("cells1", "move") + .1, tResp = wordAt("cells1", "respond"), EN = TL.scenes[4].start;

// ---- the test picture: computed once, with a fixed 1-level dither so the soft ring has no bands
const px = (c, f) => { const d = document.createElement("canvas"); d.width = W; d.height = H; const q = d.getContext("2d"), im = q.createImageData(W, H), D = im.data; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = (y * W + x) * 4, v = f(Math.hypot(x - CX, y - CY)), n = c.length === 3 ? h3(x, y, 5) - .5 : 0; if (c.length === 3) { for (let i = 0; i < 3; i++) D[k + i] = Math.round(lerp(BGV[i], c[i], v) + n); D[k + 3] = 255; } else { D[k] = c[0]; D[k + 1] = c[1]; D[k + 2] = c[2]; D[k + 3] = Math.round(255 * v); } } q.putImageData(im, 0, 0); return d; };
const BGV = hex(BG), soft = r => Math.exp(-(((r - R0) / 58) ** 2)), TEST = px(hex(RING), soft), VIVID = px([...hex(HOT), 1], r => Math.exp(-(((r - R0) / 46) ** 2))), CORE = px([255, 226, 240, 1], r => .85 * Math.exp(-(((r - R0) / 16) ** 2)));
const dot = (x, y, r, a = 1) => { g.save(); g.globalAlpha = a; g.fillStyle = "#1d1230"; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); g.restore(); };
const plain = () => { g.fillStyle = BG; g.fillRect(0, 0, W, H); };

// ---- hook: the bright ring is eaten away in patches
const tmp = document.createElement("canvas"); tmp.width = W; tmp.height = H; const tq = tmp.getContext("2d");
const PATCH = Array.from({ length: 34 }, (_, i) => { const a = i / 34 * TAU + (hash(i, 1) - .5) * .12, near = (Math.cos(a - (-.75)) + 1) / 2; return { a, t: lerp(1, .0, near ** .8) * .82 + .18 * hash(i, 2), r: 120 + 40 * hash(i, 3) }; });      // starts at the upper right
function vivid(e, a, T) {
  if (a <= .01) return; tq.globalCompositeOperation = "source-over"; tq.globalAlpha = 1; tq.clearRect(0, 0, W, H); tq.drawImage(VIVID, 0, 0); tq.drawImage(CORE, 0, 0); tq.globalCompositeOperation = "destination-out";
  PATCH.forEach((p, i) => { const u = clamp((e - p.t * .8) / .2); if (u <= 0) return; const x = CX + R0 * Math.cos(p.a), y = CY + R0 * Math.sin(p.a), r = p.r * (.35 + .75 * u), q = tq.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, `rgba(0,0,0,${u})`); q.addColorStop(.55, `rgba(0,0,0,${u * .85})`); q.addColorStop(1, "rgba(0,0,0,0)"); tq.fillStyle = q; tq.fillRect(x - r, y - r, 2 * r, 2 * r); });
  g.save(); g.globalAlpha = a; g.drawImage(tmp, 0, 0); g.restore();
  // flakes that drift off where the ring is being eaten
  for (let i = 0; i < 90; i++) { const p = PATCH[i % 34], u = (e - p.t * .8 - .05 * hash(i, 5)) / .34; if (u <= 0 || u >= 1) continue; const an = p.a + (hash(i, 6) - .5) * .2, d = R0 + (hash(i, 7) - .5) * 60 + (hash(i, 8) < .7 ? 1 : -1) * 170 * EASE.out(u) * (.4 + hash(i, 9)); g.globalAlpha = a * (1 - u) * .95; g.fillStyle = i % 3 ? HOT : "#ffe3f0"; g.beginPath(); g.arc(CX + d * Math.cos(an), CY + d * Math.sin(an) - 40 * u, (5 + 11 * hash(i, 4)) * (1 - .6 * u), 0, TAU); g.fill(); } g.globalAlpha = 1;
}
const eat = T => T < T_ON ? key([[0, .34], [.9, .52, "lin"], [tVan, .72, "lin"], [tVan + .3, 1.3, "soft"]])(T) : key([[END - .42, .2], [END, .34, "lin"]])(T);

// ---- payoff: the dot leaves the centre and runs along the ring
const tHome = tNever - .1, tIn = tHome + .42;
const run = T => { const a = -90 + 400 * seg(T, T_GO + .42, tHome, "soft"), rim = [CX + R0 * Math.cos(a * RAD), CY + R0 * Math.sin(a * RAD)]; const out = seg(T, T_GO, T_GO + .38, "io"), home = seg(T, tHome, tIn, "io"); let p = [lerp(CX, rim[0], out), lerp(CY, rim[1], out)]; return [lerp(p[0], CX, home), lerp(p[1], CY, home)]; };

const small = (s, x, y, size, a, c = "#fffaf0") => { if (a <= .01) return; g.save(); g.globalAlpha = clamp(a); g.font = `800 ${size}px ${FONT}`; g.textAlign = "center"; g.lineJoin = "round"; g.lineWidth = 9; g.strokeStyle = "rgba(35,14,72,.85)"; g.strokeText(s, x, y); g.fillStyle = c; g.fillText(s, x, y); g.restore(); };
function timer(T) {                                                          // far below the ring: seconds left and a bar
  const a = seg(T, T_ON, T_ON + .3) * (1 - seg(T, T_GO - .1, T_GO + .1)); if (a <= .01) return; const u = clamp((T - T_ON) / (T_GO - T_ON)), n = Math.max(1, Math.ceil(T_GO - T - .001)), x = 250, w = 620, y = 1506;
  g.save(); g.globalAlpha = a; g.fillStyle = "rgba(35,14,72,.55)"; g.beginPath(); g.roundRect(x, y - 13, w, 26, 13); g.fill(); g.fillStyle = LIME; g.beginPath(); g.roundRect(x, y - 13, Math.max(26, w * (1 - u)), 26, 13); g.fill(); g.restore();
}

function picture(T) {
  // 2D: hook, test, payoff, loop
  if (T < tIn - .02 || T > END - .42) {
    const loop = T > END - .42;
    if (T >= T_ON && !loop) { g.drawImage(TEST, 0, 0); if (T < T_GO) return dot(CX, CY, 13);
      const p = run(T), tr = Array.from({ length: 12 }, (_, k) => run(Math.max(T_GO, T - k * .022))), sp = Math.hypot(tr[0][0] - tr[11][0], tr[0][1] - tr[11][1]);
      if (sp > 30) { g.fillStyle = col(LIME, .85); g.fill(tube(tr, [20, 11, 1], 3)); } const r = lerp(13, 28, seg(T, T_GO, T_GO + .25, "back")); g.fillStyle = LIME; g.beginPath(); g.arc(...p, r + 10, 0, TAU); g.fill(); return dot(...p, r); }
    if (loop) { const m = seg(T, END - .42, END - .1); E3.eye(T, { zoom: 1, pink: 1 }); g.save(); g.globalAlpha = m; plain(); g.restore(); vivid(eat(T), seg(T, END - .42, END - .14), T); dot(CX, CY, lerp(163, 13, seg(T, END - .42, END - .06, "io"))); return; }
    plain(); const back = seg(T, tVan + .42, T_ON - .06, "soft"); if (back > 0) { g.globalAlpha = back; g.drawImage(TEST, 0, 0); g.globalAlpha = 1; } vivid(eat(T), 1 - seg(T, tVan + .25, tVan + .42), T); return dot(CX, CY, 13 + 7 * hit(T, tVan + .42, 12) * (T < T_ON - .02));
  }
  // 3D: the eye that the ring belongs to
  const dive = CE + .52, in0 = dive + .5, out0 = EN - .34;
  if (T < in0) { const m = seg(T, tIn - .02, tIn + .4), z = Math.exp(lerp(0, Math.log(7.2), seg(T, dive, in0, "in"))); if (m < 1) { g.drawImage(TEST, 0, 0); dot(CX, CY, lerp(28, 163, seg(T, tIn - .02, tIn + .32, "out"))); }
    const k = seg(T, tIn + .35, dive); return E3.eye(T, { zoom: z * lerp(1, 1.06, k), pink: 1 - .75 * seg(T, tIn + .2, dive), yaw: 5 * Math.sin(k * Math.PI), a: m }); }
  if (T < tBrain) { const u = seg(T, in0, in0 + .35, "out"); return E3.cells(T, { lit: seg(T, in0 - .05, in0 + .22), zoom: lerp(.74, 1, u) + .05 * (T - in0), img: [3 * Math.sin(T * 9), 2 * Math.cos(T * 11)], ad: .0, yaw: lerp(-10, -4, u), pitch: 6 }); }
  if (T < tStays - .06) { const q = 1 - seg(T, tTune + .1, tStays - .1), b = Math.exp(-(((T * 4.5) % 1 + 1) % 1) * 2.2); return E3.brain(T, { hot: (.75 + .75 * b) * q, stop: tTune - .25, yaw: lerp(58, 112, seg(T, tBrain - .2, tStays + .1, "soft")), at: [0, 912, 0], zoom: lerp(3.5, 4.0, seg(T, tBrain, tStays)) }); }
  if (T < out0) { const mv = seg(T, tMove, tMove + .13, "out"), x = 130 * mv + 3 * Math.sin(T * 9) * (T < tMove), z = key([[tStays, 1.0], [tMove, 1.06, "soft"], [tMove + .16, 1.0, "out"], [out0, 1.08, "soft"]])(T);
    return E3.cells(T, { img: [x, 2 * Math.cos(T * 11) - 90 * mv], r1: T < tMove ? 1 : 0, r2: seg(T, tMove + .02, tMove + .16), ad: key([[tStays - .06, .28], [tSame + .2, 1.0, "lin"]])(T), zoom: z * lerp(1, .74, seg(T, out0 - .26, out0, "in")), lit: 1 - seg(T, out0 - .2, out0), at: [80 * mv, -40 * mv], yaw: lerp(-5, 9, seg(T, tStays, out0)), pitch: 6 }); }
  const u = seg(T, out0, out0 + .5, "out"), bl = 1 - pulse(T, EN + .62, .24) * 1.0;
  E3.eye(T, { zoom: Math.exp(lerp(Math.log(7), 0, u)), open: clamp(bl), pink: lerp(.3, 1, seg(T, EN + .5, END - .5)), look: [.05 * seg(T, EN + .28, EN + .34) * (1 - seg(T, EN + .62, EN + .7)), 0] });
}
function renderFrame(T) {
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; picture(T);
  const keys = ["vanish", "dot", "still", "fade", "follow", "it's", "never", "nerve", "tune", "move", "respond"], O = { x: 540, y: 1392, size: 82, accent: LIME, keys };
  say(T, "hook0", [3, 3], { ...O, y: 1392, size: 108, from: -1, to: wordAt('test0', 'phone') - .03, all: true });
  const b1 = wordAt("test1", "hold"), b2 = wordAt("test2", "for"), b2b = wordAt("test2", "within"), b3 = wordAt("test3", "don't");
  say(T, "test0", [2], { ...O, y: 1420, part: [0, 2], from: wordAt("test0", "phone") - .02, to: wordAt("test0", "eyes") - .05 });
  say(T, "test0", [4], { ...O, y: 1420, part: [2, 6], to: b1 - .1 });
  say(T, "test1", [3], { ...O, y: 1420, to: b2 - .2 });
  timer(T);
  say(T, "back0", [4], { ...O, y: 1420, size: 84, to: tThere - .06 });
  say(T, "back1", [3], { ...O, y: 1420, size: 108, part: [0, 3], to: wordAt("back1", "ring") - .3 }); say(T, "back1", [4], { ...O, y: 1420, size: 76, part: [3, 7], to: CE + .06 });
  say(T, "cells0", [2, 3], { ...O, part: [0, 5], y: 1390, size: 92, to: tBrain - .22 }); say(T, "cells0", [2, 2], { ...O, part: [5, 9], y: 1390, size: 92, to: tStays - .3 }); say(T, "cells0", [2, 2], { ...O, part: [9, 13], y: 1390, size: 92, to: wordAt("cells1", "move") - .06 });
  say(T, "cells1", [3], { ...O, part: [0, 3], y: 1420, size: 100, to: wordAt("cells1", "and") - .04 }); say(T, "cells1", [2, 2], { ...O, part: [3, 7], y: 1390, size: 92, to: EN - .1 });
  say(T, "end0", [3], { ...O, y: 1420, size: 116, keys: ["fade"], to: END + 1 });
  if (T > tMove && T < EN) { const p = E3.at([130 + 372 * .5, -90 + 372 * .866, 40]); label(T, "fresh cells", p[0], p[1], 820, 200, tMove + .3, EN - .5, { size: 52, c: LIME }); }
  const tg = Math.max(1 - seg(T, tVan + .1, tVan + .35), seg(T, END - .3, END - .02)); seriesTag("Try This On Yourself", "2", 240, 150, tg);
}
