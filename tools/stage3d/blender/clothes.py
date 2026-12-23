"""Bodies, clothes and hands for tools/stage3d/9-people2.js.   python clothes.py out_dir [name ...]
Needs: pip install bpy scikit-image scipy (no GPU, no display). The clothes are real cloth simulations over the body: that is where the folds come from."""
import os
import sys
import time
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from sdf import *

K = .0017                                                          # units -> metres for the cloth solver
BODY = {
    'f': dict(tr=[[400, 74, 58, -4], [440, 80, 62, -6], [500, 66, 50, -2], [548, 57, 45, 0], [610, 66, 52, 3], [660, 72, 55, 4], [712, 70, 46, -4], [752, 44, 36, -10]], sh=30, arm=(29, 23, 17), leg=(46, 34, 24)),
    'm': dict(tr=[[400, 72, 58, -4], [440, 75, 60, -5], [500, 70, 54, -1], [560, 71, 53, 1], [620, 80, 57, 3], [670, 86, 58, 3], [716, 82, 50, -4], [756, 48, 38, -10]], sh=35, arm=(33, 26, 19), leg=(48, 36, 25)),
}


def body(kind):
    B = BODY[kind]

    def f(x0, y, z):
        x = np.abs(x0); d = trunk(x, y, z, B['tr']); d = smin(d, cap(x, y, z, [22, 734, -10], [80, 722, -4], B['sh'], B['sh'] - 1), 26)
        a = np.minimum(cap(x, y, z, armpt(0), armpt(UP), B['arm'][0], B['arm'][1]), cap(x, y, z, armpt(UP), armpt(TL), B['arm'][1], B['arm'][2])); d = smin(d, a, 22)
        d = smin(d, cap(x, y, z, [0, 730, -12], [0, 830, -12], 29, 28), 16)
        l = np.minimum(cap(x, y, z, [42, 420, -2], [48, 234, 2], *B['leg'][:2]), cap(x, y, z, [48, 234, 2], [50, 60, -4], *B['leg'][1:])); return smin(d, l, 14)
    return f


def sim(name, solid, p, t, pin, grow, bend, frames=46, mass=.4, stretch=25, gap=5):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.gravity = (0, -9.8, 0)

    def obj(n, p, t):
        m = bpy.data.meshes.new(n); m.from_pydata((p * K).tolist(), [], t.tolist()); m.update(); o = bpy.data.objects.new(n, m); sc.collection.objects.link(o); return o
    b = obj('body', *solid); g = obj('cloth', p, t); vg = g.vertex_groups.new(name='pin')
    for i in np.nonzero(pin > 0)[0]: vg.add([int(i)], float(pin[i]), 'REPLACE')
    b.modifiers.new('c', 'COLLISION'); b.collision.thickness_outer = gap * K * .5; b.collision.cloth_friction = 6
    cl = g.modifiers.new('cl', 'CLOTH'); s = cl.settings; s.quality = 9; s.mass = mass; s.tension_stiffness = stretch; s.compression_stiffness = stretch; s.shear_stiffness = 10; s.bending_model = 'ANGULAR'; s.bending_stiffness = bend; s.bending_damping = 2; s.air_damping = 2.5
    s.vertex_group_mass = 'pin'; s.pin_stiffness = 1; s.shrink_min = -grow; c = cl.collision_settings; c.use_collision = True; c.distance_min = gap * K * .5; c.use_self_collision = True; c.self_distance_min = 3 * K; c.collision_quality = 3
    cl.point_cache.frame_end = frames; t0 = time.time()
    for f in range(1, frames + 1): sc.frame_set(f)
    q = np.array([v.co for v in g.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh().vertices]) / K; print(name, len(p), 'verts, sim', round(time.time() - t0), 's, moved up to', round(np.abs(q - p).max(), 1)); assert not np.isnan(q).any(); return q


def attrs(p, rib=0., arm=0., extra=0.): n = len(p); f = lambda v: np.full(n, float(v)) if np.isscalar(v) else np.asarray(v, float); return dict(rib=f(rib), arm=f(arm), ex=f(extra))


# ---- tops. loose(x, y, z) = the garment as cut; the simulation lets it hang
TOPS = {
    'sweater': dict(b='f', tr=[[452, 88, 72, -4], [474, 100, 82, -3], [520, 98, 78, 0], [590, 92, 73, 3], [660, 94, 72, 4], [716, 84, 60, -4], [768, 58, 48, -8]], arm=(48, 45, 43), hem=462, hb=(84, 67), grow=.055, bend=9, cuff=33, neck=(47, 13, 778)),
    'tee': dict(b='f', tr=[[436, 101, 84, -6], [480, 92, 75, -4], [548, 77, 62, 0], [610, 80, 64, 3], [660, 84, 65, 4], [716, 80, 56, -4], [768, 56, 46, -8]], arm=(40, 35, 31), hem=446, hb=(86, 68), grow=.05, bend=2.5, cuff=26, neck=(46, 8, 768)),
    'hoodie': dict(b='m', tr=[[440, 90, 74, -5], [466, 106, 86, -3], [520, 104, 82, 0], [590, 101, 78, 3], [660, 105, 77, 4], [716, 94, 64, -4], [772, 62, 52, -10]], arm=(52, 48, 45), hem=450, hb=(86, 70), grow=.06, bend=8, cuff=35, neck=None),
    'shirt': dict(b='m', tr=[[416, 108, 88, -6], [480, 101, 80, -3], [560, 90, 70, 1], [620, 94, 71, 3], [670, 98, 71, 3], [716, 90, 60, -4], [770, 58, 47, -10]], arm=(45, 40, 36), hem=430, hb=(97, 75), grow=.05, bend=3, cuff=30, neck=None),
}


def PANTS_TR(m): return [[392, 84, 68, -6], [430, 90, 72, -7], [470, 84, 66, -5], [512, 74 + 4 * m, 58, -3]]


def ring(rx, rz, z0, y, h, th, tilt=0., rnd=5, cell=5., wob=None):
    """a soft flat band around the body"""
    def f(x, yy, z):
        yy = yy - tilt * (z - z0); q = np.sqrt((x / rx) ** 2 + ((z - z0) / rz) ** 2); k = np.sqrt(x * x + (z - z0) ** 2) / np.maximum(q, .2); d = (q - 1) * k; v = (yy - y) / h; return smax(np.abs(d + th * .5 * v * v) - th * .5, np.abs(yy - y) - h, rnd)
    e = max(rx, rz) + th + 6; p, t = grid(f, [-e, y - h - 40, z0 - e], [e, y + h + 40, z0 + e], cell); return even(f, p, t, 3), t


def cuff(r, t0, h, th, sgn, cell=4.):
    def f(x, y, z):
        q = np.stack([x, y, z], -1); t, n, zz, _ = armco(q); d = np.sqrt(n * n + zz * zz) - r; v = (t - t0) / h; return smax(np.abs(d + th * .6 * v * v) - th * .5, np.abs(t - t0) - h, 4)
    c = armpt(t0); e = r + th + h; p, t = grid(f, [c[0] - e, c[1] - e, -e], [c[0] + e, c[1] + e, e], cell); p = even(f, p, t, 3)
    if sgn < 0: p = p * [-1, 1, 1]; t = t[:, ::-1]
    return p, t


def top(name):
    o = TOPS[name]; B0 = body(o['b']); hips = PANTS_TR(o['b'] == 'm'); B = lambda x, y, z: np.minimum(B0(x, y, z), trunk(np.abs(x), y, z, hips, 2.2, 6)); ra, rb, rc = o['arm']

    def loose(x0, y, z):
        x = np.abs(x0); d = trunk(x, y, z, o['tr'], 2.2, 6); d = smin(d, cap(x, y, z, [26, 730, -8], [84, 722, -4], ra - 2, ra), 26)
        a = np.minimum(cap(x, y, z, armpt(2), armpt(UP), ra, rb), cap(x, y, z, armpt(UP), armpt(TL - 8), rb, rc)); return smin(d, a, 24)
    rc_ = (o['neck'] or (50,))[0] - 4; h = 7.2; p, t = grid(loose, [-350, o['hem'] - 30, -120], [350, 810, 120], h); p = even(loose, p, t, 5); T, n, z, r = armco(p); arm = (T > 70) & (r < 75) & (np.abs(p[:, 0]) > 104)
    hem, nk = o['hem'], (o['neck'] or (0, 0, 770))[2]; end = TL - 22
    keep = np.where(arm, T < end, (p[:, 1] > hem) & ((np.hypot(p[:, 0], (p[:, 2] + 11) * 1.05) > rc_) | (p[:, 1] < 700))); p, t, k = sub(p, t, keep); T, n, z, r = T[k], n[k], z[k], r[k]; arm = arm[k]
    # straight, smooth cut edges
    ev = np.zeros(len(p), bool); ev[edge_verts(t)] = True; lowe = ev & ~arm & (p[:, 1] < 600); p[lowe, 1] = hem; nke = ev & ~arm & (p[:, 1] > 700); q_ = np.hypot(p[nke, 0], (p[nke, 2] + 11) * 1.05); p[nke, 0] *= rc_ / q_; p[nke, 2] = (p[nke, 2] + 11) * rc_ / q_ - 11
    sl = ev & arm; dT = end - T[sl]; p[sl, 0] += np.sign(p[sl, 0]) * R2 * dT; p[sl, 1] -= R2 * dT; T, n, z, r = armco(p); Le = lap_edge(len(p), t)
    for _ in range(6): m_ = lowe | nke; p2_ = .5 * p + .5 * (Le @ p); p[m_] = np.where(np.isfinite(p2_[m_]), p2_[m_], p[m_])
    # the last centimetres are gathered into the ribs and held there
    hx, hz = o['hb']; u = soft((hem + 34 - p[:, 1]) / 30) * ~arm; q = np.sqrt((p[:, 0] / hx) ** 2 + ((p[:, 2] + 5) / hz) ** 2); g = p.copy(); g[:, 0] = p[:, 0] / q; g[:, 2] = (p[:, 2] + 5) / q - 5; gather = name in ('sweater', 'hoodie'); cu = soft((T - end + 24) / 20) * arm; sx = np.sign(p[:, 0])
    ax = np.stack([S[0] + R2 * T, S[1] - R2 * T, 0 * T], 1); ax[:, 0] *= sx; rad = p - ax; rad *= (o['cuff'] / np.maximum(np.linalg.norm(rad, axis=1), 1))[:, None]; tgt = np.where((cu > 0)[:, None], p + (ax + rad - p) * cu[:, None], p + (g - p) * (u if gather else 0 * u)[:, None])
    pin = np.maximum(np.where(~arm & (np.hypot(p[:, 0], (p[:, 2] + 11) * 1.05) < rc_ + 13) & (p[:, 1] > 700), 1., 0.), np.where(arm & (T > end - 9), 1., 0.));
    if gather: pin = np.maximum(pin, np.where(~arm & (p[:, 1] < hem + 9), 1., 0.))
    solid = grid(B, [-345, 330, -90], [345, 850, 90], 6); q = sim(name, solid, tgt, t, pin, o['grow'], o['bend']); ed = np.zeros(len(q), bool); ed[edge_verts(t)] = True; q = taubin(q, t, 3 if name in ('sweater', 'hoodie') else 2, hold=ed)
    for _ in range(8): q[lowe] = .5 * q[lowe] + .5 * (Le @ q)[lowe]
    parts = [(q, t, attrs(q, 0, arm))]
    if gather: a, b = ring(hx + 3, hz + 3, -5, hem + 2, 20, 13); parts.append((a, b, attrs(a, 1, 0)))
    for s in (1, -1): a, b = cuff(o['cuff'] + 1, end + 7, 17 if gather else 11, 11 if gather else 8, s); parts.append((a, b, attrs(a, 1, 1)))
    if o['neck']: rn, th, yn = o['neck']; a, b = ring(rn, rn - 5, -11, yn - 2, 17 if name == 'sweater' else 7, th, .16, cell=4.2); parts.append((a, b, attrs(a, 1, 0)))
    if name == 'hoodie':
        def hood(x0, y, z):
            x = np.abs(x0); a = np.arctan2(x, -(z + 12)) / math.pi            # 0 behind the neck, 1 in front
            yc = 792 - 46 * soft((a - .35) / .65); rr = 66 - 12 * a; th = 26 - 12 * soft(a * 1.2); q = np.sqrt(x * x * .92 + (z + 12) ** 2) - rr
            d = np.sqrt((q * .92) ** 2 + ((y - yc) * .8) ** 2) - th; back = ell(x, y, z, [0, 744, -70], [66, 58, 30]); d = smin(d, back, 26); d = smax(d, -ell(x, y, z, [0, 812, -14], [50, 52, 50]), 10); return smax(d, 14 - np.sqrt((x * 1.3) ** 2 + (np.maximum(0, 760 - y)) ** 2 + np.minimum(0, z - 20) ** 2), 6)
        a, b = grid(hood, [-120, 670, -125], [120, 850, 90], 5); a = even(hood, a, b, 3); parts.append((a, b, attrs(a, 0, 0, 1)))

        def pocket(x0, y, z):
            x = np.abs(x0); edge = np.maximum(np.maximum(y - 566, 474 - y), x - (66 - 30 * soft((y - 500) / 60))); return smax(np.abs(front(x, y, z) - 6) - 5, edge, 6)
        from scipy.spatial import cKDTree
        fr = q[(q[:, 2] > 20) & ~arm]; tree = cKDTree(fr[:, :2])

        def front(x, y, z): sh = x.shape; d, i = tree.query(np.stack([x.ravel(), y.ravel()], 1), k=8); w = 1 / (d + 3) ** 2; zz = (fr[i, 2] * w).sum(1) / w.sum(1); return z - zz.reshape(sh)
        a, b = grid(pocket, [-80, 464, 30], [80, 576, 110], 4.5); a = taubin(a, b, 5); parts.append((a, b, attrs(a, 0, 0, 1)))
        for s in (1, -1):
            pts = np.array([[s * 20, 744, 0], [s * 23, 715, 0], [s * 25, 670, 0], [s * 24, 634, 0]], float); zz = -front(pts[:, 0], pts[:, 1], np.zeros(4)); pts[:, 2] = zz + [3, 5, 5, 5]
            f = lambda x, y, z: np.minimum(np.minimum(cap(x, y, z, pts[0], pts[1], 3.6, 3.6), cap(x, y, z, pts[1], pts[2], 3.6, 3.6)), np.minimum(cap(x, y, z, pts[2], pts[3], 3.6, 3.6), cap(x, y, z, pts[3], pts[3] + [0, -9, 0], 5, 5)))
            a, b = grid(f, pts.min(0) - 22, pts.max(0) + 14, 2.6); parts.append((a, b, attrs(a, 0, 0, 2)))
    if name == 'shirt':
        def coll(x0, y, z):                                         # two collar wings folded over a stand
            x = np.abs(x0); a = np.arctan2(x, z + 12) / math.pi; rr = 49 + (786 - y) * .42 * (1 - .15 * a); q = np.sqrt((x * .98) ** 2 + ((z + 12) * 1.06) ** 2) - rr; low = 742 - 20 * np.exp(-((a - .16) / .10) ** 2) + 8 * a; e = np.maximum(np.maximum(y - 788 - 0 * a, low - y), (.045 + .0022 * np.maximum(0, 788 - y) - a) * 130); return smax(np.abs(q) - 4, e, 5)
        a, b = grid(coll, [-100, 705, -90], [100, 800, 90], 4); a = even(coll, a, b, 2); parts.append((a, b, attrs(a, 0, 0, 1)))
    return parts, solid


# ---- trousers
def pants(kind):
    B = body(kind); m = kind == 'm'; tr = [[392, 82, 66, -6], [430, 88, 70, -7], [470, 82, 64, -5], [512, 72 + 4 * m, 56, -3]]

    def loose(x0, y, z):
        x = np.abs(x0); d = trunk(x, y, z, tr, 2.2, 6); l = np.minimum(cap(x, y, z, [43, 404, -3], [49, 234, 2], 56, 46 + m), cap(x, y, z, [49, 234, 2], [51, 66, -2], 46 + m, 43 + 2 * m)); l = smax(l, 4.5 - x, 5); return smin(d, l, 13)
    p, t = grid(loose, [-135, 40, -100], [135, 540, 100], 6.6); p = even(loose, p, t, 5); keep = (p[:, 1] > 84) & (p[:, 1] < 504); p, t, _ = sub(p, t, keep); pin = np.where(p[:, 1] > 474, 1., 0.); pin = np.maximum(pin, np.where(p[:, 1] < 92, 1., 0.))
    solid = grid(B, [-130, 20, -85], [130, 560, 85], 6); q = sim('pants_' + kind, solid, p, t, pin, .035, 14, stretch=30); ed = np.zeros(len(q), bool); ed[edge_verts(t)] = True; q = taubin(q, t, 6, hold=ed); parts = [(q, t, attrs(q))]
    for s in (1, -1):                                               # turned-up hems
        def f(x, y, z): d = np.sqrt((x - 51) ** 2 + (z + 2) ** 2) - (45.5 + 2 * m); return smax(np.abs(d) - 3.6, np.abs(y - 88) - 15, 5)
        a, b = grid(f, [-8, 62, -64], [112, 114, 62], 4); a = even(f, a, b, 2)
        if s < 0: a = a * [-1, 1, 1]; b = b[:, ::-1]
        parts.append((a, b, attrs(a, 1)))
    a, b = ring(75 + 4 * m, 59, -3, 500, 13, 7, cell=5); parts.append((a, b, attrs(a, 1, 1))); return parts, solid


# ---- low sneaker (right foot): sole, toe cap, tongue, collar, laces. ex: 0 cloth, 1 rubber, 2 lace, 3 sock, 4 skin
def shoe():
    foot = lambda z: 32 - 3.5 * soft((z - 40) / 45) - 5 * soft((-z - 12) / 32)
    cx = lambda z: 51 + 2.5 * soft((z - 10) / 60)

    def outline(x, z, g=0.): zc = np.clip(z, -14, 58); return np.sqrt((x - cx(z)) ** 2 + ((z - zc) * .92) ** 2) - foot(z) - g

    def upper(x, y, z):
        top_y = 60 - 30 * soft((z + 2) / 52) + 4 * soft((-z - 18) / 24); d = smin(ell(x, y, z, [52, 22, 26], [33, 29, 60]), ell(x, y, z, [50, 40, -10], [30, 34, 32]), 22); d = smax(d, outline(x, z, 0), 6); d = smax(d, y - top_y - 6, 7); hole = cap(x, y, z, [50, 40, -6], [50, 90, -10], 20, 23); return smax(smax(d, -hole, 6), 10 - y, 4)
    sole = lambda x, y, z: smax(outline(x, z, 3.5 + 1.2 * np.sin(np.clip(y, 0, 20) / 20 * math.pi)), np.abs(y - 10.5 - 3 * soft((z - 50) / 30)) - 10.5, 5)
    toe = lambda x, y, z: smax(ell(x, y, z, [53, 14, 56], [32, 24, 34]), 55 - z + (y - 14) * .35, 3)
    tongue = lambda x, y, z: smax(np.abs(ell(x, y, z, [50, 38, 0], [21, 60, 30])) - 3, np.maximum(34 - y, np.maximum(y - 76, 6 - z)), 5)
    P = []; box = ([10, -4, -56], [94, 96, 98])
    for f, ex, h in ((upper, 0, 2.7), (sole, 1, 2.7), (toe, 1, 2.7), (tongue, 0, 2.7)): a, b = grid(f, *box, h); P.append((a, b, attrs(a, 0, 0, ex)))
    for i in range(4):
        z0, y0 = 14 + i * 11, 59 - i * 6.6; f = lambda x, y, z: np.sqrt((np.sqrt(((x - 51) / 17) ** 2 + ((y - y0 + 15) / 15) ** 2) * 15 - 15) ** 2 + (z - z0 - (x - 51) * .10 * (-1) ** i) ** 2) - 3.3; g = lambda x, y, z: smax(f(x, y, z), y0 - 8 - y, 2); a, b = grid(g, [26, y0 - 14, z0 - 10], [78, y0 + 8, z0 + 10], 2.); P.append((a, b, attrs(a, 0, 0, 2)))
    for s in (1, -1): f = lambda x, y, z: np.sqrt((np.sqrt(((x - 51 - s * 12) / 12) ** 2 + ((y - 64 + s * (x - 51) * .25) / 6.5) ** 2) * 8 - 8) ** 2 + (z - 20) ** 2) - 2.8; a, b = grid(f, [22, 46, 8], [80, 80, 32], 2.); P.append((a, b, attrs(a, 0, 0, 2)))
    f = lambda x, y, z: smax(cap(x, y, z, [50, 40, -6], [50, 130, -4], 22, 24), y - 82, 3); a, b = grid(f, [18, 30, -40], [82, 96, 30], 3.); P.append((a, b, attrs(a, 0, 0, 3)))
    f = lambda x, y, z: cap(x, y, z, [50, 70, -5], [49, 140, -3], 19.5, 24); a, b = grid(f, [18, 44, -40], [82, 150, 30], 4.); P.append((a, b, attrs(a, 0, 0, 4))); return P


# ---- hand (right), own frame: t from the wrist along the arm, n = back of the hand, z = thumb side. Bones: 0 hand, 1-3 thumb, 4-6 index, 7-9 middle, 10-12 ring, 13-15 little
FING = [  # knuckle (t, n, z), lengths of the three parts, radii, spread in degrees
    [(56, 2.5, 21), (27, 18, 15), (8.7, 7.7, 6.9, 6.0), 6], [(59, 3.5, 7), (30, 20, 16), (9.0, 8.0, 7.1, 6.1), 1], [(57, 3, -7), (28, 19, 15.5), (8.6, 7.6, 6.8, 5.9), -4], [(51, 1.5, -20), (22, 14.5, 13.5), (7.6, 6.7, 6.0, 5.2), -10]]
THUMB = [(12, -5, 15), (30, -10, 33), (47, -13, 45), (64, -14, 51)], (12.5, 10.2, 8.8, 7.4)


def joints():
    J = [np.array(THUMB[0], float)]
    for (k, L, _, a) in FING:
        d = np.array([math.cos(math.radians(a)), 0, math.sin(math.radians(a))]); q = [np.array(k, float)]; dr = [-.03, -.10, -.16]
        for l, s in zip(L, dr): v = d + [0, s, 0]; q.append(q[-1] + v / np.linalg.norm(v) * l)
        J.append(np.array(q))
    return J


def hand():
    J = joints(); th, tr = THUMB; th = np.array(th, float)

    def palm(t, n, z):
        d = cap(t, n, z, [-40, 0, 0], [2, 0, 0], 16.5, 16.5); d = smin(d, ell(t, n, z, [6, -1, 1], [24, 14, 20]), 14)
        for q, r in zip(J[1:], (10.5, 11, 10.5, 9.5)): d = smin(d, cap(t, n, z, [10, 0, q[0][2] * .55], q[0] + [-3, -1, 0], 11.5, r), 9)
        d = smin(d, ell(t, n, z, [22, -9, 17], [23, 11, 13]), 12); d = smin(d, ell(t, n, z, [24, -7, -17], [25, 9, 10]), 10); return smax(d, -ell(t, n, z, [36, -23, 1], [18, 10, 10]), 12)      # ball of the thumb, heel, hollow

    def finger(q, r):
        def f(t, n, z):
            d = 1e3
            for i in range(3): d = np.minimum(d, cap(t, n, z, q[i], q[i + 1] - (0 if i < 2 else 0) * q[i], r[i], r[i + 1]))
            for i in (0, 1): d = smin(d, ell(t, n, z, q[i + 1] + [0, .9, 0], [r[i + 1] * 1.05, r[i + 1] * .98, r[i + 1] * 1.07]), 4)
            return smin(d, ell(t, n, z, q[2] * .35 + q[3] * .65 + [0, -1.6, 0], [r[2] * 1.25, r[2] * .85, r[2] * .95]), 4)            # finger pad
        return f
    tf = lambda t, n, z: smin(smin(cap(t, n, z, th[0], th[1], tr[0], tr[1]), cap(t, n, z, th[1], th[2], tr[1], tr[2]), 5), smin(cap(t, n, z, th[2], th[3], tr[2], tr[3]), ell(t, n, z, th[2] * .4 + th[3] * .6 + [0, -1.5, 0], [11, 7, 8.6]), 5), 4)
    F = [finger(q, r[2]) for q, r in zip(J[1:], FING)]

    def f(t, n, z):
        d = palm(t, n, z); fd = [g(t, n, z) for g in F]
        for i in range(4): d = smin(d, fd[i], 6.5)
        return smin(d, tf(t, n, z), 10)
    p, t = grid(f, [-46, -40, -42], [132, 26, 68], 1.9); p = even(f, p, t, 3)
    # nails: a shallow plate pressed into the back of each tip
    nail = np.zeros(len(p)); N = grad(f, p, .8); tips = [(q[2] * .30 + q[3] * .70, (q[3] - q[2]) / np.linalg.norm(q[3] - q[2]), r[2][3], np.array([0, 1., 0])) for q, r in zip(J[1:], FING)] + [(th[2] * .3 + th[3] * .7, (th[3] - th[2]) / np.linalg.norm(th[3] - th[2]), tr[3], np.array([0, .86, .5]))]
    for c, d, r, up in tips:
        side = np.cross(d, up); up2 = np.cross(side, d); up2 /= np.linalg.norm(up2); v = p - c - d * r * .55; a = v @ d / (r * 1.25); b = v @ side / (r * .82 * np.linalg.norm(side)); e = 1 - (np.abs(a) ** 3 + np.abs(b) ** 3); w = np.clip(e * 3.5, 0, 1) * (v @ up2 > 0); rim = np.clip(1 - np.abs(e - .02) / .16, 0, 1) * (v @ up2 > 0); p = p - N * (rim * .75)[:, None] + N * (w * .3)[:, None]; nail = np.maximum(nail, w)
    # weights: nearest bone chain, soft at the joints
    ch = [th] + J[1:]; rad = [tr] + [r[2] for r in FING]; D = np.stack([np.min([cap(*p.T, q[i], q[i + 1], r[i], r[i + 1]) for i in range(3)], 0) for q, r in zip(ch, rad)], 1); D[:, 0] -= 1.; best = D.argmin(1); W = np.zeros((len(p), 16))
    for c in range(5):
        # share of each finger falls off between neighbours so the webs stretch instead of tearing
        s = np.exp(-(np.maximum(D[:, c] - D.min(1), 0) / 2.2) ** 2); q = ch[c]; ax = [(q[i + 1] - q[i]) / np.linalg.norm(q[i + 1] - q[i]) for i in range(3)]; g = [soft((((p - q[i]) * (ax[i] if i == 0 else (ax[i] + ax[i - 1]) / np.linalg.norm(ax[i] + ax[i - 1]))).sum(1) + r0) / (2 * r0)) for i, r0 in enumerate((14 if c == 0 else 9, 6, 5.5))]
        W[:, 1 + 3 * c] = s * g[0] * (1 - g[1]); W[:, 2 + 3 * c] = s * g[0] * g[1] * (1 - g[2]); W[:, 3 + 3 * c] = s * g[0] * g[1] * g[2]
    tot = W.sum(1); W /= np.maximum(tot, 1)[:, None]; W[:, 0] = np.maximum(0, 1 - W.sum(1)); L = lap(len(p), t)
    for _ in range(3): W = .5 * W + .5 * (L @ W)
    nn = normals(p, t); ao = bake_ao(p, nn, [(p, t)], 40, 26, .6); return p, t, nn, W, nail, np.clip(.25 + .75 * ao, 0, 1), ch


# ---- skin weights. Bones of 9-people2.js: 0 hips 1 waist 2 chest 3 head | right 4 upper arm 5 elbow (half) 6 forearm 7 leg 8 knee (half) 9 shin | left 10..15
def bind(p, t, what, arm=None):
    x = np.abs(p[:, 0]); y = p[:, 1]; T, n, z, r = armco(p); W = np.zeros((len(p), 16)); sd = np.where(p[:, 0] < 0, 6, 0); ix = np.arange(len(p))
    if what == 'top':
        a = soft((74 - r) / 34) * soft((T + 26) / 74); e1 = soft((T - UP + 34) / 40); e2 = soft((T - UP + 4) / 40); a = np.where(T > 90, np.maximum(a, soft((T - 90) / 24) * (x > 110)), a); W[ix, 4 + sd] = a * (1 - e1); W[ix, 5 + sd] = a * (e1 - e1 * e2); W[ix, 6 + sd] = a * e1 * e2
        u = soft((y - 446) / 90); v = soft((y - 556) / 100); W[:, 0] = (1 - a) * (1 - u); W[:, 1] = (1 - a) * u * (1 - v); W[:, 2] = (1 - a) * u * v
    else:
        a = soft((436 - y) / 96) * soft(x / 34 + .5); k1 = soft((276 - y) / 44); k2 = soft((236 - y) / 44); o = 0 * x; W[ix, 7 + sd] = a * (1 - k1); W[ix, 8 + sd] = a * (k1 - k1 * k2); W[ix, 9 + sd] = a * k1 * k2; m = (1 - a); lf = soft(.5 + p[:, 0] / 34); 
        W[:, 0] = m; near = soft((436 - y) / 96); W[:, 0] = m
        W[ix, 7 + (6 - sd)] = near * np.clip(1 - soft(x / 34 + .5), 0, 1); W[:, 0] = np.clip(1 - W[:, 1:].sum(1), 0, 1)
    L = lap(len(p), t)
    for _ in range(4): W = .4 * W + .6 * (L @ W)
    return W


# ---- output: one flat record per mesh, quantised
def save(out, name, p, t, n, W, ch, meta=None):
    """ch: (count, 4) extra channels 0..1 -> aux (ao, rib, arm, ex / 4)"""
    import base64
    import json
    p = np.asarray(p); lo, hi = p.min(0), p.max(0); q = np.round((p - lo) / (hi - lo) * 65535).astype('<u2'); o = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, o, 1); w = w / w.sum(1, keepdims=True); wq = np.round(w * 255).astype('u1'); b = b''.join([q.tobytes(), np.round(n * 127).astype('i1').tobytes(), o.astype('u1').tobytes(), wq.tobytes(), np.round(np.clip(ch, 0, 1) * 255).astype('u1').tobytes(), t.astype('<u4' if len(p) > 65535 else '<u2').tobytes()])
    json.dump(dict(v=len(p), t=len(t), lo=lo.round(3).tolist(), hi=hi.round(3).tolist(), **(meta or {}), d=base64.b64encode(b).decode()), open(os.path.join(out, name + '.json'), 'w')); print(name, len(p), 'verts', len(t), 'tris', len(b) // 1024, 'KB')


def finish(out, name, parts, solid, what):
    p, t, a = join(parts); n = np.concatenate([normals(q, s) for q, s, _ in parts]); W = np.concatenate([bind(q, s, what) for q, s, _ in parts]); ao = bake_ao(p, n, [(p, t), solid], 40, 60, 2.5); L = lap(len(p), t); ao = .5 * ao + .5 * (L @ ao); save(out, name, p, t, n, W, np.stack([np.clip(ao * 1.08, 0, 1), a['rib'], a['arm'], a['ex'] / 4], 1))


if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True); want = sys.argv[2:] or ['sweater', 'tee', 'hoodie', 'shirt', 'pants_f', 'pants_m', 'shoe', 'hand']
    for w in want:
        if w in TOPS: finish(out, w, *top(w), 'top')
        elif w.startswith('pants'): finish(out, w, *pants(w[-1]), 'legs')
        elif w == 'shoe': P = shoe(); p, t, a = join(P); n = np.concatenate([normals(q, s) for q, s, _ in P]); W = np.zeros((len(p), 16)); toe = soft((p[:, 2] - 30) / 22) * (a['ex'] < 3); W[:, 1] = toe; W[:, 0] = 1 - toe; ao = bake_ao(p, n, [(p, t)], 40, 26, .8); save(out, w, p, t, n, W, np.stack([ao, a['rib'], a['arm'], a['ex'] / 4], 1))
        elif w == 'hand': p, t, n, W, nail, ao, ch = hand(); save(out, w, p, t, n, W, np.stack([ao, nail, 0 * ao, 0 * ao], 1), dict(joints=[np.round(np.asarray(q), 2).tolist() for q in ch]))
