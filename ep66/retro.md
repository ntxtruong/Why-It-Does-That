# ep66 retro (thumb jump / eye dominance, bella_heart, 22.0 s, DO, hook=try len=short look=flat, no mascot)
- Copied ep64's pipeline (tts, build, captions, sfx, encode). One first-person stage the whole time: a big thumb-up hand over a wall clock, two eye icons (L cyan, R orange) at the top. The icons show which eye is shut, so the jump needs no text.
- Fact-check applied: "mostly trusts" -> "leans on one of them: the boss eye"; "about two in three" kept. Description: not the same as handedness.
- Hit the `clock` name collision again (a wall-clock helper) -> `wallClock`; `hyperframes check` caught it before the first snapshot.
- Events on the word: snaps on "Close one eye" 1.2 / "Now the other" 1.95; jump on "It jumps!" 4.05; "wobble?" struck on "didn't" 5.15; split + burst on "different" 7.47; crown on "boss" 10.67; R eye shuts 12.9 -> jump; L shuts 14.1 -> stays; ring on "stays" 15.15; "2 / 3" on "two in three" 16.4.
- Critic pass: frame 0 had no visible motion -> the first snap starts at -0.12 s, so frame 0 shows the thumb mid-jump with a trail. "Left?" overlapped the crown -> moved above the L eye.
- ASR: 1 of 61 words differ ("two in three" heard "two and three"); listen at 15.8 s.
- Checks: QC exit 0, no frozen stretch; moving px per scene 10-36 % (fact scene lowest, 10 %). Loop frame diff 33 %: the snap is mid-motion across the cut, and the motion carries on through it.
- Dubs: ja speed 1.1, zh-Hant 1.0. In zh/ja the numbers are written as words (三分之二, 三人に二人).
- Still weak: fact scene 16.9-18.3 s only has the second hand, the beam dots and a drifting camera; sight beams are thin over the clock.
- Prediction: stayed 56-62 %, avg view 12-13 s. Reason: instant try-it with the eye icons and a jump you can test right away; risk: viewers stop to try it.

## Round 2 (review4 7.5/10, agents/review4-65-67.md)
- P1 fixed: in the fact scene (15.8-19.3 s) the "2 / 3" panel slides in from the right, below the clock and clear of its edge (camera pulls out to 0.97x). The thumb pumps upward on "two in three", "people" and "right eye", crowns pop on the two orange mini-eyes (17.0, 17.25), the cyan one winks (17.7), and the R beam and R eye pulse. Moving pixels in the scene went from 10 % to 14 %. Extra SFX: pops 17.0 / 17.25, whoosh 17.2, tick 17.7.
- L/R letters 56 -> 72 px. Narration and timing are unchanged, so subtitles and translations are unchanged; the dubs were rerun anyway to carry the new SFX. QC exit 0.
- Not changed: try-it stretch (eyes alternate from 0.6 to 5.15 s with only the thumb and eyes moving; a 3 s still test would push the 7.5 s split later) and the P2 ghost clutter at 8-9 s.
