import base64
import sys

import bpy
import numpy as np
from skimage.measure import marching_cubes

CELL = 0.004
LOW = np.array([-0.125, -0.07, -0.345])
HIGH = np.array([0.185, 0.14, 0.11])
FACES = 4200
SPAN = 0.4

FINGERS = {
    "index": dict(base=(0.062, 0.0, -0.142), splay=7, lengths=(0.056, 0.036, 0.027), bend=(6, 20, 16), wide=(0.0215, 0.0195, 0.018, 0.0155)),
    "middle": dict(base=(0.0215, -0.002, -0.150), splay=1.5, lengths=(0.062, 0.041, 0.029), bend=(8, 22, 17), wide=(0.022, 0.020, 0.0183, 0.0158)),
    "ring": dict(base=(-0.0195, -0.001, -0.144), splay=-4.5, lengths=(0.057, 0.038, 0.028), bend=(12, 24, 18), wide=(0.021, 0.019, 0.0175, 0.015)),
    "pinky": dict(base=(-0.057, 0.003, -0.126), splay=-12, lengths=(0.044, 0.028, 0.024), bend=(16, 26, 18), wide=(0.0185, 0.0165, 0.015, 0.0132)),
}
THUMB = [(0.040, 0.000, -0.018), (0.088, 0.010, -0.066), (0.118, 0.022, -0.112), (0.130, 0.040, -0.150)]
THUMB_WIDE = (0.030, 0.0265, 0.0225, 0.0175)


def chain(base, splay, lengths, bend, wide):
    points, lift, turn = [np.array(base)], 0.0, np.radians(splay)
    for length, more in zip(lengths, bend):
        lift += np.radians(more)
        points.append(points[-1] + length * np.array([np.sin(turn) * np.cos(lift), np.sin(lift), -np.cos(turn) * np.cos(lift)]))
    return points, wide


def cone(at, a, b, ra, rb):
    a, b = np.array(a), np.array(b)
    way = b - a
    t = np.clip(((at - a) @ way) / (way @ way), 0, 1)
    return np.linalg.norm(at - a - t[..., None] * way, axis=-1) - (ra + (rb - ra) * t)


def egg(at, centre, size):
    size = np.array(size)
    k0 = np.linalg.norm((at - centre) / size, axis=-1)
    k1 = np.linalg.norm((at - centre) / size**2, axis=-1)
    return k0 * (k0 - 1) / np.maximum(k1, 1e-9)


def slab(at, a, b, half_a, half_b, thick, soft):
    t = np.clip((a - at[..., 2]) / (a - b), 0, 1)
    half = half_a + (half_b - half_a) * np.sin(t * np.pi / 2)
    d = np.stack([np.abs(at[..., 0]) - half + soft, np.abs(at[..., 1] + 0.006) - thick + soft, np.maximum(b - at[..., 2], at[..., 2] - a) + soft], -1)
    return np.linalg.norm(np.maximum(d, 0), axis=-1) + np.minimum(d.max(-1), 0) - soft


def merge(a, b, k):
    h = np.maximum(k - np.abs(a - b), 0) / k
    return np.minimum(a, b) - h * h * k / 4


def carve(a, b, k):
    return -merge(-a, b, k)


fingers = {name: chain(**spec) for name, spec in FINGERS.items()}


def hand(at):
    palm = slab(at, 0.012, -0.150, 0.052, 0.083, 0.0235, 0.022)
    wrist = cone(at * np.array([1, 1.28, 1]), (0, -0.006, 0.10), (0, -0.006, -0.01), 0.046, 0.047)
    body = merge(wrist, palm, 0.05)
    body = merge(body, egg(at, (0.046, 0.010, -0.052), (0.034, 0.024, 0.050)), 0.026)
    body = merge(body, egg(at, (-0.046, 0.007, -0.062), (0.028, 0.021, 0.055)), 0.026)
    for points, _ in fingers.values():
        body = merge(body, egg(at, points[0] + np.array([0, 0.006, 0.010]), (0.021, 0.017, 0.020)), 0.016)
    body = carve(body, egg(at, (0.002, 0.040, -0.088), (0.038, 0.027, 0.046)), 0.024)
    digits = np.full(at.shape[:-1], 9.0)
    for points, wide in fingers.values():
        finger = np.full(at.shape[:-1], 9.0)
        for i in range(3):
            finger = merge(finger, cone(at, points[i], points[i + 1], wide[i], wide[i + 1]), 0.006)
            pad = (points[i] + points[i + 1]) / 2 + np.array([0, wide[i] * 0.38, 0])
            finger = merge(finger, egg(at, pad, (wide[i] * 0.78, wide[i] * 0.78, np.linalg.norm(points[i + 1] - points[i]) * 0.48)), 0.008)
        digits = merge(digits, finger, 0.0035)
    thumb = np.full(at.shape[:-1], 9.0)
    for i in range(3):
        thumb = merge(thumb, cone(at, THUMB[i], THUMB[i + 1], THUMB_WIDE[i], THUMB_WIDE[i + 1]), 0.010)
    return merge(merge(body, digits, 0.017), thumb, 0.022)


def near_line(at, a, b, reach):
    return np.exp(-((cone(at, a, b, 0, 0) / reach) ** 2))


def shade(at, up):
    fold = np.zeros(len(at))
    for points, wide in fingers.values():
        for i, joint in enumerate(points[:3]):
            side = np.array([wide[i], 0, 0])
            spot = joint + np.array([0, wide[i] * 1.05, 0.004 if i else -0.006])
            fold = np.maximum(fold, near_line(at, spot - side, spot + side, 0.0036))
    lines = [
        [(0.074, 0.02, -0.104), (0.030, 0.008, -0.098), (-0.010, 0.006, -0.080), (-0.040, 0.016, -0.050)],
        [(-0.076, 0.018, -0.108), (-0.030, 0.010, -0.122), (0.014, 0.012, -0.128), (0.040, 0.018, -0.142)],
        [(0.074, 0.02, -0.104), (0.034, 0.014, -0.084), (0.012, 0.014, -0.050), (0.008, 0.016, -0.014)],
    ]
    for line in lines:
        for a, b in zip(line, line[1:]):
            fold = np.maximum(fold, 0.8 * near_line(at, a, b, 0.0036))
    warm = np.zeros(len(at))
    for points, _ in fingers.values():
        warm = np.maximum(warm, np.exp(-((np.linalg.norm(at - points[3], axis=1) / 0.026) ** 2)))
    warm = np.maximum(warm, np.exp(-((np.linalg.norm(at - np.array(THUMB[3]), axis=1) / 0.03) ** 2)))
    for mound in [(0.046, 0.026, -0.052), (-0.046, 0.022, -0.062)]:
        warm = np.maximum(warm, 0.7 * np.exp(-((np.linalg.norm(at - np.array(mound), axis=1) / 0.034) ** 2)))
    pale = np.clip(up, 0, 1)
    tint = np.ones((len(at), 3)) * (0.93 + 0.07 * pale[:, None])
    tint *= 1 - warm[:, None] * np.array([0.0, 0.13, 0.13])
    tint *= 1 - fold[:, None] * np.clip(up + 0.3, 0, 1)[:, None] * np.array([0.16, 0.30, 0.32])
    return tint


axes = [np.arange(low, high, CELL) for low, high in zip(LOW, HIGH)]
field = hand(np.stack(np.meshgrid(*axes, indexing="ij"), -1))
verts, faces, _, _ = marching_cubes(field, 0, spacing=(CELL,) * 3)
verts += LOW

mesh = bpy.data.meshes.new("hand")
mesh.from_pydata(verts.tolist(), [], faces[:, ::-1].tolist())
thing = bpy.data.objects.new("hand", mesh)
bpy.context.scene.collection.objects.link(thing)
bpy.context.view_layer.objects.active = thing
slim = thing.modifiers.new("slim", "DECIMATE")
slim.ratio = FACES / len(faces)
ready = thing.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
ready.calc_loop_triangles()
spots = np.array([v.co[:] for v in ready.vertices])
tris = np.array([t.vertices[:] for t in ready.loop_triangles])
step = 1e-3
slope = np.stack([hand(spots + np.eye(3)[i] * step) - hand(spots - np.eye(3)[i] * step) for i in range(3)], -1)
slope /= np.linalg.norm(slope, axis=1, keepdims=True)
corner = spots[tris]
if (np.einsum("ij,ij->i", np.cross(corner[:, 1] - corner[:, 0], corner[:, 2] - corner[:, 0]), slope[tris[:, 0]]) < 0).mean() > 0.5:
    tris = tris[:, ::-1]
pack = lambda values: base64.b64encode(values.tobytes()).decode()
with open(sys.argv[-1], "w") as out:
    out.write("export const SPAN = %s;\n" % SPAN)
    out.write('export const SPOTS = "%s";\n' % pack(np.round(spots / SPAN * 32767).astype("<i2")))
    out.write('export const SLOPES = "%s";\n' % pack(np.round(slope * 127).astype("i1")))
    out.write('export const TINTS = "%s";\n' % pack(np.round(np.clip(shade(spots, slope[:, 1]), 0, 1) * 255).astype("u1")))
    out.write('export const FACES = "%s";\n' % pack(tris.astype("<u2")))
print(len(spots), len(tris))
