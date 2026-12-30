"""sfx.json from the word times (same rule as WORDS in tools/stage/4-type.js)."""
import json
TL = json.load(open("timeline.json")); S = json.load(open("script.json")); W = {}
for sc in S["scenes"]:
    t = next(x for x in TL["scenes"] if x["id"] == sc["id"]); w = sc["beats"][0].split(); n = sum(len(x) + 1 for x in w); u = 0; B = t["beats"][0]; W[sc["id"]] = []
    for x in w: W[sc["id"]].append((x.lower(), t["start"] + B["start"] + (B["end"] - B["start"]) * u / n)); u += len(x) + 1
for i, ph in json.load(open('phrases.json')).items():
    for p, q, t0, t1 in ph:
        n = sum(len(x) + 1 for x, _ in W[i][p:q]); u = 0
        for j in range(p, q): x = W[i][j][0]; W[i][j] = (x, t0 + (t1 - t0) * u / n); u += len(x) + 1
at = lambda i, f: next(t for x, t in W[i] if f in x); st = {x["id"]: x["start"] for x in TL["scenes"]}; END = TL["total"]; o = []; a = lambda t, k, g: o.append([round(max(t, .02), 2), k, g])
a(.02, "thud", -3); a(.06, "down", -8); a(.12, "hiss", -15); a(.95, "thud", -8); a(st["whole"] + .1, "down", -9); a(st["whole"] + .95, "drip", -9); a(at("whole", "no."), "thud", -4); a(at("whole", "no.") + .02, "pop", -5); a(at("whole", "no.") + .05, "rise", -10)
F = st["float"]; a(F + .02, "whoosh", -6); a(F + .45, "pop", -8); w = at("float", "water"); a(w - .02, "drip", -4); a(w, "thud", -9); c = at("float", "can't"); a(c - .55, "down", -12); a(c, "pop", -4); a(c + .05, "rise", -10); q = at("float", "completely"); a(q + .04, "pop", -7); a(q + .1, "drip", -8)
s = at("stress", "stress"); a(st["stress"] + .05, "whoosh", -10); a(s, "thud", -2); a(s + .05, "crack", -10); a(s + .2, "hiss", -10)
for i in range(5): a(s + .5 + i * .27, "drip", -12)
a(at("pull", "pull"), "thud", -8); a(at("pull", "fast"), "thud", -7); a(at("pull", "by") - .1, "whoosh", -10); k = at("pull", "lifting"); a(at("pull", "like"), "rise", -8); a(k - .2, "tick", -8); a(k, "tick", -8); a(k + .2, "tick", -8); a(k + .4, "thud", -8)
T = st["tide"]; a(T + .1, "hiss", -6); a(at("tide", "rising") - .5, "hiss", -4); a(at("tide", "rising"), "whoosh", -7); a(st["sit"], "whoosh", -10); a(at("sit", "calm"), "hum", -10); a(at("sit", "back") + .1, "thud", -9); a(at("sit", "spread"), "rise", -11); a(at("sit", "moving"), "chime", -6)
O = at("call", "out"); C = [t for x, t in W["call"] if x == "call"][0]
for i in range(4): a(st["call"] + .12 + i * .22, "tick", -13)
a(O, "zap", -9); a(C, "pop", -7)
for i in range(3): a(C + .35 + i * .5, "zap", -15)
a(st["end"] + .55, "pop", -9); a(END - .3, "thud", -10)
json.dump(sorted(o), open("sfx.json", "w")); print(sorted(o))
