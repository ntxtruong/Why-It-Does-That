// On-screen text for ep65: one text layer. Burned-in kara captions carry the sentences (bottom band, y ~1370);
// the canvas draws only the frame-0 title, 1-word labels in one top slot (timetable in scenes.js) and the end question.
module.exports = () => ({ keys: ["tape", "pin", "pop", "wall", "bare", "tear", "races", "holds", "cant", "blink"], skip: ["end:0"] });
