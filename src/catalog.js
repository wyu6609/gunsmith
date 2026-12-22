import {addIllustration} from './cycle.js'
import * as p90 from './models/p90.js'
import * as eagle from './models/eagle.js'
import * as m82 from './models/m82.js'
import * as m1911 from './models/m1911.js'
import * as beretta from './models/beretta.js'
import * as mp5 from './models/mp5.js'
import * as r870 from './models/r870.js'
import {akm,m4a1,ar15,g19} from './models/variants.js'
import * as ak from './models/ak.js'
import * as m4 from './models/m4.js'
import * as glock from './models/glock.js'
import { batch, kit } from './kit.js'

export const catalog = {
  ak:{...ak,name:'AK-47',kind:'Assault rifle',caliber:'7.62 × 39 mm',version:'Type III',origin:'Soviet Union',
    landmarks:[[12,1,'Front sight'], [23,1,'Handguard'],[4,1,'Receiver cover'],[38,1,'Buttstock'],
      [8,-1,'Barrel',-31,0],[60,-1,'Magazine'],[56,-1,'Pistol grip']]},
  m4:{...m4,name:'M4',kind:'Carbine',caliber:'5.56 × 45 mm',version:'M4 Carbine',origin:'United States',
    landmarks:[[4,1,'Front sight'],[22,1,'Handguard'],[33,1,'Carry handle'],[120,1,'Buttstock'],
      [3,-1,'Barrel',-37,0],[127,-1,'Magazine'],[112,-1,'Pistol grip']]},
  glock:{...glock,name:'Glock 17',kind:'Pistol',caliber:'9 × 19 mm',version:'Gen 3',origin:'Austria',
    landmarks:[[6,1,'Front sight'],[1,1,'Slide'],[5,1,'Rear sight'],[8,-1,'Frame',-35,-12],[29,-1,'Trigger',-8,-20],[38,-1,'Magazine base']]},
}
Object.assign(catalog,{
  p90:{...p90,name:'FN P90',kind:'Submachine gun',caliber:'5.7 x 28 mm',version:'Standard',origin:'Belgium'},
  eagle:{...eagle,name:'Desert Eagle',kind:'Pistol',caliber:'.50 AE',version:'Mark XIX',origin:'United States / Israel'},
  m82:{...m82,name:'Barrett M82',kind:'Anti-materiel rifle',caliber:'.50 BMG',version:'Model 82A1',origin:'United States'},
  m1911:{...m1911,name:'Colt M1911',kind:'Pistol',caliber:'.45 ACP',version:'Early service',origin:'United States'},
  beretta:{...beretta,name:'Beretta 92FS',kind:'Pistol',caliber:'9 x 19 mm',version:'Standard',origin:'Italy'},
  mp5:{...mp5,name:'HK MP5',kind:'Submachine gun',caliber:'9 x 19 mm',version:'MP5A2',origin:'Germany'},
  r870:{...r870,name:'Remington 870',kind:'Pump shotgun',caliber:'12 gauge',version:'Wingmaster',origin:'United States'},
  akm:{...catalog.ak,...akm,name:'AKM',version:'Fixed stock'},
  m4a1:{...catalog.m4,...m4a1,name:'M4A1',version:'Rail configuration'},
  ar15:{...catalog.m4,...ar15,name:'AR-15',version:'Colt CR6920'},
  g19:{...catalog.glock,...g19,name:'Glock 19',version:'Gen 3 compact'},
})
export const keys=Object.keys(catalog)
export const number=n=>String(n).padStart(2,'0')
export function createModel(key) {
  const k=kit()
  catalog[key].build(k)
  addIllustration(k,key)
  batch(k)
  arrange(k.parts,k.cycle)
  k.key=key
  k.meta=catalog[key]
  return k
}
export const views = {
  studio:['Studio',-.32,.155,-.095],
  left:['Left',0,0,0],right:['Right',Math.PI,0,0],
  top:['Top',0,Math.PI/2,0],bottom:['Bottom',0,-Math.PI/2,0],
  front:['Front',-Math.PI/2,0,0],back:['Rear',Math.PI/2,0,0],
}
export const clamp=(v,lo=0,hi=1)=>Math.max(lo,Math.min(hi,v))
export function progress(t) { return t*t*(3-2*t) }
export function search(parts,query,category) {
  const words=query.toLowerCase().trim().split(/\s+/)
  return parts.filter(({userData:p})=>{
    const str=[p.name, number(p.id), p.ref,p.sheet,p.category].join(' ').toLowerCase()
    return (!category || category===p.category) && words.every(w=>str.includes(w))
  })
}

// In the left elevation the long, narrow pieces can mask their neighbours.
// Keep the original composition and move only colliding labels' geometry to
// the nearest open space. Larger illustrations get priority.
function arrange(parts,{body,stack,tip,spec}) {
  const flank=parts.filter(p=>p.userData.category!=='ammo').map(({userData:p})=>({
    p, box:p.bounds.clone().translate(p.offset),area:p.size.x*p.size.y
  })).sort((a,b)=>b.area-a.area)
  const placed=[]
  for(const {p,box} of flank){
    const gap=Math.max(.21,Math.min(.7,p.size.length()*.052))
    const free=(x,y)=>!placed.some(b=>b.min.x<box.max.x+x+gap && b.max.x>box.min.x+x-gap &&
      b.min.y<box.max.y+y+gap && b.max.y>box.min.y+y-gap)
    if(!free(0,0)){
      let best=Infinity,dx=0,dy=0
      for(const b of placed){
        for(const [x,y] of [[b.max.x-box.min.x+gap+.01,0],[b.min.x-box.max.x-gap-.01,0],
          [0,b.max.y-box.min.y+gap+.01],[0,b.min.y-box.max.y-gap-.01]]){
          const cost=Math.abs(x)+Math.abs(y)
          if(cost<best && free(x,y)){best=cost;dx=x;dy=y}
        }
      }
      p.offset.x+=dx;p.offset.y+=dy
      box.min.x+=dx;box.max.x+=dx;box.min.y+=dy;box.max.y+=dy
    }
    placed.push(box)
  }
  // Treat the ammo illustration as a single callout so the cutaway and
  // sample stay together and never displace the original mechanical study.
  const ammo=[stack,body,tip].map(p=>p.userData)
  const group=stack.userData.bounds.clone().translate(stack.userData.offset)
  for(const p of ammo)group.union(p.bounds.clone().translate(p.offset))
  let best=Infinity, dx=0,dy=0
  const mag=parts[spec.mag-1].userData
  const center=mag.center.clone().add(mag.offset)
  const gap=Math.max(.48,spec.size*.13)
  const xs=[center.x-(group.min.x+group.max.x)/2,0],ys=[center.y-(group.min.y+group.max.y)/2,0]
  for(const b of placed){
    xs.push(b.max.x-group.min.x+gap,b.min.x-group.max.x-gap)
    ys.push(b.max.y-group.min.y+gap,b.min.y-group.max.y-gap)
  }
  for(const x of xs)for(const y of ys){
    const cost=(group.min.x+x+group.max.x+x-2*center.x)**2+(group.min.y+y+group.max.y+y-2*center.y)**2+.3*(x*x+y*y)
    if(cost>=best)continue
    if(placed.some(b=>b.min.x<group.max.x+x+gap*.95 && b.max.x>group.min.x+x-gap*.95 &&
      b.min.y<group.max.y+y+gap*.95 && b.max.y>group.min.y+y-gap*.95))continue
    best=cost;dx=x;dy=y
  }
  for(const p of ammo){p.offset.x+=dx;p.offset.y+=dy}
}
