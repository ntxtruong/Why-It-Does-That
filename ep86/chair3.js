// ep86 set: a blue living-room wall (window, picture, plant), a rug and a sturdy wooden chair seen from the side. The sitter faces +x, hips at x = 0.
const SEAT = 192;
function lounge3(st) {
  UW.uDoorZ.value = -9000; const WZ = -430, add = (f, kind, u, def) => { const M = new Mesher(); f(M); return st.add(new THREE.Mesh(cooked(M), toonMat(kind, u || {}, def || {}))); };
  add(M => plane3(M, [-3000, 0, WZ], [6000, 0, 0], [0, 3000, 0], "#3a63b8"), "wall").userData.noCast = 1;
  add(M => plane3(M, [-3000, 0, 2600], [6000, 0, 0], [0, 0, -3100], "#c98a5c"), "floor", { uSpill: { value: 0 } }).userData.noCast = 1;
  add(M => { rbox(M, [0, 46, WZ + 12], [2900, 46, 12], 6, "#f3ecff"); rbox(M, [0, 98, WZ + 9], [2900, 8, 12], 5, "#f3ecff");
    // window, left
    rbox(M, [-400, 860, WZ + 12], [210, 270, 14], 8, "#f3ecff"); rbox(M, [-400, 570, WZ + 34], [240, 14, 44], 8, "#f3ecff");
    // pictures, right
    rbox(M, [520, 930, WZ + 14], [130, 160, 14], 8, "#ffcf8a"); rbox(M, [520, 930, WZ + 22], [108, 138, 12], 3, "#fff1dc"); rbox(M, [250, 1010, WZ + 14], [92, 92, 14], 8, "#f3ecff"); rbox(M, [250, 1010, WZ + 22], [74, 74, 12], 3, "#ffb08a"); const disc = (x, y, r, c) => M.ball(36, 12, d => ({ p: [x + d[0] * r, y + d[1] * r, WZ + 36 + d[2] * 5], c })); disc(520, 960, 56, "#ff7a66"); disc(490, 850, 34, "#2fae9e"); disc(556, 846, 28, "#6a3fb0"); disc(250, 1010, 40, "#7a4fd0"); }, "soft");
  add(M => { plane3(M, [-592, 608, WZ + 28], [180, 0, 0], [0, 504, 0], "#ffe9b8", 1, 1, [1, 1.05, 0, 0]); plane3(M, [-388, 608, WZ + 28], [180, 0, 0], [0, 504, 0], "#ffe9b8", 1, 1, [1, 1.05, 0, 0]); }, "glow").userData.noCast = 1;
  const leaf = (M, b, a, t, len, w, c) => { const d = [Math.cos(a) * Math.sin(t), Math.cos(t), Math.sin(a) * Math.sin(t)]; M.tube([0, .33, .66, 1].map(u => V.add(b, V.add(V.mul(d, len * u), [0, -len * .3 * u * u * Math.sin(t), 0]))), u => w * Math.sin(Math.PI * clamp(.06 + u * .92)) ** .8, { c, seg: 16, rad: 10, flat: .16, cap: .3, x: u => [.55 + .45 * u, u * 5, 0, 0] }); };
  add(M => { M.tube([[-330, 4, -300], [-330, 90, -300], [-330, 180, -300]], [58, 74, 82], { c: "#ffd27a", seg: 20, rad: 28, cap: .1 }); }, "soft");
  add(M => { for (let i = 0; i < 16; i++) leaf(M, [-330, 172, -300], i * 2.4 + 1, .18 + .7 * hash(i, 4), 260 + 170 * hash(i, 5), 38, i % 3 ? "#2f9c72" : "#5ab878"); }, "soft", {}, { SWAY: 1 });
  add(M => { const n = 72, f0 = M.count, R = [0, 380, 388, 450, 458, 500], cl = ["#efe2ff", "#efe2ff", "#7a5cd0", "#7a5cd0", "#efe2ff", "#efe2ff"]; R.forEach((r, j) => { for (let i = 0; i <= n; i++) { const a = i / n * TAU; M.vert([130 + Math.cos(a) * r * 1.2, j === 5 ? 1 : 5, 20 + Math.sin(a) * r * .72], [0, 1, 0], rgb(cl[j])); } }); for (let j = 0; j < 5; j++) for (let i = 0; i < n; i++) { const a = f0 + j * (n + 1) + i, b = a + n + 1; M.i.push(a, a + 1, b, a + 1, b + 1, b); } }, "soft").userData.noCast = 1;
  // the chair
  add(M => { const c = "#e2574c", d = "#c8443c"; rbox(M, [10, SEAT - 14, 0], [128, 15, 122], 12, c); rbox(M, [12, SEAT - 40, 0], [110, 14, 104], 6, d);
    for (const z of [-100, 100]) { rbox(M, [116, 82, z], [14, 84, 14], 7, c); rbox(M, [-94, 320, z], [14, 322, 14], 8, c); rbox(M, [4, 70, z], [104, 9, 8], 5, d); }
    rbox(M, [-94, 590, 0], [12, 44, 112], 10, c); rbox(M, [-94, 470, 0], [10, 28, 100], 8, d); rbox(M, [-94, 360, 0], [10, 28, 100], 8, d); }, "soft");
}
