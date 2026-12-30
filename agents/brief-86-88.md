# Brief: eps 86-88 (run 2026-12-30, three Shorts, one Opus builder each, all 3D)

Repo /home/user/why-it-does-that, branch claude/project-thread-ppdjd1. Read CLAUDE.md (core: "Series", "Build method", Shorts v4 playbook, voice, descriptions), docs/runbook.md "Animation rules", tools/stage3d/README.md (incl. "People and cats v3"), then copy the structure of the episode named below including its retro.md. Read agents/review-82-85.md and agents/review2-83-85.md for what reviewers flag. `bash tools/setup.sh` is done; `. tools/env.sh` before rendering.

| ep | series tag | topic | label | copy structure of | Related ep |
|---|---|---|---|---|---|
| 86 | Try This On Yourself #6 | One finger on your forehead and you can't get out of a chair | hook=try len=short look=flat | ep81 (people: personV3) | 83 |
| 87 | Animals #5 | How a wet dog shakes itself dry | hook=why len=short look=flat (frame 0: a soaking dog already shaking, water flying) | ep85 (3D animal; there is no 3D dog yet: model one well in tools/stage3d style, it must read as a dog at 120 px) | 85 |
| 88 | What If You... #4 | What if you step into quicksand? | hook=why len=short look=flat | ep84 | 84 |

## Facts
Use ONLY agents/facts-86-88.md (already fact-checked). Follow its hedge/drop verdicts exactly.
- 86: say "try it", never "impossible". Safe: sturdy chair, sit back, back upright, finger only rests, no hands, no sliding feet. Draw the centre-of-mass dot and the feet: the dot has to get over the feet.
- 87: "a dog shakes about 4.5 to 8 times a second"; "within seconds"; up to 70 per cent is the paper's figure for wet mammals' water removal (check the file wording); loose skin increases the swing threefold. Nothing about "nine times" or "4 seconds".
- 88: you can't sink completely; rising tide/water is the danger; do NOT say the sand-packing mechanism as fact (hedge or skip; "it turns liquid under stress" is confirmed). Advice only HM Coastguard: stay calm, sit back to spread your weight, avoid moving, don't let others walk in, call emergency services (say Coastguard if by the sea). No "wiggle free".

## What the numbers say (vidIQ, 23-29/12)
Best held: pencil (91 % viewed), draw-a-6 (90 %), thunderstorm (84 %), slow-blink cat (most likes and subs). Worst by far: ep80 rip current (41 %, 11 s). Invitation to do something and a clear object in frame 0 work.

## Hard rules
voice "auto" (leave speed out); NO mascot; subject >= 60 % of frame; captions x 60-1020, nothing important below ~1536 px; own accent colour per series + series tag with number; text >= 40 px, lines >= 8 px; one text layer (labels 1-2 words, never repeating the caption); frame 0 shows the odd thing, already moving; second visible event at 7.5-9 s; something changes every <= 2.5 s; hook object stays on screen 7-15 s; length 22-30 s; ends on a one-word-answer question; last frame loops into the first; no recap. Storyboard first. Events timed to the spoken word. `npx hyperframes check` before the first snapshot. Encode must keep sound effects (encode.sh uses mix.wav, as in ep85). Descriptions never mention AI/Claude/TTS/how it was made; keep a sources list and "Every claim is checked against the sources above."

## Work (run everything in ONE go; you cannot be continued)
script.json, claims.md, storyboard.md -> TTS -> build -> contact sheets + own critic pass (fix what you find) -> tools/qc_video.py, tools/asr_check.py -> encode.sh -> media/epNN-<slug>-short.mp4 -> subtitles.srt (English) -> meta_en.json + youtube-metadata.md (title, description, tags, pinned-comment question, playlist = series name, Related ep) -> epNN/retro.md (<= 12 lines). Translations and dubs are done later by someone else: do NOT do them.

4 CPUs shared with two other builders: wrap TTS, render, encode, QC in `flock /tmp/wid-heavy.lock` (snapshots may run outside it). Do NOT commit, push, edit CLAUDE.md, or use any browser/YouTube. Final message (English, short): file, length, voice, SFX timings, contact sheet path, prediction (stayed %, avg view s), unresolved.
