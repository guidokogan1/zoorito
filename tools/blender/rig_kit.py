import os

import bpy
from mathutils import Vector


def smoothstep(edge0, edge1, x):
    t = max(0.0, min(1.0, (x - edge0) / (edge1 - edge0)))
    return t * t * (3 - 2 * t)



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
