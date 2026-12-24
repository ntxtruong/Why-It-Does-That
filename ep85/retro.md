# ep85 retro (cats and sugar, Animals #4, bella_sarah 1.05, 25.4 s, hook=claim, all 3D)
- New: `props85.js` (kitchen + gingham table, cupcake, long tongue rolled out over the table, two-part sweet sensor, gene strand that snaps, steak, sundae, licking tongue on the cat's head, `bigCat()` + `paintBig()` = tiger and cheetah made from catV3). Build: `bash b.sh shots/x.jpg <times> 8 240`.
- Shared tool change: `catV3` takes an optional pose key `paw: [[x, y, z, k], [..]]` (cat-local, right and left front paw, k = 0..1), so a sitting cat can reach. No effect when absent.
- The explanation stays on the cat's own tongue: same framing for girl and cat, so "one half missing" reads without a label.
- Fixed: captions over the cat's face (camera target lifted), lone off-centre words (whole line shown, spoken key word coloured), sugar cube burnt out by the glow, steak almost all fat, tongue tip cut square.
- Traps: three.js hides a mesh only on `visible === false`, so `visible = 0` still draws; a render started with nohup inside a call dies with it ("parent exited"), use a real background task.
- Speed: 763 frames in 9 min 33 s with 2 workers; `hyperframes check` passed (0 errors).
- Still weak: the lit cube is still near white; ears sit behind the caption in the tongue shots; 16-17.3 s and 18-19 s are calm; tiger and cheetah keep house-cat faces. Nobody has listened to it; no independent cold review.

## Round 2 (2026-12-24, after `agents/review-82-85.md`; narration, beats and durations unchanged)
- Table-long tongues replaced by `macro3()` (tongue surface, bumps or cat spines, sensor 2.5x); the face with its tongue out fills the frame, then shrinks to a round inset. Cat now laps the plain bowl and the sweet one ~0.9 s each (standing pose: `reach` + `bend`, bowls on a feeder); cubes bounce off the tongue; tiger and cheetah both in frame from the first moment, with `bigFace()` (muzzle, round ears, tear lines, ruff).
- Trap: a smooth upright hook on pink reads badly; tilt it and add bands. Person head bone is `BN.head` = 2, the cat's is 3. SFX moved to the new splash, lap and zoom times, mix.wav rebuilt; not listened to.
