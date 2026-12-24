// tools/stage 4/4: captions drawn in the picture. Every shot can place them somewhere else, and draw order lets a character stand in front.
const FONT = "'Stage Inter', Inter, sans-serif";
// words of every beat with their time (share of the beat's characters)
const WORDS = {};
SCRIPT.scenes.forEach(sc => { const T = TL.scenes.find(s => s.id === sc.id); sc.beats.forEach((txt, b) => { const w = txt.split(" "), n = w.reduce((s, x) => s + x.length + 1, 0), B = T.beats[b]; let u = 0; WORDS[sc.id + b] = w.map(x => { const t = T.start + B.start + (B.end - B.start) * u / n; u += x.length + 1; return { x, t }; }); }); });
const wordAt = (id, frag) => WORDS[id].find(w => w.x.toLowerCase().includes(frag)).t;       // time an event is spoken
// say(T, "door0", lines, {x, y, size, align, from, to, keys, base, all, part: [i, j] to show only some words})   lines = words per line, e.g. [2, 2]
function say(T, id, lines, o) {
  const ws = o.part ? WORDS[id].slice(...o.part) : WORDS[id], from = o.from ?? ws[0].t - .06, to = o.to; if (T < from || T >= to) return;
  const size = o.size || 84, al = o.align || "center", out = 1 - seg(T, to - .14, to), lh = size * (o.lh || 1.08); let i = 0;
  g.save(); g.textBaseline = "alphabetic"; g.textAlign = "left"; g.globalAlpha = out;
  lines.forEach((n, li) => {
    const row = ws.slice(i, i + n); i += n; g.font = `900 ${size}px ${FONT}`; const sp = size * .29, wd = row.map(w => g.measureText(w.x).width), tw = wd.reduce((a, b) => a + b, 0) + sp * (n - 1);
    let x = al === "center" ? o.x - tw / 2 : al === "right" ? o.x - tw : o.x; const y = o.y + li * lh;
    row.forEach((w, k) => {
      const u = o.all ? 1 : seg(T, w.t - .05, w.t + .2, "back"), key = (o.keys || []).some(q => w.x.toLowerCase().startsWith(q)), on = T >= w.t - .02; if (u > 0) {
        g.save(); g.globalAlpha = out * clamp(u * 2); g.translate(x + wd[k] / 2, y + (1 - u) * 34); const sc = .8 + .2 * u + (key ? .07 * hit(T, w.t, 6) : 0); g.scale(sc, sc);
        g.shadowColor = o.shadow || "rgba(24,8,52,.75)"; g.shadowBlur = size * .28; g.shadowOffsetY = size * .05; g.lineJoin = "round"; g.lineWidth = size * .09; g.strokeStyle = o.edge || "rgba(35,14,72,.85)"; g.strokeText(w.x, -wd[k] / 2, 0); g.shadowColor = "transparent";
        g.fillStyle = key && on ? (o.accent || "#d9ff5b") : (o.base || "#fffaf0"); g.fillText(w.x, -wd[k] / 2, 0); g.restore(); }
      x += wd[k] + sp; });
  });
  g.restore();
}
// a label pinned to a thing: dot on the thing, a drawn-on leader line, 1-3 words
function label(T, s, px, py, tx, ty, from, to, o = {}) {
  const u = seg(T, from, from + .35, "out"), a = 1 - seg(T, to - .18, to); if (u <= 0 || a <= 0) return; const c = o.c || "#d9ff5b", size = o.size || 46;
  g.save(); g.globalAlpha = a; g.shadowColor = "rgba(15,5,40,.8)"; g.shadowBlur = 14; stroke([[px, py], [lerp(px, tx, u), lerp(py, ty, u)]], c, 6); g.fillStyle = c; g.beginPath(); g.arc(px, py, 11 * EASE.back(u), 0, TAU); g.fill();
  g.globalAlpha = a * seg(T, from + .2, from + .4); g.font = `800 ${size}px ${FONT}`; g.textBaseline = "middle"; g.textAlign = o.align || "center"; g.fillStyle = "#fffaf0"; g.lineWidth = 9; g.lineJoin = "round"; g.strokeStyle = "rgba(24,8,52,.85)"; const oy = o.oy ?? (ty < py ? -34 : 34); g.strokeText(s, tx + (o.ox || 0), ty + oy); g.fillText(s, tx + (o.ox || 0), ty + oy); g.restore();
}
// the small series tag
function seriesTag(name, n, x, y, u, c = "#d9ff5b") { if (u <= .01) return; g.save(); g.globalAlpha = clamp(u); g.translate(x, y - (1 - u) * 40); g.font = `800 40px ${FONT}`; g.textBaseline = "middle"; const w = g.measureText(name).width; g.shadowColor = "rgba(24,8,52,.5)"; g.shadowBlur = 18; g.fillStyle = c; g.beginPath(); g.roundRect(0, -34, w + 118, 68, 34); g.fill(); g.shadowColor = "transparent"; g.fillStyle = "#2a1250"; g.beginPath(); g.arc(36, 0, 26, 0, TAU); g.fill(); g.fillText(name, 76, 2); g.fillStyle = c; g.textAlign = "center"; g.fillText(n, 36, 2); g.restore(); }
