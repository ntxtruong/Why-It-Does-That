// tools/stage3d 2/4: shaders. Colours are authored in sRGB and stay there (no linear workflow), so they match the 2D palette.
// Lights live in view space: soft key from the upper left, cool fill, and a two-sided rim, so the look holds while the camera orbits.
const RIG3 = { a0: 45, S: [84, 724], up: 162, fore: 142 };                                  // rest pose: arms at 45 degrees, straight
RIG3.dir = [Math.sin(RIG3.a0 * RAD), -Math.cos(RIG3.a0 * RAD)]; RIG3.E = RIG3.S.map((v, i) => v + RIG3.dir[i] * RIG3.up); RIG3.W = RIG3.E.map((v, i) => v + RIG3.dir[i] * RIG3.fore);
const U3 = { uT: { value: 0 }, uPR: { value: new THREE.Vector3() }, uPL: { value: new THREE.Vector3() }, uSwell: { value: 0 }, uFire: { value: 0 }, uHot: { value: 0 }, uHotP: { value: new THREE.Vector3(36, 952, 14) }, uHotR: { value: 900 }, uFoc: { value: 1000 }, uShrug: { value: 0 }, uHead: { value: new THREE.Vector3() }, uE: { value: new THREE.Vector4(-9, -9, -9, -9) }, uTravel: { value: .45 }, uRate: { value: 4.5 }, uPulseW: { value: .009 }, uIdle: { value: .3 }, uPx: { value: 1 } };
const G_POSE = `
attribute vec3 color; attribute vec3 skinw; attribute vec4 aux; uniform vec3 uPR, uPL, uHead; uniform float uSwell, uShrug;
varying vec3 vN, vV, vC, vP; varying vec4 vX;
void rot2(inout vec2 p, vec2 c, float a){ float s = sin(a), k = cos(a); p -= c; p = vec2(k*p.x - s*p.y, s*p.x + k*p.y) + c; }
void bend(inout vec3 p, inout vec3 n, vec3 w){
  float sd = p.x < 0. ? -1. : 1.; vec3 a = (sd > 0. ? uPR : uPL) * w; p.x *= sd; n.x *= sd;
  rot2(p.xy, vec2(${RIG3.W.map(v => v.toFixed(3))}), a.z); rot2(p.xy, vec2(${RIG3.E.map(v => v.toFixed(3))}), a.y); rot2(p.xy, vec2(${RIG3.S.map(v => v.toFixed(3))}), a.x); rot2(n.xy, vec2(0.), a.x + a.y + a.z);
  p.y += uShrug * 26. * max(w.x, smoothstep(40., 90., p.x) * smoothstep(640., 720., p.y) * (1. - smoothstep(780., 800., p.y)));
  p.x *= sd; n.x *= sd; float h = smoothstep(770., 830., p.y); rot2(p.xy, vec2(0., 790.), uHead.x * h); p.x += uHead.y * h; p.y += uHead.z * h;
}`;
const G_VERT = `${G_POSE} void main(){ vec3 p = position + normal * aux.y * uSwell, n = normal; bend(p, n, skinw); vP = position; vC = color; vX = aux; vec4 v = modelViewMatrix * vec4(p, 1.); vV = v.xyz; vN = mat3(modelViewMatrix) * n; gl_Position = projectionMatrix * v; }`;
const G_LIGHT = `
uniform float uT, uFire, uHot, uFoc; float behind(float z){ return smoothstep(30., 230., -z - uFoc); }             // 0 at the focus, 1 well behind it: far parts sink into the dark
 varying vec3 vN, vV, vC, vP; varying vec4 vX;
const vec3 KEY = vec3(-.50, .68, .54), RIML = vec3(-.86, .30, -.42), RIMR = vec3(.88, .22, -.42);
float fres(vec3 n, vec3 v, float k){ return pow(1. - clamp(dot(n, v), 0., 1.), k); }`;
const mat3 = (frag, o = {}) => new THREE.ShaderMaterial({ uniforms: { ...U3, ...(o.u || {}) }, vertexShader: o.vert || G_VERT, fragmentShader: `${G_LIGHT} ${o.head || ""} void main(){ ${frag} }`, side: o.side ?? THREE.FrontSide, transparent: !!o.blend, depthWrite: o.dw ?? !o.blend, depthTest: o.dt ?? true, blending: o.blend || THREE.NoBlending, ...(o.blend === THREE.CustomBlending ? { blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendEquation: THREE.AddEquation } : {}) });
// solid tissue: wrapped key light (light bleeds past the terminator, tinted), cool fill, wet highlight, warm and cool rim
const G_TISSUE = `vec3 n = normalize(vN), v = normalize(-vV); float d = dot(n, KEY), wrap = clamp((d + .45) / 1.45, 0., 1.), ao = vX.x;
  vec3 c = vC * (vec3(.26, .20, .34) + vec3(1.0, .90, .80) * wrap * wrap + vec3(.10, .16, .34) * clamp(n.x * .6 + .3, 0., 1.)); c += vC * vec3(.55, .10, .12) * smoothstep(0., .35, wrap) * (1. - smoothstep(.25, .7, wrap)) * .5;
  c *= mix(vec3(.34, .22, .42), vec3(1.), ao);
  float s = pow(clamp(dot(n, normalize(KEY + v)), 0., 1.), 46.); c += vec3(1., .93, .86) * s * .42 * ao;
  float f = fres(n, v, 2.4); c += f * ao * (vec3(.50, .80, 1.25) * clamp(dot(n, RIMR) + .35, 0., 1.) + vec3(1.15, .62, .78) * clamp(dot(n, RIML) + .30, 0., 1.)) * 1.05;`;
const MAT3 = {
  // writes depth only, so the depth of field knows where the glass body is
  depth: () => { const m = mat3(`gl_FragColor = vec4(0.);`); m.colorWrite = false; m.transparent = true; return m; },
  // aux.y > 0 marks fibres that swell; they light up from inside with uFire
  muscle: () => mat3(`${G_TISSUE} float on = uFire * clamp(vX.y / 4., 0., 1.); float fc = clamp(dot(n, v), 0., 1.); c = c * (1. + .25 * on) + (vec3(1.0, .40, .10) * .26 + vC * .42) * on * fc * fc * ao; c = mix(c, vec3(.10, .07, .28), .72 * behind(vV.z)); gl_FragColor = vec4(c, 1.);`),
  // two motor areas on the cortex glow with uHot
  brain: () => mat3(`${G_TISSUE} vec3 q = vec3(abs(vP.x), vP.yz) - uHotP; float hot = exp(-dot(q, q) / uHotR); c += vec3(.80, .86, .22) * hot * uHot * (.25 + .8 * ao); c = mix(c, vec3(.10, .07, .28), .6 * behind(vV.z)); gl_FragColor = vec4(c, 1.);`, { head: "uniform vec3 uHotP; uniform float uHotR;" }),
  solid: () => mat3(`${G_TISSUE} c = mix(c, vec3(.10, .07, .28), .72 * behind(vV.z)); gl_FragColor = vec4(c, 1.);`),
  // x-ray glass: almost clear in the middle, bright at the edge. fill / edge = opacity of both, gain = edge light
  // o.vert = another vertex shader (skinned people)
  glass: (o = {}) => mat3(`vec3 n = normalize(vN), v = normalize(-vV); float f = pow(1. - abs(dot(n, v)), uK), d = clamp((dot(n, KEY) + .5) / 1.5, 0., 1.); vec3 e = uEdge * (.45 + .9 * clamp(dot(n, RIMR) + .35, 0., 1.)) + uWarm * clamp(dot(n, RIML) + .15, 0., 1.);
    float a = mix(uFill, uMax, f); gl_FragColor = vec4(vC * (.35 + .85 * d) * a + e * f * uGain, a * uOcc) * uShow * (1. - uDim * behind(vV.z));`, { head: "uniform vec3 uEdge, uWarm; uniform float uK, uFill, uMax, uGain, uOcc, uShow, uDim;", vert: o.vert, blend: THREE.CustomBlending, side: o.side, dw: false, dt: true, u: { uEdge: { value: new THREE.Vector3(...rgb(o.edge || "#7fd8ff")) }, uWarm: { value: new THREE.Vector3(...rgb(o.warm || "#ff9f8a")) }, uK: { value: o.k || 2.6 }, uFill: { value: o.fill ?? .10 }, uMax: { value: o.max ?? .5 }, uGain: { value: o.gain ?? 1 }, uOcc: { value: o.occ ?? .8 }, uShow: { value: 1 }, uDim: { value: o.dim ?? .7 } } }),
  // nerve: aux.z = place along the path (0 brain .. 1 muscle), aux.w = 1 carries signals. uE = (last pulse leaves the brain before x, first one again after y, ...)
  nerve: ghost => mat3(`vec3 n = normalize(vN), v = normalize(-vV); float te = uT - vX.z * uTravel, live = 1. - smoothstep(uE.x - .03, uE.x + .03, te) + smoothstep(uE.y - .03, uE.y + .03, te) * (1. - smoothstep(uE.z - .03, uE.z + .03, te));
    float ph = fract(te * uRate) / uRate, back = min(ph, 1. / uRate - ph), hd = exp(-back * back / (uPulseW * uPulseW)), tail = exp(-max(0., 1. / uRate - ph) * 22.) * .13; float sig = live * vX.w * (hd + tail); float d = clamp((dot(n, KEY) + .6) / 1.6, 0., 1.), f = fres(n, v, 2.2);
    vec3 c = vC * (.30 + .75 * d) * (.46 + .26 * max(live * vX.w, uIdle)) + vec3(.55, .85, 1.) * f * .35 + vec3(1., .86, .30) * live * vX.w * .16 + mix(vec3(.80, 1.05, .22), vec3(1.35, 1.5, .85), hd) * sig * 1.05; ${ghost ? "gl_FragColor = vec4(c * (.10 + .34 * sig + .08 * live * vX.w), 0.);" : "gl_FragColor = vec4(c, 1.);"}`,
    { head: "uniform vec4 uE; uniform float uTravel, uRate, uPulseW, uIdle;", ...(ghost ? { blend: THREE.CustomBlending, dt: false, dw: false } : {}) }),
};
