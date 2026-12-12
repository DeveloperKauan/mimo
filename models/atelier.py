"""Run blender -b -t 8 -P models/atelier.py from repo root."""
import tempfile,base64,json
from pathlib import Path
exec(Path('models/build.py').read_text().split('def pet(i):')[0])
s.cycles.samples=12
s.render.image_settings.quality=89
s.render.resolution_x=s.render.resolution_y=352
temp=tempfile.TemporaryDirectory()
def clear():
 b.ops.object.select_all(action='SELECT');b.ops.object.delete()
def render(name):
 for pos,power,size in [((-4,-5,6),650,5),((4,3,4),990,4),((2,-4,2),155,4)]:
  b.ops.object.light_add(type='AREA',location=pos);a=b.context.object;a.data.energy=power;a.data.shape='DISK';a.data.size=size;a.rotation_euler=(-Vector(pos)).to_track_quat('-Z','Y').to_euler()
 b.ops.object.camera_add(location=(1.55,-14,1.9));a=b.context.object;s.camera=a;a.data.type='ORTHO';a.data.ortho_scale=4.55;a.rotation_euler=(Vector((0,0,.16))-a.location).to_track_quat('-Z','Y').to_euler()
 f=Path(os.environ.get('ATELIER_DIR',temp.name))/(name+'.webp');s.render.filepath=str(f);b.ops.render.render(write_still=True)
 clear()
def blob(c,x,y,z,w,d,h,t=0):
 return shape(c,(x,y,z),(w,d,h),(0,t,0))
def dot(c,x,y,z,r):blob(c,x,y,z,r,r,r)
def arc(c,x,y,z,w,h,r,lo=0,hi=2*m.pi):
 tube(c,[(x+w*m.cos(t),y,z+h*m.sin(t)) for t in [lo+(hi-lo)*j/48 for j in range(49)]],r)
def stripe(c,pts,r):tube(c,[(x,y,z) for x,y,z in pts],r)
def cross(x,y,z,r):
 for k in [-1,1]:blob('DE2632',x,y,z,r*.32,r*.22,r,k*m.pi/4)
pets=dict(fish=sun,capy='BD7748',cat='FFAD54',dog='FAD897',penguin=ink,axolotl='FF9EBC',frog='5EDA8D',fox='EC6325',turtle='97DB77',owl='B6856D',dragon='9C87EF',panda=cream,bunny='F7E5DD',koala='91B7D7',tiger='FF9C25',seal='CEEAFF',bee='FFD143',shark='5C92C2',cow=cream,otter='B87552',duck='FFE056',bat='695899',redpanda='C04D2D',lion='F8AE50',hamster='EAB887',sheep='F9D7B4')
def animal(a,c):
 dark='73402E';pink='FF7890';blush='FA9178';pair=(-1,1)
 blob(c,0,0,-.91,.694,.56,.835)
 blob(cream,0,-.31,-1.05,.52,.32,.55)
 for k in pair:
  blob(c,k*.64,-.085,-.93,.223,.266,.44,-k*.35)
  blob(sun if a in ['penguin','duck','owl'] else c,k*.37,-.16,-1.64,.324,.4,.216)
 render(a+'-body')
 if a in ['lion','sheep']:
  for i in range(15):
   t=i*m.pi/7.5;dot(cream if a=='sheep' else 'C35426',1.055*m.cos(t),.17,.52+.79*m.sin(t),.343)
 if a=='fish':
  for k in pair:blob(coral,1.29,.24,.5+k*.205,.246,.16,.445,k*.59)
  blob(coral,.17,.14,1.32,.4,.19,.26)
 if a=='shark':
  blob(c,0,.18,1.32,.24,.2,.52,.38)
  for k in pair:blob(c,k*1.12,.08,.33,.43,.19,.17,k*.32)
 if a=='turtle':
  blob('237E59',0,.44,.59,1.32,.54,1.042)
  for k in pair:dot('5AA957',k*.91,.015,1,.214)
 if a=='bat':
  for k in pair:
   for j in range(3):blob('473D6F',k*(1.06+.19*j),.08,.43+j*.119,.22,.12,.47-.064*j,.46*k)
 if a=='dragon':
  for k in pair:
   blob(cream,k*.59,0,1.42,.154,.203,.451,k*.39)
   for i in range(3):blob('7862DB',k*1.1,0,.87-i*.26,.345,.16,.126,-k*.48)
 if a=='bee':
  for k in pair:
   tube(ink,[(k*.36,0,1.19),(k*.67,0,1.69)],.038);dot(ink,k*.67,0,1.69,.126)
   blob('B5F8FE',k*1.11,.1,.5,.317,.19,.55,k*.53)
 if a=='axolotl':
  for k in pair:
   for j in [-1,0,1]:blob('F14779',k*1.18,0,.5+j*.39,.459,.14,.144,-k*j*.69)
 if a in ['bunny','capy','panda','koala','otter','tiger','hamster','frog','sheep']:
  size={'bunny':.75,'capy':.21,'koala':.49,'otter':.245,'frog':.399}.get(a,.33)
  for k in pair:
   x=k*(.625 if a in ['bunny','frog'] else .883)
   z=1.41 if a=='bunny' else 1.12
   blob(ink if a=='panda' else c,x,0,z,min(.42,size),.27,size,k*.27)
   if a!='frog':blob(cream if a=='koala' else 'FDA899',x,-.163,z,min(.26,size*.65),.137,size*.77,k*.27)
 if a in ['cat','fox','bat','redpanda','cow']:
  for k in pair:
   if a=='cow':
    blob('E3A444',k*.612,.02,1.36,.14,.13,.26,k*.46)
    blob(ink,k*1.09,0,.94,.236,.185,.4,k*1.15)
   else:
    for j in range(7):
     blob(c if a!='redpanda' else dark,k*(.76+j*.044),0,1+j*.088,.41-j*.052,.26-j*.029,.27-j*.029)
    blob('FF9991' if a!='redpanda' else cream,k*.92,-.162,1.29,.116,.084,.236,.31*k)
 blob(c,0,0,.525,1.165,.82,.91)
 if a in ['duck','penguin','owl']:
  for k in pair:blob(cream,k*.366,-.552,.466,.522,.287,.655)
 if a in ['cat','tiger','bee','shark']:
  for k in [-1,0,1]:blob(ink if a=='bee' else dark if a!='shark' else '305D84',k*.285,-.523,1.094,.082,.095,.246 if not k else .189,k*.24)
 if a in ['fox','redpanda','shark','seal']:blob(cream,0,-.425,.202,1.012,.411,.517)
 if a=='frog':
  for k in pair:blob(c,k*.574,-.45,.98,.386,.316,.417)
 for k in pair:
  if a=='panda' or (k==1 and a in ['dog','cow']):blob(ink if a!='dog' else dark,k*.47,-.703,.619,.308,.165,.38,-k*.52)
  if a=='dog':blob('AC613D',k*1.068,-.16,.60,.30,.244,.653,k*.137)
  if a=='redpanda':blob(cream,k*.502,-.637,.932,.238,.091,.104,k*.19)
  x=k*(.542 if a=='frog' else .452);z=.97 if a=='frog' else .61
  y=-.866 if a=='panda' or (k==1 and a in ['dog','cow']) else -.797
  if a in ['owl','frog']:dot(cream,x,y+.067,z,.217)
  if a in ['owl','frog']:y-=.114
  blob('10152B',x,y,z,.11,.083,.146)
  dot(white,x-.033,y-.066,z+.053,.037)
  blob(blush,.711*k,-.666,.353,.148,.041,.079)
 if a in ['capy','koala','fox','redpanda','otter','dog','seal','lion','hamster','tiger','cow','dragon','sheep']:
  blob('F28D8D' if a=='cow' else cream if a!='capy' else '804737',0,-.742,.305,.421,.209,.25)
  if a in ['dragon','cow']:
   for k in pair:dot(dark,k*.134,-.944,.318,.045)
  else:
   blob(ink,0,-.941,.425,.141,.074,.223 if a=='koala' else .092)
   arc(ink,0,-.957,.315,.119,.084,.018,m.pi,2*m.pi)
 elif a in ['fish','penguin','owl','duck']:
  blob(coral if a=='fish' else sun,0,-.873,.398,.289 if a=='duck' else .165,.173,.103)
  blob('F37633',0,-.87,.312,.132,.124,.063)
 else:
  arc(ink,0,-.835,.439,.124,.083,.024,m.pi,2*m.pi)
  if a in ['bunny','cat']:dot(pink,0,-.831,.501,.055)
 render(a)
clear()
for a,c in pets.items():animal(a,c)
navy='24315C';red='D8253E';gold='FFBD3C';pink='F779A1';teal='077C7F'
def line(c,x1,z1,x2,z2,w=.028,y=-.71):tube(c,[(x1,y,z1),(x2,y,z2)],w)
def patch(c,x,z,w,h,t=0,y=-.694):shape(c,(x,y,z),(w,.05,h),(0,t,0),min(w,h,.05)*.88)
def bow(c,x,z):
 for k in [-1,1]:blob(c,x+k*.158,-.855,z,.161,.092,.119,k*.23)
 dot(cream,x,-.967,z,.086)
def bloom(x,y,z):
 for j in range(6):
  t=j*m.pi/3;blob(cream,x+.147*m.sin(t),y,z+.147*m.cos(t),.09,.09,.14,t)
 dot(sun,x,y-.08,z,.119)
def coat(a,c):
 pair=[-1,1]
 if a=='vasco-captain':
  blob(ink,.624,-.322,-.899,.292,.32,.175,-.35);cross(.644,-.658,-.929,.108)
 elif a in ['pet-bandana','pet-vasco-bandana','vasco-scarf']:
  blob(c,0,-.25,-.487,.803,.51,.247)
  if a=='vasco-scarf':
   for k in [0,1]:
    x=.23+k*.31
    patch(c,x,-.953+k*.14,.157,.441,.127)
    for z in [-1.28,-1.126]:patch(cream,x-.049,z+k*.14,.159,.037,.127,-.761)
   cross(.251,-.793,-.874,.12)
  else:
   for j in range(11):blob(c,0,-.637,-.552-j*.054,.66-j*.059,.107,.121)
   if a=='pet-bandana':bloom(0,-.765,-.737)
   else:cross(0,-.765,-.749,.196)
 else:
  varsity=a=='varsity'
  blob(c,0,-.03,-.81,.764,.61,.875)
  blob(c,0,-.06,-1.345,.686,.505,.215)
  for k in pair:
   sleeve=cream if varsity else c
   blob(sleeve,k*.71,-.14,-.885,.263,.342,.435,-k*.40)
   blob(c if varsity else cream,k*.819,-.215,-1.126,.227,.31,.102,-k*.40)
  if a in ['hoodie','raincoat','cape','frogcoat','sailor','cloud']:
   accent={'sailor':navy,'hoodie':'8366CF','raincoat':'F48016','cape':'AC192C','frogcoat':'089981','cloud':'699AB9'}[a]
   blob(accent,0,-.26,-.469,.934,.506,.256)
   if a in ['sailor','cape']:bow(red if a=='sailor' else gold,0,-.596)
   elif a in ['hoodie','frogcoat','cloud']:
    for k in pair:
     line(cream,k*.13,-.59,k*.183,-.97,.023,-.809);dot(gold,k*.183,-.809,-.968,.054)
    patch(accent,0,-1.234,.366,.147)
    if a=='cloud':bloom(.388,-.702,-.843)
   else:
    line(coral,0,-.52,0,-1.445,.024)
    for z in [-.68,-.963,-1.25]:dot(cream,0,-.776,z,.06)
   if a=='cape':patch(gold,0,-1.044,.198,.198,.785)
   if a=='sailor':
    for z in [-1.13,-1.27]:patch(navy,0,z,.485,.037)
  elif a in ['vasco-home','vasco-away','vasco-retro','jersey']:
   accent=ink if a in ['vasco-away','vasco-retro'] else cream
   for k in pair:
    line(accent,k*.4,-.37,0,-.676,.058)
    blob(accent,k*.754,-.266,-.988,.245,.276,.056,-k*.4)
   if a!='jersey':
    line(accent,-.48,-.423,.50,-1.333,.116)
    cross(.299,-.795,-.769,.167)
    if a=='vasco-retro':line(gold,-.56,-.54,.408,-1.43,.027)
   else:
    line(cream,-.144,-.817,-.144,-1.231,.055)
    arc(cream,.132,-.721,-1.022,.13,.205,.05)
  elif a in ['denim','orchard','barista']:
   fabric={'denim':'3B73BD','orchard':'C54D33','barista':'8F4A31'}[a]
   blob(fabric,0,-.297,-1.214,.667,.386,.353)
   patch(fabric,0,-.949,.465,.361)
   for k in pair:
    patch(fabric,k*.336,-.603,.105,.303,k*.186);dot(gold,k*.32,-.789,-.745,.066)
   if a=='orchard':bloom(0,-.81,-1.022)
   else:
    patch('254D83' if a=='denim' else '663122',0,-1.089,.269,.189,0,-.776)
    line(cream,-.236,-.976,.236,-.976,.016,-.846)
    if a=='barista':blob(cream,0,-.85,-1.135,.069,.039,.112,.5)
  elif a=='astronaut':
   blob(navy,0,-.22,-.469,.796,.572,.179)
   patch(navy,0,-.906,.31,.23)
   patch('7EE5FF',0,-.833,.25,.078,0,-.766)
   for j,v in enumerate([red,gold,mint]):dot(v,(j-1)*.151,-.775,-1.037,.052)
   patch(coral,0,-1.304,.461,.043)
  elif a=='kimono':
   line(cream,-.52,-.365,.214,-1.19,.082)
   line(cream,.52,-.365,-.214,-1.19,.082,-.786)
   patch('CF3065',0,-1.192,.613,.155,0,-.841);bow(gold,0,-1.16)
  elif a in ['tux','varsity','detective','academia']:
   accent=cream if a!='tux' else '425073'
   for k in pair:
    patch(accent,k*.213,-.692,.104,.4,-k*.58)
   line(ink,0,-.981,0,-1.416)
   for z in [-1.048,-1.301]:dot(gold,0,-.773,z,.061)
   if varsity:patch(red,.395,-.838,.13,.152,0,-.811);line(white,.395,-.916,.395,-.756,.039,-.88)
   elif a=='detective':patch('A6723C',0,-1.216,.627,.076);patch(gold,0,-1.22,.133,.127,0,-.781)
   else:bow(red if a=='tux' else gold,0,-.562)
  else:
   for i,v in enumerate(['FDEEB2',pink,'75E4CC',cream]):patch(v,0,-.575-i*.21,.571,.082)
 render(a)
clothes={'hoodie':'B399FF','denim':cream,'varsity':'143F66','orchard':'FFD574','barista':'E3F4ED','sailor':cream,'frogcoat':'75D89A','kimono':'FC81AB','detective':'E9A85D','academia':'6C213D','cloud':'9BD9FF','sweet':'B6A1E7','tux':ink,'raincoat':'FFBD24','cape':'EF334F','jersey':teal,'astronaut':cream,'pet-bandana':teal,'pet-vasco-bandana':ink,'vasco-home':ink,'vasco-away':cream,'vasco-retro':'FFF1BE','vasco-scarf':ink,'vasco-captain':ink}
for a,c in clothes.items():coat(a,c)
def hat(a):
 if a=='headphones':
  arc(navy,0,-.23,.63,1.197,.97,.083,0,m.pi)
  for k in [-1,1]:
   blob(ink,k*1.163,-.288,.56,.221,.37,.439)
   blob(mint,k*1.292,-.39,.56,.146,.308,.374)
   dot(cream,k*1.336,-.643,.562,.087)
 elif a=='halo':arc(gold,0,-.38,1.854,.83,.123,.072)
 elif a=='flower':bloom(.794,-.653,1.147)
 elif a=='antenna':
  for k in [-1,1]:
   line(teal,k*.29,1.306,k*.547,1.854,.054)
   dot(mint,k*.547,-.71,1.854,.181)
 elif a=='helmet':
  arc('7BD8FF',0,-.621,.611,1.295,1.176,.065)
  arc(white,0,-.688,.614,1.197,1.077,.029,.768,1.58)
  for k in [-1,1]:blob(cream,k*1.241,-.482,.59,.181,.26,.326)
 elif a=='wizard':
  for j in range(16):blob('5445AE',j*.02,-.278,1.39+j*.052,.635-j*.037,.565-j*.031,.155)
  blob('392870',0,-.44,1.296,1.135,.843,.123);patch(gold,.18,1.639,.136,.135,.785,-.846)
 elif a=='pirate':
  blob(ink,0,-.401,1.572,.708,.449,.473)
  for k in [-1,1]:blob(ink,k*.513,-.614,1.381,.614,.321,.217,-k*.166)
  dot(cream,0,-.946,1.566,.202)
  for k in [-1,1]:dot(ink,k*.075,-1.126,1.566,.042)
 elif a=='beanie':
  blob('BE7EDB',0,-.194,1.34,.937,.752,.651)
  blob('9255B7',0,-.432,1.285,1.041,.805,.182)
  dot(cream,0,-.21,2,.205)
  for k in range(-3,4):blob('D1A3F6',k*.186,-.832+.018*k*k,1.649,.026,.03,.21)
 else:
  c={'cap':teal,'vasco-cap':ink,'bucket':gold}[a]
  blob(c,0,-.286,1.344,.938,.667,.52)
  blob(c,-.119,-.796,1.308,1.11 if a=='bucket' else .896,.723,.114)
  if a=='vasco-cap':cross(0,-.94,1.62,.164)
  elif a=='bucket':bloom(.498,-.813,1.571)
  else:dot(cream,0,-.934,1.61,.126)
 render(a)
hats='headphones halo flower antenna helmet wizard pirate beanie cap vasco-cap bucket'.split()
for a in hats:hat(a)
for key,keys in [('pets',list(pets)+[a+'-body' for a in pets]),('looks',list(clothes)+hats)]:
 data={k:'data:image/webp;base64,'+base64.b64encode((Path(os.environ.get('ATELIER_DIR',temp.name))/(k+'.webp')).read_bytes()).decode() for k in keys}
 Path('models/'+key+'.js').write_text('Object.assign(window.mimoLayers??={},'+json.dumps(data,separators=(',',':'))+');\n')
