import * as T from 'three'

// Sculpted from side elevations in arbitrary scene units. The internals
// are separate illustration pieces, not mating or manufacturing surfaces.
export const sources = [
  { title: 'Kalashnikov illustrated plates · Figs. 3–13, 18–39, 43–57', url: 'https://thekalashconnection.com/pdf/AK-47KalashnikovRifle7.62-mmServiceManual.pdf#page=10' },
  { title: 'Type III photographic study · furniture and receiver', url: 'https://imageevent.com/willyp/russiansovietcomblocsection/russiasovietunion/handguns/1947kalashnikovtype3ak47762x39' },
  { title: 'Weaponsystems · Kalashnikov AK-47 side profile', url: 'https://weaponsystems.net/system/605-Kalashnikov%2BAK-47' },
  { title: 'American Rifleman · Type III history', url: 'https://www.americanrifleman.org/content/evolution-of-the-akm' },
]
export const info = {
  variant: 'Type III · Fixed stock',
  description: 'A milled receiver, smooth steel cover and laminated wood furniture distinguish this mid-century pattern.',
  coverage: 'Fixed-stock Type III interpretation with a ribbed steel magazine. Welded features, small fasteners and some pins are grouped. Internal contours are illustrative. External accessories and alternate variants are excluded.',
}

const sides = [-1, 1]
const steps = (n, fn) => Array.from({ length: n + 1 }, (_, i) => fn(i / n))
const lerp = T.MathUtils.lerp

// Closed loft from a run of rounded, variable-width sections. Wood uses a
// continuous grain projection even at the changing cheek and heel radii.
function loft(g, material, rings, vertical = false, n = 36) {
  const coords = [], faces = [], uv = []
  const first = rings[0][0]
  const span = rings.at(-1)[0] - first
  const power = (x, p) => Math.sign(x) * Math.abs(x) ** p
  for (const [i, [a, lo, hi, radius, p = .52, skew = 0, dz = 0]] of rings.entries()) {
    for (let j = 0; j <= n; j++) {
      const angle = 2 * Math.PI * j / n
      const t = power(Math.cos(angle), p)
      const b = lerp(lo, hi, .5 + .5 * t)
      const d = a + skew * t
      const z = radius * power(Math.sin(angle), p) + dz
      coords.push(...(vertical ? [b, d, z] : [d, b, z]))
      uv.push((a - first) / span, .5 + .5 * t)
      if (!i || !j) continue
      const k = coords.length / 3 - 1
      faces.push(k-n-2, k-n-1, k, k, k-1, k-n-2)
    }
  }
  const end = (rings.length - 1) * (n + 1)
  for (let j = 1; j < n - 1; j++) faces.push(0, j+1, j, end, end+j, end+j+1)
  if ((span < 0) !== vertical) faces.reverse()
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(coords, 3))
  geo.setAttribute('uv', new T.Float32BufferAttribute(uv, 2))
  geo.setIndex(faces)
  geo.computeVertexNormals()
  const mesh = new T.Mesh(geo, material)
  g.add(mesh)
  return mesh
}

export function build(k,stamped=false) {
  const { part, box, cyl, tube, shape, path, coil, m } = k
  const { dark, edge, steel, black, silver, wood, walnut } = m
  const pin = (name, category, offset, ref, x, y, len, r, cap = r, z = 0) => {
    const g = part(name, category, offset, ref)
    cyl(g, edge, [x, y, z], r, len, 'z', 20)
    for (const s of sides) {
      const end = z + s * len / 2
      cyl(g, steel, [x, y, end], cap, .06, 'z', 24)
      cyl(g, edge, [x, y, end + s * .03], cap * .84, .045, 'z', 24)
      cyl(g, dark, [x, y, end + s * .06], cap * .32, .018, 'z', 14)
    }
    return g
  }
  const shaft = (g, mat, x, y, z, r, length, angle = 0) => {
    const c = cyl(g, mat, [x, y, z], r, length, 'y', 20)
    c.rotation.z = angle
    return c
  }
  const taper = (g, mat, x, end, y, r, r2 = r) =>
    cyl(g, mat, [(x + end) / 2, y, 0], r2, end - x, 'x', 32, r)
  const band = (g, mat, x, y, r, w) => tube(g, mat, [x, y, 0], r, r * .75, w)

  // Receiver, long recessed lightening cuts on both faces and upper return.
  let g = part('Milled receiver', 'receiver', [0, 0, 0], 'Fig. 9')
  const wall = [[-8.65, .98], [20.76, .98], [21.93, .45], [21.96,-.36],
    [20.92,-4.55], [-7.98,-3.25], [-8.66,-3.02]]
  const recess = [[-7.66,-.87],[-7.42,-.62],[1.25,-.88],[1.53,-1.12],
    [1.53,-2.61],[1.23,-2.86],[-7.4,-2.53],[-7.66,-2.26]]
  for (const s of sides) {
    shape(g, steel, wall, .43, 1.63*s, .065, stamped?[]:[recess])
    shape(g, dark, wall.map(([x,y]) => [x*.994, y*.996]), .21, 1.33*s, .032)
    if(!stamped)path(g, edge, recess.map(([x,y]) => [x,y,1.846*s]), .041, true)
    path(g, edge, [[-8.15,-3.12,1.834*s],[20.84,-4.37,1.834*s]], .048)
    box(g, dark, [s<0?11:6, .92, 1.48*s], [s<0?18:28,.39,.62], .08)
    box(g, steel, [s<0?11:6,1.1,1.5*s], [s<0?18:28,.14,.6], .03)
    box(g, dark, [18.5,-4.0,s*1.61], [4,.37,.11], .04)
  }
  box(g, dark, [12.6,-3.6,0], [16.5,.5,2.64], .11,[0,0,-.043])
  box(g, steel, [20.39,-1.3,0], [1.68,5.1,2.9], .16,[0,0,.13])
  box(g, dark, [-6,-1.18,0], [4.92,3.72,2.36], .18)
  box(g, steel, [23.66,-.35,0], [5.86,.48,1.48], .13,[0,0,-.18])
  g = part('Fore-end socket plate', 'receiver', [-8,-6,3], 'Fig. 9')
  box(g, steel, [-6.03,-3.16,0],[4.95,.25,3.35],.1)
  g = part('Bullet guide', 'receiver', [-4,6,2], 'Fig. 10')
  shape(g, edge, [[-5.7,-1.13],[-3.25,-1.14],[-2.35,-2],[-3.84,-2.24],[-5.7,-1.75]], 2.25, 0, .12)
  g = part('Smooth receiver cover', 'receiver', [2, 31, -1], 'Fig. 43')
  const crown = [[-5.47,3.82],[-5.2,4],[-4.8,4.08],[1,4.03],[8,3.94],[16.9,3.88],[18.55,3.84],[19,3.7],[19.72,3.1],[20.6,2.2],[21.36,1.56],[21.46,1.26]]
  const arches = crown.map(([x,top]) => {
    const low = x < 18.6 ? 1.66 : Math.min(1.66,top-.24)
    return steps(28, f => [x,low + (top - low)*Math.sin(f*Math.PI)**.75 + (x<=1?1.41*f**8:0), 1.88*Math.cos(f*Math.PI)])
  })
  const positions = arches.flat(2), idx = []
  for (let i=1;i<arches.length;i++) for (let j=1;j<=28;j++) {
    const b=i*29+j
    idx.push(b-30,b-29,b,b,b-1,b-30)
  }
  const dome = new T.BufferGeometry()
  dome.setAttribute('position',new T.Float32BufferAttribute(positions,3))
  dome.setIndex(idx)
  dome.computeVertexNormals()
  g.add(new T.Mesh(dome,steel))
  shape(g,steel,[[-5.46,1.74],[20.71,1.74],[21.54,1.16],[21.54,.24],[-5.46,.24]],.19,1.785,.05)
  shape(g,steel,[[1.55,1.74],[21.11,1.74],[21.47,1.18],[21.47,.33],[15.9,.33],[15.7,.92],[2.08,.94]],.18,-1.785,.05)
  for(const s of sides) {
    path(g,edge,[[s<0?2.44:-5.38,1.81,1.86*s],[19.97,1.81,1.86*s],[21.32,1.26,1.86*s]],.069)
    path(g,dark,[[s<0?2.03:-5.38,.32,1.89*s],[21.37,.32,1.89*s]],.057)
  }
  path(g,edge,arches[0],.09)
  path(g,dark,arches.at(-1),.11)
  box(g,dark,[21.04,1.13,0],[.61,1.51,3.5],.28)
  pin('Selector stop','receiver',[9,-6.096,3],'Fig. 9',5,-3.03,4,.215,.32)
  g = part('Rear sling swivel', 'receiver', [10,6,5], 'Fig. 52')
  path(g,edge,[[19.6,-2.75,2.65],[18.45,-2.75,3.19],[18.31,-2.5,3.24],[18.31,.07,3.24],[18.59,.22,3.2],[19.6,.22,2.65]],.18,true,true)
  g = part('Swivel base','receiver',[5,5,-4],'Fig. 52')
  box(g,steel,[19.8,-1.29,2.02],[1.39,2,.59],.19)
  cyl(g,dark,[19.56,-1.27,2.53],.39,1.68,'y')
  for (const y of [-1.85,-.65]) cyl(g,edge,[20.1,y,2.32],.23,.13,'z')


  // Barrel family and raised front sight. Bands have real open ends so
  // the detail view also reads from along the long axis.
  g = part('Barrel', 'barrel', [-10, 0, 0], 'Fig. 3')
  tube(g,dark,[-46.7,0,0],.79,.395,4.36)
  band(g,edge,-48.52,0,.845,.24)
  taper(g,steel,-44.53,-34.5,0,.791,.897)
  taper(g,dark,-34.5,-26,0,.9,.952)
  band(g,edge,-33.78,0,.967,.265)
  taper(g,steel,-26,-12.43,0,.97,1.15)
  taper(g,dark,-12.43,-4.23,0,1.184,1.345)
  band(g,edge,-7.96,0,1.35,.72)
  g = part('Muzzle bushing', 'barrel', [-17,0,0], 'Fig. 5')
  tube(g,steel,[-49.25,0,0],.963,.469,1.5)
  band(g,edge,-49.87,0,.97,.15)
  for (let i=0;i<12;i++) {
    const a = i*Math.PI/6
    box(g,dark,[-48.68,.94*Math.cos(a),.94*Math.sin(a)],[.22,.12,.23],.026,[a,0,0])
  }
  g=part('Bushing detent','barrel',[-18,4,1],'Fig. 6')
  taper(g,steel,-48.81,-47.47,1.12,.21)
  taper(g,edge,-48.52,-48.21,1.12,.29)
  g=part('Bushing detent spring','barrel',[-14.6,4,1],'Fig. 6')
  coil(g,edge,[-47.06,1.12,0],.184,.055,1.04,5.5)
  g=part('Front sight tower','sights',[-10,9,-1],'Fig. 20')
  band(g,dark,-46.81,0,1.18,3.06)
  shape(g,steel,[[-48.26,.55],[-48.17,4.73],[-46.57,4.86],[-45.04,1.09],[-45.14,.67]],
    1.75,0,.085,[[[-47.65,1.53],[-46.02,1.53],[-46.54,2.71],[-47.41,2.71],[-47.65,2.44]]])
  shape(g,dark,[[-48.2,-.72],[-47.97,-1.62],[-47.7,-1.79],[-46.27,-1.79],[-45.64,-.94]],1.45,0,.08)
  for(const s of sides) {
    path(g,steel,[[ -47.46,4.08,s*.65],[-47.46,4.86,s*1.14],[-47.46,5.39,s*.98],[-47.46,5.75,s*.43]],.175,false,true)
    box(g,steel,[-47.46,4.81,s*.997],[1.69,1.1,.32],.11,[s*.28,0,0])
    box(g,steel,[-47.46,5.47,s*.78],[1.68,.79,.31],.115,[-s*.72,0,0])
  }
  pin('Front sight drum','sights',[-5.5,13.4,5],'Fig. 20',-47.37,3.59,2.87,.56,.586)
  g=part('Front sight post','sights',[-10,16.4,.2],'Fig. 21')
  shaft(g,dark,-47.41,4.58,0,.22,1.05)
  shaft(g,edge,-47.41,5.28,0,.112,.63)
  pin('Sight tower pin · forward','sights',[-13.76,7.35,4],'Fig. 20',-47.65,.88,2.13,.142)
  pin('Sight tower pin · rear','sights',[-6.81,7.35,4],'Fig. 20',-46.12,.88,2.13,.142)
  g=part('Gas block','barrel',[-7,6,-1],'Fig. 7')
  band(g,dark,-36.21,0,1.199,4.16)
  shape(g,steel,[[-37.51,.83],[-36.15,1.4],[-34.98,1.98],[-33.89,3.62],[-32,3.3],
    [-32.45,2.3],[-33.74,1.98],[-34.27,.63]],1.86,0,.097)
  band(g,steel,-33.23,2.913,1.09,3.59)
  band(g,edge,-31.6,2.913,1.156,.26)
  shape(g,dark,[[-37.81,-.84],[-37.58,-1.63],[-34.55,-1.67],[-34.51,-.9]],1.62,0,.08)
  pin('Gas block pin · forward','barrel',[-9.5,3.6,4],'Fig. 7',-37.18,-.8,2.12,.138)
  pin('Gas block pin · rear','barrel',[-4.21,3.6,4],'Fig. 7',-34.83,-.8,2.12,.138)
  g=part('Cleaning rod','barrel',[-14,-10,3],'Fig. 56')
  taper(g,edge,-47.9,-9.75,-1.48,.158)
  taper(g,steel,-48.47,-47.22,-1.48,.289)
  band(g,edge,-48.36,-1.48,.319,.146)
  cyl(g,black,[-47.93,-1.48,0],.119,.566,'z')
  g=part('Ventilated gas tube','action',[-7,14,1],'Fig. 44')
  tube(g,steel,[-21.98,2.913,0],1.06,.87,19.62)
  band(g,dark,-31.28,2.913,1.135,.68)
  for (let i=0; i<8; i++) {
    const a = i*Math.PI/4
    box(g,dark,[-27.76,2.913+Math.cos(a),Math.sin(a)],[5.65,.192,.32],.09,[a,0,0])
  }
  for(const s of sides) for (const x of [-30.18,-28.96,-27.74,-26.52]) {
    cyl(g,edge,[x,3.22,s*1.02],.209,.13,'z',18)
    cyl(g,black,[x,3.22,s*1.037],.167,.128,'z',18)
  }

  // Paired laminated panels, with the open ventilation slots following
  // the scallops in both of the adjoining wood contours.
  g=part('Lower handguard','furniture',[-9,-5.26,1],'Fig. 47')
  const guard = [[-25.61,-2.05,1.09,1.82],[-25.19,-2.28,1.19,1.986],
    [-24.3,-2.415,1.19,2.148],[-23.7,-2.46,.97,2.21],[-23.38,-2.48,.8,2.22],
    [-22.63,-2.52,.76,2.27],[-20.92,-2.6,.76,2.275],[-20.14,-2.64,1.12,2.29],
    [-19.75,-2.66,1.16,2.31],[-19.16,-2.69,.99,2.32],[-18.78,-2.71,.76,2.31],
    [-16.63,-2.81,.76,2.31],[-16.04,-2.84,.94,2.31],[-15.68,-2.86,1.15,2.3],
    [-12.36,-3.01,1.15,2.26],[-11.52,-3.16,1.15,2.35],[-10.3,-3.62,1.15,2.45],
    [-9.6,-3.76,1.15,2.42],[-8.86,-3.67,1.15,2.21],[-8.61,-3.47,1.1,2.015]]
  loft(g,wood,guard)
  box(g,walnut,[-8.51,-1.28,0],[1.036,2.11,2.68],.25)
  g=part('Upper handguard','furniture',[-9,21,1],'Fig. 44')
  loft(g,wood,[[-24.7,1.48,4.38,1.66],[-24.1,1.48,4.55,1.84],
    [-23.74,1.51,4.59,1.86],[-23,1.69,4.64,1.89],[-21.57,1.69,4.71,1.89],
    [-20.7,1.54,4.75,1.9],[-20.38,1.43,4.76,1.9],[-19.71,1.42,4.78,1.91],
    [-19.23,1.59,4.8,1.92],[-18.74,1.69,4.81,1.92],[-16.29,1.69,4.84,1.94],
    [-15.54,1.42,4.85,1.92],[-13.92,1.42,4.85,1.86],[-13.52,1.5,4.79,1.77]])
  for(const [name,x,offset,hi] of [['Front',-24.89,-10,4.59],['Rear',-13.31,-5,4.87]]) {
    g=part(name+' handguard ferrule','furniture',[offset,20,-1],'Fig. 44')
    loft(g,dark,[[x-.38,1.31,hi,1.79],[x-.27,1.29,hi+.09,1.96],[x+.25,1.29,hi+.09,1.96],[x+.36,1.31,hi,1.79]])
    for (const s of sides) box(g,edge,[x,2.8,s*1.94],[.15,2.15,.106],.047)
  }
  g=part('Handguard retainer','furniture',[-13.6,-5,0],'Fig. 8')
  loft(g,steel,[[-26.14,-1.73,1.1,1.43],[-25.81,-2.2,1.26,2.013],[-25.19,-2.31,1.24,2.04]])
  g=part('Front sling loop','furniture',[-16,-7.41,5],'Fig. 8')
  path(g,edge,[[-25.73,.68,1.59],[-26.02,.79,2.96],[-26.25,.61,3.19],
    [-26.25,-1.57,3.19],[-25.96,-1.79,2.96],[-25.71,-1.55,1.59]],.165,true,true)
  g=part('Handguard latch','furniture',[-12.68,-7.3,3],'Fig. 8')
  cyl(g,steel,[-25.52,.53,0],.226,4.39,'z')
  box(g,dark,[-24.48,.72,-2.187],[2.4,.36,.22],.09)
  g=part('Fore-end clip','furniture',[-6,-10,0],'Fig. 47')
  path(g,edge,[[-11.12,.34,1.45],[-11.12,-1.89,1.42],[-11.12,-2.18,.06],
    [-11.12,-1.89,-1.42],[-11.12,.34,-1.45]],.141,false,true)

  g=part('Rear sight block','sights',[-4,7.125,0],'Fig. 19')
  shape(g,steel,[[-12.85,1.23],[-12.8,4.46],[-12.52,4.73],[-6.36,4.73],
    [-5.48,3.89],[-5.3,1.12],[-7.96,1.12],[-8.53,-.73],[-12.52,-.7]],3.34,0,.085)
  band(g,dark,-11.27,0,1.287,3.02)
  for (const s of sides) {
    box(g,dark,[-9.5,4.36,s*1.34],[6.54,.76,.579],.15)
    path(g,edge,[[-12.56,1.41,s*1.68],[-8.49,1.41,s*1.68]],.053)
  }
  pin('Rear sight block pin','sights',[-8.5,5.12,4],'Fig. 19',-10.39,-.165,3.48,.197)
  g=part('Gas tube latch','sights',[5,9,-6],'Fig. 19')
  cyl(g,steel,[-7.89,3.88,0],.388,4.01,'z')
  shape(g,dark,[[-8.05,4.1],[-7.67,3.82],[-9.27,2.29],[-9.84,2.54]],.29,-1.969,.1)
  cyl(g,edge,[-9.58,2.34,-2.17],.385,.27,'z')
  g=part('Rear sight spring','sights',[-4,12.41,0],'Fig. 18')
  shape(g,edge,[[-11.95,3.89],[-9.47,4.06],[-7.01,4.69],[-7.1,4.81],[-9.57,4.22],[-11.95,4.05]],1.47)
  g=part('Tangent sight leaf','sights',[-4,16,2],'Fig. 18')
  box(g,steel,[-8.35,4.94,0],[7.09,.45,1.76],.093,[0,0,.063])
  cyl(g,edge,[-11.54,4.75,0],.286,3.51,'z')
  for (const s of sides) {
    box(g,dark,[-4.88,5.44,.62*s],[.49,.71,.85],.068)
    for (let i=0;i<8;i++) box(g,edge,[-10.33+i*.63,5.053+i*.04,.47*s],[.086,.05,i%2?.365:.689])
  }
  g=part('Range slider','sights',[-4,20,.2],'Fig. 18')
  box(g,dark,[-10.29,4.98,0],[1.246,1.17,2.56],.13)
  g=part('Slider catch','sights',[-7.7,20,4],'Fig. 18')
  cyl(g,edge,[-10.29,4.98,0],.256,3.61,'z')
  cyl(g,steel,[-10.29,4.98,1.73],.54,.482,'z')
  for(let i=-2;i<=2;i++) box(g,edge,[-10.29+i*.155,4.98,1.991],[.069,.713,.056])
  g=part('Slider catch spring','sights',[-.34,20,-4],'Fig. 18')
  coil(g,silver,[-10.29,4.98,0],.314,.067,1.57,6,'z')


  // Shape changes continuously through the wrist, comb, cheek and heel.
  g=part('Laminated buttstock','furniture',[11,0,0],'Fig. 48')
  loft(g,wood,[
    [21.4,-4.49,.19,1.924,.35,.54],[22.09,-4.72,.053,1.965,.42,.28],
    [23.44,-5.07,-.25,2.04,.49],[25.45,-5.7,-.73,2.09,.61],[28.24,-6.73,-1.28,2.13,.68],
    [29.26,-7.09,-1.35,2.17,.71],[29.98,-7.33,-1.21,2.21,.72],[30.89,-7.67,-.74,2.23,.73],
    [31.67,-8,-.533,2.28,.74],[32.29,-8.29,-.55,2.29,.74],[34.48,-9.25,-.98,2.37,.74],
    [39.08,-11.3,-1.75,2.43,.72],[43.72,-13.49,-2.56,2.494,.66,.16],
    [47.75,-15.27,-3.24,2.461,.637,.65],[48.5,-15.46,-3.33,2.37,.58,.8],
    [48.86,-15.41,-3.47,2.265,.57,.78]])
  box(g,walnut,[21.22,-2.11,0],[1.82,3.31,2.74],.32,[0,0,.19])
  g=part('Steel buttplate','furniture',[17.7,0,0],'Fig. 51')
  loft(g,dark,[[48.79,-15.48,-3.37,2.303,.57,.78],[49.11,-15.45,-3.42,2.335,.59,.79],
    [49.29,-15.33,-3.57,2.244,.62,.703]])
  for(const s of sides) path(g,edge,[[48.349,-14.206,s*1.56],[48.79,-11.46,s*2.19],[49.16,-7.62,s*2.203],[49.62,-4.58,s*1.61]],.045)
  for(const [name,x,y] of [['Heel',49.61,-5.21],['Toe',48.74,-13.94]]) {
    g=part(name+' plate screw','furniture',[24,0,-1],'Fig. 51')
    taper(g,edge,x-1.77,x,y,.147)
    taper(g,steel,x-.26,x+.16,y,.329)
    box(g,black,[x+.166,y,0],[.036,.096,.58],.015,[.51,0,0])
  }
  g=part('Buttplate trap','furniture',[21.52,0,3],'Fig. 51')
  cyl(g,steel,[49.42,-9.22,0],1.36,.22,[0,0,-1.446])
  cyl(g,dark,[49.55,-9.22,0],1.11,.179,[0,0,-1.446])
  pin('Trap hinge pin','furniture',[24.54,-.87,4],'Fig. 51',49.31,-7.86,2.69,.123)
  g=part('Trap base','furniture',[18.7,8.02,0],'Fig. 51')
  tube(g,steel,[48.71,-9.25,0],1.484,1.197,.979,[0,0,-1.44])
  box(g,dark,[48.92,-7.91,0],[.379,.567,2.41],.09)
  g=part('Trap spring','furniture',[22.44,6.37,2],'Fig. 51')
  coil(g,silver,[49.31,-7.86,0],.242,.065,1.262,5,'z')
  path(g,edge,[[49.11,-7.63,-.62],[48.89,-8.96,-.61],[48.86,-9.28,.56],[49.27,-7.69,.65]],.068)
  g=part('Stock tang · lower','receiver',[6,-13.665,-2],'Fig. 11')
  box(g,dark,[23.26,-5.121,0],[5.97,.292,1.33],.089,[0,0,-.318])
  for (const [side,x,y,turn,dx,dy] of [['Upper',24.7,-.34,-1,13.1,6.61],['Lower',24.67,-5.62,1,13,-13.61]]) {
    g=part(side+' tang screw','furniture',[dx,dy,2],'Fig. 11')
    shaft(g,edge,x,y+1.02*turn,0,.174,2.23,-.195)
    shaft(g,steel,x-.155*turn,y,0,.407,.26,-.195)
    box(g,black,[x-.155*turn,y-.13*turn,0],[.509,.071,.116],.04,[0,.25,-.183])
  }
  g=part('Accessory capsule','furniture',[11,14.6,0],'Fig. 57')
  tube(g,dark,[40.24,-6.27,0],1.062,.926,12.4)
  band(g,edge,35.065,-6.27,1.102,.216)
  taper(g,steel,34,34.29,-6.27,1.052)
  for (const x of [37.23,38.09,43.82]) cyl(g,black,[x,-6.27,0],.293,2.139,'z')
  g=part('Capsule cap','furniture',[17,14.6,1],'Fig. 57')
  tube(g,steel,[46.89,-6.27,0],1.168,.974,1.78)
  taper(g,dark,47.69,47.95,-6.27,1.156)
  g=part('Capsule spring','furniture',[7.71,13.71,-2],'Fig. 49')
  coil(g,edge,[32.75,-6.27,0],.849,.095,3.27,5.5)
  g=part('Cleaning jag','furniture',[3,21.1,1],'Fig. 56')
  taper(g,edge,34.7,41.41,-6.31,.231)
  for(let i=0;i<6;i++) taper(g,silver,34.81+i*.573,35.081+i*.573,-6.31,.313)
  g=part('Bristle brush','furniture',[13.8,21.1,-1],'Fig. 56')
  taper(g,edge,36.56,44.04,-6.01,.153)
  for (let i=0;i<14;i++) cyl(g,m.brass,[36.63+i*.308,-6.01,0],.517,.186,'x',14)
  g=part('Combination tool','furniture',[21.5,23.5,2],'Fig. 56')
  shape(g,edge,[[39.16,-8.32],[40.034,-8.29],[41.15,-8.54],[43,-8.54],[43.44,-8.18],[44.8,-8.19],[44.01,-8.59],[44.01,-9.08],[44.8,-9.4],[43.29,-9.43],[42.91,-9.16],[41.15,-9.13],[40.034,-9.41],[39.16,-9.36]],.35,.32,.06)
  g=part('Grip ferrule','furniture',[5.27,-10.7,0],'Fig. 45')
  loft(g,steel,[[-4.69,13.85,20.13,1.677,.46,.175],[-4.91,13.76,20.23,1.732,.46,.149],
    [-5.49,13.99,19.97,1.721,.45,.08]],true)
  g=part('Laminated pistol grip','furniture',[8,-16.3,0],'Fig. 45')
  const handle=[[-5.42,14.076,19.94,1.717,.53],[-5.83,14.18,19.74,1.705,.56],
    [-6.38,14.49,19.64,1.619,.58],[-7.12,15.04,19.728,1.588,.59],
    [-7.93,15.568,19.895,1.565,.62],[-9.63,16.338,20.615,1.58,.66],
    [-11.98,17.428,21.681,1.673,.635],[-13.86,18.034,22.522,1.747,.637],
    [-14.49,18.157,22.683,1.716,.64],[-15.07,18.288,22.517,1.68,.66],
    [-15.686,18.504,21.965,1.538,.69],[-16.08,18.825,21.32,1.37,.72],
    [-16.213,19.213,20.406,1.201,.84]]
  loft(g,walnut,handle,true)
  // Shallow checkering on each side follows the tapered grip cross-section.
  const atGrip = (y, u) => {
    const i = handle.findIndex(row => row[0] < y)
    const a=handle[i-1], b=handle[i], f=(y-a[0])/(b[0]-a[0])
    const [,lo,hi,r,p]=a.map((v,j)=>lerp(v,b[j],f))
    return [lerp(lo,hi,.5+u*.282), y, r*(1-Math.abs(u*.564)**(2/p))**(p*.5)]
  }
  for(const s of sides) for(const hand of sides) {
    for(let i=-4; i<=18; i++) {
      const row = []
      for(let j=0;j<=10;j++) {
        const t=j/5-1
        const y=-6.89-.435*i+t*hand*1.43
        if(y<=-14.03||y>=-7.64) continue
        const [x,h,z]=atGrip(y,t)
        row.push([x,h,s*(z-.003)])
      }
      if(row.length>1) path(g,walnut,row,.027)
    }
  }
  g=part('Grip screw','furniture',[16.42,-18.3,1],'Fig. 45')
  shaft(g,steel,18.301,-9.61,0,.224,13.132,.317)
  shaft(g,edge,20.327,-15.869,0,.537,.378,.317)
  g=part('Grip washer','furniture',[17.15,-21.72,-1],'Fig. 45')
  tube(g,edge,[20.24,-15.692,0],.75,.271,.181,[0,0,.317])
  g=part('Grip base','receiver',[10.63,-7.76,-2],'Fig. 45')
  box(g,steel,[17.3,-4.64,0],[2.33,2.1,1.786],.224,[0,0,.285])

  // The rolled sides of the steel box follow an arc, each rib tapering
  // at the reinforced cap and above the transverse foot stampings.
  const magazine=(t, u = 0, z = 0) => {
    const x = 1.51 - 1.44*t - 9.38*t*t
    const y = -1.78 - 22.24*t + 3.82*t*t
    const dx = -1.44 - 18.76*t, dy = -22.24 + 7.64*t
    const h=Math.hypot(dx,dy)
    return [x-u*dy/h, y+u*dx/h, z]
  }
  g=part('Ribbed magazine shell','magazine',[-14,-11,1],'Fig. 55')
  const outline = steps(24,t=>magazine(t,-3.34).slice(0,2))
    .concat(steps(24,t=>magazine(1-t,3.38).slice(0,2)))
  shape(g,dark,outline,3.117,0,.152)
  for(const s of sides) {
    for(const u of [-3.13,-2.265,-1.085,.102,1.289,2.514,3.278]) {
      const outer=Math.abs(u)>3
      const samples=steps(19,t=>magazine(outer?t:.176+.674*t,u,s*1.543))
      path(g,steel,samples,outer ? .155 : .216)
    }
    for(const t of [.146,.894,.944,.994]) {
      path(g,steel,[magazine(t,-3.151,s*1.54),magazine(t,3.21,s*1.54)],.196)
    }
    for(const u of [-2,0,2]) {
      cyl(g,edge,magazine(.122,u,s*1.643),.158,.127,'z',16)
    }
  }
  path(g,dark,steps(23,t=>magazine(t,3.542,0)),.186)
  g=part('Magazine reinforcement plates','magazine',[-47.03,-12.89,3],'Fig. 55')
  for(const s of sides) {
    shape(g,steel,[[-1.75,-1.76],[4.81,-2.08],[4.76,-4.68],[-2.03,-4.53]],.18,s*1.63,.064)
    path(g,dark,[[-1.56,-1.72,s*1.58],[-1.47,-1.68,s*1.25],[3.54,-1.83,s*1.22]],.221)
  }
  g=part('Magazine catch bracket','magazine',[-11.81,-6.65,-2],'Fig. 55')
  shape(g,steel,[[4.58,-2.64],[5.41,-2.74],[5.649,-3.43],[5.171,-4.699],[4.326,-4.55]],1.45,0,.134)
  g=part('Magazine follower','magazine',[-36,-12.8,1],'Fig. 55')
  shape(g,edge,[[-1.34,-2.13],[4.41,-2.19],[4.42,-3.15],[3.621,-3.537],[-1.43,-3.3]],2.46,0,.142)
  cyl(g,steel,[1.476,-2.052,.559],.487,4.86,'x',20)
  g=part('Follower spring','magazine',[-31,-14,0],'Fig. 55')
  const wind=steps(12*22, u=>{
    const a=22*Math.PI*u
    const q=t=>Math.sign(t)*Math.abs(t)**.484
    return magazine(.166+.778*u,2.793*q(Math.sin(a)),1.191*q(Math.cos(a)))
  })
  path(g,edge,wind,.103)
  g=part('Floorplate retainer','magazine',[-9.87,-17.47,3],'Fig. 55')
  box(g,steel,magazine(.962),[6.447,.283,2.849],.114,[0,0,-.931])
  cyl(g,edge,magazine(.976),.464,.441,[0,0,-.931])
  g=part('Magazine floorplate','magazine',[-18.64,-18.26,1],'Fig. 55')
  box(g,steel,magazine(1.004),[7.274,.542,3.622],.159,[0,0,-.946])
  for(const s of sides) path(g,edge,[magazine(.992,-3.45,s*1.757),magazine(.992,3.43,s*1.757)],.069)


  // Operating group. Each visual is intentionally sectioned as a display
  // piece. It has no fitted locking surfaces or working internal channels.
  g=part('Bolt carrier','action',[10,14,-2],'Fig. 27')
  shape(g,silver,[[-5.96,2.78],[-5.32,3.54],[1.31,3.62],[3.92,3.13],[4.74,2.44],
    [6.74,2.37],[8.09,2.04],[7.95,.67],[2.2,.45],[1.17,-.18],[-4.61,-.18],[-5.97,.43]],2.53,0,.215)
  box(g,edge,[1.16,.597,0],[13.78,.591,3.09],.116)
  taper(g,silver,-6.31,4.28,2.644,.869,.95)
  for (const s of sides) path(g,steel,[[-4.73,1.07,s*1.275],[.31,1.07,s*1.275],[1.64,1.37,s*1.275],[4.22,1.37,s*1.275]],.07)
  box(g,silver,[-2.35,1.905,-1.494],[6.56,2.01,.67],.298)
  path(g,edge,[[-5.12,1.245,-1.842],[.631,1.245,-1.842]],.074)
  cyl(g,silver,[1.18,1.37,-2.061],.354,2.473,'z')
  shape(g,edge,[[.728,.935],[1.73,.93],[2.171,1.91],[1.16,1.957]],1.164,-3.422,.145)
  g=part('Gas piston rod','action',[.32,28.4,1],'Fig. 27')
  taper(g,silver,-33.42,-30.9,2.89,.783)
  for (const x of [-33.33,-32.73,-32.19,-31.7]) band(g,steel,x,2.89,.846,.219)
  taper(g,edge,-30.9,-29,2.89,.726,.457)
  taper(g,silver,-29,-8.35,2.89,.457,.553)
  taper(g,steel,-8.35,-5.37,2.89,.593,.614)
  band(g,edge,-8.34,2.89,.658,.267)
  pin('Carrier cross pin','action',[7.73,15,-1],'Fig. 27',-5.16,2.96,2.62,.19)
  g=part('Bolt body','action',[5.7,8.31,2],'Fig. 23')
  taper(g,edge,-4.33,1.06,0,1.02,.916)
  taper(g,steel,1.06,6.485,0,.524)
  band(g,silver,-4.366,0,1.11,.403)
  for(const s of sides) box(g,steel,[-3.15,.326*s,.935*s],[1.53,1.106,.91],.132)
  box(g,edge,[.11,1.092,0],[1.64,1.42,1.215],.216)
  g=part('Firing pin','action',[18.347,9.07,1],'Fig. 23')
  taper(g,silver,-4.14,-2.796,0,.072,.191)
  taper(g,edge,-2.796,-.73,0,.212)
  taper(g,silver,-.73,5.84,0,.174)
  taper(g,steel,5.84,6.718,0,.273)
  pin('Firing pin retainer','action',[12,5.44,4],'Fig. 23',.82,.2,2.206,.135)
  g=part('Extractor','action',[2.48,12.92,5],'Fig. 26')
  shape(g,steel,[[-4.93,.105],[-4.96,.594],[-3.66,.921],[-1.051,.641],[-.67,.122],
    [-2.13,.15],[-3.74,.4],[-4.13,.092]],.893,-.77,.12)
  pin('Extractor pin','action',[4.22,5,6],'Fig. 26',-2.17,.731,.9,.187,.22,-.613)
  g=part('Extractor spring','action',[1.715,5.18,3],'Fig. 26')
  coil(g,edge,[-1.43,.196,-.74],.196,.058,.93,5,'y')
  g=part('Return spring','action',[11,20,-2],'Fig. 29')
  coil(g,edge,[10.97,2.54,0],.78,.119,19.95,28)
  g=part('Rear guide and cover catch','action',[21,23.67,1],'Fig. 29')
  taper(g,steel,8.51,20.87,2.54,.516)
  band(g,edge,8.67,2.54,.61,.369)
  shape(g,steel,[[19.22,2.1],[19.62,2.93],[20.94,2.9],[21.71,1.98],[22.03,1.77],
    [22.03,1.19],[19.28,1.19]],1.84,0,.13)
  for(let j=0;j<4;j++) box(g,edge,[21.938,1.35+.183*j,0],[.245,.063,1.589],.03)
  g=part('Forward guide rod','action',[8.94,23.66,1],'Fig. 29')
  taper(g,edge,1.018,12.719,2.54,.288)
  taper(g,steel,12.048,12.77,2.54,.447)
  band(g,edge,1.668,2.54,.369,.139)
  g=part('Guide rod washer','action',[4.15,23.66,3],'Fig. 31')
  tube(g,steel,[1.112,2.54,0],.897,.351,.33)

  // Visible control outlines and museum-style internal silhouettes.
  g=part('Trigger guard','controls',[1.34,-13.58,0],'Fig. 9')
  shape(g,steel,[[5.4,-3.56],[8.094,-3.64],[8.094,-6.43],[8.42,-7.246],
    [9.07,-7.53],[12.689,-7.64],[13.71,-7.32],[14.154,-6.531],[14.234,-4.226],
    [15.443,-4.25],[15.443,-4.573],[14.56,-4.573],[14.47,-6.621],[13.97,-7.58],
    [12.782,-7.99],[9.015,-7.882],[8.21,-7.576],[7.765,-6.52],[7.76,-4.039],[5.4,-3.93]],1.377,0,.055)
  for(const s of sides) shape(g,dark,[[5.48,-3.88],[7.92,-3.96],[7.791,-6.56],[5.999,-6.48]],.214,s*.769,.063)
  g=part('Magazine catch','controls',[-6.36,-10.31,2],'Fig. 13')
  shape(g,dark,[[5.28,-3.837],[6.78,-4.04],[7.31,-5.146],[6.848,-7.128],
    [6.849,-8.203],[6.409,-8.297],[6.045,-7.36],[6.348,-5.82]],1.094,0,.078)
  box(g,steel,[6.563,-8.124,0],[.42,.35,1.71],.088)
  pin('Magazine catch pin','controls',[-3.47,-10.325,5],'Fig. 13',6.813,-5.161,1.984,.227,.306)
  g=part('Magazine catch spring','controls',[-5.232,-15.89,4],'Fig. 13')
  coil(g,edge,[6.795,-5.141,0],.503,.105,1.18,4,'z')
  path(g,edge,[[7.566,-4.015,.521],[7.29,-4.957,.521],[6.696,-5.72,.521],[6.453,-6.69,.528]],.094)
  g=part('Trigger','controls',[1.047,-10.026,1],'Fig. 35')
  shape(g,steel,[[8.571,-1.091],[9,-.514],[9.67,-.838],[9.824,-1.928],[12.8,-2.56],
    [13.655,-2.201],[13.962,-2.85],[12.357,-3.96],[12.267,-4.71],
    [11.886,-5.716],[11.314,-6.216],[10.494,-6.543],[10.203,-6.36],[10.908,-5.96],
    [11.465,-5.262],[11.577,-4.613],[11.307,-3.879],[8.504,-3.298]],.762,0,.108)
  cyl(g,edge,[12.095,-3.254,0],.728,1.93,'z')
  g=part('Hammer','controls',[-3.865,-7.22,2],'Fig. 33')
  shape(g,dark,[[6.328,-2.92],[6.43,-1.19],[7.227,-.88],[9.536,.085],[9.726,1.144],
    [11.123,1.038],[11.643,-.431],[10.73,-1.144],[9.216,-1.853],[8.084,-3.72],[6.93,-3.72]],1.257,0,.13)
  cyl(g,edge,[7.826,-2.786,0],.762,2.153,'z')
  g=part('Hammer spring','controls',[.847,-6.672,-1.5],'Fig. 34')
  for(const s of sides) {
    coil(g,edge,[7.826,-2.786,s*.929],.778,.102,.641,2.7,'z')
    path(g,edge,[[7.22,-2.673,s*1.155],[7.65,-1.972,s*1.155],[9.015,-2.423,s*1.174],[12.49,-2.896,s*1.164]],.115)
  }
  path(g,edge,[[8.161,-2.31,.99],[9.585,.296,.898],[9.738,.441,-.878],[8.165,-2.31,-.957]],.115)
  g=part('Disconnector','controls',[7.339,-9.22,4],'Fig. 36')
  shape(g,steel,[[10.567,-.667],[11.06,-.32],[12.942,-1.176],[13.801,-2.775],
    [12.287,-3.735],[11.705,-3.029],[11.793,-1.446],[10.777,-1.123]],.726,.58,.127)
  g=part('Disconnector spring','controls',[6.015,-13.028,3],'Fig. 36')
  coil(g,silver,[12.709,-2.604,0],.245,.063,1.17,5,'y')
  g=part('Sear','controls',[-6.966,-6.48,-1],'Fig. 37')
  shape(g,dark,[[4.744,-2.746],[4.988,-.981],[5.385,.458],[6.016,.792],
    [6.45,.214],[6.021,-1.23],[7.043,-1.941],[6.338,-2.912]],.842,-.611,.099)
  g=part('Sear spring','controls',[-6.642,-9.67,-2],'Fig. 37')
  coil(g,edge,[6.066,-2.553,-.43],.515,.099,1.49,4,'z')
  path(g,edge,[[4.32,-2.003,-1.016],[6.014,-2.023,-1.09],[7.002,-3.134,-1.099]],.089)
  for(const [name,x,y,dx] of [['Sear',6.05,-2.546,-.342],['Hammer',7.825,-2.787,1.312],['Trigger',12.095,-3.254,.196]]) {
    pin(name+' pivot pin','controls',[dx,-20.272,4.5],'Fig. 38',x,y,3.97,.23,.482)
  }
  g=part('Selector lever','controls',[12.941,-7.1,-3.5],'Fig. 39')
  shape(g,dark,[[3.257,-.69],[6.397,.636],[10.246,.48],[11.223,-.25],[15.66,-.38],[16.728,-.966],
    [16.669,-2.048],[15.874,-2.548],[12.886,-2.031],[12.067,-1.788],[9.01,-1.984],[6.657,-1.502],[3.257,-1.115]],.319,-2.053,.077)
  path(g,edge,[[3.542,-.883,-2.203],[10.624,-1.181,-2.203],[15.866,-1.484,-2.203]],.059)
  box(g,steel,[3.715,-.73,-2.36],[.649,1.07,.758],.089)
  g=part('Selector spindle','controls',[4,-6.512,3],'Fig. 39')
  cyl(g,edge,[15.686,-1.406,0],.334,4.58,'z')
  cyl(g,dark,[15.686,-1.406,-2.311],.791,.365,'z')
  cyl(g,edge,[15.686,-1.406,-2.491],.552,.212,'z')
  cyl(g,steel,[15.686,-1.406,1.936],.512,.286,'z')
  cyl(g,edge,[15.686,-1.406,2.089],.342,.095,'z')

  // Visual cross-reference to the 63-key side illustration. Shared callouts
  // may cover multiple selectable shapes or a single drawn assembly.
  const matches={1:61,4:1,6:42,8:25,9:24,12:21,13:22,14:23,15:20,16:20,17:19,20:26,
    21:15,22:31,23:12,26:29,30:16,32:18,33:17,38:41,39:37,40:38,41:38,42:39,49:40,
    56:34,57:36,59:35,60:63,67:3,68:4,69:5,70:9,71:7,72:6,73:11,74:8,75:10,76:2,
    80:54,81:57,82:58,83:56,84:45,85:50,86:46,87:47,88:48,94:62}
  for(const {userData:p} of k.parts)if(matches[p.id])p.sheet='Plate '+matches[p.id]
}
