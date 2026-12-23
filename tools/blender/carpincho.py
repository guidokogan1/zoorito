import bpy, sys, math
from mathutils import Vector
out=sys.argv[sys.argv.index('--')+1]
bpy.ops.wm.read_factory_settings(use_empty=True)
def mat(n,h,r=.9):
    m=bpy.data.materials.new(n); m.use_nodes=True
    b=next(x for x in m.node_tree.nodes if x.type=='BSDF_PRINCIPLED')
    c=[(int(h[i:i+2],16)/255)**2.2 for i in (0,2,4)]
    b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=r
    return m
FUR=mat('Pelaje','B5763F'); BELLY=mat('Panza','CE9A60'); DARK=mat('Hocico','7A4A2B'); FOOT=mat('Patas','5E3A25')
EYE=mat('Ojo','1E1512',.25); NOSE=mat('Nariz','3B251C',.6); GLINT=mat('Brillo','FFFFFF',.3)
def ball(c,r,seg=24,ring=16,rot=(0,0,0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=ring,location=c,rotation=rot)
    o=bpy.context.object; o.scale=r; bpy.ops.object.transform_apply(location=False,rotation=True,scale=True); return o
def cyl(c,r1,r2,d):
    bpy.ops.mesh.primitive_cone_add(vertices=20,radius1=r1,radius2=r2,depth=d,location=c); return bpy.context.object
p=[ball((-.03,0,.51),(.52,.275,.275)),ball((-.03,0,.54),(.36,.262,.262)),ball((-.29,0,.51),(.27,.28,.285)),ball((.24,0,.54),(.27,.25,.26)),
   ball((.43,0,.67),(.20,.175,.20)),ball((.56,0,.80),(.20,.155,.155)),ball((.70,0,.775),(.17,.135,.135)),
   ball((.77,0,.765),(.12,.125,.125)),ball((.77,0,.725),(.115,.12,.10))]
for x in (.27,-.33):
    for y in (.145,-.145):
        p+=[cyl((x,y,.2),.068,.105,.4),ball((x+.035,y,.045),(.095,.075,.05))]
bpy.ops.object.select_all(action='DESELECT')
for o in p:o.select_set(True)
bpy.context.view_layer.objects.active=p[0]; bpy.ops.object.join()
b=bpy.context.object; b.name='Carpincho'; bpy.ops.object.transform_apply(location=True,rotation=True,scale=True)
def mod(t,**k):
    m=b.modifiers.new(t,t)
    for a,v in k.items(): setattr(m,a,v)
    bpy.ops.object.modifier_apply(modifier=m.name)
mod('REMESH',mode='VOXEL',voxel_size=.022)
mod('SMOOTH',factor=.5,iterations=9)
n=sum(len(f.vertices)-2 for f in b.data.polygons)
mod('DECIMATE',ratio=1680/n)
import bmesh
bm=bmesh.new(); bm.from_mesh(b.data)
for co,no in (((.765,0,.76),(1,0,.12)),((0,0,.10),(0,0,1))):
    bmesh.ops.bisect_plane(bm,geom=bm.verts[:]+bm.edges[:]+bm.faces[:],plane_co=co,plane_no=no,dist=.004)
bmesh.ops.triangulate(bm,faces=bm.faces[:]); bm.to_mesh(b.data); bm.free()
for m in (FUR,FUR,DARK,FOOT): b.data.materials.append(m)
for f in b.data.polygons:
    c=f.center; f.use_smooth=True
    f.material_index=2 if (c.x-.765)+.12*(c.z-.76)>0 else 3 if c.z<.10 else 0
parts=[b]
def add(o,m):
    o.data.materials.append(m)
    for f in o.data.polygons:f.use_smooth=True
    parts.append(o)
for s in (1,-1):
    add(ball((.625,s*.137,.855),(.026,.017,.028),10,8),EYE)
    add(ball((.638,s*.152,.866),(.007,.005,.007),6,4),GLINT)
    add(ball((.465,s*.095,.93),(.03,.042,.055),10,8,(s*-.35,-.25,0)),FUR)
    add(ball((.484,s*.102,.932),(.02,.028,.036),8,6,(s*-.35,-.25,0)),DARK)
    add(ball((.874,s*.045,.80),(.014,.02,.014),8,6),NOSE)
bpy.ops.object.select_all(action='DESELECT')
for o in parts:o.select_set(True)
bpy.context.view_layer.objects.active=b; bpy.ops.object.join()
vs=b.data.vertices
mn=[min(v.co[i]+b.location[i] for v in vs) for i in range(3)]; mx=[max(v.co[i]+b.location[i] for v in vs) for i in range(3)]
k=1/(mx[2]-mn[2]); L=b.location.copy(); cx=(mn[0]+mx[0])/2
for v in vs: v.co=(v.co+L-Vector((cx,0,mn[2])))*k
b.location=(0,0,0)
print('TRIS',sum(len(f.vertices)-2 for f in b.data.polygons),'DIM',[round((mx[i]-mn[i])*k,3) for i in range(3)])
bpy.ops.export_scene.gltf(filepath=out+'/carpincho.glb',export_format='GLB',use_selection=True,export_animations=False)
sc=bpy.context.scene
sc.render.engine='CYCLES'; sc.cycles.samples=12; sc.cycles.use_denoising=True
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True
bg=next(x for x in w.node_tree.nodes if x.type=='BACKGROUND'); bg.inputs[0].default_value=(.75,.85,.8,1); bg.inputs[1].default_value=.7
l=bpy.data.lights.new('s','SUN'); l.energy=3; l.angle=.2; lo=bpy.data.objects.new('s',l); lo.rotation_euler=(.8,.3,.6); sc.collection.objects.link(lo)
bpy.ops.mesh.primitive_plane_add(size=20); bpy.context.object.data.materials.append(mat('piso','9FCDB5'))
cam=bpy.data.cameras.new('c'); cam.lens=60; co=bpy.data.objects.new('c',cam); sc.collection.objects.link(co); sc.camera=co
sc.render.resolution_x=560; sc.render.resolution_y=480
sc.view_settings.view_transform='Standard'
for i,e in enumerate([(2.2,-2.2,1.5),(0,-3.1,.7),(3.1,0,.8),(-2.2,-2.2,1.4)]):
    co.location=e; co.rotation_euler=(Vector((0,0,.5))-Vector(e)).to_track_quat('-Z','Y').to_euler()
    sc.render.filepath=f'{out}/r{i}.png'; bpy.ops.render.render(write_still=True)
