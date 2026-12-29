import {prints,postersReady,sky,drawSky} from './city.js'
import * as T from './three.js'
import {GLTFLoader} from './loader.js'
let cache,animation=0
export async function start(canvas,go,gallery){
 cancelAnimationFrame(animation)
 let ctx=canvas.getContext('webgl2',{antialias:true,alpha:true})
 if(!ctx)throw Error('3D')
 if(!cache){
 let res=await fetch('./mini.gz')
 if(!res.ok)throw Error('model')
 let bytes=await res.arrayBuffer()
 if(new Uint8Array(bytes)[0]===31)bytes=await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
 const {scene}=await new GLTFLoader().parseAsync(bytes,'')
 const print=await new T.TextureLoader().loadAsync('polaroid.webp')
 print.flipY=false;print.colorSpace=T.SRGBColorSpace;print.anisotropy=8
 scene.getObjectByName('Instant_camera')?.traverse(o=>{if(o.material?.name==='Friends'){o.material=o.material.clone();o.material.map=print}})
 await postersReady
 function mapFor(c){
  const tex=new T.CanvasTexture(c);tex.flipY=false;tex.colorSpace=T.SRGBColorSpace
  return tex
 }
 const night=mapFor(sky)
 night.generateMipmaps=false;night.minFilter=T.LinearFilter
 scene.traverse(o=>{
  if(!o.isMesh)return
  const parent=o.parent.name
  if(parent.startsWith('Postcard')&&['Tokyo','Friends'].includes(o.material.name)){
   const i=Number(parent.replace(/\D/g,''))||0
   o.material=new T.MeshBasicMaterial({map:mapFor(prints[i]),side:T.DoubleSide})
   o.userData.poster=i
  }else if(o.material.name==='Tokyo'){
   o.material=new T.MeshBasicMaterial({name:'Tokyo',map:night,side:T.DoubleSide})
  }
 })
 const r=new T.WebGLRenderer({canvas,context:ctx,antialias:true,alpha:true})
 r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap
 const light=new T.DirectionalLight(0xffe2ce,2.06);light.position.set(-3,8,4);light.castShadow=true;Object.assign(light.shadow.camera,{left:-6,right:6,top:6,bottom:-6,near:.01,far:22});light.shadow.mapSize.set(3072,3072);light.shadow.normalBias=.014;light.shadow.bias=-.00028
 scene.add(light,new T.HemisphereLight(0xfff5f1,0xffd9e4,2.1))
 scene.traverse(o=>{if(!o.isMesh)return
 o.castShadow=o.receiveShadow=true
 let m=o.material
 if(m.map)m.map.anisotropy=Math.min(12,r.capabilities.getMaxAnisotropy())
 if(m.name==='Glass'){m.transparent=true;m.opacity=.2;m.transmission=0;m.depthWrite=false;o.castShadow=false}
 if(m.metalness>.4)m.metalness=.42
 if(m.name==='Tokyo')o.castShadow=false
 })
 const cam=new T.PerspectiveCamera(34,1,.1,85)
 cache={r,scene,cam,night}
 }
 let {r,scene,cam,night}=cache,a=.55,b=.42,d=18,ray=new T.Raycaster()
 let pending,settle,resolution=''
 function redraw(){pending=0;paint(true);clearTimeout(settle);settle=setTimeout(()=>paint(false),150)}
 function move(){if(!pending)pending=requestAnimationFrame(redraw)}
 function paint(moving=false){
 if(canvas.hidden)return
 let w=innerWidth,h=innerHeight
 const ratio=Math.min(Math.max(devicePixelRatio,moving?1:1.45),moving?1.65:3,Math.sqrt((moving?3200000:7800000)/(w*h)),r.capabilities.maxTextureSize/Math.max(w,h))
 const key=[w,h,ratio].join(':')
 if(key!==resolution){r.setDrawingBufferSize(w,h,ratio);resolution=key}
 cam.aspect=w/h;cam.updateProjectionMatrix()
 let distance=d/Math.min(1,cam.aspect)
 cam.position.set(-distance*Math.sin(a)*Math.cos(b),1.52+distance*Math.sin(b),distance*Math.cos(a)*Math.cos(b));cam.lookAt(0,1.52,0);r.render(scene,cam)}
 let fingers=new Map(),first
 function dist(){let [p,q]=[...fingers.values()];return Math.hypot(p.x-q.x,p.y-q.y)}
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);fingers.set(e.pointerId,e);first=fingers.size===1?e:null}
 canvas.onpointermove=e=>{let p=fingers.get(e.pointerId);if(!p)return
 let old=fingers.size>1?dist():0;fingers.set(e.pointerId,e)
 if(old){d=T.MathUtils.clamp(d*old/dist(),6,24)}
 else{a=T.MathUtils.clamp(a-(e.x-p.x)*.005,.03,1.53);b=T.MathUtils.clamp(b+(e.y-p.y)*.005,.1,1.42)}
 move()}
 canvas.onwheel=e=>{d=T.MathUtils.clamp(d+e.deltaY*.009,6,24);move()}
 canvas.onpointerup=e=>{fingers.delete(e.pointerId);if(!first||Math.hypot(e.x-first.x,e.y-first.y)>6)return
 ray.setFromCamera(new T.Vector2(e.x/innerWidth*2-1,1-e.y/innerHeight*2),cam)
 let o=ray.intersectObject(scene,true)[0]?.object
 while(o){if(o.userData.poster!=null){gallery(o.userData.poster);return}let k=({Mobile:'phone',Chantilly:'cake',Vinyl:'music',Envelope:'letter',Glass0:'glass',Glass1:'glass',Instant_camera:'photo',Tea_table:'desk',Gifts:'desk'})[o.name.replaceAll(' ','_')]
 if(o.material?.name==='Tokyo')k='window'
 if(k){go(k);return}o=o.parent}}
 canvas.onpointercancel=e=>fingers.delete(e.pointerId)
 let prev=0
 function animate(ms){
  if(canvas.hidden)return
  if(ms-prev>65&&drawSky(ms)){prev=ms;night.needsUpdate=true;r.render(scene,cam)}
  animation=requestAnimationFrame(animate)
 }
 animation=requestAnimationFrame(animate)
 r.shadowMap.autoUpdate=false;r.shadowMap.needsUpdate=true;paint();return paint
}
