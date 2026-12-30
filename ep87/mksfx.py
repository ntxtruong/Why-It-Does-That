"""sfx.json from the event times printed by the page (window.EV)."""
import json, sys
e = json.loads(sys.argv[1]); o = []; a = lambda t, k, g: o.append([round(t, 2), k, g])
def flap(t0, t1, hz, g):                       # wet fur flapping: one whoosh and a light tick per swing
    t, i = t0, 0
    while t < t1: a(max(0, t), "whoosh", g if i % 2 else g - 3); a(t + .05, "tick", g - 7); t += 1 / hz; i += 1
flap(0, e["SK"] - .3, 5, -13)
for k in range(5): a(e["dial"] + .2 * (k + 1), "pop", -9)
a(e["SK"] - .1, "down", -8)
for t in (e["SK"] + .3, e["SK"] + 1.2): a(t, "whoosh", -10)
a(e["tIt"], "rise", -7); a(e["tIt"] + .74, "chime", -8); a(e["tSpine"] - .15, "pop", -7)
for t in sorted(e["BGT"])[::3]:
    if t < e["DR"]: a(t, "drip", -6)
a(e["tWhip"] - .1, "whoosh", -6); a(e["FL"] + .1, "whoosh", -11)
flap(e["DR"], e["MO"] - .3, 2.5, -13)
for t in e["TENT"]: a(t, "drip", -4)
flap(e["MO"], e["EN"] - .3, .9, -12); t = e["MO"] + .2
while t < e["EN"] - .1: a(t, "tick", -13); t += .3
a(e["EN"] + .3, "drip", -10); a(e["EN"] + .9, "drip", -11)
flap(e["tGo"], e["END"] - .3, 5, -12); a(e["tGo"] + .7, "pop", -9)
json.dump(sorted(o), open("sfx.json", "w")); print(len(o), sorted(o))
