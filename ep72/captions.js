// On-screen text for ep72: one text layer. Burned-in kara captions carry the sentences (bottom band, y 1396);
// the canvas draws only 1-2-word labels, one at a time (timetable in scenes.js). The end question is drawn on the canvas.
module.exports = ({ TL, SC, at, frac, cap, run }) => {
  return { keys: ["sandpaper", "taste", "closer", "hundreds", "hooks", "backward", "hollow", "scoop", "spit", "dig", "skin", "combs", "washes"], skip: ["end:0"] };
};
