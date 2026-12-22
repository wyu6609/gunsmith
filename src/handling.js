// Independent display poses for the assembled artwork. The view has no
// firing state, hidden control sequence, or real-world operating logic.
import { Vector3 } from 'three'

const profiles={
  ak: {move:[67,68,69,70],pickup:[81],switches:[94],pivot:[15.7,-1.4],modes:3},
  m4: {move:[54,55,56,57,58],handle:[50,51,52,53],release:[78],pickup:[82,83],switches:[85],pivot:[14.3,-3.8],modes:3},
  glock:{move:[1,4,5,6,7,16],release:[30],pickup:[22]},
  m1911:{move:[2,3,4,29],release:[30],pickup:[44],switches:[31]},
  eagle:{move:[3,5,10,12,13,14,15,16,17,18,19],pickup:[30],release:[36],switches:[13,17],pivot:[35.7,-1.6]},
  beretta:{move:[3,4,5,24],release:[28],pickup:[30],switches:[24]},
  p90:{move:[29],handle:[11,12,13,14,15,16,17],switches:[10],pickup:[22]},
  mp5:{move:[49,50],handle:[7],pickup:[27,29,31],switches:[15],modes:3},
  m82:{move:[58,59],switches:[22],pickup:[23]},
  r870:{move:[4,20,21,26,27],pickup:[6,7],switches:[42]}
}
profiles.akm=profiles.ak
profiles.g19=profiles.glock
profiles.m4a1={...profiles.m4,move:[38,39,40,41,42],handle:[34,35,36,37],release:[62],pickup:[66,67],switches:[69]}
profiles.ar15={...profiles.m4a1,modes:2}

const state=()=>({mag:0,action:0,handle:0,selector:0})
const ease=t=>t*t*(3-2*t)
export function createHandling(model){
  const key=model.key, profile=profiles[key]
  const {spec}=model.cycle
  const pistol=model.meta.kind==='Pistol', tube=key==='r870',top=key==='p90'
  const current=state(),target=state(),transitions=new Map()
  const motion=new Map(), ctrl=new Map()
  const mag=model.parts[spec.mag-1].userData
  const direction=new Vector3()
  const pivot=new Vector3(),shift=new Vector3()
  if(top)direction.set(1,14,0)
  else if(tube)direction.set(10,-11,0)
  else if(pistol)direction.set(18,-54,0)
  else direction.set(0,-mag.size.y*.73,0)
  const selectedSwitch=profile.switches?.[0]
  if(selectedSwitch){
    const c=model.parts[selectedSwitch-1].userData.center
    pivot.set(...(profile.pivot||[c.x,c.y]),0)
  }
  for(const p of model.parts){
    const {id,category}=p.userData
    const magGroup=category==='ammo'||(!tube && category==='magazine')
    const handle=profile.handle?.includes(id)
    const moving=profile.move.includes(id)
    const toggle=profile.switches?.includes(id)
    if(moving||handle||toggle||magGroup)motion.set(p,{moving,handle,toggle,magGroup})
    if(toggle)ctrl.set(p,'selector')
    else if(magGroup||profile.pickup?.includes(id))ctrl.set(p,'mag')
    else if(handle)ctrl.set(p,'handle')
    else if(moving||profile.release?.includes(id))ctrl.set(p,'action')
  }
  function go(k,to,now,ms){
    target[k]=to
    transitions.set(k,{from:current[k],to,now,ms})
  }
  function act(k,now,instant=false){
    if(k==='selector'&&!selectedSwitch||k==='handle'&&!profile.handle)return
    if(k==='selector')go(k,(target[k]+1)%(profile.modes||2),now,130)
    if(k==='mag')go(k,1-target[k],now,target[k]?425:345)
    if(k==='action'){
      go(k,1-target[k],now,target[k]?193:320)
      if(profile.handle)go('handle',target[k],now,target[k]?320:140)
    }
    if(k==='handle'){
      go(k,1-target[k],now,target[k]?140:295)
      if(target[k])go('action',1,now,315)
    }
    if(instant)advance(Infinity)
  }
  function advance(now){
    for(const [k,anim] of transitions){
      const t=Math.max(0,Math.min(1,(now-anim.now)/anim.ms))
      current[k]=anim.from+(anim.to-anim.from)*ease(t)
      if(t===1)transitions.delete(k)
    }
    return transitions.size>0
  }
  const travel=spec.size*(pistol?.76:1.06)
  function pose(p){
    const flags=motion.get(p)
    if(!flags)return
    const {magGroup,moving,toggle,handle}=flags
    if(magGroup){
      p.position.addScaledVector(direction,current.mag)
      if(p.userData.category==='ammo')p.visible=top||current.mag>.075
    }
    if(toggle){
      if(tube)p.position.z+=current.selector*.75
      else{
        const angle=current.selector*(profile.modes===3?-.7:-.54)
        if(top)p.rotation.y=angle
        else p.rotation.z=angle
        p.position.add(pivot).sub(shift.copy(pivot).applyQuaternion(p.quaternion))
      }
    }
    if(moving)p.position.x+=travel*current.action
    if(handle)p.position.x+=travel*current.handle
  }
  function commands(){
    const name=tube?'Pump':pistol?'Slide':'Bolt'
    const buttons=[
      ['mag',tube?(target.mag?'Reload shells':'Show shells'):(target.mag?'Reload':'Eject mag')],
      ['action',target.action?'Release '+name.toLowerCase():'Hold '+name.toLowerCase()+' back']
    ]
    if(profile.handle)buttons.push(['handle',target.handle?'Drop handle':'Pull handle'])
    if(selectedSwitch)buttons.push(['selector',(profile.modes===3?'Selector ':'Safety ')+(target.selector+1)+'/'+(profile.modes||2)])
    return buttons
  }
  function restore(){
    for(const p of motion.keys()){p.rotation.set(0,0,0);p.position.setScalar(0);p.visible=true}
    Object.assign(target,state());Object.assign(current,state());transitions.clear()
  }
  return {pose,commands,advance,act,restore,ctrl,target}
}
