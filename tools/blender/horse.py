import math
import os
import sys

import bpy
from mathutils import Vector

sys.path.insert(0, os.path.dirname(__file__))
from sculpt_kit import apply_modifier, ellipsoid, join, keep_largest, loft, mirror_x, sdf_fuse, triangles

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
SOURCE = os.path.join(ROOT, "look-test", "m", "Horse.glb")
TARGET = os.environ.get("ZOO_OUT", os.path.join(ROOT, "look-test", "m", "HorseV2.glb"))
BODY_TRIS = int(os.environ.get("ZOO_TRIS", "6000"))

COAT = Vector((0.196, 0.089, 0.032))
COAT_DARK = Vector((0.111, 0.052, 0.021))
COAT_LIGHT = Vector((0.326, 0.145, 0.05))
POINTS = Vector((0.036, 0.026, 0.02))
HOOF = Vector((0.15, 0.14, 0.13))
MUZZLE = Vector((0.03, 0.022, 0.016))
HAIR = Vector((0.018, 0.014, 0.012))
EYE = Vector((0.008, 0.006, 0.005))

POLL = Vector((0, -2.5, 4.12))
MUZZLE_TIP = Vector((0, -3.38, 3.28))
HEAD_AXIS = MUZZLE_TIP - POLL
FACE = Vector((0, -0.69, 0.723))


NECK = [
    (0, -1.38, 2.66, 0.46, 0.7, 0.25, 0.02),
    (0, -1.74, 3.06, 0.38, 0.54, 0.18, 0.04),
    (0, -2.03, 3.43, 0.3, 0.41, 0.12, 0.05),
    (0, -2.26, 3.76, 0.25, 0.32, 0.1, 0.04),
    (0, -2.42, 3.99, 0.22, 0.25, 0.05, 0.02),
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
            (0, -1.98, 2.52, 0.22, 0.3, 0, 0),
            (0, -1.84, 2.56, 0.38, 0.52, 0.1, 0),
            (0, -1.5, 2.64, 0.48, 0.71, 0.3, 0),
            (0, -1.0, 2.62, 0.54, 0.76, 0.28, 0),
            (0, -0.4, 2.52, 0.62, 0.62, 0.1, 0),
            (0, 0.3, 2.52, 0.62, 0.56, 0.05, 0),
            (0, 0.9, 2.66, 0.57, 0.5, 0.0, 0),
            (0, 1.3, 2.78, 0.57, 0.49, -0.08, 0),
            (0, 1.62, 2.74, 0.5, 0.47, -0.08, 0),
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
            head_section(-0.06, 0.17, 0.21, 0),
            head_section(0.12, 0.26, 0.31, -0.11),
            head_section(0.28, 0.27, 0.29, -0.06),
            head_section(0.45, 0.21, 0.23, -0.02),
            head_section(0.65, 0.17, 0.195, -0.01),
            head_section(0.85, 0.17, 0.185, -0.01),
            head_section(0.96, 0.18, 0.19, -0.02),
            head_section(1.04, 0.11, 0.11, -0.03),
        ],
        sides=28,
    )
    parts = [torso, neck, head]
    jowl = ellipsoid("jowl.L", head_point(0.15, -0.16, 0.15), (0.12, 0.24, 0.24))
    brow = ellipsoid("brow.L", head_point(0.25, 0.1, 0.22), (0.06, 0.09, 0.045))
    nostril = ellipsoid("nostril.L", head_point(0.91, 0.08, 0.105), (0.07, 0.09, 0.08))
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
            (0.32, -1.43, 1.1, 0.115, 0.125),
            (0.32, -1.43, 0.9, 0.085, 0.1),
            (0.32, -1.43, 0.58, 0.085, 0.1),
            (0.32, -1.43, 0.45, 0.11, 0.14),
            (0.32, -1.45, 0.31, 0.08, 0.09),
            (0.32, -1.47, 0.2, 0.1, 0.12),
            (0.32, -1.49, 0.04, 0.13, 0.16),
            (0.32, -1.49, 0.0, 0.12, 0.15),
        ],
        sides=20,
    )
    hind = loft(
        "hind.L",
        [
            (0.36, 1.28, 2.68, 0.3, 0.5),
            (0.36, 1.22, 2.2, 0.25, 0.42),
            (0.35, 1.42, 1.78, 0.15, 0.27),
            (0.33, 1.78, 1.38, 0.11, 0.16),
            (0.32, 1.76, 1.15, 0.09, 0.11),
            (0.32, 1.74, 0.7, 0.085, 0.1),
            (0.32, 1.73, 0.46, 0.11, 0.14),
            (0.32, 1.71, 0.31, 0.08, 0.09),
            (0.32, 1.69, 0.2, 0.1, 0.12),
            (0.32, 1.67, 0.04, 0.13, 0.16),
            (0.32, 1.67, 0.0, 0.12, 0.15),
        ],
        sides=20,
    )
    for piece in (jowl, brow, nostril, shoulder, hip, front, hind):
        parts += [piece, mirror_x(piece)]
    parts.append(chin)
    return parts


def accessory_parts():
    ear = loft(
        "ear.L",
        [
            (0.12, -2.5, 4.14, 0.1, 0.07),
            (0.14, -2.53, 4.3, 0.105, 0.065),
            (0.17, -2.57, 4.48, 0.065, 0.04),
            (0.19, -2.6, 4.6, 0.01, 0.01),
        ],
        sides=10,
        steps=3,
    )
    eye = ellipsoid("eye.L", head_point(0.27, 0.05, 0.245), (0.04, 0.06, 0.05), segments=12, rings=8)
    ridge = crest(-0.05)
    mane = loft(
        "mane",
        [(-0.03, p.y, p.z, w, h) for p, w, h in zip(ridge[1:], (0.07, 0.075, 0.07, 0.05), (0.12, 0.14, 0.12, 0.08))]
        + [(-0.02, -2.46, 4.22, 0.05, 0.07)],
        sides=10,
        steps=4,
    )
    forelock = loft(
        "forelock",
        [(0, -2.5, 4.26, 0.07, 0.035), (0, -2.6, 4.14, 0.075, 0.035), (0, -2.68, 4.02, 0.05, 0.025)],
        sides=10,
        steps=3,
    )
    tail = loft(
        "tail",
        [
            (0, 1.55, 3.0, 0.1, 0.1),
            (0, 1.8, 3.08, 0.09, 0.09),
            (0, 1.96, 3.1, 0.09, 0.09),
            (0, 2.1, 2.92, 0.11, 0.1),
            (0, 2.15, 2.58, 0.13, 0.11),
            (0, 2.13, 2.15, 0.15, 0.12),
            (0, 2.1, 1.75, 0.15, 0.12),
            (0, 2.06, 1.38, 0.12, 0.1),
            (0, 2.03, 1.12, 0.04, 0.04),
        ],
        sides=12,
        steps=3,
    )
    return {
        "ears": [ear, mirror_x(ear)],
        "eyes": [eye, mirror_x(eye)],
        "mane": [mane, forelock],
        "tail": [tail],
    }


def smoothstep(edge0, edge1, x):
    t = max(0.0, min(1.0, (x - edge0) / (edge1 - edge0)))
    return t * t * (3 - 2 * t)


def head_t(co):
    rel = Vector((0, co.y, co.z)) - POLL
    return rel.dot(HEAD_AXIS) / HEAD_AXIS.length_squared


def coat_color(co):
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
        c = rule(v.co)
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

    extras = accessory_parts()
    colors = {"eyes": EYE, "mane": HAIR, "tail": HAIR}
    pieces = []
    for kind, objects in extras.items():
        for obj in objects:
            if kind == "ears":
                side = "L" if obj.name.endswith(".L") else "R"
                names = ["Head"] + [f"Ear{i}.{side}" for i in range(1, 5)]
                paint(obj, lambda co: COAT.lerp(HAIR, smoothstep(4.35, 4.55, co.z)))
                nearest_bone_weights(obj, arm, names)
            else:
                paint(obj, lambda co, c=colors[kind]: c)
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
