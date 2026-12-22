// 5 s test: a 3D cat sits, turns its head, blinks slowly and swishes its tail. No sound, no text.
const st = toonStage(), RM = room3(st), CT = cat3(st, LOOKC.ginger), DU = dust3(st, 50, [900, 900, 700], [0, 420, 500]); DU.material.uniforms.uA = { value: .3 };
const yaw = key([[0, -26], [.7, -26], [1.35, 14, "io"], [3.7, 12, "soft"], [4.5, 34, "io"], [5, 35]]), lid = key([[0, 1.02], [1.75, 1.02], [2.25, 0, "io"], [2.7, 0], [3.3, 1.02, "io"], [5, 1.02]]), gx = key([[0, -.8], [.55, -.8], [.72, .9, "out"], [1.3, .3, "soft"], [3.55, .3], [3.7, 1, "out"], [4.5, .5, "soft"]]);
const swish = (T, i) => { const p = T * 2.6 - i * .42; return [(5 + i * 1.2) * Math.sin(p) + (i > 5 ? 6 * Math.sin(p * 2) : 0), i < 6 ? 0 : 7 + 6 * Math.sin(p - .6)]; };
const flick = (T, t) => 16 * pulse(T, t, .16) + 9 * pulse(T, t + .22, .14), C = key([[0, [0, 285, 520, Math.log(2.0), 24, 9]], [5, [0, 330, 520, Math.log(2.55), 6, 5], "soft"]]);
function renderFrame(T) {
  g.setTransform(1, 0, 0, 1, 0, 0); UW.uTime.value = T; U3.uT.value = T; const l = lid(T), v = C(T);
  CT.pose({ z: 520, ry: 10, headYaw: yaw(T), headPitch: 3 * seg(T, 1.7, 2.3) * (1 - seg(T, 2.8, 3.4)) - 2, headTilt: key([[0, 4], [1.35, -5, "io"], [2.3, -8, "soft"], [3.6, -4, "soft"], [4.5, 6, "io"]])(T), breath: Math.sin(T * 2.5), lid: l, low: .28 * (1 - l / 1.02), gx: gx(T), gy: .05, slit: .72 + .08 * Math.sin(T * .9), ear: [flick(T, 3.6), flick(T, .5) + 8 * seg(T, 1.6, 2.2) * (1 - seg(T, 2.9, 3.4))], lean: yaw(T) * -.06, tail: i => swish(T, i) });
  st.look({ t: v.slice(0, 3), ppu: Math.exp(v[3]), yaw: v[4], pitch: v[5] }); st.sun = { at: [0, 280, 500], half: 640, soft: 9 }; st.comp.range.value = 330; st.draw();
}
