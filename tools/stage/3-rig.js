// tools/stage 3/4: a front-view jointed person, about 1000 units tall, feet at (0, 0), y up is negative.
//   figure(P, look)            draws it; returns the solved joints (J) in the figure's own units
//   P: { x, y, s, sq (squash 1 = none), lean, bob, shrug, yaw, pitch, tilt, hairLag,
//        L: {a, e, w}, R: {a, e, w}   a = upper arm away from the body in degrees (0 hanging, 90 level), e = elbow bend, w = wrist bend
//        stepL, stepR (0..1 foot lift), curl (0..1 limp fingers),
//        face: { brow, tilt, lid, gx, gy, open, smile, grit, blush, sweat } }
//   look: a LOOKS entry (colours + hair); look.x = 0..1 turns the person into a dark see-through body for anatomy shots
const LOOKS = {
  mai:  { skin: "#eba67f", hair: "#3a2036", hairHi: "#8a4a62", top: "#12a99c", legs: "#efe0cc", shoe: "#ff6f59", hairdo: "bun" },
  otis: { skin: "#8d5a41", hair: "#1f1526", hairHi: "#5a3d55", top: "#ffb23e", legs: "#4f5fb0", shoe: "#f4ecdf", hairdo: "afro" },
  lena: { skin: "#f6c6a6", hair: "#d9763f", hairHi: "#ffb374", top: "#e8579a", legs: "#6a4fb5", shoe: "#ffe28a", hairdo: "long" },
  ken:  { skin: "#e9b48c", hair: "#2b2140", hairHi: "#5d4c86", top: "#5b8bff", legs: "#d8cfe8", shoe: "#ff8a5c", hairdo: "short" },
};
const ARM = { up: 162, fore: 142, hand: 74 }, SH = [84, -724];
const REST = { x: 0, y: 0, s: 1, sq: 1, lean: 0, bob: 0, shrug: 0, yaw: 0, pitch: 0, tilt: 0, hairLag: 0, stepL: 0, stepR: 0, curl: .35, L: { a: 7, e: 4, w: 0 }, R: { a: 7, e: 4, w: 0 }, face: {} };
const FACE = { brow: 0, tilt: 0, lid: 1, gx: 0, gy: 0, open: 0, smile: .3, grit: 0, blush: .25, sweat: 0 };
function solveArm(P, sd) {                         // sd -1 = left of frame, 1 = right
  const A = sd < 0 ? P.L : P.R, sy = SH[1] - P.shrug * 26 - Math.max(0, A.a - 45) * .22, s = [sd * (SH[0] - P.shrug * 5), sy];
  const step = (p, ang, l) => [p[0] + sd * Math.sin(ang * RAD) * l, p[1] + Math.cos(ang * RAD) * l];
  const el = step(s, A.a, ARM.up), wr = step(el, A.a - A.e, ARM.fore), ha = A.a - A.e - A.w; return { s, el, wr, ha, tip: step(wr, ha, ARM.hand) };
}
// blink pattern: natural, uneven, deterministic
const blink = (t, k = 0) => { const T = 2.7, i = Math.floor((t + k) / T), c = .5 + hash(i, k + 9) * 1.7, u = (t + k) - i * T - c; return u < 0 || u > .2 ? 1 : Math.abs(u - .1) / .1; };

function handShape(x, y, ang, sd, c, curl, C) {   // side-on hand, thumb towards the camera
  g.save(); g.translate(x, y); g.scale(sd, 1); g.rotate(-ang * RAD);
  const f = (x0, l, b, w, d) => volume(tube([[x0, 30], [x0 - b * .35, 30 + l * .5], [x0 - b * 1.3, 30 + l]], [w, w * .95, w * .7], 4), mixc(c, "#7a3a4a", d), { th: 9, ra: .5, sa: .4 });
  f(5, 40 - curl * 6, 14 * curl, 7, .3); f(4, 46 - curl * 5, 20 * curl, 7.5, .14);
  volume(tube([[0, -6], [1, 14], [0, 34]], [14, 17, 13], 4), c, { th: 12, ra: .6, sa: .4 });
  f(-1, 42 - curl * 6, 26 * curl, 7.5, 0);
  volume(tube([[-7, 8], [-16, 24], [-15 - curl * 3, 42]], [8, 7.5, 5.5], 4), mixc(c, "#fff0e0", .1), { th: 8, sa: .35, ra: .3 });
  g.restore();
}
function figure(P0, K) {
  const P = { ...REST, ...P0 }, F = { ...FACE, ...(P0.face || {}) }, X = K.x || 0, dk = (c, d = "#1c1a4d") => X ? mixc(c, d, X * .93) : hex(c);
  const skin = dk(K.skin, "#29306e"), hair = dk(K.hair), hi = dk(K.hairHi, "#3a4490"), top = dk(K.top, "#20245f"), legs = dk(K.legs), shoe = dk(K.shoe);
  const J = { L: solveArm(P, -1), R: solveArm(P, 1) };
  g.save(); g.translate(P.x, P.y); g.scale(P.s / Math.sqrt(P.sq), P.s * P.sq);
  // ---- legs (planted; the body sways above them)
  const hipX = P.lean * 3;
  for (const sd of [-1, 1]) {
    const up = sd < 0 ? P.stepL : P.stepR, fx = sd * (47 - up * 8), fy = -up * 62;
    volume(shape(p => { p.moveTo(fx - 33, fy - 2); p.bezierCurveTo(fx - 40, fy - 46, fx + 40, fy - 46, fx + 33, fy - 2); p.quadraticCurveTo(fx, fy + 9, fx - 33, fy - 2); }), shoe, { th: 16 });
    g.fillStyle = col(dk("#fff6ea")); g.beginPath(); g.roundRect(fx - 35, fy - 8, 70, 11, 5); g.fill();
    volume(tube([[sd * 36 + hipX, -452 + P.bob], [sd * 43, -240 + fy * .7 + P.bob * .5], [fx, -44 + fy]], [46, 39, 41]), legs, { th: 30, ra: .8 });
  }
  volume(shape(p => { p.moveTo(-80 + hipX, -500 + P.bob); p.lineTo(80 + hipX, -500 + P.bob); p.quadraticCurveTo(90, -400, 60, -392 + P.bob); p.quadraticCurveTo(0, -372, -60, -392 + P.bob); p.quadraticCurveTo(-90, -400, -80 + hipX, -500 + P.bob); }), legs, { th: 10, ra: 0, sa: .25 });
  // ---- everything above the hips leans and bobs together
  g.translate(0, -450 + P.bob); g.rotate(P.lean * RAD); g.translate(0, 450);
  const hx = P.yaw * 8, hy = P.pitch * 6 - P.shrug * 4;
  const head = fn => { g.save(); g.translate(0, -790); g.rotate((P.tilt) * RAD); g.translate(hx, 790 + hy); fn(); g.restore(); };
  // back hair, bun
  head(() => {
    const lag = P.hairLag;
    if (K.hairdo === "bun") { volume(shape(p => p.ellipse(4 - lag * 2.2, -1022 + Math.abs(lag) * .8, 46, 42, lag * .03, 0, TAU)), hair, { th: 26, lit: hi, la: .7 }); volume(shape(p => p.ellipse(0, -900, 97, 98, 0, 0, TAU)), hair, { th: 24, lit: hi }); }
    if (K.hairdo === "afro") volume(shape(p => { const N = 15, q = i => [Math.cos(i / N * TAU) * 122, -930 + Math.sin(i / N * TAU) * 114]; p.moveTo(...q(0)); for (let i = 0; i < N; i++) { const c = [Math.cos((i + .5) / N * TAU) * 168, -930 + Math.sin((i + .5) / N * TAU) * 158]; p.quadraticCurveTo(...c, ...q(i + 1)); } p.closePath(); }), hair, { th: 34, lit: hi, ra: .4, sa: .3 });
    if (K.hairdo === "long") volume(shape(p => { p.moveTo(-100, -900); p.bezierCurveTo(-110, -1030, 110, -1030, 100, -900); p.bezierCurveTo(112, -820, 118 - lag * 3, -760, 104 - lag * 5, -690); p.quadraticCurveTo(0, -670, -104 - lag * 5, -690); p.bezierCurveTo(-118 - lag * 3, -760, -112, -820, -100, -900); }), hair, { th: 26, lit: hi });
    if (K.hairdo === "short") volume(shape(p => p.ellipse(0, -912, 92, 86, 0, 0, TAU)), hair, { th: 22, lit: hi });
  });
  // neck, torso
  const sh = P.shrug * 24, nk = mixc(skin, dk("#8c3f4e", "#29306e"), .28);
  volume(tube([[0, -815], [0, -748]], [33, 37], 4), nk, { th: 20, ra: .5 });
  const br = P.breath || 0;
  volume(shape(p => {
    p.moveTo(-38, -778 - sh * .3); p.bezierCurveTo(-66, -770 - sh * .6, -92, -764 - sh, -112, -738 - sh); p.bezierCurveTo(-108, -680, -92 - br * 3, -650, -88 - br * 2, -600); p.bezierCurveTo(-82, -540, -92, -490, -91, -446);
    p.quadraticCurveTo(0, -430, 91, -446); p.bezierCurveTo(92, -490, 82, -540, 88 + br * 2, -600); p.bezierCurveTo(92 + br * 3, -650, 108, -680, 112, -738 - sh); p.bezierCurveTo(92, -764 - sh, 66, -770 - sh * .6, 38, -778 - sh * .3); p.quadraticCurveTo(0, -752, -38, -778 - sh * .3); }), top, { th: 38 });
  // knit ribs give a close-up something to look at; folds, hem and collar
  if (X < .9) for (let i = -6; i <= 6; i++) stroke(curve([[i * 12, -752 - sh * .4], [i * 14.2, -640], [i * 12.6, -540], [i * 14, -462]], 5), mixc(top, i % 2 ? '#0a2f4a' : '#fff0d8', .5), 3, .13 * (1 - X));
  const fold = mixc(top, dk("#0a2f4a", "#14163f"), .55);
  if (X < .9) { g.globalAlpha = 1 - X; [[[-70, -630], [-46, -604], [-30, -610]], [[70, -630], [46, -604], [30, -610]], [[-80, -500], [-50, -488], [-24, -494]], [[78, -512], [50, -496], [32, -500]]].forEach(q => stroke(curve(q, 5), fold, 5, .4)); g.globalAlpha = 1; }
  volume(shape(p => { p.roundRect(-92, -468, 184, 28, 12); }), mixc(top, dk("#0a2f4a", "#14163f"), .22), { th: 12, ra: .7 });
  for (let i = -8; i <= 8; i++) stroke([[i * 10.5, -463], [i * 10.5, -446]], fold, 3, .35 * (1 - X));
  volume(tube([[-41, -782 - sh * .3], [0, -756], [41, -782 - sh * .3]], [11, 12, 11], 6), mixc(top, dk("#0a2f4a", "#14163f"), .12), { th: 10, ra: .7 });
  pool(0, -782, 46, 16, "#2a0f33", .35 * (1 - X));    // chin shadow on the neck
  // ---- head
  head(() => {
    const y = P.yaw, fx = y * 15, fy = P.pitch * 9;
    for (const sd of [-1, 1]) volume(shape(p => p.ellipse(sd * 80 - y * 7, -872, 15, 21, sd * .15, 0, TAU)), mixc(skin, dk("#b0584f", "#29306e"), .2), { th: 10 });
    const face = shape(p => { p.moveTo(-81, -900); p.bezierCurveTo(-84, -1000, 84, -1000, 81, -900); p.bezierCurveTo(82, -846, 64 + y * 3, -806, 26 + y * 7, -793 + F.open * 7); p.quadraticCurveTo(y * 9, -787 + F.open * 9, -26 + y * 7, -793 + F.open * 7); p.bezierCurveTo(-64 + y * 3, -806, -82, -846, -81, -900); });
    volume(face, skin, { th: 30, sa: .45 });
    const FA = 1 - X; if (FA > .02) {
      g.save(); g.globalAlpha = FA; g.save(); g.clip(face);
      pool(-50 + fx, -846 + fy, 32, 22, "#ff4b52", .5 * F.blush + .08); pool(50 + fx, -846 + fy, 32, 22, "#ff4b52", .5 * F.blush + .08);
      if (K.hairdo !== "afro") pool(0, -950, 100, 34, "#5a2030", .5); g.restore();
      const ink = "#2b1630";
      for (const sd of [-1, 1]) {
        const ex = sd * 35 + fx * (1 + sd * Math.sign(y) * -.08), ey = -878 + fy, op = clamp(F.lid, .04, 1.3), rw = 19, rh = 22 * op;
        g.save(); const eye = shape(p => p.ellipse(ex, ey + (1 - Math.min(1, op)) * 6, rw, rh, 0, 0, TAU)); g.fillStyle = "#fffaf2"; g.fill(eye); g.clip(eye);
        const ix = ex + F.gx * 8, iy = ey + F.gy * 9; g.fillStyle = "#6b3a2a"; g.beginPath(); g.arc(ix, iy, 12.5, 0, TAU); g.fill(); g.fillStyle = "#1d0f22"; g.beginPath(); g.arc(ix, iy, 7.5 - Math.max(0, F.lid - 1) * 8, 0, TAU); g.fill();
        g.fillStyle = "#ffffff"; g.beginPath(); g.arc(ix - 4, iy - 5, 4, 0, TAU); g.fill(); pool(ex, ey - rh, rw * 1.2, 11, "#3a1a3a", .5); g.restore();
        const ly = ey + (1 - Math.min(1, op)) * 6 - rh; stroke(curve([[ex - 20, ly + rh * .62], [ex, ly - 1], [ex + 20, ly + rh * .62], [ex + (sd > 0 ? 26 : 20), ly + rh * (sd > 0 ? .4 : .62)]].map(([a, b]) => [sd < 0 ? 2 * ex - a : a, b]), 5), ink, 6);
        const by = -921 + fy - F.brow * 9, bt = F.tilt * 11;      // tilt > 0: inner ends down (effort); < 0: worried
        stroke(curve([[ex - sd * 21, by + bt + 3], [ex, by - 5 + bt * .2], [ex + sd * 23, by - bt * .5 + 3]], 5), mixc(K.hair, "#7a4560", .2), 9);
      }
      stroke(curve([[fx * 1.25 - 1, -858 + fy], [fx * 1.25 + 7, -846 + fy], [fx * 1.25 - 3, -842 + fy]], 5), "#a4493f", 5, .75);
      const mx = fx * 1.05, my = -821 + fy, mw = 20 + 10 * F.smile - F.open * 6 + F.grit * 4;
      if (F.grit > .4) { const q = shape(p => p.roundRect(mx - mw, my - 8, 2 * mw, 17, 7)); g.fillStyle = "#fff6ea"; g.fill(q); g.strokeStyle = ink; g.lineWidth = 5; g.stroke(q); stroke([[mx - mw + 3, my], [mx + mw - 3, my]], "#7a4350", 2.5); [-.5, 0, .5].forEach(k => stroke([[mx + k * mw, my - 7], [mx + k * mw, my + 8]], "#7a4350", 2.5)); }
      else if (F.open > .08) { const oh = 26 * F.open, q = shape(p => { p.moveTo(mx - mw, my - F.smile * 7); p.quadraticCurveTo(mx, my - 6 - oh * .35 * (1 - F.smile), mx + mw, my - F.smile * 7); p.bezierCurveTo(mx + mw * .9, my + oh * 1.15, mx - mw * .9, my + oh * 1.15, mx - mw, my - F.smile * 7); }); g.fillStyle = "#5a1430"; g.fill(q); g.save(); g.clip(q); g.fillStyle = "#ff7f7a"; g.beginPath(); g.ellipse(mx, my + oh, mw * .7, oh * .55, 0, 0, TAU); g.fill(); g.fillStyle = "#fff6ea"; g.fillRect(mx - mw, my - 14, 2 * mw, 11 + F.smile * 4); g.restore(); g.strokeStyle = ink; g.lineWidth = 4; g.stroke(q); }
      else stroke(curve([[mx - mw, my - F.smile * 7], [mx, my + F.smile * 8], [mx + mw, my - F.smile * 7]], 6), ink, 6);
      if (F.sweat > .02) { const u = F.sweat % 1, sx = -70, sy2 = -925 + u * 60; g.globalAlpha = FA * Math.sin(u * Math.PI); volume(shape(p => { p.moveTo(sx, sy2 - 16); p.quadraticCurveTo(sx + 13, sy2 + 4, sx, sy2 + 9); p.quadraticCurveTo(sx - 13, sy2 + 4, sx, sy2 - 16); }), "#9fe4ff", { th: 8 }); }
      g.restore();
    }
    // front hair, moves a little less than the features: a cheap, convincing head turn
    const f = y * 7, fr = K.hairdo === "short"
      ? shape(p => { p.moveTo(-93, -872); p.bezierCurveTo(-104, -1010, 104, -1016, 93, -872); p.quadraticCurveTo(86, -915, 72 + f, -930); p.quadraticCurveTo(30 + f, -965, -14 + f, -936); p.quadraticCurveTo(-50 + f, -930, -76, -922); p.quadraticCurveTo(-86, -905, -93, -872); })
      : K.hairdo === "afro" ? shape(p => { p.moveTo(-88, -905); p.bezierCurveTo(-90, -1000, 90, -1000, 88, -905); p.bezierCurveTo(60, -965, -60, -965, -88, -905); })
      : shape(p => { p.moveTo(-96, -850); p.bezierCurveTo(-112, -1012, 112, -1012, 96, -850); p.bezierCurveTo(92, -890, 74 + f, -925, 18 + f, -958); p.bezierCurveTo(-8 + f, -920, -62 + f * .5, -912, -84, -890); p.quadraticCurveTo(-92, -872, -96, -850); });
    volume(fr, hair, { th: 24, lit: hi, la: .55, sa: .3 });
    if (K.hairdo === "bun" || K.hairdo === "long") { g.save(); g.clip(fr); [[[-80, -900], [-60, -950], [14 + f, -962]], [[-84, -930], [-50, -974], [18 + f, -968]], [[84, -900], [70, -945], [22 + f, -966]]].forEach(q => stroke(curve(q, 6), hi, 4, .55 * (1 - X * .6))); g.restore(); }
  });
  // ---- arms in front of the body, each with a soft shadow on the sweater
  for (const [sd, A] of [[-1, J.L], [1, J.R]]) {
    if (X < .9) { g.save(); g.globalAlpha = .28 * (1 - X); g.fillStyle = "#0a1f3f"; g.translate(-sd * 9, 10); g.beginPath(); const T = shape(p => { p.moveTo(-86, -735); p.lineTo(86, -735); p.lineTo(88, -446); p.lineTo(-88, -446); p.closePath(); }); g.translate(sd * 9, -10); g.clip(T); g.translate(-sd * 9, 10); g.fill(tube([A.s, A.el, A.wr], [33, 30, 26])); g.restore(); }
    handShape(A.wr[0] + sd * Math.sin(A.ha * RAD) * 6, A.wr[1] + Math.cos(A.ha * RAD) * 6, A.ha, sd, skin, P.curl);
    const sl = tube([A.s, [lerp(A.s[0], A.el[0], .5), lerp(A.s[1], A.el[1], .5)], A.el, [lerp(A.el[0], A.wr[0], .5), lerp(A.el[1], A.wr[1], .5)], A.wr], [36, 34, 30, 28, 24], 7, 1, .3);
    volume(sl, top, { th: 26 });
    // hide the ring of the shoulder joint: sleeve and body are one piece of cloth
    g.save(); g.clip(sl); pool(A.s[0] - sd * 30, A.s[1] + 12, 46, 52, top, 1); pool(A.s[0] - sd * 30, A.s[1] + 12, 40, 46, top, .9); g.restore();
    // elbow creases follow the bend
    if (X < .9) { const n = [A.wr[1] - A.s[1], -(A.wr[0] - A.s[0])], d = Math.hypot(...n); g.save(); g.clip(sl); for (const k of [-9, 6]) stroke([[A.el[0] - n[0] / d * 5, A.el[1] - n[1] / d * 5 + k], [A.el[0] + n[0] / d * 26 * sd, A.el[1] + n[1] / d * 26 * sd + k * 1.8]], fold, 4.5, .4 * (1 - X)); g.restore(); }
    const cu = [lerp(A.el[0], A.wr[0], .87), lerp(A.el[1], A.wr[1], .87)]; volume(tube([cu, [lerp(cu[0], A.wr[0], 1.05), lerp(cu[1], A.wr[1], 1.05)]], [25, 25], 3, .3, .3), mixc(top, dk("#0a2f4a", "#14163f"), .22), { th: 12, ra: .7 });
  }
  if (P.inside) P.inside(J, hx, hy);              // anatomy overlay, drawn in the figure's units
  g.restore(); return J;
}
// joint in world units (ignores lean: keep lean small when following a joint)
const jointWorld = (P, p) => { P = { ...REST, ...P }; return [P.x + p[0] * P.s, P.y + (p[1] + P.bob) * P.s]; };
const armOf = (P, sd) => solveArm({ ...REST, ...P }, sd);
// contact shadow for a standing figure + a long soft shadow thrown towards the camera by a light behind
const footShadow = (P, long = 1) => { const s = P.s || 1; pool(P.x || 0, (P.y || 0) + 4, 120 * s, 24 * s, "#1a0a33", .75); if (long) pool(P.x || 0, (P.y || 0) + 170 * s * long, 105 * s, 200 * s * long, "#1a0a33", .5); };
