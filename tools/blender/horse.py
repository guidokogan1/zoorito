import math
import os
import sys

import bmesh
import bpy
from mathutils import Euler, Vector
from mathutils.bvhtree import BVHTree

sys.path.insert(0, os.path.dirname(__file__))
from sculpt_kit import apply_modifier, ellipsoid, join, keep_largest, loft, mirror_x, sdf_fuse, triangles

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
SOURCE = os.path.join(ROOT, "look-test", "m", "Horse.glb")
TARGET = os.environ.get("ZOO_OUT", os.path.join(ROOT, "look-test", "m", "HorseV2.glb"))
BODY_TRIS = int(os.environ.get("ZOO_TRIS", "5200"))

COAT = Vector((0.34, 0.12, 0.035))
COAT_DARK = Vector((0.2, 0.068, 0.02))
COAT_LIGHT = Vector((0.5, 0.2, 0.06))
POINTS = Vector((0.16, 0.055, 0.017))
HOOF = Vector((0.06, 0.058, 0.062))
MUZZLE = Vector((0.13, 0.065, 0.045))
NOSTRIL = Vector((0.02, 0.012, 0.01))
EAR_INNER = Vector((0.78, 0.36, 0.14))
GLINT = Vector((1.0, 1.0, 1.0))
HAIR = Vector((0.085, 0.033, 0.014))
HAIR_LIGHT = Vector((0.16, 0.07, 0.03))
EYE = Vector((0.008, 0.006, 0.005))

POLL = Vector((0, -2.5, 4.12))
MUZZLE_TIP = Vector((0, -3.14, 3.5))
HEAD_AXIS = MUZZLE_TIP - POLL
FACE = HEAD_AXIS.cross(Vector((1, 0, 0))).normalized()


NECK = [
    (0, -1.4, 2.62, 0.6, 0.92, 0.25, 0.0),
    (0, -1.74, 3.04, 0.5, 0.72, 0.18, 0.03),
    (0, -2.02, 3.42, 0.41, 0.56, 0.12, 0.04),
    (0, -2.25, 3.75, 0.34, 0.45, 0.1, 0.04),
    (0, -2.42, 3.99, 0.28, 0.32, 0.05, 0.03),
]


def neck_frame(f):
    k = max(0, min(int(f), len(NECK) - 2))
    a, b = NECK[k], NECK[k + 1]
    s = f - k
    center = Vector(a[:3]).lerp(Vector(b[:3]), s)
    tangent = (Vector(b[:3]) - Vector(a[:3])).normalized()
    up = Vector((1, 0, 0)).cross(tangent).normalized()
    if up.z < 0:
        up = -up
    width = a[3] + (b[3] - a[3]) * s
    height = a[4] + (b[4] - a[4]) * s
    shift = a[6] + (b[6] - a[6]) * s
    return center + up * shift, up, -tangent, width, height


def crest(lift):
    points = []
    for i, section in enumerate(NECK):
        before = Vector(NECK[max(0, i - 1)][:3])
        after = Vector(NECK[min(len(NECK) - 1, i + 1)][:3])
        tangent = (after - before).normalized()
        up = Vector((1, 0, 0)).cross(tangent).normalized()
        if up.z < 0:
            up = -up
        points.append(Vector(section[:3]) + up * (section[4] + section[6] + lift))
    return points


def head_point(t, face=0.0, x=0.0):
    p = POLL + HEAD_AXIS * t + FACE * face
    return Vector((x, p.y, p.z))


def head_section(t, width, height, shift):
    p = head_point(t)
    return (0, p.y, p.z, width, height, 0, shift)


def body_parts():
    torso = loft(
        "torso",
        [
            (0, -2.02, 2.5, 0.3, 0.4, 0, 0),
            (0, -1.88, 2.54, 0.52, 0.66, 0.1, 0),
            (0, -1.55, 2.6, 0.72, 0.9, 0.25, 0),
            (0, -1, 2.58, 0.8, 0.96, 0.22, 0),
            (0, -0.4, 2.5, 0.86, 0.86, 0.08, 0),
            (0, 0.3, 2.52, 0.84, 0.78, 0.04, 0),
            (0, 0.9, 2.66, 0.78, 0.7, 0, 0),
            (0, 1.3, 2.8, 0.74, 0.66, -0.06, 0),
            (0, 1.64, 2.78, 0.64, 0.6, -0.06, 0),
            (0, 1.88, 2.76, 0.38, 0.38, 0, 0),
            (0, 1.98, 2.78, 0.14, 0.16, 0, 0),
        ],
        sides=32,
        power=2.2,
        up_hint=(0, 0, 1),
    )
    neck = loft("neck", NECK, sides=28)
    head = loft(
        "head",
        [
            head_section(-0.1, 0.27, 0.34, 0.0),
            head_section(0.08, 0.39, 0.5, -0.06),
            head_section(0.26, 0.4, 0.49, -0.04),
            head_section(0.46, 0.35, 0.43, -0.02),
            head_section(0.66, 0.32, 0.39, -0.01),
            head_section(0.84, 0.3, 0.36, -0.01),
            head_section(0.98, 0.27, 0.31, -0.01),
            head_section(1.08, 0.17, 0.18, -0.01),
        ],
        sides=28,
    )
    parts = [torso, neck, head]
    jowl = ellipsoid("jowl.L", head_point(0.14, -0.14, 0.17), (0.14, 0.26, 0.26))
    brow = ellipsoid("brow.L", head_point(0.22, 0.14, 0.2), (0.12, 0.16, 0.08))
    forehead = ellipsoid("forehead", head_point(0.2, 0.2, 0.0), (0.2, 0.22, 0.1))
    nostril = ellipsoid("nostril.L", head_point(0.97, 0.1, 0.13), (0.08, 0.1, 0.08))
    chin = ellipsoid("chin", head_point(0.95, -0.2, 0.0), (0.1, 0.09, 0.07))
    shoulder = ellipsoid("shoulder.L", (0.36, -1.5, 2.82), (0.16, 0.32, 0.56), rotation=(math.radians(-28), 0, 0))
    hip = ellipsoid("hip.L", (0.34, 1.3, 2.78), (0.26, 0.52, 0.52), rotation=(math.radians(15), 0, 0))
    front = loft(
        "front.L",
        [
            (0.34, -1.48, 2.5, 0.24, 0.38),
            (0.38, -1.45, 2.0, 0.269, 0.358),
            (0.4, -1.44, 1.72, 0.224, 0.28),
            (0.39, -1.43, 1.42, 0.179, 0.213),
            (0.38, -1.43, 1.1, 0.185, 0.213),
            (0.38, -1.43, 0.9, 0.134, 0.157),
            (0.38, -1.43, 0.58, 0.134, 0.157),
            (0.38, -1.43, 0.45, 0.151, 0.185),
            (0.38, -1.45, 0.32, 0.112, 0.129),
            (0.38, -1.47, 0.22, 0.146, 0.168),
            (0.38, -1.49, 0.05, 0.213, 0.246),
            (0.38, -1.49, 0.0, 0.202, 0.235),
        ],
        sides=20,
    )
    hind = loft(
        "hind.L",
        [
            (0.4, 1.28, 2.68, 0.34, 0.56),
            (0.4, 1.22, 2.2, 0.325, 0.538),
            (0.39, 1.42, 1.78, 0.213, 0.347),
            (0.38, 1.76, 1.38, 0.179, 0.246),
            (0.38, 1.75, 1.15, 0.14, 0.168),
            (0.38, 1.74, 0.7, 0.134, 0.157),
            (0.38, 1.73, 0.46, 0.151, 0.185),
            (0.38, 1.71, 0.32, 0.112, 0.129),
            (0.38, 1.69, 0.22, 0.146, 0.168),
            (0.38, 1.67, 0.05, 0.213, 0.246),
            (0.38, 1.67, 0.0, 0.202, 0.235),
        ],
        sides=20,
    )
    for piece in (jowl, brow, nostril, shoulder, hip, front, hind):
        parts += [piece, mirror_x(piece)]
    parts += [chin, forehead]
    return parts


def hair_lock(name, points, widths, thickness, lateral):
    return loft(
        name,
        [(p.x, p.y, p.z, w, thickness) for p, w in zip(points, widths)],
        sides=8,
        steps=3,
        lateral=lateral,
    )


def on_surface(tree, point, offset):
    location, normal, _, _ = tree.find_nearest(point)
    return location + normal * offset


def lock_along_neck(tree, name, f, angles, widths, depths, sweep, sides):
    center, up, back, width, height = neck_frame(f)
    points = []
    for angle, lift in angles:
        r = math.radians(angle)
        guess = center + up * height * math.cos(r) + Vector((1, 0, 0)) * width * math.sin(r) + back * (sweep * max(0, angle) / 60)
        points.append(on_surface(tree, guess, lift))
    return loft(name, [(p.x, p.y, p.z, w, d) for p, w, d in zip(points, widths, depths)], sides=sides, steps=2, power=1.8, lateral=back)


def mane_locks(tree):
    locks = []
    span = (0.1, 3.95)
    under = 7
    for i in range(under):
        f = span[0] + i / (under - 1) * (span[1] - span[0])
        locks.append((lock_along_neck(tree, f"maneunder{i}", f, ((-14, 0.04), (10, 0.06), (28, 0.05), (42, 0.03)), (0.24, 0.3, 0.28, 0.14), (0.06, 0.07, 0.06, 0.035), 0.04, 6), HAIR))
    primary = 9
    for i in range(primary):
        f = span[0] + (i + 0.5) / primary * (span[1] - span[0])
        reach = 1.0 + 0.14 * math.sin(i * 2.3)
        angles = ((-10, 0.07), (14, 0.1), (34, 0.09), (50 * reach, 0.07), (60 * reach, 0.04))
        locks.append((lock_along_neck(tree, f"mane{i}", f, angles, (0.16, 0.21, 0.2, 0.15, 0.07), (0.05, 0.075, 0.07, 0.05, 0.03), 0.1 + 0.04 * math.sin(i * 1.3), 8), HAIR if i % 2 else HAIR_LIGHT))
    fine = 6
    for i in range(fine):
        f = span[0] + 0.3 + i / (fine - 1) * (span[1] - span[0] - 0.6)
        reach = 1.12 + 0.1 * math.cos(i * 1.9)
        angles = ((6, 0.11), (24, 0.11), (40 * reach, 0.09), (52 * reach, 0.07))
        locks.append((lock_along_neck(tree, f"manefine{i}", f, angles, (0.07, 0.09, 0.08, 0.045), (0.03, 0.04, 0.035, 0.025), 0.12, 6), HAIR_LIGHT))
    for i, dx in enumerate((-0.06, 0.06)):
        start = Vector((dx * 0.5, -2.52, 4.26))
        points = [start, start + Vector((dx, -0.1, -0.04)), start + Vector((dx * 1.4, -0.17, -0.18)), start + Vector((dx * 1.5, -0.2, -0.3))]
        locks.append((hair_lock(f"forelock{i}", points, (0.09, 0.1, 0.07, 0.02), 0.04, Vector((1, 0, 0))), HAIR_LIGHT if i else HAIR))
    return locks


def tail_locks():
    spine = [Vector(p) for p in ((0, 1.6, 3.06), (0, 1.84, 3.24), (0, 2.06, 3.16), (0, 2.2, 2.9), (0, 2.26, 2.55), (0, 2.27, 2.15), (0, 2.3, 1.75), (0, 2.38, 1.38))]
    locks = []
    for i, (dx, dy, reach) in enumerate(((0.0, 0.0, 1.0), (0.09, -0.04, 0.9), (-0.09, -0.04, 0.86), (0.0, 0.1, 0.8))):
        points = []
        for j, p in enumerate(spine):
            t = j / (len(spine) - 1)
            if t > reach + 1e-6:
                break
            spread = smoothstep(0.15, 0.9, t)
            points.append(p + Vector((dx * spread + 0.025 * math.sin(t * 6 + i), (dy + 0.04 * i) * spread, 0)))
        n = len(points)
        widths = [0.08 + 0.13 * math.sin(math.pi * min(1.0, 0.15 + 0.85 * j / max(1, n - 1))) for j in range(n)]
        widths[-1] = 0.025
        locks.append(loft(f"tail{i}", [(p.x, p.y, p.z, w, w * 0.7) for p, w in zip(points, widths)], sides=8, steps=2, lateral=Vector((0, 1, 0))))
    return locks


def pancake(name, center, normal, radius, depth, segments=14, rings=8, keep_above=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segments, ring_count=rings)
    obj = bpy.context.active_object
    obj.name = name
    frame = normal.to_track_quat("Z", "Y")
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    if keep_above is not None:
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.y < keep_above], context="VERTS")
    for v in bm.verts:
        local = Vector((v.co.x * radius, v.co.y * radius, v.co.z * depth))
        local.rotate(frame)
        v.co = center + local
    bm.to_mesh(obj.data)
    bm.free()
    return obj


def eye_parts(tree):
    location, normal, _, _ = tree.find_nearest(head_point(0.24, 0.09, 0.34))
    normal = (normal + Vector((0, -0.25, 0.1))).normalized()
    seat = location - normal * 0.01
    ball = pancake("eye.L", seat, normal, 0.15, 0.065)
    lift = Vector((0, -0.45, 0.6)).normalized()
    glint = pancake("glint.L", seat + normal * 0.058 + lift * 0.06, normal, 0.035, 0.012, 8, 6)
    lid = pancake("lid.L", seat + normal * 0.004, normal, 0.162, 0.075, keep_above=0.62)
    nostril = ellipsoid("nostrilhole.L", head_point(1.03, 0.13, 0.14), (0.05, 0.1, 0.045), segments=10, rings=6, rotation=(math.radians(-40), 0, math.radians(-25)))
    return ball, glint, lid, nostril


def leaf_ear(name, radii, forward):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=9)
    obj = bpy.context.active_object
    obj.name = name
    rotation = Euler((math.radians(-12), math.radians(14), math.radians(-18)))
    for v in obj.data.vertices:
        rise = v.co.z
        point = 1 - 0.75 * max(0.0, rise) ** 2
        cup = 0.5 * max(0.0, -v.co.y) * (1 - abs(v.co.x))
        local = Vector((v.co.x * radii[0] * point, (v.co.y + cup) * radii[1] + forward, v.co.z * radii[2]))
        local.rotate(rotation)
        v.co = local + Vector((0.2, -2.55, 4.44))
    return obj


def accessory_parts(body):
    tree = BVHTree.FromObject(body, bpy.context.evaluated_depsgraph_get())
    ear = leaf_ear("ear.L", (0.16, 0.07, 0.33), 0.0)
    inner = leaf_ear("earinner.L", (0.1, 0.035, 0.25), -0.05)
    ball, glint, lid, nostril = eye_parts(tree)
    face = []
    for piece, color in ((ball, EYE), (glint, GLINT), (lid, None), (nostril, NOSTRIL)):
        face += [(piece, color), (mirror_x(piece), color)]
    return {
        "ears": [(ear, None), (mirror_x(ear), None), (inner, EAR_INNER), (mirror_x(inner), EAR_INNER)],
        "face": face,
        "mane": mane_locks(tree),
        "tail": [(lock, HAIR if i % 2 else HAIR_LIGHT) for i, lock in enumerate(tail_locks())],
    }


def smoothstep(edge0, edge1, x):
    t = max(0.0, min(1.0, (x - edge0) / (edge1 - edge0)))
    return t * t * (3 - 2 * t)


def head_t(co):
    rel = Vector((0, co.y, co.z)) - POLL
    return rel.dot(HEAD_AXIS) / HEAD_AXIS.length_squared


def coat_color(co, normal=None):
    color = COAT.copy()
    on_head = co.y < -2.3 and co.z > 3.1
    color = color.lerp(COAT_DARK, 0.45 * smoothstep(2.95, 3.35, co.z) * (0 if on_head else 1))
    belly = smoothstep(2.0, 1.65, co.z) * (1 if abs(co.x) < 0.5 and -1.3 < co.y < 1.2 else 0)
    color = color.lerp(COAT_LIGHT, 0.35 * belly)
    if abs(co.x) > 0.14 and co.z < 1.8:
        front = co.y < 0
        top, bottom = (1.2, 0.92) if front else (1.3, 1.05)
        color = color.lerp(POINTS, 0.35 * smoothstep(top, bottom, co.z))
        color = color.lerp(HOOF, smoothstep(0.235, 0.215, co.z))
    if on_head:
        t = head_t(co)
        color = color.lerp(MUZZLE, smoothstep(0.8, 0.98, t))

    return color


def paint(obj, rule):
    attribute = obj.data.color_attributes.new("Col", "BYTE_COLOR", "POINT")
    for i, v in enumerate(obj.data.vertices):
        c = rule(v.co, v.normal)
        attribute.data[i].color = (c.x, c.y, c.z, 1.0)


def nearest_bone_weights(obj, arm, names):
    segments = []
    for name in names:
        bone = arm.data.bones[name]
        segments.append((name, arm.matrix_world @ bone.head_local, arm.matrix_world @ bone.tail_local))
    groups = {name: obj.vertex_groups.get(name) or obj.vertex_groups.new(name=name) for name in names}
    for v in obj.data.vertices:
        scored = []
        for name, head, tail in segments:
            axis = tail - head
            t = max(0.0, min(1.0, (v.co - head).dot(axis) / max(axis.length_squared, 1e-9)))
            scored.append(((v.co - (head + axis * t)).length, name))
        scored.sort()
        if len(scored) == 1:
            groups[scored[0][1]].add([v.index], 1.0, "REPLACE")
            continue
        (d0, n0), (d1, n1) = scored[0], scored[1]
        w0 = 1.0 / max(d0, 1e-4) ** 2
        w1 = 1.0 / max(d1, 1e-4) ** 2
        groups[n0].add([v.index], w0 / (w0 + w1), "REPLACE")
        groups[n1].add([v.index], w1 / (w0 + w1), "REPLACE")


def tidy_weights(obj):
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.mode_set(mode="WEIGHT_PAINT")
    bpy.ops.object.vertex_group_smooth(group_select_mode="ALL", factor=0.5, repeat=int(os.environ.get("ZOO_WSMOOTH", "4")))
    bpy.ops.object.vertex_group_limit_total(group_select_mode="ALL", limit=4)
    bpy.ops.object.vertex_group_normalize_all(lock_active=False)
    bpy.ops.object.mode_set(mode="OBJECT")


def inherit_weights(obj, source):
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    transfer = obj.modifiers.new("inherit", "DATA_TRANSFER")
    transfer.object = source
    transfer.use_vert_data = True
    transfer.data_types_verts = {"VGROUP_WEIGHTS"}
    transfer.vert_mapping = "POLYINTERP_NEAREST"
    bpy.ops.object.datalayout_transfer(modifier=transfer.name)
    bpy.ops.object.modifier_apply(modifier=transfer.name)
    bpy.ops.object.mode_set(mode="WEIGHT_PAINT")
    bpy.ops.object.vertex_group_limit_total(group_select_mode="ALL", limit=4)
    bpy.ops.object.vertex_group_normalize_all(lock_active=False)
    bpy.ops.object.mode_set(mode="OBJECT")


def retopo(body, tris):
    source = body.copy()
    source.data = body.data.copy()
    bpy.context.scene.collection.objects.link(source)
    bpy.ops.object.select_all(action="DESELECT")
    body.select_set(True)
    bpy.context.view_layer.objects.active = body
    bpy.ops.object.quadriflow_remesh(target_faces=tris // 2, use_mesh_symmetry=True, use_preserve_sharp=False, use_preserve_boundary=False, smooth_normals=False, seed=7)
    wrap = body.modifiers.new("wrap", "SHRINKWRAP")
    wrap.target = source
    wrap.wrap_method = "NEAREST_SURFACEPOINT"
    bpy.ops.object.modifier_apply(modifier=wrap.name)
    bpy.data.objects.remove(source)
    apply_modifier(body, "TRIANGULATE")


def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=SOURCE)
    arm = bpy.data.objects["AnimalArmature"]
    for o in list(bpy.data.objects):
        if o.type == "MESH":
            bpy.data.objects.remove(o)
    if arm.animation_data:
        arm.animation_data.action = None
    for track in arm.animation_data.nla_tracks:
        track.mute = True
    bpy.context.view_layer.update()

    body = join(body_parts(), "Horse")
    apply_modifier(body, "REMESH", mode="VOXEL", voxel_size=0.02)
    sdf_fuse(body, 0.02, int(os.environ.get("ZOO_FILLET", "20")), int(os.environ.get("ZOO_MEAN", "2")))
    retopo(body, BODY_TRIS)
    print("ISLANDS_REMOVED", keep_largest(body))
    paint(body, coat_color)

    skipped = [b for b in arm.data.bones if b.name.startswith(("Pole", "IK", "Tail", "Ear"))]
    for b in skipped:
        b.use_deform = False
    bpy.ops.object.select_all(action="DESELECT")
    body.select_set(True)
    arm.select_set(True)
    bpy.context.view_layer.objects.active = arm
    bpy.ops.object.parent_set(type="ARMATURE_AUTO")
    tidy_weights(body)

    pieces = []
    for kind, entries in accessory_parts(body).items():
        for obj, color in entries:
            if kind == "ears":
                side = "L" if obj.name.endswith(".L") else "R"
                paint(obj, (lambda co, n: COAT.lerp(COAT_DARK, smoothstep(4.45, 4.72, co.z))) if color is None else (lambda co, n, c=color: c))
                nearest_bone_weights(obj, arm, ["Head"] + [f"Ear{i}.{side}" for i in range(1, 5)])
                pieces.append(obj)
                continue
            paint(obj, (lambda co, n: COAT) if color is None else (lambda co, n, c=color: c))
            if kind == "tail":
                nearest_bone_weights(obj, arm, ["Back"] + [f"Tail{i}" for i in range(1, 8)])
            else:
                inherit_weights(obj, body)
            pieces.append(obj)
    for b in skipped:
        b.use_deform = True
    horse = join([body] + pieces, "Horse")
    horse.data.shade_smooth()

    material = bpy.data.materials.new("Coat")
    material.use_nodes = True
    nodes = material.node_tree.nodes
    bsdf = nodes["Principled BSDF"]
    attribute = nodes.new("ShaderNodeVertexColor")
    attribute.layer_name = "Col"
    material.node_tree.links.new(attribute.outputs["Color"], bsdf.inputs["Base Color"])
    bsdf.inputs["Roughness"].default_value = 0.8
    horse.data.materials.clear()
    horse.data.materials.append(material)

    for track in arm.animation_data.nla_tracks:
        track.mute = False
    print("TRIS", triangles(horse), "VERTS", len(horse.data.vertices))
    bpy.ops.object.select_all(action="DESELECT")
    horse.select_set(True)
    arm.select_set(True)
    bpy.ops.export_scene.gltf(
        filepath=TARGET,
        use_selection=True,
        export_animation_mode="ACTIONS",
        export_vertex_color="ACTIVE",
        export_yup=True,
    )
    if os.environ.get("ZOO_BLEND"):
        bpy.ops.wm.save_as_mainfile(filepath=os.environ["ZOO_BLEND"])
    print("WROTE", TARGET, os.path.getsize(TARGET))


main()
