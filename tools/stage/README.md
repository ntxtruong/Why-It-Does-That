# tools/stage: a small 2.5D stage for Shorts (canvas, 1080x1920)

First used in `ep74/`. Everything is a pure function of the time `T`, so Hyperframes can seek it.

| File | Gives you |
|---|---|
| `1-core.js` | maths, `EASE` (`back`, `spring`, `antic`...), `key([[t, value, ease]...])(T)` keyframe tracks, `layer()` / `blit()` (pre-render static art once), `view(cam, depth, fn)` parallax camera, `alive()` hand-held drift and shake, `toScreen()` |
| `2-light.js` | `volume(path, colour, {th})` = form shadow + lit side + rim light on any `Path2D`; `setLight()`, `tube()` limbs, `pool()` contact shadows, `glow()`, `dust()`, `vignette()` |
| `3-rig.js` | `figure(pose, LOOKS.mai)`: jointed front-view person (4 looks: mai, otis, lena, ken), face controls, `blink()`, `footShadow()`, `jointWorld()` + `armOf()` to follow a joint with the camera; `look.x` 0..1 turns the body see-through and `pose.inside(J, hx, hy)` draws anatomy that follows the arm |
| `4-type.js` | `say()` word-by-word captions placed per shot, `label()`, `seriesTag()`, `wordAt(beat, "word")` = the time a word is spoken |
| `build.js` | bundles the files + `timeline.json` + `script.json` into `stage.js`, writes `index.html` |
| `sheet.js` | contact sheet in seconds: `node ../tools/stage/sheet.js out.jpg 0:28:.5 12 160` |

New episode: write `script.json`, copy `tts.py`, `encode.sh`, `nums.json`, `hyperframes.json` from `ep74/`, copy `node_modules/gsap/dist/gsap.min.js` in, run `python3 tts.py`, write `scenes.js` with a `renderFrame(T)`, `sfx.json` and `python3 ../tools/sfx.py`, then `node ../tools/stage/build.js`, `sheet.js`, `npx hyperframes check`, `render`, `encode.sh`.

Tips: one pose function and one camera function for the whole film (cuts are just jumps in the camera track); time events with `wordAt`, not round numbers; get secondary motion by sampling the pose slightly in the past. Limits: front view only, no walking cycle or profile, hands are side-on mittens with fingers (a hero hand needs its own drawing, see `closeup()` in `ep74/scenes.js`). Captions are canvas text, so `hyperframes check` does not measure their contrast or overflow: look at the sheet.

**Font (fixed at ep 81):** `build.js` embeds `inter-ascii.woff2` (Inter 100-900, printable ASCII, OFL) as "Stage Inter" and loads it before the first draw, so rendered frame 0 uses Inter. Episodes built before need a rebuild to get it; the "show frame 1 twice" repair is no longer needed. Characters outside ASCII still come from the page's Inter and could fall back in frame 0.
