"""sfx.json from the same event times as scenes.js (EV, printed by the page) plus the finger taps."""
import json, sys
ev = json.loads(sys.argv[1]); END = ev["END"]; out = []
for base, ks, lo, hi in ((0, range(0, 5), 0, ev["HO"] - .1), (END, range(-5, 1), ev["EN"] + .3, END - .05)):
    for k in ks:
        for ph, g in ((0, -7), (.36, -10), (.20, -9)):
            t = base + .70 * (k + .5 - ph)
            if lo < t < hi: out.append([round(t, 2), "tick", g])
add = lambda t, k, g: out.append([round(t, 2), k, g])
add(ev["HO"] + .02, "whoosh", -10); add(ev["tDown"] + .08, "thud", -2); add(ev["tFold"], "whoosh", -11); add(ev["tUnder"] + .16, "thud", -6)
for i in (0, 2, 3, 4): add(ev["LAND"][i], "tick", -3)
add(ev["TRY1"], "thud", -4); add(ev["TRY1"] + .05, "rise", -12)
for c in ev["COUNT"]: add(c, "pop", -7); add(c + .06, "hum", -14)
add(ev["tForce"], "down", -10)
for i in (4, 0, 3): add(ev["POP"][i], "pop", -5)
add(ev["tEasy"] + .2, "tick", -6); add(ev["tEasy"] + .64, "tick", -6); add(ev["WH"] + .3, "rise", -9); add(ev["tPart"] + .85, "chime", -11); add(ev["tLink"], "zap", -10); add(ev["tLink"] + .05, "chime", -8)
t = ev["tNerve"] + .05
while t < ev["EN"] - .3: add(t, "zap", -17); t += .48
add(ev["EN"] - .2, "whoosh", -10)
json.dump(sorted(out), open("sfx.json", "w")); print(len(out), sorted(out))
