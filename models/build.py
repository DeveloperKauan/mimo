# blender -b -t 8 -P models/build.py
import bpy as b, math as m, os
from mathutils import Vector
s=b.context.scene
s.render.engine='CYCLES'
s.cycles.samples=22
s.cycles.use_denoising=False
s.render.film_transparent=True
s.render.image_settings.file_format='WEBP'
s.render.image_settings.color_mode='RGBA'
s.render.image_settings.quality=93
s.view_settings.view_transform='AgX'
s.view_settings.look='AgX - Medium High Contrast'
s.world.use_nodes=True
s.world.node_tree.nodes['Background'].inputs[0].default_value=(.76,.85,1,1)
s.world.node_tree.nodes['Background'].inputs[1].default_value=.83
ink='102440';mint='18BDA3';cream='FFF6DC';coral='FF6842';sun='FFA328';white='FFFFFF'
def mat(c):
 if c in b.data.materials:return b.data.materials[c]
 a=b.data.materials.new(c);a.use_nodes=True
 p=a.node_tree.nodes['Principled BSDF']
 p.inputs['Base Color'].default_value=tuple((v/255)**2.2 for v in bytes.fromhex(c))+(1,)
 p.inputs['Roughness'].default_value=.27 if c in [ink,'9BEBFF'] else .42
 return a
def shape(c,pos,scale,rot=(0,0,0),bev=0):
 if bev:b.ops.mesh.primitive_cube_add()
 else:b.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=32)
 a=b.context.object;a.location=pos;a.scale=scale;a.rotation_euler=rot
 if bev:
  b.ops.object.transform_apply(location=False,rotation=False,scale=True)
  q=a.modifiers.new('rounded','BEVEL');q.width=bev;q.segments=8;q.harden_normals=True
  a.modifiers.new('normals','WEIGHTED_NORMAL')
 else:b.ops.object.shade_smooth()
 a.data.materials.append(mat(c))
 return a
def tube(c,pts,r):
 a=b.data.curves.new('arc','CURVE');a.dimensions='3D';a.bevel_depth=r;a.bevel_resolution=5
 sp=a.splines.new('POLY');sp.points.add(len(pts)-1)
 for p,v in zip(sp.points,pts):p.co=(*v,1)
 a.materials.append(mat(c));b.context.collection.objects.link(b.data.objects.new('detail',a))
 for v in [pts[0],pts[-1]]:shape(c,v,(r,r,r))
def pet(i):
 c=[sun,'98C2FF','FF9590','A099E9','60DCAC','FFF4D0'][i]
 if i==0:
  for k in [-1,1]:shape(coral,(1.37,.35,k*.27),(.28,.18,.56),(0,k*.58,0))
  shape(coral,(.16,.12,.93),(.47,.23,.34))
 if i in [1,2,5]:
  for k in [-1,1]:
   h={1:.46,2:.76,5:.31}[i]
   shape(c,(k*.59,.03,.89),(.31,.32,h),(0,k*.31,0))
   shape('FFB59F',(k*.59,-.18,.94),(.18,.14,h*.77),(0,k*.31,0))
 if i==3:
  for k in range(6):
   t=k*m.pi/3;shape(c,(.83*m.cos(t),.62*m.sin(t),-.67),(.32,.37,.34))
 if i==4:
  for k in [-1,1]:shape(c,(k*.58,-.12,.8),(.43,.43,.43))
 shape(c,(0,0,0),(1.18,.95,1.04))
 for k in [-1,1]:
  x=k*.42
  shape(ink,(x,-.893,.16),(.105,.084,.156))
  shape(white,(x-.028,-.967,.225),(.032,.026,.034))
  shape('FF805E',(k*.64,-.782,-.057),(.14,.043,.075),(0,0,k*.55))
  shape(c if i else coral,(k*.866,-.55,-.49),(.23,.24,.4),(0,k*.86,0))
 if i==0:
  for j in [0,1]:shape(coral,(0,-.97,-.033-j*.105),(.178-j*.03,.12,.082))
 else:tube(ink,[(x,-.956,-.075+3*x*x) for x in [i/100 for i in range(-14,15)]],.026)
 if i in [0,3,5]:
  tube(ink,[(1.22*m.cos(t),.04,1.26*m.sin(t)) for t in [j*m.pi/64 for j in range(65)]],.10)
  for k in [-1,1]:
   shape(ink,(k*1.15,0,.08),(.24,.49,.51))
   shape(mint,(k*1.33,0,.08),(.175,.414,.44))
   shape(cream,(k*1.49,0,.08),(.032,.2,.2))
 if i in [1,4]:
  for x in [-.42,.42]:
   tube(ink,[(x+.337*m.cos(j*.098175),-.99,.145+.327*m.sin(j*.098175)) for j in range(65)],.034)
  tube(ink,[(-.08,-1,.16),(.08,-1,.16)],.035)
def scene():
 for j,(x,r,c) in enumerate([(-.1,.12,mint),(-.27,-.12,coral),(-.13,.05,'FFCC55')]):
  z=-1.98+.34*j
  for dz in [-.135,.135]:shape(c,(x,0,z+dz),(1.54,.93,.049),(0,0,r),.045)
  shape(cream,(x,0,z),(1.47,.896,.108),(0,0,r),.066)
  shape(c,(x+1.45*m.cos(r),1.45*m.sin(r),z),(.115,.925,.177),(0,0,r),.085)
 for k in [-1,1]:
  for j in range(3):
   shape(['098678','24B997','6BDEAB'][j],(k*(1.52+j*.255),.34,-1.32-j*.085),(.21,.13,.91-j*.11),(0,k*(.18+j*.32),0))
 for x,y,z,r in [(-1.98,.44,.62,.22),(-1.72,.46,1.11,.095),(1.98,.56,.82,.31),(2.32,.38,.38,.10),(-2,-.24,-.45,.11)]:
  shape('9BEBFF',(x,y,z),(r,)*3);shape(white,(x-r*.32,y-r*.81,z+r*.48),(r*.17,)*3)
 x,y,z=1.22,-1,-1.39
 shape(ink,(x,y,z),(.69,.33,.69));shape(cream,(x,y-.21,z),(.602,.18,.602))
 for i in range(12):
  t=i*m.pi/6;shape(ink,(x+.48*m.cos(t),y-.326,z+.48*m.sin(t)),(.034,.035,.034))
 tube(ink,[(x-.22,y-.393,z+.18),(x,y-.405,z),(x+.24,y-.392,z+.285)],.04)
 shape(coral,(x,y-.44,z),(.078,)*3)
 for k in [-1,1]:shape(coral,(x+k*.43,y,z+.534),(.267,.22,.16),(0,k*.65,0))
def render(name,n,target,zoom):
 for pos,power,size in [((-4,-5,6),780,5),((4,3,4),1050,4),((2,-4,2),160,4)]:
  b.ops.object.light_add(type='AREA',location=pos);a=b.context.object;a.data.energy=power;a.data.shape='DISK';a.data.size=size;a.rotation_euler=(-Vector(pos)).to_track_quat('-Z','Y').to_euler()
 b.ops.object.camera_add(location=(4,-12,3.4));a=b.context.object;s.camera=a;a.data.type='ORTHO';a.data.ortho_scale=zoom;a.rotation_euler=(Vector(target)-a.location).to_track_quat('-Z','Y').to_euler()
 s.render.resolution_x=s.render.resolution_y=n;s.render.filepath=os.path.abspath('models/'+name+'.webp');b.ops.render.render(write_still=True)
for i in range(-1,6):
 b.ops.object.select_all(action='SELECT');b.ops.object.delete()
 pet(max(0,i))
 if i<0:scene();render('reef',1080,(0,0,-.43),5.35)
 else:render(str(i),320,(0,0,.18),3.45)
def clear():
 b.ops.object.select_all(action='SELECT');b.ops.object.delete()
clear()
for x,z,c in [(0,0,sun),(-.84,-.33,mint),(.84,-.53,coral)]:
 shape(c,(x,0,z/2-.4),(.415,.49,.68+z/2),bev=.125)
 shape(cream,(x,-.48,z-.02),(.136,.053,.136))
shape('FFC129',(0,0,.84),(.5,.4,.46))
shape('FFBF2F',(0,0,1.1),(.55,.44,.145))
for k in [-1,1]:
 tube(sun,[(k*(.45+.26*m.sin(j*.10472)),0,.84+.22*m.cos(j*.10472)) for j in range(31)],.072)
shape(ink,(0,0,.36),(.29,.24,.115))
render('podium',300,(0,0,.03),3.3)
clear()
for j in range(4):
 shape(sun,(0,0,-.76+j*.25),(.87,.87,.275))
shape('FFCD57',(0,-.43,.62),(.81,.237,.81),(-.34,0,0))
tube(coral,[(.63*m.sin(i*.098175),-.63+.2*m.cos(i*.098175),.56+.59*m.cos(i*.098175)) for i in range(65)],.05)
shape(cream,(0,-.69,.54),(.227,.065,.37),(-.34,.2,.1))
render('coins',300,(0,0,.14),3)
clear()
shape(mint,(0,0,0),(.89,.68,.71),bev=.18)
shape('65D7C0',(0,0,.52),(.96,.75,.25),bev=.13)
shape(cream,(0,0,0),(.166,.76,.78),bev=.05)
for k in [-1,1]:
 tube(coral,[(k*(.35+.35*m.cos(i*.098175)),0,1.03+.20*m.sin(i*.098175)+.135*m.cos(i*.098175)) for i in range(65)],.115)
shape(coral,(0,0,.89),(.226,.23,.19))
render('gift',300,(0,0,.19),2.95)
