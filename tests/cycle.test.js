import {test} from 'node:test'
import assert from 'node:assert/strict'
import {keys,createModel,search} from '../src/catalog.js'
import {dispose} from '../src/kit.js'
import {animateCycle,stageAt} from '../src/cycle.js'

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
