import * as T from 'three'

export const sources = [
  { title: 'GLOCK · G17 profile', url: 'https://us.glock.com/en/products/law-enforcement/pistols/g17' },
  { title: 'GLOCK · Third generation, 1998', url: 'https://us.glock.com/en/about/history' },
  { title: 'GLOCK · G17 exploded illustration, 2009, p. 13', url: 'https://www.glockspiel.com/oam/glock-armorers-manuals/glock-armorers-manual-2009.pdf#page=13' },
]
export const info = {
  variant: 'Gen 3',
  description: 'The third-generation G17 pairs a squared steel slide with a textured polymer frame, finger grooves and a molded accessory rail.',
  coverage: 'Standard G17 callouts from the 2009 illustration. The captured recoil unit is one assembly. The two spring cups are shown separately. Optional trigger spring variants are excluded. The two reference sheets use different numbering. A and B in the part details refer to the frame-first and slide-first sheets. Only matched numbers are shown.',
}

// Visual study in scene coordinates. The castings, interior recesses and
// overlapping silhouettes are simplified for display, with no fitting data.
const sides = [-1, 1]
const mix = T.MathUtils.lerp
const count = (n, fn) => Array.from({ length: n }, (_, i) => fn(i))

function loft(group, material, rows) {
  const points = [], faces = [], width = rows[0].length
  rows.forEach((line, j) => line.forEach((p, i) => {
    const k = points.length / 3
    points.push(...p)
    if (i && j) faces.push(k - width - 1, k - width, k, k, k - 1, k - width - 1)
  }))
  const geo = new T.BufferGeometry()
  geo.setAttribute('position', new T.Float32BufferAttribute(points, 3))
  geo.setIndex(faces)
  geo.computeVertexNormals()
  group.add(new T.Mesh(geo, material))
}

// A small stroke alphabet keeps markings sharp when zooming, including
// when the viewer runs offline or without a DOM.
const letters = {
  G: '41301001031434434222', L: '000444', O: '103041433414030110',
  C: '4130100103143443', K: '0004 400244', A: '042044 1333', U: '000314344340',
  S: '40301001123243341404', T: '0040 2024', R: '040030413202 2244',
  I: '2024', '1': '012024 0444', '7': '004014', '9': '04243341403010011232', x: '0144 4104',
}
function stamp(k, group, text, x, y, z, unit, mat, mirror = false) {
  const sign = mirror ? -1 : 1
  for (const c of text) {
    const strokes = letters[c]
    if (strokes) for (const stroke of strokes.split(' ')) {
      const path = []
      for (let i = 0; i < stroke.length; i += 2) {
        const p = [x + sign * unit * Number(stroke[i]) * .7, y - unit * Number(stroke[i + 1]), z]
        if (!path.length || p[0] !== path.at(-1)[0] || p[1] !== path.at(-1)[1]) path.push(p)
      }
      if (path.length > 1) k.path(group, mat, path, .27 * unit)
    }
    x += sign * unit * 4.1
  }
}

function upper(k, a, mark) {
  const { box, shape, cyl, tube, path, coil, m } = k
  const s = a('1', 'Slide', 'receiver', [-13, 29, 1])
  const corners = [[-5.2,-5.9], [-5.66,-5.56], [-5.66,2.94], [-5.53,3.37],
    [-4.51,4.68], [-4.09,4.85], [4.09,4.85], [4.51,4.68], [5.53,3.37],
    [5.66,2.94], [5.66,-5.56], [5.2,-5.9]]
  const outline = points => points.map(([z,y]) => [-z,y])
  const shell = (from, to, points) => {
    const wall = shape(s, m.steel, outline(points), to - from)
    wall.rotation.y = Math.PI / 2
    wall.position.set((from + to) / 2 + wall.position.z,0,0)
  }
  // A short central opening on top returns over the far side.
  const section = [...corners, [4.53,-5.9], [4.53,3.03], [3.9,3.66],
    [-3.9,3.66], [-4.53,3.03], [-4.53,-5.9]]
  shell(-49.05,-10.6,section)
  shell(6.8,42.6,section)
  shell(-10.6,6.8,[...corners.slice(0,2),[-5.66,-1.98],[-4.53,-1.98],[-4.53,-5.9]])
  shell(-10.6,6.8,[[3.96,4.85],...corners.slice(7),[4.53,-5.9],[4.53,3.03],[3.96,3.66]])
  box(s,m.dark,[24.55,-.42,0],[35.52,8.45,9.15],.28)
  box(s,m.dark,[41.4,-.4,0],[1.66,8.6,9.7],.4)
  box(s,m.steel,[-48.64,-.53,0],[1.51,10.58,10.42],.72)
  box(s,m.steel,[-47.88,-6.83,0],[3.17,5.03,9.55],1.5)
  tube(s,m.dark,[-49.43,.02,0],4.02,3.59,.25,'x',44)
  cyl(s,m.black,[-49.44,0,0],3.58,.06)
  for (const side of sides) {
    box(s,m.dark,[-3.1,-5.77,side*4.68],[91.38,.4,1.05],.12)
    box(s,m.edge,[-3.05,-5.6,side*5.5],[91.1,.14,.16],.035)
    for (let i = 0; i < 7; i++) {
      const x = 29.65 + i * 1.64
      box(s,m.dark,[x,-.94,side*5.691],[.951,8.5,.16],.058)
      box(s,m.edge,[x+.47,-.93,side*5.704],[.095,8.45,.11])
    }
  }
  box(s,m.black,[17.6,-5.16,5.72],[3.2,1.31,.23],.16)
  stamp(k,s,'GLOCK',-41.65,.9,5.79,.39,m.edge)
  path(s,m.edge,[[-41.9,.18,5.8],[-41.9,1.34,5.8],[-33.68,1.34,5.8],
    [-33.68,-1.14,5.8],[-39.78,-1.14,5.8]],.092)
  stamp(k,s,mark,-30.21,1.16,5.79,.52,m.edge)
  stamp(k,s,'AUSTRIA',-24.14,.69,5.79,.36,m.edge)
  stamp(k,s,'9x19',-9.45,.9,5.79,.47,m.edge)
  stamp(k,s,'GLOCK',-24.7,.86,-5.79,.4,m.edge,true)
  const barrel = a('2','Barrel','barrel',[-37,14,3])
  cyl(barrel,m.dark,[-30.17,0,0],3.64,39.27,'x',48)
  tube(barrel,m.steel,[-49.57,0,0],3.69,2.69,.81,'x',48)
  tube(barrel,m.edge,[-49.93,0,0],3.45,2.82,.12,'x',48)
  cyl(barrel,m.black,[-49.84,0,0],2.77,.14,'x',48)
  cyl(barrel,m.steel,[-12,0,0],3.85,3.13,'x',48)
  box(barrel,m.steel,[-1.97,.41,-.8],[16.73,8.82,9.17],.36)
  shape(barrel,m.dark,[[-10.41,-3.31],[-9.7,-6.1],[-8.28,-6.1],[-7.5,-4.9],
    [-3.64,-4.9],[-2.4,-6.3],[.4,-6.3],[1.3,-4.35],[6.34,-3.46]],6.34,0,.21)
  stamp(k,barrel,'9x19',3.15,2.31,-5.43,.39,m.edge,true)
  const guide = a('4','Recoil spring assembly','action',[-37,8.9,2])
  cyl(guide,m.black,[-28.8,-7.04,0],1.34,41.75)
  coil(guide,m.edge,[-28.43,-7.04,0],1.71,.205,39.03,23)
  for (const x of [-48.87,-8.35]) cyl(guide,m.dark,[x,-7.04,0],2.23,.94)
  cyl(guide,m.steel,[-49.51,-7.04,0],1.24,.42)

  const cover = a('15','Slide cover plate','receiver',[36.5,29,1])
  box(cover,m.black,[42.74,-.95,0],[1.43,8.3,8.58],.39)
  for (let y=-4.1; y<2.48; y+=.74) box(cover,m.polymer,[43.46,y,0],[.16,.28,7.91],.07)

  const rear = a('16','Rear sight','sights',[-13,42,0])
  shape(rear,m.black,[[35.91,4.83],[36.82,7.49],[40.8,7.49],[40.52,4.75]],8.48,0,.1)
  for (const side of sides) {
    box(rear,m.dark,[38.7,7.6,side*2.95],[4.13,1.57,2.71],.22)
    box(rear,m.white,[40.84,7.48,side*1.95],[.22,1.87,.5],.075)
  }
  box(rear,m.white,[40.81,6.52,0],[.23,.54,4.41],.09)
  const front = a('16a','Front sight','sights',[-13,42,0])
  shape(front,m.black,[[-47.22,4.88],[-46.46,7.76],[-43.84,7.76],[-43.84,4.88]],1.83,0,.12)
  cyl(front,m.white,[-43.71,6.58,0],.628,.16)
  const screw = a('16b','Front sight screw','sights',[-13,37.75,0])
  cyl(screw,m.steel,[-45.45,3.45,0],.47,1.79,'y')
  cyl(screw,m.edge,[-45.45,2.45,0],.77,.53,'y',6)
}

// A rounded grip is lofted around a succession of changing contours.
// Narrowed rows carry the finger scallops and the kicked-out heel.
const contours = [
  // y, front, back, front radius, rear radius, half-width
  [-12.39,2.2,36.4,3.8,5.24,5.86],[-15.9,1.76,33.07,3.8,4.8,6.26],
  [-19.2,1.2,32.8,3.3,4.2,7],[-22.5,1.8,32.8,3.2,4.2,7.27],[-26,2.8,33.1,3.6,4.9,7.49],
  [-29,4.4,34,4.1,5.8,7.49],[-32,5.44,35.5,4.45,5.8,7.47],
  [-34,5.67,36.6,4.5,6.1,7.44],[-35,5.4,37.2,4.85,6.1,7.44],
  [-36,5.24,37.8,4.96,6.4,7.44],[-36.7,5.84,38.2,4.92,6.6,7.45],
  [-37.6,7.22,38.74,4.8,6.75,7.47],[-39.4,8.37,39.74,4.7,6.9,7.49],
  [-42,9.07,41.15,4.83,6.9,7.53],[-43.2,9.25,41.8,5.1,6.9,7.54],
  [-44.5,9.1,42.5,5.19,6.9,7.56],[-45.4,8.91,43,5.24,6.8,7.58],
  [-46.45,9.41,43.52,5.12,6.74,7.59],[-47.56,11.22,44.1,4.7,6.5,7.6],
  [-49.4,12.29,44.97,4.9,6.35,7.6],[-52.2,13,46.14,4.95,6.12,7.6],
  [-54,13.12,46.8,5,5.9,7.6],[-56,13.21,47.5,4.8,5.9,7.58],
  [-56.9,13.7,47.8,4.72,6,7.56],[-58.5,14.61,48.38,4.7,6.2,7.51],
  [-59.3,15.5,48.95,4.7,6.4,7.46],[-59.72,16.16,49.26,4.3,6.55,7.39],
  [-60.2,17,49.34,4.1,6.4,7.12],[-60.4,17.3,49.2,3.9,6.3,6.96],
]
function grip(k, frame) {
  const { shape, box, path, m } = k
  const profile = y => {
    const i = contours.findIndex(p => p[0] <= y)
    if (i < 1) return i ? contours.at(-1) : contours[0]
    const a = contours[i-1], b = contours[i]
    return a.map((n,j) => mix(n,b[j],(y-a[0])/(b[0]-a[0])))
  }
  function sidePoint(y, sign, f, lift = 0) {
    const [,left,right,rx,ry,z] = profile(y)
    return [mix(left+rx,right-ry,f), y, sign*(z+lift)]
  }
  function wrap(y, front, t, lift = 0) {
    const [,left,right,rx,ry,z] = profile(y)
    const u = t * Math.PI/2, c = Math.cos(u)
    return [front ? left+rx-(rx+lift)*c : right-ry+(ry+lift)*c,y,(z+lift)*Math.sin(u)]
  }
  for (const front of [true,false]) {
    loft(frame,m.polymer,contours.map(([y]) => count(23, i => wrap(y,front,i/11-1))))
    const rows = front ? [[-29.3,-33.3],[-37.84,-43.45],[-48.3,-55.05]] : [[-30.8,-56.9]]
    for (const [a,b] of rows) {
      const n = Math.round((a-b)/.94)
      const tip = (y,t) => wrap(y,front,t,.165)
      for (let i=0; i<n; i++) {
        const y = mix(a,b,(i+.5)/n)
        for (let j=-4; j<=4; j++) {
          const t = j*.089, crown = tip(y,t)
          const base = [[-.041,.423],[.041,.423],[.041,-.423],[-.041,-.423],[-.041,.423]]
            .map(([dt,dy])=>wrap(y+dy,front,t+dt,-.024))
          loft(frame,m.rubber,[base,base.map(()=>crown)])
        }
      }
    }
  }
  const edge = count(23, i => wrap(-60.4,true,i/11-1)).concat(count(23,i=>wrap(-60.4,false,1-i/11)))
  loft(frame,m.rubber,[[...edge,edge[0]],count(47,()=>[31.2,-60.4,0])])
  // Dense, seeded, low-relief stippling. Each dot is one five-sided
  // boss sharing the same buffer to avoid a draw per grain.
  let seed = 76991
  const rnd = () => (seed = Math.imul(1664525, seed)+1013904223 >>> 0) / 4294967296
  for (const side of sides) {
    loft(frame,m.polymer,contours.map(([y])=>[sidePoint(y,side,0),sidePoint(y,side,1)]))
    const stipple = [], normals = []
    const panelPoint = (v,u,lift) => {
      const y = mix(-29.1,-56.59,v) + Math.sin(u*Math.PI)*(.52+1.37*(1-v))
      const z = profile(y)[5]
      return [mix(9.49,19.73,v) + mix(16.23,19.55,v)*u,y,side*(z+lift)]
    }
    const panelRows = count(27, i => count(12,j=>panelPoint(i/26,j/11,.048)))
    loft(frame,m.rubber,panelRows)
    path(frame,m.polymer,[...panelRows[0],...panelRows.slice(1,-1).map(row=>row.at(-1)),
      ...panelRows.at(-1).slice().reverse(),...panelRows.slice(1,-1).reverse().map(row=>row[0])],.125,true)
    for (let i=0;i<1800;i++) {
      const v = .01+.98*rnd(), u=.015+.97*rnd()
      const [x,y,z] = panelPoint(v,u,.044), size=.104+.183*rnd()
      const peak = [x,y,z + side*size*.65], start = rnd()*Math.PI
      const vertices = count(6,i=>[x+size*Math.cos(start+i*1.256637),y+size*Math.sin(start+i*1.256637),z])
      for (let j=0;j<5;j++) {
        stipple.push(...vertices[j],...vertices[j+1],...peak)
        const angle = start+(j+.5)*1.256637
        const normal = [.52*Math.cos(angle),.52*Math.sin(angle),side*.854]
        normals.push(...normal,...normal,...normal)
      }
    }
    const geo = new T.BufferGeometry()
    geo.setAttribute('position', new T.Float32BufferAttribute(stipple,3))
    geo.setAttribute('normal', new T.Float32BufferAttribute(normals,3))
    geo.setIndex(count(stipple.length/3,i=>i))
    frame.add(new T.Mesh(geo,m.polymer))
    const mark = side === 1 ? 'GLOCK' : 'AUSTRIA'
    box(frame,m.polymer,[23.87,-41.87,side*7.69],[9.7,3.05,.26],.11)
    stamp(k,frame,mark,side===1 ? 19.96 : 27.85,-41.06,side*7.88,side===1?.39:.29,m.rubber,side===-1)
    // Molded thumb ledge, gently raised above the pebbled sidewall.
    const pad = [[11.02,-21.84],[15.8,-21.11],[24.85,-20.79],[28.27,-21.36],
      [28.1,-22.31],[25.43,-23.03],[17.01,-23.48],[12.18,-23.28]]
    shape(frame,m.polymer,pad,.86,side*7.21,.22)
    path(frame,m.rubber,pad.slice(4).map(([x,y])=>[x,y,side*7.58]),.11,false,true)
  }
}

function lower(k, a) {
  const { shape, box, path, m } = k
  const frame = a('17','Polymer frame','receiver',[-10,-7,0])
  const outline = [[-47.8,-6.6],[41.63,-6.6],[42.53,-7.65],[42.91,-10.53],
    [41.87,-11.76],[37.83,-12.52],[35.88,-13.24],[34.16,-14.54],[32.75,-16.94],
    [32.64,-20.2],[27.5,-21.8],[19.4,-22.4],[6.5,-23.87],[2.31,-25.7],
    [1.23,-25.61],[.8,-21.18],[-1.23,-18.12],[-4.52,-16.92],
    [-13.62,-16.46],[-16.2,-16.3],[-19.8,-15.42],[-47.83,-15.34]]
  shape(frame,m.polymer,outline,12.21,0,.41)
  box(frame,m.rubber,[-2.99,-6.29,0],[90.67,.59,9.83],.21)
  box(frame,m.black,[-1.87,-6.08,0],[87.34,.64,6.8],.25)
  for (const side of sides) {
    for (const x of [-6.05,30.2]) box(frame,m.steel,[x,-5.95,4.18*side],[5.54,.88,1.09],.15)
    box(frame,m.rubber,[-34.4,-12.61,5.99*side],[27.83,1.38,.45],.18)
    box(frame,m.polymer,[-43.36,-14.62,side*5.59],[9.4,1.81,1.1],.22)
    box(frame,m.polymer,[-27.76,-14.62,side*5.59],[16.36,1.81,1.1],.22)
    box(frame,m.rubber,[-37.27,-14.73,side*6.11],[2.56,2.04,.12])
    const swell = [[1.71,-16.94,.035],[4.88,-15.73,.41],[16.83,-15.07,.48],
      [23.41,-14.89,.42],[27.68,-15.28,.26],[31.46,-16.8,.04]]
    loft(frame,m.polymer,[0,.1,.2,.52,.73,1].map(t=>swell.map(([x,y,d])=>
      [x,mix(y,-21.4,t),side*(6.05+d*Math.sin(Math.PI*t)+t*.95)])))
    path(frame,m.rubber,[[-12.41,-8.52,side*6.14],[7.85,-8.67,side*6.14],[14.66,-8.48,side*6.14]],.08)
  }
  const guard = [[-18.61,-14.55],[-17.87,-18.35],[-18.02,-22.15],[-18.82,-25.74],
    [-18.2,-26.19],[-17.17,-25.93],[-15.71,-26.9],[-13.81,-27.18],[-1.76,-27.21],
    [.76,-27.31],[3.37,-28.06],[4.62,-29.81],[5.81,-30.36],
    [5.51,-22.61],[2.16,-17.62],[-3.46,-15.58]]
  const space = [[-15.92,-17.19],[-15.33,-23.34],[-14.25,-24.59],[-12.87,-25.1],
    [-2.25,-25.09],[.48,-24.48],[1.2,-23.27],[.51,-20.25],[-1.65,-18.41],[-5.03,-17.42]]
  shape(frame,m.polymer,guard,6.8,0,.44,[space])
  for (let i=0; i<10; i++) {
    const t=i/9
    box(frame,m.rubber,[-18.38+.14*Math.cos(3*t)-.48*t**4,-18.08-6.73*t,0],[.25,.24,5.75],.074)
  }
  box(frame,m.rubber,[-37.16,-15.75,0],[2.96,.12,12.24])
  grip(k,frame)
}

function action(k, a) {
  const { box, shape, cyl, tube, coil, m } = k
  const pin = a('5','Firing pin','action',[24,45,1])
  cyl(pin,m.edge,[23.51,.28,0],.82,22)
  cyl(pin,m.steel,[13.25,.28,0],1.51,8.14)
  box(pin,m.edge,[8.05,.28,0],[3.31,1.9,.93],.16)
  shape(pin,m.steel,[[31.83,.55],[35.43,1.12],[36.45,-3.4],[34.18,-4.1],[32.55,-1.98]],2.74,0,.08)
  const sleeve = a('6','Spacer sleeve','action',[38,44,1])
  tube(sleeve,m.polymer,[32.1,.28,0],1.8,1.32,11.21)
  tube(sleeve,m.rubber,[37.63,.28,0],2.24,1.3,1.45)
  box(sleeve,m.rubber,[33.7,-1.29,0],[7.6,.5,1.6],.16)
  const main = a('7','Firing pin spring','action',[27,36,1])
  coil(main,m.silver,[22,.28,0],1.36,.187,17.86,22)
  for (const sign of sides) {
    const half = a('8','Spring cup '+(sign > 0 ? 'A' : 'B'),'action',[sign>0?68:73,43,1])
    const profile = [[-1.4,1.5],[-1.4,2.02],[-.64,2.02],[-.64,1.34],[1.91,1.34],[1.91,.96],[-1.4,.96],[-1.4,1.5]]
    loft(half,m.polymer,profile.map(([x,r])=>count(17,j=>{
      const t=Math.PI*j/16
      return [12.59+x,.28+sign*r*Math.sin(t),r*Math.cos(t)]
    })))
  }
  const safety = a('9','Firing pin safety','action',[-32.5,7.2,5])
  for (const [y,w,h] of [[-3.58,1.58,1.67],[-1.24,1.12,3.1],[.86,1.52,1.19]]) {
    cyl(safety,m.edge,[12.32,y,-2.27],w,h,'y')
  }
  const small = a('10','Firing pin safety spring','action',[-32.5,13.7,5])
  coil(small,m.edge,[12.32,1.34,-2.27],.86,.136,3.83,6,'y')
  const extractor = a('11','Extractor','action',[27.2,27,-3])
  shape(extractor,m.dark,[[6.13,-2.43],[7.46,.9],[14.68,.81],[17.62,-.46],
    [16.16,-2.73],[8.71,-2.8],[8.02,-2.14]],2.1,-4.98,.15)
  box(extractor,m.steel,[7.11,-.71,-4.74],[1.8,3.86,2.57],.18)
  const plunger = a('12','Extractor depressor plunger','action',[32.5,26,-3])
  cyl(plunger,m.edge,[22.94,.14,-3.14],.85,14.23)
  for(const x of [16.61,28.2]) cyl(plunger,m.steel,[x,.14,-3.14],1.21,2.51)
  const coil2 = a('13','Plunger spring','action',[35.8,26,-3])
  coil(coil2,m.edge,[33.11,.14,-3.14],.82,.155,8.26,10)
  const bearing = a('14','Spring-loaded bearing','action',[30,20,-3])
  cyl(bearing,m.rubber,[39.41,.14,-3.14],1.1,2.39)
  cyl(bearing,m.polymer,[37.49,.14,-3.14],.66,2.46)
  const liner = a('35','Channel liner','action',[42,13,2])
  tube(liner,m.polymer,[23.94,.28,0],2.04,1.63,18.53)
  for (const x of [15.14,32.7]) tube(liner,m.black,[x,.28,0],2.16,1.51,.54)
}

function controls(k,a) {
  const { box, path, cyl, tube, shape, coil, m } = k
  const spring = a('18','Magazine catch spring','controls',[-66,-41,8])
  path(spring,m.edge,[[8.01,-27.5,-1.86],[6.21,-20.86,-2.13],[5.03,-17.14,-1.91]],.24)
  const latch = a('19','Magazine catch','controls',[-76,-40.2,10])
  box(latch,m.black,[5.54,-18.93,0],[4.4,3.53,14.68],.26,[0,0,.25])
  for(const side of sides){
    const base = new T.Group()
    base.position.set(5.58,-18.98,side*7.37)
    base.rotation.z = .25
    latch.add(base)
    box(base,m.polymer,[0,0,0],[4.46,3.42,1.51],.32)
    if(side>0)for(let i=0;i<6;i++)box(base,m.rubber,[i*.63-1.55,0,.72],[.32,3.08,.42],.1)
  }
  const leaf = a('20','Slide lock spring','controls',[-65,-27,5])
  shape(leaf,m.edge,[[-19.3,-10.27],[-18.53,-12.6],[-17.52,-12.59],[-16.53,-11.63],
    [-10.7,-11.03],[-10.8,-10.42],[-17.55,-11.1],[-18.09,-10.26]],1.48,0,.055)
  const lock = a('21','Slide lock','controls',[-56.8,-30,9])
  shape(lock,m.dark,[[-13.31,-9.27],[-10.89,-9.53],[-11.82,-12.04],[-14.1,-11.92]],13.41,0,.08)
  for(const sign of sides)for(let i=0;i<4;i++)box(lock,m.edge,[-13.51+i*.59,-10.66,sign*6.72],
    [.24,2.29,.24],.06,[0,0,-.23])
  const block = a('22','Locking block','receiver',[-6.5,12.03,1])
  box(block,m.steel,[-1.32,-10.16,0],[10,3.34,7.18],.4)
  for(const side of sides) {
    shape(block,m.edge,[[-7.03,-5.53],[2.97,-5.53],[4.91,-8.52],[3.75,-11.6],
      [.27,-12.61],[-2.15,-9.24],[-6.68,-9.04]],1.24,side*3.64,.14)
    box(block,m.steel,[-1.63,-5.74,side*4.03],[9.22,1.31,1.58],.18)
    cyl(block,m.black,[-1.25,-9.2,side*4.21],.76,.28,'z')
  }
  const housing = a('23','Trigger housing with ejector','controls',[7.2,17.91,-1.23])
  shape(housing,m.polymer,[[21.06,-9.22],[24.63,-6.4],[33.1,-6.29],[33,-12.29],
    [29.77,-14.9],[26.85,-19.38],[24.92,-19.48],[22.68,-13.06]],8.41,0,.32)
  box(housing,m.dark,[25.74,-7.56,0],[9.68,1.73,5.18],.11)
  shape(housing,m.edge,[[14.9,-5.67],[15.62,-4.53],[22.1,-4.51],[26.45,-6.66],
    [26.45,-8.09],[24.71,-8.18],[21.63,-6]],1.06,2.31,.14)
  cyl(housing,m.rubber,[28.66,-12.63,0],.91,8.73,'z')
  const connector = a('24','Connector','controls',[21.22,18.05,-1])
  shape(connector,m.edge,[[23.42,-8.21],[23.71,-6.09],[30.61,-7.42],[27.84,-9.8],
    [26.37,-15.53],[23.17,-15.78],[24.79,-14.02],[25.4,-8.49]],.83,-4.11,.1)
  box(connector,m.silver,[26.64,-6.69,-4.44],[5.65,1.31,1.45],.14,[0,0,-.16])
  const spring2 = a('25','Trigger spring','controls',[36.2,17.5,-1])
  coil(spring2,m.edge,[22.86,-11.19,-2.61],.98,.174,4.45,8)
  for (const side of sides) {
    path(spring2,m.edge,count(12,i=>{
      const t=i/11*Math.PI*1.54
      return [22.86+side*(3.03-.86*Math.cos(t)),-11.19+.84*Math.sin(t),-2.61]
    }),.184)
  }
  const trigger = a('26','Trigger with trigger bar','controls',[-46.25,-40.75,4])
  shape(trigger,m.black,[[-5.88,-12.29],[-1,-11.26],[-.08,-13.77],[-1.62,-16.96],
    [-3.32,-19.88],[-3.91,-21.15],[-4.96,-22.29],[-6.54,-22.76],[-8.3,-22.24],
    [-6.91,-21.09],[-6.3,-19.53],[-6.44,-17.48],[-7.46,-15.3]],3.86,0,.31)
  shape(trigger,m.rubber,[[-7.62,-16.41],[-7.96,-19.35],[-8.86,-21.83],
    [-9.31,-22.27],[-8.18,-23.2],[-6.14,-21.93],[-6.04,-17.5]],.97,0,.11)
  cyl(trigger,m.steel,[-5.76,-17.31,0],.434,4.03,'z')
  shape(trigger,m.edge,[[-4.1,-11.95],[1.17,-11.49],[4.28,-9.85],[5.63,-5.22],
    [7.41,-5.22],[9.11,-9.73],[16.62,-9.02],[19.94,-7.42],[25.2,-7.1],[25.23,-9.16],
    [19.94,-9.88],[18,-11.07],[9.6,-11.56],[4.29,-11.85],[-3.2,-14.17]],1.14,-3.69,.13)
  box(trigger,m.edge,[25.11,-7.83,-1.07],[3.11,1.37,7.67],.17)
  box(trigger,m.steel,[26.44,-7.34,0],[3.47,1.11,2.45],.16)
  box(trigger,m.steel,[-3.4,-13.26,-2.25],[3.6,2.6,3.8],.24)
  const stop = a('27','Slide stop lever and spring','controls',[-49.43,-65.3,7.28])
  shape(stop,m.dark,[[-4.41,-12.4],[-1.67,-11.49],[6.11,-11.38],[10.32,-9.13],
    [13.32,-9.19],[15.94,-6.83],[17.5,-5.47],[18.92,-5.47],[18.6,-10.22],
    [16.02,-11.16],[10.34,-11.53],[5.92,-13.69],[-2.44,-14.88]],.87,4.82,.092)
  box(stop,m.dark,[15.81,-9.35,6.19],[6.84,2.51,2.77],.47)
  for (let j=0;j<3;j++)box(stop,m.steel,[15.91,-10+j*.7,7.59],[5.92,.38,.24],.1)
  path(stop,m.edge,[[-.83,-12.21,4.63],[-2,-11.94,4.61],[-2.54,-10.4,4.52],[-1.74,-9.66,4.55],[4.38,-9.75,4.61]],.156,false,true)
  for(const [ref,name,x,y,r,offset] of [
    ['28','Trigger pin',-2.21,-13.48,1.11,[-66.9,-63.33,18]],
    ['29','Trigger housing pin',29.34,-12.73,.79,[-41.63,-43.11,15]],
    ['34','Locking block pin',-1.25,-9.25,.68,[-76.07,-60.71,17]],
  ]) {
    const pin = a(ref,name,'controls',offset)
    const length = x>15?13.62:12.72
    cyl(pin,m.dark,[x,y,0],r,length,'z')
    for (const sign of sides) {
      tube(pin,m.black,[x,y,sign*length*.5],r*1.09,r*.73,.158,'z')
      cyl(pin,m.steel,[x,y,sign*length*.504],r*.75,.126,'z')
      tube(pin,m.edge,[x,y,sign*3.7],r*1.04,r*.86,.47,'z')
    }
  }
}

function magazine(k,a) {
  const { box, cyl, shape, tube, path, m } = k
  const cx = y => 9.5 - y*.352
  const tubeBody = a('33','Magazine tube','magazine',[30,-14,1.4])
  const wrap = (u,y,shrink=0) => {
    const w = 7.77 - shrink, d = 5.26 - shrink
    const t = Math.PI * 2 * u
    const corner = s => Math.sign(s)*Math.pow(Math.abs(s),.34)
    return [cx(y)+w*corner(Math.cos(t)),y,d*corner(Math.sin(t))*mix(.59,1,T.MathUtils.smoothstep(-y,10,18))]
  }
  const rim = (y, s) => count(49,i=>wrap(i/48,y,s))
  loft(tubeBody,m.polymer,[-8.26,-10.15,-11.2,-13,-14,-15,-16.5,-18,-20,-59.81].map(y=>rim(y,0)))
  for (const y of [-8.26,-59.81]) loft(tubeBody,m.black,[rim(y,0),rim(y,.52),rim(y,.73)])
  loft(tubeBody,m.rubber,[-8.26,-11,-15,-18,-59.81].map(y=>rim(y,.71)))
  for (const side of sides) {
    box(tubeBody,m.steel,[12.84,-8.13,2.97*side],[10.77,1.16,1.1],.29,[0,0,.033])
    box(tubeBody,m.polymer,[30.31,-59.58,5.32*side],[14.74,1.34,1.14],.18)
    box(tubeBody,m.black,[10.41,-19.56,5.22*side],[2.67,2.07,.45],.17,[0,0,.26])
    path(tubeBody,m.rubber,[[-24,-4.62],[-31,-4.62],[-58,-4.62]].map(([y,z])=>[cx(y)+z,y,side*5.14]),.125)
  }
  for(let i=0; i<(k.compact?12:14); i++) {
    const y = -21.03-2.57*i
    const z = i%2?1.45:-1.45
    cyl(tubeBody,m.rubber,[cx(y)+7.78,y,z],.81,.51,'x',14)
    tube(tubeBody,m.steel,[cx(y)+7.86,y,z],.82,.66,.28,'x',14)
  }
  for(const s of sides){
    path(tubeBody,m.black,[-17,-24,-34,-44,-52,-59].map(y=>[cx(y)+4.5,y,s*5.19]),.117)
    box(tubeBody,m.steel,[30.38,-58.6,5.18*s],[12.97,.33,.22],.1)
  }
  const follower = a('30','Follower','magazine',[30,-3.01,1.4])
  shape(follower,m.black,[[6.76,-8.13],[14.4,-7.2],[19.43,-7.36],[19.25,-11.27],
    [15,-11.2],[14.94,-9.67],[7.13,-10.18]],5.33,0,.25)
  box(follower,m.polymer,[13,-7.43,1.13],[11.4,.99,2.1],.41,[0,0,.12])
  const spring = a('31','Magazine spring','magazine',[53,-14,1.4])
  const loop = count(306,i=>{
    const y = mix(-11.25,-58.66,i/305), t = i/305 * Math.PI * 18
    const round = n => Math.sign(n)*Math.abs(n)**.54
    return [cx(y)+round(Math.cos(t))*5.32,y,round(Math.sin(t))*3.36]
  })
  path(spring,m.steel,loop,.327)
  const insert = a('32a','Magazine insert','magazine',[30,-22,1.4])
  box(insert,m.polymer,[30.6,-59.64,0],[14.43,1.42,9.35],.44)
  box(insert,m.black,[31.67,-58.72,0],[9.18,1.32,6.31],.27)
  cyl(insert,m.dark,[30.35,-60.76,0],1.19,1.09,'y')
  const base = a('32','Magazine floor plate','magazine',[30,-30,1.4])
  shape(base,m.black,[[13.72,-60.69],[38.94,-60.69],[39.42,-61.94],
    [38.75,-62.93],[13.28,-63.49],[11.64,-62.93],[11.94,-61.83]],14.34,0,.38)
  box(base,m.polymer,[25.86,-63.39,0],[24.9,.72,13.54],.28,[0,0,.025])
  box(base,m.rubber,[26.18,-60.29,0],[24.68,.82,12.03],.15)
  cyl(base,m.black,[30.35,-63.81,0],1.29,.17,'y')
  tube(base,m.steel,[30.35,-63.88,0],1.44,1.21,.11,'y')
}

export function build(k,mark='17') {
  const add = (ref, name, category, offset) => k.part(name, category, offset, ref)
  k.compact=mark==='19'
  upper(k,add,mark)
  lower(k,add)
  action(k,add)
  controls(k,add)
  magazine(k,add)
  // Spread the tall magazine study to the right. The frame-first plate
  // places the slim controls to the left, clear of the textured grip.
  const delta={21:[-3,4],22:[-6,7],29:[-4,-38],30:[23,-5],32:[8,-22],34:[9,0],35:[10,0],36:[20,0],37:[20,0],38:[9,0]}
  for(const {userData:p} of k.parts)if(delta[p.id]){
    const [u,v]=delta[p.id]
    p.offset.x+=u;p.offset.y+=v
  }
  if(mark==='17')attachSheetNumbers(k.parts)
}

function attachSheetNumbers(parts){
  const frameFirst=[2,3,4,17,13,14,null,1,9,8,7,6,6,16,null,15,10,11,12,5,26,25,27,28,20,21,23,22,18,24,30,31,29,32,36,35,34,33]
  const slideFirst=[1,2,3,14,15,'15a',null,16,4,5,6,7,7,8,9,10,11,12,13,null,17,18,19,20,21,22,23,24,25,26,27,28,33,32,29,30,'31a',31]
  parts.forEach(({userData:p},i)=>{
    p.sheet=[frameFirst[i]&&'A'+frameFirst[i],slideFirst[i]&&'B'+slideFirst[i]].filter(Boolean).join(' / ')
  })
}
