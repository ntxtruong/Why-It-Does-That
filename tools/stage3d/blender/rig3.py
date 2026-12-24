"""One-piece clothes and hands for tools/stage3d/9-people3.js.   python rig3.py out_dir [name ...]
Needs: pip install bpy scikit-image scipy. Every garment is one closed, evenly meshed skin melted from distance functions (cuffs, hem and collar included), so nothing can come apart at a joint.
The limb/trunk weights are the steady state of heat flowing over the skin from the nearest bone; the smooth bending itself happens in the browser (limb curves + delta mush)."""
import os
import sys
import numpy as np
from scipy import sparse
from scipy.sparse.linalg import splu
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from sdf import *

pi = np.pi


def bump(v, c, w): return np.exp(-((v - c) / w) ** 2)


# trunk rows: [y, rx, rz, z0]; arm = radius at shoulder, elbow, above the cuff, cuff; neck = collar (radius, thickness, height)
TOPS = {
    'v3_sweater': dict(tr=[[440, 78, 62, -5], [456, 86, 69, -5], [482, 95, 76, -4], [530, 90, 71, -1], [600, 82, 65, 2], [664, 82, 62, 3], [716, 76, 53, -4], [764, 50, 44, -10]], hem=(452, 15, 82, 65), sh=38, arm=(41, 38, 41, 28), neck=(43, 15, 777, 17), wave=2.0),
    'v3_tee': dict(tr=[[420, 94, 76, -5], [450, 92, 74, -5], [520, 83, 65, -1], [600, 79, 60, 2], [664, 81, 59, 3], [716, 75, 51, -4], [762, 48, 42, -10]], hem=(424, 6, 95, 77), sh=34, arm=(37, 32, 28, 26), neck=(43, 7, 764, 7), wave=.8),
    'v3_hoodie': dict(tr=[[432, 84, 68, -5], [450, 93, 76, -5], [484, 103, 84, -4], [540, 101, 80, -1], [610, 97, 73, 2], [670, 97, 69, 3], [718, 87, 58, -4], [766, 56, 47, -10]], hem=(446, 17, 89, 71), sh=43, arm=(46, 42, 44, 30), neck=(56, 20, 772, 21), wave=2.0),
    'v3_shirt': dict(tr=[[410, 101, 81, -5], [450, 99, 79, -5], [530, 92, 71, 0], [610, 90, 67, 2], [670, 92, 64, 3], [718, 84, 55, -4], [764, 53, 45, -10]], hem=(414, 6, 102, 82), sh=40, arm=(42, 37, 33, 29), neck=(47, 9, 770, 14), wave=1.0),
}
PANTS = {'v3_pants_f': (0, 48, 41, 38), 'v3_pants_m': (4, 49, 43, 41)}


def top_sdf(o):
    hy, hh, hx, hz = o['hem']; ra, re, rp, rc = o['arm']; nr, nt, ny, nh = o['neck']; end = TL - 9

    def f(x0, y, z):
        x = np.abs(x0); ang = np.arctan2(x0, z)
        d = trunk(x, y, z, o['tr'], 2.12, 16) - o['wave'] * bump(y, hy + 44, 24) * np.sin(ang * 9 + 1.1 * np.sin(ang * 2)) * .9
        d = smin(d, cap(x, y, z, [18, 730, -9], [77, 713, -5], o['sh'] - 4, o['sh']), 34)
        t, n, _, _ = armco(np.stack([x0, y, z], -1)); a2 = np.arctan2(z, n); tc = np.clip(t, 0, end)
        r = np.interp(tc, [0, UP * .5, UP, end - 34, end - 13, end], [ra, (ra + re) / 2, re, rp, (rp * 1.2 + rc) / 2.2, rc]); r = r + o['wave'] * .8 * bump(t, end - 34, 17) * np.sin(a2 * 6 + 1) + o['wave'] * .5 * np.sin((t - UP) * .16 + np.cos(a2)) * bump(t, UP, 30) * np.clip(z / 30 + .35, 0, 1)
        q = np.sqrt((t - tc) ** 2 + n * n + z * z); a = smax((np.sqrt(n * n + z * z) - r) * .96, np.maximum(t - end, -t - 40), 8); a = np.where(t < 0, q - r, a); d = smin(d, a, 40)
        cu = smax(np.abs(np.sqrt(n * n + z * z) - rc + 3) - 6, np.abs(t - end - 2) - 12, 8); d = smin(d, smin(cu, smax(np.sqrt(n * n + z * z) - rc, np.abs(t - end) - 7, 4), 3), 6)       # cuff
        e = np.sqrt((x / hx) ** 2 + ((z + 5) / hz) ** 2); k = np.sqrt(x * x + (z + 5) ** 2) / np.maximum(e, .2); d = smin(d, smax((e - 1) * k, np.abs(y - hy) - hh, 8), 7)                                  # hem
        yy = y - ny - .12 * (z + 11); cr = np.sqrt((np.sqrt(x * x + ((z + 11) * 1.05) ** 2) - nr) ** 2 + (yy * nt / nh) ** 2) - nt * .8; return smin(d, cr, 9)                                                    # rolled collar
    return f


def pants_sdf(o):
    m, a, b, c = o; tr = [[380, 78, 64, -6], [420, 87, 69, -7], [462, 82, 65, -6], [505, 73 + m, 57, -4]]

    def f(x0, y, z):
        x = np.abs(x0); d = trunk(x, y, z, tr, 2.15, 12); an = np.arctan2(x - 49, z)
        l = np.minimum(cap(x, y, z, [42, 404, -4], [48, 234, 1], a + 6, b), cap(x, y, z, [48, 234, 1], [50, 76, -3], b, c)) - 1.5 * np.sin(y * .17 + np.sin(an) * 1.2) * (bump(y, 232, 34) * np.clip(.4 - z / 30, 0, 1) + .8 * bump(y, 108, 20))
        l = smax(l, 72 - y, 6); cu = smax(np.abs(np.sqrt((x - 50) ** 2 + (z + 3) ** 2) - c + 2) - 5.5, np.abs(y - 80) - 13, 7); l = smin(l, cu, 4); l = smax(l, 3.5 - x, 5); return smin(d, l, 24)
    return f


def heat(p, t, D, c=.9):
    """weights = temperatures held near each bone's distance D (n, bones), spread over the skin"""
    n = len(p); e = np.concatenate([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]); e = np.concatenate([e, e[:, ::-1]]); A = sparse.coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (n, n)).tocsr(); A.data[:] = 1; dg = np.asarray(A.sum(1)).ravel(); el = np.linalg.norm(p[e[:, 0]] - p[e[:, 1]], axis=1).mean()
    D = np.maximum(D, 4); k = c * (el / D.min(1)) ** 2; P = np.zeros_like(D); P[np.arange(n), D.argmin(1)] = 1; S_ = splu((sparse.diags(1 + k) - sparse.diags(1 / dg) @ A).tocsc()); W = np.stack([S_.solve(k * P[:, j]) for j in range(D.shape[1])], 1); return W / W.sum(1, keepdims=True)


def seg(p, a, b): a = np.array(a, float); v = np.array(b, float) - a; t = np.clip(((p - a) @ v) / (v @ v), 0, 1); return np.linalg.norm(p - a - v * t[:, None], axis=1)


def clean(f, lo, hi, h, n=8):
    p, t = grid(f, lo, hi, h); p = even(f, p, t, n); q = p[t]; a = np.linalg.norm(np.cross(q[:, 1] - q[:, 0], q[:, 2] - q[:, 0]), axis=1)
    # keep the largest connected piece, weld slivers
    c, l = sparse.csgraph.connected_components(sparse.coo_matrix((np.ones(len(t) * 3), (t.ravel(), np.roll(t, 1, 1).ravel())), (len(p),) * 2)); k = l == np.bincount(l).argmax(); p, t, _ = sub(p, t, k); return p, t


def garment(out, name):
    from clothes import save
    top = name in TOPS; f = top_sdf(TOPS[name]) if top else pants_sdf(PANTS[name]); lo, hi = ([-350, 380, -120], [350, 830, 120]) if top else ([-140, 40, -110], [140, 540, 110]); p, t = clean(f, lo, hi, 5.0 if top else 5.2)
    m = p * [-1, 1, 1]
    if top: core = np.sqrt((np.maximum(np.abs(p[:, 0]) - 30, 0)) ** 2 + np.maximum(np.abs(p[:, 2]) - 14, 0) ** 2) + np.maximum(p[:, 1] - 735, 0); arm = lambda q: seg(q, armpt(16), armpt(TL + 20)); D = np.stack([core, arm(p), arm(m)], 1); ids = [0, 1, 2]
    else: core = np.sqrt(np.maximum(np.abs(p[:, 0]) - 20, 0) ** 2 + np.maximum(np.abs(p[:, 2]) - 10, 0) ** 2 + np.maximum(425 - p[:, 1], 0) ** 2); leg = lambda q: np.minimum(seg(q, [46, 392, -4], [48, 234, 2]), seg(q, [48, 234, 2], [50, 40, -4])); D = np.stack([core, leg(p), leg(m)], 1)
    W = heat(p, t, D); W = np.concatenate([W, np.zeros((len(p), 13))], 1); n = grad(f, p, 1.2); ao = bake_ao(p, n, [(p, t)], 40, 60, 2.); L = lap(len(p), t); ao = .4 * ao + .6 * (L @ ao)
    x = np.abs(p[:, 0]); y = p[:, 1]; T, nn, z, r = armco(p); arm_ = (T > 70) & (r < 75) & (x > 104)
    if top:
        o = TOPS[name]; hy, hh, _, _ = o['hem']; _, nt, ny, nh = o['neck']; col_ = (~arm_) & (y > ny - nh * 1.0 + .12 * (p[:, 2] + 11)) & (np.hypot(x, p[:, 2] + 11) < o['neck'][0] + nt + 8); edge = lambda d: np.clip(.5 + d / 14, 0, 1); rib = np.where(arm_, edge(T - TL + 20), np.maximum(edge(hy + hh + 1 - y), np.where(np.hypot(x, p[:, 2] + 11) < o['neck'][0] + nt + 14, edge(y - ny + nh - .12 * (p[:, 2] + 11)), 0)))
    else: rib = np.clip(.5 + np.maximum(94 - y, y - 488) / 14, 0, 1)
    save(out, name, p, t, n, W, np.stack([np.clip(ao * 1.06, 0, 1), rib.astype(float), arm_.astype(float), 0 * y], 1))


# ---- hand: short soft tapering fingers, no wrinkles. Same frame and bones as clothes.py: t along the arm from the wrist, n back of the hand, z thumb side
FING = [[(57, 1, 23.5), (24, 15.5, 11), (10.8, 9.9, 9.0, 7.6), 8], [(60, 2, 7.8), (26.5, 17, 11.5), (11.0, 10.1, 9.2, 7.8), 2], [(58, 1.5, -8.4), (25, 16, 11.5), (10.6, 9.8, 8.9, 7.5), -4], [(51, 0, -23.5), (19.5, 12.5, 10), (9.5, 8.7, 7.9, 6.8), -11]]
THUMB = [(10, -4, 16), (29, -9, 35), (46, -12, 47), (60, -13, 54)], (14.5, 12.0, 10.6, 8.6)


def hand(out):
    from clothes import save
    th, tr = np.array(THUMB[0], float), THUMB[1]; J = [th]
    for k, L, _, a in FING:
        d = np.array([np.cos(np.radians(a)), 0, np.sin(np.radians(a))]); q = [np.array(k, float)]
        for l, s in zip(L, (-.05, -.13, -.2)): v = d + [0, s, 0]; q.append(q[-1] + v / np.linalg.norm(v) * l)
        J.append(np.array(q))
    R = [tr] + [q[2] for q in FING]; chain = lambda q, r: (lambda t, n, z: np.minimum(np.minimum(cap(t, n, z, q[0], q[1], r[0], r[1]), cap(t, n, z, q[1], q[2], r[1], r[2])), cap(t, n, z, q[2], q[3], r[2], r[3])))

    def f(t, n, z):
        d = cap(t, n, z, [-40, 0, 0], [4, 0, 0], 18, 18.5); d = smin(d, ell(t, n, z, [34, -.5, 0], [36, 16.5, 33]), 20); d = smin(d, ell(t, n, z, [22, -7, 16], [24, 13, 15]), 14)
        fd = [chain(q, r)(t, n, z) for q, r in zip(J, R)]
        for q in fd[1:]: d = smin(d, q, 8)
        return smin(d, fd[0], 13)
    p, t = clean(f, [-46, -40, -48], [126, 28, 74], 2.3, 6); D = np.stack([chain(q, r)(*p.T) for q, r in zip(J, R)], 1); W = np.zeros((len(p), 16))
    nail = np.zeros(len(p))
    for c, (q, r) in enumerate(zip(J, R)):
        s = np.exp(-(np.maximum(D[:, c] - D.min(1), 0) / 2.6) ** 2); ax = [(q[i + 1] - q[i]) / np.linalg.norm(q[i + 1] - q[i]) for i in range(3)]; g = [soft((((p - q[i]) * ((ax[i] + ax[max(i - 1, 0)]) / np.linalg.norm(ax[i] + ax[max(i - 1, 0)]))).sum(1) + w) / (2 * w)) for i, w in enumerate((16 if c == 0 else 12, 8, 7))]
        W[:, 1 + 3 * c] = s * g[0] * (1 - g[1]); W[:, 2 + 3 * c] = s * g[0] * g[1] * (1 - g[2]); W[:, 3 + 3 * c] = s * g[0] * g[1] * g[2]
        up = np.array([0, 1., 0]) if c else np.array([0, .86, .5]); side = np.cross(ax[2], up); side /= np.linalg.norm(side); u2 = np.cross(side, ax[2]); v = p - q[3] - ax[2] * r[3] * .1; e = 1 - (np.abs(v @ ax[2] / (r[3] * .95)) ** 2.6 + np.abs(v @ side / (r[3] * .72)) ** 2.6); nail = np.maximum(nail, np.clip(e * 3, 0, 1) * (v @ u2 > 0) * s)
    tot = W.sum(1); W /= np.maximum(tot, 1)[:, None]; W[:, 0] = np.maximum(0, 1 - W.sum(1)); L = lap(len(p), t)
    for _ in range(4): W = .4 * W + .6 * (L @ W)
    n = grad(f, p, .8); ao = bake_ao(p, n, [(p, t)], 40, 26, .8); ao = .5 * ao + .5 * (L @ ao); save(out, 'v3_hand', p, t, n, W, np.stack([np.clip(.3 + .72 * ao, 0, 1), nail, 0 * ao, 0 * ao], 1), dict(joints=[np.round(q, 2).tolist() for q in J]))


if __name__ == '__main__':
    out = sys.argv[1]
    for w in sys.argv[2:] or [*TOPS, *PANTS, 'v3_hand']: hand(out) if w == 'v3_hand' else garment(out, w)
