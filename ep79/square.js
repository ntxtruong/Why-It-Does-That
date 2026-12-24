// ep79 props: a big plain rug and four dark discs, each with a quarter bite. The square between them is never drawn: only the discs exist.
const CZ = 1000, SQ = 420, RD = 134, DY = 9, INK = "#43226f", RUG = "#ffe0b0";
const DISC = [[-1, -1], [1, -1], [-1, 1], [1, 1]];                                       // far left, far right, near left, near right
const faceIn = i => Math.atan2(DISC[i][1], -DISC[i][0]) / RAD;                           // turn that points the bite at the middle
function sector(M, a0, a1, r, h, c, y0 = 0) {                                            // flat piece of card with a soft top edge
  const n = Math.max(6, Math.round((a1 - a0) / 5)), P = (a, q) => [Math.cos(a * RAD) * q, Math.sin(a * RAD) * q], e = 3; let f = M.count; M.vert([0, y0 + h, 0], [0, 1, 0], rgb(c));
  for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n), p = P(a, r - e); M.vert([p[0], y0 + h, p[1]], [0, 1, 0], rgb(c)); } for (let i = 0; i < n; i++) M.i.push(f, f + 2 + i, f + 1 + i);
  f = M.count; for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n), d = P(a, 1), p = P(a, r - e), q = P(a, r); M.vert([p[0], y0 + h, p[1]], V.norm([d[0], 1, d[1]]), rgb(c)); M.vert([q[0], y0 + h - e, q[1]], [d[0], .2, d[1]], rgb(c)); M.vert([q[0], y0, q[1]], [d[0], 0, d[1]], rgb(c)); if (i < n) { const k = f + 3 * i; for (const s of [0, 1]) M.i.push(k + s, k + s + 3, k + s + 1, k + s + 3, k + s + 4, k + s + 1); } }
  if (a1 - a0 < 359) for (const [a, s] of [[a0, 1], [a1, -1]]) { const p = P(a, r), nn = [Math.sin(a * RAD) * s, .25, -Math.cos(a * RAD) * s]; f = M.count; for (const v of [[0, y0, 0], [p[0], y0, p[1]], [p[0], y0 + h - 1, p[1]], [0, y0 + h - 1, 0]]) M.vert(v, nn, rgb(c)); s > 0 ? M.i.push(f, f + 2, f + 1, f, f + 3, f + 2) : M.i.push(f, f + 1, f + 2, f, f + 2, f + 3); }
  return M;
}
// a set of four discs around (x, z); set(T): turn[i] = degrees away from facing the middle, lift, wedge flight 0..1
function square3(st, x, z, k = 1) {
  const mat = toonMat("soft", {}, { TWO: 1 }), mk = (a, b) => { const m = st.add(new THREE.Mesh(cooked(sector(new Mesher(), a, b, RD, 11, INK)), mat)); return m; }, G = DISC.map(() => [mk(45, 315), mk(-44, 44)]);
  const at = i => [x + DISC[i][0] * SQ / 2 * k, DY, z + DISC[i][1] * SQ / 2 * k];
  return { at, x, z, show: v => G.flat().forEach(m => m.visible = v), set: f => G.forEach(([d, w], i) => { const o = { turn: 0, y: 0, dx: 0, dz: 0, s: 1, fly: 1, ...f(i) }, p = at(i), a = (faceIn(i) + o.turn) * RAD; for (const m of [d, w]) { m.position.set(p[0] + o.dx, p[1] + o.y, p[2] + o.dz); m.rotation.set(0, a, 0); m.scale.setScalar(o.s * k); } d.visible = o.s > .01; w.visible = d.visible && o.fly < 1;
    if (w.visible) { const u = o.fly, r = 260 * EASE.out(u); w.position.x += Math.cos(a) * r; w.position.z -= Math.sin(a) * r; w.position.y += 330 * u * (1 - u) * 1.6; w.rotation.set(u * 5, a, u * 3); w.scale.setScalar(o.s * k * (1 - seg(u, .7, 1))); } }) };
}
function rug3(st) {
  const M = new Mesher(), hx = 640, hz = 700, n = 26; rbox(M, [0, 3, CZ], [hx, 5, hz], 4, RUG); for (const s of [-1, 1]) rbox(M, [0, 7, CZ + s * (hz - 46)], [hx - 2, 2.2, 15], 2, "#ff9f8a"); for (const s of [-1, 1]) rbox(M, [s * (hx - 46), 7, CZ], [15, 2.2, hz - 62], 2, "#ff9f8a");
  for (const s of [-1, 1]) for (let i = 0; i < n * 2; i++) { const x = lerp(-hx + 12, hx - 12, i / (n * 2 - 1)); M.tube([[x, 4, CZ + s * hz], [x + 3 * (hash(i, 2) - .5), 4, CZ + s * (hz + 34)]], 5, { c: "#fff6e4", seg: 2, rad: 6 }); }
  const m = st.add(new THREE.Mesh(cooked(M), toonMat("cloth"))); return m;
}
// tape on the floor: the real square
function tape3(st, x, z, k, c) { const M = new Mesher(), h = SQ / 2 * k; for (const s of [-1, 1]) { rbox(M, [x, DY + 13, z + s * h], [h + 9, 2, 10], 1.5, c); rbox(M, [x + s * h, DY + 13, z], [10, 2, h + 9], 1.5, c); } return st.add(new THREE.Mesh(cooked(M), toonMat("soft"))); }
