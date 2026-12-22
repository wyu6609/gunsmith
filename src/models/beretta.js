import { portrait } from './m1911.js'

export const sources = [
  {title:'Beretta · 92 FS profile',url:'https://www.beretta.com/en/product/92-fs-P0048'},
  {title:'BerettaWEB · Standard 92FS exploded illustration',url:'https://berettaweb.com/sezionati/B%20sez%2092FS.htm'}
]
export const info = {
  variant:'92FS',
  description:'The open slide exposes a long section of the barrel. A hooked trigger guard, bilateral safety levers and medallion grips distinguish the standard 92FS.',
  coverage:'Based on the standard 92FS illustration. The front sight and locking details are simplified. The magazine, safety levers and some small controls are shown as groups. Alternate catalog versions are excluded.'
}
export const landmarks = [[4,1,'Front sight'],[2,1,'Barrel',-20,1],[5,1,'Rear sight'],[1,-1,'Frame',-24,-9],[6,-1,'Trigger',-5,-20],[7,-1,'Left grip']]

export function build(k) {
  const {m,shape,path,cyl,tube,box,coil}=k
  const {add,layout,span,pin,spring,sight,serrate,check,fastener,muzzle,mag,etch}=portrait(k)
  const f=add('','Frame','receiver',-6,-29)
  shape(f,m.dark,[[-40,-5.36],[37,-5.36],[41,-9.19],[44.93,-10.7],[44.9,-12.7],[41,-12.98],[36.2,-14.33],[33.6,-16.3],[33.8,-20.6],[40.36,-43.78],[42.74,-54.48],[16.29,-54.48],[15.36,-52.4],[10.1,-31.64],[7.43,-28.38],[4,-27.56],[1.07,-26.6],[1.36,-13.24],[-13.15,-12.84],[-20.1,-11.47],[-39,-10.72]],10.49,0,.43)
  shape(f,m.dark,[[-13,-12],[-17.4,-14.6],[-18.61,-14.6],[-20.26,-13.76],[-19.19,-17.73],[-19.56,-24.6],[-18.73,-26.41],[-16.82,-27.59],[4.13,-27.39],[5.46,-25.89],[-12.8,-25.74],[-16.26,-24.76],[-17.05,-23.36],[-17,-17],[-15.7,-15],[-12.6,-14.1],[2,-14.08],[2,-11.96]],5.58,0,.23)
  for(let i=0;i<6;i++)box(f,m.black,[-19.47,-18-i*.97,0],[.56,.32,5.5],.1)
  for(const s of [-1,1]){
    box(f,m.black,[-1.65,-5.35,5.35*s],[75.52,.31,.3],.08)
    path(f,m.black,[[-37,-8.1,5.49*s],[-22,-8.1,5.49*s],[-18,-10,5.49*s]],.135)
    path(f,m.steel,[[-35,-8.65,5.5*s],[-22,-8.65,5.5*s],[-18.3,-10.51,5.5*s]],.129)
  }
  const b=add(1,'Barrel','barrel',-61,10)
  cyl(b,m.dark,[-22,1.43,0],3.79,59.38,'x',48)
  cyl(b,m.steel,[-1.64,1.43,0],4.39,18.69,'x',48)
  muzzle(b,-51.61,1.43,3.8,m.steel)
  tube(b,m.edge,[-51.25,1.43,0],3.82,3.64,.31)
  const slide=add(5,'Open slide','receiver',-16,29)
  const round=Array.from({length:19},(_,i)=>[5.91*Math.cos(i*Math.PI/18),.12+5.51*Math.sin(i*Math.PI/18)])
  span(slide,m.steel,-48,-41.5,[[5.91,-5.02],...round,[-5.91,-5.02]])
  span(slide,m.steel,7.88,39.16,[[5.91,-5.02],...round,[-5.91,-5.02]])
  for(const side of [-1,1]){
    shape(slide,m.steel,[[-41.71,-4.83],[8.02,-4.83],[8.07,2.6],[5.28,.55],[-38.91,.55],[-41.71,1.85]],1.35,side*5.19,.18)
    box(slide,m.dark,[-6.8,-4.97,side*5.71],[80.72,.45,.62],.17)
    path(slide,m.edge,[[-40.98,.49,side*5.87],[5.3,.49,side*5.87],[7.93,2.12,side*5.87]],.093)
    etch(slide,m.black,side>0?'P. BERETTA    MOD. 92 FS':'MOD. 92 FS    9 MM',side>0?-36.5:1.7,-1.2,side*5.89,.31)
    cyl(slide,m.red,[29.54,.28,6*side],.81,.16,'z',22)
  }
  serrate(slide,19.45,-2,5.97,.86,14,5.14,-.21)
  cyl(slide,m.dark,[-44.56,-5.71,0],3.19,7.32)
  const fs=add(5,'Front sight','sights',-54,43)
  shape(fs,m.black,[[-46.37,5.54],[-44.68,7.6],[-43.19,7.6],[-43.13,5.57]],1.55,0,.16)
  cyl(fs,m.white,[-42.96,6.66,0],.53,.19)
  sight(add(9,'Rear sight','sights',19,43),33.2,5.43,7)
  const trigger=add(24,'Curved trigger','controls',-50,-19)
  shape(trigger,m.polymer,[[-8,-12],[0,-12],[-.81,-17.83],[-2.49,-21.57],[-5.7,-23.88],[-8.61,-24.02],[-6.74,-22.8],[-5.1,-20],[-5.29,-17.1]],4.32,0,.25)
  for(const s of [1,-1]){
    const g=add(s>0?49:48,(s>0?'Left':'Right')+' grip','furniture',-64*s,-44,10*s)
    shape(g,m.polymer,[[7,-13.55],[30.11,-13.56],[32.03,-15.25],[32.33,-20.58],[38.95,-45.17],[40.72,-53],[17.56,-53],[11.73,-30.92],[9.93,-28.17],[7.22,-26.12],[9.28,-23.98],[9.18,-20.13],[6.43,-18.96]],2.54,6.26*s,.73)
    const pt=(x,y)=>[13+x+.248*y,-18.5-y]
    check(g,m.rubber,pt,15.72,32.3,7.56*s,.87)
    cyl(g,m.rubber,[24.88,-34.58,s*7.6],5.36,.34,'z',44)
    for(const r of [3.58,4.9])tube(g,m.steel,[24.88,-34.58,s*7.81],r,r-.19,.22,'z',44)
    for(const x of [-1.4,0,1.4]){
      const y=-32.3-Math.abs(x)*.71
      box(g,m.steel,[24.88+x,-34.97,s*7.9],[.29,4.12,.26],.055)
      shape(g,m.steel,[[24.24+x,y-.54],[25.52+x,y-.54],[24.88+x,y+.72]],.26,s*7.94,.045)
    }
    box(g,m.steel,[24.88,-35.25,s*7.91],[4.6,.25,.22],.05)
    for(const [i,x,y] of [[0,18.85,-19.24],[1,29.04,-49.19]]){
      const tag=(s>0?'Left':'Right')+(i?' lower':' upper')
      cyl(g,m.rubber,[x,y,s*7.49],2.58,.39,'z')
      fastener(50,tag+' grip screw',x,y,7.8*s,[-96*s,y,12*s],s)
      const bush=add(51,tag+' grip bushing','furniture',-86*s,y,9*s)
      tube(bush,m.steel,[x,y,5.52*s],1.19,.68,1.61,'z')
      const ring=add(69,tag+' lock washer','furniture',-104*s,y,10*s)
      tube(ring,m.edge,[x,y,7.51*s],1.65,.75,.32,'z')
    }
  }
  const magBody=add(43,'Magazine assembly','magazine',-20,-45)
  mag(magBody,[12,-10],[26.6,-54.69],8.63,8)
  const loop=add(39,'Lanyard loop','furniture',40,-64)
  path(loop,m.dark,[[37,-53,0],[37,-56.57,0],[39.25,-57.5,0],[41,-56.86,0],[41,-53,0]],.69,false,true)
  pin(47,'Lanyard loop pin','furniture',[38,-51.84,0],[52,-64],.76,10.9)
  const safe=add(14,'Safety lever assembly','controls',46,28)
  for(const s of [-1,1]){
    cyl(safe,m.dark,[34.52,-.76,6.11*s],2.46,1.6,'z')
    shape(safe,m.black,[[31,-.2],[36,1.26],[37.11,-1.5],[32.1,-2.89],[25.11,-2.43],[24.83,-1.1]],1.63,7.19*s,.25)
    for(let i=0;i<6;i++)box(safe,m.steel,[25.5+i*.74,-1.6,8.02*s],[.3,1.36,.21],.05)
  }
  const take=add(21,'Disassembly lever','controls',-54,-5)
  cyl(take,m.dark,[-11,-8,6.27],2.84,1.57,'z')
  box(take,m.black,[-8.6,-8.31,7.18],[8.29,3.23,1.68],.66)
  for(let i=0;i<6;i++)box(take,m.steel,[-9+i*.72,-8.31,8.03],[.26,2.47,.22],.05)
  pin(29,'Disassembly button','controls',[-11,-8,-5.98],[-66,-5],1.92,2.61)
  spring(30,'Lever spring',[-11,-8,0],[-77,-5],.92,5,'z')
  const catchG=add(23,'Slide stop','controls',3,9)
  shape(catchG,m.dark,[[-2,-6.94],[12,-6.94],[13.77,-5.11],[18.23,-5.11],[18.23,-10.15],[10,-11.13],[3,-9.31],[-2,-9.31]],1.74,5.97,.19)
  for(let i=0;i<3;i++)box(catchG,m.steel,[14.72,-7.2-i*.98,7.14],[7,.4,.87],.11)
  spring(22,'Slide stop spring',[7,-8,0],[22,9],.94,6)
  const button=add('','Magazine release','controls',-56,-25)
  cyl(button,m.dark,[6.86,-21.91,0],2.54,13.35,'z')
  cyl(button,m.steel,[6.86,-21.91,6.8],2.1,1.17,'z')
  for(let i=0;i<5;i++)box(button,m.black,[5.51+i*.67,-21.91,7.44],[.32,2.98,.14],.03)
  const hammer=add(35,'Hammer','action',54,11)
  shape(hammer,m.dark,[[34,-9],[36,-5],[39.31,.36],[41,1.92],[45.38,.7],[45.34,-1.43],[42.33,-1.43],[40.7,-5.1],[38,-10]],4.88,0,.28)
  for(let i=0;i<6;i++)box(hammer,m.steel,[41.48+i*.65,1.81-i*.19,0],[.35,.64,4.53])
  pin(36,'Hammer pin','action',[36,-8.3,0],[66,19],1.23,11.5)
  pin(37,'Hammer strut','action',[31,-22,0],[85,-36],.75,15,'y')
  spring(38,'Hammer spring',[35,-39,0],[93,-36],1.17,18,'y',16)
  const block=add(2,'Locking block group','barrel',-11,10)
  box(block,m.steel,[-4,-2.8,0],[8,3.8,6],.61)
  box(block,m.dark,[-2,-3.4,0],[2,3,9.6],.36)
  const ext=add(6,'Extractor','action',41,16)
  shape(ext,m.dark,[[7,-1.3],[13,.09],[18,.09],[18,-2.4],[8.3,-2.4]],.74,-5.92,.13)
  pin(7,'Extractor pin','action',[16,-1,-4.2],[62,8],.67,5.3,'y')
  spring(8,'Extractor spring',[16,-1,-4.2],[72,8],.81,4.73)
  pin(12,'Firing pin','action',[21,1,0],[64,35],.71,19,'x')
  spring(13,'Firing pin spring',[18,1,0],[64,28],1,10)
  pin(15,'Firing pin plunger','action',[32,0,0],[83,32],1.32,6,'x')
  spring(18,'Recoil spring',[-26,-6,0],[-63,1],1.87,37,'x',21)
  const guide=add(19,'Recoil spring guide','action',-52,-12)
  cyl(guide,m.polymer,[-26,-6,0],1.26,41)
  cyl(guide,m.black,[-6,-6,0],2.16,1.63)
  pin(25,'Trigger pin','controls',[-2,-8.86,0],[-73,-20],1.25,11.8)
  spring(26,'Trigger spring',[-2,-8,0],[-82,-29],1.36,4.53,'z',5)
  const bar=add(27,'Trigger bar','controls',20,-65)
  shape(bar,m.steel,[[-4,-9],[5,-9],[7,-11],[21,-11],[23,-9],[30,-9],[30,-12],[20,-13],[5,-13],[-3,-11]],1.23,-5.37,.22)
  spring(28,'Trigger bar spring',[9,-13,-4],[26,-57],.78,8)
  const eject=add(32,'Ejector','action',88,21)
  box(eject,m.dark,[10,-5.5,3.1],[9.52,3.19,1.76],.51)
  pin(34,'Ejector spring pin','action',[13,-7,3.1],[97,21],.68,3.31,'y')
  const sear=add(40,'Sear group','action',96,5)
  shape(sear,m.steel,[[26,-10],[31,-10],[28,-13],[28,-16],[25,-15]],2.67,0,.25)
  coil(sear,m.edge,[26,-12,0],1.37,.21,4.4,5,'z')
  pin(42,'Sear pin','action',[26,-13,0],[102,6])
  layout()
}
