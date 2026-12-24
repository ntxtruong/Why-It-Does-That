// ep83 hero hand: one big right hand (palm down, fingers towards the viewer). The skin is a distance field meshed again for every pose, so a finger folded
// all the way under keeps clean creases. Hand space in mm: x = thumb side, y = back of the hand, z = towards the fingertips, wrist at 0. World = mm x 5, table top at y = 0.
const HS = 5, M4 = { t: (x, y, z) => ID4().makeTranslation(x, y, z), rx: d => ID4().makeRotationX(d * RAD), ry: d => ID4().makeRotationY(d * RAD), rz: d => ID4().makeRotationZ(d * RAD), s: (x, y, z) => ID4().makeScale(x, y, z), mul: (...m) => m.reduce((a, b) => a.multiply(b), ID4()) };
// index, middle, ring, little: knuckle, side angle, bone lengths, radii (knuckle, middle joint, end joint, tip); wrist end of the palm bone
const FIN = [
  { b: [25, 1, 90], yaw: 5, L: [44, 27, 23], r: [11.2, 10.2, 9.2, 8.0], c: [13, 0, 8] },
  { b: [3, 3, 94], yaw: 0, L: [49, 31, 24], r: [11.3, 10.4, 9.4, 8.2], c: [4, 1, 7] },
  { b: [-18.5, 1, 87], yaw: -5, L: [45, 29, 24], r: [10.8, 9.9, 8.9, 7.8], c: [-5, 0, 7] },
  { b: [-37, -3, 76], yaw: -12, L: [35, 22, 21], r: [9.6, 8.7, 7.8, 6.8], c: [-13, -2, 8] }];
const THB = { b: [22, -8, 16], L: [45, 33, 28], r: [14.5, 12, 11.2, 9.6] };
const PIDX = { index: 0, middle: 1, ring: 2, little: 3, thumb: 4 };

function hand83(st) {
  const F = Array.from({ length: 5 }, () => ({ p: [[0, 0, 0], [0, 0, 0], [0, 0, 0], [0, 0, 0]], u: [[0, 1, 0], [0, 1, 0], [0, 1, 0]], A: [1, 0, 0], r: [1, 1, 1, 1], L: [1, 1, 1], cm: [0, 0, 0], cr: 1 })), H0 = ID4(), arm = { a: [0, 0, 0], b: [0, 0, 0] }; let RIDGE = [0, 0, 0, 0];
  const hub = [0, 0, 0];
  function setFinger(i, q, ang) { // ang: three angles below the back of the hand, degrees
    const f = F[i], s = FIN[i], y = q * RAD, cy = Math.cos(y), sy = Math.sin(y); f.r = s.r; f.L = s.L; f.A = [cy, 0, -sy]; f.p[0] = s.b;
    for (let j = 0; j < 3; j++) { const a = ang[j] * RAD, l = s.L[j] - (j === 2 ? s.r[3] : 0), d = [sy * Math.cos(a), -Math.sin(a), cy * Math.cos(a)]; f.u[j] = [sy * Math.sin(a), Math.cos(a), cy * Math.sin(a)]; f.p[j + 1] = V.add(f.p[j], V.mul(d, l)); } bound(f); }
  function setThumb(e, inn) { const f = F[4], s = THB; f.r = s.r; f.L = s.L; const D = [[.66 - inn * .2, -.24 + e * .55, .72], [.50 - inn * .3, -.17 + e, .86], [.24 - inn * .35, -.10 + e * 1.15, .97]].map(V.norm); f.p[0] = s.b; f.A = null; const up = [.16, .98, 0]; let A = V.norm(V.cross(up, D[1])); f.A = A;
    for (let j = 0; j < 3; j++) { f.p[j + 1] = V.add(f.p[j], V.mul(D[j], s.L[j] - (j === 2 ? s.r[3] : 0))); f.u[j] = V.norm(V.cross(D[j], A)); } bound(f); }
  function bound(f) { f.cm = V.mul(V.add(V.add(f.p[0], f.p[1]), V.add(f.p[2], f.p[3])), .25); f.cr = Math.max(...f.p.map(p => V.len(V.sub(p, f.cm)))) + 14; f.a = f.p[0]; for (let j = 0; j < 3; j++) { const d = V.sub(f.p[j + 1], f.p[j]); f["d" + j] = d; f["q" + j] = V.dot(d, d); } }
  // distance to one finger; O = finger coordinates of the nearest point (along, across, up) for the shader
  const O = [0, 0, 0];
  function dFin(f, x, y, z, want, isT) {
    let d = 1e9, best = 1e9; for (let j = 0; j < 3; j++) { const p = f.p[j], v = f["d" + j], ax = x - p[0], ay = y - p[1], az = z - p[2], tu = (ax * v[0] + ay * v[1] + az * v[2]) / f["q" + j], t = tu < 0 ? 0 : tu > 1 ? 1 : tu, ex = ax - v[0] * t, ey = ay - v[1] * t, ez = az - v[2] * t; let r = f.r[j] + (f.r[j + 1] - f.r[j]) * t - (j < 2 ? .35 : -.2) * Math.sin(t * 3.14159); const up = ex * f.u[j][0] + ey * f.u[j][1] + ez * f.u[j][2]; let l = Math.sqrt(ex * ex + ey * ey + ez * ez);
      if (j === 2) { const c = ax * f.A[0] + ay * f.A[1] + az * f.A[2], w = f.r[3]; if (up > 0) { l += .035 * up * up / w * clamp(tu * 2 - .6); const n = clamp((tu * f.L[2] - f.L[2] * .42) / 2.5) * clamp((w * .82 - Math.abs(c)) / 1.6); r += .5 * n; } }
      const dj = l - r; if (want && dj < best) { best = dj; let s = 0; for (let k = 0; k < j; k++) s += f.L[k]; O[0] = s + (j === 0 ? Math.min(tu, 1) : j === 2 ? Math.max(tu, 0) : t) * Math.sqrt(f["q" + j]); O[1] = ax * f.A[0] + ay * f.A[1] + az * f.A[2]; O[2] = up; }
      d = j ? smin(d, dj, 3.2) : dj; }
    return d; }
  const cap = (x, y, z, a, b, ra, rb) => { const bx = b[0] - a[0], by = b[1] - a[1], bz = b[2] - a[2], px = x - a[0], py = y - a[1], pz = z - a[2]; let t = (px * bx + py * by + pz * bz) / (bx * bx + by * by + bz * bz); t = t < 0 ? 0 : t > 1 ? 1 : t; const u = px - bx * t, v = py - by * t, w = pz - bz * t; return Math.sqrt(u * u + v * v + w * w) - ra - (rb - ra) * t; };
  const tx = (i, z) => { const c = FIN[i].c[0], b = FIN[i].b; return z < 0 ? c * .85 : lerp(c * .85, b[0], z / b[2]); };
  let WHO = 0, WR = 0, WTH = 0;
  function sd(x, y, z, want) {
    let d = 1e9; for (let i = 0; i < 4; i++) { const f = FIN[i]; d = i ? smin(d, cap(x, y, z, f.c, f.b, 12, f.r[0] - .2), 11) : cap(x, y, z, f.c, f.b, 12, f.r[0] - .2); }
    d = smin(d, sEll(x, y, z, [-24, -10, 40], [14, 11, 34]), 9); d = smin(d, sEll(x, y, z, [6, -7, 52], [30, 9, 40]), 9);
    for (let i = 0; i < 4; i++) { const b = FIN[i].b; d = smin(d, Math.hypot(x - b[0], y - b[1] - 1.6, z - b[2] + 2) - FIN[i].r[0] + .3, 7); }
    if (z < 60) { d = smin(d, smin(cap(x, y, z, [9, 0, 2], [arm.b[0] + 8, arm.b[1], arm.b[2]], 16, 17.5), cap(x, y, z, [-9, 0, 2], [arm.b[0] - 8, arm.b[1], arm.b[2]], 16, 17.5), 14), 13); }
    if (y > 0 && z < 100) for (let i = 0; i < 4; i++) { const q = (x - tx(i, z)) / 2.3; if (q > -3 && q < 3) d -= RIDGE[i] * Math.exp(-q * q) * clamp((z + 25) / 20) * clamp((FIN[i].b[2] + 4 - z) / 14) * clamp(y / 6); }
    let m = 1e9, bi = 0; for (let i = 0; i < 5; i++) { const f = F[i], h = Math.hypot(x - f.cm[0], y - f.cm[1], z - f.cm[2]) - f.cr; if (h > 14 && !want) { if (h < m) m = h; continue; } const q = dFin(f, x, y, z, false); if (i === 4) { d = smin(d, q, 10); if (q < m && want) { m = q; bi = i; } } else if (q < m) { m = q; bi = i; } }
    if (want) { let mr = 1e9, mt = 1e9, mo = 1e9; for (let i = 0; i < 5; i++) { const q = dFin(F[i], x, y, z, false); if (i === 2) mr = q; else mo = Math.min(mo, q); if (i === 4) mt = q; } WR = clamp((mo - mr + 3) / 9); WTH = clamp((Math.min(mr, dFin(F[0], x, y, z, false)) - mt + 1) / 9); WHO = bi; dFin(F[bi], x, y, z, true); }
    return WHO === 4 && want ? d : smin(d, m, 7);
  }
  // ---- mesher: surface nets on a sparse grid, buffers reused
  const MAXV = 90000, P = new Float32Array(MAXV * 3), N = new Float32Array(MAXV * 3), C = new Float32Array(MAXV * 3), RS = new Float32Array(MAXV * 3), X = new Float32Array(MAXV * 4), IX = new Uint32Array(MAXV * 7), G = new THREE.BufferGeometry(); let grid = null;
  for (const [k, a, s] of [["position", P, 3], ["normal", N, 3], ["color", C, 3], ["rest", RS, 3], ["aux", X, 4]]) { const b = new THREE.BufferAttribute(a, s); b.usage = 35048; G.setAttribute(k, b); } G.setIndex(new THREE.BufferAttribute(IX, 1));
  function mesh(h) {
    let lo = [-52, -34, -62], hi = [52, 22, 106]; for (const f of F) for (const p of f.p) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], p[k] - 15); hi[k] = Math.max(hi[k], p[k] + 15); } lo[1] = Math.min(lo[1], arm.b[1] * .8 - 26); hi[1] = Math.max(hi[1], arm.b[1] * .8 + 26);
    lo = lo.map(v => Math.floor(v / (4 * h)) * 4 * h); const nx = Math.ceil((hi[0] - lo[0]) / h / 4) * 4 + 1, ny = Math.ceil((hi[1] - lo[1]) / h / 4) * 4 + 1, nz = Math.ceil((hi[2] - lo[2]) / h / 4) * 4 + 1, n = nx * ny * nz, sy = nx, sz = nx * ny;
    if (!grid || grid.F.length < n) grid = { F: new Float32Array(n), id: new Int32Array(n) }; const Fv = grid.F, id = grid.id; Fv.fill(9); id.fill(-1); const blk = [];
    // a block counts when its middle is near the skin; corners are shared with the neighbours, so every sample of a live cell is filled
    for (let K = 0; K < nz - 1; K += 4) for (let J = 0; J < ny - 1; J += 4) for (let I = 0; I < nx - 1; I += 4) { const v = sd(lo[0] + (I + 2) * h, lo[1] + (J + 2) * h, lo[2] + (K + 2) * h); if (Math.abs(v) < h * 4.6 + 1.5) { blk.push(I, J, K); for (let k = K; k <= K + 4; k++) for (let j = J; j <= J + 4; j++) for (let i = I; i <= I + 4; i++) { const q = i + sy * j + sz * k; if (Fv[q] === 9) Fv[q] = sd(lo[0] + i * h, lo[1] + j * h, lo[2] + k * h); } } }
    let vc = 0, ic = 0; const o = [0, 1, sy, sy + 1, sz, sz + 1, sz + sy, sz + sy + 1], E = [[0, 1, 0], [2, 3, 0], [4, 5, 0], [6, 7, 0], [0, 2, 1], [1, 3, 1], [4, 6, 1], [5, 7, 1], [0, 4, 2], [1, 5, 2], [2, 6, 2], [3, 7, 2]], v = new Float32Array(8);
    for (let b = 0; b < blk.length; b += 3) for (let k = blk[b + 2]; k < blk[b + 2] + 4; k++) for (let j = blk[b + 1]; j < blk[b + 1] + 4; j++) for (let i = blk[b]; i < blk[b] + 4; i++) {
      const q = i + sy * j + sz * k; let neg = 0; for (let c = 0; c < 8; c++) if ((v[c] = Fv[q + o[c]]) < 0) neg++; if (!neg || neg === 8) continue; let s0 = 0, s1 = 0, s2 = 0, m = 0;
      for (const [a, c, ax] of E) if (v[a] < 0 !== v[c] < 0) { const t = v[a] / (v[a] - v[c]); s0 += (a & 1) + (ax === 0 ? t : 0); s1 += (a >> 1 & 1) + (ax === 1 ? t : 0); s2 += (a >> 2) + (ax === 2 ? t : 0); m++; }
      let x = lo[0] + (i + s0 / m) * h, y = lo[1] + (j + s1 / m) * h, z = lo[2] + (k + s2 / m) * h; const e = .7; let a = sd(x + e, y - e, z - e), bb = sd(x - e, y - e, z + e), c = sd(x - e, y + e, z - e), d = sd(x + e, y + e, z + e), g0 = a - bb - c + d, g1 = -a - bb + c + d, g2 = -a + bb - c + d, gl = Math.hypot(g0, g1, g2) || 1; g0 /= gl; g1 /= gl; g2 /= gl;
      const f0 = (a + bb + c + d) / 4; x -= g0 * f0 * .8; y -= g1 * f0 * .8; z -= g2 * f0 * .8; sd(x, y, z, true); id[q] = vc; const p3 = vc * 3; P[p3] = x; P[p3 + 1] = y; P[p3 + 2] = z; N[p3] = g0; N[p3 + 1] = g1; N[p3 + 2] = g2; C[p3] = x; C[p3 + 1] = y; C[p3 + 2] = z; RS[p3] = O[0]; RS[p3 + 1] = O[1]; RS[p3 + 2] = O[2]; X[vc * 4] = 1; X[vc * 4 + 1] = WHO; X[vc * 4 + 2] = WTH; X[vc * 4 + 3] = WR; vc++; }
    const S = [1, sy, sz]; for (let b = 0; b < blk.length; b += 3) for (let k = blk[b + 2]; k < blk[b + 2] + 4; k++) for (let j = blk[b + 1]; j < blk[b + 1] + 4; j++) for (let i = blk[b]; i < blk[b] + 4; i++) { const q = i + sy * j + sz * k; const a = Fv[q] < 0; for (let d = 0; d < 3; d++) { if (a === Fv[q + S[d]] < 0) continue; const u = S[(d + 1) % 3], w = S[(d + 2) % 3], A = id[q], B = id[q - u], CC = id[q - u - w], D = id[q - w]; if (!(A >= 0 && B >= 0 && CC >= 0 && D >= 0)) continue; if (a) { IX[ic++] = A; IX[ic++] = B; IX[ic++] = CC; IX[ic++] = A; IX[ic++] = CC; IX[ic++] = D; } else { IX[ic++] = A; IX[ic++] = CC; IX[ic++] = B; IX[ic++] = A; IX[ic++] = D; IX[ic++] = CC; } } }
    for (const k of ["position", "normal", "color", "rest", "aux"]) G.attributes[k].needsUpdate = true; G.index.needsUpdate = true; G.setDrawRange(0, ic); return vc;
  }
  // ---- material
  const u = { uTint: { value: new THREE.Vector3(...rgb("#d98a5c")) }, uGlow: { value: 0 }, uX: { value: 0 }, uLink: { value: 0 }, uTight: { value: 0 }, uPull: { value: 0 }, uSig: { value: new THREE.Vector4(-1, 0, 0, 0) }, uTen: { value: 1 }, uHi: { value: new Float32Array(5) }, uBx: { value: FIN.map(f => new THREE.Vector4(f.c[0] * .85, f.b[0], f.b[2], 0)) }, uFin: { value: [...FIN, THB].map(f => new THREE.Vector4(f.L[0], f.L[1], f.L[2], f.r[3])) }, uFlex: { value: new Float32Array(5) } };
  HEADK.hero83 = "uniform vec3 uTint; uniform float uGlow, uX, uLink, uTight, uPull, uTen, uFlex[5], uHi[5]; uniform vec4 uSig, uBx[4], uFin[5]; float bandX(int i, float z){ return z < 0. ? uBx[i].x : mix(uBx[i].x, uBx[i].y, z / uBx[i].z); } float sgD(vec2 p, vec2 a, vec2 b){ vec2 d = b - a; float t = clamp(dot(p - a, d) / dot(d, d), 0., 1.); return length(p - a - d * t); }";
  KIND.hero83 = `vec3 b = lin(uTint); int id = int(vX.y + .5); vec4 L = uFin[id]; float s = vP.x, ac = vP.y, up = vP.z, tip = L.x + L.y + L.z, pip = L.x, dip = L.x + L.y, onF = smoothstep(2., 16., s), dors = smoothstep(-2., 3., up);
      b *= .95 + .08 * ns(vC.xz * .35 + vC.y * .2); b = mix(b, b * vec3(1.10, .84, .80), .55 * smoothstep(dip, tip, s) + .30 * dors * onF * (exp(-pow((s - pip) / 6., 2.)) + .7 * exp(-pow((s - dip) / 4.5, 2.)))); b = mix(b, b * vec3(1.10, 1.0, .98), (1. - dors) * .35 * onF);
      { float fx = 1. - uFlex[id], q = s - pip, w = .32, cr = 0.; for (int k = -1; k < 2; k++) { float o = float(k) * 2.6 + ac * ac * .022 * float(k); cr += smoothstep(w + .5, w - .1, abs(q - o)); } float q2 = s - dip; cr += .8 * smoothstep(w + .45, w - .1, abs(q2 + .9)) + .8 * smoothstep(w + .45, w - .1, abs(q2 - .9)); b *= 1. - .26 * cr * fx * dors * smoothstep(L.w * 1.1, L.w * .3, abs(ac)) * step(8., s); }
      { float kn = uFlex[id] * step(.5, uFlex[id]) * exp(-pow((s - pip) / 8., 2.)) * smoothstep(L.w * 1.5, L.w * .5, abs(ac)) * dors; float li = 0.; for (int k = -1; k < 2; k++) li += smoothstep(.75, .15, abs(s - pip - float(k) * 3.4 - ac * ac * .03 * float(k))) * smoothstep(8.5, 5., abs(ac)); b = mix(b, b * vec3(1.12, .74, .66), kn * .6); b *= 1. - .5 * li * kn; }
      k = vec4(.44, .16, 22., 1.); sss = vec3(.42, .10, .05);
      { float n0 = dip + L.z * .44, hw = L.w * .74, c = (tip - .2 + n0) * .5, hl = (tip - .2 - n0) * .5; vec2 q = abs(vec2(ac, s - c)) - vec2(hw, hl) + 2.6; float dn = length(max(q, 0.)) + min(max(q.x, q.y), 0.) - 2.6, aa = max(fwidth(dn), .05) * .8, m = (1. - smoothstep(-aa, aa, dn)) * step(.0, up); vec3 nc = mix(lin(uTint) * vec3(1.06, .86, .84), vec3(.90, .52, .47), .55); nc = mix(nc, vec3(.93, .84, .78), smoothstep(tip - 2.0, tip - 1.3, s)*.8); nc = mix(nc, vec3(.95, .78, .72), .6 * smoothstep(3.2, 2.4, length(vec2(ac * .7, s - n0 + .6)))); b = mix(b, nc, m); b *= 1. - .38 * smoothstep(1.1, 0., abs(dn)) * step(0., up) * step(dip, s); k = mix(k, vec4(.3, .85, 60., 1.), m); }
      float mixd = step(.001, fwidth(vX.y)), ring = vX.w * smoothstep(76., 98., vC.z + max(0., -vC.y) * 1.2); { float f = pow(1. - clamp(dot(n, v), 0., 1.), 1.7); b = mix(b, lin(vec3(1., .80, .16)), ring * uGlow * .62); add += ring * uGlow * (vec3(1., .62, .05) * (.10 + .75 * f)); }
      { float hi = uHi[id] * (1. - mixd) * smoothstep(3., 16., s), f = pow(1. - clamp(dot(n, v), 0., 1.), 1.7); b = mix(b, lin(vec3(1., .80, .16)), hi * .55); add += hi * vec3(1., .62, .05) * (.08 + .7 * f); }
      if (uX > .001) { vec2 q = vC.xz; float rr = length((q - vec2(-6., 58.)) / vec2(1., 1.25)), R = uX * 150., reg = smoothstep(R, R - 7., rr) * smoothstep(-.05, .4, mix(vM.y, id == 4 ? vM.y : up * .3, smoothstep(4., 18., s) * (1. - mixd)) - 1.3 * smoothstep(.0, .6, vX.z) * smoothstep(20., 45., vC.x)), edge = smoothstep(R + 1., R - 2., rr) * smoothstep(R - 9., R - 3., rr) * step(.0, vM.y) * step(uX, .97);
        vec3 gl = mix(lin(vec3(.30, .10, .30)), lin(vec3(.46, .17, .36)), clamp(dot(n, uKey), 0., 1.)); float te = 0., bx = 0., ln = 0., sg = 0., pl = 0., pc = 0.; int im = 0;
        for (int i = 0; i < 4; i++) { float dx = q.y < uBx[i].z ? q.x - bandX(i, q.y) : (id == i && mixd < .5 ? ac : 99.); float hw = (id == i && s > 0.) ? mix(2.9, 2.0, clamp(s / 60., 0., 1.)) : 2.9; if (id == i) hw *= smoothstep(dip, dip - 9., s); float m = smoothstep(hw, hw - .7, abs(dx)) * step(.2, hw); if (m > te) { te = m; bx = dx / hw; im = i; }
          float nx = q.y < uBx[i].z ? q.x - mix(0., bandX(i, q.y) + 5.5, smoothstep(-34., 30., q.y)) : (id == i ? ac - 5.5 * smoothstep(20., 0., s) : 99.), al = q.y < uBx[i].z ? q.y : uBx[i].z + max(s, 0.); if (i > 0) { float on = uSig.y * smoothstep(-52., -46., q.y), d = al - uSig.x; d = d > 30. ? d : mod(d + 30., 60.) - 30.; sg = max(sg, on * smoothstep(1.5, 1.0, abs(nx))); float e = length(vec2(nx, max(abs(d) - 3.5, 0.))); pl = max(pl, on * smoothstep(3.9, 3.3, e)); pc = max(pc, on * smoothstep(2.3, 1.7, e)); } }
        float zr = 56., l1 = sgD(q, vec2(bandX(2, zr), zr), vec2(bandX(1, zr + 15.), zr + 15.)), l2 = sgD(q, vec2(bandX(2, zr - 2.), zr - 2.), vec2(bandX(3, zr + 11.), zr + 11.)), lk = max(smoothstep(3.5, 2.8, l1), smoothstep(3.5, 2.8, l2)) * uLink * step(s, 8.);
        float fib = .82 + .22 * ns(vec2(bx * 5. + float(im) * 7., (q.y + (im == 2 ? uPull : 0.)) * .5)); vec3 tc = lin(vec3(1., .93, .80)) * fib * (1. - .55 * bx * bx); if (im == 2) tc = mix(tc, lin(vec3(1., .82, .22)) * fib * (1.15 - .5 * bx * bx), .85); gl = mix(gl, tc, te * uTen);
        vec3 lc = mix(lin(vec3(1., .50, .12)), vec3(.95, .02, .03), uTight); gl = mix(gl, lc, lk); gl = mix(gl, lin(vec3(.10, .62, .95)), sg); gl = mix(gl, lin(vec3(.10, .85, 1.)), pl); gl = mix(gl, vec3(1.), pc); b = mix(b, gl, reg); k = mix(k, vec4(.5, .5, 40., .6), reg); sss *= 1. - reg; add += reg * (lk * lc * (.2 + .45 * uTight) + te * uTen * (1. - max(sg, pl)) * tc * (.16 + (im == 2 ? .05 * uPull : 0.)) + sg * vec3(.02, .16, .26) + pl * vec3(.05, .45, .6) + pc * .5); add += edge * vec3(1., .75, .25) * .9; }`;
  const mat = toonMat("hero83", u, { REST: 1 }), skin = st.add(new THREE.Mesh(G, mat)); skin.matrixAutoUpdate = false;
  // ---- sleeve and ring
  const MS = new Mesher(); { const cuff = u => u < .12 ? 1 : 0; MS.tube([[0, 0, -40], [0, 0, -52], [0, 0, -66], [0, 0, -90], [0, 0, -140], [0, 0, -330]].map(p => V.mul(p, HS)), x => HS * (x < .004 ? 24 : x < .075 ? 27.5 + .8 * Math.sin(x * 240) : 33 + 14 * clamp((x - .075) * 1.6) + 1.3 * Math.sin(x * 46) * clamp((.6 - x) * 3) * clamp((x - .075) * 14)), { seg: 150, rad: 96, flat: 1, cap: 0, c: (x, v) => x < .078 ? (Math.floor(v * 48) % 2 ? "#e2503f" : "#ff7a63") : "#ff6d57" }); }
  const slv = st.add(new THREE.Mesh(cooked(MS), toonMat("soft", {}, { TWO: 1 }))); slv.matrixAutoUpdate = false;
  const MR = new Mesher(), R0 = 9.9; { const pts = []; for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU; pts.push([Math.cos(a) * R0 * HS, Math.sin(a) * R0 * HS, 0]); } MR.tube(pts, 1.5 * HS, { seg: 80, rad: 12, cap: 0, c: "#ffce3a" }); MR.ball(16, 12, d => ({ p: [d[0] * 13, (R0 + 2.2) * HS + d[1] * 12, d[2] * 13], c: "#7df3ff" })); }
  const band = st.add(new THREE.Mesh(cooked(MR), toonMat("glossy"))); band.matrixAutoUpdate = false;

  // ---- pose: h = hand { x, z, y (lift above rest, mm), yaw, roll, pitch (extra) }, arch 0 flat .. 1 tent, fold 0..1 (middle finger), up = degrees each finger is lifted [index, middle, ring, little], thumb 0..1, curl = extra bend of the end joints
  const wy = p => (q => q.y)(new THREE.Vector3(...p).applyMatrix4(H0)), REL = a => [[0, lerp(5, 24, a), lerp(8, 38, a)], [0, lerp(5, 140, 0), 0]];
  let last = "";
  const base = h => { const ar = h.arch; return M4.mul(M4.t(h.x || 0, lerp(18.5, 22, ar), h.z || 0), M4.ry(h.yaw || 0), M4.rz(h.roll0 || 0), M4.rx(-lerp(1.5, 12, ar))); };
  const off = (i, h, fo) => { const o1 = lerp(4, 23, h.arch), o2 = lerp(7, 37, h.arch); return i === 1 ? [lerp(o1, 139, fo), lerp(o2, 176, fo)] : [o1, o2]; };
  function solve(i, h, fo) { const f = F[i], o = off(i, h, fo); let a = -20, b = 75; for (let k = 0; k < 16; k++) { const m = (a + b) / 2; setFinger(i, FIN[i].yaw, [m, m + o[0], m + o[1]]); let y = 1e9; for (let j = 1; j < 4; j++) y = Math.min(y, wy(f.p[j]) - f.r[j]); y > -.7 ? a = m : b = m; } return (a + b) / 2; }
  function pose(h, q = 1.35) {
    const key0 = JSON.stringify([h, q]); if (key0 === last) return api; last = key0; H0.copy(base(h)); const A = [0, 1, 2, 3].map(i => i === 1 ? lerp(solve(1, h, 0), solve(1, h, 1), h.fold) : solve(i, h, 0));
    for (let i = 0; i < 4; i++) { const o = off(i, h, h.fold), l = h.up[i] || 0, k = (h.curl && h.curl[i]) || 0; setFinger(i, FIN[i].yaw + ((h.side && h.side[i]) || 0), [A[i] - l, A[i] - l + o[0] * (1 - .35 * clamp(l / 30) * (i === 1 ? 0 : 1)) + k, A[i] - l + o[1] * (1 - .35 * clamp(l / 30) * (i === 1 ? 0 : 1)) + k * 1.6]); u.uFlex.value[i] = i === 1 ? h.fold : .25 * h.arch; }
    // thumb: rest it on the table, then lift
    let a = -.6, b = .8; for (let k = 0; k < 14; k++) { const m = (a + b) / 2; setThumb(m, h.tin || 0); Math.min(wy(F[4].p[3]) - 8.8, wy(F[4].p[2]) - 10.2) > -.6 ? b = m : a = m; } setThumb((a + b) / 2 + (h.thumb || 0) * .75, h.tin || 0);
    RIDGE = [0, 1, 2, 3].map(i => .55 + ((h.cord && h.cord[i]) || 0));
    const M = M4.mul(M4.t(0, h.y || 0, 0), base(h), M4.rz(h.roll || 0), M4.rx(-(h.pitch || 0))); // the forearm stays near the table while the hand tips
    const inv = M.clone().invert(), w0 = new THREE.Vector3(0, 0, 0).applyMatrix4(M), el = new THREE.Vector3(w0.x * 1 - (h.x || 0) * .0 + 0, w0.y * .75 + 7, w0.z - 75), eb = el.clone().applyMatrix4(inv); arm.b = [eb.x, eb.y, eb.z];
    const n = mesh(q), Wm = M4.mul(M4.s(HS, HS, HS), M); skin.matrix.copy(Wm); skin.matrixWorldNeedsUpdate = true;
    const D = el.clone().sub(w0).normalize(), pit = Math.asin(D.y) / RAD; slv.matrix.copy(M4.mul(M4.t(w0.x * HS, w0.y * HS, w0.z * HS), M4.rx(pit), M4.s(1.12, .86, 1))); slv.matrixWorldNeedsUpdate = true;
    { const f = F[2], d = V.norm(f.d0), c = V.add(f.p[0], V.mul(d, 25)), m = ID4().makeBasis(new THREE.Vector3(...f.A), new THREE.Vector3(...f.u[0]), new THREE.Vector3(...d)); m.setPosition(...c); band.matrix.copy(M4.mul(Wm, m, M4.s(1 / HS, 1 / HS, 1 / HS))); band.matrixWorldNeedsUpdate = true; }
    api.M = Wm; api.count = n; return api;
  }
  // contact shadows: a soft dark spot on the table under each finger end, tighter and darker the closer it is
  const SP = [0, 1, 2, 3, 4].map(() => { const m = st.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: { uK: { value: 0 } }, transparent: true, depthWrite: false, vertexShader: "varying vec2 q; void main(){ q = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }", fragmentShader: "varying vec2 q; uniform float uK; void main(){ gl_FragColor = vec4(.01, .09, .11, uK * pow(max(0., 1. - length(q)), 1.3)); }" })), 40); m.rotation.x = -Math.PI / 2; m.castShadow = false; m.userData.noCast = 1; return m; });
  const contact = (i, p, k = 1) => { const y = Math.max(0, p[1] - 45), c = Math.exp(-y / 45), r = (62 + y * .35) * k, m = SP[i]; m.position.set(p[0], 9.5, p[2]); m.scale.set(r, r * 1.15, 1); m.material.uniforms.uK.value = .95 * c; };
  const at = (i, k) => { const p = new THREE.Vector3(...F[i].p[k]).applyMatrix4(api.M); return [p.x, p.y, p.z]; }, loc = p => { const q = new THREE.Vector3(...p).applyMatrix4(api.M); return [q.x, q.y, q.z]; };
  const api = { pose, contact, u, at, loc, M: ID4(), band, skin, slv, F, tx, r: (i, k) => F[i].r[k] * HS }; return api;
}
// the table and what stands on it
function table83(st) {
  UW.uDoorZ.value = -90000; const add = (f, kind, uu, def) => { const M = new Mesher(); f(M); return st.add(new THREE.Mesh(cooked(M), toonMat(kind, uu || {}, def || {}))); };
  add(M => plane3(M, [-6000, 0, 2600], [12000, 0, 0], [0, 0, -5600], "#17908f", 1, 1), "soft").userData.noCast = 1;
  add(M => plane3(M, [-9000, -700, -3000], [18000, 0, 0], [0, 6000, 0], "#7a5cf0"), "soft").userData.noCast = 1;
  add(M => { // round mat under the hand, notebook, pencil, mug, plant
    M.ball(96, 24, d => ({ p: [d[0] * 860 + 30, d[1] * 7 + .5, d[2] * 860 + 260], c: Math.hypot(d[0], d[2]) > .93 ? "#0f7476" : "#27aaa4" }));
  }, "soft").userData.noCast = 1;
  add(M => { rbox(M, [-640, 24, -640], [250, 22, 330], 10, "#ff8fb8", { rot: [1, 16] }); rbox(M, [-634, 34, -636], [238, 16, 322], 6, "#fff6e4", { rot: [1, 16] }); rbox(M, [-640, 52, -640], [250, 5, 330], 5, "#ff7fae", { rot: [1, 16] }); M.tube([[-760, 66, -470], [-500, 66, -780]], 13, { c: "#7a5cf0", rad: 8, seg: 8, cap: .3 });
    M.tube([[620, 4, -760], [620, 120, -760], [620, 260, -760]], [120, 126, 128], { c: "#fff0dc", seg: 24, rad: 40, cap: .12 }); M.tube([[738, 200, -740], [830, 190, -730], [830, 90, -730], [732, 60, -740]], 20, { c: "#fff0dc", seg: 24, rad: 12, cap: 0 });
    M.ball(40, 20, d => ({ p: [620 + d[0] * 106, 252 + d[1] * 8, -760 + d[2] * 106], c: "#6b3a26" })); }, "soft", {}, { TWO: 1 });
}
