import math
import os
import sys

import bpy
from mathutils import Vector

args = sys.argv[sys.argv.index("--") + 1 :]
source, prefix = args[0], args[1]
action = args[2] if len(args) > 2 else ""
frame = float(args[3]) if len(args) > 3 else 0.0

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=source)
scene = bpy.context.scene
arm = next((o for o in scene.objects if o.type == "ARMATURE"), None)
if arm and arm.animation_data:
    for track in arm.animation_data.nla_tracks:
        track.mute = True
    arm.animation_data.action = bpy.data.actions.get(action) if action else None
    if arm.animation_data.action and arm.animation_data.action.slots:
        arm.animation_data.action_slot = arm.animation_data.action.slots[0]
scene.frame_set(int(frame))
for o in scene.objects:
    if o.type == "MESH" and o.name.startswith("Icosphere"):
        o.hide_render = True

scene.render.engine = "BLENDER_WORKBENCH"
shading = scene.display.shading
shading.light = "STUDIO"
shading.color_type = "TEXTURE" if os.environ.get("ZOO_TEXTURED") else "VERTEX" if any(o.type == "MESH" and o.data.color_attributes for o in scene.objects) else "MATERIAL"
shading.show_shadows = True
shading.show_cavity = True
shading.cavity_type = "WORLD"
scene.render.film_transparent = False
scene.world = bpy.data.worlds.new("w")
scene.world.color = (0.82, 0.86, 0.8)
scene.render.resolution_x = 900
scene.render.resolution_y = 700

camera_data = bpy.data.cameras.new("cam")
camera_data.type = "ORTHO"
camera_data.ortho_scale = float(os.environ.get("ZOO_SCALE", "7.2"))
camera = bpy.data.objects.new("cam", camera_data)
scene.collection.objects.link(camera)
scene.camera = camera
target = Vector([float(v) for v in os.environ.get("ZOO_TARGET", "0,-0.4,2.3").split(",")])
views = {"side": (90, 0), "three": (55, 18), "front": (0, 8), "top": (90, 70)}
if os.environ.get("ZOO_FLAT"):
    views = {"side": (90, 0), "frontflat": (0, 0), "topflat": (90, 89.9)}
for name, (yaw, pitch) in views.items():
    yaw_r, pitch_r = math.radians(yaw), math.radians(pitch)
    offset = Vector((math.sin(yaw_r) * math.cos(pitch_r), -math.cos(yaw_r) * math.cos(pitch_r), math.sin(pitch_r))) * 20
    camera.location = target + offset
    camera.rotation_euler = (target - camera.location).to_track_quat("-Z", "Y").to_euler()
    scene.render.filepath = f"{prefix}-{name}.png"
    bpy.ops.render.render(write_still=True)
