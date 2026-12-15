import os
import sys

import bmesh
import bpy
from mathutils import Matrix, Vector

sys.path.insert(0, os.path.dirname(__file__))
from rig_kit import nearest_bone_weights, paint, shift_rear, smoothstep, tidy_weights
from sculpt_kit import apply_modifier, keep_largest, triangles
from stripes import bake_coat, park_uvs, whiten
from head_kit import decimate_with_detail, dig_sockets, eye_pieces, reach, stretch_head

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
RIG = os.path.join(ROOT, "look-test", "m", "Horse.glb")
SOURCE = os.environ["ZOO_IN"]
TARGET = os.environ.get("ZOO_OUT", os.path.join(ROOT, "look-test", "m", "HorseH.glb"))
TRIS = int(os.environ.get("ZOO_TRIS", "4500"))
HEIGHT = float(os.environ.get("ZOO_HEIGHT", "4.72"))
EYE_AT = float(os.environ.get("ZOO_EYE_AT", "0.4"))
EYE_RADIUS = float(os.environ.get("ZOO_EYE_R", "0.065"))
MANE_DEPTH = float(os.environ.get("ZOO_MANE_DEPTH", "0.32"))
HOOF_Z = float(os.environ.get("ZOO_HOOF_Z", "0.05"))
TAIL_HALF = float(os.environ.get("ZOO_TAIL_HALF", "0.3"))
TAIL_CUT = float(os.environ.get("ZOO_TAIL_CUT", "0.35"))
TAIL_TOP = float(os.environ.get("ZOO_TAIL_TOP", "0.57"))
LEGS_BELOW = float(os.environ.get("ZOO_LEGS_BELOW", "0.34"))
TIP_REACH = float(os.environ.get("ZOO_TIP_REACH", "0"))
HEAD_DETAIL = os.environ.get("ZOO_HEAD") == "1"
SHEET = os.environ.get("ZOO_SHEET")
FRONT_FOOT_Y = -1.41
HIND_FOOT_Y = 1.72

COAT = Vector((0.44, 0.2, 0.11))
POINTS = Vector((0.06, 0.024, 0.016))
HOOF = Vector((0.36, 0.33, 0.4))
MUZZLE = Vector((0.1, 0.06, 0.055))
HAIR = Vector((0.045, 0.018, 0.012))
EYE = Vector((0.02, 0.014, 0.012))
GLINT = Vector((0.85, 0.85, 0.85))
LID = COAT * 0.72
SHEET_LID = Vector((0.04, 0.035, 0.035))

LEG_BONES = {
    "front": ("FrontUpperLeg", "FrontLowerLeg", "IKFrontLeg", "FF.", "PoleTargetFront"),
    "hind": ("BackUpperLeg", "BackLowerLeg", "IKBackLeg", "FFB", "PoleTargetBack"),
}


def import_mesh(path):
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=path)
    meshes = [o for o in bpy.data.objects if o not in before and o.type == "MESH"]
    for o in meshes:
        o.data.transform(o.matrix_world)
        o.parent = None
        o.matrix_world.identity()
    body = meshes[0]
    for o in meshes[1:]:
        bpy.data.objects.remove(o)
    for o in [o for o in bpy.data.objects if o not in before and o.type != "MESH"]:
        bpy.data.objects.remove(o)
    return body


def feet(body):
    zmin = min(v.co.z for v in body.data.vertices)
    low = [v.co.copy() for v in body.data.vertices if v.co.z < zmin + 0.02 * HEIGHT]
    mid = sum((v.y for v in low), 0.0) / len(low)
    centers = {}
    for end, pick in (("front", lambda c: c.y < mid), ("hind", lambda c: c.y >= mid)):
        for side, sign in (("L", 1), ("R", -1)):
            group = [c for c in low if pick(c) and c.x * sign > 0]
            centers[(end, side)] = sum(group, Vector()) / len(group)
    return centers


def place(body):
    zs = [v.co.z for v in body.data.vertices]
    scale = HEIGHT / (max(zs) - min(zs))
    ground = min(zs)
    for v in body.data.vertices:
        v.co.z -= ground
    body.data.transform(Matrix.Scale(scale, 4))
    centers = feet(body)
    front_y = (centers[("front", "L")].y + centers[("front", "R")].y) / 2
    mid_x = sum(c.x for c in centers.values()) / 4
    for v in body.data.vertices:
        v.co.x -= mid_x
        v.co.y += FRONT_FOOT_Y - front_y
    body.data.update()
    return feet(body)


def move_legs(arm, centers):
    bpy.ops.object.select_all(action="DESELECT")
    arm.select_set(True)
    bpy.context.view_layer.objects.active = arm
    bpy.ops.object.mode_set(mode="EDIT")
    for (end, side), center in centers.items():
        foot = arm.data.edit_bones[("FF." if end == "front" else "FFB.") + side]
        delta = Vector((center.x - foot.head.x, center.y - foot.head.y, 0))
        for bone in arm.data.edit_bones:
            if bone.name.endswith("." + side) and bone.name.startswith(LEG_BONES[end]):
                bone.use_connect = False
                bone.head += delta
                bone.tail += delta
    bpy.ops.object.mode_set(mode="OBJECT")


def zones(body):
    verts = body.data.vertices
    head_side = [v.co for v in verts if v.co.z > 0.55 * HEIGHT]
    tip = min(head_side, key=lambda c: c.y)
    neck = {}
    for v in verts:
        if v.co.z > 0.6 * HEIGHT and abs(v.co.x) < 0.2:
            key = round(v.co.y / 0.08)
            neck[key] = max(neck.get(key, -1.0), v.co.z)
    rump_y = max(v.co.y for v in verts if v.co.z > 0.62 * HEIGHT)
    return tip, neck, rump_y


def eye_centers(body, tip):
    verts = [v.co for v in body.data.vertices]
    top = max((c for c in verts if c.y < tip.y + 1.0), key=lambda c: c.z)
    probe = top.lerp(tip, EYE_AT)
    print("EYE_PROBE", tuple(round(c, 2) for c in probe), "TOP", tuple(round(c, 2) for c in top))
    centers = []
    for sign in (1, -1):
        band = [c for c in verts if abs(c.y - probe.y) < 0.08 and abs(c.z - probe.z) < 0.12 and c.x * sign > 0]
        if not band:
            band = head_slice(verts, probe.y, sign)
        centers.append(max(band, key=lambda c: abs(c.x)).copy())
    return mirrored(centers)


def mirrored(centers):
    right, left = centers
    mean = Vector(((right.x - left.x) / 2, (right.y + left.y) / 2, (right.z + left.z) / 2))
    return [mean, Vector((-mean.x, mean.y, mean.z))]


def head_slice(verts, y, sign):
    ring = [c for c in verts if abs(c.y - y) < 0.12 and c.z > 0.55 * HEIGHT and c.x * sign > 0]
    low = min(c.z for c in ring)
    high = max(c.z for c in ring)
    return [c for c in ring if c.z > low + 0.5 * (high - low)]


def coat_rule(tip, neck, in_tail, eyes):
    mane_from = tip.y + 0.55
    mane_to = float(os.environ.get("ZOO_MANE_END", "-0.75"))

    def rule(co, normal):
        color = COAT.copy()
        if co.z < 0.3 * HEIGHT and not in_tail(co):
            color = color.lerp(POINTS, smoothstep(0.22 * HEIGHT, 0.19 * HEIGHT, co.z))
            color = color.lerp(HOOF, smoothstep(0.05 * HEIGHT, 0.04 * HEIGHT, co.z))
        if (co - tip).length < 0.42:
            color = color.lerp(MUZZLE, smoothstep(0.42, 0.3, (co - tip).length))
        top = neck.get(round(co.y / 0.08))
        if top is not None and mane_from < co.y < mane_to and abs(co.x) < 0.16 and co.z > top - MANE_DEPTH:
            color = HAIR.copy()
        if in_tail(co):
            color = HAIR.copy()
        return color

    return rule


def segment_distance(co, head, tail):
    axis = tail - head
    t = max(0.0, min(1.0, (co - head).dot(axis) / max(axis.length_squared, 1e-9)))
    return (co - (head + axis * t)).length


def tail_line(body, hind_y):
    centre = [v.co for v in body.data.vertices if abs(v.co.x) < 0.08 and v.co.y > hind_y + 0.3 and v.co.z < TAIL_TOP * HEIGHT]
    points = []
    z = min(c.z for c in centre)
    while z < TAIL_TOP * HEIGHT:
        band = [c for c in centre if z <= c.z < z + 0.2]
        if band:
            back = max(c.y for c in band)
            core = [c for c in band if c.y > back - 0.3]
            points.append(Vector((0, sum(c.y for c in core) / len(core), z + 0.1)))
        z += 0.2
    return points


def hind_segments(arm):
    segments = []
    for bone in arm.data.bones:
        if bone.name.startswith(("BackUpperLeg", "BackLowerLeg", "BackLeg.")):
            segments.append((arm.matrix_world @ bone.head_local, arm.matrix_world @ bone.tail_local))
    return segments


def tail_test(line, legs, hind_y):
    def in_tail(co):
        if co.z < HOOF_Z * HEIGHT or co.z > TAIL_TOP * HEIGHT or co.y < hind_y or len(line) < 2:
            return False
        to_tail = min(segment_distance(co, a, b) for a, b in zip(line, line[1:]))
        to_leg = min(segment_distance(co, a, b) for a, b in legs)
        return to_tail < TAIL_HALF and to_tail < to_leg

    return in_tail


def split_tail(body, in_tail):
    mesh = bmesh.new()
    mesh.from_mesh(body.data)
    cut = [f for f in mesh.faces if all(v.co.z < TAIL_CUT * HEIGHT for v in f.verts) and len({in_tail(v.co) for v in f.verts}) > 1]
    bmesh.ops.delete(mesh, geom=cut, context="FACES_ONLY")
    mesh.to_mesh(body.data)
    mesh.free()
    body.data.update()
    return len(cut)


def nearest_tail_bone(arm, co):
    return nearest_leg_bone(arm, co, "Tail", "")


def leg_of(co, mid_y):
    end = ("Front", "FF.") if co.y < mid_y else ("Back", "FFB.")
    side = ".L" if co.x > 0 else ".R"
    return end, side


def nearest_leg_bone(arm, co, end, side):
    best = None
    for bone in arm.data.bones:
        if not (bone.name.startswith(end) and bone.name.endswith(side) and bone.use_deform):
            continue
        head = arm.matrix_world @ bone.head_local
        axis = arm.matrix_world @ bone.tail_local - head
        t = max(0.0, min(1.0, (co - head).dot(axis) / max(axis.length_squared, 1e-9)))
        distance = (co - (head + axis * t)).length
        if best is None or distance < best[0]:
            best = (distance, bone.name)
    return best[1]


def isolate_weights(body, arm, mid_y, in_tail):
    names = {g.index: g.name for g in body.vertex_groups}
    legs_below = LEGS_BELOW * HEIGHT
    for v in body.data.vertices:
        drop = []
        if in_tail(v.co):
            drop = [g.group for g in v.groups if not names[g.group].startswith("Tail")]
            for index in drop:
                body.vertex_groups[index].remove([v.index])
            if not v.groups:
                name = nearest_tail_bone(arm, v.co)
                group = body.vertex_groups.get(name) or body.vertex_groups.new(name=name)
                group.add([v.index], 1.0, "REPLACE")
            continue
        if v.co.z < legs_below:
            end, side = leg_of(v.co, mid_y)
            hoof = v.co.z < HOOF_Z * HEIGHT
            for g in v.groups:
                name = names[g.group]
                on_leg = name.startswith(end) and name.endswith(side)
                if not on_leg or name.startswith(end[1]) != hoof:
                    drop.append(g.group)
            if hoof:
                foot = end[1] + side[1:]
                group = body.vertex_groups.get(foot) or body.vertex_groups.new(name=foot)
                group.add([v.index], 1.0, "REPLACE")
        for index in drop:
            body.vertex_groups[index].remove([v.index])
        if not v.groups:
            end, side = leg_of(v.co, mid_y)
            name = nearest_leg_bone(arm, v.co, end[0], side)
            group = body.vertex_groups.get(name) or body.vertex_groups.new(name=name)
            group.add([v.index], 1.0, "REPLACE")
    bpy.ops.object.mode_set(mode="WEIGHT_PAINT")
    bpy.ops.object.vertex_group_normalize_all(lock_active=False)
    bpy.ops.object.mode_set(mode="OBJECT")
    return sum(1 for v in body.data.vertices if not v.groups)


def add_eyes(body, eyes):
    pieces = []
    for eye in eyes:
        sign = 1 if eye.x > 0 else -1
        bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=6, radius=EYE_RADIUS, location=eye - Vector((sign * EYE_RADIUS * 0.3, 0, 0)))
        ball = bpy.context.active_object
        ball.scale = (0.5, 1.0, 0.8)
        bpy.ops.object.transform_apply(location=True, rotation=False, scale=True)
        paint(ball, lambda co, n, c=eye, s=sign: GLINT if (co.x - c.x) * s > EYE_RADIUS * 0.3 and co.z > c.z + EYE_RADIUS * 0.35 and co.y < c.y else EYE)
        ball.vertex_groups.new(name="Head").add(list(range(len(ball.data.vertices))), 1.0, "REPLACE")
        pieces.append(ball)
    join(body, pieces)


def join(body, pieces):
    bpy.ops.object.select_all(action="DESELECT")
    for piece in pieces:
        piece.select_set(True)
    body.select_set(True)
    bpy.context.view_layer.objects.active = body
    bpy.ops.object.join()


def material_for(obj, coat=None):
    material = bpy.data.materials.new("Coat")
    material.use_nodes = True
    nodes = material.node_tree.nodes
    bsdf = nodes["Principled BSDF"]
    if coat:
        texture = nodes.new("ShaderNodeTexImage")
        texture.image = coat
        material.node_tree.links.new(texture.outputs["Color"], bsdf.inputs["Base Color"])
        bsdf.inputs["Roughness"].default_value = 1.0
    else:
        attribute = nodes.new("ShaderNodeVertexColor")
        attribute.layer_name = "Col"
        material.node_tree.links.new(attribute.outputs["Color"], bsdf.inputs["Base Color"])
        bsdf.inputs["Roughness"].default_value = 0.8
    obj.data.materials.clear()
    obj.data.materials.append(material)


def main():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.import_scene.gltf(filepath=RIG)
    arm = bpy.data.objects["AnimalArmature"]
    for o in list(bpy.data.objects):
        if o.type == "MESH":
            bpy.data.objects.remove(o)
    if arm.animation_data:
        arm.animation_data.action = None
    for track in arm.animation_data.nla_tracks:
        track.mute = True

    body = import_mesh(SOURCE)
    body.name = "Animal"
    centers = place(body)
    hind_y = (centers[("hind", "L")].y + centers[("hind", "R")].y) / 2
    print("FEET", {k: tuple(round(c, 2) for c in v) for k, v in centers.items()})
    shift_rear(arm, hind_y - HIND_FOOT_Y)
    move_legs(arm, centers)
    bpy.context.view_layer.update()

    print("REACH_BEFORE", round(reach(body, HEIGHT), 3))
    if TIP_REACH:
        print("STRETCH", round(stretch_head(body, HEIGHT, TIP_REACH), 3), "REACH_AFTER", round(reach(body, HEIGHT), 3))
    original = body.copy()
    original.data = body.data.copy()
    bpy.context.scene.collection.objects.link(original)
    keep_largest(body)
    apply_modifier(body, "TRIANGULATE")
    if HEAD_DETAIL:
        decimate_with_detail(body, TRIS, HEIGHT)
    else:
        apply_modifier(body, "DECIMATE", ratio=TRIS / len(body.data.polygons))
    wrap = body.modifiers.new("wrap", "SHRINKWRAP")
    wrap.target = original
    wrap.wrap_method = "NEAREST_SURFACEPOINT"
    bpy.context.view_layer.objects.active = body
    bpy.ops.object.modifier_apply(modifier=wrap.name)
    bpy.data.objects.remove(original)

    tip, neck, rump_y = zones(body)
    print("TIP", tuple(round(c, 2) for c in tip), "RUMP_Y", round(rump_y, 2))
    line = tail_line(body, hind_y)
    print("TAIL_LINE", [(round(p.y, 2), round(p.z, 2)) for p in line])
    in_tail = tail_test(line, hind_segments(arm), hind_y)
    print("TAIL_SPLIT", split_tail(body, in_tail))
    eyes = eye_centers(body, tip)
    print("EYES", [tuple(round(c, 2) for c in e) for e in eyes])
    paint(body, coat_rule(tip, neck, in_tail, eyes))
    coat = None
    if SHEET:
        coat = bake_coat(body, SHEET, os.path.splitext(os.path.basename(TARGET))[0])
        whiten(body)

    skipped = [b for b in arm.data.bones if b.name.startswith(("Pole", "IK", "Ear"))]
    for b in skipped:
        b.use_deform = False
    bpy.ops.object.select_all(action="DESELECT")
    body.select_set(True)
    arm.select_set(True)
    bpy.context.view_layer.objects.active = arm
    bpy.ops.object.parent_set(type="ARMATURE_AUTO")
    for b in skipped:
        b.use_deform = True
    unweighted = sum(1 for v in body.data.vertices if not v.groups)
    print("UNWEIGHTED", unweighted)
    tidy_weights(body)
    mid_y = sum(c.y for c in centers.values()) / 4
    print("ORPHANS", isolate_weights(body, arm, mid_y, in_tail))
    if HEAD_DETAIL:
        dig_sockets(body, eyes, EYE_RADIUS)
        pieces = eye_pieces(eyes, EYE_RADIUS, EYE, GLINT, SHEET_LID if SHEET else LID)
        for piece in pieces if SHEET else []:
            park_uvs(piece)
        join(body, pieces)
    else:
        add_eyes(body, eyes)
    body.data.shade_smooth()
    material_for(body, coat)

    for track in arm.animation_data.nla_tracks:
        track.mute = False
    print("TRIS", triangles(body), "VERTS", len(body.data.vertices))
    bpy.ops.object.select_all(action="DESELECT")
    body.select_set(True)
    arm.select_set(True)
    bpy.ops.export_scene.gltf(
        filepath=TARGET,
        use_selection=True,
        export_animation_mode="ACTIONS",
        export_vertex_color="ACTIVE",
        export_yup=True,
        export_image_format="JPEG" if SHEET else "AUTO",
    )
    if os.environ.get("ZOO_BLEND"):
        bpy.ops.wm.save_as_mainfile(filepath=os.environ["ZOO_BLEND"])
    print("WROTE", TARGET, os.path.getsize(TARGET))


main()
