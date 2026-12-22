// Bake a small side portrait from each actual mesh. The model picker never
// needs to instantiate an extra scene, renderer or WebGL context.
import {Box3,Color} from 'three'
import {createModel,keys} from '../src/catalog.js'
import {dispose} from '../src/kit.js'
import {crc32,deflateSync} from 'node:zlib'
import {mkdirSync,writeFileSync} from 'node:fs'

const size=480,height=182
const out='public/portraits'
mkdirSync(out,{recursive:true})
const int=n=>{const b=Buffer.alloc(4);b.writeUInt32BE(n);return b}
function chunk(type,payload=Buffer.alloc(0)){
  const bytes=Buffer.concat([Buffer.from(type),payload])
  return Buffer.concat([int(payload.length),bytes,int(crc32(bytes))])
}
function render(model){
  const b=new Box3()
  for(const p of model.parts)b.union(p.userData.bounds)
  const midX=(b.min.x+b.max.x)/2, midY=(b.min.y+b.max.y)/2
  const scale=Math.min((size-12)/(b.max.x-b.min.x),(height-12)/(b.max.y-b.min.y))
  const pixels=Buffer.alloc((size*4+1)*height),z=new Float32Array(size*height).fill(-Infinity)
  for(const p of model.parts)for(const mesh of p.children){
    const {position:a,normal:n}=mesh.geometry.attributes
    const idx=mesh.geometry.index.array
    const c=new Color().copy(mesh.material.color).convertLinearToSRGB()
    const X=i=>size*.5+(a.getX(i)-midX)*scale
    const Y=i=>height*.5-(a.getY(i)-midY)*scale
    for(let i=0;i<idx.length;i+=3){
      const A=idx[i], B=idx[i+1], C=idx[i+2]
      const x=X(A),y=Y(A),u=X(B),v=Y(B),m=X(C),r=Y(C)
      const area=(v-r)*(x-m)+(m-u)*(y-r)
      if(Math.abs(area)<.00001)continue
      const light=.53+Math.max(0,.3*n.getZ(A)+.72*n.getY(A)-.2*n.getX(A))
      const shade=q=>Math.round(Math.min(255,(q*236+38)*light))
      const R=shade(c.r),G=shade(c.g),T=shade(c.b)
      const right=Math.ceil(Math.max(x,u,m)),bottom=Math.ceil(Math.max(y,v,r))
      for(let row=Math.floor(Math.min(y,v,r));row<=bottom;row++)
        for(let col=Math.floor(Math.min(x,u,m));col<=right;col++){
          const w=((v-r)*(col-m)+(m-u)*(row-r))/area
          const f=((r-y)*(col-m)+(x-m)*(row-r))/area
          if(w<0||f<0||w+f>1)continue
          const depth=w*a.getZ(A)+f*a.getZ(B)+(1-w-f)*a.getZ(C), k=row*size+col
          if(depth<=z[k])continue
          z[k]=depth
          const j=k*4+row+1
          pixels[j]=R;pixels[j+1]=G;pixels[j+2]=T;pixels[j+3]=255
        }
    }
  }
  return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),
    chunk('IHDR',Buffer.concat([int(size),int(height),Buffer.from([8,6,0,0,0])])),
    chunk('IDAT',deflateSync(pixels)),chunk('IEND')])
}
for(const key of keys){
  const model=createModel(key)
  writeFileSync(out+'/'+key+'.png',render(model))
  dispose(model)
}
