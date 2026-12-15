import math
import os

import bmesh
import bpy
from mathutils import Matrix, Vector

from rig_kit import paint, smoothstep
from sculpt_kit import triangles

STRETCH_FROM = float(os.environ.get("ZOO_STRETCH_FROM", "0"))
STRETCH_START = float(os.environ.get("ZOO_STRETCH_START", "0"))


def back_and_front(body):
    verts = [v.co for v in body.data.vertices]
    ground = min(c.z for c in verts)
    height = max(c.z for c in verts) - ground
    low = [c for c in verts if c.z < ground + 0.1 * height]
    mid = (min(c.y for c in low) + max(c.y for c in low)) / 2
    back = max(c.z for c in verts if abs(c.y - mid) < 0.15 and abs(c.x) < 0.25) - ground
    return back, min(c.y for c in low)


def head_frame(body, height):
    verts = [v.co for v in body.data.vertices]
    tip = min((c for c in verts if c.z > 0.55 * height), key=lambda c: c.y).copy()
    top = max((c for c in verts if c.y < tip.y + 1.0), key=lambda c: c.z).copy()
    return top, tip


def reach(body, height):
    back, front = back_and_front(body)
    _, tip = head_frame(body, height)
    return (front - tip.y) / back


def stretch_head(body, height, target):
    back, front = back_and_front(body)
    top, tip = head_frame(body, height)
    start = top.lerp(tip, STRETCH_START)
    axis = tip - start
    need = target * back - (front - tip.y)
    if need <= 0 or abs(axis.y) < 1e-6:
        return 1.0
    factor = 1 + need / ((1 - STRETCH_FROM) * abs(axis.y))
    radius = 0.6 * axis.length
    for v in body.data.vertices:
        rel = v.co - start
        t = rel.dot(axis) / axis.length_squared
        if t <= STRETCH_FROM:
            continue
        distance = (rel - axis * t).length
        weight = smoothstep(radius, radius * 0.8, distance)
        v.co += axis * ((factor - 1) * (t - STRETCH_FROM) * weight)
    body.data.update()
    return factor


def detail_weights(body, height, tip):
    group = body.vertex_groups.new(name="detail")
    keep = float(os.environ.get("ZOO_DETAIL_KEEP", "0.35"))
    for v in body.data.vertices:
        weight = 1.0
        if (v.co - tip).length < 0.9 and v.co.z > 0.55 * height:
            weight = keep
        elif v.co.z < 0.12 * height:
            weight = 0.6
        group.add([v.index], weight, "REPLACE")
    return group


def decimate_with_detail(body, tris, height):
    _, tip = head_frame(body, height)
    group = detail_weights(body, height, tip)
    source = body.data.copy()
    ratio = tris / len(body.data.polygons)
    for _ in range(6):
        body.data = source.copy()
        modifier = body.modifiers.new("decimate", "DECIMATE")
        modifier.ratio = ratio
        modifier.vertex_group = group.name
        modifier.vertex_group_factor = float(os.environ.get("ZOO_DETAIL_FACTOR", "1.0"))
        bpy.context.view_layer.objects.active = body
        bpy.ops.object.modifier_apply(modifier=modifier.name)
        count = triangles(body)
        if abs(count - tris) < tris * 0.04:
            break
        ratio *= tris / count
    body.vertex_groups.remove(body.vertex_groups["detail"])
    return triangles(body)


def dig_sockets(body, eyes, radius):
    for v in body.data.vertices:
        for eye in eyes:
            distance = (v.co - eye).length
            reach_out = radius * 1.9
            if distance < reach_out:
                sign = 1 if eye.x > 0 else -1
                v.co.x -= sign * radius * 0.35 * (1 - distance / reach_out) ** 2
    body.data.update()


def eye_pieces(eyes, radius, iris, glint, lid):
    pieces = []
    for eye in eyes:
        sign = 1 if eye.x > 0 else -1
        center = eye - Vector((sign * radius * 0.45, 0, 0))
        bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=6, radius=radius, location=center)
        ball = bpy.context.active_object
        ball.scale = (0.55, 1.0, 0.85)
        bpy.ops.object.transform_apply(location=True, rotation=False, scale=True)
        paint(ball, lambda co, n: iris)
        pieces.append(ball)

        bpy.ops.mesh.primitive_uv_sphere_add(segments=6, ring_count=4, radius=radius * 0.24, location=center + Vector((sign * radius * 0.5, -radius * 0.3, radius * 0.35)))
        spark = bpy.context.active_object
        paint(spark, lambda co, n: glint)
        pieces.append(spark)

        bpy.ops.mesh.primitive_torus_add(major_segments=12, minor_segments=4, major_radius=radius * 1.05, minor_radius=radius * 0.26, location=center + Vector((sign * radius * 0.2, 0, 0)), rotation=(0, math.radians(90), 0))
        ring = bpy.context.active_object
        bpy.ops.object.transform_apply(location=False, rotation=True, scale=False)
        ring.data.transform(Matrix.Diagonal((1.0, 1.0, 0.85, 1.0)))
        cut = [v.index for v in ring.data.vertices if (ring.matrix_world @ v.co).z < center.z + radius * 0.05]
        delete_vertices(ring, cut)
        paint(ring, lambda co, n: lid)
        pieces.append(ring)
    for piece in pieces:
        piece.vertex_groups.new(name="Head").add(list(range(len(piece.data.vertices))), 1.0, "REPLACE")
    return pieces


def delete_vertices(obj, indices):
    mesh = bmesh.new()
    mesh.from_mesh(obj.data)
    mesh.verts.ensure_lookup_table()
    bmesh.ops.delete(mesh, geom=[mesh.verts[i] for i in indices], context="VERTS")
    mesh.to_mesh(obj.data)
    mesh.free()

