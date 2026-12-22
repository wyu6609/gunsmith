import { portrait } from './m1911.js'

export const sources = [
  {title:'Magnum Research · Mark XIX studio profiles',url:'https://www.magnumresearch.com/pistol-revolver-rifle-photos/'},
  {title:'Magnum Research · Mark XIX, illustrated groups, p. 8',url:'https://www.magnumresearch.com/PDF/DE-Manual.pdf#page=8'},
  {title:'Magnum Research · Mark XIX, component plates, p. 9',url:'https://www.magnumresearch.com/PDF/DE-Manual.pdf#page=9'}
]
export const info = {
  variant:'Mark XIX',
  description:'A high angular barrel rib, a broad rear slide and a deep rubber grip give the Mark XIX its distinctive silhouette. This classic profile pairs a continuous rib with a satin black finish.',
  coverage:'The lettered callouts follow the .50 AE illustrations. The two recoil units use the R-series labels. The magazine and grip illustrations expand on A2 and A1 with stylized details. The bolt and hammer remain grouped and inner contours are simplified.'
}
export const landmarks = [[4,1,'Front sight'],[2,1,'Barrel',-24,3],[5,1,'Rear sight'],[1,-1,'Frame',-27,-9],[6,-1,'Trigger',-1,-18],[7,-1,'Grip']]
export function build(k) {
  const {m,shape,path,cyl,tube,box,coil}=k
  const {add,layout,span,pin,spring,sight,serrate,check,muzzle,mag,etch}=portrait(k)
  const f=add('F1','Frame','receiver',-6,-26)
  // Bevelled upper casting with a hollow silhouette visible beneath the wrap.
  shape(f,m.dark,[[-37.41,-6.53],[38.4,-6.53],[40.13,-9.31],[41.55,-10.68],[45.44,-11.83],[46.26,-12.96],[45.98,-14.08],[43.16,-14.22],[40.6,-13.8],[38.08,-14.23],[36.73,-15.94],[36.25,-18.13],[36.96,-22.64],[43.72,-49.3],[21.88,-49.3],[14.36,-28.43],[13.04,-26.73],[10.73,-26.13],[7.26,-25.64],[7.15,-15.31],[5.61,-14.32],[-8.3,-14.32],[-10.43,-13.83],[-12.85,-12.72],[-15.93,-12.34],[-32.81,-12.34],[-36.28,-11.47],[-37.41,-10.18]],11.35,0,.43,[
    [[15.06,-16.08],[30.22,-16.08],[32.02,-17.65],[40.61,-46.74],[24.21,-46.74],[14.46,-21.99]]
  ])
  shape(f,m.dark,[[-13.82,-12.27],[-12.55,-14.81],[-13.67,-22.61],[-13.28,-24.87],[-10.53,-25.97],[10.61,-25.87],[9.73,-24.1],[-7.13,-24.1],[-10.01,-23.28],[-10.65,-21.27],[-9.71,-15.75],[-8.29,-14.48],[6.86,-14.48],[7.41,-11.87]],6.13,0,.26)
  for(const s of [-1,1]){
    box(f,m.black,[-.19,-6.53,s*5.78],[74.7,.42,.43],.1)
    shape(f,m.black,[[-35.75,-8],[-15.49,-8],[-13.94,-10.85],[-32.98,-10.85],[-35.88,-10.18]],.13,5.73*s,.05)
    path(f,m.steel,[[-35.04,-10.5,5.84*s],[-32.91,-11.14,5.84*s],[-13.71,-11.14,5.84*s]],.069)
  }
  for(let i=0;i<6;i++)box(f,m.steel,[-12.92-i*.15,-16.12-i*1.19,0],[.49,.37,5.97],.13)
  const b=add('B1','Barrel assembly','barrel',-58,28)
  // The angular nose narrows into a rounded shoulder ahead of the slide.
  span(b,m.dark,-52,-4.9,[[-5.05,-2.23],[-5.05,2.84],[-4.84,3.18],[-3.16,5.62],[-2.84,5.92],[2.84,5.92],[3.16,5.62],[4.84,3.18],[5.05,2.84],[5.05,-2.23],[3.2,-3.56],[-3.2,-3.56]])
  cyl(b,m.steel,[1.25,.74,0],5.1,12.45,'x',48)
  tube(b,m.dark,[6.95,.74,0],5.25,4.95,.75,'x',48)
  span(b,m.dark,-51.99,-37.32,[[-5.01,-2.18],[-4.98,-3.49],[-3.94,-5.91],[-2.37,-6.69],[2.37,-6.69],[3.94,-5.91],[4.98,-3.49],[5.01,-2.18]])
  // A continuous, ridged top line distinguishes this treatment from a slotted rail.
  span(b,m.dark,-51.99,-5.12,[[-2.93,5.53],[-3.25,6.01],[-3.37,6.46],[-3.1,6.84],[3.1,6.84],[3.37,6.46],[3.25,6.01],[2.93,5.53]])
  for(let i=-3;i<=3;i++)box(b,m.black,[-25.69,6.87,.72*i],[40.95,.12,.19],.05)
  for(const s of [-1,1]){
    path(b,m.steel,[[-51.92,2.95,s*5.03],[-5.1,2.95,s*5.03]],.067)
    path(b,m.black,[[-51.87,5.5,s*3.23],[-5.14,5.5,s*3.23]],.085)
    path(b,m.steel,[[-51.92,-2.24,s*5.03],[-37.27,-2.24,s*5.03]],.078)
    shape(b,m.black,[[-51.92,-.76],[-41.42,-.76],[-39,-1.23],[-38.12,-2.04],[-51.92,-2.04]],.14,5.04*s,.063)
    etch(b,m.edge,s>0?' .50 AE':'MAGNUM RESEARCH',s>0?-46.9:-11,1.91,s*5.083,.32)
  }
  muzzle(b,-52.05,.75,4.15,m.dark)
  cyl(b,m.black,[-52.09,-4.66,0],1.54,.17,'x',28)
  tube(b,m.steel,[-52.21,-4.66,0],1.21,.94,.19)
  const slide=add('S1','Slide','receiver',27,27)
  span(slide,m.dark,7.54,35.88,[[-6.8,-5.97],[-6.8,.83],[-6.62,1.31],[-5.84,2.97],[-4.81,4.56],[-3.13,5.74],[3.13,5.74],[4.81,4.56],[5.84,2.97],[6.62,1.31],[6.8,.83],[6.8,-5.97]])
  shape(slide,m.dark,[[35.24,-5.72],[38.07,-5.72],[39.55,-4.72],[39.13,-3.7],[38.59,-1.8],[38.66,.11],[39.39,2.69],[39.2,3.81],[37.24,5.36],[35.24,5.36]],10.74,0,.46)
  box(slide,m.dark,[22.24,5.64,0],[29.39,.42,5.21],.17)
  for(const s of [-1,1]){
    shape(slide,m.dark,[[-37.09,-5.74],[-36.81,-2.07],[-36.1,-1.08],[-34.82,-.65],[-.77,-.65],[1.05,-.37],[2.06,.54],[2.85,1.92],[4.13,2.98],[5.94,3.23],[8.01,3.23],[9,-5.74]],1.73,5.82*s,.23)
    shape(slide,m.dark,[[34,-5.72],[38.28,-5.72],[39.48,-4.91],[38.72,-3.03],[38.64,-.65],[39.07,1.1],[37.15,2.84],[34.55,3.06]],1.5,6*s,.19)
    box(slide,m.black,[-.23,-5.94,s*6.38],[72.68,.44,.81],.14)
    path(slide,m.steel,[[-36.13,-1.15,s*6.72],[-34.77,-.62,s*6.72],[-.69,-.62,s*6.72],[1.03,-.29,s*6.72],[2.02,.54,s*6.72],[2.88,1.95,s*6.72],[4.15,3.03,s*6.72],[6,3.24,s*6.72],[7.84,3.24,s*6.72]],.076,false,true)
    cyl(slide,m.red,[31.21,-4.06,s*6.91],.67,.25,'z')
    etch(slide,m.edge,s>0?'DESERT EAGLE    PISTOL':'MAGNUM RESEARCH INC.',s>0?-32.8:1.7,-2.17,s*6.72,.285)
  }
  serrate(slide,14.6,-1.95,6.83,1.23,11,5.87,-.28,m.black)
  const fs=add('B2','Front sight','sights',-84,42)
  shape(fs,m.black,[[-51.54,6.33],[-50.72,8.35],[-49.39,9.21],[-46.59,9.21],[-46.27,6.27]],1.71,0,.15)
  sight(add('S15','Rear sight','sights',52,43),34.71,5.81,7.9,false)
  const trigger=add('T4','Trigger','controls',-58,-20)
  shape(trigger,m.steel,[[-2.31,-13.61],[4.62,-13.24],[5.37,-16.41],[4.04,-20.66],[.62,-22.9],[-2.67,-23.09],[-.98,-21.67],[.72,-19.53],[.76,-17.41]],4.33,0,.29)
  const grip=add('A1','Rubber grip panels','furniture',-75,-41,8)
  for(const side of [-1,1]){
    shape(grip,m.rubber,[[11.45,-15.04],[32.72,-14.84],[35.03,-15.81],[36.51,-18.23],[37.49,-22.45],[41.43,-31.1],[44.04,-38.04],[45.58,-45.8],[45.37,-48.17],[44.39,-49.6],[20.63,-49.6],[14.04,-27.72],[11.85,-25.99],[13.44,-23.94],[13.06,-20.64],[10.22,-19.63]],2.71,6.87*side,.72)
    const pt=(x,y)=>[16.62+x+.292*y,-17.56-y]
    shape(grip,m.polymer,[pt(-.44,.35),pt(15.42,.35),pt(16.83,2.11),pt(16.83,29.38),pt(1.17,29.38),pt(-.44,27.18)],.44,8.31*side,.18)
    check(grip,m.rubber,pt,16.18,28.32,8.58*side,.97)
    cyl(grip,m.rubber,[29.6,-32.6,8.67*side],4.36,.25,'z',48)
    tube(grip,m.steel,[29.6,-32.6,8.83*side],4.01,3.74,.11,'z',48)
    for(const d of [-1,1])for(let i=0;i<3;i++)path(grip,m.steel,[[29.6,-32.36-i*.86,side*8.91],[29.6+d*(2.83-i*.37),-31.08-i*.81,side*8.91]],.21)
  }
  // Rounded backstrap and three scallops on the front of the rubber wrap.
  shape(grip,m.rubber,[[33.35,-15.88],[35.16,-16.84],[36.36,-18.05],[37.01,-20.35],[37.74,-23.1],[40.21,-28.26],[42.57,-33.13],[44.18,-37.24],[45.41,-41.86],[46.43,-46.36],[46.57,-48.69],[45.77,-49.69],[42.04,-49.48]],13.74,0,.59)
  const scallops=[[11.21,-25.65],[10.72,-26.53],[11.16,-27.17],[12.43,-28.09],[13.42,-29.49],[13.81,-31.14],[13.29,-32.44],[12.07,-33.66],[12.26,-34.58],[13.28,-35.04],[14.71,-35.74],[15.88,-37.26],[16.3,-39.19],[15.61,-40.58],[14.63,-41.51],[14.83,-42.52],[16.26,-42.95],[17.73,-43.59],[18.86,-45.16],[19.14,-46.87],[18.78,-48.58],[19.33,-49.36],[23.82,-49.37],[16.13,-25.69]]
  shape(grip,m.rubber,scallops,13.11,0,.68)
  for(const s of [-1,1]){
    path(grip,m.polymer,scallops.slice(0,22).map(([x,y])=>[x+.53,y,s*6.5]),.176,false,true)
    path(grip,m.black,[[14.46,-25.28,s*8.11],[15.99,-29.56,s*8.11],[20.94,-46.75,s*8.11],[22.71,-48.3,s*8.11],[41.53,-48.3,s*8.11]],.14,false,true)
  }
  const magBody=add('A2','Magazine body','magazine',-25,-46)
  mag(magBody,[16,-12],[31.58,-49.78],9.17,9.16,false)
  for(const s of [-1,1]){
    path(magBody,m.steel,[[10.08,-15.7,s*4.61],[15.55,-29.23,s*4.61],[23.28,-48.45,s*4.61]],.13)
    path(magBody,m.steel,[[23.12,-16.45,s*4.61],[29.15,-31.17,s*4.61],[36.69,-48.45,s*4.61]],.13)
    box(magBody,m.steel,[31.56,-49.48,4.7*s],[19.39,.64,.82],.17)
    box(magBody,m.black,[14.74,-19.27,4.67*s],[3,1.61,.22],.08)
    etch(magBody,m.edge,' .50 AE',s>0?27.1:33.1,-46.09,4.64*s,.24)
  }
  const rec=add('R5','Recoil spring plate','action',-40,7)
  box(rec,m.steel,[1.23,-5.13,0],[1.41,3.51,7.81],.34)
  for(const side of [-1,1]){
    tube(rec,m.dark,[.49,-5.13,side*1.92],1.46,.84,.28)
    cyl(rec,m.black,[.44,-5.13,side*1.92],.87,.18)
  }
  const bolt=add('B3','Bolt assembly','action',5,9)
  cyl(bolt,m.steel,[15,0,0],2.45,11.21)
  cyl(bolt,m.dark,[8.71,0,0],2.83,2.68)
  cyl(bolt,m.edge,[5.41,0,0],2.18,3.91)
  tube(bolt,m.silver,[3.47,0,0],2.19,1.71,.59)
  for(let i=0;i<4;i++)box(bolt,m.steel,[5.77,Math.cos(i*Math.PI/2)*2.07,Math.sin(i*Math.PI/2)*2.07],[2.37,1.67,1.69],.19)
  const hammer=add('H1','Hammer assembly','action',62,18)
  shape(hammer,m.dark,[[32,-9],[37.61,-2.31],[38.28,.92],[39.66,2.77],[41.83,3.51],[44.31,2.83],[45.44,1.98],[45.24,1.07],[42.39,-.86],[40.65,-3.36],[40.07,-8.22],[35.31,-14.01],[32.13,-13.46]],4.27,0,.38)
  for(let i=0;i<6;i++)box(hammer,m.steel,[41.11+i*.69,3.94-i*.24,0],[.39,.44,4.18],.09,[0,0,-.32])
  box(hammer,m.steel,[31.36,-12.26,0],[9.08,6.44,6.42],1.05)
  cyl(hammer,m.edge,[34.14,-9.73,0],1.46,7,'z')
  coil(hammer,m.edge,[33,-22.07,0],1.29,.26,11.59,11,'y')
  for(const s of [-1,1]){
    const side=s===1?'Left':'Right'
    const pivot=add(s===1?'S5':'S6',side+' safety','controls',s*73,12,s*8)
    cyl(pivot,m.steel,[35.67,-1.6,6.91*s],2.93,1.24,'z')
    const safety=add(s===1?'S14':'S13',side+' safety lever','controls',s*86,12,s*10)
    shape(safety,m.black,[[28.48,.88],[35.91,.34],[37.67,-1.55],[36.38,-3.27],[26.25,-2.74],[25.91,-1.31]],1.82,8.08*s,.32)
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
  cyl(latch,m.black,[-8.3,-9.42,6],2.36,1.45,'z')
  box(latch,m.black,[-5.85,-9.85,6.76],[8.06,2.51,1.39],.34,[0,0,-.27])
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
  shape(catchG,m.black,[[-.5,-9.1],[8.51,-9.1],[13.44,-6.9],[21.47,-6.9],[21.73,-10.34],[15.35,-11.86],[0,-11.86]],1.08,6.36,.37)
  for(let i=0;i<3;i++)box(catchG,m.steel,[17.12,-7.77-i*.87,7.18],[7.72,.4,1.29],.1)
  const bar=add('T2','Trigger bar','controls',53,-59)
  shape(bar,m.steel,[[0,-11],[16,-11],[19,-12],[28,-12],[30,-10],[31,-14],[19,-15],[0,-13]],1,-5.52,.24)
  pin('T3','Trigger rod pin','controls',[3.46,-11.92,0],[82,-57],.76,12.28)
  spring('T5','Trigger spring',[3.46,-11.92,0],[98,-57],1.31,4.78,'z',5)
  // A2 is a single callout in the .50 AE plate. Keep its extra display
  // layers under that parent reference instead of borrowing .44 part IDs.
  const follower=add('A2','Magazine follower','magazine',-27,-19)
  shape(follower,m.polymer,[[20,-32.32],[21.82,-31.43],[35.17,-31.37],[35.72,-34.28],[33.96,-35.27],[31.23,-34.01],[22.52,-34.18]],6.68,0,.32)
  box(follower,m.black,[27.84,-31.36,-1.14],[12.16,1.51,2.56],.59)
  for(const s of [-1,1])path(follower,m.steel,[[22.62,-32.63,s*3.36],[33.65,-32.63,s*3.36]],.088)
  const springArt=add('A2','Magazine spring','magazine',-52,-50)
  // Rounded loop motif. Spacing is enlarged for legibility in the gallery.
  const soft=v=>Math.sign(v)*Math.abs(v)**.52
  const ribbon=Array.from({length:169},(_,i)=>{
    const t=i/168,angle=t*Math.PI*12
    return [27.12+t*4.54+6.41*soft(Math.cos(angle)),-34.01-t*14.22,3.37*soft(Math.sin(angle))]
  })
  path(springArt,m.edge,ribbon,.24)
  const insert=add('A2','Magazine insert','magazine',-29,-63)
  box(insert,m.steel,[31.44,-48.94,0],[16.96,1.05,8.13],.31)
  box(insert,m.dark,[31.74,-48.16,0],[11.97,.67,6.78],.32)
  cyl(insert,m.black,[31.27,-49.64,0],1.44,.69,'y')
  const base=add('A2','Magazine floor plate','magazine',-28,-70)
  shape(base,m.black,[[18.77,-49.86],[42.48,-49.86],[42.13,-51.17],[40.29,-52.04],[20.42,-52.04],[18.33,-51.08]],12.43,0,.44)
  box(base,m.polymer,[30.81,-52.15,0],[19.75,.43,10.22],.15)
  tube(base,m.steel,[31.21,-52.39,0],1.54,1.17,.23,'y')
  cyl(base,m.black,[31.21,-52.41,0],1.14,.12,'y')
  for(let i=0;i<4;i++)box(base,m.rubber,[23.44+i*1.52,-52.39,0],[.61,.18,7.3],.08)
  const screw=add('A1','Grip screw','furniture',-94,-60,8)
  cyl(screw,m.black,[44.59,-49.88,0],1.59,.58,'y')
  tube(screw,m.steel,[44.59,-50.18,0],1.39,1.16,.18,'y')
  cyl(screw,m.dark,[44.59,-50.24,0],.93,.15,'y',6)
  cyl(screw,m.steel,[44.59,-48.38,0],.72,2.55,'y')
  // Mirrored display rows keep paired pieces individually selectable.
  for(const s of [1,-1]){
    const side=s===1?'Left':'Right',z=s*1.92, x=s===1?-77:74
    const rod=add('R2',side+' recoil guide rod','action',x,7,s*3)
    cyl(rod,m.dark,[-18,-5.13,z],.71,38.39)
    cyl(rod,m.steel,[-36.59,-5.13,z],1.67,1.01)
    cyl(rod,m.edge,[-37.12,-5.13,z],1.13,.19)
    const inner=add('R3',side+' inner recoil spring','action',x,1,s*3)
    coil(inner,m.steel,[-18,-5.13,z],.99,.15,35.23,18)
    const outer=add('R4',side+' outer recoil spring','action',x,-5,s*3)
    coil(outer,m.edge,[-18,-5.13,z],1.41,.19,35.46,25)
    const ring=add('R6',side+' retaining ring','action',x+s*-25,1,s*3)
    const arc=Array.from({length:27},(_,i)=>{
      const a=.58+i*(Math.PI*2-1.16)/26
      return [2.06,-5.13+1.24*Math.cos(a),z+1.24*Math.sin(a)]
    })
    path(ring,m.dark,arc,.3)
    for(const at of [arc[0],arc.at(-1)])cyl(ring,m.steel,at,.38,.58)
  }
  layout()
}
