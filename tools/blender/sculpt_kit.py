import math
import bmesh
import bpy
from mathutils import Vector


def catmull(points, steps):
    dense = []
    count = len(points)
    for i in range(count - 1):
        p0 = points[max(0, i - 1)]
        p1 = points[i]
        p2 = points[i + 1]
        p3 = points[min(count - 1, i + 2)]
        for s in range(steps):
            t = s / steps
            dense.append(
                [
                    0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t ** 3)
                    for a, b, c, d in zip(p0, p1, p2, p3)
                ]
            )
    dense.append(list(points[-1]))
    return dense


def superellipse(angle, power):
    c, s = math.cos(angle), math.sin(angle)
    return (
        math.copysign(abs(c) ** (2 / power), c),
        math.copysign(abs(s) ** (2 / power), s),
    )


def loft(name, sections, sides=28, steps=4, power=2.0, lateral=Vector((1, 0, 0)), up_hint=None, caps=True):
    dense = catmull(sections, steps)
    centers = [Vector(s[0:3]) for s in dense]
    mesh = bpy.data.meshes.new(name)
    bm = bmesh.new()
    rings = []
    for i, section in enumerate(dense):
        center = centers[i]
        tangent = (centers[min(i + 1, len(centers) - 1)] - centers[max(i - 1, 0)]).normalized()
        if up_hint is not None:
            up = Vector(up_hint)
            up = (up - tangent * up.dot(tangent)).normalized()
            side = tangent.cross(up).normalized()
            if side.dot(lateral) < 0:
                side = -side
        else:
            side = (lateral - tangent * lateral.dot(tangent)).normalized()
            up = side.cross(tangent).normalized()
            if up.z < 0 and abs(up.z) > 0.2:
                up = -up
        half_width, half_height = section[3], section[4]
        taper = section[5] if len(section) > 5 else 0.0
        shift = section[6] if len(section) > 6 else 0.0
        ring = []
        for j in range(sides):
            angle = 2 * math.pi * j / sides
            sx, sy = superellipse(angle, power)
            width = half_width * (1 - taper * sy)
            point = center + side * (width * sx) + up * (half_height * sy + shift)
            ring.append(bm.verts.new(point))
        rings.append(ring)
    for a, b in zip(rings, rings[1:]):
        for j in range(sides):
            k = (j + 1) % sides
            bm.faces.new((a[j], a[k], b[k], b[j]))
    if caps:
        for ring, flip in ((rings[0], True), (rings[-1], False)):
            middle = Vector((0, 0, 0))
            for v in ring:
                middle += v.co
            hub = bm.verts.new(middle / len(ring))
            for j in range(sides):
                k = (j + 1) % sides
                face = (ring[k], ring[j], hub) if flip else (ring[j], ring[k], hub)
                bm.faces.new(face)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    return obj


def ellipsoid(name, center, radii, segments=24, rings=16, rotation=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segments, ring_count=rings, location=center)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = radii
    obj.rotation_euler = rotation
    bpy.ops.object.transform_apply(scale=True, rotation=True)
    return obj


def mirror_x(obj):
    copy = obj.copy()
    copy.data = obj.data.copy()
    copy.name = obj.name.replace(".L", ".R")
    bpy.context.collection.objects.link(copy)
    for v in copy.data.vertices:
        v.co.x = -v.co.x
    copy.data.flip_normals()
    return copy


def apply_modifier(obj, kind, **settings):
    bpy.context.view_layer.objects.active = obj
    modifier = obj.modifiers.new(kind.lower(), kind)
    for key, value in settings.items():
        setattr(modifier, key, value)
    bpy.ops.object.modifier_apply(modifier=modifier.name)


def join(objects, name):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objects:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    bpy.ops.object.join()
    objects[0].name = name
    return objects[0]


def triangles(obj):
    return sum(len(p.vertices) - 2 for p in obj.data.polygons)


def sdf_fuse(obj, voxel_size, fillet, mean=0, band=4):
    tree = bpy.data.node_groups.new("fuse", "GeometryNodeTree")
    tree.interface.new_socket("Geometry", in_out="INPUT", socket_type="NodeSocketGeometry")
    tree.interface.new_socket("Geometry", in_out="OUTPUT", socket_type="NodeSocketGeometry")
    nodes, links = tree.nodes, tree.links
    source = nodes.new("NodeGroupInput")
    sink = nodes.new("NodeGroupOutput")
    to_grid = nodes.new("GeometryNodeMeshToSDFGrid")
    to_grid.inputs["Voxel Size"].default_value = voxel_size
    to_grid.inputs["Band Width"].default_value = max(band, fillet + 4)
    links.new(source.outputs[0], to_grid.inputs["Mesh"])
    grid = to_grid.outputs["SDF Grid"]
    if fillet:
        rounding = nodes.new("GeometryNodeSDFGridFillet")
        rounding.inputs["Iterations"].default_value = fillet
        links.new(grid, rounding.inputs["Grid"])
        grid = rounding.outputs["Grid"]
    if mean:
        smoothing = nodes.new("GeometryNodeSDFGridMean")
        smoothing.inputs["Width"].default_value = 1
        smoothing.inputs["Iterations"].default_value = mean
        links.new(grid, smoothing.inputs["Grid"])
        grid = smoothing.outputs["Grid"]
    to_mesh = nodes.new("GeometryNodeGridToMesh")
    to_mesh.inputs["Threshold"].default_value = 0.0
    links.new(grid, to_mesh.inputs["Grid"])
    links.new(to_mesh.outputs["Mesh"], sink.inputs[0])
    bpy.context.view_layer.objects.active = obj
    modifier = obj.modifiers.new("fuse", "NODES")
    modifier.node_group = tree
    bpy.ops.object.modifier_apply(modifier=modifier.name)


def keep_largest(obj):
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    bm.verts.ensure_lookup_table()
    seen = set()
    islands = []
    for start in bm.verts:
        if start.index in seen:
            continue
        stack, island = [start], []
        seen.add(start.index)
        while stack:
            v = stack.pop()
            island.append(v)
            for edge in v.link_edges:
                other = edge.other_vert(v)
                if other.index not in seen:
                    seen.add(other.index)
                    stack.append(other)
        islands.append(island)
    islands.sort(key=len, reverse=True)
    bmesh.ops.delete(bm, geom=[v for island in islands[1:] for v in island], context="VERTS")
    bm.to_mesh(obj.data)
    bm.free()
    return len(islands) - 1
