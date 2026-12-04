// On-screen text for ep66: one text layer. Burned-in kara captions carry the sentences (lower band, y 1352);
// the canvas draws only the frame-0 title, 1-word labels (L, R, "wobble?", "2 / 3") and the end question "Left?", which is skipped here.
module.exports = ({ TL, SC, at, frac, cap, run }) => {
  return { keys: ["eye", "jumps", "move", "different", "boss", "stays", "right"], skip: ["end:0"] };
};
