import * as T from 'three'

export const sources=[
  {title:'FN Herstal · Standard variant with integrated optic',url:'https://fnherstal.com/en/defence/portable-weapons/fn-p90/'},
  {title:'FN Herstal · Illustrated catalogue 381 0084020, figures 2.a to 2.f',url:'https://pdfcoffee.com/133052693-fn-p90-armorers-manualpdf-pdf-free.html'},
  {title:'Wróblewski · PDW comparative study, figure 3',url:'https://yadda.icm.edu.pl/baztech/element/bwmeta1.element.baztech-article-PWAA-0023-0006/c/httpwww_witu_mil_plwwwbiuletynzeszyty20060097p53.pdf#page=3'},
  {title:'Stéphane Moureaux · P90 left side photograph',url:'https://commons.wikimedia.org/wiki/File:FN_P90_Submachine_Gun_Left_Side.jpg'},
]
export const info={
  variant:'FN P90 · Standard',
  description:'A sculpted polymer shell surrounds two sweeping grip openings. A long amber magazine rests above it, behind the integrated optical sight.',
  coverage:'The Standard silhouette follows FN’s studio profile. The illustrated groups use a joined frame, symbolic moving and hammer groups, grouped sight details and a translucent magazine. Some recessed hardware is grouped. No laser unit or rail conversion is shown.',
}
export const landmarks=[
  [3,1,'Reflex sight'],[6,1,'Top magazine',2,5.5],[8,1,'Butt plate'],
  [5,-1,'Muzzle',-47.2,.4],[9,-1,'Trigger'],[1,-1,'Frame',16,-10.4],
]
const sides=[-1,1]
// Illustration coordinates are taken from the right-hand studio silhouette,
// mirrored to keep all entries in the collection facing the same direction.
const X=x=>(321-x)*.16,Y=y=>(145-y)*.16
const point=(x,y,z=0)=>[X(x),Y(y),z]
const outline=points=>points.map(([x,y])=>[X(x),Y(y)])
function curve(segments) {
  const p=new T.Path()
  p.moveTo(...segments[0])
  for(const a of segments.slice(1)){
    if(a.length===6)p.bezierCurveTo(...a)
    else if(a.length===4)p.quadraticCurveTo(...a)
    else p.lineTo(...a)
  }
  return outline(p.getPoints(8).map(v=>[v.x,v.y]))
}
export function build(k) {
  const {part,box,cyl,tube,shape,path,coil,m}=k
  const {steel,black,dark,edge,polymer,rubber,silver}=m
  const targets=[]
  const add=(name,cat,ref,x,y,z=0)=>{
    targets.push(x===undefined?null:new T.Vector3(x,y,z))
    return part(name,cat,[0,0,0],ref)
  }
  const flat=(g,mat,xy,d,z=0,b=.086)=>shape(g,mat,outline(xy),d,z,b)
  const slab=(g,mat,x,y,z,w,h,d,r=.06)=>box(g,mat,point(x,y,z),[w*.16,h*.16,d],r)
  const head=(g,x,y,z,s,r=.55)=>{
    cyl(g,black,point(x,y,z),r,.16,'z')
    cyl(g,edge,point(x,y,z+s*.084),r*.78,.076,'z')
    cyl(g,steel,point(x,y,z+s*.133),r*.65,.07,'z')
    cyl(g,black,point(x,y,z+s*.176),r*.37,.025,'z',6)
  }
  // The dual thumbholes share a continuous bevel with the lower grip.
  const border=curve([[26,102],[200,102],[204,103,204,108],[204,126],[360,126],[365,126,366,133],
    [371,146,383,146],[404,146],[404,158],[574,158],[574,180],[569,218],[561,218],[561,202],
    [561,190,547,190],[530,190],[516,190,516,204],[515,234,498,264,464,264],[425,264],
    [432,239],[434,222,418,221],[401,221],[392,221,384,231],[362,255,336,264,309,264],[264,264],
    [260,258],[184,235],[169,235],[169,239],[26,239]])
  const front=curve([[402,189],[402,176,415,168,427,168],[449,168],[463,168,485,182,485,199],
    [485,214,476,221,464,221],[454,221,449,219,442,215],[435,209,405,213,402,189]])
  const rear=curve([[259,197],[259,180,271,166,288,166],[327,166],[340,166,350,176,350,189],
    [350,201,341,207,333,211],[304,225],[282,235,259,220,259,197]])
  const slot=curve([[41,233],[41,230,44,230],[74,230],[79,230,79,236,74,236],[44,236],[41,236,41,233]])
  let g=add('Moulded frame','furniture','Fig. 2.c / 220')
  shape(g,polymer,border,6.94,0,.54,[rear,front])
  const cheek=curve([[25,101],[202,101],[203,110,204,127],[360,127],[365,131,365,137],[366,145,375,146],[403,146],[403,160],[25,160]])
  shape(g,polymer,cheek,7.47,0,.35)
  const returnEdge=curve([[30,162],[181,162],[176,165,176,174],[176,233],[29,234]])
  for(const s of sides) {
    shape(g,polymer,returnEdge,.43,s*3.55,.164)
    path(g,black,[[27,161],[175,161],[179,164],[179,236]].map(([x,y])=>point(x,y,s*3.628)),.063,false,true)
    shape(g,black,slot,.11,s*3.755,.043)
    slab(g,steel,59,233,s*3.843,30,1.3,.06,.017)
    path(g,rubber,[[28,105],[27,149],[26,204],[28,237]].map(([x,y])=>point(x,y,s*3.68)),.068,false,true)
    flat(g,black,[[175,112],[204,112],[204,127],[175,127]],.22,s*3.71)
    slab(g,dark,226,134,s*3.62,30,14,.48,.21)
    slab(g,black,300,133,s*3.72,124,8,.16,.08)
    slab(g,black,524,174,s*3.47,19,2,.075,.033)
    slab(g,dark,459,258,s*3.18,45,1,.09,.032)
    for(const hole of [front,rear])path(g,rubber,hole.map(([x,y])=>[x,y,3.37*s]),.073,true,true)
  }
  path(g,rubber,[[X(422),Y(256),0],[X(428),Y(233),0],[X(419),Y(218),0],[X(395),Y(218),0],[X(360),Y(247),0],[X(326),Y(263),0]],.07,false,true)
  // Wedge-shaped upper with a raised, open bridge above the magazine.
  g=add('Barrel and sight support body','receiver','Fig. 2.b (1)',-40.65,21.15,-2)
  const bridge=curve([[365,127],[369,103],[391,49],[567,49],[574,80],[576,127],[540,127],[539,100],
    [534,94,527,94],[422,83],[405,127]])
  const cut=outline([[385,77],[394,55],[427,55],[431,60],[431,78]])
  const relief=outline([[540,104],[568,104],[572,107],[572,125],[541,125]])
  shape(g,dark,bridge,5.93,0,.19,[cut,relief])
  slab(g,polymer,556,115,0,31,21,5.12,.35)
  slab(g,black,385,134,0,42,22,6.49,.54)
  slab(g,steel,385,137,0,41,15,6.64,.57)
  slab(g,steel,487,144,0,161,29,5.78,.48)
  for(const s of sides){
    path(g,edge,[[377,85],[420,89],[405,127]].map(([x,y])=>point(x,y,2.982*s)),.119)
    flat(g,steel,[[368,121],[380,89],[417,92],[405,122]],.27,s*3.03)
    slab(g,black,488,135,2.96*s,93,8,.25)
    slab(g,steel,479,134,3.08*s,71,5,.16)
    slab(g,black,527,152,s*2.93,40,14,.23)
    slab(g,dark,519,151,s*3.06,23,10,.16)
    cyl(g,black,point(548,67,s*2.98),2.43,.4,'z')
    slab(g,dark,488,70,s*3,91,26,.3)
    for(let i=0;i<7;i++)slab(g,steel,457+i*12,71,s*3.28,6,24,.52,.071)
    for(const x of [444,518])head(g,x,70,s*3.29,s,.79)
    path(g,black,[[367,123],[404,123],[408,112]].map(([x,y])=>point(x,y,3.17*s)),.091)
  }
  g=add('Integrated reflex sight','sights','Fig. 2.b (1)',-36.37,34.26,1)
  flat(g,steel,[[401,47],[429,39],[437,33],[447,23],[523,23],[526,37],[550,49],[532,52],[528,58],[491,58],[427,48]],4.73,0,.22)
  slab(g,dark,485,23,0,77,4,4.21,.18)
  for(const x of [450,519])slab(g,black,x,20,0,3,5,1,.13)
  for(const s of sides){
    head(g,477,45,2.395*s,s,.43)
    slab(g,edge,485,26,s*2.32,72,1.15,.08,.038)
  }
  g=add('Optical windows','sights','Fig. 2.b (1) · detail',-57.5,32.75,4)
  m.glass=new T.MeshStandardMaterial({name:'Coated glass',color:0x447c84,metalness:.59,roughness:.13})
  for(const [x,r] of [[441,.99],[527,1.21]]){
    tube(g,black,point(x,36),r+.25,r,.87,'x')
    cyl(g,m.glass,point(x,36),r,.27)
    tube(g,edge,point(x+.44,36),r+.21,r+.09,.093,'x')
  }
  g=add('Flash hider','barrel','Fig. 2.b (1)',-60.6,7.08,1)
  tube(g,black,point(614,145),1.79,1.09,4.81)
  cyl(g,black,point(623,145),1.12,.53)
  for(const x of [602,624])tube(g,steel,point(x,145),2.02,1.23,1.13)
  for(const a of [0,Math.PI*.5,Math.PI,Math.PI*1.5])
    box(g,dark,[X(613),1.68*Math.cos(a),1.68*Math.sin(a)],[2.8,.62,1.11],.11,[a,0,0])
  // Smoke-coloured moulding with mould lines, deep top ribs and end shoulders.
  g=add('Translucent magazine shell','magazine','Fig. 2.f',12,33,-2)
  m.smoke=new T.MeshStandardMaterial({name:'Smoked polymer',color:0x9c6a40,roughness:.38,metalness:.12,
    transparent:true,opacity:.7,depthWrite:false})
  slab(g,m.smoke,366,113,0,319,22,5.04,.46)
  slab(g,black,224,129,0,33,19,5.14,.57)
  for(const s of sides){
    slab(g,m.smoke,366,105,s*2.47,316,3,.38,.17)
    slab(g,m.smoke,366,122,s*2.47,316,3,.38,.17)
    for(let i=0;i<16;i++)slab(g,m.smoke,235+i*18.6,114,s*2.53,1,15,.14,.063)
    for(const x of [211,218,225,508,516])slab(g,black,x,113,s*2.49,2,20,.26,.1)
  }
  slab(g,m.smoke,369,101,0,305,2,3.93,.11)
  for(let i=0;i<4;i++)slab(g,m.smoke,369,101,1.49-i*.99,306,2,.27,.11)
  g=add('Barrel silhouette','barrel','Fig. 2.b / 131',-32.22,9.76,-3)
  cyl(g,dark,point(440,145),1.53,49.5)
  for(const x of [572,584,590,599])cyl(g,steel,point(x,145),1.96,.69)
  cyl(g,black,point(594,145),1.85,.87,'x',8)
  g=add('Butt plate','furniture','Fig. 2.c / 280',56.51,-6.4,1)
  flat(g,rubber,[[16,99],[23,99],[24,240],[16,240],[19,209],[20,157]],7.67,0,.38)
  slab(g,black,25,170,0,3,140,7.6,.2)
  for(let i=0;i<19;i++)slab(g,polymer,17+3.32*Math.sin(i*Math.PI/18),107+i*6.94,0,1.8,2,6.46,.123)
  g=add('Trigger','controls','Fig. 2.c / 261',-18,-26.57,4)
  shape(g,dark,curve([[410,167],[443,166],[426,177,428,191,432,205],[409,205],[403,190,403,175,410,167]]),1.95,0,.19)
  g=add('Rotary selector','controls','Fig. 2.c / 255',-18,-32.48,3)
  cyl(g,black,point(423,210),2.17,1.53,'y')
  for(let i=0;i<28;i++){
    const a=i*Math.PI/14
    cyl(g,steel,[X(423)+2.15*Math.cos(a),Y(210),2.15*Math.sin(a)],.12,1.27,'y',8)
  }
  slab(g,m.white,426,210,2.22,2,6,.14,.048)
  slab(g,m.red,417,210,2.03,2,6,.14,.048)

  for(const s of sides){
    const label=s>0?'Left ':'Right '
    g=add(label+'cocking stud','controls','Fig. 2.b / 155',-59.14,s*4.12-3,s*6)
    cyl(g,black,point(526,152,s*3.51),1.61,1.33,'z')
    cyl(g,steel,point(526,152,s*4.55),1.29,1.13,'z')
    cyl(g,polymer,point(526,152,s*5.41),1.47,.95,'z')
    cyl(g,dark,point(526,152,s*5.88),1.03,.11,'z')
    cyl(g,rubber,point(526,152,s*5.97),.78,.12,'z')
    for(let j=0;j<20;j++){
      const a=j*Math.PI/10
      cyl(g,black,[(X(526)+1.41*Math.cos(a)),Y(152)+1.41*Math.sin(a),s*5.42],.09,.99,'z',8)
    }
    g=add(label+'optic adjuster','sights','Fig. 2.b / 715',-61.1,23.34+s*3.26,s*5)
    cyl(g,steel,point(548,67,s*3.48),1.96,1.32,'z')
    cyl(g,dark,point(548,67,s*4.14),1.51,.29,'z')
    head(g,548,67,s*4.31,s,1.28)
    g=add(label+'optic fastener','sights','Fig. 2.b / 712',-58+s*3,36.55,s*5)
    cyl(g,dark,point(426,72,s*2.62),.42,1.82,'z')
    head(g,426,72,s*3.02,s,.68)
  }
  g=add('Cocking handle body','controls','Fig. 2.b / 150',-47,-27,-1)
  slab(g,steel,494,152,0,75,6,2.34,.23)
  slab(g,dark,526,152,0,11,10,6.12,.39)
  g=add('Cocking handle return spring','action','Fig. 2.b',-47.3,-31.7,1)
  coil(g,edge,point(490,152),.51,.117,10.19,16)
  g=add('Barrel support latch','receiver','Fig. 2.b / 127',-60.6,-13.45,2)
  slab(g,black,415,135,0,9,15,6.09,.32)
  for(const s of sides)slab(g,dark,415,135,s*3.08,10,15,.81,.31)
  g=add('Support latch spring','action','Fig. 2.b',-60.6,-18.6,-1)
  coil(g,edge,point(416,136),.51,.102,2.12,6,'y')
  g=add('Barrel return spring','action','Fig. 2.b',-62.5,13.6,0)
  coil(g,edge,point(547,145),1.67,.12,6.82,11)
  g=add('Magazine catch','controls','Fig. 2.c / 245',31.7,24,1)
  slab(g,black,200,118,0,13,15,7.64,.51)
  for(const s of sides){
    slab(g,polymer,195,118,s*3.79,15,14,.64,.23)
    for(let i=0;i<5;i++)slab(g,dark,190+i*2.54,118,s*4.08,1,11,.18,.071)
  }
  g=add('Follower','magazine','Fig. 2.f',-16.32,24,-1)
  slab(g,dark,228,113,0,12,16,4.37,.43)
  slab(g,steel,235,113,0,6,15,3.59,.34)
  g=add('Magazine spring','magazine','Fig. 2.f',7.24,24,1)
  const wind=Array.from({length:325},(_,i)=>{
    const a=i/324*Math.PI*54
    return [X(240+i*.833),Y(113)+1.06*Math.cos(a),1.91*Math.sin(a)]
  })
  path(g,edge,wind,.113,false,true)
  g=add('Magazine end plate','magazine','Fig. 2.f',-18.12,33.05,1)
  slab(g,dark,527,113,0,6,23,5.58,.19)
  slab(g,steel,531,113,0,3,20,4.68,.21)
  g=add('Magazine base retainer','magazine','Fig. 2.f',-21.55,33.05,2)
  slab(g,dark,522,113,0,3,17,4.5,.189)
  cyl(g,edge,point(526,113),.46,1.52)
  for(const i of [0,1]){
    g=add('Magazine roller '+(i+1),'magazine','Fig. 2.f',-21+i*2.32,24.06,3)
    cyl(g,polymer,point(246+i*9,113),.715,4.41,'z')
    for(const s of sides)cyl(g,steel,point(246+i*9,113,s*2.2),.5,.18,'z')
  }

  g=add('Bolt group','action','Fig. 2.d',13,10.38,-2)
  slab(g,steel,275,148,0,97,29,4.41,.46)
  slab(g,dark,250,158,0,38,14,4.58,.38)
  for(const s of sides){
    slab(g,edge,290,142,s*2.09,64,6,.46,.194)
    slab(g,black,282,151,s*2.23,47,8,.34,.12)
    head(g,245,144,2.19*s,s)
  }
  for(const s of sides){
    const side=s>0?'Left ':'Right '
    g=add(side+'return spring','action','Fig. 2.d',13,15.9+1.65*s,4*s)
    coil(g,edge,point(197,146,1.83*s),.694,.128,31.1,32)
    g=add(side+'guide','action','Fig. 2.d',33,-28+s*1.84,4*s)
    cyl(g,steel,point(200,146,1.83*s),.37,33.88)
    for(const x of [94,305])cyl(g,edge,point(x,146,1.83*s),.75,.67)
  }
  g=add('Hammer group','action','Fig. 2.e',41.5,13,-1)
  flat(g,dark,[[78,172],[151,172],[151,197],[146,200],[106,200],[106,212],[78,212]],4.33,0,.41)
  slab(g,steel,143,169,0,9,19,2.59,.23)
  for(const s of sides){
    slab(g,black,112,187,s*2.19,40,10,.24,.108)
    for(const x of [85,140])head(g,x,185,2.28*s,s,.67)
  }
  g=add('Rear sling recess insert','furniture','Fig. 2.c · detail',56.65,-23.15,3)
  slab(g,black,58,232,0,46,8,7.38,.3)
  for(const s of sides)slab(g,steel,59,233,s*3.76,31,2,.21,.089)
  const studs=[[39,134],[114,127],[80,228],[171,219],[273,243],[346,237],[370,181],[461,244],[511,180],[570,181]]
  for(const [i,[x,y]] of studs.entries()){
    const z=i<2?3.75:i<4?3.72:3.47
    g=add('Frame fastener '+String(i+1).padStart(2,'0'),'furniture','Fig. 2.c · detail',47-i*9,-35.29,i%2?-5:4)
    cyl(g,steel,point(x,y),.35,z*2,'z')
    for(const s of sides)head(g,x,y,z*s,s,.63)
  }
  for(const [i,p] of k.parts.entries())if(targets[i]){
    const center=new T.Box3().setFromObject(p,true).getCenter(new T.Vector3())
    p.userData.offset.copy(targets[i]).sub(center)
  }
}
