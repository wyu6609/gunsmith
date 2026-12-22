import { clamp,number } from './catalog.js'

export function annotationLayer(lines,holder,axis,select) {
  const labels=new Map()
  let previous=''
  function paint({handling,project,selected,isolated,category,amount,w,h,px,right,up,forward},model,enabled) {
    const logical= Math.min(w,h)
    const ready=enabled && !isolated && !category && h>200
    const compact=w<670
    const landmarks=ready?model.meta.landmarks.slice():[]
    if(ready&&amount>.63&&!compact)landmarks.push([model.cycle.stack.userData.id,-1,'Ammunition'])
    if(handling && ready){
      landmarks.length=0
      const used=new Set()
      for(const [p,cmd] of handling.ctrl){
        if(used.has(cmd)||!p.visible||p.userData.category==='ammo')continue
        if(cmd==='mag' && p.userData.id!==model.cycle.spec.mag)continue
        if(cmd==='action' && !model.cycle.spec.moving.includes(p.userData.id))continue
        if(cmd==='handle' && model.key==='p90' && p.userData.id!==14)continue
        used.add(cmd)
        const name={mag:model.key==='r870'?'Shells':'Magazine',handle:'Handle',action:model.meta.kind==='Pistol'?'Slide':model.key==='r870'?'Pump':'Bolt',selector:'Switch'}[cmd]
        landmarks.push([p.userData.id,cmd==='mag'||cmd==='selector'?-1:1,name])
      }
    }
    const items=[]
    if(!isolated && enabled) {
      if(selected)items.push([selected,1,selected.name])
      else if(ready){
        for(const [id,dir,title,x,y] of landmarks){
          const p=model.parts[id-1]
          if(!p)continue
          if(!handling && compact && (items.length>=4 || /Barrel|Slide|Receiver cover/.test(title)))continue
          items.push([p,dir,title,!amount&&x!==undefined?[x,y,0]:null])
        }
      }
    }
    const occupied=[], paths=[], visible=[]
    // Keep names out of the title, top controls, lower dock and camera rail.
    const title=document.querySelector('.identity')
    const rect=lines.getBoundingClientRect()
    for(const el of [title,document.querySelector('.index-tools'),document.querySelector('.rail'),
      document.querySelector('#filter'),document.querySelector('#detail'),document.querySelector('#hint')]){
      if(el.hidden || !el.offsetWidth)continue
      const b=el.getBoundingClientRect()
      occupied.push([b.left-rect.left-10,b.top-rect.top-5,b.right-rect.left+10,b.bottom-rect.top+5])
    }
    const snap = (v,lo,hi)=>clamp(v,lo,Math.max(lo,hi))
    for(const [p,dir,name,coords] of items){
      const id=p.userData.id, pt=project(p,coords)
      if(!p.visible || pt.x<0 || pt.x>w || pt.y<0 || pt.y>h)continue
      let label=labels.get(p)
      if(!label){
        label=document.createElement('button')
        label.className='label'
        label.onclick=()=>select(p)
        label.setAttribute('aria-label','Select '+p.name)
        holder.append(label)
        labels.set(p,label)
      }
      const text=compact&&name.length>17?name.slice(0,16)+'…':name
      if(label.dataset.caption!==text){
        label.innerHTML='<i>'+number(id)+'</i>'+text
        label.dataset.caption=text
      }
      label.hidden=false
      const width=label.offsetWidth
      let x=pt.x,y=pt.y
      const dx=pt.x>w*.5?1:-1
      const reach=compact?Math.min(69,h*.19):clamp(logical*.155,57,115)
      const distance=dir<0&&!amount?Math.max(reach,Math.min(140,p.userData.size.y*.53*px+26)):reach
      let placed=false
      const positions=selected ? [[1,dx],[1,-dx],[-1,dx],[-1,-dx]] : [[dir,dx],[dir,-dx],[dir,0]]
      for(const [d,s] of positions){
        x=snap(pt.x+s*reach*.52,width/2+10,w-10-width/2)
        y=snap(pt.y-d*distance,16,h-23)
        if(Math.abs(y-pt.y)<26)continue
        const area=[x-width/2-6,y-15,x+width/2+6,y+15]
        if(occupied.some(([l,t,r,b])=>area[0]<r&&area[2]>l&&area[1]<b&&area[3]>t))continue
        occupied.push(area);placed=true;break
      }
      if(!placed)continue
      const endY=y+(y<pt.y?13:-13)
      const elbow=pt.y+Math.sign(endY-pt.y)*Math.min(Math.abs(x-pt.x),Math.abs(endY-pt.y)*.72)
      paths.push('<path d="M'+pt.x+' '+pt.y+' L'+x+' '+elbow+' V'+endY+'"/><circle cx="'+pt.x+'" cy="'+pt.y+'" r="3.6"/>')
      label.style.left=x+'px';label.style.top=y+'px'
      visible.push(p)
    }
    // Link the original and displaced positions for a picked part only.
    if(enabled && selected && amount>.02 && !isolated){
      const a=project(selected),v=selected.userData.offset
      const dx=v.dot(right)*px*amount,dy=v.dot(up)*px*amount
      paths.push('<path class="guide" d="M'+a.x+' '+a.y+'l'+(-dx)+' '+dy+'"/>')
    }
    for(const [p,label] of labels)label.hidden=!visible.includes(p)
    lines.innerHTML=paths.join('')
    const signature=[right.x,right.y,right.z,up.x,up.y,up.z].map(n=>n.toFixed(3)).join('/')
    if(signature===previous)return
    previous=signature
    const coords=['x','y','z'].sort((a,b)=>forward[a]-forward[b])
    const colors={x:'#ff9552',y:'#9fcbad',z:'#80b4e3'}
    axis.innerHTML=coords.map(a=>{
      const x=right[a],y=-up[a]
      const offset=Math.hypot(x,y)<.4?9:0
      return '<path d="M34 34 l'+x*23+' '+y*23+'" stroke="'+colors[a]+'" stroke-width="1.5"/>'+
       '<text fill="'+colors[a]+'" text-anchor="middle" x="'+(34+x*31+offset)+'" y="'+(37+y*31-offset)+'">'+a.toUpperCase()+'</text>'
    }).join('')+'<circle cx="34" cy="34" r="3" fill="#e5e8e7"/>'
  }
  return {paint,clear(){labels.clear();holder.replaceChildren();lines.replaceChildren()}}
}
