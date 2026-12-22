import * as T from 'three'

export const sources = [
  {title:'Heckler & Koch · MP5 illustrated catalogue, plates 1-6, 8 and 9',
    url:'https://hk-manuals.s3.amazonaws.com/files/Catalogs/Spare_Parts/mp5.pdf#page=2'},
  {title:'HK Weapons Systems · MP5 fixed-stock family profile',
    url:'https://s3.amazonaws.com/hk-manuals/files/Catalogs/Product_Flyers/HK_Weapons_Systems.pdf#page=20'},
]
export const info = {
  variant:'MP5A2 · Fixed stock',
  description:'The circular front hood, pressed steel flutes, wide tapered forearm and swept magazine give this fixed-stock MP5 its silhouette.',
  coverage:'A visual interpretation of the A2 with SEF grip. Internal mechanisms appear as simplified groups. Captive fittings and bonded features are combined. The positions in the expanded plate are arranged for readability.',
}
export const landmarks = [
  [3,1,'Front hood'], [7,1,'Cocking lever'], [11,1,'Rear sight'], [12,1,'Fixed stock',32,.2],
  [8,-1,'Forearm'], [16,-1,'Magazine',-16,-16], [14,-1,'Grip',8,-14],
]

const sides = [-1,1]
const circle=(n,f)=>Array.from({length:n},(_,i)=>f(Math.PI*2*i/n))
// Cross sections describe the silhouette and the soft transitions in the moulding.
// The display units and spacing on this plate have no physical scale.
function shell(group,material,rings) {
  const v=[],idx=[], n=36
  const power=(x,p)=>Math.sign(x)*Math.abs(x)**p
  rings.forEach(([x,low,high,depth,p=.57,offset=0],i)=>{
    circle(n,(a)=>{
      const q=power(Math.cos(a),p)
      v.push(x+offset*q, (high+low)/2+(high-low)*q/2, depth*power(Math.sin(a),p))
    })
    if(i)for(let j=0;j<n;j++){
      const l=i*n+j,r=i*n+(j+1)%n
      idx.push(l-n,r-n,l,l,r-n,r)
    }
  })
  const last=(rings.length-1)*n
  for(let i=1;i<n-1;i++)idx.push(0,i+1,i,last,last+i,last+i+1)
  const geom=new T.BufferGeometry()
  geom.setAttribute('position',new T.Float32BufferAttribute(v,3))
  geom.setIndex(idx)
  geom.computeVertexNormals()
  group.add(new T.Mesh(geom,material))
}
export function build(k){
  const {part,shape,box,tube,cyl,path,coil,m}=k
  const {polymer,steel,black,dark,edge,silver,rubber}=m
  // Each illustration is assigned space on the plate independently of the pose.
  const targets=[]
  const plate=(name,category,x,y,z,ref)=>{
    targets.push(new T.Vector3(x,y,z))
    return part(name,category,[0,0,0],ref)
  }
  const disc=(g,x,y,r,z,s)=>{
    cyl(g,black,[x,y,z],r,.14,'z',28)
    cyl(g,steel,[x,y,z+s*.08],r*.83,.08,'z',28)
    cyl(g,edge,[x,y,z+s*.13],r*.61,.04,'z',24)
    cyl(g,dark,[x,y,z+s*.16],r*.32,.035,'z',10)
  }
  const pin=(name,cat,ref,x,y,z,r,X,Y)=>{
    const p=plate(name,cat,X,Y,4,ref)
    cyl(p,steel,[x,y,0],r,z*2,'z',24)
    for(const s of sides)disc(p,x,y,r*1.68,z*s,s)
  }
  let g=part('Pressed steel receiver','receiver',[0,0,0],'1.1')
  targets.push(null)
  box(g,dark,[-.05,-1.4,0],[30.6,4.75,4.25],.73)
  cyl(g,steel,[-.2,1.21,0],2.15,30.25,'x',40)
  box(g,dark,[-11.7,-4.38,0],[6.5,6,4.31],.24,[0,0,-.063])
  for(const s of sides){
    const z=s*2.13
    box(g,black,[2,-1.22,z],[25.85,1.84,.14],.06)
    box(g,steel,[2.1,-1.95,z+s*.13],[25.9,.45,.32],.135)
    box(g,steel,[2,.01,z+s*.08],[26.14,.47,.19],.08)
    box(g,dark,[2,-.5,z+s*.03],[25.47,.22,.09],.043)
    box(g,black,[-11.86,-5.23,z],[4.6,1.53,.15],.065,[0,0,-.07])
    box(g,steel,[-11.86,-5.08,z+s*.08],[4.38,1.32,.12],.058,[0,0,-.07])
    box(g,dark,[-11.86,-5.1,z+s*.15],[3.91,.95,.06],.025,[0,0,-.07])
    for(let i=0;i<4;i++)box(g,edge,[-13.42+i*.62,-3.47,z+s*.03],[.43,.084,.08],.028)
    for(const x of [-13,10.3]){
      box(g,dark,[x,2.45,1.85*s],[1.36,.76,.5],.14)
      box(g,edge,[x,2.63,1.99*s],[1.37,.11,.16],.05)
    }
  }
  box(g,black,[-6.83,.9,-2.1],[7.6,2.3,.23],.105)
  box(g,steel,[-7.48,.88,-2.23],[5.46,1.81,.1],.048)
  for(let i=0;i<3;i++)box(g,dark,[-7.12,.6+i*.32,-2.29],[3.52,.11,.06],.025)
  box(g,dark,[-15,-.06,0],[1.46,6.91,4.65],.5)

  g=plate('Barrel with lug collar','barrel',-41,1.5,-1,'1.2')
  cyl(g,dark,[-29.6,0,0],1.04,32.8)
  tube(g,steel,[-47,0,0],1.045,.66,2.72)
  cyl(g,black,[-47.79,0,0],.68,.21)
  tube(g,edge,[-48.33,0,0],1.06,.69,.16)
  cyl(g,dark,[-45.4,0,0],1.24,1.37)
  for(const a of [0,2.094,4.189])
    box(g,dark,[-45.35,1.23*Math.cos(a),1.23*Math.sin(a)],[1.37,.57,1.14],.1,[a,0,0])
  cyl(g,steel,[-15.6,0,0],1.42,3.32)

  g=plate('Front sight hood and pedestal','sights',-53,13,1,'1.6')
  tube(g,dark,[-42.6,0,0],1.54,1,1.88)
  shape(g,dark,[[-43.64,.36],[-43.3,5.34],[-42.02,5.4],[-40.58,1.6],[-40.58,.13]],2.36,0,.21)
  tube(g,dark,[-42.52,5.74,0],1.83,1.51,1.65,'x',48)
  tube(g,edge,[-43.35,5.74,0],1.81,1.57,.094,'x',48)
  tube(g,dark,[-42.31,2.41,0],1.29,.81,2.2)
  g=plate('Front sight blade','sights',-58,15,3,'1.7')
  box(g,black,[-42.57,4.84,0],[.64,2,.33],.09)
  box(g,edge,[-42.57,5.62,0],[.59,.24,.36],.045)
  g=plate('Front sling eye','furniture',-58,9,4,'1.9')
  cyl(g,steel,[-42.62,1.11,0],.27,4.54,'z')
  tube(g,steel,[-42.6,1.08,2.93],.99,.64,.48)
  cyl(g,dark,[-42.6,1.08,-1.83],.56,.33,'z',6)

  g=plate('Cocking tube','receiver',-32.6,9.1,-2,'1.4')
  tube(g,steel,[-28.42,2.41,0],1.11,.86,26.62)
  box(g,black,[-30.18,2.54,1.04],[15.85,.57,.19],.09)
  box(g,black,[-22.54,2.94,.94],[.72,.93,.34],.12)
  cyl(g,dark,[-16.34,2.35,0],1.23,2.02)
  g=plate('Cocking lever','controls',-39,15,7,'1.11')
  cyl(g,dark,[-37.1,2.58,2.06],.51,3.18,'z')
  box(g,polymer,[-36.2,2.59,3.91],[3.34,1.17,1.18],.34,[0,-.19,0])
  for(let i=0;i<6;i++)box(g,rubber,[-37.28+i*.434,2.61,4.27+i*.08],[.126,1.12,.24],.06)
  g=plate('Wide forearm','furniture',-39.5,-7.6,3,'Plate 8')
  shell(g,polymer,[[-41.61,-1.7,1.3,1.64],[-41.36,-1.94,1.54,1.87],[-40.8,-2.1,1.58,2.02],[-39,-2.28,1.58,2.26],
    [-24.57,-3.83,1.56,3],[-18,-4.39,1.61,3.16],[-16.35,-4.5,1.63,3.19],[-15.91,-4.29,1.51,3.08]])
  for(const s of sides) {
    path(g,rubber,[[-40.65,.65,s*1.91],[-38,.58,s*2.15],[-31,.27,s*2.55],[-24,-.13,s*2.92],[-16,-.45,s*3.11]],.06,false,true)
    path(g,black,[[-39.9,-1.36,s*1.94],[-30,-2.33,s*2.49],[-17.14,-3.65,s*2.69]],.055,false,true)
  }
  for(let i=0;i<4;i++)box(g,rubber,[-33.22+i*3.3,-2.94-.346*i,0],[2.23,.12,.72],.055,[0,0,-.105])
  pin('Forearm pin','furniture','Plate 8',-40,-.57,2.18,.36,-56,-6)

  g=plate('Rear sight support','sights',11,8.9,-2,'1.23')
  box(g,steel,[11.55,3.34,0],[5.02,.82,2.62],.17)
  box(g,dark,[11.44,3.88,0],[4.44,.64,2.14],.13)
  cyl(g,dark,[11.61,4.34,0],1.49,.98,'y')
  g=plate('Diopter drum','sights',11,14.6,2,'1.24')
  tube(g,black,[11.61,5.14,0],1.68,1.17,1.95,'y',44)
  circle(32,a=>cyl(g,steel,[11.61+1.66*Math.cos(a),4.79,1.66*Math.sin(a)],.09,1.05,'y',8))
  for(const s of sides){
    cyl(g,rubber,[11.61,5.69,s*1.67],.265,.083,'z',20)
    cyl(g,rubber,[11.61+s*1.66,5.69,0],.29,.104,'x',20)
  }
  g=plate('Fixed shoulder stock','furniture',42.8,-.12,-1,'4.1')
  shell(g,polymer,[[10.1,.62,3.17,2.25],[10.38,.86,4.63,2.32],[11.65,.71,5.32,2.4],[13.8,.41,5.44,2.45],
    [15.53,-3.76,5.38,2.42],[17.46,-3.92,4.27,2.45],[18.62,-3.9,3.47,2.41],
    [20.35,-3.34,2.42,2.38],[23.2,-3.77,1.04,2.27],[26.12,-4.86,.69,2.29],[35,-8.95,.42,2.26],[41.6,-11.89,.2,2.25,.59,.06],
    [44.43,-13.2,.11,2.31,.52,-.11],[46.12,-13.8,.09,2.32,.47,-.33],[47.63,-13.94,.07,2.22,.46,-.49]])
  path(g,black,[[11.1,5.24,0],[14,5.47,0],[21,2.1,0],[25,.74,0],[36,.44,0],[46.42,.1,0]],.058,false,true)
  for(const x of [33.37,39.34])for(const s of sides)disc(g,x,-5.95,.83,s*2.24,s)
  g=plate('Stock backplate','furniture',19,-.32,2,'4.2')
  box(g,dark,[15.7,-.33,0],[2.39,7.3,4.91],.76)
  box(g,black,[16.7,-.37,0],[.43,7.12,4.97],.21)

  g=plate('SEF grip and guard','furniture',7,-22.35,2.7,'Plate 4 / 1')
  shape(g,polymer,[[-7.05,-3.68],[15.34,-3.68],[15.31,-6.23],[14.05,-7.61],[9.29,-7.9],
    [9.32,-9.12],[12.88,-19.05],[12.71,-19.69],[6.79,-19.66],[6.44,-19.21],[4.59,-12.23],
    [3.31,-9.44],[1.81,-8.09],[-6.87,-7.17]],4.11,0,.33)
  shape(g,polymer,[[-7.36,-6.82],[-7.1,-10.74],[-6.51,-11.45],[-5.18,-11.83],[4.15,-12.03],[4.26,-11.37],[-5,-11.24],[-6.02,-10.98],[-6.34,-10.48],[-6.41,-6.74]],1.63,0,.16)
  for(const s of sides){
    shape(g,rubber,[[4.73,-9],[8.61,-9.38],[11.7,-18.51],[7.28,-18.51],[5.76,-12.6]],.17,2.06*s,.08)
    for(let i=0;i<27;i++){
      const y=-9.66-i*.32,x=5.06+i*.1
      for(let j=0;j<10;j++)box(g,polymer,[x+.31*j+(i%2)*.11,y,s*2.15],[.18,.18,.07],0,[0,0,.785])
    }
    for(const x of [-5.91,13.46])disc(g,x,-5.15,.47,s*2.05,s)
  }
  const letters=[['S',4,-6.92,m.white],['E',6.71,-5.89,m.red],['F',6.9,-4.23,m.red]]
  const strokes={S:[[.67,1],[0,1],[0,.5],[.65,.5],[.65,0],[0,0]],E:[[.66,1],[0,1],[0,.55],[.55,.55],[0,.55],[0,0],[.68,0]],F:[[.68,1],[0,1],[0,0],[0,.55],[.53,.55]]}
  for(const [glyph,x,y,mat] of letters)path(g,mat,strokes[glyph].map(([u,v])=>[x+u,y+v,2.105]),.086)
  g=plate('Selector lever','controls',20,-9,6,'Plate 4 / 4')
  cyl(g,black,[4.35,-4.31,2.42],1.12,.68,'z')
  cyl(g,dark,[4.35,-4.31,2.89],.87,.32,'z')
  box(g,m.white,[4.35,-4.91,3.05],[.18,.6,.067],.026)
  box(g,black,[2.29,-4.74,2.71],[3.67,.96,.71],.32,[0,0,.23])
  for(let i=0;i<5;i++)box(g,dark,[1+i*.46,-5.01+i*.105,3.08],[.15,.82,.08],.035,[0,0,.23])
  const magX=t=>-11.47-1.51*t-5.8*t*t,magY=t=>-3.91-21.2*t
  const edgeOf=(u,t)=>[magX(t)+u*2.08,magY(t)-u*1.12*t]
  const samples=Array.from({length:23},(_,i)=>i/22)
  g=plate('Curved magazine housing','magazine',-19.4,-21.55,2,'Plate 9 / 7.1.1')
  shape(g,dark,[...samples.map(t=>edgeOf(-1,t)),...samples.slice().reverse().map(t=>edgeOf(1,t))],3.09,0,.21)
  for(const s of sides){
    for(const u of [-.79,.75])path(g,black,samples.map(t=>[...edgeOf(u,t),s*1.55]),.085,false,true)
    for(const t of [.38,.57,.76,.93])cyl(g,black,[magX(t)+.75,magY(t),s*1.55],.14,.055,'z',14)
    box(g,steel,[-12.33,-7.65,s*1.56],[3.82,.25,.14],.064,[0,0,-.1])
  }

  g=plate('Magazine floorplate','magazine',-26,-36,3,'Plate 9')
  box(g,dark,[-18.96,-25.45,0],[5.38,.73,3.59],.18,[0,0,-.513])
  box(g,steel,[-18.98,-25.65,0],[5.27,.34,3.64],.11,[0,0,-.513])
  g=plate('Magazine follower','magazine',-29.4,-12.97,2,'7.2')
  box(g,edge,[-11.64,-4.76,0],[3.46,1.05,2.26],.33)
  cyl(g,steel,[-11.64,-4.25,.58],.44,2.94)
  g=plate('Magazine spring','magazine',-32.35,-24.16,4,'7.3')
  const wind=Array.from({length:173},(_,i)=>{
    const t=.09+.85*i/172,a=t*72
    return [magX(t)+1.58*Math.cos(a),magY(t)-.71*t*Math.cos(a),.92*Math.sin(a)]
  })
  path(g,edge,wind,.12,false,true)
  g=plate('Magazine locking plate','magazine',-34.7,-35.45,2,'Plate 9')
  box(g,steel,[-18.6,-24.93,0],[3.97,.34,2.64],.16,[0,0,-.51])
  cyl(g,edge,[-18.85,-25.31,0],.23,1.04,[0,0,-.51])

  g=plate('Butt pad','furniture',65,-.18,0,'4.1 · detail')
  shell(g,rubber,[[47.42,-13.86,.08,2.27,.47,-.48],[47.78,-14.03,.12,2.29,.47,-.48],
    [48.46,-14.08,.08,2.25,.48,-.48],[48.92,-13.81,-.19,1.92,.51,-.48]])
  for(let i=0;i<21;i++)box(g,black,[48.53+.045*i,-.82-.624*i,0],[.18,.21,3.19],.075)
  pin('Stock locking pin','furniture','4.3',15.79,-2.46,2.53,.46,22.18,-5.8)
  g=plate('Rear sling loop','furniture',46,14.08,5,'4.1 · detail')
  shape(g,black,[[38.1,-.96],[42.06,-1.3],[43.13,-6.61],[39.08,-6.07]],.3,-2.17,.12)
  for(const y of [-2,-5.17])disc(g,40.02-(y+2)*.21,y,.31,-2.36,-1)
  path(g,steel,[[39.54,-2.54,-2.34],[39.65,-2.7,-3.39],[40.2,-4.87,-3.39],[40.5,-4.9,-2.33]],.22,false,true)

  g=plate('Trigger housing insert','controls',33.7,-13.4,-4,'Plate 4 / 2')
  box(g,dark,[1.68,-5.25,0],[16.43,2.57,3.29],.16)
  for(const s of sides){
    for(const x of [-5.24,-3.63,2.64,6.41,8.84])disc(g,x,-5.24,.32,s*1.648,s)
    box(g,steel,[.82,-6.45,s*1.6],[10.85,.22,.28],.059)
  }
  g=plate('Trigger bow','controls',-1,-10.85,2,'Plate 5')
  shape(g,black,[[-2.79,-6.19],[-.19,-6.41],[-1.36,-7.79],[-2,-9.24],[-3.62,-10.66],[-4.13,-10.69],[-3.01,-9.67],[-2.54,-8.69],[-2.57,-7.62]],1.22,0,.14)
  pin('Grip locking pin','controls','Plate 4 / 3',-6.61,-4.58,2.29,.39,-9.25,-11)
  g=plate('Magazine paddle','controls',-9.59,-18,4,'1.33')
  shape(g,steel,[[-8.57,-5.7],[-7.72,-5.68],[-7.91,-9.03],[-8.81,-9.03]],1.55,0,.11)
  box(g,black,[-8.59,-8.79,0],[1.08,.96,2.62],.18)
  g=plate('Paddle bushing','controls',-8.96,-23,4.7,'1.34')
  tube(g,edge,[-8.16,-5.94,0],.45,.23,2.1,'z')
  g=plate('Magazine catch','controls',-22.52,-3.32,4,'1.28')
  box(g,dark,[-9.13,-5.14,2.24],[3.66,.89,.43],.16)
  cyl(g,edge,[-7.97,-5.14,0],.31,4.21,'z')
  g=plate('Catch spring','controls',-18.9,-.37,-3,'1.29')
  coil(g,edge,[-7.97,-5.14,-1.33],.4,.079,1.47,5,'z')
  g=plate('Release button','controls',-18.65,-4.23,-6,'1.31')
  cyl(g,steel,[-7.97,-5.14,-2.33],.68,.63,'z')
  for(let i=0;i<4;i++)box(g,black,[-7.97,-5.43+i*.19,-2.64],[.83,.084,.06],.028)

  g=plate('Tube cap','receiver',-47.8,7,1,'1.15')
  cyl(g,dark,[-43.76,2.48,0],1,.66)
  cyl(g,black,[-44.09,2.48,0],.6,.065)
  g=plate('Lever support','action',-30,15.21,-1,'1.10')
  cyl(g,edge,[-34,2.45,0],.69,8)
  tube(g,steel,[-37.83,2.45,0],.86,.52,1.55)
  g=plate('Tube clip','receiver',-21.92,15.3,-2,'1.5')
  tube(g,steel,[-39.99,2.42,0],1.17,.89,.87)
  box(g,dark,[-40,1.76,0],[.87,1.78,3.2],.27)
  pin('Barrel pin','barrel','1.3',-13.87,-.79,2.19,.24,-21.5,2.08)
  pin('Lever sleeve','controls','1.12',-37.16,2.61,.61,.15,-43.14,15.07)
  pin('Sight clamping sleeve','sights','1.8',-42.65,3.19,1.32,.21,-49.23,12.3)
  g=plate('Case deflector','receiver',-6,-14.6,-5,'Plate 2')
  box(g,dark,[-2.69,.74,-2.42],[.85,2.69,1.02],.15,[0,.23,0])
  pin('Deflector rivet','receiver','1.17',-2.67,.84,2.31,.18,-6,-8.84)
  g=plate('Sight screw','sights',17.5,9,2,'1.27')
  cyl(g,steel,[9.95,3.99,0],.3,1.25,'y')
  cyl(g,edge,[9.95,4.63,0],.47,.26,'y')
  box(g,black,[9.95,4.78,0],[.72,.026,.1],.011)
  for(const [i,ref] of ['1.25','1.26'].entries()){
    g=plate(i?'Lock washer':'Oval washer','sights',17.5+i*3,13.8,3,ref)
    tube(g,edge,[9.95,4.39+i*.16,0],i?.47:.67,.29,.14,'y').scale.x=i?1:1.34
  }
  g=plate('Lever catch','controls',-46.52,15.1,2,'1.13')
  cyl(g,dark,[-36.95,2.58,2.64],.26,.97,'z')
  g=plate('Lever spring','controls',-46.52,17.1,2,'1.14')
  coil(g,edge,[-36.95,2.58,2.34],.24,.06,.94,5,'z')
  g=plate('Sight catch','sights',16,17,2,'1.21')
  cyl(g,steel,[11.61,4.22,0],.26,1.5,'y')
  g=plate('Sight catch spring','sights',19,17,3,'1.22')
  coil(g,edge,[11.61,4.22,0],.27,.069,1.27,5,'y')
  g=plate('Catch contact','controls',-19.3,-7.72,1,'1.30')
  box(g,steel,[-7.97,-5.14,-1.96],[1,.83,.41],.09)
  g=plate('Magazine catch sleeve','controls',-16.5,-7.9,-2,'1.32')
  tube(g,dark,[-7.97,-5.14,-.91],.32,.2,1.27,'z')
  // Closed symbolic volumes preserve the catalogue's bolt-group silhouette.
  g=plate('Bolt carrier group','action',-7.62,9.36,-2,'Plate 3')
  box(g,steel,[4.39,.66,0],[15.04,2.54,2.91],.44)
  cyl(g,edge,[-1.28,1.47,0],.79,9.56)
  for(const s of sides)box(g,dark,[4.47,.43,s*1.47],[10.27,.61,.17],.083)
  g=plate('Bolt head group','action',-22.24,5.08,-4,'Plate 3')
  box(g,dark,[-8.14,.31,0],[4.37,2.45,2.76],.45)
  for(const s of sides)disc(g,-8.37,.31,.76,s*1.36,s)
  g=plate('Return spring','action',-5.65,17.2,-2,'Plate 3')
  coil(g,edge,[4.8,1.55,0],.59,.11,19.05,21)
  g=plate('Spring guide group','action',-5.65,14.18,-5,'Plate 3')
  cyl(g,steel,[4.81,1.55,0],.28,19.57)
  for(const x of [-4.91,14.54])cyl(g,edge,[x,1.55,0],.68,.52)
  g=plate('Sight adjustment spindle','sights',5,8,-3,'1.18')
  cyl(g,steel,[12.95,3.71,0],.25,3.51,'z')
  disc(g,12.95,3.71,.49,1.73,1)
  g=plate('Sight spring','sights',5.42,12.38,-4,'1.19')
  coil(g,edge,[11.59,4.33,0],.18,.055,.94,5,'y')
  g=plate('Sight detent','sights',6.41,15.08,-3,'1.20')
  const ball=new T.Mesh(new T.SphereGeometry(.25,20,10),silver)
  ball.position.set(11.61,4.81,0)
  g.add(ball)

  // Leave the raised cheek of the fixed stock visible behind the rear sight.
  for(const p of k.parts)if(p.userData.category==='sights' && p.userData.id>4){
    for(const mesh of p.children)mesh.position.x-=3.9
  }
  for(const [i,p] of k.parts.entries())if(targets[i]) {
    const center=new T.Box3().setFromObject(p,true).getCenter(new T.Vector3())
    p.userData.offset.copy(targets[i]).sub(center)
  }
}
