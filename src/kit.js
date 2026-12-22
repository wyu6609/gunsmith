import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export const categories = {
  receiver: 'Receiver', barrel: 'Barrel', action: 'Action', controls: 'Controls',
  furniture: 'Furniture', sights: 'Sights', magazine: 'Magazine', ammo: 'Ammunition',
}

// Seeded, tileable grain. The same piece of wood keeps its finish as it moves.
function grain(wood) {
  const width = wood ? 512 : 128, height = width
  let seed = 39047
  const rand = () => (seed = Math.imul(seed, 1664525) + 1013904223 >>> 0) / 4294967296
  const bytes = new Uint8Array(width * height * 4)
  const tau = Math.PI * 2
  for (let j = 0; j < height; j++) {
    for (let i = 0; i < width; i++) {
      const x = i / width * tau, y = j / height * tau
      const a = y + .13 * Math.sin(x + 2 * y) + .05 * Math.sin(2*x - 3*y) + .013 * Math.sin(4*x + 6*y)
      const v = wood ? .79 + .105 * Math.sin(9*a + Math.sin(x) * 3) + .067 * Math.sin(34*a)
        + .044 * Math.sin(74*a + 4*Math.sin(x)) + .047 * Math.sin(120*a) + .068 * (rand() - .5)
        : .72 + .28 * rand()
      const n = 4 * (j * width + i)
      bytes[n] = 255 * Math.min(1, v)
      bytes[n + 1] = 255 * Math.min(1, wood ? v ** 1.64 : v)
      bytes[n + 2] = 255 * Math.min(1, wood ? v ** 2 : v)
      bytes[n + 3] = 255
    }
  }
  const map = new T.DataTexture(bytes, width, height)
  map.wrapS = map.wrapT = T.RepeatWrapping
  map.minFilter = T.LinearMipmapLinearFilter
  map.magFilter = T.LinearFilter
  map.generateMipmaps = true
  map.anisotropy = 4
  map.needsUpdate = true
  return map
}

function finishes() {
  const wood = grain(true), noise = grain(false)
  const surface = (name, color, metalness, roughness, map = noise) => {
    const material = new T.MeshStandardMaterial({name, color, metalness, roughness, map, side:T.DoubleSide})
    if (map === wood) {
      material.bumpMap = map
      material.bumpScale = .014
    }
    return material
  }
  return {
    steel:surface('Gunmetal',0x4e555f,.82,.38), dark:surface('Blued steel',0x333943,.78,.4),
    edge:surface('Machined steel',0x777e86,.84,.32), black:surface('Black oxide',0x212329,.68,.48),
    silver:surface('Bright steel',0xa6aab2,.87,.26), polymer:surface('Polymer',0x32353a,.11,.61),
    rubber:surface('Rubber',0x1c1e21,.04,.79), wood:surface('Lacquered wood',0xa65020,.11,.45,wood),
    walnut:surface('Dark wood',0x73321b,.1,.46,wood), brass:surface('Brass',0xc09250,.76,.35),
    red:surface('Red enamel',0xb53226,.1,.45), white:surface('White enamel',0xf5f1df,.14,.38),
  }
}

function orient(mesh, axis, base = 'y') {
  const vec = { x:[1,0,0], y:[0,1,0], z:[0,0,1] }
  if (Array.isArray(axis)) mesh.rotation.set(...axis)
  else if (base !== axis) mesh.quaternion.setFromUnitVectors(new T.Vector3(...vec[base]), new T.Vector3(...vec[axis]))
  return mesh
}

function add(g, mat, pos, geometry) {
  const mesh = new T.Mesh(geometry, mat)
  mesh.position.fromArray(pos)
  g.add(mesh)
  return mesh
}

function box(g, mat, pos, size, radius=0, rot=[0,0,0]) {
  const geometry = radius ? new RoundedBoxGeometry(...size, 1, Math.min(radius, .49*Math.min(...size)))
    : new T.BoxGeometry(...size)
  return orient(add(g, mat, pos, geometry), rot)
}

function cyl(g, mat, pos, radius, length, axis='x', segments=32, bottom=radius) {
  return orient(add(g, mat, pos, new T.CylinderGeometry(radius, bottom, length, segments)), axis)
}

function tube(g, mat, pos, outer, inner, length, axis='x', segments=32) {
  const profile = [[outer,-length/2],[outer,length/2],[inner,length/2],[inner,-length/2],[outer,-length/2]]
  return orient(add(g, mat, pos, new T.LatheGeometry(profile.map(p=>new T.Vector2(...p)),segments)), axis)
}

function shape(g, mat, xy, depth, z=0, bevel=0, holes=[]) {
  const points = a => a.map(v=>new T.Vector2(...v))
  const form = new T.Shape(points(xy))
  for (const h of holes) form.holes.push(h.isPath ? h : new T.Path(points(h)))
  const b = Math.min(bevel, .48*depth)
  const geometry = new T.ExtrudeGeometry(form,{
    depth:depth - b*2, bevelEnabled: b > 0, bevelThickness:b, bevelSize:b, bevelSegments:2,
  })
  return add(g, mat, [0,0,z - depth/2+b], geometry)
}

function path(g, mat, xyz, radius, closed=false, smooth=false) {
  const points = xyz.map(p=>new T.Vector3(...p))
  if (closed && points[0].equals(points.at(-1))) points.pop()
  const line = new T.CatmullRomCurve3(points,closed, smooth ? 'centripetal' : 'catmullrom',0)
  return add(g,mat,[0,0,0],new T.TubeGeometry(line,(points.length-(closed?0:1))*(smooth?5:3),radius,8,closed))
}

function coil(g, mat, pos, radius, wire, length, turns, axis='x') {
  const line = new T.Curve()
  line.getPoint = (t,v=new T.Vector3()) => {
    const a = t*Math.PI*2*turns
    return v.set(length*(t-.5),radius*Math.sin(a),radius*Math.cos(a))
  }
  return orient(add(g,mat,pos,new T.TubeGeometry(line,Math.ceil(turns*12),wire,6,false)),axis,'x')
}

export function kit() {
  const parts = [], m = finishes()
  function part(name,category,offset,ref='') {
    if (!(category in categories)) throw Error('Unknown group '+category)
    const g = new T.Group()
    g.name = name
    g.userData = { name, category, ref, id:parts.length+1, offset:new T.Vector3(...offset) }
    parts.push(g)
    return g
  }
  return {parts,part,box,cyl,tube,shape,path,coil,m}
}

// Each selectable object retains its own geometry in all viewing modes.
// Merge only surfaces sharing the same object and material.
export function batch(k) {
  const originals = new Set()
  for (const group of k.parts) {
    group.updateMatrixWorld(true)
    const sets = new Map()
    group.traverse(mesh=>{
      if (!mesh.isMesh) return
      originals.add(mesh.geometry)
      const mat = mesh.material
      if (Array.isArray(mat)) throw Error('Expected one finish per mesh in '+group.name)
      let geom = mesh.geometry.clone()
      geom.applyMatrix4(mesh.matrixWorld)
      if (!geom.getAttribute('normal')) geom.computeVertexNormals()
      if (!geom.index) geom.setIndex(Array.from({length: geom.attributes.position.count},(_,i)=>i))
      if (mat.map && [k.m.wood.map,k.m.steel.map].includes(mat.map)) {
        const p = geom.attributes.position
        const uv = new T.BufferAttribute(new Float32Array(p.count*2),2)
        const scale = mat.map===k.m.wood.map ? 19 : 3
        for(let i=0;i<p.count;i++) uv.setXY(i,(p.getX(i)+p.getZ(i)*.41)/scale,
          (p.getY(i)+p.getZ(i)*.48+p.getX(i)*.042)/scale)
        geom.setAttribute('uv',uv)
      }
      for (const key in geom.attributes) {
        if (key==='position' || key==='normal' || (key==='uv' && (mat.map||mat.bumpMap||mat.normalMap)) ||
          (key==='color' && mat.vertexColors)) continue
        geom.deleteAttribute(key)
      }
      if (!sets.has(mat)) sets.set(mat,[])
      sets.get(mat).push(geom)
    })
    group.clear()
    group.position.set(0,0,0)
    group.rotation.set(0,0,0)
    group.scale.setScalar(1)
    for (const [mat,pieces] of sets) {
      const geo = pieces.length===1 ? pieces[0] : mergeGeometries(pieces)
      if(!geo) throw Error('Incompatible surfaces on '+group.name)
      if(pieces.length>1) pieces.forEach(p=>p.dispose())
      geo.computeBoundingBox()
      const mesh = add(group,mat,[0,0,0],geo)
      mesh.userData.finish=mat
    }
    group.updateMatrixWorld()
    const bounds = new T.Box3().setFromObject(group)
    group.userData.center = bounds.getCenter(new T.Vector3())
    group.userData.bounds = bounds
    group.userData.size = bounds.getSize(new T.Vector3())
  }
  originals.forEach(geo=>geo.dispose())
  return k
}

export function dispose(k) {
  const materials = new Set(Object.values(k.m)), textures = new Set()
  for(const part of k.parts) part.traverse(obj=>{
    if (!obj.isMesh) return
    obj.geometry.dispose()
    materials.add(obj.userData.finish||obj.material)
  })
  for(const mat of materials){
    for(const prop of Object.values(mat)) if(prop?.isTexture) textures.add(prop)
    mat.dispose()
  }
  textures.forEach(t=>t.dispose())
}
