import * as T from 'three'

// Positions refer to the drawings, in arbitrary scene units. The timeline is
// an explanatory animation with exaggerated clearances and dwell, not a
// mechanical or ballistic simulation.
const layouts={
  ak:    {style:'rifle',size:5.85,at:[1,-3],target:-7,muzzle:-50,moving:[67,70],mag:60},
  m4:    {style:'rifle',size:6.1,at:[1,-4.4],target:-5,muzzle:-50,moving:[54,58],mag:127},
  glock: {style:'pistol',size:13.1,at:[14,-11.5],target:0,muzzle:-50,moving:[1,4,5,6],mag:34},
  m1911: {style:'pistol',size:13.8,at:[13,-14],target:0,muzzle:-51,moving:[2,3,4],mag:46},
  beretta:{style:'pistol',size:13.6,at:[13,-13],target:0,muzzle:-52,moving:[3,4,5],mag:21},
  eagle: {style:'pistol',size:16,at:[18,-15],target:0,muzzle:-52,moving:[3,5,10],mag:8},
  m82:   {style:'rifle',size:10,at:[13,-6.9],target:1,muzzle:-50,moving:[58,59],mag:8},
  mp5:   {style:'pistol',size:4.15,at:[-12.2,-5],target:-16,muzzle:-50,moving:[49,50],mag:16},
  p90:   {style:'top',size:4.4,at:[13,4.35],target:3,muzzle:-50,moving:[29],mag:6},
  r870:  {style:'tube',size:5.36,at:[-3.7,-2.65],target:-2.9,muzzle:-50,moving:[4,26,27],mag:6}
}
layouts.akm=layouts.ak
layouts.m4a1={...layouts.m4,moving:[38,42],mag:97}
layouts.ar15={...layouts.m4a1,muzzle:-54}
layouts.g19={...layouts.glock,muzzle:-44}
const {lerp,smoothstep}=T.MathUtils
const steps=[
  [0,'Magazine','rest'],[.055,'Feed','feed'],[.30,'Chamber','chamber'],
  [.435,'Fire','flash'],[.562,'Extract','extract'],[.747,'Eject','eject'],[.953,'Cycle complete','end']
]
export function stageAt(value){
  let index=0
  while(index+1<steps.length && value>=steps[index+1][0])index++
  const [,title,cue]=steps[index]
  return {title,cue}
}
export const passes=3
export const sequenceSeconds=passes*6.2

// Keep the last frame of the last pass reachable, including on reverse seeks.
export function sequenceAt(position){
  if(!Number.isFinite(position)||position<0||position>1)throw RangeError('Expected normalized sequence position')
  const index=Math.min(passes-1,Math.floor(position*passes))
  const t=position*passes-index
  const {title,cue}=stageAt(t)
  return {index,t,title:cue==='end'&&index<passes-1?'Next cycle':title,cue}
}
export function addIllustration(k,key){
  const spec=layouts[key], {style,size:L,at:[x,y]}=spec
  const {part,tube,cyl,m}=k
  const shell=style==='tube',top=style==='top', pointed=style==='rifle'||top
  const radius=L*(shell?.164:pointed?.091:.156)
  const newFinish=(name,color,metalness,roughness)=>new T.MeshStandardMaterial({name,color,metalness,roughness})
  const gold=newFinish('Brass',0xe5a43e,.65,.32), bronze=newFinish('Copper',0xce6334,.63,.34)
  const dark=newFinish('Case recess',0x402816,.42,.46),prime=newFinish('Nickel',0xe3d3a0,.72,.3)
  const hull=newFinish('Shell hull',0xcc3825,.09,.49)
  const yaw=top?Math.PI/2:0
  function draw(body,tip,at,angle=0){
    const pivot=new T.Group(),nose=body===tip?pivot:new T.Group()
    body.add(pivot)
    if(nose!==pivot)tip.add(nose)
    for(const g of [pivot,nose]){g.position.fromArray(at);g.rotation.y=angle}
    const length=pointed?.7:shell?.94:.745
    const color=shell?hull:gold
    tube(pivot,color,[L*(.43-length*.5),0,0],radius,.79*radius,length*L,'x',16)
    cyl(pivot,dark,[L*(.455-length),0,0],radius*.81,L*.04,'x',16)
    for(const [u,w,r,mat] of [[.47,.06,1.04,gold],[.414,.052,.88,dark],[.494,.016,.49,prime]])
      cyl(pivot,mat,[u*L,0,0],radius*r,w*L,'x',20)
    if(shell){
      cyl(pivot,gold,[L*.36,0,0],radius*1.023,L*.14,'x',18)
      for(let j=0;j<5;j++)cyl(nose,m.edge,[-L*.48,.64*radius*Math.cos(1.257*j),.64*radius*Math.sin(1.257*j)],radius*.284,L*.071,'x',10)
    }else{
      if(pointed)cyl(pivot,gold,[-.225*L,0,0],radius*.74,.1*L,'x',20,radius)
      const profile=pointed?[[.18,-.505],[.6,-.405],[.73,-.34],[.73,-.247]]:
        [[.22,-.5],[.52,-.485],[.77,-.435],[.86,-.382],[.86,-.285]]
      const pts=[[0,profile[0][1]],...profile,[0,profile.at(-1)[1]]].map(([r,x])=>new T.Vector2(r*radius,x*L))
      const copper=new T.Mesh(new T.LatheGeometry(pts,20),bronze)
      copper.rotation.z=-Math.PI*.5
      nose.add(copper)
    }
  }
  const stack=part(shell?'Shells in tube':'Magazine rounds','ammo',[0,0,0])
  const body=part(shell?'Shell casing':'Cartridge case','ammo',[0,0,0])
  const tip=part(shell?'Shot cluster':'Projectile','ammo',[0,0,0])
  const loc=i=>{
    if(shell)return[x-i*L*1.06,y,0]
    if(top)return[x-i*radius*2.15,y,0]
    const t=i*radius*2.12
    if(key==='ak'||key==='akm')return [x-.023*t*t,y-t,0]
    if(key==='mp5')return[x-.017*t*t,y-t,0]
    if(style==='pistol')return[x+.35*t,y-t,0]
    return [x-.006*t*t,y-t,0]
  }
  const n=shell?3:top?35:key==='m82'?3:key==='eagle'||key==='g19'?5:key==='mp5'?13:pointed?12:7
  for(let i=1;i<=n;i++)draw(stack,stack,loc(i),yaw)
  draw(body,tip,loc(0),yaw)
  const mag=k.parts[spec.mag-1].userData
  for(const p of [stack,body,tip])p.userData.offset.copy(mag.offset)
  stack.userData.offset.x+=top?0:1.65*L
  stack.userData.offset.y+=top?9:0
  body.userData.offset.copy(stack.userData.offset)
  tip.userData.offset.copy(stack.userData.offset)
  if(shell){body.userData.offset.x+=L*.35;tip.userData.offset.x+=L*.35}
  tip.userData.offset.x-=top?0:L*.24
  tip.userData.offset.y+=top?L*.35:0
  tip.userData.offset.z+=top?L*.3:0
  k.cycle={stack,body,tip,spec,slots:Array.from({length:n+1},(_,i)=>loc(i))}
}

// Batch preserves drawing order for each finish. A single morph per
// finish moves each sample to its own next slot, including curved stacks.
// Only the exposed range changes between passes, with no per-frame rebuild.
function prepareStack({stack,slots}){
  const n=slots.length-1
  for(const mesh of stack.children){
    const geo=mesh.geometry
    const source=geo.attributes.position
    const stride=source.count/n
    if(!Number.isInteger(stride)||geo.index.count%n)throw Error('Unexpected sample layout')
    const next=source.clone()
    for(let i=0;i<n;i++){
      const [x,y]=slots[i], [sx,sy]=slots[i+1]
      for(let j=i*stride;j<(i+1)*stride;j++)
        next.setXYZ(j,source.getX(j)+x-sx,source.getY(j)+y-sy,source.getZ(j))
    }
    geo.morphAttributes.position=[next]
    mesh.updateMorphTargets()
  }
}

export function resetCycle({stack,body,tip}){
  for(const mesh of stack.children){
    mesh.geometry.setDrawRange(0,Infinity)
    if(mesh.morphTargetInfluences)mesh.morphTargetInfluences[0]=0
  }
  body.scale.setScalar(1)
  tip.visible=body.visible=true
}

export function animateCycle(model,t,index=0) {
  const {stack,body,tip,spec}=model.cycle
  const {style,size,at:[x,y],target,muzzle,moving}=spec
  if(!Number.isFinite(t)||t<0||t>1)throw RangeError('Expected normalized cycle position')
  if(!Number.isInteger(index)||index<0||index>=passes)throw RangeError('Unexpected cycle index')
  if(!stack.children[0].morphTargetInfluences)prepareStack(model.cycle)
  const step=(a,b)=>smoothstep(t,a,b)
  const feed=step(.055,.3),extract=step(.562,.752),eject=step(.747,.979)
  const fire=step(.435,.561)
  const pump=style==='tube',top=style==='top'
  const L=size, action=(1-feed)+extract
  for(const id of moving)model.parts[id-1].position.x=action*L*(style==='pistol'?.74:.93)
  const dx=pump?L*1.4*step(.055,.148)*(1-step(.16,.3)):0
  const angle=top?-step(.074,.214)*Math.PI/2:0
  const xx=lerp(x,target,pump?step(.16,.3):feed)+dx
  const yy=lerp(y,0,step(pump?.119:.055,.239))
  const spin=eject*(top?-4.2:5.1)
  const outX=xx+L*(extract*1.12+eject*(top?.22:1.15))
  const outY=top?yy-eject*27:yy+L*(eject*3.1-eject*eject*1.8)
  const outZ=top?0:-eject*L*1.25
  function place(group,tx,ty,tz,roll){
    group.rotation.set(0,angle,roll)
    group.position.set(x,y,0).applyQuaternion(group.quaternion).multiplyScalar(-group.scale.x)
    group.position.x+=tx;group.position.y+=ty;group.position.z+=tz
  }
  body.scale.setScalar(index===passes-1?1:1-step(.933,.995))
  body.visible=body.scale.x>0
  place(body,outX,outY,outZ,spin)
  place(tip,lerp(xx,muzzle-L*.25,fire),yy,0,0)
  tip.visible=t<.56
  const n=model.cycle.slots.length-1
  const shift=step(.29,.64)
  for(const mesh of stack.children){
    const geo=mesh.geometry
    geo.setDrawRange(0,geo.index.count/n*(n-index))
    mesh.morphTargetInfluences[0]=shift
  }
  const flash=t>=.435&&t<.523?Math.exp(-37*(t-.435)):0
  return {flash,position:[target,0,0]}
}
