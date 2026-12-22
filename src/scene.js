import {createHandling} from './handling.js'
import {animateCycle,resetCycle,sequenceAt} from './cycle.js'
import * as T from 'three'
import { dispose } from './kit.js'
import { clamp, createModel, progress, views } from './catalog.js'
import { studioMap } from './studio.js'

const rad=Math.PI, vec=()=>new T.Vector3()
const shortest=(a,b)=>a+Math.atan2(Math.sin(b-a),Math.cos(b-a))
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
const ease=(from,to,t)=>Math.abs(from-to)<.0001?to:from+(to-from)*t
const normal = new T.Color(0xffb64a)

export function mount(canvas,events) {
  const renderer=new T.WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'high-performance'})
  renderer.toneMapping=T.ACESFilmicToneMapping
  renderer.toneMappingExposure=1.15
  const scene=new T.Scene(), camera=new T.OrthographicCamera(-1,1,1,-1,.01,1200)
  const gen=new T.PMREMGenerator(renderer), map=studioMap()
  const env=gen.fromEquirectangular(map)
  scene.environment=env.texture
  scene.environmentIntensity=1.05
  gen.dispose()
  map.dispose()
  scene.add(new T.HemisphereLight(0xf6faff,0xcac9c7,.86))
  for(const [p,color,power] of [
    [[-3,6,4],0xfff6e8,2.7],[[2,3,-4],0xc8e0ff,4.45],[[2,-2,2],0xe4efff,1.08],
  ]){
    const light=new T.DirectionalLight(color,power)
    light.position.fromArray(p)
    scene.add(light)
  }
  const ray=new T.Raycaster()
  const pointers=new Map()
  let model, selected=null, hover=null, isolated=false, category='', zoom=1, az=0,el=0,roll=0
  let panX=0,panY=0,amount=0, desired=0, w=1,h=1,px=1,fit=0
  let frame=0,last=0, play=null, press=null, angle, elevation, bank
  let fitCenter=vec()
  let handling=null
  function toggleHandling(on){
    if(handling){
      handling.restore()
      handling=null
      amount=desired=savedAmount
      view(amount?'left':'studio',true)
    } else if(on){
      savedAmount=play?.to??amount
      play=null;amount=desired=0
      choose(null)
      view('studio',true)
      handling=createHandling(model)
      events.commands(handling.commands(),handling.target)
    }
    fit=0;wake()
  }
  function command(id){
    if(!handling)return
    clearHover()
    handling.act(id,performance.now(),reduced.matches)
    events.commands(handling.commands(),handling.target,id)
    wake()
  }
  function pick(p){
    if(handling){
      const id=handling.ctrl.get(p)
      if(id)command(id)
    }else choose(p)
  }
  let xray=false, cycleFrame=sequenceAt(0), savedAmount=0
  const active=new Map()
  const glow=new T.Sprite(new T.SpriteMaterial({color:0xffaf43,transparent:true,depthWrite:false,blending:T.AdditiveBlending}))
  const gradient=document.createElement('canvas')
  gradient.width=gradient.height=96
  const c=gradient.getContext('2d'), circle=c.createRadialGradient(48,48,0,48,48,48)
  circle.addColorStop(0,'#fff');circle.addColorStop(.35,'#ffffff90');circle.addColorStop(1,'#ffffff00')
  c.fillStyle=circle;c.fillRect(0,0,96,96)
  glow.material.map=new T.CanvasTexture(gradient)
  glow.visible=false;scene.add(glow)
  const glass=opacity=>new T.MeshPhongMaterial({color:0x91b5c8,emissive:0x1d465a,shininess:50,
    transparent:true,depthWrite:false,opacity,side:T.FrontSide})
  const shell=glass(.135),accent=glass(.39),faint=glass(.071)
  function cutaway(on){
    if(xray===on)return
    if(on){
      savedAmount=play?.to??amount
      play=null
      amount=desired=0
      category=''
      choose(null)
      view('left',true)
    }else{
      amount=desired=savedAmount
      view(amount?'left':'studio',true)
    }
    xray=on;cycleFrame=sequenceAt(0);glow.visible=false
    if(!on)resetCycle(model.cycle)
    const {spec}=model.cycle
    for(const p of model.parts){
      p.rotation.set(0,0,0)
      for(const mesh of p.children){
        const {category,id}=p.userData
        const mat=mesh.userData.finish
        if(!on)mesh.material=mat
        else if(category==='ammo'){
          if(!active.has(mat)){
            const bright=mat.clone()
            bright.emissive.copy(mat.color).multiplyScalar(.42)
            active.set(mat,bright)
          }
          mesh.material=active.get(mat)
        }else mesh.material=spec.moving.includes(id)?accent:category==='action'||category==='magazine'?faint:shell
      }
    }
    fit=0;wake()
  }
  function scrub(frame){cycleFrame=frame;wake()}
  const lightUp=(part, strength)=>{
    if(!part)return
    for(const mesh of part.children) {
      const mat=mesh.userData.finish
      if (!strength) {mesh.material=mat;continue}
      const key=mat.uuid+':'+strength
      if (!active.has(key)) {
        const lit=mat.clone()
        if(lit.emissive)lit.emissive.copy(normal)
        else lit.color.copy(normal)
        active.set(key,lit)
      }
      mesh.material=active.get(key)
      mesh.material.emissiveIntensity=strength
    }
  }
  function clearHover(){
    if(hover && hover!==selected) lightUp(hover,0)
    hover=null
    canvas.classList.remove('over')
    events.hover(null)
  }
  const wake=()=>{if(!frame)frame=requestAnimationFrame(render)}
  function size(){
    const nextW=canvas.clientWidth,nextH=canvas.clientHeight
    if(!nextW || !nextH)return
    w=nextW;h=nextH
    const ratio=Math.min(2.25,window.devicePixelRatio||1,Math.sqrt(3650000/(w*h)))
    renderer.setPixelRatio(ratio)
    renderer.setSize(w,h,false)
    fit=0
    wake()
  }
  const observer=new ResizeObserver(size)
  observer.observe(canvas)
  size()

  // Compare projected bounds rather than world dimensions. Small parts keep
  // fitting the screen when rotated or selected from the catalog.
  const right=vec(), up=vec(), forward=vec(), origin=vec(), center=vec(), extents=vec()
  function align(dt) {
    const step=reduced.matches ? 1 : 1-Math.exp(-dt*14)
    az=ease(az,angle,step);el=ease(el,elevation,step);roll=ease(roll,bank,step)
    camera.rotation.set(-el,az,roll,'YXZ')
    right.set(1,0,0).applyQuaternion(camera.quaternion)
    up.set(0,1,0).applyQuaternion(camera.quaternion)
    forward.set(0,0,1).applyQuaternion(camera.quaternion)
    let l=Infinity,r=-Infinity,top=-Infinity,bottom=Infinity
    for (const p of model.parts) {
      const meta=p.userData
      p.visible=isolated?p===selected:!category || category===meta.category
      if(!handling&&!xray&&!isolated&&!category&&meta.category==='ammo'&&amount===0&&selected!==p)p.visible=false
      if(xray && meta.category==='action' && !model.cycle.spec.moving.includes(meta.id))p.visible=false
      if(xray && meta.category==='magazine' && model.cycle.spec.mag!==meta.id)p.visible=false
      p.position.copy(meta.offset).multiplyScalar(amount)
      if(handling)handling.pose(p)
      if(!p.visible)continue
      center.copy(meta.center).add(p.position)
      extents.copy(meta.size).multiplyScalar(.5)
      const x=center.dot(right),y=center.dot(up)
      const halfW=Math.abs(extents.x*right.x)+Math.abs(extents.y*right.y)+Math.abs(extents.z*right.z)
      const halfH=Math.abs(extents.x*up.x)+Math.abs(extents.y*up.y)+Math.abs(extents.z*up.z)
      l=Math.min(l,x-halfW);r=Math.max(r,x+halfW)
      bottom=Math.min(bottom,y-halfH);top=Math.max(top,y+halfH)
    }
    // Frame the full arc once, independently of the current playback pose.
    if(xray){
      const {style,size,target}=model.cycle.spec
      center.set(target+1.85*size,style==='top'?-28:1.72*size,style==='top'?0:-size)
      const x=center.dot(right), y=center.dot(up)
      l=Math.min(l,x);r=Math.max(r,x)
      bottom=Math.min(bottom,y);top=Math.max(top,y)
    }
    const margin=xray?.88:isolated?.71:category?.81:w<735?.915:w<1250?.825:.852
    const ideal=Math.min(w*margin/(r-l),h*(xray?.84:isolated?.70:amount>.1?.81:.735)/(top-bottom))
    origin.copy(right).multiplyScalar((r+l)*.5).addScaledVector(up,(top+bottom)*.5)
    // Fixed camera scale during orbit prevents the long axis pumping as the
    // object crosses an end-on view. A named view can explicitly refit.
    if (!fit) {fit=ideal;fitCenter.copy(origin)}
    else if(!manual || play) {fit=ease(fit,ideal,step);fitCenter.lerp(origin,step)}
    else fitCenter.copy(origin)
    px=fit*zoom
    camera.position.copy(fitCenter).addScaledVector(forward,400)
      .addScaledVector(right,-panX/px).addScaledVector(up,panY/px)
    camera.left=-w*.5/px;camera.right=-camera.left
    camera.top=h*.5/px;camera.bottom=-camera.top
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    return az!==angle || el!==elevation || roll!==bank ||
      (!manual && (fit!==ideal || fitCenter.distanceToSquared(origin)>.0000001))
  }
  function project(p,coords){
    const v=coords ? center.fromArray(coords) : center.copy(p.userData.center)
    v.add(p.position).project(camera)
    return {x:(1+v.x)*w*.5,y:(1-v.y)*h*.5}
  }
  let manual=false
  function render(frameTime) {
    frame=0
    if(!model)return
    const dt=Math.min(.075,(frameTime-last)/1000)
    last=frameTime
    if(play) {
      const t=clamp((frameTime-play.start)/play.duration)
      desired=T.MathUtils.lerp(play.from,play.to,progress(t))
      if(t>=1) { desired=play.to;play=null }
    }
    if(amount!==desired) {
      amount=desired
      events.progress(amount,play?.to)
    }
    const posing=handling?.advance(frameTime)
    const moving=align(dt)
    if(xray){
      const pose=animateCycle(model,cycleFrame.t,cycleFrame.index)
      glow.position.fromArray(pose.position)
      glow.visible=pose.flash>.01
      glow.material.opacity=.87*pose.flash
      glow.scale.setScalar(model.cycle.spec.size*1.94)
    }
    renderer.render(scene,camera)
    events.draw({handling,xray,project,selected,isolated,category,amount,w,h,zoom,px,up,right,forward})
    if(play||moving||posing)wake()
  }
  function view(key,instant=false) {
    const [,x,y,z]=views[key]
    angle=shortest(az,x);elevation=y;bank=z
    if(instant || reduced.matches) {az=angle;el=elevation;roll=bank;fit=0}
    resetFit()
    events.view(key)
  }
  function resetFit(){
    manual=false
    panX=panY=0;zoom=1
    clearHover()
    wake()
  }
  function choose(p,solo=false) {
    if(xray||handling)return
    clearHover()
    lightUp(selected,0)
    if(solo || isolated){fit=0;resetFit()}
    selected=p
    isolated=!!p && solo
    if(!isolated && p)lightUp(p,.36)
    events.select(p,isolated)
    wake()
  }
  function filter(name){
    category=name
    fit=0;resetFit()
    choose(null)
  }
  function load(key,initial=0){
    if(model) {
      if(handling)toggleHandling(false)
      cutaway(false)
      clearHover()
      for(const p of model.parts)scene.remove(p)
      dispose(model)
      active.forEach(mat=>mat.dispose());active.clear()
    }
    model=createModel(key)
    selected=hover=null
    category='';isolated=false;play=null
    scene.add(...model.parts)
    amount=desired=initial
    view(initial===1?'left':'studio',true)
    events.progress(amount)
    wake()
    return model
  }
  function zoomAt(factor,x=w*.5,y=h*.5) {
    const old=zoom
    zoom=clamp(zoom*factor,.36,24)
    panX=(panX-x+w*.5)*zoom/old+x-w*.5
    panY=(panY-y+h*.5)*zoom/old+y-h*.5
    clearHover()
    wake()
  }
  function explode(value,animate=false){
    clearHover()
    if(xray)return
    if(isolated)choose(null)
    if(manual || zoom!==1 || panX||panY) resetFit()
    // A nearly orthographic elevation keeps the diagram rows legible.
    if(animate) view(value===1?'left':'studio')
    play=null
    if(animate && value!==amount && !reduced.matches) {
      play={from:amount,to:value,start:performance.now(),duration:400+Math.abs(value-amount)*1340}
    } else {
      desired=value
      if(!animate)fit=0
    }
    wake()
  }
  function hit(e){
    if(xray)return
    const rect=canvas.getBoundingClientRect()
    const x=e.clientX-rect.left,y=e.clientY-rect.top
    ray.setFromCamera({x:x/w*2-1,y:1-2*y/h},camera)
    const visible=model.parts.filter(p=>p.visible)
    const hits=ray.intersectObjects(visible,true)
    const direct=hits[0]?.object.parent
    if(handling){
      if(handling.ctrl.has(direct))return direct
      const near=hits.find(h=>handling.ctrl.has(h.object.parent)&&h.distance-hits[0].distance<.95)
      return near?.object.parent
    }
    if(direct || !amount)return direct
    let closest,dist=e.pointerType==='touch'?15:7
    for(const p of visible){
      const v=project(p)
      const d=Math.hypot(v.x-x,v.y-y)
      if(d<dist){dist=d;closest=p}
    }
    return closest
  }
  function orbit(dx,dy){
    manual=true
    const k=3.7/Math.max(360,Math.min(920,w))
    az=angle-=dx*k
    el=elevation=clamp(elevation+dy*k,-rad/2,rad/2)
    events.view('free')
    wake()
  }
  function pinch(){
    const [a,b]=pointers.values()
    return [Math.max(3,Math.hypot(a.x-b.x,a.y-b.y)),(a.x+b.x)/2,(a.y+b.y)/2]
  }
  canvas.addEventListener('wheel',e=>{
    e.preventDefault()
    zoomAt(Math.exp(-clamp(e.deltaY,-150,150)*.00165),e.offsetX,e.offsetY)
  },{passive:false})
  canvas.addEventListener('contextmenu',e=>e.preventDefault())
  canvas.addEventListener('pointerdown',e=>{
    clearHover()
    canvas.setPointerCapture(e.pointerId)
    pointers.set(e.pointerId,{x:e.offsetX,y:e.offsetY})
    press=pointers.size===1?{x:e.clientX,y:e.clientY}:null
    canvas.classList.add('drag')
  })
  canvas.addEventListener('pointermove',e=>{
    const last=pointers.get(e.pointerId)
    if(!last) {
      if(!model||pointers.size||e.pointerType==='touch'||play)return
      const p=hit(e)
      if(p!==hover) {
        clearHover()
        hover=p
        if(p && p!==selected)lightUp(p,.16)
        canvas.classList.toggle('over',!!p)
        wake()
      }
      if(p)events.hover(p,e)
      return
    }
    const dx=e.offsetX-last.x,dy=e.offsetY-last.y
    const multi=pointers.size>1
    const before=multi?pinch():null
    pointers.set(e.pointerId,{x:e.offsetX,y:e.offsetY})
    if(press && Math.hypot(e.clientX-press.x,e.clientY-press.y)>4)press=null
    if(multi){
      const [span,x,y]=pinch()
      zoomAt(span/before[0],before[1],before[2])
      panX+=x-before[1];panY+=y-before[2]
    } else if(e.buttons>1||e.shiftKey) {panX+=dx;panY+=dy;wake()}
    else if(!press)orbit(dx,dy)
  })
  function release(e) {
    if(e.type==='pointerup' && press && e.button===0 && model) {
      const p=hit(e)
      if(handling)pick(p)
      else if(p && p!==selected)choose(p)
      else if(!isolated)choose(null)
    }
    pointers.delete(e.pointerId)
    press=null
    if(!pointers.size)canvas.classList.remove('drag')
  }
  canvas.addEventListener('pointerleave',()=>{clearHover();wake()})
  canvas.addEventListener('pointercancel',release)
  canvas.addEventListener('pointerup',release)
  canvas.addEventListener('dblclick',e=>{const p=hit(e);if(p)choose(p,true)})
  canvas.addEventListener('keydown',e=>{
    const d={ArrowRight:[-20,0],ArrowLeft:[20,0],ArrowUp:[0,20],ArrowDown:[0,-20]}
    if(d[e.key]) {e.preventDefault();orbit(...d[e.key])}
    if(['=','+','-'].includes(e.key))zoomAt(e.key==='-'?.8:1.25)
  })
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();events.context(true)})
  canvas.addEventListener('webglcontextrestored',()=>{events.context(false);wake()})
  return {load,command,toggleHandling,pick,cutaway,scrub,choose,filter,view,explode,zoomAt,wake,resetFit,
    get target(){return play?.to ?? desired},
    get playing(){return !!play},
  }
}
