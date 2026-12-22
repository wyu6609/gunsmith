import {test} from 'node:test'
import assert from 'node:assert/strict'
import {keys,createModel} from '../src/catalog.js'
import {dispose} from '../src/kit.js'
import {createHandling} from '../src/handling.js'
import {animateCycle} from '../src/cycle.js'

test('All control poses move visible artwork and reset cleanly',()=>{
  for(const key of keys){
    const m=createModel(key)
    const controls=createHandling(m)
    const snapshot=()=>m.parts.map(p=>{
      p.position.setScalar(0)
      p.rotation.set(0,0,0)
      controls.pose(p)
      assert.ok([...p.position,...p.quaternion].every(Number.isFinite))
      return [...p.position,...p.quaternion,p.visible]
    })
    assert.throws(()=>animateCycle(m,17335),RangeError)
    const initial=snapshot()
    for(const [cmd] of controls.commands()){
      assert.ok([...controls.ctrl.values()].includes(cmd),key+' '+cmd)
      controls.act(cmd,15)
      assert.equal(controls.advance(53),true)
      const during=snapshot()
      assert.notDeepEqual(during,initial,key+' '+cmd)
      assert.equal(controls.advance(620),false)
      assert.notDeepEqual(snapshot(),during)
      controls.restore()
      assert.deepEqual(snapshot(),initial)
    }
    controls.act('mag',1,true)
    assert.equal(controls.target.mag,1)
    controls.act('mag',1,true)
    assert.deepEqual(snapshot(),initial)
    dispose(m)
  }
})
