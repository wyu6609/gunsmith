import * as ak from './ak.js'
import * as m4 from './m4.js'
import * as glock from './glock.js'

// Shared illustration families. Shapes are in the artist's coordinate system.
// Reflow the drawing after replacing a silhouette, keeping its reference tags separate.
function label(part,name){
  part.name=part.userData.name=name
}
function change(k,fn) {
  for(const [i,p] of k.parts.entries()){
    p.userData.ref=''
    fn(p,i+1)
  }
}
function recolor(p,from,to){
  p.traverse(m=>{if(m.material===from)m.material=to})
}
function remap(p,fn){
  p.updateMatrixWorld(true)
  p.traverse(obj=>{
    if(!obj.isMesh)return
    const geo=obj.geometry.clone().applyMatrix4(obj.matrixWorld)
    obj.geometry.dispose()
    const pos=geo.attributes.position
    for(let i=0;i<pos.count;i++)pos.setXYZ(i,...fn(pos.getX(i),pos.getY(i),pos.getZ(i)))
    geo.computeVertexNormals()
    obj.geometry=geo
    obj.position.setScalar(0)
    obj.quaternion.identity()
    obj.scale.setScalar(1)
  })
}
function compact(k) {
  glock.build(k,'19')
  change(k,p=>{
    remap(p,(x,y,z)=>[
      x+(x< -32 ? 6.8 : x < -14 ? (-14-x)*6.8/18 : 0) + Math.min(0,y+26)*.04,
      y + Math.min(6.9,Math.max(0,-26-y)*.227),z])
  })
}
export const g19={
  build:compact,
  info:{variant:'Gen 3 compact',description:'Shorter nose and grip with rear slide serrations and a finger-groove frame.',
    coverage:'The compact silhouette uses the G19 profile. Small details and symbolic internal groups share the Gen 3 family artwork. Index numbers are local to this illustration.'},
  sources:[
    {title:'GLOCK • G19 exterior profile',url:'https://us.glock.com/en/products/law-enforcement/pistols/g19'},
    {title:'GLOCK • Gen 3 family illustration, p. 11',url:'https://www.glockspiel.com/oam/glock-manuals/glock-gen3-2011.pdf#page=11'},
    {title:'GLOCK • Pistol diagrams, model 19',url:'https://www.midwayusa.com/schematics/glock-pistol'},
  ]
}

function modern(k){
  ak.build(k,true)
  const {m,path,box,cyl,shape}=k
  change(k,(p,id)=>{
    if(id===1){
      label(p,'Stamped receiver')
      for(const s of [-1,1]){
        box(p,m.dark,[-1.37,-1.69,1.85*s],[4.1,1.32,.25],.12)
        box(p,m.steel,[-1.37,-1.69,1.95*s],[3.63,1.08,.17],.08)
        for(const [x,y] of [[-7.4,.04],[-4.8,-.14],[-6.7,-1.7],[18.7,.24],[19.8,-2.66]]){
          cyl(p,m.dark,[x,y,s*1.86],.38,.16,'z')
          cyl(p,m.steel,[x,y,s*1.98],.31,.17,'z',16,.36)
        }
      }
    }
    if(id===4){
      label(p,'Ribbed receiver cover')
      for(const x of [-.15,7.2,14.5]){
        const rib=Array.from({length:21},(_,i)=>{
          const a=i*Math.PI/20
          return [x,1.63+(2.5-x*.01)*Math.sin(a)**.75,1.92*Math.cos(a)]
        })
        path(p,m.steel,rib,.14,false,true)
      }
    }
    if(id===9){
      delete p.userData.sheet
      label(p,'Slant brake')
      shape(p,m.dark,[[-52.1,-.94],[-50.46,.94],[-49.59,.94],[-49.59,-.94]],1.58,0,.09)
      for(const s of [-1,1])path(p,m.edge,[[-52,-.94,.78*s],[-50.45,.96,.78*s]],.06)
    }
    if(id===22){
      for(const s of [-1,1])box(p,m.walnut,[-16.8,-1.75,2.25*s],[10.9,1.54,.65],.31)
    }
    if(id===56){
      label(p,'Brown pistol grip')
      recolor(p,m.walnut,m.wood)
    }
    if([22,23,38].includes(id))recolor(p,m.wood,m.walnut)
    if(id>=38&&id<=54) remap(p,(x,y,z)=>[x,y+Math.max(0,x-21)*.091,z])
  })
}
export const akm={
  build:modern,
  info:{variant:'Fixed stock',description:'A ribbed cover, red-brown fore-end, stamped side panels and an angled muzzle silhouette distinguish this AKM study.',
    coverage:'The external surfaces follow AKM identification plates. The internal illustration is shared with the AK family. Rivets and contours are stylized.'},
  sources:[
    {title:'Small Arms Survey • AKM identification plate',url:'https://www.smallarmssurvey.org/sites/default/files/SAS-weapons-assault-rifles-Kalashnikov-AKM.pdf'},
    {title:'American Rifleman • Evolution of the AKM',url:'https://www.americanrifleman.org/content/evolution-of-the-akm'},
    {title:'BICC • Illustrated Kalashnikov variants',url:'https://www.bicc.de/Publikationen/SALW_Guide_2021_Edition-WEB.pdf~dr4212#page=102'},
  ]
}
function carbine(k,rail){
  m4.build(k,rail?'M4A1':'AR-15')
  const {box,cyl,tube,shape,m}=k
  // The two alternative silhouettes use a single illustrative rear sight and
  // a grouped control housing instead of assigning M4-specific plate numbers.
  const sight=k.parts[32]
  sight.clear()
  label(sight,'Folding rear sight')
  box(sight,m.black,[14.3,3.21,0],[5.53,1.02,3.94],.24)
  box(sight,m.steel,[14.7,3.79,0],[3.5,.53,3.26],.19)
  for(const s of [-1,1]){
    shape(sight,m.dark,[[13.5,3.59],[16.1,3.66],[15.32,7.01],[14.02,7.01]],.52,s*1.39,.12)
    cyl(sight,m.steel,[14.6,4.15,1.64*s],.54,.44,'z')
    box(sight,m.black,[14.6,4.15,1.87*s],[.66,.12,.04],.01,[0,0,.55])
  }
  tube(sight,m.steel,[14.57,6.29,0],.94,.53,.89)
  cyl(sight,m.dark,[14.53,6,0],.19,3.93,'z')
  cyl(sight,m.black,[14.52,6,-1.95],.8,.56,'z')
  change(k,(p,id)=>{
    if(id===19 || id===22){
      if(!rail)return
      const s=id===22?1:-1
      p.clear()
      label(p,(s>0?'Upper':'Lower')+' rail cover')
      box(p,m.dark,[-14.71,1.38*s,0],[18.02,2.71,4.92],.68)
      box(p,m.black,[-14.71,2.8*s,0],[17.96,.45,2.1],.16)
      for(let i=0;i<19;i++){
        const x=-23.07+i*.922
        box(p,m.steel,[x,3.09*s,0],[.57,.53,2.35],.08)
        for(const side of [-1,1]){
          box(p,m.steel,[x,.61*s,side*2.66],[.54,1.15,.53],.08)
          cyl(p,m.black,[x,1.83*s,side*2.45],.33,.09,'z',14)
        }
      }
      for(const side of [-1,1])box(p,m.dark,[-14.7,1.33*s,side*2.44],[17.65,.16,.21],.06)
    }
    if(!rail&&id<=3){
      if(id<3)p.position.x-=3.8
      else remap(p,(x,y,z)=>[x-Math.max(0,-x-27)*.207,y,z])
    }
    if(id===95)label(p,'Trigger group')
  })
  const retained=k.parts.filter(p=>!(p.userData.id>=34&&p.userData.id<=49 || p.userData.id>=98&&p.userData.id<=111))
  k.parts.splice(0,k.parts.length,...retained)
  k.parts.forEach((p,i)=>p.userData.id=i+1)
}
const arLandmarks=[[4,1,'Front sight'],[22,1,'Handguard'],[33,1,'Rear sight'],[90,1,'Buttstock'],[3,-1,'Barrel',-36,0],[97,-1,'Magazine'],[82,-1,'Pistol grip']]
export const m4a1={
  build:k=>carbine(k,true),landmarks:arLandmarks,
  info:{variant:'Rail configuration',description:'The A1 study has a ventilated rail fore-end, open upper rail and a compact rear sight.',
    coverage:'An illustrative carbine configuration. The sight and control groups are represented as units. Other components share the family illustration.'},
  sources:[{title:'U.S. Army • M4A1 visual reference',url:'https://cpeground.army.mil/Equipment/Equipment-Portfolio/PM-SL-Portfolio/M4A1-Carbine/'},m4.sources[1],
    {title:'Colt • Carbine profiles',url:'https://www.colt.com/wp-content/uploads/2026/04/2026-MLE-Catalog-Q2.pdf#page=5'}]
}
export const ar15={
  build:k=>carbine(k,false),landmarks:arLandmarks,
  info:{variant:'Colt CR6920',description:'A flat-top AR-15 profile with a ribbed fore-end, a folding rear sight and an extended barrel silhouette.',
    coverage:'Exterior based on the Colt CR6920. The part study shares family artwork, with a simplified rear sight and grouped controls. It does not represent every AR-15 configuration.'},
  sources:[{title:'Colt AR-15 Resource • CR6920 photo survey',url:'https://thecoltar15resource.com/cr6920/'},m4.sources[1]]
}
