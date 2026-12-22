import {test} from 'node:test'
import assert from 'node:assert/strict'
import {keys,createModel,search} from '../src/catalog.js'
import {dispose} from '../src/kit.js'
import {animateCycle,stageAt,sequenceAt,passes,resetCycle} from '../src/cycle.js'

test('Every illustration supports reverse scrubbing and returns to the same initial pose',()=>{
  assert.equal(keys.length,14)
  for(const key of keys){
    const model=createModel(key)
    try {
      const {stack,body,tip,spec}=model.cycle
      assert.deepEqual(model.parts.slice(-3),[stack,body,tip])
      assert.equal(search(model.parts,'','ammo').length,3)
      assert.match(model.parts[spec.mag-1].name,/magazine/i)
      const sample=t=>{
        const frame=animateCycle(model,t)
        assert.ok(Number.isFinite(frame.flash))
        return [body,tip,stack,...spec.moving.map(id=>model.parts[id-1])].map(p=>{
          const data=[...p.position,...p.quaternion]
          assert.ok(data.every(Number.isFinite))
          return data
        })
      }
      const initial=sample(0)
      const middle=sample(.32)
      assert.notDeepEqual(initial,middle)
      for(let i=0;i<=100;i++)sample(i/100)
      assert.equal(tip.visible,false)
      assert.deepEqual(middle,sample(.32))
      assert.equal(tip.visible,true)
      assert.deepEqual(initial,sample(0))
    } finally {dispose(model)}
  }
})
test('The illustrated timeline is continuous and reversible',()=>{
  const seen=new Set()
  for(let i=0;i<=1000;i++)seen.add(stageAt(i/1000).cue)
  assert.deepEqual([...seen],['rest','feed','chamber','flash','extract','eject','end'])
  assert.equal(stageAt(1).title,'Cycle complete')
  assert.equal(stageAt(0).title,'Magazine')
})
test('Cross-references identify the same Glock illustration on both sheets',()=>{
  const model=createModel('glock')
  try {
    for(const ref of ['A34','B31a']){
      assert.deepEqual(search(model.parts,ref).map(p=>p.name),['Magazine insert'])
    }
  } finally {dispose(model)}
})

test('The sequence includes three complete sets of audio cues and ends on the last frame',()=>{
  const cues=[]
  let prev
  for(let i=0;i<=3000;i++){
    const {index,t,cue}=sequenceAt(i/3000)
    assert.ok(index>=0 && index<passes && t>=0 && t<=1)
    if(cue!==prev)cues.push(cue)
    prev=cue
  }
  assert.deepEqual(cues,Array(3).fill(['rest','feed','chamber','flash','extract','eject','end']).flat())
  assert.equal(sequenceAt(1).t,1)
  assert.equal(sequenceAt(1).index,2)
  assert.equal(sequenceAt(1).title,'Cycle complete')
  assert.throws(()=>sequenceAt(15924),RangeError)
})

test('All models visibly advance each sample and restore the exploded artwork after seeking',()=>{
  for(const key of keys){
    const model=createModel(key)
    const {stack,slots,body,tip,spec}=model.cycle
    const n=slots.length-1
    const pose=p=>{
      const frame=sequenceAt(p)
      return animateCycle(model,frame.t,frame.index)
    }
    try{
      for(const i of [0,1,2,1,0,2]){
        pose(i/3)
        assert.ok(tip.visible&&body.visible)
        const start=body.position.clone()
        const motion=model.parts[spec.moving[0]-1].position.clone()
        for(const m of stack.children){
          assert.equal(m.geometry.drawRange.count,m.geometry.index.count/n*(n-i),key)
          assert.equal(m.morphTargetInfluences[0],0)
        }
        pose((i+.33)/3)
        assert.ok(body.position.distanceTo(start)>1,key)
        assert.ok(model.parts[spec.moving[0]-1].position.distanceTo(motion)>1,key)
        assert.ok(pose((i+.44)/3).flash>0)
        pose((i+.85)/3)
        assert.ok(!tip.visible&&body.visible)
        for(const m of stack.children){
          assert.equal(m.morphTargetInfluences[0],1)
          const pos=m.geometry.attributes.position,next=m.geometry.morphAttributes.position[0]
          // First position of each repeated drawing arrives at the previous slot.
          for(let j=0;j<n-i;j++){
            const k=pos.count/n*j
            assert.ok(Math.abs(next.getY(k)-pos.getY(k)-slots[j][1]+slots[j+1][1])<.0001,key)
            assert.ok(Math.abs(next.getX(k)-pos.getX(k)-slots[j][0]+slots[j+1][0])<.0001,key)
          }
        }
      }
      pose(1)
      assert.ok(body.visible&&!tip.visible)
      resetCycle(model.cycle)
      assert.ok(body.visible&&tip.visible)
      assert.equal(body.scale.x,1)
      for(const m of stack.children){
        assert.equal(m.geometry.drawRange.count,Infinity)
        assert.equal(m.morphTargetInfluences[0],0)
      }
    }finally{dispose(model)}
  }
})
