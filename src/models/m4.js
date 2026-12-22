import * as T from 'three'

export const info = {
  variant: 'Flat-top · Carry handle',
  description: 'Flat-top M4 with a detachable carrying handle, two ribbed handguards and a sliding stock.',
  coverage: 'Visual study of the standard M4. Captive hardware, the buffer and several subassemblies are grouped. Interior shapes are simplified, and spacing is illustrative.',
}

export const sources = [
  { title: 'U.S. Army · M4 profile, figure 3', url: 'https://www.govinfo.gov/content/pkg/GOVPUB-D101-PURL-gpo8822/pdf/GOVPUB-D101-PURL-gpo8822.pdf#page=16' },
  { title: 'Colt · Illustrated Parts Manual, 2020', url: 'https://media.shootingsportsmedia.com/downloads/colt-2020-colt-m4m4-commandom16-spare-parts-rnd2-web.pdf' },
  { title: 'Smithsonian · M4 Flattop Carbine', url: 'https://americanhistory.si.edu/collections/object/nmah_1297430' },
  { title: 'U.S. Army · Carrying handle, figure C-1A', url: 'https://www.scribd.com/document/41472986/TM-9-1005-319-23-P' },
]

// Art-space coordinates for the projected illustration. The target points
// form rows of callouts, independent of the assembled object transforms.
// References use the page and item of the Colt parts tables, or Army C-1A.
export function build(k,mark='M4 CARBINE') {
  const {part, box, cyl, tube, shape, path, coil, m} = k
  const {dark, steel, edge, black, silver, polymer, rubber} = m
  const forged = new T.MeshStandardMaterial({color: 0x444950, metalness: .57, roughness: .46})
  const parker = new T.MeshStandardMaterial({color: 0x34393d, metalness: .66, roughness: .51})
  const alloy = new T.MeshStandardMaterial({color: 0x666a6a, metalness: .54, roughness: .47})
  const nylon = new T.MeshStandardMaterial({color: 0x2d3033, metalness: .05, roughness: .64})
  const muted = new T.MeshStandardMaterial({color: 0x898b8e, metalness: .32, roughness: .51})
  for(const [finish,name] of [[forged,'Anodized alloy'],[parker,'Phosphate finish'],[alloy,'Stamped alloy'],[nylon,'Molded nylon'],[muted,'Engraving']]) {
    finish.side=T.DoubleSide
    finish.map=m.steel.map
    finish.name=name
  }
  const pair = [-1,1]
  // A small single-line alphabet makes the roll marks readable in close-up
  // without textures, external fonts or generated serial numbers.
  const glyphs={
    A:'060220305256 0353', B:'06004051430344554606', C:'50000656', D:'06004051554606',
    E:'50000656 0333', F:'500006 0333', G:'500006565333', H:'0006 5056 0353', I:'2026',
    L:'000656', M:'0600235056', N:'06005650', O:'0006565000', P:'0600505303',
    R:'0600505303 2356', S:'500003535606', T:'0050 2026', U:'00065650',
    V:'002650', Y:'002350 2326', 1:'02202026 0454', 4:'4046 400454', 5:'500003535606', 6:'500006565303',
    '.':'2526', '-':'0353', ' ':'',
  }
  const imprint=(g,title,x,y,z,h,mat=muted)=>{
    const sx=h/6, sy=-h/6, step=sx*7.55
    const left=x-(title.length-1)*step/2-2.5*sx
    for(const [i,c] of [...title].entries())for(const stroke of glyphs[c].split(' ')){
      const pts=stroke.match(/../g)?.map(([u,v])=>[left+i*step+u*sx,y+h/2+v*sy])
      for(let j=1;j<pts?.length;j++){
        const [a,b]=pts[j-1], [c,d]=pts[j]
        box(g,mat,[(a+c)/2,(b+d)/2,z],[Math.hypot(c-a,d-b)+sx*.66,sx*.98,.025],0,[0,0,Math.atan2(d-b,c-a)])
      }
    }
  }
  const pi = Math.PI
  const sample = (n, fn) => Array.from({length:n+1},(_,i)=>fn(i/n))
  // Place small hardware on its own plate in the expanded illustration.
  const point = (name, kind, pt, target, ref) => part(name,kind,target.map((v,i)=>v-pt[i]),ref)
  const pin = (name,kind,p,t,r,l,axis='z',ref,mat=steel) => {
    const g=point(name,kind,p,t,ref)
    cyl(g,mat,p,r,l,axis,18)
    return g
  }
  const spring = (name,kind,p,t,r,w,l,n,axis,ref) => {
    const g=point(name,kind,p,t,ref)
    coil(g,edge,p,r,w,l,n,axis)
    return g
  }
  const ring = (name,kind,p,t,r,h,l,axis,ref,mat=steel) => {
    const g=point(name,kind,p,t,ref)
    tube(g,mat,p,r,h,l,axis)
    return g
  }
  const knurl = (g,mat,p,r,l,axis,n=24) => {
    for (let i=0;i<n;i++) {
      const a=2*pi*i/n, c=r*Math.cos(a), s=r*Math.sin(a)
      const [x,y,z]=p
      if (axis==='z') box(g,mat,[x+c,y+s,z],[.063,.07,l],0,[0,0,a])
      if (axis==='x') box(g,mat,[x,y+c,z+s],[l,.066,.066],0,[a,0,0])
      if (axis==='y') box(g,mat,[x+c,y,z+s],[.064,l,.065],0,[0,-a,0])
    }
  }
  // Separate ring sections allow hard shoulders and rolled edges without
  // drawing a stack of intersecting discs. Used for both polymer shells.
  function sweep(g, mat, rows, start=0, end=2*pi, count=36, ry=1) {
    const positions=[], faces=[]
    for(const [x,r] of rows) for(let i=0;i<=count;i++) {
      const a=start+(end-start)*i/count, j=positions.length/3
      positions.push(x,ry*r*Math.sin(a),r*Math.cos(a))
      if(i && j>count) faces.push(j-count-2,j-count-1,j,j-count-2,j,j-1)
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    geo.setIndex(faces)
    geo.computeVertexNormals()
    const mesh=new T.Mesh(geo,mat)
    g.add(mesh)
    return mesh
  }
  const muzzle = part('A2 compensator','barrel',[-19,0,0],'3.12')
  sweep(muzzle,parker,[[-49.97,.85],[-49.97,1.14],[-49.9,1.24],[-49.47,1.24],
    [-49.47,1.15],[-49.39,1.15],[-49.39,1.24],[-49.14,1.24],[-49.14,.88],[-49.97,.85]])
  for(let i=0;i<5;i++){
    const a=.07+i*.625
    sweep(muzzle,parker,[[-49.15,1.237],[-46.58,1.237],[-46.58,.88],[-49.15,.88],[-49.15,1.237]],a,a+.327,6)
  }
  sweep(muzzle,parker,[[-49.15,1.238],[-46.56,1.238],[-46.56,.88],[-49.15,.88]],3.14,2*pi+.07,20)
  sweep(muzzle,parker,[[-46.65,.88],[-46.65,1.24],[-46.37,1.24],[-46.37,1.1],[-46.26,1.1],
    [-46.26,1.24],[-45.94,1.24],[-45.94,.83],[-46.65,.88]])
  tube(muzzle,dark,[-45.48,0,0],1.16,.71,.97,'x',8)
  ring('Crush washer','barrel',[-44.89,0,0],[-63.1,0,0],1.12,.78,.25,'x','3.11',edge)
  const barrel=part('Stepped barrel','barrel',[-17,0,0],'10.1')
  sweep(barrel,steel,[[-45.15,.46],[-45.15,.78],[-44.79,.78],[-44.79,.99],[-42.42,.99],[-42.26,.82],
    [-38.35,.82],[-38.12,1.02],[-29.58,1.02],[-29.45,1.1],[-24.1,1.1],[-23.9,1.22],
    [-23.65,1.22],[-23.5,.91],[-9.1,.98],[-7.16,1.39],[-4.31,1.39],[-4.31,1.63],
    [-3.8,1.63],[-3.8,1.39],[-2.21,1.39],[-2.21,.46],[-45.15,.46]])
  const tower=part('Front sight base','sights',[-13,7,0],'10.1')
  shape(tower,parker,[[-29.49,-1.18],[-29.49,1.35],[-28.83,2.32],[-28.69,7.1],
    [-27.57,7.1],[-26.87,5.82],[-24.32,2.4],[-24.19,1.93],[-24.19,-1.28],
    [-25.38,-1.28],[-25.64,.97],[-28.13,.97],[-28.29,-1.18]],1.27,0,.055,[
    [[-28.08,2.19],[-28.08,5.68],[-25.74,2.61],[-25.67,2.19]]])
  for (const x of [-28.9,-24.91]) {
    tube(tower,parker,[x,0,0],1.39,1.05,1.28)
    const first=x<-26
    pin((first?'Front':'Rear')+' sight base taper pin','sights',[x,-.95,0],[x-13,3,5],.171,3,'z', '10.9')
  }
  cyl(tower,parker,[-26.77,1.68,0],.65,4.92)
  box(tower,parker,[-28.9,-1.66,0],[1.37,.67,1.65],.1)
  box(tower,parker,[-28.9,-1.98,0],[1.18,.32,2],.05)
  for(const s of pair){
    box(tower,parker,[-28.14,7.58,s*.88],[1.54,2.05,.39],.145,[s*.21,0,0])
    box(tower,parker,[-25.12,-1.37,s*.79],[1.14,1.01,.51],.21)
    for(let i=0;i<2;i++) path(tower,steel,[[-28.55+i*.21,2.23,s*.654],[-28.55+i*.21,5.9,s*.654]],.036)
  }
  box(tower,parker,[-28.13,6.68,0],[1.59,.62,1.81],.08)
  const post=pin('Front sight post','sights',[-28.16,7.46,0],[-41.1,19,0],.15,1.61,'y')
  cyl(post,steel,[-28.16,7.12,0],.49,.27,'y',10)
  pin('Sight post detent','sights',[-27.66,6.81,0],[-38.3,18.5,2],.13,.78,'y')
  spring('Sight detent spring','sights',[-27.66,6.13,0],[-38.3,16.4,2],.138,.05,1.12,6,'y')
  const swivel=point('Front sling swivel','furniture',[-25,-2.4,0],[-38,-6,0],'10.11')
  path(swivel,steel,[[-25,-1.54,-.42],[-25,-1.76,-1.91],[-25,-2.8,-2.13],[-25,-3.04,0],[-25,-2.8,2.13],[-25,-1.76,1.91],[-25,-1.54,.42]],.176,true,true)
  pin('Sling swivel rivet','furniture',[-25,-1.53,0],[-35,-5.6,3],.19,2.44,'z','10.10')
  const gas=part('Gas tube','barrel',[-9,2.6,0],'3.5')
  path(gas,edge,[[-25.68,1.67,0],[-21.45,1.67,0],[-19.63,2.06,0],[-1.17,2.06,0]],.205)
  pin('Gas tube roll pin','barrel',[-24.92,1.7,0],[-35.4,6.18,3.11],.11,1.74)
  ring('Handguard cap','barrel',[-24,0,0],[-41.03,-6.64,0],2.84,1.13,.49,'x','',parker)
  const nut=ring('Barrel nut','barrel',[-4.43,0,0],[-9,0,0],1.96,1.33,1.54,'x','',parker)
  knurl(nut,steel,[-4.99,0,0],2.05,.44,'x',19)
  ring('Retaining ring','barrel',[-4,0,0],[-12.34,0,0],2.19,1.93,.19,'x','3.13')
  const weld=part('Weld spring','barrel',[-10.61,0,0],'3.14')
  for(const x of [-4.73,-4.41,-4.09]) path(weld,edge,sample(36,f=>[x+.116*Math.sin(f*6*pi),2.15*Math.cos(f*2*pi),2.15*Math.sin(f*2*pi)]),.092)
  const slip=part('Handguard slip ring','barrel',[-12.55,0,0],'3.15')
  sweep(slip,parker,[[-5.6,2.21],[-5.56,2.98],[-5.42,3.03],[-3.76,2.64],[-3.61,2.49],[-3.61,2.19],[-5.6,2.21]])
  for(const s of pair) {
    const side=s>0?'Upper':'Lower'
    const hg=part(side+' handguard','furniture',[-10,s*12,0],'3.3')
    const a=s>0?.014:pi+.014,b=a+pi-.028
    const profile=[[-23.79,2.29],[-23.79,2.57],[-23.49,2.83],[-22.57,2.96]]
    for(let i=0;i<13;i++){
      const x=-22.21+i*1.31
      profile.push([x-.23,2.97],[x-.18,3.13],[x-.1,3.2],[x+.1,3.2],[x+.18,3.13],[x+.23,2.97])
    }
    profile.push([-5.94,2.94],[-5.53,2.78],[-5.51,2.29],[-23.79,2.29])
    sweep(hg,nylon,profile,a,b,32,1.07)
    for(const z of pair) box(hg,nylon,[-14.65,s*.16,z*2.95],[17.72,.27,.47],.085)
    for(let i=0;i<7;i++) {
      const x=-22.85+i*2.62
      tube(hg,parker,[x,3.202*s,0],.622,.489,.101,'y',24)
      cyl(hg,black,[x,3.205*s,0],.49,.06,'y',24)
      cyl(hg,rubber,[x,3.244*s,0],.391,.016,'y',24)
    }
    for(let layer=0;layer<2;layer++){
      const shield=part(side+(layer?' inner':' outer')+' heat shield','furniture',[-11, s*(layer?6.4:9.1),0])
      const r=2.22-layer*.29
      sweep(shield,layer?alloy:steel,[[-23.2,r],[-6.17,r],[-6.17,r-.074],[-23.2,r-.074],[-23.2,r]],a,b,20,1.05)
      for (let i=0;i<7;i++) cyl(shield,dark,[-22.63+i*2.54,(r*1.05-.012)*s,0],.342,.045,'y',14)
    }
  }


  // Forged upper and lower shells, carrying handle and rear sight.
  const upper=part('Flat-top upper receiver','receiver',[0,3.26,0],'8.7')
  cyl(upper,forged,[7.96,0,0],1.88,22.9)
  shape(upper,forged,[[-3.51,-1.74],[-3.51,1.41],[-3.19,1.82],[18.99,1.82],
    [19.41,1.58],[19.41,-1.33],[18.81,-1.74]],2.88,0,.125)
  box(upper,forged,[8.06,2.09,0],[22.52,.93,2.14],.1)
  for(let i=0;i<14;i++){
    const x=-2.58+1.614*i
    box(upper,forged,[x,2.61,0],[.97,.46,2.57],.08)
  }
  for(const x of [-2.67,17.98]) {
    box(upper,forged,[x,-2.05,0],[1.94,1.44,1.97],.35)
    cyl(upper,forged,[x,-2.6,0],.92,1.98,'z')
  }
  for(const s of pair) {
    box(upper,forged,[7.98,-1.51,s*1.51],[22.77,.73,.51],.134)
    box(upper,steel,[7.98,-1.884,s*1.55],[22.36,.045,.251])
    box(upper,forged,[-2.92,0,s*1.61],[1.03,2.93,.59],.13)
    box(upper,forged,[18.62,0,s*1.55],[1.01,2.96,.59],.09)
  }
  box(upper,parker,[4.73,-.13,-1.82],[9.94,2.33,.31],.118)
  box(upper,black,[4.73,-.14,-1.99],[9.47,2.01,.09],.035)
  const shield=part('Ejection port cover','receiver',[-6.3,8.2,-5.7],'8.10')
  box(shield,parker,[4.72,-.13,-2.075],[9.34,1.93,.127],.049)
  box(shield,steel,[4.72,-.13,-2.171],[8.95,1.53,.12],.05)
  box(shield,parker,[4.72,-.13,-2.25],[8.53,1.28,.06],.024)
  box(shield,forged,[5.78,.148,-2.41],[1.86,.778,.41],.12)
  for(const x of [1.52,7.88]) tube(shield,steel,[x,-1.19,-2.14],.169,.08,2.72)
  pin('Cover hinge pin','receiver',[4.7,-1.19,-2.14],[-1.8,10.82,-6.2],.085,10.11,'x','8.9')
  ring('Cover retaining clip','receiver',[-.23,-1.19,-2.14],[-8.8,10.82,-6.2],.26,.117,.1,'x','8.8')
  spring('Cover spring','receiver',[4.75,-1.19,-2.14],[.4,13.29,-5.2],.211,.065,1.12,6,'x','8.11')
  shape(upper,forged,[[9.76,.85],[10.89,1.34],[12.14,.63],[11.58,-.97],
    [10.1,-1.31]],1.44,-2.14,.125)
  const assist = new T.Group()
  upper.add(assist)
  assist.position.set(15.92,0,-2.02)
  assist.rotation.y=.51
  cyl(assist,forged,[0,0,0],.97,5.18)
  cyl(assist,parker,[2.54,0,0],.98,.26)
  const button=part('Forward assist','receiver',[6.69,20.06,-4.2],'8.17')
  const plunger=new T.Group()
  button.add(plunger)
  plunger.position.copy(assist.position)
  plunger.rotation.y=.51
  cyl(plunger,steel,[2.2,0,0],.51,2.92)
  cyl(plunger,parker,[3.59,0,0],.98,.48)
  for(let j=-3;j<=3;j++) box(plunger,edge,[3.86,j*.217,0],[.066,.073,1.73-.056*j*j])
  spring('Assist plunger spring','receiver',[16.8,0,-2.01],[18.73,12.63,-6],.405,.072,2.67,8,'x','8.14')
  pin('Assist spring pin','receiver',[16.78,0,-2.29],[21.8,12.63,-7.4],.121,1.91,'y','8.13')
  const handle=part('Detachable carry handle','sights',[-2.6,17,0],'30.16')
  shape(handle,parker,[[-3.18,2.77],[-3.18,3.36],[-2.55,3.76],[-.16,6.89],
    [.36,7.16],[14.02,7.16],[14.26,6.98],[14.01,3.81],[17.65,3.7],[17.65,2.77]],2.54,0,.088,[
    [[-.99,3.72],[.45,5.85],[.86,6.02],[11.7,6.02],[12.31,5.47],[12.23,3.7]]])
  for(const s of pair){
    shape(handle,steel,[[-.37,6.82],[.08,7.42],[14.04,7.42],[14.1,6.82]],.44,s*1.041,.063)
    box(handle,forged,[7.16,3.21,s*1.19],[20.51,.776,.443],.092)
  }
  box(handle,black,[6.81,7.235,0],[13.57,.064,1.63])
  const clamp=part('Handle clamping bar','sights',[-13.94,30.51,5.2],'C-1A.10')
  box(clamp,parker,[7.24,2.81,1.54],[20.6,1.18,.554],.1)
  for(const s of pair) {
    for(let j=0;j<12;j++)box(handle,steel,[.67+j*1.14,6.85,s*1.28],[.341,.041,.056])
    box(handle,parker,[6.56,6.42,s*1.261],[12.91,.13,.066],.022)
  }
  for(const x of [1.12,13.91]) {
    const label=x<6?'Front':'Rear'
    const bolt=pin(label+' handle crossbolt','sights',[x,2.87,.21],[x-13.94,29.47,5.2],.24,4.96,'z')
    cyl(bolt,dark,[x,2.87,-1.43],.392,.18,'z',6)
    const p=[x,2.87,2.16]
    const knob=point(label+' handle thumb nut','sights',p,[x-13.94,27.29,8.7],'C-1A.9')
    cyl(knob,parker,p,.939,.822,'z')
    cyl(knob,dark,[x,2.87,2.594],.66,.086,'z')
    tube(knob,steel,[x,2.87,2.646],.479,.294,.04,'z')
    box(knob,parker,[x,2.87,2.663],[.64,.127,.086],.035,[0,0,.437])
    knurl(knob,edge,p,.938,.73,'z',32)
  }
  const sight=part('Rear sight housing','sights',[2.25,20,0],'C-1A.1')
  for(const s of pair) shape(sight,parker,[[13.99,5.47],[14.03,7.31],[15.11,8.16],
    [16.61,8.16],[17.31,7.49],[17.46,5.47]],.46,s*1.031,.119)
  box(sight,parker,[15.68,5.46,0],[3.47,.65,2.57],.11)
  const aperture=ring('Aperture leaf','sights',[15.97,7.71,0],[18,32,0],.714,.318,.33,'x')
  box(aperture,steel,[15.97,6.48,0],[.38,1.52,1],.085)
  tube(aperture,steel,[15.11,6.07,0],.679,.225,.32,'y')
  const wind=pin('Windage knob','sights',[15.94,6.71,-1.68],[22.62,28,-3.2],1.11,.89,'z')
  knurl(wind,dark,[15.94,6.71,-1.68],1.104,.765,'z',24)
  cyl(wind,dark,[15.94,6.71,-2.126],.693,.121,'z')
  pin('Windage screw','sights',[15.94,6.68,0],[22.62,31.2,-3.2],.229,4.26,'z')
  const wheel=pin('Elevation drum','sights',[15.69,4.52,0],[17.95,22.63,0],1.61,1.48,'y','C-1A.4')
  knurl(wheel,parker,[15.69,4.52,0],1.621,.963,'y',36)
  ring('Elevation index','sights',[15.69,5.21,0],[23,23.4,0],1.41,.49,.27,'y','C-1A.3')
  pin('Index screw','sights',[15.69,4.5,0],[26,23,0],.174,1,'y','C-1A.2')
  spring('Elevation spring','sights',[15.69,3.89,0],[26,26,0],.394,.075,1.47,6,'y','C-1A.7')
  pin('Sight roll pin','sights',[15.69,3.22,0],[29,23,0],.128,2.75,'z','C-1A.8')
  spring('Drum detent spring','sights',[15.07,4.01,0],[29,25.8,0],.182,.047,1.2,7,'y','C-1A.5')
  const ball=point('Drum detent ball','sights',[15.07,4.64,0],[29,27.7,0],'C-1A.6')
  const sphere=new T.Mesh(new T.SphereGeometry(.2,14,10),silver)
  sphere.position.set(15.07,4.64,0)
  ball.add(sphere)
  const charging=part('Charging handle','action',[9.3,14.22,0],'30.18')
  box(charging,parker,[9.51,1.6,0],[21.56,.58,1.36],.09)
  box(charging,parker,[20.17,1.69,0],[1.12,1.15,5.95],.31)
  for(const s of pair) box(charging,steel,[19.43,1.58,2.61*s],[1.49,.87,.79],.18)
  const latch=part('Charging handle latch','action',[14.55,14.82,4.6])
  shape(latch,steel,[[17.6,1.52],[18.71,2.04],[19.71,2.01],[19.71,1.31],[17.84,1.21]],.31,2.5,.084)
  pin('Latch pin','action',[19.55,1.7,2.3],[34.1,17.8,5.2],.101,1,'y')
  spring('Latch spring','action',[19.94,1.69,2.55],[36.57,17.8,5.2],.192,.04,.99,6,'x')


  // The internal silhouettes are visual stand-ins for catalogue identification.
  const carrier=part('Bolt carrier','action',[24.83,7.18,0],'15.6')
  sweep(carrier,steel,[[1.51,.76],[1.51,1.29],[1.64,1.39],[8.78,1.39],[9.14,1.16],[15.8,1.16],[16.21,1.39],
    [18.74,1.39],[18.82,1.26],[18.82,.9],[1.51,.76]])
  for (let i=0;i<10;i++) box(carrier,parker,[4.57+.41*i,.066,-1.38],[.189,.77,.057],.022,[0,0,.36])
  for(const s of pair) box(carrier,edge,[6.89,.68,s*1.16],[10.14,.219,.175],.06)
  const key=part('Carrier key','action',[24.8,9.19,0],'15.6')
  box(key,parker,[5.23,1.53,0],[4.82,.71,1.25],.097)
  tube(key,steel,[2.49,1.75,0],.49,.288,4.31)
  for(const x of [4.81,6.52]) pin((x<5?'Front':'Rear')+' key screw','action',[x,1.81,0],[x+24.8,12.15,0],.213,.886,'y')
  const bolt=part('Bolt','action',[17.06,8.49,0],'17.3')
  cyl(bolt,steel,[.81,0,0],.67,6.5)
  cyl(bolt,parker,[-1.04,0,0],.862,2.65)
  for(let i=0;i<7;i++) {
    const a=i*2*pi/8
    box(bolt,edge,[-2.09, .879*Math.cos(a), .879*Math.sin(a)],[.86,.496,.529],.081,[a,0,0])
  }
  for(let i=0;i<3;i++)ring('Bolt gas ring '+(i+1),'action',[2.75+i*.18,0,0],[22.49+i*1.14,8.49,0],.939,.687,.153,'x','17.2',edge)
  const firing=part('Firing pin','action',[26.3,3.34,0],'15.2')
  cyl(firing,edge,[4.21,0,0],.211,10.27)
  for (const x of [7.56,9.19]) cyl(firing,alloy,[x,0,0],.497,.33)
  pin('Firing pin retaining pin','action',[8.41,0,0],[38.89,3.34,2.75],.136,2.68,'z','15.3')
  const cam=pin('Cam pin','action',[.58,.6,0],[14.78,11.45,0],.34,1.73,'y','15.4')
  box(cam,edge,[.58,1.37,0],[.868,.31,.83],.021)
  shape(part('Extractor','action',[10.89,12.11,4.28],'17.8'),steel,[[-2.27,.08],[-2.11,.5],[.97,.13],[1.12,-.27],[-1.96,-.26]],.4,.79,.081)
  pin('Extractor pin','action',[.25,0,0],[7.11,12.13,4.1],.16,1.71,'z','17.4')
  spring('Extractor spring','action',[.72,0,.19],[5.31,12.14,4.84],.217,.072,1.02,4,'z','17.9')
  pin('Ejector','action',[-2.25,0,0],[7.05,9.27,2.57],.166,1.75,'x','17.7',edge)
  spring('Ejector spring','action',[-1.37,0,0],[9.33,9.27,2.61],.186,.054,1.78,7,'x','17.6')
  pin('Ejector spring pin','action',[-1.54,0,0],[11.09,9.27,2.93],.126,1.71,'z','17.5')

  const lower=part('Lower receiver','receiver',[0,-3.09,0],'23')
  shape(lower,forged,[[-3.4,-2.17],[18.81,-2.17],[19.47,-1.61],[19.7,1.27],[20.53,1.27],
    [20.53,-2.96],[18.88,-4.36],[17.63,-4.84],[16.58,-4.7],[15.05,-5.64],
    [15.11,-6.54],[13.21,-7.39],[12.84,-6.3],[12.65,-5.44],[6.59,-5.44],
    [5.93,-6.17],[-3.31,-6.18]],3.38,0,.18)
  // Flared magwell, reinforcing bead and pivot bosses.
  shape(lower,forged,[[-3.18,-2.19],[5.81,-2.19],[5.93,-6.51],[5.51,-8.29],
    [-2.91,-9.66],[-3.32,-9.57]],3.97,0,.143)
  shape(lower,forged,[[-3.26,-8.95],[5.72,-7.64],[5.52,-8.59],[-3.33,-10.02]],4.3,0,.076)
  cyl(lower,forged,[19.95,0,0],2.15,1.1)
  for(const s of pair) {
    box(lower,forged,[1.29,-4.27,s*1.98],[8.98,.397,.33],.129,[0,0,-.016])
    box(lower,forged,[5.98,-4.21,s*1.78],[.72,3.91,.54],.157)
    box(lower,forged,[18.97,-2.68,s*1.33],[2.58,1.66,.72],.267)
    box(lower,forged,[12.13,-6.86,s*.801],[1.14,2.78,.88],.163)
    cyl(lower,forged,[-2.66,-2.72,s*1.86],.871,.671,'z')
    cyl(lower,forged,[12.15,-8.27,s*.797],.618,.865,'z')
    cyl(lower,forged,[5.84,-8.26,s*.811],.594,.88,'z')
    for(const x of [8.23,10.56]) cyl(lower,steel,[x,-2.54,s*1.721],.172,.079,'z')
  }
  imprint(lower,mark,1.06,-6.37,2,.512)
  imprint(lower,'CAL 5.56',1.06,-7.29,2,.33)
  imprint(lower,'SAFE',12.24,-3.17,1.712,.327)
  imprint(lower,'SEMI',14.34,-2.55,1.711,.327)
  if(mark==='M4 CARBINE')imprint(lower,'BURST',16.39,-3.21,1.712,.327)
  // A stamped rosette above the model inscription.
  tube(lower,muted,[1.09,-5.32,2],.401,.336,.046,'z',22)
  box(lower,muted,[1.09,-5.32,2],[.401,.239,.035])
  const rearPin=pin('Takedown pin','receiver',[17.97,-2.73,0],[21.66,-4.23,6.51],.46,3.92,'z','23.15')
  const frontPin=pin('Receiver pivot pin','receiver',[-2.66,-2.73,0],[-6.86,-4.2,6.55],.464,4.32,'z','23.11')
  for(const [g,x,z] of [[rearPin,17.97,1.94],[frontPin,-2.66,2.17]]) for (const s of pair){
    cyl(g,parker,[x,-2.73,s*z],.512,.23,'z')
    cyl(g,dark,[x,-2.73,s*(z+.106)],.32,.153,'z')
  }
  for(const [title,x,dx] of [['Pivot',-2.31,-6.91],['Takedown',18.49,21.53]]) {
    pin(title+' detent','receiver',[x,-2.59,-1.34],[dx,-6.9,6.6],.14,.87,'x','23.10')
    spring(title+' detent spring','receiver',[x+1.29,-2.59,-1.34],[dx,-8.8,6.61],.141,.055,1.54,9,'x','23.9')
  }
  const stop=part('Bolt catch','controls',[-12.6,6.39,4.4],'23.1')
  shape(stop,parker,[[5.43,-1.07],[5.48,-2.08],[6.01,-2.32],[5.77,-3.93],[6.43,-3.91],
    [6.51,-2.43],[6.97,-2.06],[7.02,-1.04],[6.62,-.74],[5.79,-.74]],.34,2.36,.138)
  for(let i=0;i<6;i++) box(stop,steel,[6.2,-1.956+i*.187,2.56],[1.41-.027*i,.073,.17],.02)
  pin('Bolt catch roll pin','controls',[6.19,-2.89,1.99],[-6.7,1.01,6],.116,1.77,'x','23.2')
  pin('Bolt catch plunger','controls',[6.19,-3.27,1.75],[-9.11,1.01,6],.185,.92,'z','23.3')
  spring('Bolt catch spring','controls',[6.19,-3.27,.86],[-11.35,1.01,6],.176,.067,1.24,6,'z','23.4')
  const magCatch=part('Magazine catch','controls',[-4.31,-9.37,5.74],'23.7')
  box(magCatch,dark,[5.155,-4.92,2.19],[4.014,.89,.351],.155)
  cyl(magCatch,parker,[7.17,-4.92,.19],.276,3.85,'z')
  cyl(magCatch,steel,[3.97,-4.91,2.38],.247,.12,'z')
  const release=part('Magazine release button','controls',[-6.01,-13.01,-3.25],'23.12')
  box(release,dark,[7.17,-4.729,-1.892],[1.27,1.61,.782],.306)
  for(let i=0;i<6;i++)box(release,steel,[7.17,-5.31+.225*i,-2.27],[1.069,.08,.115],.025)
  spring('Magazine catch spring','controls',[7.17,-4.94,-.78],[1.18,-15.17,-2.39],.366,.082,1.59,6,'z','23.13')
  const selector=part('Selector lever','controls',[11.42,-9.69,3.12],'23.8')
  cyl(selector,parker,[14.37,-3.78,0],.512,3.95,'z')
  cyl(selector,dark,[14.37,-3.78,1.96],.681,.55,'z')
  box(selector,dark,[13.34,-3.78,2.33],[2.68,.774,.343],.16)
  for(let i=0;i<3;i++) box(selector,parker,[13.15,-3.99+i*.214,2.52],[2.03,.077,.09],.02)
  for(let i=0;i<3;i++) cyl(lower,dark,[14.37+1.51*Math.cos(i*pi/2),-3.78+1.31*Math.sin(i*pi/2),1.74],.119,.13,'z')
  pin('Selector detent','controls',[14.32,-4.32,.85],[25.66,-16.64,5.01],.157,1.08,'y','23.21')
  spring('Selector detent spring','controls',[14.32,-5.74,.85],[25.66,-19,5.01],.147,.05,1.62,10,'y','23.22')
  pin('Buffer retainer','action',[19.4,-1.47,0],[25.38,-4.5,1],.284,1.39,'y','23.5')
  spring('Retainer spring','action',[19.4,-2.68,0],[25.38,-7.2,1],.268,.077,1.79,6,'y','23.6')

  const guard=part('Trigger guard','controls',[0,-13.3,0],'23.17')
  box(guard,forged,[9.03,-8.33,0],[6.57,.586,1.545],.16)
  pin('Trigger guard roll pin','controls',[12.16,-8.26,0],[13.94,-21.6,3.7],.19,2.66,'z','23.14')
  pin('Guard spring pin','controls',[6.55,-8.27,0],[3.9,-21.61,2.4],.14,1.32,'x','23.18')
  spring('Guard plunger spring','controls',[5.97,-8.27,0],[2.7,-19.43,2.1],.142,.058,1.49,7,'z','23.19')
  pin('Guard plunger','controls',[5.89,-8.29,1.07],[2.79,-17,2.1],.174,.75,'z','23.20')
  const trig=part('Trigger','controls',[-.03,-12.31,0],'25.20')
  shape(trig,steel,[[8.31,-4.12],[12.08,-4.12],[12.47,-4.71],[10.56,-5.44],[10.13,-6.39],
    [10.19,-7.11],[10.69,-7.82],[9.88,-7.54],[9.46,-6.84],[9.37,-5.44],[8.32,-5.21]],.906,0,.087)
  for (const [i,x] of [8.48,10.26].entries()){
    const g=pin((i?'Trigger':'Hammer')+' pin','controls',[x,i?-4.84:-3.19,0],[x-17.7,-10.91,4.62],.243,3.74,'z','25.21')
    for(const s of pair)cyl(g,parker,[x,i?-4.84:-3.19,s*1.886],.19,.03,'z')
  }
  const hammer=part('Hammer','controls',[-1.68,-10.51,3.75],'25.18')
  shape(hammer,parker,[[7.51,-3.77],[7.84,-1.75],[7.59,-.79],[8.59,-.8],[9.34,-2.82],[8.86,-3.87]],.69,0,.097)
  ring('Hammer retaining spring','controls',[8.43,-3.27,.32],[10.13,-12.28,2.42],.426,.28,.146,'z','25.1',edge)
  ring('Burst cam','controls',[8.45,-3.24,-.54],[10.15,-14.26,1.53],.791,.38,.47,'z','25.2')
  spring('Clutch spring','controls',[8.46,-3.22,.54],[7.82,-15.77,3],.418,.079,.649,3,'z','25.4')
  for (const [label,x,y,reference] of [['Hammer',8.46,-3.22,'25.5'],['Trigger',10.21,-4.91,'25.12']]){
    const g=spring(label+' spring','controls',[x,y,.62],[x+5.71,y-9.27,4.15],.45,.109,.859,3,'z',reference)
    path(g,edge,[[x-.45,y,.19],[x-.45,y-.39,.19],[x-1.51,y-.66,.19]],.108)
    path(g,edge,[[x-.45,y,1.05],[x-.45,y-.39,1.05],[x-1.51,y-.66,1.05]],.108)
  }
  for(const [s,label] of [[1,'Semi'],[-1,'Burst']]) {
    const g=part(label+' disconnector','controls',[4.84,-13.99+s*1.44,s*2.46],s>0?'25.6':'25.7')
    shape(g,steel,[[9.54,-3.54],[10.01,-3.11],[10.75,-3.93],[12.12,-3.91],[12.67,-4.55],[9.74,-4.64]],.266,s*.249,.063)
    spring(label+' disconnector spring','controls',[11.4,-4.69,s*.253],[19.34,-17.54+s*1.76,s*2.68],.192,.062,1.02,6,'y',s>0?'25.10':'25.11')
  }
  const sear=part('Automatic sear','controls',[18,-8.75,-.26],'25.17')
  shape(sear,parker,[[13.61,-2.84],[13.52,-1.75],[14.44,-1.62],[14.62,-2.95]],1.56,0,.079)
  ring('Sear bushing','controls',[14.3,-2.63,0],[32.05,-13.41,1.22],.354,.196,1.57,'z','25.14')
  spring('Sear spring','controls',[14.3,-2.61,.41],[32.05,-15.72,1.62],.411,.074,.953,3,'z','25.15')
  pin('Sear pin','controls',[14.3,-2.42,0],[32.05,-9.09,1.17],.159,3.53,'z','25.16')


  const grip=part('A2 pistol grip','furniture',[2.1,-18.2,0],'23.23')
  shape(grip,nylon,[[12.45,-5.59],[16.75,-4.76],[16.98,-6.11],[17.71,-7.3],[19.89,-8.57],
    [20.9,-10.18],[23.87,-17.97],[24.36,-18.59],[24.45,-19.02],[18.83,-19.52],
    [18.42,-19.23],[15.74,-12.93],[14.67,-12.07],[14.58,-11.62],[15.19,-11.19],
    [14.09,-9.01],[12.93,-8.14]],3.24,0,.354)
  for(const s of pair) {
    shape(grip,polymer,[[15.04,-8.33],[16.28,-7.58],[19.43,-9.68],[23.06,-18.05],
      [19.34,-18.74],[16.34,-11.82]],.095,1.626*s,.037)
    // Moulded diamond checkering and serrated backstrap.
    for(let i=0;i<30;i++){
      const y=-10.38-i*.247
      const x=17.99+i*.105
      box(grip,polymer,[x,y,s*1.695],[3.17,.058,.052],0,[0,0,.358])
      box(grip,polymer,[x,y,s*1.694],[3.05,.059,.053],0,[0,0,-.49])
    }
  }
  for(let i=0;i<18;i++) box(grip,nylon,[21.14+i*.152,-10.54-i*.4,0],[.21,.144,2.69],.041,[0,0,.35])
  box(grip,black,[21.63,-19.41,0],[4.97,.074,2.53],.033,[0,0,.092])
  const gripBolt=pin('Grip screw','furniture',[16.61,-8.57,0],[27.69,-28.5,0],.269,2.75,'y','23.25')
  cyl(gripBolt,steel,[16.61,-9.89,0],.55,.44,'y',8)
  ring('Grip lock washer','furniture',[16.61,-9.58,0],[27.69,-25.74,0],.595,.297,.189,'y','23.24')

  const endplate=ring('Receiver end plate','receiver',[20.71,0,0],[24.18,-.34,0],2.08,1.74,.345,'x','19.2',parker)
  cyl(endplate,parker,[20.71,-2.466,0],.993,.34)
  box(endplate,parker,[20.71,-1.79,0],[.34,1.544,2.013],.143)
  const castle=ring('Receiver extension nut','receiver',[21.61,0,0],[27.64,-.34,0],2.006,1.586,1.41,'x','19.3',parker)
  for(let i=0;i<8;i++) {
    const a=i*pi/4
    box(castle,black,[22.08,1.973*Math.cos(a),1.973*Math.sin(a)],[.622,.082,.589],.031,[a,0,0])
  }
  const extension=ring('Receiver extension','receiver',[31.39,0,0],[41.09,-.34,0],1.719,1.495,21.96,'x','19.5',forged)
  cyl(extension,parker,[42.29,0,0],1.663,.18)
  box(extension,forged,[32.31,-1.77,0],[18.96,1.06,1.37],.108)
  for(let i=0;i<6;i++) cyl(extension,dark,[24.36+i*2.51,-2.29,0],.34,.034,'y',18)
  const buffer=part('Carbine buffer','action',[26.49,7.18,0],'19.1')
  sweep(buffer,alloy,[[19.48,0],[19.48,1.42],[20.49,1.42],[20.49,1.03],[21.31,1.03],[21.52,1.18],
    [27.52,1.18],[27.71,1.1],[27.71,0]])
  cyl(buffer,rubber,[28.44,0,0],1.064,1.5,'x',28,.93)
  cyl(buffer,parker,[27.12,0,0],.2,2.34,'z')
  spring('Action spring','action',[31.26,0,0],[62.1,12.47,0],1.334,.122,20.45,28,'x','19.4')
  const stock=part('Sliding buttstock','furniture',[24.22,-1.06,0],'19.6')
  sweep(stock,nylon,[[29.55,1.82],[29.55,2.11],[29.68,2.274],[30.39,2.34],
    [45.83,2.36],[47.98,2.54],[48.91,2.31],[48.94,0],[48.11,0],[48.11,1.82],[29.55,1.82]])
  shape(stock,nylon,[[29.55,-.52],[48.83,.53],[48.93,-12.38],[47.86,-12.4],
    [38.06,-6.58],[38.01,-4.27],[29.55,-3.29]],2.74,0,.14,[
    [[45.61,-3.91],[46.38,-3.91],[46.38,-8.68],[45.61,-8.37]]])
  for(const s of pair){
    for(let j=0;j<5;j++){
        box(stock,black,[31.4+2.59*j,.09,s*2.334],[2.24,.43,.126],.058)
        box(stock,steel,[31.4+2.59*j,.306,s*2.356],[2.21,.065,.08],.028)
      }
      shape(stock,polymer,[[29.55,-.78],[48.73,-.81],[48.73,-2.44],[29.55,-2.36]],.31,s*1.657,.052)
    shape(stock,nylon,[[39.93,-3.51],[44.59,-3.51],[44.58,-8.84],[39.93,-6.27]],.195,s*1.443,.079)
    for(const x of [38.65,44.88,47.01])box(stock,polymer,[x,-3.67-(x-38.65)*.304,s*1.48],[.367,3.9+(x-38.65)*.605,.608],.104)
    box(stock,polymer,[42.96,-9.28,s*1.429],[11.32,.536,.659],.127,[0,0,-.533])
    box(stock,polymer,[46.73,2.28,s*1.84],[3.11,.327,.43],.16,[0,0,.155])
    box(stock,polymer,[48.35,.63,s*1.84],[.531,3.94,.43],.16)
    box(stock,polymer,[45.34,.39,s*1.84],[.47,3.95,.43],.16)
    box(stock,nylon,[36.56,-2.09,s*1.706],[13.88,.419,.273],.112)
    box(stock,polymer,[34.55,-3.07,s*1.454],[9.95,.518,.393],.135,[0,0,-.094])
  }
  box(stock,nylon,[49.14,-4.89,0],[1.261,15.12,4.12],.489)
  box(stock,polymer,[49.76,-4.98,0],[.379,14.647,3.79],.175)
  for(let j=0;j<36;j++) box(stock,nylon,[49.949,1.77-j*.384,0],[.098,.091,3.69],0,[j%2?.06:-.06,0,0])
  const lever=part('Stock adjustment lever','furniture',[14.29,-5.41,3.27])
  shape(lever,nylon,[[29.74,-3.41],[37.15,-4.12],[38.84,-4.47],[38.45,-6.48],
    [36.56,-6.18],[30.11,-4.39]],3.038,0,.116)
  for(let i=0;i<9;i++) box(lever,polymer,[30.68+i*.65,-4.68-i*.174,0],[.138,.164,2.99],.044,[0,0,-.27])
  pin('Stock latch pin','furniture',[37.06,-4.146,0],[54.72,-14.37,3.73],.391,3.93,'y')
  spring('Stock latch spring','furniture',[37.06,-4.56,0],[54.72,-18.82,3.73],.396,.076,2.08,8,'y')
  pin('Stock latch nut','furniture',[37.06,-6.076,0],[54.72,-21.85,3.73],.681,.59,'y')
  const loop=part('Rear sling swivel','furniture',[23.25,-6.77,0])
  path(loop,parker,[[45.56,-11.18,-.648],[45.24,-11.46,-1.88],[45.68,-12.66,-2.01],[46.49,-13.4,-1.84],
    [46.49,-13.4,1.84],[45.68,-12.66,2.01],[45.24,-11.46,1.88],[45.56,-11.18,.648]],.169,true,true)
  pin('Rear swivel screw','furniture',[45.76,-11.14,0],[68.76,-16.66,1.63],.233,2.84,'z')

  // The stamped magazine has a straight upper portion and bent ribs.
  const mag=part('Aluminum magazine body','magazine',[-11.76,-12.83,0],'30.8')
  const curve=t=>-1.78*Math.max(0,(t-.34)/.66)**2
  const front=(u,t)=>[-2.679+7.65*u+curve(t),-3.16-19.02*t+u*t*2.25]
  const wall=sample(16,t=>front(.01,t)).concat(sample(16,t=>front(.99,1-t)))
  shape(mag,alloy,wall,2.854,0,.118)
  for(const side of pair){
    for (const u of [.095,.267,.447,.718,.896]){
      const groove=(t,du,z)=>[...front(u+du,t),side*z]
      const coords=[],faces=[]
      for(let i=0;i<=24;i++) {
        const t=.051+.895*i/24
        const taper=.3+.7*Math.min(1,i,24-i)
        for(const [j,[du,z]] of [[-.046,1.424],[-.032,1.536],[.029,1.536],[.048,1.424]].entries()) {
          coords.push(...groove(t,du*taper,z))
          const q=4*i+j
          if(i&&j)faces.push(q-5,q-4,q,q-5,q,q-1)
        }
      }
      const geom=new T.BufferGeometry()
      geom.setAttribute('position',new T.Float32BufferAttribute(coords,3))
      geom.setIndex(faces)
      geom.computeVertexNormals()
      mag.add(new T.Mesh(geom,alloy))
    }
    for (let i=0;i<3;i++)box(mag,parker,[1.74,-6.01-1.04*i,1.441*side],[1.16,.243,.057],.021)
    box(mag,parker,[1.09,-3.14,1.328*side],[6.37,.47,.454],.149)
  }
  const floor=part('Magazine floorplate','magazine',[-11.76,-15.6,0])
  box(floor,parker,[-1.17,-21.21,0],[8.26,.48,3.13],.119,[0,0,.278])
  const follower=part('Magazine follower','magazine',[-23.64,-12.97,0])
  box(follower,polymer,[1.12,-4.37,0],[6.81,1.51,2.306],.243)
  box(follower,nylon,[.86,-3.63,.559],[6.35,.902,1.021],.411)
  const magSpring=part('Magazine spring','magazine',[-23.64,-14.42,0])
  const loops=[]
  for(let i=0;i<=9;i++){
    for(const [u,z] of [[.21,.346],[.73,.346],[.73,-.346],[.21,-.346]]){
      const t=.151+.776*loops.length/40
      loops.push([...front(u,t),z])
    }
  }
  path(magSpring,edge,loops,.108,false,true)
}
