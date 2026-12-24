"""sfx.json from the event times printed by the page (window.EV)."""
import json, sys
e = json.loads(sys.argv[1]); o = []; a = lambda t, k, g: o.append([round(t, 2), k, g])
a(.02, "tick", -8); a(e["TF"], "down", -8); a(1.12, "thud", -2); a(1.22, "tick", -10)
for i in range(1, 5): a(e["TE"] + .19 + i * .13, "drip", -7 - i)
for s in (.1, .34, .58, .82, 1.3, 1.54, 1.78, 2.02): a(e["TE"] + s, "tick", -14)
a(e["YO"] + .28, "whoosh", -6); a(e["YO"] + .62, "pop", -7); a(e["tOn"] - .02, "thud", -7); a(e["tOn"] + .1, "chime", -4); a(e["tSens"], "rise", -13)
for t in (e["tCant"] - .28, e["tCant"] + .32, e["tThat"] - .16): a(t + .69, "thud", -6); a(t + 1.1, "tick", -8)
a(e["CA"] + .08, "whoosh", -9); a(e["tGene"] - .3, "rise", -9); a(e["tBrk"] + .04, "crack", -3)
a(e["tTig"] - .1, "whoosh", -9); a(e["tTig"] + .3, "thud", -9); a(e["tChe"] - .1, "whoosh", -9); a(e["tChe"] + .3, "thud", -9); a(e["tShare"] + .2, "down", -12)
a(e["WH"] + .02, "whoosh", -7); a(e["tHit"] - .04, "pop", -3); a(e["tHit"] + .12, "chime", -9); a(e["tMeat"], "thud", -8); a(e["tMeat"] + .15, "purr", -5)
t = e["IC"] + .1 + .5 / 2.3
while t < e["tFat"] + .2: a(t, "tick", -13); t += 1 / 2.3
a(e["tNot"] - .1, "pop", -6); a(e["tSug2"], "zap", -8); a(e["tSug2"] + .5, "down", -10); a(e["tFat"] - .05, "pop", -5); a(e["tPro"] - .05, "pop", -5)
a(e["EN"] + .45, "whoosh", -9); a(e["END"] - 1.0, "tick", -7); a(e["END"] - .62, "tick", -6)
json.dump(sorted(o), open("sfx.json", "w")); print(len(o), sorted(o))
