import {cues} from './cues.js'

// Small foley samples share one same-origin audio sprite. Decode on the
// first gesture. On a cold load a short transient covers the first tap.
export const profiles = {
  ak: [.85,'wood'], akm:[.90,'wood'], m4:[.98,'polymer'], m4a1:[.91,'metal'], ar15:[1.04,'polymer'],
  m1911:[1.02,'wood'], beretta:[1.07,'metal'], eagle:[.79,'metal'], glock:[1.12,'polymer'], g19:[1.17,'polymer'],
  r870:[.81,'wood'], mp5:[.96,'polymer'], p90:[1.06,'polymer'], m82:[.73,'metal'],
}
const groups={
  tick:['click','steel'],spring:['chain','ring','detail'],polymer:['poly','soft'],
  wood:['wood','soft'],metal:['shell','clamp'],rustle:['grip','scrub'],
  latch:['snap'],rattle:['steel','click'],scrape:['shift','drag'],tap:['detail','chain'],
}
const fallback={latch:'metal',rattle:'spring',tap:'tick',scrape:'metal',rustle:'polymer'}

// Each row supplies an inharmonic set of modes. Higher overtones die first.
// [centre frequency, relative level, 1/e decay in milliseconds]
const modes = {
  wood: [[152,.49,22],[311,.41,18],[516,.36,13],[918,.25,9],[1670,.16,6]],
  polymer: [[234,.46,13],[404,.4,11],[772,.31,10],[1194,.22,7],[1818,.16,5]],
  metal: [[264,.44,17],[535,.36,25],[986,.27,24],[1708,.26,18],[2455,.19,9],[3493,.12,7]],
  tick: [[463,.34,9],[917,.36,11],[1343,.27,9],[2374,.22,7],[3060,.18,4]],
  spring: [[521,.34,19],[825,.25,26],[1231,.24,17],[1403,.24,22],[2572,.15,12]],
}
const clamp = n => Math.max(0, Math.min(1, n))
const random = () => Math.random() * 2 - 1

function sample(context, type) {
  const rate = context.sampleRate
  const length = Math.ceil(rate * (type === 'tick' ? .07 : .155))
  const buffer = context.createBuffer(1, length, rate)
  const pcm = buffer.getChannelData(0)
  // Subtract two one-pole low passes for a band-limited abrasive impulse.
  const pole = hz => 1 - Math.exp(-2 * Math.PI * hz / rate)
  const low = pole(470)
  const high = pole(type === 'wood' ? 1640 : 3910)
  let bass = 0, treble = 0, peak = .01
  for (let i = 0; i < length; i++) {
    const noise = random()
    bass += low * (noise - bass)
    treble += high * (noise - treble)
    const t = i / rate
    const envelope = Math.exp(-t * 199) * .87 + Math.exp(-t * 49) * .127
    pcm[i] = (treble - bass) * envelope
  }
  // Damped sinusoids add the return of the struck body to the transient.
  for (const [hz, balance, ms] of modes[type]) {
    const step = (hz + random() * 4) * 2 * Math.PI / rate
    const decay = Math.exp(-1000 / (rate * ms))
    let level = balance
    for (let i = 0; i < length; i++) {
      pcm[i] += level * Math.sin(i * step)
      level *= decay
    }
  }
  for (let i = 0; i < length; i++) {
    pcm[i] *= Math.min(1, i / (.0012 * rate), (length - 1 - i) / (.005 * rate))
    peak = Math.max(peak, Math.abs(pcm[i]))
  }
  for (let i = 0; i < length; i++) pcm[i] /= peak
  return buffer
}

export function createSound() {
  const buffers = new Map()
  const voices = new Set()
  let ctx, output, limiter, closed = false, volume = .65
  let key, [rate,body]=profiles.ak
  let previous, lastMove=-Infinity, lastClick=-Infinity, direction=0
  let bank=null
  const indices={}
  const wave=typeof window==='undefined'?null:fetch('./audio/workbench.wav')
    .then(r=>r.ok?r.arrayBuffer():null).catch(()=>null)
  const audible = () => !closed && volume > 0 && ctx?.state === 'running'

  function unlock() {
    if (closed || typeof window === 'undefined') return
    const Audio = window.AudioContext || window.webkitAudioContext
    if (!Audio) return
    try {
      if (!ctx) {
        ctx = new Audio()
        const current=ctx
        wave?.then(raw=>raw&&current.decodeAudioData(raw.slice(0))).then(data=>{
          if(!closed && current===ctx)bank=data
        }).catch(()=>{})
        output = ctx.createGain()
        output.gain.value = volume
        // Keep overlapping impacts in check during rapid scrubbing.
        limiter = ctx.createDynamicsCompressor?.()
        if (limiter) {
          limiter.threshold.value = -15
          limiter.knee.value = 8
          limiter.ratio.value = 8
          limiter.attack.value = .002
          limiter.release.value = .073
          limiter.connect(ctx.destination)
        }
        output.connect(limiter || ctx.destination)
      }
      if (ctx.state !== 'running') ctx.resume()?.catch(() => {})
    } catch {
      // The viewer must still work if the browser refuses audio output.
      ctx?.close?.()?.catch(() => {})
      ctx = output = limiter = undefined
    }
  }

  function stop() {
    for (const source of voices) {
      source.stop()
      source.onended?.()
    }
  }

  function setVolume(v) {
    if (!Number.isFinite(v)) return
    volume = clamp(v)
    if (!output) return
    if (!volume) {
      stop()
      lastClick = lastMove = -Infinity
    }
    output.gain.setTargetAtTime(volume, ctx.currentTime, .009)
  }

  function play(type, gain, pitch = 1, pan = 0, delay = 0) {
    if (!audible() || voices.size >= 14) return
    const variants=groups[type]
    const index=indices[type]??0
    indices[type]=(index+1)%variants.length
    const [start,length]=cues[variants[index]]
    const voice=fallback[type]||type
    if(!bank&&!buffers.has(voice))buffers.set(voice,sample(ctx,voice))
    const source = ctx.createBufferSource()
    source.buffer = bank||buffers.get(voice)
    source.playbackRate.value = pitch * rate * (1 + random() * .025)
    const mix = ctx.createGain()
    mix.gain.value = gain
    const stereo = ctx.createStereoPanner?.()
    source.connect(mix)
    if (stereo) {
      stereo.pan.value = Math.max(-.8, Math.min(.8, pan))
      mix.connect(stereo)
      stereo.connect(output)
    } else mix.connect(output)
    voices.add(source)
    source.onended = () => {
      source.disconnect()
      mix.disconnect()
      stereo?.disconnect()
      voices.delete(source)
      source.onended = null
    }
    if(bank)source.start(ctx.currentTime+delay,start,length)
    else source.start(ctx.currentTime+delay)
  }

  function model(next) {
    if (!Object.hasOwn(profiles, next) || next === key || closed) return
    const initial = !key
    key = next
    rate=profiles[key][0]
    body=profiles[key][1]
    previous=undefined
    direction=0
    lastMove=lastClick=-Infinity
    if(initial||!audible())return
    stop()
    play('rustle',.15,1.04,-.07)
    play(body,.39,.78,.02,.068)
    play('metal',.24,.93,.07,.081)
    play('latch',.19,.93,.1,.126)
  }

  function tap(part){
    if(!audible())return
    if(!part){play('tick',.105,1.13);return}
    const pan=Math.max(-.43,Math.min(.43,(part.center?.x||0)/105))
    if(/spring|detent|washer|pin\b|screw|nut\b|latch|rivet|clip/i.test(part.name)){
      play('spring',.19,1.27,pan)
      play('tap',.064,1.43,pan,.023)
    } else if(/grip|handguard|fore-end|buttstock|wood|follower|polymer/i.test(part.name)){
      play(body,.32,1.01,pan)
      play('tick',.1,.98,pan,.012)
    } else {
      const heavy=part.category==='barrel'||part.category==='receiver'
      play('metal',heavy?.34:.26,heavy?.77:1.08,pan)
      play(heavy?'latch':'tick',.135,1.07,pan,.016)
    }
  }

  // Events follow motion across the plate instead of repeating a hiss or
  // scheduling a fixed clip. Reversing the slider has immediate feedback.
  const markers=[.09,.24,.597,.88]
  function travel(value){
    if(!Number.isFinite(value))return
    const to=clamp(value),from=previous??(to<.5?0:1)
    previous=to
    if(!audible()||to===from)return
    const now=ctx.currentTime, d=Math.sign(to-from), pan=(to-.5)*.42
    const starting=d!==direction || now-lastMove>.215
    direction=d
    lastMove=now
    if(to===0||to===1){
      if(to===0){
        play('metal',.34,.93,.02)
        play('latch',.43,1.03,0,.008)
        play(body,.36,.78,.03,.038)
        play('spring',.104,1.1,.12,.071)
      }else{
        play('metal',.22,1.07,pan)
        play(body,.2,.89,pan,.018)
        play('spring',.085,1.26,-.14,.051)
      }
      lastMove=-Infinity
      return
    }
    if(starting && now-lastClick>.064){
      play(d>0?'latch':'rattle',.36,d>0?.91:1.08,pan)
      play(body,.25,.86,pan,.009)
      play('scrape',.2,d>0?1.1:.91,pan,.049)
      lastClick=now
      return
    }
    if(now-lastClick<.086)return
    const i=markers.findIndex(m=>d>0?from<m&&to>=m:from>m&&to<=m)
    if(i<0)return
    lastClick=now
    const intensity=.105+Math.min(.14,Math.abs(to-from)*4)
    if(i===0||i===3){
      play('rattle',intensity,.95,pan)
      play('metal',intensity*.85,.92,pan,.014)
    } else {
      play(i===1?'metal':'spring',intensity,.94,pan)
      play('rustle',.115,1.21,pan,.021)
      play(body,intensity*.78,1.15,-pan,.043)
    }
  }

  function cue(stage){
    if(stage==='feed'){
      play('scrape',.23,.9,-.12)
      play('rattle',.24,.91,-.07,.037)
    }else if(stage==='chamber'){
      play('metal',.37,1.05)
      play('latch',.28,.92,.04,.037)
    }else if(stage==='flash'){
      play('wood',.37,.65,-.23)
      play('metal',.34,.77,-.12,.008)
      play('tap',.13,.86,-.15,.025)
    }else if(stage==='extract'){
      play('scrape',.21,1.05,.08)
      play('rattle',.2,.98,.13,.042)
    }else if(stage==='eject'){
      play('tap',.22,1.33,.31)
      play('spring',.13,1.22,.48,.06)
    }
  }

  function dispose() {
    if (closed) return
    closed = true
    stop()
    bank=null
    buffers.clear()
    output?.disconnect()
    limiter?.disconnect()
    ctx?.close()?.catch(() => {})
    output = ctx = limiter = undefined
  }
  return {unlock, setVolume, model, tap, travel, cue, dispose}
}
