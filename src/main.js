import {sequenceAt,passes,sequenceSeconds} from './cycle.js'
import {Hand,Play,Pause,RotateCcw,ScanLine,LayoutGrid,createElement, Info, Volume2, VolumeX, ListTree, Tag, X, Plus, Minus, Scan, Maximize, Minimize,
  Box, ChevronUp, Orbit, Mouse, MousePointer2, ChevronLeft, ChevronRight, Focus, Boxes, Search,
  ChevronDown, BookOpen, Check, ArrowUpRight, Combine} from 'lucide'
import {catalog,keys,views,number,search} from './catalog.js'
import {categories} from './kit.js'
import {mount} from './scene.js'
import {annotationLayer} from './labels.js'
import {createSound} from './audio.js'

const icons={Hand,Play,Pause,RotateCcw,ScanLine,LayoutGrid,Info,Volume2,VolumeX,ListTree,Tag,X,Plus,Minus,Scan,Maximize,Minimize,Box,ChevronUp,
  Orbit,Mouse,MousePointer2,ChevronLeft,ChevronRight,Focus,Boxes,Search,ChevronDown,BookOpen,Check,ArrowUpRight,Combine}
const $=id=>document.getElementById(id)
const icon=(el,name)=>{const svg=createElement(icons[name]);svg.setAttribute('aria-hidden',true);el.replaceChildren(svg)}
for(const node of document.querySelectorAll('[data-i]')) icon(node,node.dataset.i)
const setPressed=(el,t)=>el.setAttribute('aria-pressed',String(t))
const pulse=document.querySelector('.wave')
for(const v of [5,11,17,10,6,16,20,10,5]){
  const bar=document.createElement('i')
  bar.style.height=v+'px'
  pulse.append(bar)
}
const audio=createSound()
function read(key,fallback){
  try{return JSON.parse(localStorage.getItem('gs-'+key))??fallback}catch{return fallback}
}
function save(key,value){
  try{localStorage.setItem('gs-'+key,JSON.stringify(value))}catch{}
}
let volume=read('level',.65), lastLevel=volume||.65, labels=read('labels',true)
function volumeTo(v) {
  volume=v
  if(v)lastLevel=v
  $('volume').value=Math.round(v*100)
  setPressed($('sound'),v>0)
  icon($('sound').firstElementChild,v?'Volume2':'VolumeX')
  $('sound').title=v?'Mute sound':'Enable sound'
  audio.setVolume(v)
  save('level',v)
}
volumeTo(volume)
function knock(part){
  audio.tap(part?.userData)
  if(volume && !matchMedia('(prefers-reduced-motion: reduce)').matches){
    pulse.classList.remove('play')
    requestAnimationFrame(()=>pulse.classList.add('play'))
  }
}
for(const event of ['pointerdown','keydown'])window.addEventListener(event,audio.unlock,{capture:true,passive:true})
$('sound').onclick=()=>{volumeTo(volume?0:lastLevel);knock()}
$('volume').oninput=e=>volumeTo(e.target.value/100)
$('volume').onchange=()=>knock()

const cards=new Map()
const pinned=['ak','m4','glock']
function switchTo(key){
  $('library').close()
  if(model?.key!==key)load(key,scene.target===1?1:0)
}
function setShortcuts(key){
  const slot=catalog[key].kind==='Pistol'?2:catalog[key].origin==='Soviet Union'?0:1
  pinned[slot]=key
  for(const b of Array.from($('weapons').children))if(b.id!=='browse')b.remove()
  for(const id of pinned){
    const btn=document.createElement('button')
    const c=catalog[id]
    btn.innerHTML='<img class="silhouette" src="./portraits/'+id+'.png" alt=""><span>'+c.name+'</span>'
    btn.onclick=()=>switchTo(id)
    setPressed(btn,id===key)
    $('weapons').insertBefore(btn,$('browse'))
  }
  for(const [id,btn] of cards)setPressed(btn,id===key)
}
for(const key of ['ak','akm','m4','m4a1','ar15','m82','r870','mp5','p90','m1911','glock','g19','beretta','eagle']){
  const c=catalog[key]
  if(!c)continue
  const btn=document.createElement('button')
  btn.dataset.category=c.kind==='Pistol'?'Pistols':c.kind==='Submachine gun'?'SMGs':c.kind==='Pump shotgun'?'Shotguns':'Rifles'
  btn.innerHTML='<img src="./portraits/'+key+'.png" alt=""><strong>'+c.name+'</strong><small>'+c.version+'</small>'
  btn.append(createElement(Check))
  btn.onclick=()=>switchTo(key)
  cards.set(key,btn)
  $('gallery').append(btn)
}
for(const text of ['All','Rifles','Pistols','SMGs','Shotguns']){
  const button=document.createElement('button')
  button.textContent=text==='All'?'All '+keys.length:text
  setPressed(button,text==='All')
  button.onclick=()=>{
    for(const b of $('picks').children)setPressed(b,b===button)
    for(const b of cards.values())b.hidden=text!=='All'&&b.dataset.category!==text
    $('gallery').scrollTop=0
  }
  $('picks').append(button)
}
$('browse').onclick=()=>{
  if(playing)pause()
  $('library').showModal()
  $('picks').firstElementChild.click()
  $('gallery').scrollTop=0
}
$('exit').onclick=()=>$('library').close()
let model, selected=null, isolated=false, amount=0, scene, filtered=[], group=''
const layer=annotationLayer($('leaders'),$('tags'),$('axis'),p=>scene.pick(p))
const buttons=new Map()
function indexRows(){
  filtered=search(model.parts,$('find').value,group)
  $('count').textContent=filtered.length+' / '+model.parts.length
  $('rows').replaceChildren()
  buttons.clear()
  for(const p of filtered){
    const button=document.createElement('button')
    button.innerHTML='<span>'+number(p.userData.id)+'</span>'+p.name
    button.append(createElement(ChevronRight))
    setPressed(button,selected===p)
    button.onclick=()=>scene.choose(p,isolated)
    buttons.set(p,button)
    $('rows').append(button)
  }
  if(!filtered.length)$('rows').innerHTML='<p>No matching parts.</p>'
  $('rows').scrollTop=0
}
function setGroup(value){
  group=value
  $('section').value=group
  $('filter').hidden=!group
  $('category').textContent=categories[group]??''
  scene.filter(value)
  indexRows()
}
function select(p,solo){
  if(buttons.has(selected))setPressed(buttons.get(selected),false)
  selected=p;isolated=solo
  document.body.classList.toggle('solo',solo)
  $('detail').hidden=!p
  $('hint').hidden=!!p
  if(!p)return
  knock(p)
  if(buttons.has(p)){
    const button=buttons.get(p)
    setPressed(button,true)
    if(!$('index').hidden)button.scrollIntoView({block:'nearest'})
  }
  const {category,id,ref,sheet}=p.userData
  $('partName').textContent=p.name
  $('partMeta').textContent=number(id)+' · '+categories[category]+(sheet?' · '+sheet:ref?' · '+(model.key==='ak'?'':'Ref ')+ref:'')
  setPressed($('solo'),solo)
  $('soloText').textContent=solo?'Return':'Isolate'
}
function step(dir){
  const pool=filtered.includes(selected)&&filtered.length?filtered:model.parts
  const i=(pool.indexOf(selected)+dir+pool.length)%pool.length
  scene.choose(pool[i],isolated)
}
function draw(info) {
  if(info.xray)return
  layer.paint(info,model,labels)
}
function progress(value,to,silent=false){
  if(!silent && value!==amount && model)audio.travel(value)
  amount=value
  const percent=Math.round(value*100)
  $('stage').classList.toggle('spread',percent>10)
  $('percentage').textContent=percent+'%'
  $('spread').value=percent
  $('spread').style.setProperty('--value',percent+'%')
  if(model && to===undefined && (value===0||value===1)) updateUrl(model.key,value)
  const closed=(to??value)<.999
  const caption=closed?'Explode':'Assemble'
  if($('toggleText').textContent!==caption) {
    $('toggleText').textContent=caption
    icon($('stateIcon'),closed?'Boxes':'Combine')
  }
}
function view(key){
  $('viewName').textContent=views[key]?.[0]||'Free'
  for(const button of $('angles').children)setPressed(button,button.dataset.key===key)
}
function hover(p,e) {
  const tip=$('tooltip')
  tip.hidden=!p
  if(!p)return
  tip.textContent=number(p.userData.id)+' · '+p.name
  const b=$('stage').getBoundingClientRect()
  tip.style.left=Math.max(6,Math.min(b.width-tip.offsetWidth-8,e.clientX-b.left+14))+'px'
  tip.style.top=Math.max(4,e.clientY-b.top-tip.offsetHeight-15)+'px'
}
function load(key,initial=0) {
  const interacted=handling
  if(interacted){initial=0;interactive(false)}
  const restore=showing
  if(restore){initial=0;cycleView(false)}
  layer.clear()
  selected=null;group='';isolated=false
  $('section').innerHTML='<option value="">All assemblies</option>'
  $('find').value=''
  $('filter').hidden=true
  $('hint').hidden=false
  $('detail').hidden=true
  document.body.classList.remove('solo')
  setShortcuts(key)
  audio.model(key)
  amount=initial
  model=null
  model=scene.load(key,initial)
  const {name,kind,version,caliber}=model.meta
  document.title=name+' | Gunsmith'
  $('name').textContent=name
  $('name').classList.toggle('long',name.length>=10)
  $('kind').textContent=kind
  $('variant').textContent=version
  $('caliber').textContent=caliber
  $('total').textContent=number(model.parts.length)
  $('model').setAttribute('aria-label',name+' 3D model. Arrow keys rotate, plus and minus zoom, Home resets.')
  $('stage').dataset.key=key
  for(const [k,text] of Object.entries(categories)){
    if(model.parts.some(p=>p.userData.category===k))$('section').add(new Option(text,k))
  }
  indexRows()
  if(restore)cycleView(true,true)
  if(interacted)interactive(true)
  updateUrl(key,initial)
  $('notice').hidden=true
}
function updateUrl(key,value){
  const url=new URL(location.href)
  if(handling)url.searchParams.set('view','interact')
  else if(showing)url.searchParams.set('view','xray')
  else if(value===1)url.searchParams.set('view','exploded')
  else url.searchParams.delete('view')
  url.searchParams.set('model',key)
  if(location.href!==url.href)history.replaceState(null,'',url)
}
function toggleIndex(open){
  $('index').hidden=!open
  $('list').setAttribute('aria-expanded',String(open))
  document.body.classList.toggle('indexed',open)
  if(open && selected)buttons.get(selected)?.scrollIntoView({block:'nearest'})
  knock()
}
function menu(open){
  $('angles').hidden=!open
  $('camera').setAttribute('aria-expanded',String(open))
}
function toggle(){
  if(handling)return
  if(showing){playPause();return}
  if(isolated)return
  scene.explode(scene.target>.999?0:1,true)
}
function notes(){
  if(playing)pause()
  const {name,info,sources,origin}=model.meta
  $('notesTitle').textContent=name+' · '+info.variant
  const node=$('bodyNotes')
  node.replaceChildren()
  const text=(tag,t)=>{const el=document.createElement(tag);el.textContent=t;node.append(el)}
  text('p',origin+' · '+info.description)
  text('p',model.parts.length+' selectable parts and assemblies. '+info.coverage)
  text('p','Numbers identify parts in this viewer. Source callouts appear beside the selected part when available. The spread shows relative positions in an illustration.')
  if(['ak','akm'].includes(model.key))text('p','Plate numbers map shared visual features to the 63-key AK family sheet. Some numbers cover more than one component.')
  text('p','X-ray shows three illustrated cycles in slow motion. You can scrub through the entire sequence. The brass stack is a representative sample. Motion, spacing, the flash and sound effects are stylized.')
  text('p','Interact animates independent display poses. Use the scene or the matching buttons, then tap Interact again to return to inspection. Controls vary by model. No sequence or safety state is simulated.')
  text('h3','Visual references')
  for(const {title,url} of sources){
    const a=document.createElement('a')
    a.href=url
    a.textContent=title
    a.target='_blank'
    a.rel='noopener noreferrer'
    a.append(createElement(ArrowUpRight))
    node.append(a)
  }
  $('notes').showModal()
  $('notes').scrollTop=0
}
$('about').onclick=notes
$('sources').onclick=notes
$('done').onclick=()=>$('notes').close()
for(const dialog of document.querySelectorAll('dialog'))dialog.onclick=e=>{
  if(e.target!==dialog)return
  const {left,top,right,bottom}=dialog.getBoundingClientRect()
  if(e.clientX<left||e.clientX>right||e.clientY<top||e.clientY>bottom)dialog.close()
}
$('list').onclick=()=>toggleIndex($('index').hidden)
$('close').onclick=()=>toggleIndex(false)
$('find').oninput=indexRows
$('section').onchange=e=>{knock();setGroup(e.target.value)}
$('clearCategory').onclick=()=>setGroup('')
$('camera').onclick=()=>menu($('angles').hidden)
for(const [k,[title]] of Object.entries(views)){
  const btn=document.createElement('button')
  btn.textContent=title
  btn.dataset.key=k
  btn.append(createElement(Check))
  btn.onclick=()=>{menu(false);knock();scene.view(k)}
  $('angles').append(btn)
}
document.addEventListener('pointerdown',e=>{if(!e.target.closest('.cam'))menu(false)})
setPressed($('labels'),labels)
$('labels').onclick=()=>{
  labels=!labels
  setPressed($('labels'),labels)
  save('labels',labels)
  knock()
  scene.wake()
}
$('prev').onclick=()=>step(-1)
$('next').onclick=()=>step(1)
$('dismiss').onclick=()=>scene.choose(null)
$('solo').onclick=()=>scene.choose(selected,!isolated)
$('spread').oninput=e=>scene.explode(e.target.value/100)
$('explode').onclick=toggle
$('plus').onclick=()=>{knock();scene.zoomAt(1.28)}
$('minus').onclick=()=>{knock();scene.zoomAt(1/1.28)}
$('reset').onclick=()=>{knock();scene.view(showing||(!handling&&amount)?'left':'studio')}
function fullscreen(){
  const on=!!document.fullscreenElement || document.body.classList.contains('focus-mode')
  if(document.fullscreenElement)document.exitFullscreen()
  else if(on)document.body.classList.remove('focus-mode')
  else{
    document.body.classList.add('focus-mode')
    document.documentElement.requestFullscreen?.().catch(()=>{})
  }
  icon($('fullscreen'),on?'Maximize':'Minimize')
  $('fullscreen').setAttribute('aria-label',on?'Fullscreen':'Exit fullscreen')
  $('fullscreen').title=$('fullscreen').getAttribute('aria-label')
}
document.addEventListener('fullscreenchange',()=>{
  if(!document.fullscreenElement){
    document.body.classList.remove('focus-mode')
    icon($('fullscreen'),'Maximize')
    $('fullscreen').setAttribute('aria-label','Fullscreen')
    $('fullscreen').title='Fullscreen'
  }
})
$('fullscreen').onclick=fullscreen
document.addEventListener('keydown',e=>{
  if(document.querySelector('dialog[open]') || e.ctrlKey || e.altKey || e.metaKey)return
  if(e.key==='Escape'){
    if(!$('angles').hidden)menu(false)
    else if(handling)interactive(false)
    else if(showing)cycleView(false)
    else if(isolated)scene.choose(selected)
    else if(selected)scene.choose(null)
    else if(!$('index').hidden)toggleIndex(false)
    else if(document.body.classList.contains('focus-mode'))fullscreen()
    return
  }
  if(e.target.matches('select,input,button'))return
  if(e.key===' '){e.preventDefault();if(!e.repeat)toggle()}
  if(e.key==='Home')scene.view(showing||(!handling&&amount)?'left':'studio')
})
let handling=false
const actions=new Map()
function commands(items,state,id){
  for(const [key,text] of items){
    if(!actions.has(key)){
      const b=document.createElement('button')
      b.className='dark';b.onclick=()=>scene.command(key)
      actions.set(key,b)
      $('actions').append(b)
    }
    const button=actions.get(key)
    button.textContent=text
    setPressed(button,!!state[key])
  }
  if(id){
    const description={
      mag:model.key==='r870'?(state.mag?'Shells shown':'Tube loaded'):(state.mag?'Magazine out':'Magazine seated'),
      handle:state.handle?'Handle back':'Handle released',
      action:state.action?'Held open':'Returned',
      selector:items.find(([k])=>k==='selector')?.[1],
    }
    $('poseName').textContent=description[id]
    if(id==='selector')knock()
    else audio.cue(id==='mag'?(state.mag?'extract':'chamber'):state[id]?'feed':'chamber')
  }
}
function interactive(on){
  if(handling===on)return
  if(on){
    if(showing)cycleView(false)
    if(!$('index').hidden)toggleIndex(false)
    if(group)setGroup('')
    $('poseName').textContent='Tap a moving part'
    actions.clear()
    $('actions').replaceChildren()
  }
  handling=on
  document.body.classList.toggle('handling',on)
  $('handling').hidden=!on
  setPressed($('interact'),on)
  layer.clear()
  scene.toggleHandling(on)
  if(!on)progress(scene.target,undefined,true)
  updateUrl(model.key,scene.target)
}
$('interact').onclick=()=>interactive(!handling)
let showing=false, position=0, playing=0, previousCue='', restoreFilter='', restoreIndex=false, previousTime
function move(value,sound=false){
  position=value
  const frame=sequenceAt(value)
  const {title,cue,index}=frame
  if(previousCue!==cue){
    if(sound)audio.cue(cue)
    previousCue=cue
  }
  const count='Cycle '+(index+1)+' / '+passes
  if($('pass').textContent!==count)$('pass').textContent=count
  if($('phase').textContent!==title)$('phase').textContent=title
  $('time').value=Math.round(value*Number($('time').max))
  $('time').setAttribute('aria-valuetext',count+', '+title+', '+Math.round(value*100)+'%')
  scene.scrub(frame)
}
function pause(){
  cancelAnimationFrame(playing)
  playing=0
  icon($('play').firstElementChild,'Play')
  $('playText').textContent=position>=1?'Replay':'Play'
}
function advance(now){
  const delta=Math.min(.085,Math.max(0,(now-previousTime)/1000))
  previousTime=now
  move(Math.min(1,position+delta/sequenceSeconds),true)
  if(position>=1)pause()
  else playing=requestAnimationFrame(advance)
}
function playPause(){
  if(playing){pause();return}
  if(position>=1)move(0)
  icon($('play').firstElementChild,'Pause')
  $('playText').textContent='Pause'
  previousTime=performance.now()
  playing=requestAnimationFrame(advance)
}
function cycleView(on,autoplay=true){
  if(on===showing)return
  if(handling)interactive(false)
  if(on){
    restoreFilter=group
    restoreIndex=!$('index').hidden
    if(restoreIndex)toggleIndex(false)
    if(group)setGroup('')
  }
  showing=on
  scene.cutaway(on)
  document.body.classList.toggle('xray',on)
  $('cycle').hidden=!on
  setPressed($('xray'),on)
  layer.clear()
  move(0);pause()
  if(on){
    if(autoplay&&!matchMedia('(prefers-reduced-motion: reduce)').matches)playPause()
  }else{
    progress(scene.target,undefined,true)
    if(restoreFilter)setGroup(restoreFilter)
    if(restoreIndex)toggleIndex(true)
  }
  updateUrl(model.key,scene.target)
}
$('xray').onclick=()=>cycleView(!showing)
$('play').onclick=playPause
$('rewind').onclick=()=>{move(0);previousTime=performance.now();if(!playing)playPause()}
$('time').oninput=e=>{move(e.target.value/e.target.max);pause()}
document.addEventListener('visibilitychange',()=>{if(document.hidden && playing)pause()})
function context(lost){
  if(lost)pause()
  $('notice').hidden=!lost
  $('notice').textContent='Restoring 3D view'
}
try {
  scene=mount($('model'),{progress,view,select,draw,hover,context,commands})
  const params=new URLSearchParams(location.search)
  const key=params.get('model')
  load(keys.includes(key)?key:'ak',params.get('view')==='exploded'?1:0)
  if(params.get('view')==='interact')interactive(true)
  if(params.get('view')==='xray')cycleView(true,true)
} catch(error){
  console.error(error)
  $('notice').hidden=false
  $('notice').textContent='3D view unavailable. Enable hardware acceleration and reload.'
}
