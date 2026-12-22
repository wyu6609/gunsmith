import * as T from 'three'

export const sources = [
  { title:'Smithsonian National Museum of American History · 1918 Colt', url:'https://www.si.edu/object/colt-us-model-1911-pistol%3Anmah_1291794' },
  { title:'U.S. Ordnance Department · Model 1911, Plate II, 1917', url:'https://commons.wikimedia.org/wiki/File:Colt_M1911_cross-section_diagram.jpg' },
]
export const info = {
  variant:'M1911',
  description:'An early service Colt with a rounded blued slide, a long trigger, a straight backstrap and double-diamond walnut stocks.',
  coverage:'Numbered references follow the 1917 plate. Each stock and its hardware can be selected separately. The magazine and some small mechanisms are represented by grouped shapes. The illustrated surfaces do not reproduce internal fits.'
}
export const landmarks = [[3,1,'Front sight'],[2,1,'Slide'],[4,1,'Rear sight'],[1,-1,'Frame',-21,-9],[5,-1,'Trigger',-3,-19],[7,-1,'Walnut stock']]

// Shared display tools for the three hammer-fired pistol illustrations.
// Coordinates are artistic proportions. Exploded positions are a flat gallery,
// packed by projected extents, independent of mechanical relationships.
export function portrait(k) {
  const {m,shape,path,cyl,tube,box,coil}=k, placements=[]
  function add(ref,name,category,x,y,z=0) {
    const g=k.part(name,category,[0,0,0],String(ref))
    placements.push([g,x,y,z])
    return g
  }
  function layout(){
    const used=[]
    const rows=placements.map(([g,x,y,z])=>{
      const bounds=new T.Box3().setFromObject(g,true)
      const size=bounds.getSize(new T.Vector3()),center=bounds.getCenter(new T.Vector3())
      return {g,x,y,z,center,w:size.x/2+1.25,h:size.y/2+1.25}
    }).sort((a,b)=>b.w*b.h-a.w*a.h)
    for(const {g,x,y,z,center,w,h} of rows){
      const candidates=(key,r)=>[key==='x'?x:y,...used.flatMap(u=>[u[key]-u[r]-(r==='w'?w:h),u[key]+u[r]+(r==='w'?w:h)])]
      let min=Infinity, best
      const ys=candidates('y','h')
      for(const a of candidates('x','w')){
        if((a-x)**2>=min)continue
        for(const b of ys){
          const cost=(a-x)**2+(b-y)**2+5*Math.max(0,Math.abs(a)+w-110)**2+8*Math.max(0,Math.abs(b+12)+h-58)**2
          if(cost>=min)continue
          if(used.some(u=>Math.abs(u.x-a)<u.w+w-.001 && Math.abs(u.y-b)<u.h+h-.001))continue
          min=cost;best={x:a,y:b,w,h}
        }
      }
      used.push(best)
      g.userData.offset.set(best.x-center.x,best.y-center.y,z)
    }
  }
  function span(g,mat,a,b,profile) {
    const plate=shape(g,mat,profile.map(([z,y])=>[-z,y]),b-a)
    plate.rotation.y=Math.PI/2
    plate.position.set(a,0,0)
  }
  function pin(ref,name,cat,at,to,r=.7,length=10,axis='z',mat=m.steel){
    const g=add(ref,name,cat,...to)
    cyl(g,mat,at,r,length,axis,20)
    const i='xyz'.indexOf(axis)
    for(const side of [-1,1]){
      const pt=at.slice()
      pt[i]+=length*side/2
      cyl(g,m.edge,pt,r*.81,.12,axis,20)
    }
    return g
  }
  function spring(ref,name,at,to,r=1,len=7,axis='x',turns=8) {
    const g=add(ref,name,'action',...to)
    coil(g,m.edge,at,r,Math.min(.23,r*.21),len,turns,axis)
  }
  function fastener(ref,gName,x,y,z,to,side){
    const g=add(ref,gName,'furniture',...to)
    cyl(g,m.dark,[x,y,z],1.35,.65,'z')
    cyl(g,m.steel,[x,y,z+.32*side],1.16,.14,'z')
    box(g,m.black,[x,y,z+.4*side],[2.3,.29,.1],.04,[0,0,.46])
    cyl(g,m.steel,[x,y,z-1.3*side],.65,2.4,'z')
  }
  function sight(g,x,y,width=6,white=true) {
    box(g,m.dark,[x,y+.35,0],[5,.78,width],.12)
    for(const s of [-1,1]){
      shape(g,m.black,[[x-2,y+.4],[x-.7,y+2.2],[x+1.5,y+2.2],[x+1.87,y+.4]],width*.34,s*width*.33,.1)
      if(white)cyl(g,m.white,[x+1.77,y+1.44,s*width*.34],.49,.22)
    }
  }
  function serrate(g,x0,y,z,step,n,h,angle=0,mat=m.black) {
    for(const s of [-1,1])for(let j=0;j<n;j++){
      const x=x0+step*j
      box(g,mat,[x,y,z*s],[step*.51,h,.14],.038,[0,0,angle])
      box(g,m.edge,[x+step*.28,y,z*s],[.085,h,.12],0,[0,0,angle])
    }
  }
  // A clipped rotated grid on a skewed panel. Keep the visible wood grain
  // and the smooth diamonds around fasteners free of checkering.
  function check(g,mat,pt,w,h,z,step=1.15) {
    for(const dir of [-1,1])for(let b=-w;b<=h+w;b+=step){
      const lo=Math.max(0,dir>0?-b:b-h),hi=Math.min(w,dir>0?h-b:b)
      if(hi-lo>.1){
        const from=pt(lo,dir*lo+b),to=pt(hi,dir*hi+b)
        path(g,mat,[[...from,z],[...to,z]],.059)
      }
    }
  }
  function muzzle(g,x,y,r,mat) {
    cyl(g,m.black,[x,y,0],r*.97,.25,'x',36)
    tube(g,mat,[x-.16,y,0],r,.69*r,.61,'x',40)
    tube(g,m.edge,[x-.46,y,0],r*.99,.92*r,.08,'x',40)
  }
  // Short engraved model designations drawn with bevelled vector strokes.
  const ink = {
    A:'042044 1333', B:'0004 00304132433404 0232', C:'40301001031444', D:'0004 002041432404',
    E:'40000444 0232', F:'400004 0232', G:'401001031434434222', H:'0004 4044 0242', I:'0040 2024 0444',
    K:'0004 400244', L:'000444', M:'0400224044', N:'04004440', O:'103041433414030110',
    P:'040030413202', R:'040030413202 2244', S:'40301001123243341404', T:'0040 2024',
    U:'000314344340', V:'002440', X:'0044 4004', Y:'002240 2224', '0':'103041433414030110', '1':'012024 0444',
    '4':'4044 400343', '5':'40000232433404', '9':'043443413010011242', '2':'011030410444', '.':'2324'
  }
  function etch(g,mat,text,x,y,z,unit=.27){
    const dir=z<0?-1:1
    for(const c of text) {
      if(ink[c])for(const stroke of ink[c].split(' ')){
        const pts=[]
        for(let j=0;j<stroke.length;j+=2)pts.push([x+dir*unit*.67*Number(stroke[j]),y-unit*Number(stroke[j+1]),z])
        path(g,mat,pts,unit*.218)
      }
      x+=dir*unit*4.28
    }
  }
  function mag(g,top,bot,w,d,base=true) {
    const [a,u]=top,[b,v]=bot
    shape(g,m.dark,[[a-w,u-1.2],[a+w-.9,u],[a+w,u-2],[b+w,v],[b-w,v]],d,0,.38)
    for(const side of [-1,1]){
      box(g,m.steel,[a+.4,u-.23,side*(d/2-.6)],[w*1.6,1,1.1],.26,[0,0,.08])
      for(let i=0;i<6;i++){
        const t=.23+i*.126,x=a+(b-a)*t+1,y=u+(v-u)*t
        cyl(g,m.black,[x,y,side*d*.5],.78,.17,'z',16)
        tube(g,m.steel,[x,y,side*(d*.5+.09)],.81,.7,.12,'z',16)
      }
    }
    if(base) box(g,m.black,[b-.9,v-.88,0],[2*w+5.2,2.2,d+3.3],.49)
  }
  return {add,layout,span,pin,spring,fastener,etch,sight,serrate,check,muzzle,mag}
}

export function build(k) {
  const {m,shape,path,cyl,tube,box}=k
  const {add,layout,span,pin,spring,fastener,sight,serrate,check,muzzle,mag,etch}=portrait(k)
  const f=add(1,'Receiver','receiver',-3,-26)
  shape(f,m.dark,[[-31,-5.35],[37.7,-5.35],[40,-9.4],[44,-11.4],[46.9,-11.9],[47,-13],[43,-14],[37.5,-14.6],[34,-16.1],[32.5,-18.7],[33,-22],[44.8,-53.4],[18.25,-53.4],[9.35,-28.2],[7.5,-25.8],[4.9,-25],[-1,-25],[0,-11],[-29,-11],[-31,-10.4]],10.1,0,.37)
  shape(f,m.dark,[[-7,-11.25],[-14,-13],[-16.1,-15.9],[-16.2,-20],[-14.2,-23.1],[-10,-24.9],[3,-24.9],[4,-23.6],[-9.4,-23.6],[-12.9,-22.1],[-14.4,-19.4],[-14.3,-16.7],[-13,-14.6],[-7,-12.5],[1,-12.5],[1,-11.25]],5.55,0,.24)
  for(const s of [-1,1])box(f,m.black,[3.8,-5.14,s*4.97],[69,.31,.32],.08)
  const slide=add(3,'Slide','receiver',-19,28)
  const crown=Array.from({length:21},(_,i)=>[5.51*Math.cos(i*Math.PI/20),.7+4.5*Math.sin(i*Math.PI/20)])
  span(slide,m.steel,-49.8,-9,[[5.51,-5.05],...crown,[-5.51,-5.05]])
  span(slide,m.steel,6,39.5,[[5.51,-5.05],...crown,[-5.51,-5.05]])
  span(slide,m.steel,-9,6,[[5.51,-5.05],...crown.slice(0,9),[1.55,2.8],[-3.7,-1.8],[-5.51,-1.8],[-5.51,-5.05]])
  cyl(slide,m.dark,[-40,-5.95,0],4.31,18.9)
  box(slide,m.steel,[-41,-5.95,0],[17.5,3.2,8.59],.36)
  serrate(slide,25.4,-2.08,5.53,.83,15,5.73)
  for(const s of [-1,1]){
    path(slide,m.edge,[[-49.7,.65,5.53*s],[39.4,.65,5.53*s]],.063)
    path(slide,m.dark,[[-49.7,-4.57,5.53*s],[39.4,-4.57,5.53*s]],.098)
    etch(slide,m.dark,s>0?'COLT   AUTOMATIC   .45':'MODEL   1911   U.S.   ARMY',s>0?-41:7,-1.43,5.533*s,.31)
  }
  const front=add(10,'Front sight','sights',-62,43)
  shape(front,m.dark,[[-46.8,5.19],[-46,6.2],[-45,6.64],[-44.45,6.61],[-44.1,5.2]],1.22,0,.1)
  sight(add(9,'Rear sight','sights',17,43),34,5.02,5.9,false)
  const trigger=add(34,'Long trigger','controls',-47,-20,3)
  shape(trigger,m.steel,[[-6,-11],[1,-11],[2,-24],[-5.8,-24],[-4,-21.15],[-3.2,-18.4],[-3.4,-15.95]],4.5,0,.26)
  for(let s of [-1,1]){
    const stock=add(51,(s>0?'Left':'Right')+' walnut stock','furniture',s*-60-3,-43,11*s)
    const pt=(x,y)=>[8+x+.37*y,-17.5-y]
    shape(stock,m.walnut,[[7,-17],[8,-15.7],[24.2,-15.7],[27,-17.8],[39.6,-51.8],[20,-51.8],[7.4,-19.1]],2.01,5.94*s,.61)
    check(stock,m.dark,pt,17.2,33.2,6.96*s,.98)
    for(const y of [4,29]){
      const [x0,y0]=pt(8.5,y)
      shape(stock,m.walnut,[pt(8.5,y-4.9),pt(12.2,y),pt(8.5,y+4.9),pt(4.8,y)],.26,7.04*s,.03)
      tube(stock,m.dark,[x0,y0,7.24*s],1.6,1.32,.1,'z')
    }
  }
  for(const s of [-1,1])for(const [i,y] of [4,29].entries()){
    const x=16.5+.37*y, level=-17.5-y, name=(s>0?'Left':'Right')+(i?' lower':' upper')
    fastener(52,name+' stock screw',x,level,s*7.24,[-92*s,level,11*s],s)
    const sleeve=add(53,name+' stock bushing','furniture',-83*s,level,8*s)
    tube(sleeve,m.dark,[x,level,5.41*s],1.13,.77,1.68,'z')
    tube(sleeve,m.edge,[x,level,6.28*s],1.36,.81,.52,'z')
  }
  const barrel=add(2,'Barrel','barrel',-64,10)
  cyl(barrel,m.edge,[-26,.03,0],3.43,48.92,'x',40)
  cyl(barrel,m.edge,[-1,.03,0],4.4,15.9,'x',40)
  muzzle(barrel,-50.44,0,3.46,m.silver)
  const bushing=add(13,'Barrel bushing','barrel',-105,10)
  tube(bushing,m.steel,[-49,0,0],4.65,3.63,2.54,'x',40)
  tube(bushing,m.edge,[-50.4,0,0],4.86,3.63,.35,'x',40)
  const link=add(11,'Barrel link','barrel',-22,10)
  shape(link,m.dark,[[-5,-3.8],[-1.4,-3.8],[-1,-7],[-2.3,-9],[-4.1,-9],[-5.3,-7]],1.7,0,.25)
  tube(link,m.edge,[-3.2,-7.3,0],1.15,.72,2.23,'z')
  pin(12,'Link pin','barrel',[-3,-4,0],[-13,10])
  spring(14,'Recoil spring',[-29,-6.45,0],[-74,-2],2.05,36,'x',20)
  const guide=add(15,'Recoil spring guide','action',-41,-2)
  cyl(guide,m.edge,[-16,-6.45,0],1.31,11.5)
  cyl(guide,m.dark,[-10.4,-6.45,0],2.55,1.5)
  const plug=add(16,'Recoil spring plug','action',-103,-2)
  cyl(plug,m.dark,[-47,-6.37,0],2.87,6.1)
  cyl(plug,m.steel,[-50.15,-6.37,0],2.63,.62)
  const hammer=add(23,'Spur hammer','action',50,28)
  shape(hammer,m.dark,[[34,-9],[35,-5],[39,1],[44,2],[46,1.5],[46,.15],[43,-.4],[40,-3],[39,-9]],3.91,0,.26)
  for(let i=0;i<7;i++)box(hammer,m.steel,[41.4+i*.67,1.54+.12*i,0],[.37,.4,3.77])
  pin(24,'Hammer pin','action',[36.51,-8,0],[63,28],1.12,10.5)
  pin(25,'Hammer strut','action',[31,-21,0],[69,15],.68,15,'y')
  pin(26,'Hammer strut pin','action',[36,-7,0],[78,25])
  pin(20,'Firing pin','action',[24,0,0],[28,24],.71,18,'x')
  spring(21,'Firing pin spring',[22,0,0],[28,17],1.14,13)
  const stop=add(22,'Firing pin stop','action',29,34)
  box(stop,m.steel,[38,0,0],[1.51,7.61,5.3],.48)
  const slideStop=add(8,'Slide stop','controls',-8,10)
  shape(slideStop,m.dark,[[-10,-6.4],[.8,-6.4],[5,-5],[7.7,-5],[7.7,-9.3],[-9.9,-9.3]],1.2,5.88,.18)
  cyl(slideStop,m.steel,[-9.1,-7.8,5.9],1.75,1.6,'z')
  for(let i=0;i<3;i++)box(slideStop,m.steel,[5,-6.3-i*.69,6.76],[5,.33,.9],.08)
  const safety=add(36,'Thumb safety','controls',28,5)
  shape(safety,m.dark,[[26,-7.25],[35,-5.42],[39,-7.1],[37,-10.7],[31,-11.3],[27,-9.5]],1.21,5.91,.36)
  box(safety,m.steel,[29,-7.55,7.11],[7.31,1.65,1.91],.47,[0,0,.17])
  const gs=add(35,'Grip safety','controls',53,5)
  shape(gs,m.steel,[[35,-11.91],[47,-12],[46,-14.1],[38,-15.4],[35.15,-18.7],[37.55,-28.2],[31.4,-28.6],[29,-17]],7.1,0,.4)
  const housing=add(37,'Straight mainspring housing','receiver',85,-41)
  shape(housing,m.steel,[[32,-26],[37.55,-26],[47,-53.1],[42.34,-53.14]],8.95,0,.47)
  spring(27,'Mainspring',[38,-38,0],[98,-40],1.3,15,'y',14)
  pin(28,'Mainspring cap','action',[34,-29,0],[98,-26],1.6,3,'y')
  pin(38,'Housing pin','receiver',[41.5,-50.8,0],[87,-58],1.24,11.07)
  pin(39,'Housing pin retainer','receiver',[41.6,-48,0],[99,-58],.68,3.48,'y')
  const loop=add(40,'Lanyard loop','furniture',81,-65)
  path(loop,m.steel,[[41,-52.8,0],[41.5,-55.2,0],[43,-56,0],[45,-55.1,0],[45,-52.64,0]],.56,false,true)
  pin(41,'Lanyard loop pin','furniture',[43,-52,0],[94,-65])
  const sear=add(30,'Sear','action',89,15)
  shape(sear,m.steel,[[26,-10],[30,-10],[29,-14],[27,-15],[26,-13]],3,0,.26)
  pin(32,'Sear pin','action',[27,-12,0],[99,15])
  const blades=add(31,'Sear spring','action',90,32)
  for(let i=0;i<3;i++)box(blades,m.edge,[29,-23+i*.48,i*1.72-1.72],[.51,13+i,1.55],.16,[0,0,.23+i*.07])
  const dis=add(33,'Disconnector','action',100,32)
  shape(dis,m.dark,[[22,-6],[24,-6],[25,-12],[24,-15],[20.5,-15],[22,-12]],2.7,0,.12)
  const release=add(48,'Magazine catch','controls',-49,-12)
  cyl(release,m.dark,[7,-20,0],1.8,12.53,'z')
  for(let i=-2;i<=2;i++)box(release,m.steel,[7,-20+i*.52,6.4],[2.56,.22,.5],.08)
  pin(50,'Magazine catch lock','controls',[7,-20,-5.87],[-58,-12],1.21,1.78)
  const magazine=add('','Magazine','magazine',-23,-46)
  mag(magazine,[11,-11],[26,-53.4],7.83,6.61,false)
  box(magazine,m.dark,[25.7,-54.13,0],[21.3,1.65,8.93],.3)
  layout()
}
