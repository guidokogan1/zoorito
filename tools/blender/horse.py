import math
import os
import sys

import bmesh
import bpy
from mathutils import Vector

sys.path.insert(0, os.path.dirname(__file__))
from sculpt_kit import apply_modifier, ellipsoid, join, keep_largest, loft, mirror_x, sdf_fuse, triangles

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
SOURCE = os.path.join(ROOT, "look-test", "m", "Horse.glb")
TARGET = os.environ.get("ZOO_OUT", os.path.join(ROOT, "look-test", "m", "HorseV2.glb"))
BODY_TRIS = int(os.environ.get("ZOO_TRIS", "6000"))

COAT = Vector((0.34, 0.12, 0.035))
COAT_DARK = Vector((0.2, 0.068, 0.02))
COAT_LIGHT = Vector((0.5, 0.2, 0.06))
POINTS = Vector((0.16, 0.055, 0.017))
HOOF = Vector((0.045, 0.045, 0.05))
MUZZLE = Vector((0.07, 0.05, 0.045))
NOSTRIL = Vector((0.012, 0.008, 0.007))
EAR_INNER = Vector((0.55, 0.2, 0.05))
GLINT = Vector((1.0, 1.0, 1.0))
HAIR = Vector((0.085, 0.033, 0.014))
HAIR_LIGHT = Vector((0.16, 0.07, 0.03))
EYE = Vector((0.008, 0.006, 0.005))

POLL = Vector((0, -2.5, 4.12))
MUZZLE_TIP = Vector((0, -3.3, 3.36))
HEAD_AXIS = MUZZLE_TIP - POLL
FACE = Vector((0, -0.69, 0.723))


NECK = [
    (0, -1.38, 2.66, 0.5, 0.75, 0.25, 0.02),
    (0, -1.74, 3.06, 0.42, 0.59, 0.18, 0.04),
    (0, -2.03, 3.43, 0.34, 0.46, 0.12, 0.05),
    (0, -2.26, 3.76, 0.29, 0.37, 0.1, 0.04),
    (0, -2.42, 3.99, 0.26, 0.3, 0.05, 0.02),
]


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
            (0, -1.98, 2.52, 0.26, 0.35, 0, 0),
            (0, -1.84, 2.56, 0.42, 0.57, 0.1, 0),
            (0, -1.5, 2.64, 0.58, 0.83, 0.3, 0),
            (0, -1, 2.62, 0.64, 0.88, 0.28, 0),
            (0, -0.4, 2.52, 0.72, 0.74, 0.1, 0),
            (0, 0.3, 2.52, 0.68, 0.63, 0.05, 0),
            (0, 0.9, 2.66, 0.63, 0.57, 0, 0),
            (0, 1.3, 2.78, 0.63, 0.56, -0.08, 0),
            (0, 1.62, 2.74, 0.56, 0.54, -0.08, 0),
            (0, 1.84, 2.72, 0.32, 0.33, 0, 0),
            (0, 1.94, 2.74, 0.12, 0.14, 0, 0),
        ],
        sides=32,
        power=2.2,
        up_hint=(0, 0, 1),
    )
    neck = loft("neck", NECK, sides=28)
    head = loft(
        "head",
        [
            head_section(-0.08, 0.2, 0.276, 0.02),
            head_section(0.1, 0.3, 0.391, -0.08),
            head_section(0.28, 0.31, 0.368, -0.04),
            head_section(0.48, 0.23, 0.287, -0.01),
            head_section(0.68, 0.2, 0.253, 0),
            head_section(0.86, 0.22, 0.276, -0.01),
            head_section(0.98, 0.21, 0.253, -0.02),
            head_section(1.06, 0.12, 0.12, -0.03),
        ],
        sides=28,
    )
    parts = [torso, neck, head]
    jowl = ellipsoid("jowl.L", head_point(0.15, -0.16, 0.15), (0.12, 0.24, 0.24))
    brow = ellipsoid("brow.L", head_point(0.24, 0.12, 0.25), (0.07, 0.11, 0.05))
    nostril = ellipsoid("nostril.L", head_point(0.93, 0.08, 0.12), (0.07, 0.09, 0.08))
    chin = ellipsoid("chin", head_point(0.95, -0.15, 0.0), (0.1, 0.1, 0.075))
    shoulder = ellipsoid("shoulder.L", (0.3, -1.5, 2.85), (0.13, 0.27, 0.52), rotation=(math.radians(-28), 0, 0))
    hip = ellipsoid("hip.L", (0.3, 1.32, 2.75), (0.2, 0.46, 0.46), rotation=(math.radians(15), 0, 0))
    front = loft(
        "front.L",
        [
            (0.28, -1.48, 2.5, 0.2, 0.34),
            (0.32, -1.45, 2.0, 0.2, 0.27),
            (0.34, -1.44, 1.78, 0.17, 0.21),
            (0.33, -1.43, 1.5, 0.14, 0.16),
            (0.32, -1.43, 1.1, 0.135, 0.15),
            (0.32, -1.43, 0.9, 0.1, 0.115),
            (0.32, -1.43, 0.58, 0.1, 0.115),
            (0.32, -1.43, 0.45, 0.11, 0.14),
            (0.32, -1.45, 0.31, 0.08, 0.09),
            (0.32, -1.47, 0.2, 0.1, 0.12),
            (0.32, -1.49, 0.04, 0.15, 0.18),
            (0.32, -1.49, 0.0, 0.14, 0.17),
        ],
        sides=20,
    )
    hind = loft(
        "hind.L",
        [
            (0.36, 1.28, 2.68, 0.3, 0.5),
            (0.36, 1.22, 2.2, 0.25, 0.42),
            (0.35, 1.42, 1.78, 0.15, 0.27),
            (0.33, 1.78, 1.38, 0.13, 0.18),
            (0.32, 1.76, 1.15, 0.1, 0.12),
            (0.32, 1.74, 0.7, 0.1, 0.115),
            (0.32, 1.73, 0.46, 0.11, 0.14),
            (0.32, 1.71, 0.31, 0.08, 0.09),
            (0.32, 1.69, 0.2, 0.1, 0.12),
            (0.32, 1.67, 0.04, 0.15, 0.18),
            (0.32, 1.67, 0.0, 0.14, 0.17),
        ],
        sides=20,
    )
    for piece in (jowl, brow, nostril, shoulder, hip, front, hind):
        parts += [piece, mirror_x(piece)]
    parts.append(chin)
    return parts


def hair_lock(name, points, widths, thickness, lateral):
    return loft(
        name,
        [(p.x, p.y, p.z, w, thickness) for p, w in zip(points, widths)],
        sides=8,
        steps=3,
        lateral=lateral,
    )


def mane_locks():
    ridge = crest(-0.02)
    path = [Vector(p) for p in ridge[1:]] + [Vector((0, -2.46, 4.24))]
    locks = []
    count = 15
    for i in range(count):
        f = i / (count - 1) * (len(path) - 1)
        k = min(int(f), len(path) - 2)
        base = path[k].lerp(path[k + 1], f - k)
        back = (path[k] - path[k + 1]).normalized()
        up = Vector((1, 0, 0)).cross(back).normalized()
        if up.z < 0:
            up = -up
        side = Vector((1 if i % 3 == 0 else -1, 0, 0))
        length = 1.3 + 0.3 * math.sin(i * 1.7)
        points = [
            base - up * 0.04,
            base + up * 0.07 + side * 0.03 + back * 0.02,
            base + up * 0.06 + side * 0.13 * length + back * 0.07,
            base - up * 0.06 + side * 0.2 * length + back * 0.11,
            base - up * 0.2 * length + side * 0.22 * length + back * 0.12,
        ]
        locks.append(hair_lock(f"mane{i}", points, (0.12, 0.13, 0.11, 0.08, 0.02), 0.05, back))
    for i, dx in enumerate((-0.05, 0.05)):
        start = Vector((dx * 0.5, -2.5, 4.27))
        points = [start, start + Vector((dx, -0.08, -0.06)), start + Vector((dx * 1.4, -0.14, -0.2)), start + Vector((dx * 1.6, -0.17, -0.3))]
        locks.append(hair_lock(f"forelock{i}", points, (0.06, 0.065, 0.05, 0.012), 0.025, Vector((1, 0, 0))))
    return locks


def tail_locks():
    spine = [Vector(p) for p in ((0, 1.55, 3.0), (0, 1.82, 3.1), (0, 2.0, 3.06), (0, 2.12, 2.85), (0, 2.16, 2.5), (0, 2.14, 2.1), (0, 2.1, 1.7), (0, 2.05, 1.32))]
    locks = []
    for i, (dx, reach) in enumerate(((-0.07, 1.0), (0.07, 0.92), (0.0, 0.85), (-0.03, 0.75), (0.05, 0.7))):
        points = []
        for j, p in enumerate(spine):
            t = j / (len(spine) - 1)
            if t > reach:
                break
            fan = dx * (0.3 + 1.6 * t) + 0.03 * math.sin(t * 5 + i)
            points.append(p + Vector((fan, 0.04 * t * (i % 2), 0)))
        widths = [0.07 + 0.06 * math.sin(math.pi * min(1, j / max(1, len(points) - 1)) * 0.9) for j in range(len(points))]
        widths[-1] = 0.015
        locks.append(hair_lock(f"tail{i}", points, [w * 1.4 for w in widths], 0.08, Vector((1, 0, 0))))
    return locks


def eye_parts():
    center = head_point(0.27, 0.06, 0.29)
    ball = ellipsoid("eye.L", center, (0.07, 0.11, 0.105), segments=16, rings=10)
    glint = ellipsoid("glint.L", center + Vector((0.065, -0.04, 0.045)), (0.014, 0.026, 0.026), segments=8, rings=6)
    lid = ellipsoid("lid.L", center + Vector((0.005, 0, 0.014)), (0.08, 0.124, 0.118), segments=16, rings=10)
    bm = bmesh.new()
    bm.from_mesh(lid.data)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < center.z + 0.012], context="VERTS")
    bm.to_mesh(lid.data)
    bm.free()
    nostril = ellipsoid("nostrilhole.L", head_point(0.97, 0.06, 0.13), (0.035, 0.05, 0.04), segments=10, rings=6)
    return ball, glint, lid, nostril


def accessory_parts():
    ear = loft(
        "ear.L",
        [
            (0.13, -2.5, 4.12, 0.11, 0.07),
            (0.15, -2.53, 4.3, 0.12, 0.07),
            (0.18, -2.57, 4.48, 0.075, 0.05),
            (0.2, -2.6, 4.62, 0.012, 0.012),
        ],
        sides=12,
        steps=3,
    )
    ball, glint, lid, nostril = eye_parts()
    face = []
    for piece, color in ((ball, EYE), (glint, GLINT), (lid, None), (nostril, NOSTRIL)):
        face += [(piece, color), (mirror_x(piece), color)]
    return {
        "ears": [(ear, None), (mirror_x(ear), None)],
        "face": face,
        "mane": [(lock, HAIR if i % 2 else HAIR_LIGHT) for i, lock in enumerate(mane_locks())],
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
    belly = smoothstep(2.25, 1.9, co.z) * (1 if abs(co.x) < 0.5 and -1.3 < co.y < 1.2 else 0)
    color = color.lerp(COAT_LIGHT, 0.35 * belly)
    if abs(co.x) > 0.14 and co.z < 1.8:
        front = co.y < 0
        top, bottom = (1.2, 0.92) if front else (1.3, 1.05)
        color = color.lerp(POINTS, smoothstep(top, bottom, co.z))
        color = color.lerp(HOOF, smoothstep(0.215, 0.195, co.z))
    if on_head:
        t = head_t(co)
        color = color.lerp(MUZZLE, smoothstep(0.74, 0.9, t))
        eye_center = head_point(0.27, 0.05, math.copysign(0.245, co.x))
        color = color.lerp(COAT_DARK, 0.6 * smoothstep(0.12, 0.06, (co - eye_center).length))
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
    apply_modifier(body, "TRIANGULATE")
    ratio = BODY_TRIS / max(1, triangles(body))
    apply_modifier(body, "DECIMATE", ratio=min(1.0, ratio))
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
    for kind, entries in accessory_parts().items():
        for obj, color in entries:
            if kind == "ears":
                side = "L" if obj.name.endswith(".L") else "R"
                paint(obj, lambda co, n: EAR_INNER.lerp(COAT_DARK, smoothstep(4.45, 4.62, co.z)) if n.y < -0.35 else COAT.lerp(COAT_DARK, smoothstep(4.4, 4.62, co.z)))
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
