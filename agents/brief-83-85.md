# Brief: eps 83-85 (run 2026-12-25, three Shorts, one Opus builder each, all 3D)

Repo /home/user/why-it-does-that, branch claude/project-thread-0oxgd3. Read CLAUDE.md (core: "Series", "Build method", Shorts v4 playbook), docs/runbook.md "Animation rules", tools/stage3d/README.md (incl. "People and cats v3"), then copy the structure of ep81/ (eps 83, 84) or ep79/ (ep 85), including their retro.md. Read agents/review-81-82.md and agents/review3-74v3-82.md for what reviewers flag. Setup is done; `. tools/env.sh` before rendering. Models from the v3 rig: `personV3()`, `catV3()`.

Facts below were already fact-checked by a separate agent. Say nothing factual beyond them.

| ep | series tag | topic | label |
|---|---|---|---|
| 83 | Try This On Yourself #5 | Palm on a table, fold the middle finger under (its knuckles on the table), other fingertips down: now try to lift the ring finger. Most people can barely lift it | hook=try len=short look=flat |
| 84 | What If You... #3 | What if a thunderstorm catches you outside? | hook=why len=short look=flat |
| 85 | Animals #4 | Your cat can't taste sugar | hook=claim len=short look=flat (frame 0 must still be a weird picture, e.g. a cat ignoring a cake; do not open with a bare spoken claim over a still cat) |

## Verified facts
83: ring finger is the least independent finger (Häger-Ross & Schieber 2000, https://pmc.ncbi.nlm.nih.gov/articles/PMC6773164); links between tendons on the back of the hand (juncturae tendinum, https://pmc.ncbi.nlm.nih.gov/articles/PMC4606223), other mechanical coupling and shared nerve control. No source tests this exact posture, so the explanation is anatomy, hedged ("partly ... partly ..."). Never say "nobody can". Thumb, index, little finger lift "more easily". People vary. Safety: do not force it, stop if it hurts. The test hand must be drawn large and clear with a >= 3 s clean try moment.
84 (US National Weather Service; follow these only): "no safe place outside"; "if you hear thunder, you are likely within striking distance" (keep "likely") https://www.weather.gov/safety/lightning-safety ; get inside a substantial building or a hard-topped metal vehicle; crouching does not make you safe https://www.weather.gov/safety/lightning-crouch ; lying flat raises the risk from ground current https://www.weather.gov/safety/lightning-myths ; if no shelter: avoid open fields, ridgelines, lone tall trees, water; spread the group out https://www.weather.gov/safety/lightning-outdoors ; wait 30 minutes after the last thunder https://www.weather.gov/okx/LightningSafetyAwarenessWeek . Draw no one crouching except in a clearly crossed-out wrong choice.
85: domestic cats' Tas1r2 sweet-receptor gene is a broken pseudogene, so they cannot make the sweet receptor; tigers and cheetahs share it (Li et al. 2005, https://pmc.ncbi.nlm.nih.gov/articles/PMC1183522). Cats are indifferent to sugar but respond to some amino acids. Link to meat eating only hedged ("probably"). If a cat licks ice cream it is not for the sugar; it may be the fat or protein. Do not say they taste fat; do not imply ice cream is good for cats (say in the description: ask a vet before sharing food).

## Hard rules
voice "auto" (leave speed out); NO mascot; subject >= 60 % of frame; captions x 60-1020, nothing important below ~1536 px; own accent colour per series + series tag with number; text >= 40 px, lines >= 8 px; one text layer (labels 1-2 words, never repeating the caption); frame 0 shows the odd thing, already moving; second visible event at 7.5-9 s; something changes every <= 2.5 s; hook object stays on screen 7-15 s; length 22-30 s; ends on a one-word-answer question; last frame loops into the first; no recap. Storyboard first. Events timed to the spoken word. `npx hyperframes check` before the first snapshot. Descriptions never mention AI/Claude/TTS/how it was made; keep a sources list and "Every claim is checked against the sources above."

## Work (run everything in ONE go; you cannot be continued)
script.json, claims.md, storyboard.md -> TTS -> build -> contact sheets + own critic pass (fix what you find) -> tools/qc_video.py, tools/asr_check.py -> encode.sh -> media/epNN-<slug>-short.mp4 -> subtitles.srt (English) -> meta_en.json + youtube-metadata.md (title, description, tags, pinned-comment question, playlist = series name, Related ep) -> epNN/retro.md (<= 12 lines). Translations and dubs are done later by someone else: do NOT do them.

2 CPUs shared with another builder: wrap TTS, snapshot, render, encode, QC in `flock /tmp/wid-heavy.lock`. Do NOT commit, push, edit CLAUDE.md, or use any browser/YouTube. Final message (English, short): file, length, voice, SFX timings, contact sheet path, prediction (stayed %, avg view s), unresolved.
