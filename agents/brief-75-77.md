# Brief: eps 75-77 (run 2026-12-23, one Short per series, one Opus builder each)

Repo /home/user/why-it-does-that. Read CLAUDE.md (core: "Series", "Build method", Shorts v4 playbook, v5), docs/runbook.md "Animation rules", tools/stage/README.md, tools/stage3d/README.md, ep74/ (reference build: scenes.js, retro.md, retro-3d.md) and research/facts-75-77.md (the only source of claims: say nothing it does not support, follow its "do not claim" list). Setup is done; run `. tools/env.sh` before Hyperframes.

| ep | series (tag on screen) | topic | hook / label | build | Related ep |
|---|---|---|---|---|---|
| 75 | Try This On Yourself #2 | Troxler fading: stare at the dot, the ring fades | DO; `hook=try len=short look=flat` | the test itself is flat and static; mechanism shot (eye, neurons) in Three.js | 45 |
| 76 | Animals #1 | Slow-blink at a cat (2020 study) | DO + WEIRD; `hook=try len=short look=flat` | 3D cat from stage3d/8-cat.js (improve it if a shot needs it, without breaking other users), person from stage rig or 6-people | 72 |
| 77 | What If You... #1 | You fall through ice on a lake | STAKE; `hook=why len=short look=flat` | 2D stage sets + Three.js underwater / cross-section shot | 60 |

Series accents must differ: 75 keeps the Try-It accent of ep74; 76 and 77 choose their own.

## Hard rules
- 1080x1920, 30 fps, 20-28 s, English, `"voice": "auto"` in script.json (no speed). Several shots with motivated cuts or camera moves, lit drawn characters and sets. No mascot. No real footage.
- Frame 0 already shows the odd thing and is moving, 3-6 words of text; readable at 120 px wide. Something happens in the first second; a second visible event at 7-10 s; a change at least every 2.5 s; every scene hands over to the next; the hook object stays on screen 7-15 s.
- Subject >= 60 % of the frame. Text >= 40 px, lines >= 8 px, one text layer (labels 1-3 words, none sharing >= 3 words with the caption). Kara captions inside x 60-1020, nothing important below y 1536, captions must not cover feet/paws or the subject.
- Ep 75 exception during the test: ring, dot and background perfectly static for at least 12 s, nothing moving or changing near the ring (captions and any progress cue far from it). Say "for many people" and never promise it. It is allowed to break the "2.5 s change" rule there; a small countdown far from the ring is fine.
- Time events to the spoken word (`wordAt`). Short synthesized SFX on visible events (sfx.json + tools/sfx.py). Ends on a one-word-answer question; last frame loops into the first. No recap.
- Ep 77 safety: the on-screen safety line and source line from the facts file must appear; nothing that encourages going on ice.
- `npx hyperframes check` before the first snapshot. Label timetable per scene so labels never cross-fade in one slot.

## Deliver (one go; you cannot be continued)
epNN/script.json, storyboard.md (one line per shot, written first), claims.md, scenes, subtitles.srt, timeline; narration checked with tools/asr_check.py; tools/qc_video.py passing; `media/epNN-<slug>-short.mp4` (<= 100 MB, about -14 LUFS); epNN/youtube-metadata.md and meta_en.json (title, description with sources and the sentence "Every claim is checked against the sources above.", tags, one pinned-comment question, series playlist, Related; never mention AI, Claude, TTS or how it was made); epNN/retro.md (<= 12 lines). No translations, no dubs, no commit/push, no CLAUDE.md edits, no browser.

The machine has 2 CPUs and two other builders run in parallel: wrap TTS, snapshot, render, encode and QC in `flock /tmp/wid-heavy.lock`. Draft stills may use `window.STAGE3D_QUALITY={scale:.75,samples:2}`; the final render must not. Read other builders' retro.md if present.

Do your own critic pass on contact sheets (1 frame / 1.5 s) before finishing. Final message (English, <= 10 lines): file, length, voice, SFX timings, prediction (stayed %, avg view s), what is still weak.

## Reviewer gate (score /10, pass >= 7.5 with no P0)
Frame 0 at 120 px shows object and oddity; 0-3 s narration matches screen; first-second event; scene hand-overs; hook object 7-15 s; movement in every 2 s window of 0-15 s (except ep75's test); text >= 40 px, lines >= 8 px; captions from the first syllable and not over the subject; ending question about the topic; claims match research/facts-75-77.md; eyes-on test moments >= 3 clean seconds.
