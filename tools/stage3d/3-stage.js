// tools/stage3d 3/4: one WebGL picture per call, a pure function of the uniforms you set. Bloom, depth of field and grade are done here, then the
// canvas is drawn into the 2D picture, so captions, labels and wipes from tools/stage keep working on top.
THREE.ColorManagement.enabled = false;
function stage3d(o = {}) {
  const Q = Object.assign({ scale: 1, samples: 4, fov: 34 }, o, window.STAGE3D_QUALITY || {}), w = Math.round(W * Q.scale), h = Math.round(H * Q.scale), gc = document.createElement("canvas"), R = new THREE.WebGLRenderer({ canvas: gc, alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true, powerPreference: "high-performance" });
  R.setPixelRatio(1); R.setSize(w, h, false); R.outputColorSpace = THREE.LinearSRGBColorSpace; R.toneMapping = THREE.NoToneMapping; R.autoClear = false;
  const rt = (d, s = 0, z = false) => { const t = new THREE.WebGLRenderTarget(Math.ceil(w / d), Math.ceil(h / d), { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, samples: s, depthBuffer: z }); if (z) { t.depthTexture = new THREE.DepthTexture(w, h, THREE.UnsignedIntType); } return t; };
  const main = rt(1, Q.samples, true), A = [rt(4), rt(4)], B = [rt(8), rt(8)], C = [rt(24), rt(24)], scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(Q.fov, W / H, 40, Q.far || 6000);
  const qs = new THREE.Scene(), qc = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1), quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; qs.add(quad);
  const fx = (frag, u) => new THREE.ShaderMaterial({ uniforms: u, depthTest: false, depthWrite: false, blending: THREE.NoBlending, vertexShader: "varying vec2 q; void main(){ q = uv; gl_Position = vec4(position.xy, 0., 1.); }", fragmentShader: `varying vec2 q; ${frag}` });
  const down = fx("uniform sampler2D a; uniform vec2 s; uniform float cut; void main(){ vec3 c = vec3(0.); for (int i = 0; i < 4; i++) for (int j = 0; j < 4; j++) c += min(texture2D(a, q + (vec2(float(i), float(j)) - 1.5) * s).rgb, vec3(3.)); c /= 16.; float l = max(c.r, max(c.g, c.b)); gl_FragColor = vec4(cut > 0. ? c * smoothstep(cut, cut + .5, l) : c, 1.); }", { a: { value: null }, s: { value: new THREE.Vector2() }, cut: { value: 0 } });
  const blur = fx("uniform sampler2D a; uniform vec2 s; void main(){ vec3 c = texture2D(a, q).rgb * .1964826; vec2 o1 = s * 1.4117647, o2 = s * 3.2941176, o3 = s * 5.1764706; c += (texture2D(a, q + o1).rgb + texture2D(a, q - o1).rgb) * .2969069 + (texture2D(a, q + o2).rgb + texture2D(a, q - o2).rgb) * .0944704 + (texture2D(a, q + o3).rgb + texture2D(a, q - o3).rgb) * .0103814; gl_FragColor = vec4(c, 1.); }", { a: { value: null }, s: { value: new THREE.Vector2() } });
  // u.wipe: 0 = nothing shown, 1 = all; the edge is a scanning light bar that travels from the top down
  const comp = fx(`uniform sampler2D a, b, c, e, z, o; uniform vec3 aoC; uniform float aoK, sat; uniform float near, far, focus, range, bloom, wipe, up, vig; uniform vec3 bar;
    void main(){ float zd = texture2D(z, q).r, d = near * far / (far - zd * (far - near)), k = clamp((abs(d - focus) - range * .45) / range, 0., 1.); vec3 s = mix(texture2D(a, q).rgb, texture2D(b, q).rgb, k * k * (3. - 2. * k));
      if (aoK > 0.) s *= mix(vec3(1.), aoC, aoK * (1. - texture2D(o, q).r));
      s += texture2D(c, q).rgb * bloom + texture2D(e, q).rgb * bloom * .85; s = mix(s, .72 + .28 * (1. - exp(-(s - .72) / .28)), step(.72, s)); vec2 p = (q - vec2(.5, .53)) * vec2(.95, 1.05); s *= 1. - vig * smoothstep(.22, .78, length(p)) ; s = mix(vec3(dot(s, vec3(.3, .55, .15))), s, sat);
      float y = 1. - q.y, ed = -.08 + 1.16 * wipe, al = wipe >= 1. ? 1. : wipe <= 0. ? 0. : 1. - smoothstep(ed - .035, ed + .005, y), g = wipe >= 1. || wipe <= 0. ? 0. : exp(-pow((y - ed) / .0035, 2.)) + .38 * exp(-pow((y - ed) / .03, 2.)); gl_FragColor = vec4(s * al + bar * g, clamp(al + g * .25, 0., 1.)); }`,
    { o: { value: null }, aoK: { value: 0 }, aoC: { value: new THREE.Vector3(.38, .2, .42) }, sat: { value: 1.06 }, a: { value: main.texture }, b: { value: A[0].texture }, c: { value: B[0].texture }, e: { value: C[0].texture }, z: { value: main.depthTexture }, near: { value: cam.near }, far: { value: cam.far }, focus: { value: 1000 }, range: { value: 260 }, bloom: { value: .5 }, wipe: { value: 1 }, up: { value: 0 }, vig: { value: .5 }, bar: { value: new THREE.Vector3(...rgb("#d9ff5b")) } });
  const pass = (m, to) => { quad.material = m; R.setRenderTarget(to); R.render(qs, qc); }, soften = (T, src, sw, sh, cut) => { down.uniforms.a.value = src; down.uniforms.s.value.set(1 / sw, 1 / sh); down.uniforms.cut.value = cut; pass(down, T[0]); for (const [i, x, y] of [[0, 1, 0], [1, 0, 1]]) { blur.uniforms.a.value = T[i].texture; blur.uniforms.s.value.set(x / T[0].width, y / T[0].height); pass(blur, T[1 - i]); } };
  const tan = Math.tan(Q.fov * RAD / 2), st = {
    canvas: gc, scene, cam, comp: comp.uniforms, R, Q, main, fx, pass, rt, w, h, before: null, after: null,          // before / after(): extra passes around the main one (5-toon.js uses them for shadows and ambient occlusion)
    // ppu = picture pixels per unit at the target; yaw > 0 swings the camera to the right (you see more of the frame-right side), pitch > 0 lifts it
    look({ t, ppu, yaw = 0, pitch = 0, roll = 0, sx = 0, sy = 0 }) {
      const d = H / ppu / 2 / tan, cy = Math.cos(yaw * RAD), a = [Math.sin(yaw * RAD) * Math.cos(pitch * RAD), Math.sin(pitch * RAD), cy * Math.cos(pitch * RAD)]; cam.up.set(0, 1, 0); cam.position.set(t[0] + a[0] * d, t[1] + a[1] * d, t[2] + a[2] * d); cam.lookAt(t[0], t[1], t[2]); cam.rotateZ(roll * RAD);
      cam.setViewOffset(W, H, -sx, -sy, W, H); cam.updateMatrixWorld(true); st.dist = d; U3.uPx.value = h / 2 / tan; comp.uniforms.focus.value = d; U3.uFoc.value = d; return d;
    },
    project(p) { const v = new THREE.Vector3(...p).project(cam); return [(v.x + 1) * W / 2, (1 - v.y) * H / 2]; },
    render() { if (st.before) st.before(); R.setRenderTarget(main); R.setClearColor(0x0c0826, 1); R.clear(); R.render(scene, cam); if (st.after) st.after(); soften(A, main.texture, w, h, 0); soften(B, main.texture, w * .5, h * .5, .78); soften(C, B[0].texture, B[0].width, B[0].height, 0); pass(comp, null); return gc; },
    // draws the finished frame into the current 2D canvas (screen units)
    draw() { st.render(); g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingQuality = "high"; g.drawImage(gc, 0, 0, W, H); g.restore(); },
    add(m, order = 0) { m.renderOrder = order; m.frustumCulled = false; scene.add(m); return m; },
  };
  return st;
}
// a dark room with one soft doorway of light, far out of focus: gives the orbit something to slide against
function backdrop3(st, o = {}) {
  const m = new THREE.ShaderMaterial({ uniforms: { ...U3, uD: { value: new THREE.Vector4(...(o.door || [0, 565, 230, 565])) } }, depthWrite: true, vertexShader: "varying vec2 p; void main(){ p = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }",
    fragmentShader: `varying vec2 p; uniform vec4 uD; uniform float uT; float n1(vec2 x){ return fract(sin(dot(x, vec2(12.9898, 78.233))) * 43758.5453); }
    void main(){ vec2 e = abs(p - uD.xy) - uD.zw; float d = length(max(e, 0.)) + min(max(e.x, e.y), 0.), in1 = 1. - smoothstep(-230., 170., d); vec3 c = mix(vec3(.035, .022, .13), vec3(.115, .062, .33), smoothstep(-300., 1500., p.y)); c += vec3(.07, .10, .40) * exp(-pow(length((p - vec2(380., 820.)) / vec2(620., 760.)), 2.)) * .75;
      vec3 w = mix(vec3(.30, .07, .22), vec3(.56, .23, .27), smoothstep(150., 1150., p.y)); c = mix(c, w, in1 * .62); c += vec3(.50, .16, .34) * exp(-max(d, 0.) / 240.) * .16; c *= .93 + .07 * step(.5, fract(p.x / 210.)); c += (n1(gl_FragCoord.xy) - .5) * .012; gl_FragColor = vec4(c, 1.); }` });
  const q = new THREE.Mesh(new THREE.PlaneGeometry(9000, 7000), m); q.position.set(0, 0, o.z ?? -520); return st.add(q, -10);
}
// dust in the light: soft discs that grow and fade when they are out of focus
function dust3(st, n = 90, box = [900, 900, 900], c = [0, 720, 60]) {
  const P = [], S = []; for (let i = 0; i < n; i++) { P.push(...[0, 1, 2].map(k => c[k] + (hash(i, k + 1) - .5) * box[k])); S.push(1.6 + 3 * hash(i, 7) ** 3, hash(i, 8), hash(i, 9)); }
  const G = new THREE.BufferGeometry(); G.setAttribute("position", new THREE.BufferAttribute(new Float32Array(P), 3)); G.setAttribute("s", new THREE.BufferAttribute(new Float32Array(S), 3));
  const m = new THREE.ShaderMaterial({ uniforms: { ...U3, uF: st.comp.focus, uA: { value: .8 } }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: "attribute vec3 s; uniform float uT, uPx, uF; varying float a; varying vec3 c; void main(){ vec3 p = position + vec3(sin(uT * .5 + s.y * 40.) * 14., mod(uT * (9. + 14. * s.z) + s.y * 60., 120.) - 60., cos(uT * .4 + s.z * 30.) * 14.); vec4 v = modelViewMatrix * vec4(p, 1.); float d = -v.z, k = abs(d - uF) / uF, r = s.x * (1. + 7. * k); a = (.55 + .45 * sin(uT * 1.7 + s.y * 20.)) / (1. + 16. * k * k * 3.) * smoothstep(90., 260., d); c = mix(vec3(.55, .72, 1.), vec3(1., .80, .62), step(.6, s.z)); gl_PointSize = min(150., 2. * r * uPx / d); gl_Position = projectionMatrix * v; }", fragmentShader: "varying float a; varying vec3 c; uniform float uA; void main(){ float r = length(gl_PointCoord - .5) * 2.; gl_FragColor = vec4(c * a * uA * (1. - smoothstep(.45, 1., r)), 1.); }" });
  return st.add(new THREE.Points(G, m), 50);
}
