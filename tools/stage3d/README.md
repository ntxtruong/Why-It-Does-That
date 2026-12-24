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
| `6-people.js` | v1: `person(st, LOOK3.mai / otis / lena / ken)` then `.pose({...})`: arms (`a` raise, `e` elbow, `w` wrist, `f` swing), feet reached by two-bone legs (`feet: {R: [forward, lift, toe]}`), spine, head, fingers, face (gaze, lids, brows, mouth, blush, puff); `gait()` planted walk; `xray3()` the same person as glass with the anatomy inside |
| `7-room.js` | `room3(st)`: wall with an open doorway, sunny room behind, pictures, plants, rug |
| `8-cat.js` | v1: `cat3(st, LOOKC.ginger).pose({...})`: sitting cat, head, lids, slit pupils, ears, 8-bone tail |
| `9-people3.js` | **use this for new people**: `personV3()`, `stroll()`, `idle3()` (see "People and cats v3") |
| `9-cat3.js` | **use this for new cats**: `catV3()`, `strollCat()` |
| `9-people2.js` | v2, also holds parts v3 uses (face mesh, lids, shoes, the other hair styles): `person2()`, `walk2()`, `stand2()`, `HANDS2` (see "People and cats v2") |
| `9-cat2.js` | v2: `cat2()`: one furry cat that sits, stands up, walks |
| `models/*.json` | clothes, trousers, shoe, hand made in Blender (packed vertices, weights, baked shading; 4.8 MB for v2, 4.8 MB for `v3_*`) |
| `blender/` | the scripts that make them: `sdf.py`, `clothes.py` (v2), `rig3.py` (v3) |
| `demo-v3/` | sample scene behind `media/rig-v3-demo.mp4`; `build.sh <empty folder>` |
| `demo/` | v2 sample scene behind `media/models-v2-demo.mp4`; `build.sh <empty folder>` |
| `build.js` | bundles all of it, and `models/`, into `stage3d.js` and adds the scripts to `index.html` |

Build: `node ../tools/stage/build.js && node ../tools/stage3d/build.js cutaway3d.js`, then `sheet.js`, `npx hyperframes check`, `render`, `encode.sh` as usual. Running only the first command gives the 2D version back. See `ep74/cutaway3d.js` for a shot and the `C3` lines in `ep74/scenes.js` for the hooks.

Speed (no GPU, 1080x1920, 4x anti-aliasing): about 0.7 s per 3D frame against 0.13 s per 2D frame, so a 30 s Short with 15 s of 3D takes about 6 minutes. `window.STAGE3D_QUALITY = { scale: .75, samples: 2 }` before `stage3d.js` lowers the quality for drafts.

Tips: start the 3D camera on the 2D camera and leave it only after the wipe; keep large areas from flashing more than 3 times a second (only the small nerve pulses blink); colours are plain sRGB, not linear. Limits of `4-body.js` on its own: arms are the only posed joints, no cast shadows; the anatomy is schematic (branches of the nerve run on the muscle, not under it).

## A whole Short in 3D (`ep74-3d/`)

`scenes.js` holds one `hero(T)` pose, one camera track per shot (`[x, y, z, picture pixels per unit, yaw, pitch, roll]`) and the 2D text on top. Set `st.sun = { at, half, soft }` per shot: a smaller `half` gives sharper shadows in close-ups. `st.toon = false` switches shadows and AO off for the glass cutaway. Build with `node ../tools/stage/build.js && node ../tools/stage3d/build.js` (no extra files). About 0.9-1 s per frame, meshes and shaders take a few seconds per page load; `hyperframes check` needs about 2-3 minutes.

New person: add an entry to `LOOK3` (colours + a hair style). New prop: `rbox` / `tube` / `ball` into a `Mesher`, material `soft`. `person` and `cat3` (v1) stay for old episodes only: rigid hair and clothes, painted mouth, sitting cat.

## People and cats v3 (2026-12-24)

```js
const MAI = personV3(st, LOOK3.mai), CAT = catV3(st, LOOKC.ginger);
const walk = stroll(t => ({ x: -400 + 300 * t, z: 300, ry: 90 }), { phase: .1 });   // where the body is and faces; the steps follow
MAI.poseAt(t => ({ ...walk(t), face: { smile: .4, lid: 1 } }), T);
CAT.poseAt(t => ({ ...strollCat(path)(t), sit: seg(t, 3, 4, "io") }), T);           // build strollCat(path) once, outside
```

Drop-in for v2: same pose keys, same api. Checked by swapping it into all of `ep74-3d/scenes.js`. What is different:

- **Skin**: one skeleton (pelvis, waist, chest, collar bones, head, limbs) drives curved limbs; the skin is relaxed every frame, so elbows, knees and shoulders have no crease or segment. The cat is one skin fitted on a distance field.
- **Always use `poseAt(hero, T)`**, not `pose()`: it reads the last 1.8 s of `hero` and adds easing, overlap (shoulder first, wrist last), overshoot, hair, cloth and tail springs. `hero` must be a pure function that also works for earlier times. Cuts need no clamping: a jump in the pose is detected and not blended over.
- **`stroll(path, { cadence, stand, phase, weight })`** plants the feet in the world, also when she stops or turns on the spot. Prefer it to `walk2`. **`idle3(T, w, amp)`** is standing: weight on one hip, breath, drift.
- New pose keys: `feetW` (world feet, made by `stroll`), arm `ik` 0..1 blends from the angle pose to the `to` / `toW` target, cat `paws` (made by `strollCat`). The cat's tail curls round the paws by itself when `sit` goes to 1.
- `face.strain` is now effort: eyes squeezed shut, teeth clenched, flush. Use `furrow` for a cross look.
- `catV3(st, look, { fur: 5 })` brings fur shells back (slower); the default is a smooth coat.
- `build.js` bundles only the models the scenes ask for (`person2(` or `personV3(` in the scene files).

Judge motion on strips of 10-15 frames a second, never on stills. Give a move about .1 s of anticipation and do not hold a pose completely still; `poseAt` does the rest.

**Speed** (1080x1920, 4 cores, no GPU): `npx hyperframes render --workers 2` of the demo (333 frames) took 279 s, 0.84 s per frame, so about 13 minutes for a 30 s Short. Without the flag it uses one worker here and took 515 s (1.5 s per frame, about 23 minutes): always pass `--workers 2`. In the same page test on the same machine v3 frames were about 5-20 % faster than v2 for people and about 35 % faster for the cat. `hyperframes check` of the demo takes about 2.5 minutes. Pixels at the same T differ by at most 1 level of 255 between seek orders (same as v2).

**Rebuild the skins**: venv as in the v2 section, then `cd blender && PYTHONDONTWRITEBYTECODE=1 /tmp/bv/bin/python rig3.py ../models [sweater tee hoodie shirt pants_f pants_m hand]`, about 30 s for all.

**Limits**: clothes are smooth shapes with a springy lag, not live cloth; hands are simple; shoes are v2 (since ep 81 the ankle part follows the shin, `shoeV3()`, so no bare skin pokes through the trousers and ep78's extra fold line is not needed in new scenes); only the bun hair is new, other styles reuse the v2 locks; stripes do not line up at the shoulder of the tee; the cat cannot open its mouth, run, jump or lie down.

## People and cats v2 (2026-12-23)

```js
const MAI = person2(st, LOOK3.mai), CAT = cat2(st, LOOKC.ginger);
MAI.poseAt(hero, T);          // hero(t) -> pose. Reads the pose a few frames earlier too, so hair and sleeves lag behind
MAI.pose(hero(T));            // same without the lag
CAT.pose({ sit: 0, dist: walked, amp: 1 });
```

Drop-in: replacing `person(` by `person2(` and `cat3(` by `cat2(` in `ep74-3d/scenes.js` works unchanged, glass anatomy included. A `HAIR` style that only an episode defines still works, with v1 hair on the new head.

**Pose keys, on top of the v1 ones**
- Arms `R` / `L`: `a f e w` as before; `b` natural forward elbow bend; `tw` upper-arm twist; `pr` turns the palm (about -60 = palm to the body when walking); `wf` wrist forward; `to: [x, y, z]` or `toW` (world) puts the hand on a point, `pole` steers the elbow; `hand: "relax" | "open" | "fist" | "point" | "grip"`; `curl` a number or five (thumb first); `spread`.
- Body: `hy hr hp` hip turn / tilt / pitch, `knee`, `toeOut`; feet `[forward, lift, toe pitch, sideways, toe bend]`.
- Face: `strain` 0..1 is the effort face (teeth, brows, squeezed eyes, flush); separately `grit squeeze furrow worry skew lidL lidR pupil`. v1 `press` now adds strain by itself. `open` + `smile` + `w` shape real lips, teeth and tongue. Keep `lid` near 1 when laughing: .8 reads sleepy.
- `walk2(distance, { stride, amp, swing })` planted steps with heel, toe, hip and arm motion; fade `amp` to 0 to stop. `stand2(T, w)` weight on one leg, w = -1..1. Spread both into the pose, then add the face.
- Cat: `sit` 1..0 (animate it), `dist` + `amp` walk (needs `sit: 0`), `reach`, `crouch`, head, `lid`, `low`, `slit`, `ear: [r, l]`, `tail: i => [side, back]`, `breath`, `lean`.

**Speed** (1080x1920, 4 cores, no GPU): `hyperframes render` of the demo took 1.2-1.3 s per frame (336 frames, 6 min 40 s and 7 min 13 s in two runs), so about 18-19 minutes for a 30 s Short. Wide person shot about 0.85-1 s, cat close-up about 1.5-1.7 s. The cat's fur is 7 layers: `fur: 0` in `cat2(st, look, { fur: 0 })` took a wide shot from 1.24 s to 0.77 s; values between trade look for time.

**Rebuild a model**: `python3 -m venv /tmp/bv && /tmp/bv/bin/pip install bpy scipy scikit-image pillow`, then `cd blender && /tmp/bv/bin/python clothes.py ../models sweater` (any of sweater tee hoodie shirt pants_f pants_m shoe hand; none = all; about 1 minute per cloth simulation). Delete `__pycache__` afterwards. Episodes do not need Blender.

**Limits**: folds are fixed shapes that follow the arms, not live cloth; wrists up to about 45 degrees; the cat cannot open its mouth, run, jump or lie down; knit shows slight moire in wide shots.
