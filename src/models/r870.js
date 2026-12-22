import * as T from 'three'

export const sources = [
  {title:'Remington Model 870, illustration and key, pp. 16-17',url:'https://www.remarms.com/sites/default/files/documents/om_870.pdf#page=16'},
  {title:'Gun Tests, Wingmaster woodwork and finish study',url:'https://www.gun-tests.com/wp-content/uploads/2020/01/1108-Remington-870-Wingmaster.pdf#page=1'},
  {title:'Remington Society of America, 870 history',url:'https://remingtonsociety.org/a-guide-to-collecting-remington-model-870-shotguns/'},
]
export const info = {
  variant:'Model 870 · Wingmaster',
  description:'A glossy walnut sporting stock and a matching checkered fore-end frame the blued steel receiver. A ventilated rib runs along the barrel.',
  coverage:'The 870 family diagram uses Express part numbers. The finish and furniture draw on Wingmaster photography across gauges. Checkering is stylized, small hardware is grouped and internal shapes are symbolic.',
}
export const landmarks = [[2,1,'Barrel',-37,0],[1,1,'Receiver'],[3,1,'Walnut stock',40,-6],
  [7,-1,'Magazine cap'],[4,-1,'Fore-end'],[8,-1,'Trigger guard',13,-6],[5,-1,'Recoil pad']]

const sides=[-1,1]
// Rounded contours in illustration space. The extra section at the wrist
// gives the comb a distinct rise when viewed against the light.
function timber(g,m,rings) {
  const n=32, pts=[], index=[]
  const p=(t,k)=>Math.sign(t)*Math.pow(Math.abs(t),k)
  for(const [i,[x,lo,hi,width,power=.7,skew=0]] of rings.entries()) {
    for(let j=0;j<n;j++){
      const a=Math.PI*2*j/n, s=p(Math.cos(a),power)
      pts.push(x+s*skew,(hi+lo+s*(hi-lo))*.5,width*p(Math.sin(a),power))
      const v=i*n+j, w=i*n+(j+1)%n
      if(i)index.push(v-n,w-n,v,w-n,w,v)
    }
  }
  const f=n*(rings.length-1)
  for(let j=1;j<n-1;j++)index.push(0,j+1,j,f,f+j,f+j+1)
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
  geo.setIndex(index)
  geo.computeVertexNormals()
  g.add(new T.Mesh(geo,m))
}

export function build(k) {
  const {box,cyl,tube,path,shape,coil,m}=k
  const {dark,black,steel,edge,brass,silver,walnut,rubber}=m
  const targets=[]
  const piece=(name,cat,ref,x,y,z=0)=>{
    const group=k.part(name,cat,[0,0,0],ref?'870 · '+ref:'')
    targets.push([group,x,y,z])
    return group
  }
  const wire=(g,mat,xy,z,r=.05)=>path(g,mat,xy.map(([x,y])=>[x,y,z]),r,false,true)
  const bead=(g,mat,x,y,r)=>{const mesh=new T.Mesh(new T.SphereGeometry(r,16,12),mat);mesh.position.set(x,y,0);g.add(mesh)}
  const pin=(g,x,y,z,r,depth)=>{
    cyl(g,black,[x,y,z],r,depth,'z')
    for(const s of sides){
      cyl(g,edge,[x,y,z+s*depth/2],r*.81,.06,'z')
      cyl(g,dark,[x,y,z+s*(depth/2+.035)],r*.58,.025,'z')
    }
  }
  let g=piece('Blued receiver','receiver','46',8,-1.6)
  const silhouette=[[0,1.18],[11.7,1.18],[13.2,1],[14.3,.62],[15.5,-.1],[17.55,-1.45],[17.55,-3.95],[16.75,-4.48],[2,-4.48],[0,-4.24]]
  const port=[[.65,.56],[7.66,.56],[8.12,.27],[8.12,-1.25],[7.68,-1.59],[.94,-1.59],[.65,-1.36]]
  shape(g,dark,silhouette,.46,1.25,.14)
  shape(g,dark,silhouette,.46,-1.25,.14,[port])
  shape(g,black,silhouette,2.16,0,.08)
  cyl(g,steel,[5.99,.58,0],.75,12.2).scale.set(1,1,1.7)
  for(const s of sides){
    wire(g,steel,[[.4,-3.96],[4,-4.12],[16.65,-4.12]],1.485*s,.035)
    wire(g,steel,[[.4,.92],[11.2,.92],[13.1,.79],[14.9,-.02],[17.28,-1.53]],1.435*s,.05)
  }
  // A stippled ornament and double hairline echo a roll-stamped receiver.
  for(const x of [3.3,10.1])shape(g,edge,[[x-.36,-1.4],[x,-1.27],[x+.36,-1.4],[x,-1.53]],.035,1.49)
  for(const y of [-1.5,-1.3])box(g,steel,[6.7,y,1.49],[5,.045,.035])
  for(let j=0;j<10;j++)box(g,steel,[3.25+.23*j,-2.42,1.48],[.12,.27,.028])

  g=piece('Barrel and ventilated rib','barrel',3,-32,9)
  tube(g,dark,[-28,0,0],.93,.7,44,'x',40)
  cyl(g,black,[-48.9,0,0],.725,.22)
  tube(g,edge,[-49.96,0,0],.942,.768,.12)
  cyl(g,dark,[-2.94,0,0],1.19,6.22,'x',40,.93)
  box(g,black,[-25,1.37,0],[50,.21,.66],.055)
  for(let i=0;i<11;i++){
    const x=-49.35+i*4.75
    shape(g,dark,[[x-.54,.8],[x+.64,.8],[x+.47,1.36],[x-.36,1.36]],.51,0,.04)
  }
  for(const z of [-.19,0,.19])box(g,steel,[-25,1.49,z],[49.9,.034,.054])
  tube(g,dark,[-25,-2.55,0],1.36,1,1.82)
  box(g,black,[-25,-1.1,0],[1.9,.82,1.36],.18)

  g=piece('Checkered walnut stock','furniture',58,36,-3)
  timber(g,walnut,[[17.6,-4.16,-1.26,1.44,.43],[18,-4.47,-1.34,1.54,.49],
    [19,-4.64,-1.74,1.6],[20,-5.26,-2.25,1.58],[21,-6.62,-2.65,1.6],[21.52,-8.16,-2.78,1.62],
    [22.3,-8.18,-2.92,1.69],[24.2,-8.08,-3.05,1.68],[25.3,-7.78,-3.13,1.57],[26.8,-7.91,-3.1,1.56],
    [27.8,-8.15,-2.67,1.58],[28.4,-8.3,-1.85,1.62],[29,-8.44,-1.69,1.64],
    [32,-9.02,-1.99,1.73],[39,-10.86,-2.63,1.85],[46,-12.86,-3.31,1.88,.78,-.53],
    [48.8,-13.61,-3.62,1.81,.72,-.66]])
  for(const s of sides){
    shape(g,walnut,[[18.88,-2.81],[20.9,-3.28],[24.9,-4.44],[24.09,-5.46],[22.48,-6.56],[20.87,-4.59]],.15,s*1.55,.056)
    for(let j=0;j<12;j++){
      const x=20.42+j*.28, y=-3.64-(x-20.42)*.27,d=.58+Math.sin(Math.PI*j/12)*1.17
      for(const dir of sides)wire(g,black,[[x-.34*dir,y],[x+.34*dir,y-d]],s*1.638,.017)
    }
    wire(g,walnut,[[28.05,-4.24],[30.44,-3.69],[37,-4.25],[45.42,-5.67]],s*1.64,.073)
  }
  g=piece('Checkered fore-end','furniture',27,-21,-14)
  timber(g,walnut,[[-23.67,-4.1,-1.03,1.33],[-23.48,-4.67,-.78,1.86,.54],[-22.79,-4.94,-.71,1.98,.55],
    [-20,-4.97,-.71,1.97,.5],[-9.33,-4.98,-.81,1.97,.5],[-7.37,-4.9,-.85,1.94,.52],
    [-5.53,-4.67,-.87,1.84,.56],[-4.51,-4.3,-.91,1.68],[-4.31,-3.88,-1.23,1.45]])
  for(const s of sides){
    const z=s*1.973
    wire(g,black,[[-22.36,-1.94],[-18,-1.85],[-10,-1.93],[-8.53,-2.23]],z*.96,.056)
    wire(g,black,[[-22.36,-3.26],[-18,-4.15],[-11,-4.04],[-8.35,-3.32]],z*.97,.056)
    for(let i=0;i<39;i++){
      const x=-22+i*.35, d=.55+.95*Math.sin(Math.PI*i/38)
      for(const dir of sides)wire(g,black,[[x-.38*dir,-2.3],[x+.38*dir,-2.3-d]],z,.018)
    }
  }
  g=piece('Rubber recoil pad','furniture','46a',57,-6)
  timber(g,rubber,[[48.82,-13.62,-3.62,1.82,.72,-.66],[49.88,-13.73,-3.72,1.8,.72,-.66],
    [50.31,-13.44,-4.01,1.56,.7,-.61]])
  for(let j=0;j<16;j++){
    const y=-12.8+j*.55
    box(g,black,[50.28-.132*(y+8.76),y,0],[.1,.12,2.5*Math.sqrt(1-((y+8.76)/4.75)**2)],.033)
  }
  g=piece('Magazine tube','magazine',46,-23,1)
  tube(g,dark,[-12.9,-2.55,0],1.066,.89,26)
  g=piece('Knurled magazine cap','magazine',39,-48,-3)
  cyl(g,black,[-26.79,-2.55,0],1.3,1.75)
  for(let j=0;j<36;j++){
    const a=j*Math.PI/18
    cyl(g,dark,[-26.84,-2.55+1.28*Math.cos(a),1.28*Math.sin(a)],.052,1.36,'x',8)
  }
  tube(g,steel,[-27.66,-2.55,0],1.26,1.14,.086)
  cyl(g,dark,[-27.7,-2.55,0],.94,.17)
  g=piece('Trigger plate and bow','controls',65,13,-13)
  const bow=[[6.1,-4.42],[16.9,-4.42],[16.4,-5.02],[15.55,-5.27],[15.05,-6.22],[14.36,-7.03],
    [13.54,-7.35],[11.37,-7.35],[10.51,-7.06],[10.08,-6.41],[9.82,-5.3],[6.13,-4.88]]
  const inner=[[10.33,-5.11],[14.77,-5.11],[14.45,-6.03],[13.94,-6.74],[13.37,-6.92],[11.46,-6.92],[10.77,-6.69],[10.54,-6.27]]
  shape(g,black,bow,1.25,0,.086,[inner])
  box(g,dark,[11.58,-4.54,0],[10.77,.39,2.32],.16)
  g=piece('Gold-tone trigger','controls',63,13,-18)
  shape(g,brass,[[11.88,-4.89],[12.72,-4.89],[12.83,-5.47],[12.68,-6.02],[12.27,-6.49],[11.58,-6.64],[12.13,-6.21],[12.31,-5.55]],.58,0,.06)
  g=piece('Front sight bead','sights',30,-56,14.4)
  cyl(g,brass,[-49.26,1.58,0],.148,.25,'y')
  bead(g,m.white,-49.26,1.76,.189)
  g=piece('Middle bead','sights',3,-30,14.4)
  bead(g,silver,-23.5,1.55,.129)

  g=piece('Grip cap','furniture',58,26,-13)
  box(g,black,[23.31,-8.12,0],[3.9,.41,2.77],.18,[0,0,.046])
  cyl(g,brass,[23.23,-8.335,0],.77,.07,'y')
  g=piece('Butt spacer','furniture','46a',54,-6)
  timber(g,black,[[48.7,-13.62,-3.61,1.85,.72,-.66],[49.06,-13.67,-3.65,1.85,.72,-.66]])
  for(const s of sides){
    g=piece(s===1?'Upper pad screw':'Lower pad screw','furniture','47b',62,-6+s*3)
    const a=49.26-.34*s, y=-8.65+2.63*s
    cyl(g,steel,[a,y,0],.149,2.1)
    cyl(g,black,[a+.95,y,0],.27,.31)
    box(g,dark,[a+1.11,y,0],[.024,.06,.4])
  }
  g=piece('Stock bearing plate','furniture',59,19,-2)
  box(g,dark,[17.62,-2.99,0],[.33,3.09,2.61],.11)
  g=piece('Stock bolt','furniture',60,35,5.8)
  cyl(g,steel,[24.94,-4.03,0],.21,12.8).rotation.z=-Math.PI/2-.145
  cyl(g,edge,[31.27,-4.95,0],.52,.42)
  g=piece('Stock bolt washer pair','furniture','61, 62',44,6)
  for(const x of [30.46,30.81])tube(g,steel,[x,-4.87,0],.67,.3,.17)
  g=piece('Receiver stud','receiver',47,24,5.8)
  cyl(g,steel,[18.86,-3.24,0],.47,2.58)
  g=piece('Fore-end sleeve and paired bars','action',28,-18,-8)
  tube(g,steel,[-14,-2.55,0],1.23,1.086,17.27)
  for(const s of sides)box(g,dark,[-1.23,-2.83,s*1.09],[10.33,.5,.19],.073)
  g=piece('Fore-end nut','action',29,-36,-8)
  tube(g,dark,[-23.33,-2.55,0],1.44,1.14,.62)
  g=piece('Magazine spring','magazine',44,-23,-3.2)
  coil(g,edge,[-13,-2.55,0],.76,.058,22.14,17)
  g=piece('Follower','magazine',42,-7,-3.2)
  cyl(g,silver,[-1.17,-2.55,0],.84,1.55)
  g=piece('Magazine spring retainer','magazine',45,-38,-3.2)
  tube(g,black,[-25.49,-2.55,0],.91,.57,.57)
  g=piece('Cap detent group','magazine','40, 41',-43,-3.2)
  coil(g,edge,[-25.1,-1.61,0],.17,.044,1.35,7)
  bead(g,steel,-25.84,-1.61,.204)

  // Symbolic forms and grouped details are laid out as separate exhibit rows.
  g=piece('Breech bolt illustration','action',4,4,6)
  box(g,silver,[4.69,-.48,-.79],[8.07,1.93,.93],.22)
  box(g,edge,[5.49,-.55,-1.254],[4.76,.21,.08],.03)
  g=piece('Slide','action',57,4,10)
  box(g,steel,[4.65,-1.8,0],[7.34,.61,1.68],.16)
  box(g,edge,[7.41,-1.48,0],[1.44,.46,1.21],.1)
  g=piece('Ejector and rivets','action','17, 18, 19, 20',-5.5,3)
  box(g,steel,[5.3,-.77,.99],[6.63,.48,.17],.08)
  for(const x of [2.44,8.12])pin(g,x,-.77,1.26,.17,.51)
  wire(g,edge,[[2.5,-.75],[4.4,-.64],[7.1,-.33]],.8,.05)
  g=piece('Extractor group','action','21, 22, 23',4,14)
  box(g,steel,[1.24,-.89,-1.26],[1.22,.45,.22],.06)
  coil(g,edge,[2.79,-.89,-1.12],.16,.036,1.47,8)
  g=piece('Pin and retractor group','action','24, 25, 26',13,14)
  cyl(g,edge,[6,-.42,0],.096,6.9)
  coil(g,silver,[5.76,-.42,0],.22,.05,3.44,13)
  g=piece('Locking block','action',37,12,6)
  box(g,dark,[6,.1,0],[2.44,.86,1.28],.15)
  g=piece('Carrier','action',7,.7,-8)
  box(g,edge,[4.54,-4.3,0],[6.29,.25,1.65],.107)
  for(const s of sides)wire(g,steel,[[6.2,-4.28],[7.7,-4.15],[9.3,-3.44]],s*.73,.15)
  g=piece('Carrier pivot and catch','action','8-13',-.65,-12)
  tube(g,steel,[9.17,-3.43,0],.33,.16,2.21,'z')
  box(g,dark,[8.42,-3.6,.72],[1.45,.43,.25],.09)
  coil(g,edge,[10.64,-3.58,0],.14,.044,1.7,8)
  for(const s of sides){
    const left=s>0
    g=piece(left?'Left shell latch':'Right shell latch','action',left?55:56,-7.72,-13+s*1.43,s*3)
    wire(g,dark,[[.41,-2.98],[1.16,-3.16],[5.22,-3.08],[6.34,-3.31]],s*.85,.13)
    g=piece(left?'Left connector':'Right connector','controls',left?14:15,21.4,-16+s*1.46,s*3)
    wire(g,edge,[[9.8,-3.44],[11.8,-3.75],[14.78,-3.56]],s*.47,.11)
    g=piece(left?'Front plate pin':'Rear plate pin','controls',left?66:67,19+s*2.3,-10.6)
    pin(g,left?8.81:15.5,-3.34,0,left?.3:.36,3.05)
  }
  g=piece('Plate pin bushing and clips','controls','68, 69, 70',29,-11)
  tube(g,edge,[15.5,-3.34,0],.41,.23,1.99,'z')
  for(const s of sides)tube(g,steel,[15.5,-3.34,s*1.09],.51,.42,.11,'z')
  g=piece('Action bar lock and spring','controls','1, 2',5,-12)
  box(g,black,[9.1,-4.85,1.03],[1.18,.64,.31],.075,[0,0,-.14])
  wire(g,steel,[[9.4,-4.6],[9.3,-4.08],[10.6,-3.94]],.88,.06)
  g=piece('Crossbolt safety group','controls','48-51',5,-17)
  cyl(g,black,[15.39,-4.95,0],.346,2.87,'z')
  cyl(g,m.red,[15.39,-4.95,1.33],.351,.15,'z')
  cyl(g,steel,[15.39,-4.95,1.43],.28,.06,'z')
  g=piece('Hammer group','controls','33-36',17,6)
  shape(g,dark,[[11.91,-3.32],[12.17,-2.64],[13.12,-1.56],[13.5,-1.64],[12.98,-3.47]],.62,0,.079)
  pin(g,12.55,-3.09,0,.26,1.09)
  coil(g,edge,[14.62,-3.25,0],.19,.051,2.23,9)
  g=piece('Sear group','controls','52-54',12,10)
  box(g,steel,[12.68,-3.98,0],[1.55,.56,.51],.09)
  coil(g,edge,[14.21,-3.85,0],.16,.04,1.29,7)
  g=piece('Trigger pin','controls',64,8.7,-17)
  pin(g,12.58,-4.66,0,.18,1.44)
  g=piece('Connector pin','controls',16,17.1,-18)
  pin(g,13.86,-3.54,0,.16,1.35)
  for(const [part,x,y,z] of targets){
    const center=new T.Box3().setFromObject(part).getCenter(new T.Vector3())
    part.userData.offset.set(x,y,z).sub(center)
  }
}
