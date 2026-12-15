import os

import bpy

SIZE = int(os.environ.get("ZOO_TEX", "512"))
SHARPNESS = float(os.environ.get("ZOO_SHARPNESS", "16"))
VIEWS = {
    "side": {"axes": ("y", "z"), "flip_u": False, "normal": [(1, 0, 0), (-1, 0, 0)]},
    "front": {"axes": ("x", "z"), "flip_u": False, "normal": [(0, -1, 0)]},
    "back": {"axes": ("x", "z"), "flip_u": True, "normal": [(0, 1, 0)]},
    "top": {"axes": ("x", "y"), "flip_u": True, "flip_v": True, "normal": [(0, 0, 1)]},
}


def alpha_box(image):
    width, height = image.size
    pixels = image.pixels[:]
    rows = [y for y in range(height) if any(pixels[(y * width + x) * 4 + 3] > 0.15 for x in range(0, width, 2))]
    columns = [x for x in range(width) if any(pixels[(y * width + x) * 4 + 3] > 0.15 for y in range(rows[0], rows[-1] + 1, 2))]
    return columns[0] / width, columns[-1] / width, rows[0] / height, rows[-1] / height


def mesh_box(body, axis):
    index = "xyz".index(axis)
    values = [v.co[index] for v in body.data.vertices]
    return min(values), max(values)


def view_color(tree, body, image, spec, coordinates):
    nodes, links = tree.nodes, tree.links
    u0, u1, v0, v1 = alpha_box(image)
    split = nodes.new("ShaderNodeSeparateXYZ")
    links.new(coordinates, split.inputs[0])
    channels = []
    for slot, axis in enumerate(spec["axes"]):
        low, high = mesh_box(body, axis)
        flip = spec.get("flip_u" if slot == 0 else "flip_v", False)
        target_low, target_high = (u0, u1) if slot == 0 else (v0, v1)
        if flip:
            target_low, target_high = target_high, target_low
        ranged = nodes.new("ShaderNodeMapRange")
        ranged.clamp = False
        ranged.inputs["From Min"].default_value = low
        ranged.inputs["From Max"].default_value = high
        ranged.inputs["To Min"].default_value = target_low
        ranged.inputs["To Max"].default_value = target_high
        links.new(split.outputs["XYZ".index(axis.upper())], ranged.inputs["Value"])
        channels.append(ranged.outputs["Result"])
    vector = nodes.new("ShaderNodeCombineXYZ")
    links.new(channels[0], vector.inputs[0])
    links.new(channels[1], vector.inputs[1])
    texture = nodes.new("ShaderNodeTexImage")
    texture.image = image
    texture.extension = "EXTEND"
    links.new(vector.outputs[0], texture.inputs["Vector"])
    return texture.outputs["Color"]


def view_weight(tree, normal, directions):
    nodes, links = tree.nodes, tree.links
    total = None
    for direction in directions:
        dot = nodes.new("ShaderNodeVectorMath")
        dot.operation = "DOT_PRODUCT"
        dot.inputs[1].default_value = direction
        links.new(normal, dot.inputs[0])
        clamp = nodes.new("ShaderNodeMath")
        clamp.operation = "MAXIMUM"
        clamp.inputs[1].default_value = 0.0
        links.new(dot.outputs["Value"], clamp.inputs[0])
        power = nodes.new("ShaderNodeMath")
        power.operation = "POWER"
        power.inputs[1].default_value = SHARPNESS
        links.new(clamp.outputs[0], power.inputs[0])
        if total is None:
            total = power.outputs[0]
        else:
            add = nodes.new("ShaderNodeMath")
            add.operation = "ADD"
            links.new(total, add.inputs[0])
            links.new(power.outputs[0], add.inputs[1])
            total = add.outputs[0]
    return total


def projection_material(body, sheet_dir):
    material = bpy.data.materials.new("Projection")
    material.use_nodes = True
    tree = material.node_tree
    nodes, links = tree.nodes, tree.links
    nodes.clear()
    geometry = nodes.new("ShaderNodeNewGeometry")
    coordinates = nodes.new("ShaderNodeTexCoord").outputs["Object"]
    to_object = nodes.new("ShaderNodeVectorTransform")
    to_object.vector_type = "NORMAL"
    to_object.convert_from = "WORLD"
    to_object.convert_to = "OBJECT"
    links.new(geometry.outputs["Normal"], to_object.inputs[0])
    normal = to_object.outputs[0]

    color_sum, weight_sum = None, None
    only = os.environ.get("ZOO_VIEWS")
    for name, spec in VIEWS.items():
        if only and name not in only.split(","):
            continue
        image = bpy.data.images.load(os.path.join(sheet_dir, f"{name}.png"))
        color = view_color(tree, body, image, spec, coordinates)
        weight = view_weight(tree, normal, spec["normal"])
        scaled = nodes.new("ShaderNodeVectorMath")
        scaled.operation = "SCALE"
        links.new(color, scaled.inputs[0])
        links.new(weight, scaled.inputs["Scale"])
        if color_sum is None:
            color_sum, weight_sum = scaled.outputs[0], weight
            continue
        add_color = nodes.new("ShaderNodeVectorMath")
        add_color.operation = "ADD"
        links.new(color_sum, add_color.inputs[0])
        links.new(scaled.outputs[0], add_color.inputs[1])
        add_weight = nodes.new("ShaderNodeMath")
        add_weight.operation = "ADD"
        links.new(weight_sum, add_weight.inputs[0])
        links.new(weight, add_weight.inputs[1])
        color_sum, weight_sum = add_color.outputs[0], add_weight.outputs[0]

    safe = nodes.new("ShaderNodeMath")
    safe.operation = "MAXIMUM"
    safe.inputs[1].default_value = 1e-4
    links.new(weight_sum, safe.inputs[0])
    inverse = nodes.new("ShaderNodeMath")
    inverse.operation = "DIVIDE"
    inverse.inputs[0].default_value = 1.0
    links.new(safe.outputs[0], inverse.inputs[1])
    average = nodes.new("ShaderNodeVectorMath")
    average.operation = "SCALE"
    links.new(color_sum, average.inputs[0])
    links.new(inverse.outputs[0], average.inputs["Scale"])
    emission = nodes.new("ShaderNodeEmission")
    links.new(average.outputs[0], emission.inputs["Color"])
    output = nodes.new("ShaderNodeOutputMaterial")
    links.new(emission.outputs[0], output.inputs["Surface"])
    return material


def bake_coat(body, sheet_dir, name):
    bpy.context.view_layer.objects.active = body
    bpy.ops.object.select_all(action="DESELECT")
    body.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=1.15, island_margin=0.01)
    bpy.ops.object.mode_set(mode="OBJECT")
    shrink_uvs(body)

    coat = bpy.data.images.new(name, SIZE, SIZE, alpha=False)
    coat.generated_color = (1, 1, 1, 1)
    material = projection_material(body, sheet_dir)
    target = material.node_tree.nodes.new("ShaderNodeTexImage")
    target.image = coat
    material.node_tree.nodes.active = target
    body.data.materials.clear()
    body.data.materials.append(material)

    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 4
    scene.cycles.device = "CPU"
    scene.render.bake.margin = 6
    bpy.ops.object.bake(type="EMIT")
    finish_coat(coat)
    return coat


def two_tone(pixel, low, high):
    luminance = 0.2126 * pixel[0] + 0.7152 * pixel[1] + 0.0722 * pixel[2]
    t = max(0.0, min(1.0, (luminance - low) / (high - low)))
    t = t * t * (3 - 2 * t)
    return tuple(dark + (light - dark) * t for dark, light in zip(DARK, CREAM)) + (1.0,)


DARK = (0.1, 0.095, 0.09)
CREAM = (0.88, 0.85, 0.79)


def finish_coat(image, start=0.965):
    levels = os.environ.get("ZOO_COAT_LEVELS")
    low, high = (float(v) for v in levels.split(",")) if levels else (None, None)
    median = int(os.environ.get("ZOO_COAT_MEDIAN", "0"))
    if median:
        median_filter(image, median)
    pixels = list(image.pixels[:])
    edge = int(SIZE * start)
    for y in range(SIZE):
        for x in range(SIZE):
            index = (y * SIZE + x) * 4
            if x >= edge or y >= edge:
                pixels[index : index + 4] = (1.0, 1.0, 1.0, 1.0)
            elif levels:
                pixels[index : index + 4] = two_tone(pixels[index : index + 3], low, high)
    image.pixels[:] = pixels
    image.update()


def median_filter(image, size):
    import numpy

    grid = numpy.array(image.pixels[:], dtype=numpy.float32).reshape(SIZE, SIZE, 4)
    half = size // 2
    padded = numpy.pad(grid, ((half, half), (half, half), (0, 0)), mode="edge")
    windows = [padded[dy : dy + SIZE, dx : dx + SIZE] for dy in range(size) for dx in range(size)]
    image.pixels[:] = numpy.median(numpy.stack(windows), axis=0).ravel()


def shrink_uvs(obj, factor=0.96):
    layer = obj.data.uv_layers.active.data
    for loop in layer:
        loop.uv = loop.uv * factor


def park_uvs(obj, spot=(0.99, 0.99)):
    for layer in obj.data.uv_layers:
        for loop in layer.data:
            loop.uv = spot


def whiten(obj):
    attribute = obj.data.color_attributes["Col"]
    for item in attribute.data:
        item.color = (1.0, 1.0, 1.0, 1.0)
