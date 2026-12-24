# ep84 retro (thunderstorm, bella_heart 1.05, 28.1 s, safety content, all 3D)
- New: `storm3.js` (storm sky that can clear, 3D bolts, current web and sound ring in the ground shader, lone tree, house with a door that shuts, car, small landscape). Build: `node ../tools/stage/build.js && node ../tools/stage3d/build.js storm3.js`.
- Shots: bolt on the lone tree behind her -> under the tree, cross -> crouch, cross -> flat, cross, a bolt lands (7.9 s) and current spreads under her -> thunder reaches her -> house, car -> four crosses -> group walks apart -> window, dial to 30 min, sky clears -> loop.
- Fixed: bolts were dotted (one tube per line, cap 0) and the flash washed the sky white (sky flash cut by half); captions wider than 60-1020; hands above the head instead of on the ears; car larger than the frame; road ran through the garden; bare ground under frame 0.
- `encode.sh` takes `narration.wav` by default, which drops the SFX. Pass `95 mix.wav` as arguments 3 and 4.
- Safety: crouching, lying flat and the tree appear only with a red cross; nobody is shown being struck; "likely" kept.
- Still weak: "open fields" is drawn as a crop patch; the group ends only a few steps apart; the car has a toy look; nobody has listened to it.
