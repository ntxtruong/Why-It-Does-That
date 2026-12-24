// tools/stage3d 5: the "soft cartoon" look for whole scenes (rooms, people, animals). Light is computed in linear colour and written back as sRGB, so it
// mixes with the shaders of 2-mat.js. World units = figure units (1000 = head height). One warm key light with a soft shadow map, lavender fill, warm back light, screen-space AO.
const NB = 24;                                                     // bones per character
const ID4 = () => new THREE.Matrix4();
const UW = { uKey: { value: new THREE.Vector3(-.50, .72, .66).normalize() }, uKeyC: { value: new THREE.Vector3(1.42, 1.17, .97) }, uSky: { value: new THREE.Vector3(.36, .32, .52) }, uGnd: { value: new THREE.Vector3(.34, .21, .25) }, uBackC: { value: new THREE.Vector3(1.5, .85, .45) },
  uSM: { value: null }, uSV: { value: ID4() }, uSR: { value: 1 / 1536 }, uSoft: { value: 5 }, uBias: { value: .0016 }, uTime: { value: 0 }, uDoorZ: { value: -60 } };
const G_BONE = `attribute vec3 color; attribute vec4 aux; varying vec3 vW, vN, vC, vP, vM; varying vec4 vX;
#ifdef SKIN
#ifndef BONES
#define BONES ${NB}
#endif
attribute vec4 bi, bw; uniform mat4 uB[BONES];
#endif
#ifdef SPIN
uniform float uSpin;
#endif
#ifdef FLEX
uniform vec3 uFlex;
#endif
#if defined(CLOTH) || defined(LEGS)
uniform vec3 uCloth; uniform vec4 uBend;
#endif
#ifdef FACE
uniform vec4 uMouth; uniform vec4 uCheek;
#endif
#ifdef SWAY
uniform float uTime;
#endif
#ifdef REST
attribute vec3 rest;
#endif
#ifdef SHELL
uniform float uLay, uFur; varying float vLay;
#endif
void place(){
  vec3 p = position, n = normal;
#ifdef SHELL
  vLay = uLay; { vec3 q = n; p += (q * (1. - .30 * uLay * uLay) + aux.yzw * 0. + FURDIR * uLay * .75) * uFur * uLay * aux.y; }
#endif
#ifdef FACE
  float lowr = smoothstep(846., 806., p.y) * smoothstep(0., 60., p.z); p.y -= uMouth.x * 13. * lowr; p.z -= uMouth.x * 3. * lowr;
  vec3 ck = vec3(abs(p.x), p.y, p.z) - vec3(56., 848., 62.); float cw = exp(-dot(ck, ck) / 900.); p += n * cw * (uCheek.x * 10.) ; p.y += cw * uCheek.y * 5.;
#endif
#ifdef SWAY
  p.x += sin(uTime * 1.1 + p.y * .003) * aux.y; p.z += cos(uTime * .9) * aux.y * .5;
#endif
#ifdef CLOTH
  { float t = (abs(p.x) - 84. - p.y + 724.) * .70711, arm = aux.z, bd = p.x > 0. ? uBend.x : uBend.y, sl = exp(-pow((t - 162.) / 44., 2.)) * arm; p += uCloth * mix(smoothstep(720., 540., p.y) * smoothstep(446., 500., p.y), sin(3.1416 * clamp(t / 290., 0., 1.)) * .7, arm);
    float fr = smoothstep(-.4, .7, n.z); p += n * sl * bd * (fr * (3. * sin(t * .27 + p.y * .05) - 4.) + (1. - fr) * 1.); }
#endif
#ifdef LEGS
  { float bd = p.x > 0. ? uBend.z : uBend.w, sl = exp(-pow((p.y - 236.) / 44., 2.)), bk = smoothstep(.4, -.7, n.z); p += n * sl * bd * (bk * (5. * sin(p.y * .24 + p.x * .06) - 3.) + (1. - bk) * 4.); p.z += uCloth.z * .3 * smoothstep(300., 100., p.y) * smoothstep(60., 110., p.y); }
#endif
#ifdef SPIN
  { float a = uSpin * aux.z * aux.z, c = cos(a), s = sin(a); p.xz = vec2(c * p.x + s * (p.z + 14.), c * (p.z + 14.) - s * p.x - 14.); }
#endif
#ifdef FLEX
  p += uFlex * aux.z * aux.z;
#endif
#ifdef SKIN
  mat4 m = uB[int(bi.x + .5)] * bw.x + uB[int(bi.y + .5)] * bw.y + uB[int(bi.z + .5)] * bw.z + uB[int(bi.w + .5)] * bw.w;
#else
  mat4 m = modelMatrix;
#endif
  vec4 w = m * vec4(p, 1.); vW = w.xyz; vN = mat3(m) * n; vP = position; vM = normal; vC = color;
#ifdef REST
  vP = rest;
#endif
 
#ifdef TANG
  vC = mat3(m) * (color * 2. - 1.);
#endif
  vX = aux; gl_Position = projectionMatrix * viewMatrix * w;
}`;
const G_TOON = `
#ifndef TAPS
#define TAPS 14
#endif
varying vec3 vW, vN, vC, vP, vM; varying vec4 vX; uniform vec3 uKey, uKeyC, uSky, uGnd, uBackC; uniform sampler2D uSM; uniform mat4 uSV; uniform float uSR, uSoft, uBias, uTime, uDoorZ;
vec3 lin(vec3 c){ return pow(max(c, 0.), vec3(2.2)); } vec3 hx(float r, float g, float b){ return lin(vec3(r, g, b) / 255.); }
float h21(vec2 p){ p = fract(p * vec2(123.34, 345.45)); p += dot(p, p + 34.345); return fract(p.x * p.y); }
float ns(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1., 0.)), f.x), mix(h21(i + vec2(0., 1.)), h21(i + 1.), f.x), f.y); }
float shade(vec3 n){ vec4 s = uSV * vec4(vW + n * 5., 1.); vec3 q = s.xyz * .5 + .5; if (q.x < 0. || q.x > 1. || q.y < 0. || q.y > 1.) return 1.; float a = 0.;
  for (int i = 0; i < TAPS; i++) { float r = sqrt((float(i) + .5) / float(TAPS)), t = float(i) * 2.399963; a += smoothstep(-uBias, uBias * .3, texture2D(uSM, q.xy + vec2(cos(t), sin(t)) * r * uSoft * uSR).r - q.z + uBias * .2); } a /= float(TAPS); vec2 e = min(q.xy, 1. - q.xy); return mix(1., a, smoothstep(0., .06, min(e.x, e.y))); }
// b = base colour (linear), k = (terminator softness, highlight, highlight tightness, rim), sss = colour bleeding at the terminator
vec3 lightUp(vec3 b, vec3 n, vec3 v, float ao, vec4 k, vec3 sss, float sh){
  float back = smoothstep(uDoorZ + 8., uDoorZ - 40., vW.z); float d = dot(n, uKey), lit = smoothstep(-k.x, .62, d) * sh; vec3 sky = mix(uSky, vec3(1.15, .80, .55), back), gnd = mix(uGnd, vec3(.62, .40, .27), back);
  vec3 c = b * mix(gnd, sky, n.y * .5 + .5) * ao; vec3 key = mix(uKeyC, vec3(.50, .36, .24), back); c += b * key * lit * mix(.62, 1., ao); c += b * sss * key * smoothstep(-k.x - .25, .15, d) * (1. - smoothstep(.1, .62, d)) * mix(.45, 1., sh);
  float hs = pow(clamp(dot(n, normalize(uKey + v)), 0., 1.), k.z); c += key * hs * k.y * sh * ao * .5;
  float f = pow(1. - clamp(dot(n, v), 0., 1.), 2.6); c += (uBackC * clamp(-n.z * .75 + .45 + n.y * .25, 0., 1.) * (.25 + b) + uSky * .22) * f * k.w * ao * (1. - back); return c; }
vec4 outc(vec3 c){ c = mix(c, 1. - exp(-(c - .45) / .55) * .55, step(.45, c)); return vec4(pow(c, vec3(1. / 2.2)), 1.); }`;
// ---- surface recipes: each sets b (linear colour), n, k, sss
const KIND = {
  plain: `vec3 b = lin(vC);`,
  soft: `vec3 b = lin(vC) * (.94 + .12 * ns(vP.xy * .12 + vP.z * .1)); k = vec4(.45, .02, 8., 1.);`,
  glossy: `vec3 b = lin(vC); k = vec4(.2, .9, 60., .8);`,
  glow: `gl_FragColor = vec4(vC * vX.y, 1.); return; vec3 b = vC;`,
  skin: `vec3 b = lin(vC); k = vec4(.42, .16, 22., 1.0); sss = vec3(.42, .10, .05);`,
  // sweater: knitted stitches that follow the body and the sleeves, ribs where aux.y = 1
  knit: `vec3 b = lin(vC); { float ax = abs(vP.x), t = (ax - ${RIG3.S[0]}.) * .70711 - (vP.y - ${RIG3.S[1]}.) * .70711, m = (ax - ${RIG3.S[0]}.) * .70711 + (vP.y - ${RIG3.S[1]}.) * .70711; bool arm = vX.z > .5; vec2 q = arm ? vec2(atan(vP.z, m) * 7.6, t * .115) : vec2(atan(vP.x, vP.z) * 12.8, vP.y * .115);
      float w = max(fwidth(q.x), fwidth(q.y)), fade = 1. - smoothstep(.25, .8, min(w, fract(1.) + w)); if (vX.y > .5) { float r = sin(q.x * 9.); b *= .82 + .20 * r * fade + .0; } else { vec2 f = vec2(fract(q.x) - .5, fract(q.y * 1.3 + abs(fract(q.x) - .5) * 1.1) - .5); float st = smoothstep(.5, .1, abs(f.y)) * smoothstep(.0, .12, abs(f.x)) * smoothstep(.5, .4, abs(f.x)); b *= mix(1., .84 + .22 * st, fade); }
      } k = vec4(.5, .02, 8., 1.25); sss = b * .15;`,
  cloth: `vec3 b = lin(vC); b *= .97 + .05 * ns(vP.xy * .9); k = vec4(.45, .02, 8., .9);`,
  // hair: strands run away from uFlow (a point); one soft band of shine
  hair: `vec3 b = lin(vC); { vec3 r = normalize(vP - uFlow); float a = atan(r.x, r.z + .0001) , e = acos(clamp(r.y, -1., 1.)); float s = ns(vec2(a * 26., e * 1.4)) * .6 + ns(vec2(a * 70., e * 2.)) * .4; b *= .72 + .56 * s; vec3 t = normalize(cross(cross(n, r), n) + 1e-4); float h = dot(t, normalize(uKey + v)); float sp = pow(max(0., sqrt(max(0., 1. - h * h))), 60.) * (.5 + s); add = lin(uShine) * sp * .26 * vX.x; } k = vec4(.35, .0, 10., .9);`,
  // fur: short strokes that break up the colour, a bright fuzzy edge
  fur: `vec3 b = lin(vC); { float s = ns(vP.xy * vec2(.55, .16) + vP.z * .3) * .5 + ns(vP.xy * vec2(1.5, .4) - vP.z * .5) * .5; b *= .82 + .36 * s; n = normalize(n + vec3(s - .5, 0., 0.) * .35); } k = vec4(.5, .03, 8., 1.7); sss = b * .2;`,
  // the face is skin with a drawn-in mouth: uMouth = open, smile, half width, press
  face: `vec3 b = lin(vC); k = vec4(.42, .16, 22., 1.0); sss = vec3(.42, .10, .05); if (vP.z > 20.) { float x = vP.x, y = vP.y - 833., w = uMouth.z, u = clamp(x / w, -1., 1.), hh = sqrt(max(0., 1. - u * u)), yc = uMouth.y * (12. * u * u - 5.) + uMouth.w * 1.3 * sin(x * .55) * hh, top = yc + uMouth.x * 9. * hh, bot = yc - uMouth.x * 29. * hh;
      float d = max(y - top, bot - y); if (abs(x) > w) d = length(vec2(abs(x) - w, y - uMouth.y * 7.)); float aa = fwidth(vP.y) + .3;
      float cheeks = exp(-dot(vec2(abs(x) - 62., vP.y - 853.), vec2(abs(x) - 62., (vP.y - 853.) * 1.5)) / 520.); b = mix(b, b * vec3(1.18, .50, .46), cheeks * uCheek.z * .75);
      float lip = smoothstep(7., 1., d) * (.25 + uMouth.x * .5); b = mix(b, b * vec3(.92, .50, .48), lip); b *= 1. - .22 * smoothstep(8., 0., abs(y - bot + 10.)) * smoothstep(w, w * .2, abs(x)) * (1. - uMouth.x);
      float line = 1. - smoothstep(1.9, 1.9 + aa, abs(d)); float in1 = 1. - smoothstep(-aa, aa * .2, d); vec3 mc = hx(92., 18., 34.); mc = mix(mc, hx(240., 110., 118.), smoothstep(4., -4., (y - bot - 10. * hh) ) * step(.2, uMouth.x)); float te = smoothstep(top - 9. - aa, top - 9., y) * smoothstep(.30, .42, uMouth.x) * smoothstep(.2, .5, uMouth.y) * smoothstep(w * .86, w * .7, abs(x)); mc = mix(mc, hx(255., 250., 244.), te); mc *= .55 + .45 * smoothstep(0., 12., top - y);
      paint = mix(paint, vec4(mc, 1.), in1 * step(.03, uMouth.x)); paint = mix(paint, vec4(hx(104., 34., 38.), 1.), line * .9); }`,
  // eye: an ellipsoid with a painted iris and painted lids. uEye = gaze x, gaze y, upper lid 0..1.2, lower lid; uEyeS = centre x, y, half width, half height
  eye: `vec2 e = (vec2(abs(vP.x), vP.y) - uEyeS.xy) / uEyeS.zw; float sd = vP.x < 0. ? -1. : 1.; vec3 b = hx(253., 250., 248.); float aa = fwidth(e.y) * 1.2; vec2 g = vec2(vP.x - sd * uEyeS.x - uEye.x * uIris.w, vP.y - uEyeS.y - uEye.y * uIris.w); float r = length(g), R = uIris.x, pa = fwidth(r);
      vec3 ir = mix(uIrisC * .45, uIrisC * 1.25, smoothstep(R * .75, -R * .9, g.y)); ir *= .85 + .3 * ns(vec2(atan(g.y, g.x) * 7., r * .1)); ir = mix(ir, uIrisC * .18, smoothstep(R * .78, R, r)); float pu = length(g / vec2(uIris.z, 1.)); ir = mix(ir, vec3(.006), 1. - smoothstep(uIris.y - pa, uIris.y + pa, pu)); b = mix(b, ir, 1. - smoothstep(R - pa, R + pa, r));
      float ha = 1. - smoothstep(R * .27 - pa, R * .27 + pa, length(g - R * vec2(-.32, .40))), hb = 1. - smoothstep(R * .13 - pa, R * .13 + pa, length(g - R * vec2(.36, -.36))); b *= .62 + .38 * smoothstep(1.05, .35, e.y + .15 * e.x * e.x); float lidy = mix(-.55, .60, uEye.z) + (.10 + .34 * uEye.z) * (.3 - e.x * e.x) * mix(-1., 1., smoothstep(0., .45, uEye.z)) - uEyeT * e.x, lowy = -.98 + uEye.w * .75 + .22 * e.x * e.x * (1. - uEye.w); lowy = mix(lidy - .01, lowy, smoothstep(0., .35, uEye.z)); lidy = max(lidy, lowy + .01);
      float up = smoothstep(lidy - aa, lidy + aa, e.y), lo = 1. - smoothstep(lowy - aa, lowy + aa, e.y); add = vec3(1.) * max(ha, hb * .55) * (1. - up) * (1. - lo) * 1.3; k = vec4(.7, .5, 90., .2); float th = uLash * mix(1.35, 1., uEye.z) * (.75 + .5 * smoothstep(-.2, .9, e.x)); vec3 sk = lin(uSkin); float cov = max(up, lo); if (cov > .0) { b = mix(b, sk * .93, cov); k = mix(k, vec4(.42, .16, 22., .8), cov); sss = vec3(.42, .10, .05) * cov; } float la = smoothstep(lidy - aa, lidy + aa, e.y) * (1. - smoothstep(lidy + th - aa, lidy + th + aa, e.y)); b = mix(b, uLashC, la); float cr = smoothstep(.05, 0., abs(e.y - lidy - th - .17)) * step(.55, uEye.z); b = mix(b, sk * .72, cr * .6);`,
  wall: `vec3 b = lin(vC); b *= .97 + .06 * smoothstep(.46, .5, abs(fract(vP.x / 150.) - .5)); b *= .97 + .05 * ns(vP.xy * .35); b *= mix(.72, 1., smoothstep(0., 520., vP.y)); k = vec4(.3, 0., 8., 0.);`,
  floor: `float ro = floor(vW.x / 118.), o = h21(vec2(ro, 3.)) * 900., bo = floor((vW.z + o) / 760.); vec2 f = vec2(fract(vW.x / 118.), fract((vW.z + o) / 760.)); vec3 b = lin(vC) * (.80 + .36 * h21(vec2(ro, bo))) * (.88 + .2 * ns(vec2(vW.x * .16, vW.z * .012 + ro * 7.))); float w = fwidth(vW.x) / 118.; b *= mix(.5, 1., smoothstep(0., .02 + w, min(f.x, 1. - f.x))) * mix(.6, 1., smoothstep(0., .004 + w * .3, min(f.y, 1. - f.y))); k = vec4(.2, .10, 30., .25);
      { vec2 p = vW.xz; float s = smoothstep(${(-70).toFixed(1)}, 700., p.y), hw = mix(250., 520., s); add += b * vec3(2.6, 1.35, .62) * uSpill * smoothstep(hw + 30. + 180. * s, hw - 30. - 120. * s, abs(p.x)) * exp(-max(p.y, 0.) / 620.) * step(-70., p.y); }`,
};
const HEADK = { face: "uniform vec4 uMouth, uCheek;", hair: "uniform vec3 uFlow, uShine;", eye: "uniform vec4 uEye, uEyeS, uIris; uniform vec3 uIrisC, uSkin, uLashC; uniform float uEyeT, uLash;", floor: "uniform float uSpill;" };
function toonMat(kind, u = {}, def = {}) {
  const D = { ...def, ...(kind === "face" ? { FACE: 1 } : {}) }, uniforms = { ...UW, ...u };
  const vs = `${G_BONE} void main(){ place(); }`;
  const m = new THREE.ShaderMaterial({ defines: D, uniforms, vertexShader: vs, blending: THREE.NoBlending, side: def.TWO ? THREE.DoubleSide : THREE.FrontSide, fragmentShader: `${G_TOON} ${HEADK[kind] || ""} void main(){ vec3 n = normalize(vN), v = normalize(cameraPosition - vW), sss = vec3(0.), add = vec3(0.); if (dot(n, v) < 0. && ${def.TWO ? "true" : "false"}) n = -n; vec4 k = vec4(.3, .12, 24., .7), paint = vec4(0.); ${KIND[kind]}
    float sh = shade(n); vec3 c = lightUp(b, n, v, vX.x, k, sss, sh); if (paint.a > 0.) c = mix(c, paint.rgb * (uSky * .9 + uKeyC * .35 * mix(.5, 1., sh)), paint.a); c += add * mix(.55, 1., sh); gl_FragColor = outc(c); }` });
  m.userData = { depth: new THREE.ShaderMaterial({ defines: D, uniforms, vertexShader: vs, fragmentShader: "void main(){ gl_FragColor = vec4(1.); }", side: THREE.DoubleSide }) }; return m;
}
// ---- geometry with bones and baked occlusion
// bind(p) -> [[bone, weight], ...]; ao = the distance function used to darken creases
function cooked(M, o = {}) {
  const n = M.count, bi = new Float32Array(n * 4), bw = new Float32Array(n * 4);
  for (let i = 0; i < n; i++) {
    const p = [M.p[3 * i], M.p[3 * i + 1], M.p[3 * i + 2]], N = [M.n[3 * i], M.n[3 * i + 1], M.n[3 * i + 2]];
    if (o.bind) { let L = o.bind(p).filter(q => q[1] > .001).sort((a, b) => b[1] - a[1]).slice(0, 4), s = L.reduce((a, q) => a + q[1], 0); L.forEach((q, k) => { bi[4 * i + k] = q[0]; bw[4 * i + k] = q[1] / s; }); }
    if (o.ao) { let a = 0; for (const [d, w] of [[7, .35], [18, .35], [40, .30]]) a += w * clamp(o.ao(p[0] + N[0] * d, p[1] + N[1] * d, p[2] + N[2] * d) / d); M.x[4 * i] *= lerp(o.aoMin ?? .3, 1, clamp(a * 1.05)); }
  }
  const G = new THREE.BufferGeometry(), a = (k, v, s) => G.setAttribute(k, new THREE.BufferAttribute(v instanceof Float32Array ? v : new Float32Array(v), s)); a("position", M.p, 3); a("normal", M.n, 3); a("color", M.c, 3); a("aux", M.x, 4); if (o.bind) { a("bi", bi, 4); a("bw", bw, 4); } G.setIndex(new THREE.BufferAttribute(new Uint32Array(M.i), 1)); return G;
}
// rounded box into a Mesher. c = centre, s = half sizes, r = corner radius, rot = [axis, degrees]
function rbox(M, c, s, r, color, o = {}) {
  const N = o.n || 3, first = M.count, q = []; r = Math.min(r, ...s); const tk = h => { const a = []; for (let i = 0; i <= N; i++) a.push([-(h - r), -Math.cos(i / N * Math.PI / 2)]); for (let i = 0; i <= N; i++) a.push([h - r, Math.sin(i / N * Math.PI / 2)]); return a; };
  const R = o.rot ? (p => { const [ax, d] = o.rot, C = Math.cos(d * RAD), S = Math.sin(d * RAD), i = (ax + 1) % 3, j = (ax + 2) % 3, z = [...p]; z[i] = p[i] * C - p[j] * S; z[j] = p[i] * S + p[j] * C; return z; }) : p => p;
  for (let ax = 0; ax < 3; ax++) for (const sg of [-1, 1]) { const i = (ax + 1) % 3, j = (ax + 2) % 3, A = tk(s[i]), B = tk(s[j]), f0 = M.count;
    // each face covers its flat part and half of every rounded edge
    for (const [ca, da0] of A) for (const [cb, db0] of B) { const lim = Math.SQRT1_2, da = clamp(da0, -lim, lim) , db = clamp(db0, -lim, lim), d = [0, 0, 0]; d[i] = da; d[j] = db; d[ax] = sg * Math.sqrt(Math.max(.0, 1 - Math.min(.98, da * da + db * db))); const n = V.norm(d), p = [0, 0, 0]; p[i] = ca; p[j] = cb; p[ax] = sg * (s[ax] - r); const w = V.add(c, R(V.add(p, V.mul(n, r)))); M.vert(w, R(n), rgb(typeof color === "function" ? color(w) : color), undefined, o.x || [1, 0, 0, 0]); }
    const L = B.length; for (let a = 0; a < A.length - 1; a++) for (let b = 0; b < L - 1; b++) { const u = f0 + a * L + b; sg > 0 ? M.i.push(u, u + L, u + 1, u + 1, u + L, u + L + 1) : M.i.push(u, u + 1, u + L, u + 1, u + L + 1, u + L); } }
  return M;
}
// flat grid: o = origin, a and b = edge vectors. The normal is a x b
function plane3(M, o, a, b, color, na = 1, nb = 1, x = [1, 0, 0, 0]) { const n = V.norm(V.cross(a, b)), f = M.count; for (let i = 0; i <= na; i++) for (let j = 0; j <= nb; j++) { const p = V.add(o, V.add(V.mul(a, i / na), V.mul(b, j / nb))); M.vert(p, n, rgb(typeof color === "function" ? color(p) : color), undefined, x); } for (let i = 0; i < na; i++) for (let j = 0; j < nb; j++) { const u = f + i * (nb + 1) + j; M.i.push(u, u + nb + 1, u + 1, u + 1, u + nb + 1, u + nb + 2); } return M; }

// ---- the stage: stage3d() + shadow map + ambient occlusion
function toonStage(o = {}) {
  const st = stage3d({ fov: 30, far: 9000, ...o }), R = st.R, SZ = o.shadow || 1536, sm = new THREE.WebGLRenderTarget(SZ, SZ, { depthBuffer: true, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); sm.depthTexture = new THREE.DepthTexture(SZ, SZ, THREE.UnsignedIntType);
  const sc = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 6000); UW.uSM.value = sm.depthTexture; UW.uSR.value = 1 / SZ; st.sun = { at: [0, 500, 0], half: 1200, soft: 13 };            // soft = blur radius in world units
  const aoT = [st.rt(2), st.rt(2)], AO = st.fx(`uniform sampler2D z; uniform vec2 px, tn; uniform float near, far, rad; float D(vec2 u){ float d = texture2D(z, u).r; return near * far / (far - d * (far - near)); } vec3 P(vec2 u){ return vec3((u * 2. - 1. + px) * tn, 1.) * D(u); }
    void main(){ vec3 p = P(q); if (p.z > 6500.) { gl_FragColor = vec4(1.); return; } vec2 e = vec2(1. / 540., 1. / 960.); vec3 a = P(q + vec2(e.x, 0.)) - p, a2 = p - P(q - vec2(e.x, 0.)), b = P(q + vec2(0., e.y)) - p, b2 = p - P(q - vec2(0., e.y)); if (abs(a2.z) < abs(a.z)) a = a2; if (abs(b2.z) < abs(b.z)) b = b2; vec3 n = normalize(cross(b, a)); if (n.z > 0.) n = -n;
      float ph = fract(52.9829189 * fract(dot(floor(gl_FragCoord.xy), vec2(.06711056, .00583715)))) * 6.2832, o = 0.; for (int i = 0; i < 12; i++) { float r = (float(i) + .5) / 12., t = float(i) * 2.399963 + ph; vec2 u = q + vec2(cos(t), sin(t)) * r * rad / p.z / tn * .5; vec3 v = P(u) - p; float l = length(v); o += clamp(dot(v, n) / l - .12, 0., 1.) * smoothstep(rad * 1.6, rad * .4, l); } gl_FragColor = vec4(vec3(clamp(1. - o / 12. * 2.1, 0., 1.)), 1.); }`, { z: { value: st.main.depthTexture }, px: { value: new THREE.Vector2() }, tn: { value: new THREE.Vector2() }, near: { value: st.cam.near }, far: { value: st.cam.far }, rad: { value: 60 } });
  const BL = st.fx("uniform sampler2D a; uniform vec2 s; void main(){ float c = 0.; for (int i = -2; i < 3; i++) for (int j = -2; j < 3; j++) c += texture2D(a, q + vec2(float(i), float(j)) * s).r; gl_FragColor = vec4(vec3(c / 25.), 1.); }", { a: { value: aoT[0].texture }, s: { value: new THREE.Vector2(1 / aoT[0].width, 1 / aoT[0].height) } });
  st.comp.o.value = aoT[1].texture; st.toon = true; st.comp.vig.value = .2; st.comp.bloom.value = .22; const e = new THREE.Vector3(), swap = [];
  st.before = () => { if (!st.toon) return; const { at, half, soft } = st.sun, k = UW.uKey.value; sc.left = sc.bottom = -half; sc.right = sc.top = half; sc.near = 1; sc.far = half * 3 + 1500; sc.updateProjectionMatrix(); const d = sc.far * .5; sc.position.set(at[0] + k.x * d, at[1] + k.y * d, at[2] + k.z * d); sc.up.set(0, 1, 0); sc.lookAt(at[0], at[1], at[2]); sc.updateMatrixWorld(true); UW.uSV.value.multiplyMatrices(sc.projectionMatrix, sc.matrixWorldInverse); UW.uSoft.value = soft / (2 * half) * SZ; UW.uBias.value = Math.max(5, half * .009) / (sc.far - 1);
    swap.length = 0; st.scene.traverse(m => { if (!m.isMesh && !m.isPoints) return; const dm = m.material.userData && m.material.userData.depth; swap.push([m, m.material, m.visible]); if (dm && !m.userData.noCast) m.material = dm; else m.visible = false; }); R.setRenderTarget(sm); R.clear(); R.render(st.scene, sc); swap.forEach(([m, a, b]) => { m.material = a; m.visible = b; }); };
  st.after = () => { st.comp.aoK.value = st.toon ? (o.ao ?? .85) : 0; if (!st.toon) return; const tn = Math.tan(st.Q.fov * RAD / 2); AO.uniforms.tn.value.set(tn * W / H, tn); AO.uniforms.px.value.set(0, 0); st.pass(AO, aoT[0]); st.pass(BL, aoT[1]); };
  return st;
}
