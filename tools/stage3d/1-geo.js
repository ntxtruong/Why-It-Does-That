// tools/stage3d 1/4: meshes from code. Units = the 2D rig's figure units (feet at 0, head about 1000), but y points UP and +z points at the viewer.
// Every vertex carries: position, normal, color, skinw (shoulder, elbow, wrist weight), aux (ao, swell, path 0..1, id). Needs tools/stage/1-core.js.
const V = { add: (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]], sub: (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], mul: (a, k) => [a[0] * k, a[1] * k, a[2] * k], dot: (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], len: a => Math.hypot(a[0], a[1], a[2]), mix: (a, b, u) => a.map((v, i) => lerp(v, b[i], u)), cross: (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm: a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; } };
const rgb = c => hex(c).map(v => v / 255);
const h3 = (x, y, z) => { let n = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1440670441); n = Math.imul(n ^ (n >>> 13), 1274126177); return ((n ^ (n >>> 16)) >>> 0) / 4294967295; };
function noise3(x, y, z) { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), f = t => t * t * t * (t * (t * 6 - 15) + 10), u = f(x - X), v = f(y - Y), w = f(z - Z), L = (dz) => lerp(lerp(h3(X, Y, Z + dz), h3(X + 1, Y, Z + dz), u), lerp(h3(X, Y + 1, Z + dz), h3(X + 1, Y + 1, Z + dz), u), v); return lerp(L(0), L(1), w) * 2 - 1; }

class Mesher {
  constructor() { this.p = []; this.n = []; this.c = []; this.w = []; this.x = []; this.i = []; }
  get count() { return this.p.length / 3; }
  vert(p, n, c, w = [0, 0, 0], x = [1, 0, 0, 0]) { this.p.push(...p); this.n.push(...n); this.c.push(...c); this.w.push(...w); this.x.push(...x); return this.count - 1; }
  // smooth tube through pts. r: number, array or f(u). o: { seg, rad, c: colour or f(u, v), w: f(point, u), x: f(u, v), flat: squash of the 2nd axis, cap }
  tube(pts, r, o = {}) {
    const seg = o.seg || pts.length * 6, rad = o.rad || 8, P = [pts[0], ...pts, pts[pts.length - 1]], C = [];
    for (let i = 0; i <= seg; i++) { const s = Math.min(pts.length - 1.000001, i / seg * (pts.length - 1)), k = Math.floor(s), t = s - k, [a, b, c, d] = [P[k], P[k + 1], P[k + 2], P[k + 3]]; C.push([0, 1, 2].map(j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t ** 3))); }
    const R = typeof r === "function" ? r : Array.isArray(r) ? u => { const q = u * (r.length - 1), k = Math.min(r.length - 2, Math.floor(q)); return lerp(r[k], r[k + 1], EASE.soft(q - k)); } : () => r, cap = o.cap ?? 1, first = this.count;
    let N = null; const L = C.map((c, i) => i ? V.len(V.sub(c, C[i - 1])) : 0).reduce((a, d) => (a.push((a[a.length - 1] || 0) + d), a), []), tot = L[seg];
    for (let i = 0; i <= seg; i++) {
      const T = V.norm(V.sub(C[Math.min(seg, i + 1)], C[Math.max(0, i - 1)])); if (!N) N = V.norm(V.cross(T, Math.abs(T[1]) < .9 ? [0, 1, 0] : [1, 0, 0])); N = V.norm(V.sub(N, V.mul(T, V.dot(N, T)))); const B = V.cross(T, N), u = L[i] / tot, r0 = R(u);
      const e = Math.min(L[i], tot - L[i]), k = cap ? Math.sqrt(clamp(1 - (1 - clamp(e / (r0 * cap + .01))) ** 2, .0004)) : 1, sl = cap && e < r0 ? (L[i] < tot / 2 ? -1 : 1) * (1 - e / r0) : 0;
      for (let j = 0; j < rad; j++) { const v = j / rad, a = v * TAU, d = V.add(V.mul(N, Math.cos(a)), V.mul(B, Math.sin(a) * (o.flat || 1))), q = V.add(C[i], V.mul(d, r0 * k)); this.vert(q, V.norm(V.add(V.mul(d, Math.sqrt(1 - sl * sl) + .001), V.mul(T, sl))), rgb(typeof o.c === "function" ? o.c(u, v) : o.c || "#ffffff"), o.w ? o.w(q, u) : undefined, o.x ? o.x(u, v) : [1, 0, u, 0]); }
    }
    for (let i = 0; i < seg; i++) for (let j = 0; j < rad; j++) { const a = first + i * rad + j, b = first + i * rad + (j + 1) % rad; this.i.push(a, b, a + rad, b, b + rad, a + rad); }
    return this;
  }
  // displaced ball: f(dir) -> { p: point, c: colour, x: aux }. Normals come from the displaced surface.
  ball(nu, nv, f) {
    const at = (i, j) => { const th = clamp(j / nv, .0005, .9995) * Math.PI, a = i / nu * TAU; return [Math.sin(th) * Math.cos(a), Math.cos(th), Math.sin(th) * Math.sin(a)]; }, first = this.count, Q = [];
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) Q.push(f(at(i % nu, j)));
    const q = (i, j) => Q[clamp(j, 0, nv) * (nu + 1) + (i + nu) % nu].p;
    for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const k = Q[j * (nu + 1) + i], n = V.norm(V.cross(V.sub(q(i, j + 1), q(i, j - 1)), V.sub(q(i + 1, j), q(i - 1, j)))); this.vert(k.p, V.dot(n, at(i % nu, j)) < 0 ? V.mul(n, -1) : n, rgb(k.c), k.w, k.x); }
    for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = first + j * (nu + 1) + i, b = a + nu + 1; this.i.push(a, a + 1, b, a + 1, b + 1, b); } return this;
  }
  // surface nets: a mesh of sdf(x, y, z) = 0 inside the box, one cell = `h` units. Melts primitives into one skin with no joint rings.
  sdf(f, [x0, y0, z0], [x1, y1, z1], h, o = {}) {
    const nx = Math.ceil((x1 - x0) / h) + 1, ny = Math.ceil((y1 - y0) / h) + 1, nz = Math.ceil((z1 - z0) / h) + 1, F = new Float32Array(nx * ny * nz), id = new Int32Array(nx * ny * nz).fill(-1), at = (i, j, k) => i + nx * (j + ny * k);
    // o.cull = 1: skip 4x4x4 blocks far from the surface (needs f to be close to a true distance)
    const q4 = o.cull ? 4 : 1, far4 = q4 * h * .87 * 1.7 + (o.pad || 6);
    for (let K = 0; K < nz; K += q4) for (let J = 0; J < ny; J += q4) for (let I = 0; I < nx; I += q4) {
      if (o.cull) { const v = f(x0 + (I + 1.5) * h, y0 + (J + 1.5) * h, z0 + (K + 1.5) * h); if (Math.abs(v) > far4) { for (let k = K; k < Math.min(nz, K + q4); k++) for (let j = J; j < Math.min(ny, J + q4); j++) F.fill(v, at(I, j, k), at(Math.min(nx, I + q4) - 1, j, k) + 1); continue; } }
      for (let k = K; k < Math.min(nz, K + q4); k++) for (let j = J; j < Math.min(ny, J + q4); j++) for (let i = I; i < Math.min(nx, I + q4); i++) F[at(i, j, k)] = f(x0 + i * h, y0 + j * h, z0 + k * h);
    }
    const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]], cr = c => [c & 1, c >> 1 & 1, c >> 2];
    for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
      const v = [0, 1, 2, 3, 4, 5, 6, 7].map(c => { const q = cr(c); return F[at(i + q[0], j + q[1], k + q[2])]; }), neg = v.filter(a => a < 0).length; if (!neg || neg === 8) continue;
      let s = [0, 0, 0], m = 0; for (const [a, b] of E) if (v[a] < 0 !== v[b] < 0) { const t = v[a] / (v[a] - v[b]), A = cr(a), B = cr(b); s = s.map((q, d) => q + lerp(A[d], B[d], t)); m++; }
      const p = [x0 + (i + s[0] / m) * h, y0 + (j + s[1] / m) * h, z0 + (k + s[2] / m) * h], e = h * .6, n = V.norm([f(p[0] + e, p[1], p[2]) - f(p[0] - e, p[1], p[2]), f(p[0], p[1] + e, p[2]) - f(p[0], p[1] - e, p[2]), f(p[0], p[1], p[2] + e) - f(p[0], p[1], p[2] - e)]);
      id[at(i, j, k)] = this.vert(p, n, rgb(o.c ? (typeof o.c === "function" ? o.c(p) : o.c) : "#ffffff"), o.w ? o.w(p) : undefined, o.x ? o.x(p) : undefined);
    }
    const S = [1, nx, nx * ny]; for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const q = at(i, j, k), a = F[q] < 0; for (let d = 0; d < 3; d++) { if (a === F[q + S[d]] < 0) continue; const u = S[(d + 1) % 3], v = S[(d + 2) % 3], [A, B, C, D] = [id[q], id[q - u], id[q - u - v], id[q - v]]; if (A < 0 || B < 0 || C < 0 || D < 0) continue; a ? this.i.push(A, B, C, A, C, D) : this.i.push(A, C, B, A, D, C); } }
    return this;
  }
  // adds the other half of the body (x -> -x)
  mirror(from = 0, ifrom = 0) { const n = this.count, m = this.i.length, d = n - from; for (let k = from; k < n; k++) { this.p.push(-this.p[3 * k], this.p[3 * k + 1], this.p[3 * k + 2]); this.n.push(-this.n[3 * k], this.n[3 * k + 1], this.n[3 * k + 2]); for (let j = 0; j < 3; j++) { this.c.push(this.c[3 * k + j]); this.w.push(this.w[3 * k + j]); } for (let j = 0; j < 4; j++) this.x.push(this.x[4 * k + j]); } for (let k = ifrom; k < m; k += 3) this.i.push(this.i[k] + d, this.i[k + 2] + d, this.i[k + 1] + d); return this; }
  geometry() { const G = new THREE.BufferGeometry(), a = (n, v, s) => G.setAttribute(n, new THREE.BufferAttribute(new Float32Array(v), s)); a("position", this.p, 3); a("normal", this.n, 3); a("color", this.c, 3); a("skinw", this.w, 3); a("aux", this.x, 4); G.setIndex(new THREE.BufferAttribute(new Uint32Array(this.i), 1)); return G; }
}
// distance helpers
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; }, smax = (a, b, k) => -smin(-a, -b, k);
const sEll = (x, y, z, c, r) => { const a = (x - c[0]) / r[0], b = (y - c[1]) / r[1], d = (z - c[2]) / r[2], k0 = Math.sqrt(a * a + b * b + d * d), k1 = Math.hypot(a / r[0], b / r[1], d / r[2]); return k1 < 1e-6 ? -Math.min(...r) : k0 * (k0 - 1) / k1; };
const sCap = (x, y, z, a, b, ra, rb = ra) => { const px = x - a[0], py = y - a[1], pz = z - a[2], bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], t = clamp((px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz)); return Math.hypot(px - bx * t, py - by * t, pz - bz * t) - lerp(ra, rb, t); };
