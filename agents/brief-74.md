# Brief: ep 74, visual-quality sample (not for upload yet)

Owner's ask (2026-12-22): raise the production quality of the Shorts. This one Short is the sample he compares with eps 61-73.

Topic: the Kohnstamm effect ("your arm floats up by itself"). Series "Try This On Yourself", episode #1 (series tag on screen), folder `ep74/`, output `media/ep74-floating-arm-short.mp4`, 1080x1920, 30 fps, 20-28 s, English, voice "auto" (tools/voices.json). The viewer does it: stand in a doorway, press the backs of the hands outward against the frame as hard as is comfortable for about 30 s (verify the duration and the mechanism with web sources, write ep74/claims.md; the mechanism is not fully settled, so say so honestly), step out, arms rise. Safe wording, no overexertion.

What must be clearly better than eps 61-73 (current weaknesses: one camera setup all video, flat shapes with no depth, stiff character, same label/caption layout every time):
1. At least 4 distinct shots with motivated transitions: full-body in the doorway, close-up of hand on frame, a lit cutaway of the arm muscle and nerve to the brain, the payoff wide shot.
2. Depth and light: background/mid/foreground parallax, soft contact shadows, gradient shading and rim light on character and props. Pre-render static layers once.
3. A properly rigged drawn character (not the chibi mascot): jointed arms with eased motion, anticipation and overshoot, blinking, eyebrows and mouth that react (effort, surprise).
4. A distinct series look: its own accent colour, small series tag, captions and labels integrated in the composition. Text >= 40 px, labels of 1-3 words.
5. Camera moves (push-ins, a follow on the rising arm), something moving in every 2 s window, short synthesized SFX on visible events.
Hook: frame 0 already shows the odd thing (arms rising with nobody lifting them).

Put the reusable parts (rig, lighting helpers, camera) in `tools/stage/` so later episodes can use them, with a short README.

Read: CLAUDE.md, docs/production.md, docs/runbook.md "Animation rules", ep72/ (a recent episode's build files, to reuse the pipeline: build.js, tts.py, timeline, encode.sh, QC). Setup: `bash tools/setup.sh` then `. tools/env.sh`. Do your own critic pass on contact sheets until you would not be able to tell it apart from a good commercial explainer in composition and motion, and write ep74/retro.md with what was reused and what is still weak. No translations, dubs, subtitles files for other languages, upload, commit or push.
