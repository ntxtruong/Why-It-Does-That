// Fast contact sheet without the Hyperframes server. Run in an episode folder after build.js, with tools/env.sh sourced:
//   node ../tools/stage/sheet.js out.jpg 0,1.5,3 [columns=6] [thumb width=300]     or  a:b:step instead of the list
const pp = require("puppeteer-core"), fs = require("fs"), path = require("path");
(async () => {
  const [out, ts, cols = 6, tw = 300] = process.argv.slice(2), r = ts.split(":").map(Number), T = ts.includes(":") ? Array.from({ length: Math.floor((r[1] - r[0]) / r[2] + 1.001) }, (_, i) => +(r[0] + i * r[2]).toFixed(3)) : ts.split(",").map(Number);
  const b = await pp.launch({ executablePath: process.env.HYPERFRAMES_BROWSER_PATH, args: ["--no-sandbox", "--allow-file-access-from-files", ...(/stage3d\.js/.test(fs.readFileSync("index.html", "utf8")) ? ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] : [])] }), p = await b.newPage();
  p.on("pageerror", e => console.log("PAGE ERROR", e.message)); p.on("console", m => m.type() === "error" && !/favicon|ERR_FILE/.test(m.text()) && console.log(m.text()));
  await p.setViewport({ width: 1080, height: 1920 }); await p.goto("file://" + path.resolve("index.html")); await p.evaluate(() => document.fonts.ready);
  const url = await p.evaluate((T, cols, tw) => { const th = Math.round(tw * 16 / 9), c = document.createElement("canvas"); c.width = cols * tw; c.height = Math.ceil(T.length / cols) * th; const q = c.getContext("2d"); q.imageSmoothingQuality = "high"; const t0 = performance.now();
    T.forEach((t, i) => { renderFrame(t); const x = i % cols * tw, y = Math.floor(i / cols) * th; q.drawImage(document.getElementById("sim"), x, y, tw, th); if (tw >= 160) { q.fillStyle = "#000a"; q.fillRect(x, y + th - 22, 58, 22); q.fillStyle = "#fff"; q.font = "16px sans-serif"; q.fillText(t.toFixed(2), x + 5, y + th - 6); } }); console.log(performance.now() - t0); window.__ms = (performance.now() - t0) / T.length; return c.toDataURL("image/jpeg", .9); }, T, +cols, +tw);
  fs.writeFileSync(out, Buffer.from(url.split(",")[1], "base64")); console.log(out, T.length, "frames,", (await p.evaluate(() => __ms)).toFixed(0), "ms each"); await b.close();
})();
