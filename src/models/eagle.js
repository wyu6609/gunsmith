import { portrait } from './m1911.js'

export const sources = [
  {title:'Magnum Research · Mark XIX, illustrated groups, p. 8',url:'https://www.magnumresearch.com/PDF/DE-Manual.pdf#page=8'},
  {title:'Magnum Research · Mark XIX, component plates, p. 9',url:'https://www.magnumresearch.com/PDF/DE-Manual.pdf#page=9'}
]
export const info = {
  variant:'Mark XIX',
  description:'A high angular barrel rib, a broad rear slide and a deep rubber grip give the Mark XIX its distinctive silhouette. The illustration uses contrasting satin and dark finishes.',
  coverage:'The lettered callouts follow the .50 AE illustrations. The magazine, bolt, hammer and paired recoil springs each read as one unit. Fine internal surfaces and captive hardware are simplified.'
}
export const landmarks = [[4,1,'Front sight'],[2,1,'Barrel',-24,3],[5,1,'Rear sight'],[1,-1,'Frame',-27,-9],[6,-1,'Trigger',-1,-18],[7,-1,'Grip']]
export function build(k) {
  const {m,shape,path,cyl,tube,box,coil}=k
  const {add,layout,span,pin,spring,sight,serrate,check,muzzle,mag,etch}=portrait(k)
  const f=add('F1','Frame','receiver',-6,-26)
  shape(f,m.edge,[[-37.48,-6.46],[39.4,-6.46],[42.03,-10.99],[45.16,-12.21],[45.07,-13.19],[43.42,-13.95],[39.8,-14.21],[37.3,-15.4],[36.3,-18.4],[38.8,-26.73],[45.75,-49.83],[20.75,-49.87],[14,-28.47],[10.67,-25.94],[6.67,-25.64],[6.87,-14.19],[-9.84,-14.12],[-13.27,-12.42],[-36.07,-12.42],[-37.52,-11.84]],11.35,0,.41)
  shape(f,m.edge,[[-13.82,-12.27],[-12.55,-14.81],[-13.67,-22.61],[-13.28,-24.87],[-10.53,-25.97],[10.61,-25.87],[9.73,-24.1],[-7.13,-24.1],[-10.01,-23.28],[-10.65,-21.27],[-9.71,-15.75],[-8.29,-14.48],[6.86,-14.48],[7.41,-11.87]],6.13,0,.26)
  for(const s of [-1,1]){
    box(f,m.dark,[-.19,-6.53,s*5.78],[74.7,.42,.43],.1)
    shape(f,m.steel,[[-35.75,-8],[-15.49,-8],[-13.94,-10.85],[-32.98,-10.85],[-35.88,-10.18]],.13,5.73*s,.05)
    path(f,m.silver,[[-35.04,-10.5,5.84*s],[-32.91,-11.14,5.84*s],[-13.71,-11.14,5.84*s]],.069)
  }
  for(let i=0;i<6;i++)box(f,m.steel,[-12.92-i*.15,-16.12-i*1.19,0],[.49,.37,5.97],.13)
  const b=add('B1','Barrel assembly','barrel',-58,28)
  span(b,m.edge,-52,7.36,[[-5.03,-2.34],[-5.03,2.97],[-2.94,5.52],[-2.94,6.57],[2.94,6.57],[2.94,5.52],[5.03,2.97],[5.03,-2.34],[3.47,-3.67],[-3.47,-3.67]])
  span(b,m.steel,-52,-37.25,[[-5.03,-2.31],[-4.07,-5.47],[-2.09,-6.77],[2.09,-6.77],[4.07,-5.47],[5.03,-2.31]])
  box(b,m.steel,[-24.15,6.28,0],[55.76,1.11,6.48],.25)
  for(let i=0;i<13;i++){
    const x=-44.24+i*3.84
    span(b,m.edge,x-1.24,x+1.24,[[-2.49,6.32],[-3.89,7.23],[-3.51,7.99],[3.51,7.99],[3.89,7.23],[2.49,6.32]])
  }
  for(const s of [-1,1]){
    path(b,m.silver,[[-51.8,3.02,s*5.05],[6.91,3.02,s*5.05]],.078)
    path(b,m.steel,[[-50.8,5.35,s*3.09],[6.81,5.35,s*3.09]],.081)
    etch(b,m.steel,s>0?' .50 AE':'MAGNUM RESEARCH',s>0?-46.9:1.7,1.91,s*5.058,.32)
  }
  muzzle(b,-52.05,.75,4.15,m.edge)
  cyl(b,m.dark,[-52.09,-4.66,0],1.54,.17,'x',28)
  tube(b,m.silver,[-52.21,-4.66,0],1.21,.94,.19)
  const slide=add('S1','Slide','receiver',27,27)
  span(slide,m.edge,7.54,39.11,[[-6.8,-5.97],[-6.8,1.24],[-5.48,3.44],[-3.58,5.54],[3.58,5.54],[5.48,3.44],[6.8,1.24],[6.8,-5.97]])
  box(slide,m.steel,[23.18,5.58,0],[31.2,.69,6.67],.22)
  for(const s of [-1,1]){
    shape(slide,m.edge,[[-37.2,-5.88],[-36.88,-1.83],[-35.91,-.79],[7.91,-.79],[9,-5.88]],1.73,5.82*s,.18)
    box(slide,m.dark,[-.3,-5.91,s*6.38],[72.71,.47,.81],.15)
    path(slide,m.silver,[[-36.47,-.74,s*6.78],[7.84,-.74,s*6.78]],.071)
    cyl(slide,m.red,[31.21,-1.91,s*6.91],.79,.19,'z')
    etch(slide,m.steel,s>0?'DESERT EAGLE    PISTOL':'MAGNUM RESEARCH INC.',s>0?-32.8:1.7,-2.17,s*6.72,.285)
  }
  serrate(slide,15.41,-1.94,6.83,1.34,11,6.36,-.24,m.steel)
  const fs=add('B2','Front sight','sights',-84,42)
  shape(fs,m.black,[[-51.54,6.33],[-50.72,8.35],[-49.39,9.21],[-46.59,9.21],[-46.27,6.27]],1.71,0,.15)
  sight(add('S15','Rear sight','sights',52,43),34.71,5.81,7.9,false)
  const trigger=add('T4','Trigger','controls',-58,-20)
  shape(trigger,m.black,[[-2.31,-13.61],[4.62,-13.24],[5.37,-16.41],[4.04,-20.66],[.62,-22.9],[-2.67,-23.09],[-.98,-21.67],[.72,-19.53],[.76,-17.41]],4.33,0,.29)
  const grip=add('A1','Rubber grip panels','furniture',-75,-41,8)
  for(const side of [-1,1]){
    shape(grip,m.rubber,[[11.45,-15.04],[33.61,-14.84],[36.71,-18.28],[37.16,-22.21],[45.49,-48],[44.39,-49.6],[20.63,-49.6],[14.04,-27.72],[11.85,-25.99],[13.44,-23.94],[13.06,-20.64],[10.22,-19.63]],2.71,6.87*side,.72)
    const pt=(x,y)=>[16.62+x+.292*y,-17.56-y]
    shape(grip,m.polymer,[pt(-.44,.35),pt(15.42,.35),pt(16.83,2.11),pt(16.83,29.38),pt(1.17,29.38),pt(-.44,27.18)],.44,8.31*side,.18)
    check(grip,m.rubber,pt,16.18,28.32,8.58*side,.97)
    cyl(grip,m.rubber,[29.6,-32.6,8.67*side],4.36,.25,'z',48)
    tube(grip,m.steel,[29.6,-32.6,8.83*side],4.01,3.74,.11,'z',48)
    for(const d of [-1,1])for(let i=0;i<3;i++)path(grip,m.steel,[[29.6,-32.36-i*.86,side*8.91],[29.6+d*(2.83-i*.37),-31.08-i*.81,side*8.91]],.21)
  }
  shape(grip,m.rubber,[[33.44,-15.8],[36.64,-17.81],[38.46,-24.29],[46.57,-48.69],[45.77,-49.69],[42.04,-49.48]],13.74,0,.59)
  const magBody=add('A2','Magazine','magazine',-25,-46)
  mag(magBody,[16,-12],[31.58,-49.78],9.17,9.16)
  const rec=add('R1','Twin recoil spring assembly','action',-69,7)
  for(const side of [-1,1]){
    cyl(rec,m.dark,[-18,-5.13,side*1.92],.71,38.39)
    coil(rec,m.edge,[-18,-5.13,side*1.92],1.41,.19,35.46,25)
    cyl(rec,m.steel,[-36.59,-5.13,side*1.92],1.67,1.01)
  }
  box(rec,m.steel,[1.23,-5.13,0],[1.41,3.51,7.81],.34)
  const bolt=add('B3','Bolt assembly','action',5,9)
  cyl(bolt,m.steel,[15,0,0],2.45,11.21)
  cyl(bolt,m.dark,[8.71,0,0],2.83,2.68)
  cyl(bolt,m.edge,[5.41,0,0],2.18,3.91)
  tube(bolt,m.silver,[3.47,0,0],2.19,1.71,.59)
  for(let i=0;i<4;i++)box(bolt,m.steel,[5.77,Math.cos(i*Math.PI/2)*2.07,Math.sin(i*Math.PI/2)*2.07],[2.37,1.67,1.69],.19)
  const hammer=add('H1','Hammer assembly','action',62,18)
  shape(hammer,m.dark,[[32,-9],[39.7,.08],[42.13,.91],[44.32,.25],[44.71,-1.64],[41.33,-2.62],[39.38,-9],[35.33,-14.01],[32.13,-13.46]],4.27,0,.4)
  box(hammer,m.steel,[31.36,-12.26,0],[9.08,6.44,6.42],1.05)
  cyl(hammer,m.edge,[34.14,-9.73,0],1.46,7,'z')
  coil(hammer,m.edge,[33,-22.07,0],1.29,.26,11.59,11,'y')
  for(const s of [-1,1]){
    const side=s===1?'Left':'Right'
    const pivot=add(s===1?'S5':'S6',side+' safety','controls',s*73,12,s*8)
    cyl(pivot,m.steel,[35.67,-1.6,6.91*s],2.93,1.24,'z')
    const safety=add(s===1?'S14':'S13',side+' safety lever','controls',s*86,12,s*10)
    shape(safety,m.dark,[[28.48,.88],[35.91,.34],[37.67,-1.55],[36.38,-3.27],[26.25,-2.74],[25.91,-1.31]],1.82,8.08*s,.32)
    for(let i=0;i<7;i++)box(safety,m.steel,[27.02+i*.86,-1.48,9.11*s],[.33,2.32,.26],.11)
    const screw=add('S7',side+' safety screw','controls',s*99,12,s*8)
    cyl(screw,m.black,[35.63,-1.57,9.12*s],1.17,.36,'z')
    cyl(screw,m.edge,[35.63,-1.57,9.34*s],.74,.11,'z',6)
    const leaf=add('S8',side+' safety leaf spring','action',s*93,21,s*8)
    path(leaf,m.edge,[[33,-2,5.3*s],[32,-1.44,5.48*s],[29,-1.36,5.48*s],[28,-2,5.3*s]],.22,false,true)
  }
  pin('S2','Bolt guide pin','action',[14,.05,0],[25,8],.86,6.71,'y')
  pin('S3','Firing pin','action',[25,0,0],[40,12],.67,16,'x')
  pin('S4','Bolt stabilizer guide pin','action',[24,-2,0],[27,18],.69,5.22)
  spring('S9','Firing pin spring',[25,0,0],[38,3],1.04,9)
  spring('S10','Bolt stabilizer spring',[25,-1.7,0],[84,36],1,7)
  const stop=add('S11','Firing pin stop','action',95,36)
  box(stop,m.dark,[38,0,0],[1.38,6.17,4.21],.33)
  pin('S12','Bolt stabilizer pin','action',[19,-3,0],[62,38],.75,6.11,'x')
  const latch=add('F2','Barrel lock','controls',-46,4)
  cyl(latch,m.dark,[-8.3,-9.42,6],2.36,1.45,'z')
  box(latch,m.dark,[-5.85,-9.85,6.76],[8.06,2.51,1.39],.34,[0,0,-.27])
  for(let i=0;i<4;i++)box(latch,m.steel,[-5.23+i*.76,-9.99-i*.2,7.46],[.34,1.82,.27],.06,[0,0,-.27])
  pin('F3','Barrel lock pin','controls',[-8.3,-9.42,0],[-54,-6],.97,12.7)
  spring('F4','Barrel lock spring',[-8.3,-9.42,0],[-67,-6],.97,5.16,'z')
  const release=add('F5','Magazine catch','controls',-67,-19)
  cyl(release,m.dark,[10.15,-21.81,0],2.49,13.73,'z')
  cyl(release,m.steel,[10.15,-21.81,7.11],1.91,.98,'z')
  for(let i=-2;i<=2;i++)box(release,m.black,[10.15,-21.81+i*.54,7.63],[2.71,.26,.12],.036)
  pin('F6','Magazine catch pin','controls',[10.15,-21.81,0],[-80,-19],.56,5.8,'y')
  spring('F7','Magazine catch spring',[10.15,-21.81,0],[-94,-19],.81,4.67,'z')
  pin('F8','Hammer bar pin','action',[34.19,-9.58,0],[76,-15],1.14,11.71)
  pin('F9','Sear pin','action',[29.4,-11.08,0],[87,-15],.95,11.78)
  spring('F10','Slide catch spring',[17,-10,0],[18,-60],1.17,6.84)
  const catchG=add('F11','Slide catch assembly','controls',3,-65)
  shape(catchG,m.dark,[[-.5,-9.1],[8.51,-9.1],[13.44,-6.9],[21.47,-6.9],[21.73,-10.34],[15.35,-11.86],[0,-11.86]],1.08,6.36,.37)
  for(let i=0;i<3;i++)box(catchG,m.steel,[17.12,-7.77-i*.87,7.18],[7.72,.4,1.29],.1)
  const bar=add('T2','Trigger bar','controls',53,-59)
  shape(bar,m.steel,[[0,-11],[16,-11],[19,-12],[28,-12],[30,-10],[31,-14],[19,-15],[0,-13]],1,-5.52,.24)
  pin('T3','Trigger rod pin','controls',[3.46,-11.92,0],[82,-57],.76,12.28)
  spring('T5','Trigger spring',[3.46,-11.92,0],[98,-57],1.31,4.78,'z',5)
  layout()
}
