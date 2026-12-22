// ep74 cutaway in 3D: brain -> nerve -> deltoid. Replaces only the x-ray part of scenes.js (NV .. FL + .62); same beats, captions and labels.
// The 3D camera starts exactly on the 2D camera (same figure units), leaves it once the scan bar has passed, and is back on it before the bar returns.
const cut3d = (() => {
  const st = stage3d(), B = body3(st); backdrop3(st); dust3(st, 110); st.comp.vig.value = .55;
  let K = null;
  const plan = () => {
    const near = tFire - .12, in0 = NV + .06, in1 = NV + .62, out0 = FL + .04, out1 = FL + .62;
    return { in0, in1, out0, out1,
      wipe: T => T < FL ? seg(T, in0, in1, "lin") : 1 - seg(T, out0, out1, "lin"),
      own: key([[in1 - .12, 0], [in1 + .55, 1, "soft"], [FL - .75, 1], [FL + .03, 0, "soft"]]),
      yaw: key([[in1 - .12, 0], [tStop + .55, -24, "soft"], [near - .15, 16, "io"], [near + .5, 40, "out"], [tWhy - .25, 56, "soft"], [tWhy + .55, 14, "io"], [FL - .75, -8, "soft"], [FL + .03, 0, "soft"]]),
      pitch: key([[in1 - .12, 0], [tStop + .55, 9, "soft"], [near + .2, 6, "io"], [tWhy - .25, 12, "soft"], [tWhy + .55, 2, "io"], [FL + .03, 0, "soft"]]),
      roll: key([[in1, 0], [tStop + .5, -3, "soft"], [near + .2, 4, "io"], [tWhy - .2, 2, "soft"], [tWhy + .5, -2, "io"], [FL, 0, "soft"]]),
      t: key([[in1, [10, 850, 0]], [tStop + .55, [18, 838, 0], "soft"], [near + .1, [98, 672, -4], "io"], [tWhy - .25, [92, 676, -4], "soft"], [tWhy + .55, [34, 790, 0], "io"], [FL, [24, 772, 0], "soft"]]),
      ppu: key([[in1, 2.7], [tStop + .55, 3.35, "soft"], [near + .1, 4.1, "io"], [tFire + .12, 4.45, "out"], [tWhy - .25, 4.15, "soft"], [tWhy + .55, 2.75, "io"], [FL, 2.45, "soft"]]) };
  };
  // signals leave the brain every 1/rate s; the last one leaves at tStop, the first new one just in time to reach the muscle on "shoulder"
  const beatAt = T => { const te = T - U3.uTravel.value, r = U3.uRate.value, on = Math.max(1 - seg(te, tStop - .02, tStop + .1), seg(te, tFire - U3.uTravel.value - .05, tFire - U3.uTravel.value + .06)), ph = ((te * r) % 1 + 1) % 1; return { on, kick: on * Math.exp(-ph * 3.2) }; };
  function set(T) {
    K = K || plan(); const h = hero(T), c = cam(T), w = K.own(T), b2 = [(c.x - h.x) / h.s, -((c.y - h.y) / h.s - h.bob), 0], hold = beatAt(T);
    // the glow stays nearly steady (a contraction is steady, and a big area flashing at 4.5 Hz is a photosensitivity risk); only the small nerve pulses blink
    pose3(h); U3.uT.value = T; U3.uE.value.set(tStop, tFire - U3.uTravel.value - .02, 1e4, 1e4);
    U3.uFire.value = .36 * hold.on + .16 * hold.kick; U3.uSwell.value = .36 * hold.on + .20 * hold.kick;
    const phB = ((T * U3.uRate.value) % 1 + 1) % 1, onB = Math.max(1 - seg(T, tStop - .05, tStop + .12), seg(T, tFire - U3.uTravel.value - .1, tFire - U3.uTravel.value)), why = seg(T, tWhy - .1, tWhy + .3); U3.uHot.value = onB * (.30 + .75 * Math.exp(-phB * 3)) * (1 + .5 * why);
    st.look({ t: V.mix(b2, K.t(T), w), ppu: Math.exp(lerp(Math.log(c.z * h.s), Math.log(K.ppu(T)), w)), yaw: K.yaw(T), pitch: K.pitch(T), roll: (c.r || 0) * (1 - w) + K.roll(T) * w, sx: c.sx, sy: c.sy });
    st.comp.range.value = lerp(420, 150, w * seg(st.dist, 1500, 700)); st.comp.wipe.value = K.wipe(T);
  }
  // shader warm-up while the page loads, so no rendered frame pays for it
  st.look({ t: [0, 700, 0], ppu: 2 }); st.render();
  return {
    on: T => (K = K || plan()) && T > K.in0 && T < K.out1, full: T => T >= K.in1 && T <= K.out0,
    draw: T => { set(T); st.draw(); },
    // screen position of a body point after draw(T)
    at: p => st.project(p), st, B,
    muscle: () => { const p = psiPt(52, 34, 32 * RAD), a = U3.uPR.value.x, x = p[0] - RIG3.S[0], y = p[1] - RIG3.S[1]; return st.project([RIG3.S[0] + x * Math.cos(a) - y * Math.sin(a), RIG3.S[1] + x * Math.sin(a) + y * Math.cos(a), p[2]]); },
  };
})();
