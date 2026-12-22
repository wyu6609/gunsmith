import assert from 'node:assert/strict'
import test from 'node:test'
import { catalog, createModel, keys, number, search } from '../src/catalog.js'
import { categories, dispose } from '../src/kit.js'

function assertMesh(mesh, name) {
  assert.ok(mesh.isMesh && mesh.visible && mesh.material.visible, name)
  assert.equal(mesh.userData.finish, mesh.material, name)
  const { attributes: { position, normal, uv }, index } = mesh.geometry
  assert.ok(position.count >= 3 && position.itemSize === 3, name)
  assert.ok(normal.count === position.count && normal.itemSize === 3, name)
  const { map, bumpMap, normalMap } = mesh.material
  if (map || bumpMap || normalMap) assert.ok(uv, 'Textured mesh lacks UVs: ' + name)
  if (uv) assert.ok(uv.count === position.count && uv.itemSize === 2, name)
  for (const attr of [position, normal, uv]) {
    if (attr) assert.ok(attr.array.every(Number.isFinite), 'Invalid vertex data: ' + name)
  }
  assert.ok(index.count > 0 && index.count % 3 === 0, name)
  assert.ok(index.array.every(i => i >= 0 && i < position.count), 'Invalid triangle index: ' + name)
}

function assertReleased(model) {
  // Geometries belong to individual meshes. Textures can be shared across
  // finishes, so count disposal of each distinct resource exactly once.
  const resources = new Set(Object.values(model.m))
  for (const part of model.parts) for (const mesh of part.children) {
    resources.add(mesh.geometry)
    resources.add(mesh.material)
  }
  for (const resource of resources) {
    if (resource.isMaterial) for (const value of Object.values(resource)) {
      if (value?.isTexture) resources.add(value)
    }
  }
  const counts = new Map()
  for (const resource of resources) {
    counts.set(resource, 0)
    resource.addEventListener('dispose', () => counts.set(resource, counts.get(resource) + 1))
  }
  dispose(model)
  for (const [resource, count] of counts) {
    assert.equal(count, 1, 'Disposal count for ' + (resource.name || resource.type || resource.uuid))
  }
}

function leftViewOverlaps(parts) {
  // The left elevation projects to XY. A change in depth alone cannot
  // prevent an earlier object from obscuring a later one in this view.
  const boxes = parts.map(({ userData: p }) => p.bounds.clone().translate(p.offset))
  const hits = []
  for (const [i, a] of boxes.entries()) {
    for (let j = 0; j < i; j++) {
      const b = boxes[j]
      const width = Math.min(a.max.x, b.max.x) - Math.max(a.min.x, b.min.x)
      const height = Math.min(a.max.y, b.max.y) - Math.max(a.min.y, b.min.y)
      if (width > 1e-5 && height > 1e-5) {
        hits.push([parts[j], parts[i]].map(p => p.userData.id + ' ' + p.name).join(' / '))
      }
    }
  }
  return hits
}

const identity = p => [p.userData.id, p.name, p.userData.category]
for (const key of keys) {
  test(key + ' | geometry, index, landmarks and cleanup', () => {
    const model = createModel(key)
    const { parts, meta } = model
    const ids = parts.map(identity)
    try {
      assert.equal(model.key, key)
      assert.equal(meta, catalog[key])
      assert.ok(parts.length > 0)
      assert.equal(new Set(parts.map(p => p.name)).size, parts.length)
      assert.ok(meta.sources.length > 0)
      for (const source of meta.sources) {
        assert.ok(source.title.trim())
        const url = new URL(source.url)
        assert.ok(url.hostname && url.protocol === 'https:' && !url.username && !url.password)
      }
      for (const [i, part] of parts.entries()) {
        const p = part.userData
        assert.equal(p.id, i + 1)
        assert.equal(part.name, p.name)
        assert.ok(p.name.trim() && Object.hasOwn(categories, p.category))
        assert.ok(part.visible && part.children.length > 0, p.name)
        for (const mesh of part.children) assertMesh(mesh, p.name)
        for (const vec of [p.offset, p.center, p.size, p.bounds.min, p.bounds.max]) {
          assert.ok(vec.toArray().every(Number.isFinite), p.name)
        }
        assert.ok(p.bounds.containsPoint(p.center) && p.size.lengthSq() > 0, p.name)
        assert.ok(search(parts, p.name.toUpperCase(), p.category).includes(part), p.name)
        assert.ok(search(parts, number(p.id)).includes(part), p.name)
      }
      for (const category of Object.keys(categories)) {
        const expected = parts.filter(p => p.userData.category === category)
        assert.deepEqual(search(parts, ' ', category).map(identity), expected.map(identity))
      }
      assert.ok(meta.landmarks.length > 0)
      for (const [id, dir, label, x, y] of meta.landmarks) {
        assert.equal(parts[id - 1]?.userData.id, id, label)
        assert.ok(label.trim() && (dir === 1 || dir === -1))
        if (x !== undefined || y !== undefined) assert.ok(Number.isFinite(x) && Number.isFinite(y))
      }
    } finally {
      assertReleased(model)
    }
    // Re-entering a model must retain stable IDs and names for selection.
    const reopened = createModel(key)
    try {
      assert.deepEqual(reopened.parts.map(identity), ids)
      assert.deepEqual(leftViewOverlaps(reopened.parts), [], key + ' exploded left view')
    } finally {
      dispose(reopened)
    }
  })
}
