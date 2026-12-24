# ep78 retro (circle your foot, draw a 6; Try This On Yourself #3, bella_heart, 23.1 s, hook=try, all Three.js)
- She faces +z, so HER right hand and foot are the rig's "L". Clockwise is judged from above; the 6 may only be shown from behind her (mirrored from the front).
- Foot motion is one integrated speed curve per shot (turns per second), so stall, kink and reversal come out of the curve; trail and arrow colour read its sign: lime clockwise, pink anticlockwise.
- Wrap scenes.js in its own function: `CAT`, `REST` and others clash with tools/stage3d globals ("already declared", nothing renders).
- Fingertip on the stroke: wrist targets are solved once at page load (20 points per six, 4 passes).
- The shoe model has a bare-ankle stub that pierces the trousers when the leg bends; folded down in scenes.js. Worth fixing in the model.
- A push-in over her shoulder was blocked by the drawing arm, so the reversal is seen from the front, close up.
- First render opened on the whole girl with a tiny foot; changed to a close foot with the cat, crane up on "clockwise", and the 6 now stays whole for about 0.7 s. Judge frame 0 at 120 px before the first render, not after.
- Changed from the storyboard: a belt instead of gears (meshed gears turn opposite ways); no paw bat (the rig cannot do it); the last shot runs clockwise again for the loop.
- Still weak: the foot is small in the over-shoulder and left-hand shots; the left-hand 6 is small and partly behind the hand; captions sit on hair or shelves; no independent cold review.
- Build: `node ../tools/stage/build.js && node ../tools/stage3d/build.js set.js`, then `hyperframes render --workers 2`, `encode.sh renders/master.mp4 ../media/ep78-short.mp4 95 mix.wav`. ASR on the mp4: 2 of 59 words ("give in" heard as "given"), worth a listen.

## Round 2 (2026-12-24, after `agents/review-74v3-80.md`)
- Test shots now look from her right side, slightly behind (yaw 236-254): hand, six and foot are all clear, and the six still reads the right way round. The six's plane is turned with the camera (`mkPen` yaw 46-50).
- One big ring arrow round the foot (`ring()`) replaces the toe trail in every shot; lime = clockwise, pink = anticlockwise. The belt is gone: two plain arrows, only the hand's flips.
- Reversal and the closing six are in one shot. Right foot held up in front (`FC`), cat only in shots 4 and 6, whole instruction on screen for 0-3.4 s.
- `set.js` got a third wall for the side camera. The ankle workaround is removed (fixed in `shoeV3()`).
- Narration unchanged.

## Round 3 (2026-12-24, after `agents/review2-74v3-82.md`)
- New cold open (voiced again, 25.6 s): "One number can turn your foot around." Frame 0 shows the pink six, the pink reversed foot arrow and the old lime arrow the other way. The last 0.42 s run into it.
- "Your six goes the other way": a big pink 6 with a moving arrowhead is drawn in 2D beside the foot arrow. 2D because a 3D six would be mirrored from the front.
- Cat removed. In the end shot the foot flips on "give in", not back to clockwise.
- Literal times in scenes.js are now relative to `O` (start of the hook scene).
