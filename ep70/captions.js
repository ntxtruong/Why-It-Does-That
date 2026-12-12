// On-screen text for ep70: one text layer. Burned-in kara captions carry the sentences (bottom band, y 1384);
// the canvas draws only 1-2-word labels in screen space, one at a time (timetable in scenes.js). The end question is drawn on the canvas.
module.exports = ({ TL, SC, at, frac, cap, run }) => {
  return { keys: ["round", "looks", "square", "edge", "slips", "corner", "circle", "same", "every", "never", "roll", "lifting"], skip: ["end:0"] };
};
