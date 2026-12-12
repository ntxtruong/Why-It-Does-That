// On-screen text for ep69: one text layer. Burned-in kara captions carry the sentences (bottom band, y 1384);
// the canvas draws only the title / one 1-word label / the end question in the top slot (scenes.js topText).
module.exports = ({ TL, SC, at, frac, cap, run }) => {
  return { keys: ["name", "louder", "same", "brain", "all", "down", "off", "slips", "sleep"], skip: ["end:0"],
    // one-line pills only (review 6: the two-line pill sat on the name tag); no lone "down," flash
    split: { "why:0": ["It turns most voices", "down, not off.", "And your own name", "slips through."] } };
};
