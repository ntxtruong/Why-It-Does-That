"""Distance functions and mesh helpers shared by the model builders. Units and axes are those of tools/stage3d (y up, z to the viewer, 1000 = head height)."""
import math
import numpy as np
from scipy import sparse
from skimage.measure import marching_cubes

R2 = math.sqrt(.5); S = np.array([84., 724.]); UP, FORE = 162., 142.; TL = UP + FORE     # RIG3: arms at 45 degrees


def smin(a, b, k):
    h = np.maximum(k - np.abs(a - b), 0) / k
    return np.minimum(a, b) - h * h * k * .25


def smax(a, b, k): return -smin(-a, -b, k)


def ell(x, y, z, c, r):
    a, b, d = (x - c[0]) / r[0], (y - c[1]) / r[1], (z - c[2]) / r[2]
    k0 = np.sqrt(a * a + b * b + d * d); k1 = np.sqrt((a / r[0]) ** 2 + (b / r[1]) ** 2 + (d / r[2]) ** 2) + 1e-9
    return k0 * (k0 - 1) / k1


def cap(x, y, z, a, b, ra, rb):
    a = np.array(a, float); b = np.array(b, float); v = b - a
    t = np.clip(((x - a[0]) * v[0] + (y - a[1]) * v[1] + (z - a[2]) * v[2]) / (v @ v), 0, 1)
    return np.sqrt((x - a[0] - v[0] * t) ** 2 + (y - a[1] - v[1] * t) ** 2 + (z - a[2] - v[2] * t) ** 2) - (ra + (rb - ra) * t)


def soft(u): u = np.clip(u, 0, 1); return u * u * (3 - 2 * u)


def armpt(t, n=0, z=0): return [S[0] + R2 * t + R2 * n, S[1] - R2 * t + R2 * n, z]


def armco(p):
    """along the arm from the shoulder, outward (up), forward; radius from the arm axis"""
    ax = np.abs(p[..., 0]) - S[0]; ay = p[..., 1] - S[1]
    t = (ax - ay) * R2; n = (ax + ay) * R2; tc = np.clip(t, 0, TL)
    return t, n, p[..., 2], np.sqrt((t - tc) ** 2 + n ** 2 + p[..., 2] ** 2)


def prof(y, ks):
    """smooth interpolation of a table [y, rx, rz, z0]"""
    ks = np.array(ks, float); i = np.clip(np.searchsorted(ks[:, 0], y) - 1, 0, len(ks) - 2)
    u = soft((y - ks[i, 0]) / (ks[i + 1, 0] - ks[i, 0])); return [ks[i, j] + (ks[i + 1, j] - ks[i, j]) * u for j in range(1, ks.shape[1])]


def trunk(x, y, z, ks, e=2.25, cap_r=14):
    rx, rz, z0 = prof(y, ks); q = (np.abs(x / rx) ** e + np.abs((z - z0) / rz) ** e) ** (1 / e)
    k = np.minimum(rx, rz) * .3 + .7 * np.sqrt(x * x + (z - z0) ** 2) / np.maximum(q, .2)
    return smax((q - 1) * k, np.maximum(y - ks[-1][0], ks[0][0] - y), cap_r)


def grid(f, lo, hi, h):
    g = [np.arange(a, b + h, h) for a, b in zip(lo, hi)]; X, Y, Z = np.meshgrid(*g, indexing='ij')
    p, t, _, _ = marching_cubes(f(X, Y, Z).astype(np.float32), 0, spacing=(h,) * 3); return p.astype(float) + np.array(lo), t


def grad(f, p, e=1.):
    g = np.stack([f(*(p + d).T) - f(*(p - d).T) for d in np.eye(3) * e], 1); return g / np.maximum(np.linalg.norm(g, axis=1, keepdims=True), 1e-9)


def lap(n, t):
    e = np.concatenate([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]); e = np.concatenate([e, e[:, ::-1]])
    A = sparse.coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (n, n)).tocsr(); A.data[:] = 1; d = np.asarray(A.sum(1)).ravel(); return sparse.diags(1 / np.maximum(d, 1)) @ A


def edge_verts(t):
    e = np.sort(np.concatenate([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]), 1); u, c = np.unique(e, axis=0, return_counts=True); return np.unique(u[c == 1])


def lap_edge(n, t):
    """average of the two neighbours along an open edge"""
    e = np.sort(np.concatenate([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]), 1); u, c = np.unique(e, axis=0, return_counts=True); e = u[c == 1]; e = np.concatenate([e, e[:, ::-1]])
    A = sparse.coo_matrix((np.ones(len(e)), (e[:, 0], e[:, 1])), (n, n)).tocsr(); d = np.asarray(A.sum(1)).ravel(); return sparse.diags(1 / np.maximum(d, 1)) @ A


def even(f, p, t, n=6):
    """even out the triangles: slide along the surface, then back onto f = 0"""
    L = lap(len(p), t)
    for _ in range(n):
        p = p + .6 * (L @ p - p)
        for _ in range(2): N = grad(f, p); p = p - N * np.clip(f(*p.T), -4, 4)[:, None]
    return p


def sub(p, t, keep):
    ix = -np.ones(len(p), int); k = np.zeros(len(p), bool); tt = t[keep[t].all(1)]; k[np.unique(tt)] = True; ix[k] = np.arange(k.sum()); return p[k], ix[tt], k


def normals(p, t):
    c = np.cross(p[t[:, 1]] - p[t[:, 0]], p[t[:, 2]] - p[t[:, 0]]); n = np.zeros_like(p)
    for i in range(3): np.add.at(n, t[:, i], c)
    return n / np.maximum(np.linalg.norm(n, axis=1, keepdims=True), 1e-9)


def taubin(p, t, n=4, a=.5, b=-.52, hold=None):
    L = lap(len(p), t)
    for i in range(2 * n):
        q = p + (a if i % 2 == 0 else b) * (L @ p - p); p = q if hold is None else np.where(hold[:, None], p, q)
    return p


def join(parts):
    """[(p, t, dict of per-vertex arrays)] -> one mesh"""
    P, T, A, o = [], [], {}, 0
    for p, t, a in parts:
        P.append(p); T.append(t + o); o += len(p)
        for k, v in a.items(): A.setdefault(k, []).append(v)
    return np.concatenate(P), np.concatenate(T), {k: np.concatenate(v) for k, v in A.items()}


def bake_ao(p, n, solids, rays=48, dist=70, self_eps=1.5):
    """share of the hemisphere above each vertex that is open; solids = [(points, triangles)]"""
    from mathutils import Vector
    from mathutils.bvhtree import BVHTree
    P, T, _ = join([(a, b, {}) for a, b in solids]); B = BVHTree.FromPolygons(P.tolist(), T.tolist()); out = np.ones(len(p))
    i = np.arange(rays) + .5; ph = i * 2.399963; r = np.sqrt(i / rays); L = np.stack([r * np.cos(ph), r * np.sin(ph), np.sqrt(1 - r * r)], 1)
    for k in range(len(p)):
        w = n[k]; u = np.cross(w, [0, 1, 0] if abs(w[1]) < .9 else [1, 0, 0]); u /= np.linalg.norm(u) + 1e-9; v = np.cross(w, u); D = L @ np.stack([u, v, w]); o = Vector(p[k] + w * self_eps); s = 0
        for d in D:
            h = B.ray_cast(o, Vector(d), dist)[3]
            if h is not None: s += 1 - (h / dist) ** 1.5
        out[k] = 1 - s / rays
    return out
