// tools/stage3d 4/4: an anatomy kit that fits the 2D rig (tools/stage/3-rig.js) joint for joint. Schematic, not a medical atlas.
// body3(st, parts) adds the chosen parts and returns handles; pose3(P) copies the arms of a 2D pose onto the 3D body.
const armPt = (t, n = 0, z = 0) => [RIG3.S[0] + RIG3.dir[0] * t - RIG3.dir[1] * n, RIG3.S[1] + RIG3.dir[1] * t + RIG3.dir[0] * n, z];      // t along the arm from the shoulder, n outward (up at 45 degrees), z to the viewer
const armT = p => (Math.abs(p[0]) - RIG3.S[0]) * RIG3.dir[0] + (p[1] - RIG3.S[1]) * RIG3.dir[1];
const armW = p => { const t = armT(p); return [clamp((t + 12) / 44), clamp((t - RIG3.up + 16) / 32), clamp((t - RIG3.up - RIG3.fore + 10) / 20)]; };
function pose3(P0) {
  const P = { ...REST, ...P0 }, q = A => [(A.a - RIG3.a0) * RAD, -A.e * RAD, -A.w * RAD]; U3.uPR.value.set(...q(P.R)); U3.uPL.value.set(...q(P.L)); U3.uShrug.value = P.shrug;
  U3.uHead.value.set(-P.tilt * RAD, P.yaw * 8, -(P.pitch * 6 - P.shrug * 4));
}
// ---- skin: one melted surface
function skinSdf(x0, y, z, bare) {                               // bare = 1: no head and no fingers (6-people.js brings its own)
  const x = Math.abs(x0), S = RIG3.S, E = RIG3.E, Wr = RIG3.W; let d = 1e3, b = 1e3;
  if (y > 740 && !bare) {
    d = smin(sEll(x, y, z, [0, 896, -4], [80, 88, 88]), sEll(x, y, z, [0, 842, 24], [54, 48, 56]), 34);                          // skull, jaw
    d = smin(d, sEll(x, y, z, [36, 852, 54], [22, 20, 20]), 22); d = smin(d, sEll(x, y, z, [0, 861, 84], [9, 15, 13]), 14); d = smin(d, sEll(x, y, z, [0, 826, 72], [19, 8, 9]), 8); d = smax(d, -sEll(x, y, z, [33, 882, 92], [19, 13, 16]), 16);   // cheeks, nose, mouth, eye sockets
    d = smin(d, sEll(x, y, z, [82, 868, -8], [8, 21, 14]), 8);
    const hair = smax(sEll(x, y, z, [0, 905, -12], [92, 92, 96]), -sEll(x, y, z, [0, 852, 92], [76, 92, 78]), 10); d = smin(d, hair, 4); d = smin(d, sEll(x, y, z, [0, 1020, -24], [45, 41, 43]), 9);
  }
  b = sCap(x, y, z, [0, 730, -10], [0, 830, -4], 41, 33);
  const ks = [[330, 84, 60], [440, 88, 60], [520, 80, 52], [600, 80, 54], [680, 90, 60], [730, 86, 50], [775, 50, 38]], yy = clamp(y, 331, 774); let i = 0; while (yy > ks[i + 1][0]) i++; const u = EASE.soft((yy - ks[i][0]) / (ks[i + 1][0] - ks[i][0])), rx = lerp(ks[i][1], ks[i + 1][1], u), rz = lerp(ks[i][2], ks[i + 1][2], u);
  const e = ((x / rx) ** 2.5 + Math.abs(z / rz) ** 2.5) ** .4, side = (e - 1) * Math.min(rx, rz) * .9; b = smin(b, smax(side, Math.max(y - 770, 330 - y), 24), 40);
  b = smin(b, sCap(x, y, z, [20, 736, -6], [72, 726, -4], 40, 37), 30);
  if (y < 480) b = smin(b, Math.min(sCap(x, y, z, [42, 420, 0], [45, 236, 0], 50, 42), sCap(x, y, z, [45, 236, 0], [47, 30, -4], 42, 32)), 26);
  let a = Math.min(sCap(x, y, z, [S[0], S[1], 0], [E[0], E[1], 0], 44, 33), sCap(x, y, z, [E[0], E[1], 0], [Wr[0], Wr[1], 4], 33, 23));
  if (armT([x, y]) > 270 && !bare) { const t = RIG3.up + RIG3.fore; a = smin(a, sCap(x, y, z, armPt(t + 4, 0, 2), armPt(t + 34, 0, 5), 17, 18), 16); for (const [k, l] of [[-13, 66], [-4, 74], [5, 72], [14, 60]]) a = smin(a, sCap(x, y, z, armPt(t + 34, 2, k + 4), armPt(t + l, -2, k * 1.15 + 5), 7.5, 6), 6); a = smin(a, sCap(x, y, z, armPt(t + 8, -4, 16), armPt(t + 42, -10, 30), 9, 7), 8); }
  return Math.min(smin(d, b, 18), smin(a, b, 26));
}
const skinW = p => { const w = armW(p), x = Math.abs(p[0]), a = sCap(x, p[1], p[2], [...RIG3.S, 0], [...RIG3.W, 0], 44, 26), in1 = clamp((x - 62) / 40) * clamp((34 - a) / 30) * clamp((armT(p) + 20) / 60); const lim = clamp((30 - a) / 20); return [EASE.soft(Math.min(w[0], in1)), w[1] * lim, w[2] * lim]; };
// ---- fan of muscle fibres from one line to another. mid(k, t) -> offset from the straight line; w(t, k) -> pose weight
function fibres(M, n, from, to, r, o) {
  for (let i = 0; i < n; i++) { const k = n > 1 ? i / (n - 1) : .5, a = from(k), b = to(k), pts = Array.from({ length: 7 }, (_, j) => { const t = j / 6, q = V.mix(a, b, t); return o.at ? o.at(k, t, q) : V.add(q, V.mul(o.out(k), Math.sin(Math.PI * t) ** .8)); }), j = hash(i, 3), al = o.along || (u => 1);
    M.tube(pts, u => r * (o.taper ? o.taper(u) : .16 + .84 * Math.sin(Math.PI * clamp(u * .94 + .03)) ** .55) * (.92 + .16 * j), { seg: o.seg || 26, rad: 8, flat: 1, cap: .8, c: (u, v) => { const td = clamp((Math.abs(u - .5) - .36) / .12); return mixc(mixc(o.c[0], o.c[1], .25 + .5 * j + .35 * wob(u * 9 + i * 3, i) * .5), o.c[2] || "#f2d3c4", td * .85); }, w: (p, u) => o.w(u, k, p), x: (u, v) => [.55 + .45 * Math.sin(Math.PI * clamp(u, .05, .95)), (o.swell || 0) * al(u) * Math.sin(Math.PI * u), 0, 0] }); }
}
const psiPt = (t, r, psi) => { const s = Math.sin(psi), c = Math.cos(psi); return armPt(t, r * c, r * s); };
function deltoid(M, n = 21) {
  const O = key([[0, [50, 757, 26]], [.28, [88, 760, 24]], [.5, [108, 757, -2]], [.72, [92, 757, -30]], [1, [48, 740, -46]]].map(q => [...q, "lin"])), ps = k => lerp(82, -84, k) * RAD;
  fibres(M, n, k => O(k), k => psiPt(106 + 24 * Math.cos(ps(k)) ** 2, 9, ps(k) * .8), 6.4, { taper: u => .30 + .70 * EASE.soft(clamp(u / .30)) * EASE.soft(clamp((1.02 - u) / .42)), c: ["#a82f45", "#e8604f", "#f6dccb"], swell: 5, w: t => [EASE.soft(clamp((t - .08) / .5)), 0, 0], at: (k, t, q) => { const c = psiPt(lerp(-14, 106 + 24 * Math.cos(ps(k)) ** 2, t ** .9), 11 + 25 * Math.sin(Math.PI * Math.min(1, .16 + t * .84)) ** .8, ps(k)); return V.mix(q, c, Math.sin(Math.PI * Math.min(.5, t * .9)) * (t > .92 ? 1 - (t - .92) / .08 * .3 : 1)); } });
}
// the ridge of bone the deltoid hangs from (collar bone, shoulder tip, blade): closes the top of the muscle
function ridge(M) { M.tube([[22, 757, 40], [50, 763, 30], [84, 768, 26], [109, 765, 2], [96, 765, -32], [48, 748, -50]], [6, 7.5, 9.5, 10.5, 9, 6], { c: "#b9c2f4", seg: 60, rad: 14 }); }
const MUSCLE = ["#6d2747", "#a03f55", "#c9a3ae"];
function contextMuscles(M) {
  // chest
  fibres(M, 13, k => k < .35 ? [lerp(56, 14, k / .35), lerp(750, 742, k / .35), lerp(34, 44, k / .35)] : [lerp(10, 16, (k - .35) / .65), lerp(728, 612, (k - .35) / .65), 52], k => armPt(56 + 14 * (1 - k), -4, 15), 7, { c: MUSCLE, out: k => [0, -4, 15 * (1 - k * .4)], w: t => [EASE.soft(clamp((t - .62) / .38)) * .9, 0, 0] });
  // upper arm, front and back
  fibres(M, 7, k => armPt(26, lerp(-8, 8, k), 17), k => armPt(RIG3.up + 8, lerp(-3, 3, k), 14), 5.6, { c: MUSCLE, out: k => armOut(lerp(-14, 14, k), 14 - 22 * (k - .5) ** 2), w: (t, k, p) => armW(p) });
  fibres(M, 7, k => armPt(24, lerp(-10, 8, k), -14), k => armPt(RIG3.up - 6, lerp(-3, 3, k), -12), 5.6, { c: MUSCLE, out: k => armOut(lerp(-15, 13, k), -13), w: (t, k, p) => armW(p) });
  // forearm
  fibres(M, 9, k => { const a = k * TAU; return armPt(RIG3.up - 10, Math.cos(a) * 13, Math.sin(a) * 12); }, k => { const a = k * TAU; return armPt(RIG3.up + 118, Math.cos(a) * 9, Math.sin(a) * 8); }, 5, { c: MUSCLE, at: (k, t, q) => { const a = k * TAU, b = 9 * Math.sin(Math.PI * Math.min(1, t * 1.05)) ** .9 * (1 - .5 * t); return V.add(q, armOut(Math.cos(a) * b, Math.sin(a) * b)); }, w: (t, k, p) => armW(p) });
  // trapezius
  fibres(M, 6, k => [lerp(5, 22, k), 828, -26], k => [lerp(40, 98, k), lerp(752, 757, k), lerp(-40, -26, k)], 6, { c: MUSCLE, out: k => [-4, -12, -4], w: () => [0, 0, 0] });
}
const armOut = (n, z) => [-RIG3.dir[1] * n, RIG3.dir[0] * n, z];
function skeleton(M) {
  const c = "#8f9be8", w = armW, f0 = M.count, i0 = M.i.length;
  M.tube([[8, 745, 40], [34, 752, 44], [62, 757, 26], [96, 757, 6]], [9, 6.5, 6, 9], { c, rad: 14, seg: 30 });
  M.tube([armPt(-2, 2), armPt(12, 1), armPt(40), armPt(100), armPt(150), armPt(158)], [17, 16, 10, 8.5, 12, 15], { c, seg: 51, rad: 12, w });
  M.tube([armPt(168, 5, 5), armPt(230, 7, 7), armPt(298, 6, 6)], [9, 6, 9], { c, rad: 14, seg: 30, w }); M.tube([armPt(160, -6, -4), armPt(230, -7, -4), armPt(298, -6, -2)], [10, 6, 6], { c, rad: 14, seg: 30, w });
  for (const [k, l] of [[-13, 64], [-4, 71], [5, 69], [14, 58]]) M.tube([armPt(312, k * .4, 4 + k * .5), armPt(334, 2, 4 + k), armPt(304 + l, -2, 5 + k * 1.1)], [3.4, 2.8, 2.2], { c, seg: 20, rad: 6, w });
  M.tube([[30, 748, -46], [62, 750, -50], [104, 757, -20]], [4, 5, 8], { c, rad: 14, seg: 23 }); M.tube([[44, 742, -52], [40, 690, -58], [58, 622, -52]], [10, 13, 5], { c, rad: 14, seg: 23, flat: 1 }); M.tube([[92, 722, -34], [76, 680, -54], [58, 624, -52]], [9, 6, 4], { c, rad: 14, seg: 23 });
  for (let i = 0; i < 8; i++) { const y = 742 - i * 25, rx = 46 + 24 * Math.sin((i + 1.6) / 9 * Math.PI * .8), dr = 16 + i * 4.5, fz = 46 - i * .8; const end = i < 7; M.tube([[8, y, -44], [rx * .7, y + 4, -52], [rx, y - dr * .4, -12], [rx * .86, y - dr, 26], [end ? 24 : 40, y - dr * .95 + (i > 4 ? (i - 4) * 9 : 0), fz], [end ? 11 : 32, y - dr * .72 + (i > 4 ? (i - 4) * 13 : 0), fz + 3]], 4.6, { c, seg: 48, rad: 10 }); }
  M.tube([[40, 440, -30], [66, 424, -6], [58, 396, 14], [16, 372, 26]], [16, 18, 13, 8], { c, rad: 14, seg: 30 }); M.tube([[54, 398, 0], [48, 236, 0]], [13, 13], { c, rad: 14, seg: 23 }); M.tube([[47, 222, 0], [47, 40, -4]], [14, 9], { c, rad: 14, seg: 23 });
  M.mirror(f0, i0);
  M.tube([[0, 744, 46], [0, 700, 52], [0, 622, 52], [0, 606, 50]], [13, 10, 11, 4], { c, rad: 14, seg: 27 });
  for (let i = 0; i < 18; i++) { const y = 826 - i * 22, z = -26 - 14 * Math.sin(clamp((i - 3) / 9) * Math.PI) + (i > 11 ? 6 : 0), r = 12 + i * .45; M.tube([[0, y + 8, z], [0, y - 8, z]], r, { c, seg: 20, rad: 12, cap: .35 }); M.tube([[-r - 9, y, z - 12], [0, y + 2, z - 8], [r + 9, y, z - 12]], [3, 5, 3], { c, seg: 20, rad: 6 }); M.tube([[0, y, z - 8], [0, y - 6, z - 26]], [5, 3.4], { c, seg: 20, rad: 6 }); }
}
function brainMesh(M) {
  const C = [0, 916, -4];
  M.ball(560, 340, d => {
    const [x, y, z] = d, ax = Math.abs(x); let R = [66, 56, 78]; const low = clamp(-y * 1.6); let p = [x * R[0], y * R[1] * (1 - .30 * low), z * R[2]];
    const temporal = Math.exp(-((ax - .82) ** 2) / .06 - ((y + .45) ** 2) / .10 - ((z - .25) ** 2) / .28); p = V.add(p, [Math.sign(x) * 5 * temporal, -9 * temporal, 6 * temporal]);
    const q = [p[0] + (x > 0 ? 300 : 0), p[1], p[2]], wa = [noise3(q[0] * .03, q[1] * .03, q[2] * .03), noise3(q[0] * .03 + 40, q[1] * .03, q[2] * .03), noise3(q[0] * .03, q[1] * .03 + 80, q[2] * .03)], s = q.map((v, i) => v + 16 * wa[i]);
    const f = noise3(s[0] * .036, s[1] * .036, s[2] * .036) * 7.2 + noise3(s[0] * .075 + 9, s[1] * .075, s[2] * .075) * 1.1, c = Math.abs(Math.sin(f)), g = Math.exp(-((c / .42) ** 2)), syl = Math.exp(-(((y + .08 - (z * .28)) / .055) ** 2)) * clamp((ax - .5) * 4) * clamp((z + .35) * 3), gr = Math.max(g, syl) * EASE.soft(clamp((Math.abs(p[0]) - 3) / 10));
    const fis = Math.exp(-((p[0] / 4.2) ** 2)) * clamp((y + .35) * 3 + Math.abs(z) * .8), h = -5.6 * gr + 2.6 * Math.sqrt(1 - g) - 17 * fis; const n = V.norm([x / R[0], y / R[1], z / R[2]]); p = V.add(p, V.mul(n, h)); const dk = clamp(Math.max(gr * .95, fis));
    return { p: V.add(C, p), c: mixc(mixc("#ff9fbb", "#ffc6c4", .5 + .5 * wa[1]), "#a03365", dk * .8), x: [1 - .8 * dk, 0, 0, 0] };
  });
  M.ball(200, 90, d => { const ln = Math.abs(Math.sin(d[1] * 17 + .6 * Math.cos(d[0] * 3))), gr = Math.exp(-((ln / .32) ** 2)), f = Math.exp(-((d[0] / .07) ** 2)), k = 1 - .05 * gr - .10 * f; return { p: [d[0] * 45 * k, 874 + d[1] * 21 * k, -48 + d[2] * 29 * k], c: mixc("#e98db4", "#7d2a5e", .8 * Math.max(gr, f)), x: [1 - .65 * gr, 0, 0, 0] }; });
  M.tube([[0, 888, -14], [0, 862, -14], [0, 838, -22], [0, 818, -26]], [15, 17, 12, 7], { c: "#dd86ab", seg: 20, rad: 16 });
}
// centre line of the signal path for one side: motor cortex, down, crossing in the brain stem, cord, neck root, behind the shoulder, into the deltoid
const NERVE_MAIN = [[-34, 950, 12], [-20, 915, 2], [-6, 880, -10], [1, 850, -18], [2, 822, -25], [2, 796, -28], [6, 782, -26], [22, 772, -14], [42, 756, 2], [62, 738, 2], [84, 722, -16]];
function nerves(M) {
  const c = "#ffe089", f0 = M.count, i0 = M.i.length, w = p => { const q = armW(p); return [EASE.soft(q[0]), q[1], q[2]]; }, len = P => P.slice(1).reduce((s, p, i) => s + V.len(V.sub(p, P[i])), 0), L0 = len(NERVE_MAIN), hub = NERVE_MAIN[NERVE_MAIN.length - 1];
  const br = [-78, -46, -14, 18, 50].map((a, i) => [hub, psiPt(16, 41, -88 * RAD), psiPt(30 + i * 5, 46, lerp(-88, a, .55) * RAD), psiPt(50 + i * 5, 46, a * RAD), psiPt(78 + 5 * i, 36, (a + 6) * RAD)]), Lb = Math.max(...br.map(len)), tot = L0 + Lb;
  M.tube(NERVE_MAIN, [4.6, 5.4, 6, 6.4, 6.2, 5.4, 5], { c, seg: 90, rad: 9, w, x: u => [1, 0, u * L0 / tot, 1] });
  br.forEach(P => M.tube(P, [4.6, 3.6, 2.6, 1.3], { c, seg: 30, rad: 7, w, x: u => [1, 0, (L0 + u * Lb) / tot, 1] }));
  const dim = "#94783f", x = () => [1, 0, 0, 0]; for (const [P, r] of [[[[3, 776, -28], [30, 756, -6], [62, 732, 6], armPt(40, -14, 10), armPt(100, -14, 14), armPt(162, -4, 18), armPt(240, 0, 14), armPt(330, 0, 8)], 3], [[[3, 764, -30], [34, 744, -10], [70, 724, -6], armPt(50, -15, -12), armPt(110, -4, -20), armPt(165, 8, -8), armPt(250, 9, 0), armPt(326, 6, 2)], 2.6]]) M.tube(P, [r, r, r * .5], { c: dim, seg: 60, rad: 6, w, x });
  for (let i = 0; i < 7; i++) { const y = 726 - i * 25; M.tube([[4, y, -34], [40, y - 2, -50], [62, y - 14, -14]], [2, 1.4, .6], { c: dim, seg: 18, rad: 5, x }); }
  M.mirror(f0, i0); M.tube([[0, 800, -28], [0, 700, -38], [0, 560, -40], [0, 440, -30]], [5, 5, 4, 2], { c: dim, seg: 40, rad: 8, x });
}
// o.fit(p) = moves points of the brain and nerves (bigger cartoon head), o.shell(add) = your own glass skin instead of the default one, o.into = parent object
function body3(st, o = {}) {
  const mk = (f, fit) => { const M = new Mesher(); f(M); if (fit && o.fit) for (let i = 0; i < M.p.length; i += 3) [M.p[i], M.p[i + 1], M.p[i + 2]] = o.fit(M.p.slice(i, i + 3)); return M.geometry(); }, mir = f => M => { f(M); M.mirror(); }, B = {}, add = (n, g, m, ord) => { B[n] = st.add(new THREE.Mesh(g, m), ord); if (o.into) o.into.add(B[n]); return B[n]; };
  add("brain", mk(brainMesh, 1), MAT3.brain(), 1); add("deltoid", mk(mir(deltoid)), MAT3.muscle(), 1); add("ridge", mk(mir(ridge)), MAT3.solid(), 1);
  const nv = mk(nerves, 1); add("nerve", nv, MAT3.nerve(false), 2);
  add("bones", mk(skeleton), MAT3.glass({ edge: "#b9c8ff", warm: "#8f7bff", fill: .22, max: .72, k: 1.7, gain: .5, occ: .85 }), 3);
  add("muscles", mk(mir(contextMuscles)), MAT3.glass({ edge: "#ff8fb4", warm: "#c04a7a", fill: .16, max: .5, k: 1.5, gain: .22, occ: .8 }), 4);
  add("nerveGhost", nv, MAT3.nerve(true), 5);
  if (o.shell) { o.shell(add); return B; }
  const sk = mk(M => M.sdf(skinSdf, [-385, 24, -125], [385, 1070, 125], o.cell || 6, { c: "#2a3f9e", w: skinW }));
  add("skin", sk, MAT3.glass({ edge: "#7fdcff", warm: "#ff9a78", fill: .07, max: .42, k: 2.3, gain: .85, occ: .55 }), 6); add("skinDepth", sk, MAT3.depth(), 7); return B;
}
