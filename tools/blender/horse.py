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
BODY_TRIS = int(os.environ.get("ZOO_TRIS", "5000"))
REAR = float(os.environ.get("ZOO_REAR", "-1.05"))

COAT = Vector((0.44, 0.2, 0.11))
COAT_DARK = Vector((0.26, 0.1, 0.055))
COAT_LIGHT = Vector((0.58, 0.31, 0.18))
POINTS = Vector((0.2, 0.075, 0.045))
HOOF = Vector((0.36, 0.33, 0.4))
MUZZLE = Vector((0.16, 0.09, 0.08))
NOSTRIL = Vector((0.03, 0.018, 0.016))
EAR_INNER = Vector((0.3, 0.13, 0.08))
GLINT = Vector((0.9, 0.9, 0.9))
HAIR = Vector((0.22, 0.085, 0.045))
HAIR_LIGHT = Vector((0.34, 0.15, 0.08))
EYE = Vector((0.012, 0.008, 0.007))

POLL = Vector((0, -2.5, 4.15))
MUZZLE_TIP = Vector((0, -3.16, 3.18))
HEAD_AXIS = MUZZLE_TIP - POLL
FACE = HEAD_AXIS.cross(Vector((1, 0, 0))).normalized()


NECK = [
    (0, -1.5, 2.9, 0.36, 0.86, 0.2, 0.08),
    (0, -1.8, 3.24, 0.3, 0.64, 0.15, 0.08),
    (0, -2.05, 3.52, 0.26, 0.5, 0.1, 0.06),
    (0, -2.25, 3.73, 0.23, 0.44, 0.08, 0.04),
    (0, -2.42, 3.93, 0.21, 0.36, 0.05, 0.02),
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
            (0, -2.0, 2.58, 0.22, 0.32, 0, 0),
            (0, -1.86, 2.6, 0.36, 0.6, 0.1, 0),
            (0, -1.6, 2.66, 0.48, 0.84, 0.15, 0),
            (0, -1.25, 2.52, 0.53, 0.8, 0.1, 0),
            (0, -0.95, 2.55, 0.52, 0.67, 0.04, 0),
            (0, -0.6, 2.54, 0.48, 0.65, 0.02, 0),
            (0, -0.24, 2.58, 0.49, 0.62, 0, 0),
            (0, 0.05, 2.62, 0.52, 0.64, 0, 0),
            (0, 0.3, 2.62, 0.57, 0.64, -0.04, 0),
            (0, 0.55, 2.56, 0.58, 0.6, -0.06, 0),
            (0, 0.8, 2.5, 0.5, 0.5, -0.04, 0),
            (0, 1.0, 2.48, 0.34, 0.36, 0, 0),
            (0, 1.1, 2.5, 0.12, 0.14, 0, 0),
        ],
        sides=32,
        power=2.2,
        up_hint=(0, 0, 1),
    )
    neck = loft("neck", NECK, sides=28)
    head = loft(
        "head",
        [
            head_section(-0.08, 0.19, 0.3, 0.0),
            head_section(0.1, 0.23, 0.42, -0.07),
            head_section(0.26, 0.22, 0.38, -0.05),
            head_section(0.46, 0.17, 0.29, -0.02),
            head_section(0.66, 0.145, 0.245, 0),
            head_section(0.84, 0.15, 0.25, -0.01),
            head_section(0.97, 0.14, 0.23, -0.02),
            head_section(1.05, 0.09, 0.12, -0.02),
        ],
        sides=28,
    )
    parts = [torso, neck, head]
    jowl = ellipsoid("jowl.L", head_point(0.13, -0.15, 0.12), (0.1, 0.23, 0.23))
    brow = ellipsoid("brow.L", head_point(0.22, 0.12, 0.17), (0.07, 0.1, 0.05))
    forehead = ellipsoid("forehead", head_point(0.2, 0.15, 0.0), (0.14, 0.18, 0.06))
    nostril = ellipsoid("nostril.L", head_point(0.93, 0.07, 0.12), (0.075, 0.1, 0.085))
    chin = ellipsoid("chin", head_point(0.96, -0.16, 0.0), (0.09, 0.09, 0.07))
    chest = ellipsoid("chest.L", (0.17, -1.9, 2.35), (0.18, 0.2, 0.32))
    forearm = ellipsoid("forearm.L", (0.38, -1.42, 1.85), (0.15, 0.17, 0.32))
    gaskin = ellipsoid("gaskin.L", (0.37, 1.62 + REAR, 1.8), (0.15, 0.24, 0.38), rotation=(math.radians(-30), 0, 0))
    shoulder = ellipsoid("shoulder.L", (0.34, -1.5, 2.85), (0.17, 0.3, 0.55), rotation=(math.radians(-28), 0, 0))
    hip = ellipsoid("hip.L", (0.27, 1.35 + REAR, 2.78), (0.2, 0.46, 0.46), rotation=(math.radians(15), 0, 0))
    front = loft(
        "front.L",
        [
            (0.34, -1.48, 2.5, 0.23, 0.36),
            (0.38, -1.45, 2.0, 0.21, 0.28),
            (0.39, -1.44, 1.6, 0.15, 0.18),
            (0.38, -1.43, 1.3, 0.12, 0.14),
            (0.38, -1.43, 1.12, 0.125, 0.15),
            (0.38, -1.43, 0.95, 0.085, 0.105),
            (0.38, -1.43, 0.58, 0.085, 0.105),
            (0.38, -1.43, 0.45, 0.1, 0.125),
            (0.38, -1.45, 0.32, 0.075, 0.09),
            (0.38, -1.47, 0.22, 0.1, 0.12),
            (0.38, -1.5, 0.05, 0.17, 0.22),
            (0.38, -1.51, 0.0, 0.16, 0.21),
        ],
        sides=20,
    )
    hind = loft(
        "hind.L",
        [
            (0.4, 1.4 + REAR, 2.62, 0.34, 0.6),
            (0.4, 1.45 + REAR, 2.15, 0.29, 0.52),
            (0.39, 1.6 + REAR, 1.75, 0.2, 0.36),
            (0.38, 1.78 + REAR, 1.4, 0.13, 0.21),
            (0.38, 1.75 + REAR, 1.15, 0.09, 0.11),
            (0.38, 1.74 + REAR, 0.7, 0.085, 0.105),
            (0.38, 1.73 + REAR, 0.46, 0.1, 0.125),
            (0.38, 1.71 + REAR, 0.32, 0.075, 0.09),
            (0.38, 1.69 + REAR, 0.22, 0.1, 0.12),
            (0.38, 1.66 + REAR, 0.05, 0.17, 0.22),
            (0.38, 1.65 + REAR, 0.0, 0.16, 0.21),
        ],
        sides=20,
    )
    for piece in (jowl, brow, nostril, shoulder, hip, front, hind, chest, forearm, gaskin):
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
        direction = (up * math.cos(r) + Vector((1, 0, 0)) * math.sin(r)).normalized()
        axis = center + back * (sweep * max(0, angle) / 60)
        hit, normal, _, _ = tree.ray_cast(axis + direction * 3, -direction)
        points.append((hit if hit else axis + direction * height) + (normal if hit else direction) * lift)
    return loft(name, [(p.x, p.y, p.z, w, d) for p, w, d in zip(points, widths, depths)], sides=sides, steps=2, power=1.8, lateral=back)


def mane_locks(tree):
    locks = []
    span = (0.1, 3.95)
    under = 7
    for i in range(under):
        f = span[0] + i / (under - 1) * (span[1] - span[0])
        locks.append((lock_along_neck(tree, f"maneunder{i}", f, ((-6, 0.015), (12, 0.022), (28, 0.02), (40, 0.01)), (0.24, 0.3, 0.28, 0.12), (0.025, 0.032, 0.028, 0.015), 0.04, 6), HAIR))
    primary = 9
    for i in range(primary):
        f = span[0] + (i + 0.5) / primary * (span[1] - span[0])
        reach = 1.0 + 0.14 * math.sin(i * 2.3)
        angles = ((2, 0.028), (16, 0.036), (32, 0.032), (46 * reach, 0.024), (54 * reach, 0.012))
        locks.append((lock_along_neck(tree, f"mane{i}", f, angles, (0.14, 0.18, 0.17, 0.12, 0.04), (0.022, 0.032, 0.03, 0.022, 0.01), 0.12 + 0.04 * math.sin(i * 1.3), 6), HAIR if i % 2 else HAIR_LIGHT))
    for i, dx in enumerate((-0.06, 0.06)):
        start = Vector((dx * 0.5, -2.52, 4.26))
        points = [start, start + Vector((dx, -0.1, -0.04)), start + Vector((dx * 1.4, -0.17, -0.18)), start + Vector((dx * 1.5, -0.2, -0.3))]
        locks.append((hair_lock(f"forelock{i}", points, (0.09, 0.1, 0.07, 0.02), 0.04, Vector((1, 0, 0))), HAIR_LIGHT if i else HAIR))
    return locks


def tail_locks():
    spine = [Vector(p) for p in ((0, 0.86, 2.98), (0, 0.98, 3.0), (0, 1.06, 2.86), (0, 1.09, 2.6), (0, 1.1, 2.25), (0, 1.11, 1.9), (0, 1.13, 1.55), (0, 1.17, 1.25))]
    locks = []
    for i, (dx, dy, reach) in enumerate(((0.0, 0.0, 1.0), (0.05, -0.03, 0.92), (-0.05, -0.03, 0.88))):
        points = []
        for j, p in enumerate(spine):
            t = j / (len(spine) - 1)
            if t > reach + 1e-6:
                break
            spread = smoothstep(0.15, 0.9, t)
            points.append(p + Vector((dx * spread + 0.025 * math.sin(t * 6 + i), (dy + 0.04 * i) * spread, 0)))
        n = len(points)
        widths = [0.05 + 0.07 * math.sin(math.pi * min(1.0, 0.15 + 0.85 * j / max(1, n - 1))) for j in range(n)]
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
    location, normal, _, _ = tree.find_nearest(head_point(0.25, 0.1, 0.28))
    normal = (normal + Vector((0, -0.2, 0.05))).normalized()
    seat = location - normal * 0.006
    ball = pancake("eye.L", seat, normal, 0.065, 0.03, 12, 8)
    lift = Vector((0, -0.45, 0.6)).normalized()
    glint = pancake("glint.L", seat + normal * 0.027 + lift * 0.025, normal, 0.013, 0.006, 6, 4)
    lid = pancake("lid.L", seat + normal * 0.003, normal, 0.075, 0.04, 12, 8, keep_above=0.55)
    nostril = ellipsoid("nostrilhole.L", head_point(0.98, 0.07, 0.115), (0.025, 0.05, 0.03), segments=10, rings=6, rotation=(math.radians(-40), 0, math.radians(-25)))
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
        v.co = local + Vector((0.16, -2.53, 4.32))
    return obj


def accessory_parts(body):
    tree = BVHTree.FromObject(body, bpy.context.evaluated_depsgraph_get())
    ear = leaf_ear("ear.L", (0.095, 0.05, 0.2), 0.0)
    inner = leaf_ear("earinner.L", (0.055, 0.022, 0.15), -0.03)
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
    if abs(co.x) > 0.14 and co.z < 2.0:
        top = 1.0 if co.y < 0 else 1.12
        color = color.lerp(POINTS, smoothstep(top + 0.06, top, co.z))
        color = color.lerp(HOOF, smoothstep(0.235, 0.215, co.z))
    if on_head:
        color = color.lerp(MUZZLE, smoothstep(0.84, 0.88, head_t(co)))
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
    original = body.data.copy()
    for voxel in (None, 0.022, 0.027, 0.033):
        if voxel:
            body.data = original.copy()
            apply_modifier(body, "REMESH", mode="VOXEL", voxel_size=voxel)
            keep_largest(body)
        for symmetric in (True, False):
            result = bpy.ops.object.quadriflow_remesh(target_faces=tris // 2, use_mesh_symmetry=symmetric, use_preserve_sharp=False, use_preserve_boundary=False, smooth_normals=False, seed=7)
            print("QUADRIFLOW", voxel, symmetric, result, len(body.data.polygons))
            if "FINISHED" in result:
                break
        if "FINISHED" in result:
            break
    if len(body.data.polygons) >= tris:
        apply_modifier(body, "TRIANGULATE")
        apply_modifier(body, "DECIMATE", ratio=tris / len(body.data.polygons), use_symmetry=True, symmetry_axis="X")
    wrap = body.modifiers.new("wrap", "SHRINKWRAP")
    wrap.target = source
    wrap.wrap_method = "NEAREST_SURFACEPOINT"
    bpy.ops.object.modifier_apply(modifier=wrap.name)
    bpy.data.objects.remove(source)
    apply_modifier(body, "TRIANGULATE")


def shift_rear(arm, delta):
    rear = {b.name for b in arm.data.bones if b.name.startswith(("Back", "Tail", "IKBack", "PoleTargetBack", "FFB"))}
    print("REAR_BONES", len(rear))
    bpy.ops.object.select_all(action="DESELECT")
    arm.select_set(True)
    bpy.context.view_layer.objects.active = arm
    bpy.ops.object.mode_set(mode="EDIT")
    offset = arm.matrix_world.inverted().to_3x3() @ Vector((0, delta, 0))
    for bone in arm.data.edit_bones:
        if bone.name in rear or (bone.parent and bone.parent.name in rear):
            bone.use_connect = False
    for bone in arm.data.edit_bones:
        if bone.name in rear:
            bone.head += offset
            bone.tail += offset
    bpy.ops.object.mode_set(mode="OBJECT")


def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=SOURCE)
    arm = bpy.data.objects["AnimalArmature"]
    for o in list(bpy.data.objects):
        if o.type == "MESH":
            bpy.data.objects.remove(o)
    if arm.animation_data:
        arm.animation_data.action = None
    shift_rear(arm, REAR)
    for track in arm.animation_data.nla_tracks:
        track.mute = True
    bpy.context.view_layer.update()

    body = join(body_parts(), "Horse")
    apply_modifier(body, "REMESH", mode="VOXEL", voxel_size=0.02)
    sdf_fuse(body, 0.02, int(os.environ.get("ZOO_FILLET", "20")), int(os.environ.get("ZOO_MEAN", "2")))
    print("ISLANDS_REMOVED", keep_largest(body))
    retopo(body, BODY_TRIS)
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
