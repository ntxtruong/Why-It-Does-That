// On-screen text for ep67: one text layer. Burned-in kara captions carry the sentences (bottom band, y 1384);
// the canvas draws only 1-word labels in screen space, one at a time (timetable in scenes.js). The end question is drawn on the canvas.
module.exports = ({ TL, SC, at, frac, cap, run }) => {
  return { keys: ["dull", "pop", "not", "eardrum", "air", "nose", "swallow", "evens", "climbing", "landing", "shut", "gently"], skip: ["end:0"] };
};
