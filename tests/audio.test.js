import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createSound, profiles } from '../src/audio.js'
import { keys } from '../src/catalog.js'
import { cues } from '../src/cues.js'

const wav = readFileSync(new URL('../public/audio/workbench.wav', import.meta.url))
const ranges = Object.entries(cues).sort((a, b) => a[1][0] - b[1][0])

// Walk the RIFF chunks so metadata does not count towards playable time.
function chunk(name) {
  for (let i = 12; i + 8 <= wav.length;) {
    const size = wav.readUInt32LE(i + 4)
    assert.ok(i + size + 8 <= wav.length)
    if (wav.toString('ascii', i, i + 4) === name) return wav.subarray(i + 8, i + 8 + size)
    i += 8 + size + size % 2
  }
  assert.fail('Missing WAV chunk ' + name)
}

test('Audio sprite contains a distinct, audible PCM range for each cue', () => {
  assert.equal(wav.toString('ascii', 0, 4), 'RIFF')
  assert.equal(wav.toString('ascii', 8, 12), 'WAVE')
  assert.equal(wav.readUInt32LE(4) + 8, wav.length)
  const fmt = chunk('fmt '), data = chunk('data')
  assert.equal(fmt.readUInt16LE(0), 1)
  assert.equal(fmt.readUInt16LE(14), 16)
  const rate = fmt.readUInt32LE(4), stride = fmt.readUInt16LE(12)
  assert.ok(rate > 0 && stride === fmt.readUInt16LE(2) * 2 && stride > 0)
  assert.equal(data.length % stride, 0)
  let previous = 0
  assert.ok(ranges.length)
  for (const [name, [offset, duration]] of ranges) {
    const start = Math.round(offset * rate), end = Math.round((offset + duration) * rate)
    assert.ok(start >= previous && end > start && end * stride <= data.length, name)
    let peak = 0
    for (let b = start * stride; b < end * stride; b += 2) {
      peak = Math.max(peak, Math.abs(data.readInt16LE(b)))
    }
    assert.ok(peak > 0, name + ' is silent')
    previous = end
  }
})

const param = () => ({ value: 1, setTargetAtTime(value) { this.value = value } })

// The fake tracks graph lifetime and scheduled playback. It never accesses
// system audio or makes a network request.
async function fixture(t, mode) {
  const starts = [], nodes = [], bank = {}, contexts = []
  const node = props => {
    const n = { ...props, connect(to) { this.target = to }, disconnect() { this.target = null } }
    nodes.push(n)
    return n
  }
  class AudioContext {
    state = 'suspended'
    currentTime = 0
    sampleRate = 24000
    destination = {}
    constructor() { contexts.push(this) }
    async resume() { this.state = 'running' }
    async close() { this.state = 'closed' }
    async decodeAudioData(bytes) {
      assert.deepEqual(Buffer.from(bytes), wav)
      if (mode === 'rejected') throw new Error('Unsupported format')
      return bank
    }
    createGain() { return node({ gain: param() }) }
    createStereoPanner() { return node({ pan: param() }) }
    createDynamicsCompressor() {
      return node({ threshold: param(), knee: param(), ratio: param(), attack: param(), release: param() })
    }
    createBuffer(channels, length) {
      const samples = Array.from({ length: channels }, () => new Float32Array(length))
      return { getChannelData: i => samples[i] }
    }
    createBufferSource() {
      return node({
        playbackRate: param(),
        start(time, offset, duration) { starts.push({ source: this, time, offset, duration }) },
        stop() { this.stopped = true },
      })
    }
  }
  const original = Object.getOwnPropertyDescriptor(globalThis, 'window')
  t.after(() => {
    if (original) Object.defineProperty(globalThis, 'window', original)
    else delete globalThis.window
  })
  globalThis.window = { AudioContext }
  t.mock.method(globalThis, 'fetch', async () => ({
    ok: mode !== 'missing',
    arrayBuffer: async () => Uint8Array.from(wav).buffer,
  }))
  const sound = createSound()
  t.after(() => sound.dispose())
  sound.model(keys[0])
  sound.tap()
  assert.equal(contexts.length, 0, 'Audio must wait for a user gesture')
  sound.unlock()
  sound.unlock()
  await new Promise(resolve => setImmediate(resolve))
  assert.equal(contexts.length, 1)
  const ctx = contexts[0]
  assert.equal(ctx.state, 'running')
  const finish = () => {
    for (const { source } of starts) source.onended?.()
  }
  return { ctx, sound, starts, nodes, bank, finish }
}

for (const mode of ['sprite', 'missing', 'rejected']) {
  test('Profiles, taps, slider movement and cleanup with ' + mode + ' audio', async t => {
    const { ctx, sound, starts, nodes, bank, finish } = await fixture(t, mode)
    const buffers = new Set()
    for (const key of keys) {
      assert.ok(Object.hasOwn(profiles, key), key)
      const [pitch, material] = profiles[key]
      assert.ok(Number.isFinite(pitch) && pitch > 0)
      assert.ok(['wood', 'metal', 'polymer'].includes(material))
      sound.model(key)
      finish()
      const count = starts.length
      sound.tap()
      sound.tap({ name: 'Spring' })
      sound.tap({ name: 'Grip', center: { x: -100 } })
      sound.tap({ name: 'Housing', category: 'receiver', center: { x: 100 } })
      assert.ok(starts.length > count, key)
      finish()
      sound.travel(0)
      for (const value of [.14, .54, 1, .72, 0]) {
        ctx.currentTime += .3
        const before = starts.length
        sound.travel(value)
        assert.ok(starts.length > before, key + ' movement to ' + value)
        const after = starts.length
        sound.travel(value)
        sound.travel(NaN)
        assert.equal(starts.length, after, 'No movement should be silent')
        finish()
      }
    }
    for (const { source, time, offset, duration } of starts) {
      assert.ok(Number.isFinite(time) && time >= 0)
      assert.ok(Number.isFinite(source.playbackRate.value) && source.playbackRate.value > 0)
      assert.equal(source.target, null)
      if (mode === 'sprite') {
        assert.equal(source.buffer, bank)
        assert.ok(ranges.some(([, [start, length]]) => start === offset && length === duration))
      } else {
        assert.equal(offset, undefined)
        buffers.add(source.buffer)
      }
    }
    for (const buffer of buffers) {
      const samples = buffer.getChannelData(0)
      assert.ok(samples.every(v => Number.isFinite(v) && Math.abs(v) <= 1))
      assert.ok(samples.some(v => v !== 0))
    }
    sound.tap()
    const active = starts.at(-1).source
    sound.setVolume(0)
    assert.ok(active.stopped && !active.target)
    const muted = starts.length
    sound.tap()
    sound.travel(.4)
    sound.model(keys[0])
    assert.equal(starts.length, muted)
    sound.setVolume(.5)
    sound.tap()
    assert.ok(starts.length > muted)
    sound.dispose()
    sound.dispose()
    assert.equal(ctx.state, 'closed')
    assert.ok(nodes.every(n => n.target === null))
    const ended = starts.length
    sound.unlock()
    sound.tap()
    sound.travel(1)
    assert.equal(starts.length, ended)
  })
}
