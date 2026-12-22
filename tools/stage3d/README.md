# tools/stage3d: real 3D shots inside a tools/stage Short (Three.js, software WebGL)

First used for the cutaway in `ep74/`. Each 3D frame is a pure function of the time `T`, is drawn on an offscreen WebGL canvas and copied into the 2D picture, so captions, labels and cuts from `tools/stage` stay on top.

| File | Gives you |
|---|---|
| `vendor/` | `three.min.js` (three 0.188.0 from npm, MIT, only the exports in `entry.js`); `vendor.sh` rebuilds it. No CDN |
| `1-geo.js` | `Mesher`: `tube()`, `ball()` (displaced sphere), `sdf()` (melts shapes into one skin), `mirror()` |
| `2-mat.js` | `MAT3.muscle / brain / solid / glass / nerve / depth` with a soft key light and two-sided rim; `U3` shared uniforms (signal timing, muscle glow, arm pose) |
| `3-stage.js` | `stage3d()`: camera `look()`, `project()` for labels, bloom, depth of field, scan-bar wipe; `backdrop3()`, `dust3()` |
| `4-body.js` | `body3()`: see-through person, skeleton, muscles, brain, nerves, in the units of the 2D rig; `pose3(hero(T))` copies the 2D arm pose |
| `5-toon.js` | the soft-cartoon look for whole scenes: `toonStage()` (stage3d + one soft shadow map + ambient occlusion), `toonMat(kind)` (skin, face, eye, hair, knit, cloth, fur, wall, floor, soft, glossy, glow), `cooked()` (bones + baked crease shading), `rbox()`, `plane3()` |
| `6-people.js` | `person(st, LOOK3.mai / otis / lena / ken)` then `.pose({...})`: arms (`a` raise, `e` elbow, `w` wrist, `f` swing), feet reached by two-bone legs (`feet: {R: [forward, lift, toe]}`), spine, head, fingers, face (gaze, lids, brows, mouth, blush, puff); `gait()` planted walk; `xray3()` the same person as glass with the anatomy inside |
| `7-room.js` | `room3(st)`: wall with an open doorway, sunny room behind, pictures, plants, rug |
| `8-cat.js` | `cat3(st, LOOKC.ginger).pose({...})`: sitting cat, head, lids, slit pupils, ears, 8-bone tail |
| `build.js` | bundles all of it into `stage3d.js` and adds the scripts to `index.html` |

Build: `node ../tools/stage/build.js && node ../tools/stage3d/build.js cutaway3d.js`, then `sheet.js`, `npx hyperframes check`, `render`, `encode.sh` as usual. Running only the first command gives the 2D version back. See `ep74/cutaway3d.js` for a shot and the `C3` lines in `ep74/scenes.js` for the hooks.

Speed (no GPU, 1080x1920, 4x anti-aliasing): about 0.7 s per 3D frame against 0.13 s per 2D frame, so a 30 s Short with 15 s of 3D takes about 6 minutes. `window.STAGE3D_QUALITY = { scale: .75, samples: 2 }` before `stage3d.js` lowers the quality for drafts.

Tips: start the 3D camera on the 2D camera and leave it only after the wipe; keep large areas from flashing more than 3 times a second (only the small nerve pulses blink); colours are plain sRGB, not linear. Limits of `4-body.js` on its own: arms are the only posed joints, no cast shadows; the anatomy is schematic (branches of the nerve run on the muscle, not under it).

## A whole Short in 3D (`ep74-3d/`)

`scenes.js` holds one `hero(T)` pose, one camera track per shot (`[x, y, z, picture pixels per unit, yaw, pitch, roll]`) and the 2D text on top. Set `st.sun = { at, half, soft }` per shot: a smaller `half` gives sharper shadows in close-ups. `st.toon = false` switches shadows and AO off for the glass cutaway. Build with `node ../tools/stage/build.js && node ../tools/stage3d/build.js` (no extra files). About 0.9-1 s per frame, meshes and shaders take a few seconds per page load; `hyperframes check` needs about 2-3 minutes.

New person: add an entry to `LOOK3` (colours + a hair style; a new style is one distance function in `HAIR`). New prop: `rbox` / `tube` / `ball` into a `Mesher`, material `soft`. Limits: hair and clothes are rigid shells (no cloth or hair motion), the mouth is painted on the face (fine from the front and three-quarter view, not in profile), fingers curl together, the cat only sits.
