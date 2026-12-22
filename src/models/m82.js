import * as T from 'three'

export const sources = [
  {title:'Barrett Model 82A1, plates and key, pp. 32-35',url:'https://barrett.net/wp-content/uploads/2020/06/Manual-82A1.pdf#page=32'},
  {title:'Barrett Model 82A1, side elevations, p. 5',url:'https://barrett.net/wp-content/uploads/2020/06/Manual-82A1.pdf#page=5'},
  {title:'Barrett, 2025 catalog, Model 82A1 portrait',url:'https://barrett.net/wp-content/uploads/2025/01/BARRETT-2025-Product-Pocket-Catalog-Digital-LRF.pdf#page=6'},
]
export const info = {
  variant:'Model 82A1 · Long profile',
  description:'The angular two-port brake, fluted barrel and straight steel housing give the 82A1 a continuous, low silhouette above its splayed bipod.',
  coverage:'Based on the .50 BMG plates. The optic is an illustrative accessory. Pins, captive hardware and some mechanisms appear in groups. Internal surfaces, spacing and the stance are stylized.',
}
export const landmarks=[[3,1,'Muzzle brake'],[4,1,'Barrel',-32,0],[5,1,'Carry handle'],[6,1,'Optic'],[2,1,'Receiver',32,.5],
  [7,-1,'Bipod',-16,-6],[8,-1,'Magazine'],[9,-1,'Rear grip']]
const sides=[-1,1]
const tau=Math.PI*2
const ring=(x,y,r,n=24)=>Array.from({length:n},(_,i)=>[x+r*Math.cos(i*tau/n),y+r*Math.sin(i*tau/n)])
const panel=(x1,x2,y1,y2,d)=>[[x1+d,y1],[x2-d,y1],[x2,y1+d],[x2,y2-d],[x2-d,y2],[x1+d,y2],[x1,y2-d],[x1,y1+d]]

export function build(k){
  const {box,cyl,tube,shape,path,coil,m}=k
  const {dark,black,steel,edge,silver,polymer,rubber}=m
  const positions=[]
  const piece=(name,cat,ref,x,y,z=0)=>{
    const g=k.part(name,cat,[0,0,0],ref?'82A1 · '+ref:'')
    positions.push([g,x,y,z])
    return g
  }
  const knob=(g,x,y,z,s,r)=>{
    cyl(g,black,[x,y,z],r,.08,'z',24)
    cyl(g,edge,[x,y,z+s*.058],r*.74,.086,'z',6)
    cyl(g,dark,[x,y,z+s*.11],r*.43,.032,'z',6)
  }
  const cap=(g,x,y,r,d)=>{
    cyl(g,steel,[x,y,0],r,d,'z')
    for(const s of sides)knob(g,x,y,d*s/2,s,r*1.34)
  }
  const taper=(g,mat,x1,x2,y,r1,r2=r1)=>cyl(g,mat,[(x1+x2)/2,y,0],r2,x2-x1,'x',36,r1)
  const knurl=(g,mat,x,y,r,w,n=24)=>{
    for(let i=0;i<n;i++){
      const a=tau*i/n
      cyl(g,mat,[x,y+r*Math.cos(a),r*Math.sin(a)],.047,w,'x',8)
    }
  }

  let g=piece('Lower receiver','receiver',1,14,-3.5)
  const body=[[-19.05,-1.03],[48.12,-1.03],[48.12,-5.33],[21.83,-5.33],[19.27,-6.61],[7.6,-6.61],
    [6.81,-5.53],[2.58,-5.53],[1.61,-5.1],[-2.72,-5.1],[-4.18,-4.39],[-18.73,-4.39],[-19.05,-3.91]]
  const vents=Array.from({length:8},(_,i)=>ring(-17.49+i*2.17,-2.84,.57))
  for(const s of sides){
    shape(g,dark,body,.29,2.05*s,.063,vents)
    box(g,steel,[14.5,-1.14,2.12*s],[67.17,.37,.27],.067)
    box(g,black,[34.62,-5.18,2.04*s],[26.4,.33,.26],.06)
    box(g,black,[13.37,-6.5,s*2.04],[11.55,.4,.37],.071)
    box(g,steel,[13.24,-5.83,s*2.184],[9.52,.12,.14],.04)
    for(const x of [4.44,6.09,20.61,23.21,32.1,46.2])knob(g,x,-3.92,s*2.21,s,.227)
    for(const x of [25.22,27.1,29.03])box(g,black,[x,-3.76,2.121*s],[.72,1.28,.22],.109)
    for(let i=0;i<13;i++)box(g,steel,[35+i*.27,-3.64,2.21*s],[.14,.38,.035])
  }
  box(g,black,[22.94,-2.89,0],[49.96,4.1,3.85],.21)
  box(g,black,[-10.86,-4.18,0],[15.78,.39,3.91],.11)
  shape(g,black,[[2.29,-5.15],[2.71,-7.11],[6.82,-7.11],[7.27,-5.23],[7.71,-5.26],[7.03,-7.52],[2.39,-7.52],[1.79,-5.2]],1.03,0,.061)

  g=piece('Vented upper receiver','receiver',61,17,13)
  const shell=panel(-19.03,48.05,-1.04,1.88,.22)
  const ports=Array.from({length:8},(_,i)=>ring(-17.49+i*2.17,.39,.597))
  for(const s of sides){
    const openings=s>0?ports:[...ports,panel(6.78,21.98,-.72,1.41,.27),panel(23.51,31.96,-.59,.45,.19)]
    shape(g,steel,shell,.34,s*1.95,.058,openings)
    box(g,dark,[14.49,1.76,s*1.86],[66.97,.48,.57],.08,[.63*s,0,0])
    box(g,black,[14.48,-.91,s*2.01],[67.04,.24,.28],.04)
    for(let i=0;i<8;i++)tube(g,dark,[-17.49+i*2.17,.39,s*2.111],.704,.605,.034,'z',24)
    for(const x of [-.3,3.9,24.8,33.24,43.41])knob(g,x,.92,s*2.11,s,.21)
  }
  box(g,dark,[14.49,1.99,0],[67.21,.35,3.66],.138)
  box(g,black,[23.45,.27,0],[48.68,2.61,3.54],.11)

  g=piece('Two-port muzzle brake','barrel',85,-59.5,7)
  const outline=[[-50.05,1.68],[-49.67,2.04],[-44.38,2.04],[-43.38,1.52],[-43.38,-1.52],[-44.38,-2.04],[-49.67,-2.04],[-50.05,-1.68]]
  const slots=[-49.39,-46.81].map(x=>[[x,1.38],[x+1.76,1.38],[x+1.99,.94],[x+1.99,-1.01],[x+1.67,-1.38],[x,-1.38]])
  shape(g,dark,outline,4.45,0,.095,slots)
  for(const s of sides){
    box(g,black,[-47.01,s*1.94,0],[5.86,.46,4.73],.15)
    for(const x of [-49.65,-47.13,-44.59])box(g,steel,[x,0,2.24*s],[.38,3.68,.16],.075,[0,0,.05])
  }
  tube(g,edge,[-50.16,0,0],.832,.587,.07)
  cyl(g,black,[-50.197,0,0],.58,.019)
  taper(g,steel,-43.46,-42.14,0,1.49,1.23)

  g=piece('Fluted barrel','barrel',84,-29,6.7)
  taper(g,steel,-43.28,-39.92,0,1.08,1.045)
  taper(g,dark,-39.92,-6.17,0,1.064,1.23)
  taper(g,steel,-6.17,5.85,0,1.26,1.47)
  for(let i=0;i<10;i++){
    const a=tau*i/10
    path(g,black,[[-39.31,.99*Math.cos(a),.99*Math.sin(a)],[-38.54,1.008*Math.cos(a),1.008*Math.sin(a)],
      [-12.6,1.12*Math.cos(a),1.12*Math.sin(a)],[-11.83,1.11*Math.cos(a),1.11*Math.sin(a)]],.106)
  }
  for(const x of [-42,-40,-6,-4.9,4.8])tube(g,edge,[x,0,0],x<-10?1.11:1.44,.86,.19)

  g=piece('Folding carry handle','furniture',100,-22.5,19.6)
  for(const s of sides){
    const z=s*.63
    path(g,dark,[[-11.96,2.96,z],[-11.92,5.39,z],[-11.36,6.03,z],[-6.87,6.03,z],[-6.49,5.46,z],[-6.54,2.96,z]],.201)
  }
  box(g,rubber,[-9.15,5.95,0],[5.42,1.14,1.95],.38)
  for(let i=0;i<12;i++)box(g,polymer,[-11.41+i*.407,5.94,0],[.126,1.19,2.01],.06)
  g=piece('Telescopic sight','sights','',10,26)
  const lens=new T.MeshStandardMaterial({name:'Coated glass',color:0x275172,roughness:.14,metalness:.66})
  for(const [a,b,r1,r2,mat] of [[-5.45,-1.6,2.04,2.04,black],[-1.6,1.27,2.04,1,dark],[1.27,15.44,1,1,black],
    [15.44,17.52,1,1.57,dark],[17.52,22.2,1.57,1.57,black],[22.2,22.76,1.56,1.49,rubber]])taper(g,mat,a,b,5.22,r1,r2)
  for(const [x,r,s] of [[-5.56,2.04,-1],[22.84,1.48,1]]){
    tube(g,dark,[x,5.22,0],r,r-.2,.42)
    cyl(g,lens,[x+s*.054,5.22,0],r-.21,.09)
    tube(g,edge,[x+s*.138,5.22,0],r-.15,r-.19,.032)
  }
  for(const [x,w,r] of [[-3.57,1.18,2.07],[16.63,.85,1.54],[19.51,1.43,1.63],[21.91,.22,1.63]]){
    taper(g,dark,x-w/2,x+w/2,5.22,r)
    knurl(g,black,x,5.22,r,w*.95,36)
  }
  box(g,dark,[8,5.22,0],[3.07,2.43,2.45],.48)
  for(const [axis,p] of [['y',[8,7.02,0]],['z',[8,5.22,1.73]],['z',[8,5.22,-1.73]]]){
    cyl(g,black,p,1.04,1.56,axis,32)
    cyl(g,steel,p,1.06,.17,axis,32)
    for(let i=0;i<20;i++){
      const a=tau*i/20,b=1.046*Math.sin(a),c=1.046*Math.cos(a)
      cyl(g,steel,[8+b,p[1]+(axis==='z'?c:0),p[2]+(axis==='y'?c:0)],.029,.91,axis,6)
    }
  }

  g=piece('Bipod yoke','furniture',22,-21,-11.8)
  box(g,dark,[-16,-4.67,0],[3.96,1.06,5.96],.22)
  for(const s of sides){
    cyl(g,black,[-16,-5.39,2.44*s],1.32,1.24,'z')
    knob(g,-16,-5.39,3.07*s,s,.68)
  }
  g=piece('Magazine shell','magazine',89,14,-15.1)
  const mag=[[7.54,-5.8],[18.82,-5.8],[18.04,-13.73],[7.05,-13.73]]
  shape(g,dark,mag,3.78,0,.178)
  for(const s of sides){
    for(const x of [8.22,9.29,14.92,16.24,17.48])box(g,black,[x,-9.93,1.87*s],[.49,6.81,.23],.107,[0,0,-.078])
    box(g,steel,[12.28,-10.33,s*1.87],[2.26,5.78,.19],.086,[0,0,-.078])
    box(g,black,[12.28,-10.33,s*1.96],[1.58,5.34,.11],.05,[0,0,-.078])
  }
  g=piece('Rear grip, left panel','furniture',109,38,-12)
  const rear=panel(40.02,46.98,-8.71,-4.99,.54)
  const gap=panel(41.11,45.53,-7.57,-5.89,.37)
  const rearGrip=(g,s)=>{
    shape(g,polymer,rear,1.59,s*.811,.124,[gap])
    for(const x of [40.56,46.35])knob(g,x,-6.9,1.61*s,s,.274)
    for(let j=0;j<11;j++)box(g,black,[41.47+j*.372,-8.57,s*.85],[.16,.38,1.55],.06)
  }
  rearGrip(g,1)
  g=piece('Rear grip, right panel','furniture',110,48,-12)
  rearGrip(g,-1)

  for(const s of sides){
    const label=s>0?'Left ':'Right '
    const legX=s>0?-12:-29
    const point=(d)=>[-16-d*.12,-5.41-d*.79,(2.53+d*.59)*s]
    const leg=(g,d,w,h,l,mat)=>box(g,mat,point(d),[w,l,h],.107,[-s*.64,0,-.119])
    g=piece(label+'bipod leg','furniture',23,legX,-17,s*5)
    leg(g,5.54,1.66,1.52,10.46,dark)
    leg(g,5.54,1.76,1.61,8.79,steel)
    for(let j=0;j<7;j++){
      const p=point(2.14+1.05*j)
      p[1]+=.52;p[2]+=s*.64
      cyl(g,black,p,.37,.14,[-s*.64+Math.PI/2,0,0],16)
    }
    leg(g,10.28,1.97,1.83,1.61,black)
    g=piece(label+'bipod extension and shoe','furniture',23,legX,-26,s*10)
    leg(g,13.36,1.09,1.11,6.51,dark)
    box(g,rubber,point(16.46),[3.84,.85,2.84],.25)
    box(g,steel,point(16.12),[2.36,.83,2.13],.137)
    g=piece(label+'bipod pivot','furniture','19, 20, 21',legX,-9,s*4)
    cyl(g,edge,[-16,-5.39,s*2.72],.41,1.54,'z')
    knob(g,-16,-5.39,s*3.49,s,.51)
    g=piece(label+'leg plunger group','furniture','24-27',legX-4,-14,s*7)
    const p=point(10.3)
    cyl(g,black,p,.238,2.46)
    coil(g,edge,p,.319,.064,1.92,6)
    cyl(g,edge,[p[0]+1.21,p[1],p[2]],.41,.27)
  }

  g=piece('Grip','furniture',16,-1,-15)
  shape(g,polymer,[[.11,-4.86],[2.34,-5.11],[2.43,-6.22],[1.61,-7.05],[-1.66,-13.63],[-4.55,-12.41],
    [-1.37,-6.04],[-2.13,-5.18]],2.61,0,.26)
  for(const s of sides){
    box(g,rubber,[-.96,-9.41,1.285*s],[1.97,5.81,.13],.056,[0,0,-.463])
    for(let i=0;i<12;i++)box(g,polymer,[.13-i*.2,-7.13-i*.41,s*1.36],[1.59,.088,.08],.033,[0,0,-.463])
  }
  box(g,black,[-3.19,-13.02,0],[3.43,.45,2.79],.181,[0,0,-.424])
  g=piece('Grip screw and washer','furniture','14, 15',-1,-23)
  cyl(g,edge,[.35,-6.89,0],.2,2.56,[0,0,-.34])
  tube(g,dark,[.06,-7.87,0],.44,.23,.15,[0,0,-.34])
  g=piece('Trigger group','controls','2-6',5.27,-10.8)
  shape(g,dark,[[3.11,-4.9],[4.16,-4.9],[4.32,-5.79],[4.67,-6.35],[5.41,-6.78],[4.46,-6.74],[3.76,-6.16]],.57,0,.06)
  cap(g,3.88,-4.63,.23,1.74)
  g=piece('Safety selector group','controls','8, 12, 13',-2,-9)
  cap(g,.41,-3.06,.39,4.54)
  box(g,steel,[-.51,-2.93,2.43],[2.07,.46,.29],.133,[0,0,-.116])
  for(let i=0;i<5;i++)box(g,dark,[-1.31+i*.22,-2.87-i*.026,2.56],[.09,.37,.12],.04)
  g=piece('Magazine catch group','controls','58-60',22,-11)
  box(g,dark,[19.13,-5.87,0],[1.03,2.16,1.21],.121,[0,0,.27])
  cap(g,19.07,-5.24,.21,4.48)
  g=piece('Magazine floor plate','magazine',91,14,-22)
  box(g,black,[12.53,-13.96,0],[11.69,.53,4.02],.137)
  g=piece('Follower','magazine',90,14,-25)
  box(g,polymer,[13.11,-6.59,0],[9.07,.55,2.97],.16)
  g=piece('Magazine spring','magazine',92,27,-21)
  const loop=[]
  for(let i=0;i<6;i++)for(const [x,z] of [[4,1.21],[-4,1.21],[-4,-1.21],[4,-1.21]])
    loop.push([12.5+x,-13.28+loop.length*.244,z])
  path(g,edge,loop,.086,false,true)

  g=piece('Sight rail','sights',113,3.5,18.3)
  box(g,black,[1.95,2.36,0],[41.36,.59,1.76],.093)
  for(let j=0;j<47;j++)box(g,dark,[-18.27+j*.88,2.82,0],[.55,.45,1.94],.084)
  g=piece('Rail screw set','sights',107,6,21.4)
  for(let j=0;j<9;j++){
    const x=-16.24+4.42*j
    cyl(g,steel,[x,2.45,0],.143,.72,'y',12)
    cyl(g,edge,[x,2.83,0],.21,.17,'y',6)
  }
  g=piece('Folding front sight','sights','62-66',-33,19)
  box(g,black,[-17.03,3.13,0],[3.68,.46,1.86],.14)
  for(const s of sides)box(g,dark,[-16.4,3.59,.66*s],[2.6,.67,.34],.128)
  cap(g,-18.23,3.58,.39,1.57)
  g=piece('Rear aperture sight','sights','67-80',32,19)
  box(g,black,[21.7,3.02,0],[3.88,.57,2.19],.149)
  tube(g,steel,[20.5,3.53,0],.69,.35,.47,'y')
  cap(g,22.91,3.54,.58,2.18)
  g=piece('Handle base and clamp','furniture','101-106',-22.5,24)
  box(g,dark,[-9.16,3,0],[6.71,.76,2.24],.14)
  for(const x of [-11.87,-6.51])cap(g,x,3.39,.37,2.36)
  for(const s of sides){
    const x=8+s*4.81
    g=piece(s<0?'Front optic ring':'Rear optic ring','sights','',8+s*18,25)
    tube(g,dark,[x,5.22,0],1.29,.99,1.34)
    box(g,black,[x,3.66,0],[2.04,1.59,2.42],.149)
    cap(g,x,3.39,.24,2.74)
  }
  g=piece('Butt pad','furniture',18,52,-1.5)
  box(g,rubber,[49.14,-1.65,0],[2.35,7.96,4.65],.31)
  for(let i=0;i<12;i++)box(g,polymer,[50.26,1.71-i*.607,0],[.21,.24,4.15],.08)
  g=piece('Monopod foot and base','furniture','95-98',44,-17)
  cyl(g,black,[43.83,-8.86,0],.81,1.73,'y')
  cyl(g,dark,[43.83,-9.79,0],1.19,.61,'y')
  g=piece('Monopod elevation collar','furniture',94,39,-17)
  tube(g,steel,[43.83,-8.24,0],1.05,.82,.52,'y')
  g=piece('Monopod screw','furniture',93,49,-17)
  cyl(g,edge,[43.83,-7.63,0],.41,3.93,'y')

  for(const s of sides){
    const left=s>0
    g=piece(left?'Upper pad screw':'Lower pad screw','furniture',17,56,-1.5+s*2.73)
    cyl(g,edge,[48.91,-1.68+s*2.32,0],.16,2.73)
    cyl(g,black,[50.25,-1.68+s*2.32,0],.32,.17,'x',6)
    g=piece(left?'Left yoke bracket':'Right yoke bracket','furniture',116,-21+s*3.6,-8.43)
    box(g,steel,[-16,-4.94,s*2.08],[2.23,1.21,.61],.13)
    g=piece(left?'Left barrel spring':'Right barrel spring','action',82,-25,2.24+s*1.19,s*2)
    coil(g,edge,[-6.66,.06,s*1.31],.316,.098,19.88,29)
    for(const x of [-17.3,3.94])cyl(g,dark,[x,0,s*1.31],.39,1.69)
    g=piece(left?'Left brake screw':'Right brake screw','barrel','86, 108',-56+s*2.15,1)
    cyl(g,dark,[-44.12,.11,s*1.74],.172,3.93,'y')
    cyl(g,steel,[-44.12,1.97,s*1.74],.311,.37,'y',6)
    g=piece(left?'Left barrel spring screws':'Right barrel spring screws','action',83,-40,1.72+s*1.4,s*2)
    for(const x of [-17.58,-16.18]){
      cyl(g,edge,[x,0,s*1.4],.185,1.29,'z')
      knob(g,x,0,s*2.04,s,.32)
    }
    g=piece(left?'Forward lock pin':'Rear lock pin','receiver',28,31+s*2.13,-9)
    cap(g,left?23.9:45.61,-2.73,.34,4.5)
    g=piece(left?'Front grip fastener':'Rear grip fastener','furniture','111, 112',43+s*2,-21)
    cap(g,left?40.56:46.35,-6.91,.179,3.29)
  }
  g=piece('Muzzle brake shims','barrel',99,-54.82,7)
  for(const x of [-42.41,-42.24,-42.07])tube(g,edge,[x,0,0],1.27,1.01,.095)
  g=piece('Barrel bumper pair','action','87, 88',.98,7)
  for(const x of [-3.6,-2.72])tube(g,rubber,[x,0,0],1.62,1.24,.69)
  g=piece('Barrel key','barrel',81,-1.98,7)
  box(g,edge,[-1.7,1.46,0],[2.75,.36,.96],.073)
  g=piece('Midlock pin','receiver',57,26,-9)
  cap(g,-1.56,-2.72,.4,4.59)
  g=piece('Main spring','action',56,37,6.6)
  coil(g,edge,[36.33,.05,0],1.41,.118,21.5,26)
  g=piece('Main spring buffer','action',29,52,6.6)
  taper(g,dark,44.75,47.92,0,1.22)
  taper(g,steel,46.54,47.12,0,1.44)
  g=piece('Carrier housing','action',30,17,6.6)
  box(g,dark,[17.73,0,0],[12.44,2.51,2.95],.4)
  taper(g,steel,22.3,24.91,0,1.53)
  for(const s of sides)box(g,edge,[16.96,.35,s*1.41],[9.42,.24,.28],.1)
  g=piece('Bolt illustration','action',50,6,6.6)
  taper(g,edge,7.26,12.55,0,1.11)
  taper(g,dark,6.16,7.46,0,1.27)
  g=piece('Bolt spring','action',114,6,1.42)
  coil(g,edge,[11.6,.05,0],.84,.094,4.65,8)
  g=piece('Bolt latch group','action','117-119',10.74,1)
  box(g,steel,[12.01,.28,-1.16],[1.91,.59,.47],.162)
  coil(g,edge,[13.66,.29,-1.16],.22,.063,1.34,6)
  g=piece('Cocking lever and spring','action','47, 48',27,1)
  cyl(g,dark,[22.53,.22,-2.41],.367,3.93,'z')
  cyl(g,steel,[22.53,.22,-4.36],.667,1.64,'z')
  coil(g,edge,[22.53,.22,-1],.436,.095,1.78,6,'z')
  g=piece('Bolt carrier pins','action',49,31,1)
  for(const x of [14.25,15.94,17.63])cap(g,x,-.33,.164,2.93)
  g=piece('Accelerator group','action','31, 32, 35, 36',19,1)
  cyl(g,dark,[19.64,-.62,.7],.17,8.71)
  coil(g,edge,[18.23,-.62,.7],.29,.059,4.51,10)
  box(g,steel,[23.17,-.82,.7],[1.32,1.32,.53],.146)
  g=piece('Transfer bar group','controls','7, 9-11',-28,-6)
  box(g,steel,[9.13,-3.79,0],[14.71,.34,.43],.079)
  coil(g,edge,[14.08,-3.35,0],.23,.06,3.84,8)
  g=piece('Sear housing group','controls','37-42',-8,-8.79)
  box(g,dark,[19.53,-2.78,0],[3.17,1.37,1.29],.192)
  cap(g,19.19,-2.79,.21,1.76)
  coil(g,edge,[21.94,-2.88,0],.29,.056,1.88,5)
  g=piece('Cam pin group','action','33, 34',-8,1.24)
  cap(g,11.24,.11,.27,2.76)
  for(const x of [10.01,12.46])cap(g,x,.11,.147,1.78)
  g=piece('Ejector and extractor group','action','51-55',-1,1.24)
  for(const s of sides){
    box(g,dark,[7.81,.48*s,.8],[1.49,.39,.42],.096)
    coil(g,edge,[9.96,.48*s,.8],.182,.052,2.93,7)
  }
  g=piece('Pin and extension group','action','43-46',43,1)
  cyl(g,steel,[16.05,0,0],.163,12.43)
  coil(g,silver,[18.6,0,0],.31,.063,5.37,13)
  for(const [part,x,y,z] of positions){
    const center=new T.Box3().setFromObject(part).getCenter(new T.Vector3())
    part.userData.offset.set(x,y,z).sub(center)
  }
}
