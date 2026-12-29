import maps from './projection.js'
function bitmap(file){
 const im=new Image();im.src=file
 return im
}
function surface(w,h){
 const c=document.createElement('canvas');c.width=w;c.height=h;return c
}
const portrait=bitmap('polaroid.webp'),skyline=bitmap('skyline.webp'),stage=bitmap('stageprint.webp'),winter=bitmap('winterprint.webp')
const masks=Object.fromEntries(Object.keys(maps).map(name=>[name,bitmap('mask'+name+'.png')]))
export const prints=Array.from({length:5},()=>surface(720,494))
export const titles=['草莓蛋糕','午夜唱片','东京雪夜','冬日舞台','玫瑰贝斯']
export const postersReady=Promise.all([portrait.decode(),stage.decode(),winter.decode()]).then(()=>{
 prints.forEach((p,i)=>{
  const g=p.getContext('2d')
  const red='#891837',pink='#ffe4dd',ink='#2c1928'
  if(i===2||i===3){
   g.drawImage(i===2?winter:stage,0,65,620,425,0,0,720,494)
   g.fillStyle='#a7284326';g.fillRect(0,0,720,494)
   g.strokeStyle=pink;g.lineWidth=5;g.strokeRect(13,13,694,468)
   return
  }
  const [x,y,w,h,label,sub,color]=[
   [198,302,170,205,'Berry','STRAWBERRY   /   707',red],
   [0,0,620,620,'Vinyl','SIDE A   /   707',ink],null,null,
   [285,70,290,540,'Live!','TOKYO   /   707',red]][i]
  g.fillStyle=color;g.fillRect(0,0,720,494)
  g.strokeStyle='#ffc2bd';g.lineWidth=3;g.strokeRect(14,14,692,466)
  g.fillStyle=pink;g.beginPath();g.ellipse(506,248,175,206,.22,0,7);g.fill()
  g.save();g.beginPath();g.ellipse(506,248,165,195,.22,0,7);g.clip()
  const ratio=396/h
  if(i===1){
g.fillStyle=ink;g.fillRect(300,0,420,500);for(let r=52;r<212;r+=5){g.strokeStyle='#734756';g.lineWidth=1;g.beginPath();g.arc(506,248,r,0,7);g.stroke()}g.fillStyle=red;g.beginPath();g.arc(506,248,57,0,7);g.fill();g.fillStyle=pink;g.beginPath();g.arc(506,248,7,0,7);g.fill()
}else g.drawImage(i===0?portrait:stage,x,y,w,h,506-w*ratio/2,50,w*ratio,396);g.restore()
  g.fillStyle=pink;g.textAlign='center'
  g.font='bold 27px Georgia';g.fillText('✦    R O O M    ✦',185,112)
  g.save();g.translate(184,282);g.rotate(-.13);g.font='italic bold 115px Georgia';g.fillText(label,0,0,294);g.restore()
  g.font='bold 20px Georgia';g.fillText(sub,184,400,286)
 })
})
export const sky=surface(1200,800)
const g=sky.getContext('2d'),tau=Math.PI*2
const lights=[]
const shimmer=surface(64,64),gl=shimmer.getContext('2d'),grad=gl.createRadialGradient(32,32,0,32,32,32)
for(const [n,c] of [[0,'#fffff0'],[.13,'#fffedd'],[.28,'#ffda96bc'],[1,'#ffac6100']])grad.addColorStop(n,c)
gl.fillStyle=grad;gl.fillRect(0,0,64,64)
skyline.onload=sample
if(skyline.naturalWidth)sample()
function sample(){
 g.drawImage(skyline,0,0,1200,800)
 const pix=g.getImageData(0,0,1200,800).data
 lights.length=0
 for(let y=368;y<800;y+=23)for(let x=0;x<1178;x+=24){
  if(Math.random()>.46)continue
  let best=0,X,Y
  for(let j=y;j<y+21;j+=2)for(let i=x;i<x+22;i+=2){
   const k=4*(1200*j+i),score=pix[k]+pix[k+1]*1.5+pix[k+2]*.3
   if(score>best){best=score;X=i;Y=j}
  }
  if(best>457)lights.push([X,Y,Math.random()*tau,1.6+Math.random()*3.6,12+Math.random()*20])
 }
}
let last=-100
const bursts=[[.57,.23,143,'#ffafda'],[.30,.32,113,'#ffdc8f'],[.81,.25,117,'#ffc1de'],[.49,.30,132,'#fff3b9'],[.69,.18,101,'#ffd3ff'],[.32,.27,130,'#ffa7c8']]
function burst(t,i){
 let [x,y,r,col]=bursts[i%bursts.length];x*=1200;y*=800
 if(t<0){
  const py=y+340*t*t
  g.globalAlpha=.95;g.drawImage(shimmer,x-11,py-11,22,22)
  g.strokeStyle=col;g.lineWidth=2;g.beginPath();g.moveTo(x,py);g.lineTo(x,py-t*37);g.stroke();return
 }
 if(t>2.55)return
 g.globalAlpha=.95*Math.exp(-8*t);g.drawImage(shimmer,x-92,y-92,184,184)
 const u=1-Math.exp(-2.65*t),fade=Math.min(1,(2.55-t)*.72)
 for(let j=0;j<108;j++){
  let a=j*2.39996+i,d=r*(.5+.5*Math.abs(Math.sin(45.8*j))),dx=Math.cos(a)*d,dy=Math.sin(a)*d
  const px=x+dx*u,py=y+dy*u+17*t*t
  g.globalAlpha=fade*(.74+.26*Math.sin(t*10+j*8))
  g.strokeStyle=j%4?col:'#fff4cd';g.lineWidth=3.4
  const old=Math.max(0,t-.24),v=1-Math.exp(-2.65*old)
  g.beginPath();g.moveTo(x+dx*v,y+dy*v+17*old*old);g.lineTo(px,py);g.stroke()
  g.fillStyle='#fff8de';g.fillRect(px-2.4,py-2.4,4.8,4.8)
  if(!(j%3))g.drawImage(shimmer,px-10,py-10,20,20)
 }
}
export function drawSky(ms){
 if(!skyline.naturalWidth||ms-last<32)return false
 last=ms
 let t=ms/1000+.55
 g.globalAlpha=1;g.globalCompositeOperation='source-over';g.drawImage(skyline,0,0,1200,800)
 g.globalCompositeOperation='lighter'
 for(const [x,y,a,f,r] of lights){
  g.globalAlpha=.06+.94*((1+Math.sin(t*f+a))*.5)**4
  g.drawImage(shimmer,x-r/2,y-r/2,r,r)
 }
 g.globalAlpha=.25+.75*Math.sin(t*3)**4;g.drawImage(shimmer,818,33,54,54)
 const index=Math.floor(t/1.43)
 for(let j=index-1;j<=index+1;j++)if(j>=0)burst(t-j*1.43,j)
 g.globalAlpha=1;g.globalCompositeOperation='source-over'
 return true
}
function project(el,[[x,y],[r,s],[u,v]],pad=0){
 Object.assign(el.style,{position:'absolute',inset:'0',width:'100%',height:'100%',transformOrigin:'0 0',left:(x-pad/2)*100+'%',top:(y-pad/2)*100+'%',transform:'matrix('+[r-x+pad,s-y,u-x,v-y+pad,0,0]+')'})
}
export function decorate(art,name){
 const q=maps[name];if(!q)return
 const win=document.createElement('div')
 Object.assign(win.style,{position:'absolute',inset:'0',webkitMaskImage:'url('+masks[name].src+')',webkitMaskSize:'100% 100%',maskImage:'url('+masks[name].src+')',maskSize:'100% 100%'})
 project(sky,q[0]);win.append(sky);art.append(win)
 prints.forEach((p,i)=>{project(p,q[i+1],.0012);art.append(p)})
}
export function wallAt(name,x,y){
 const q=maps[name]
 return q?q.slice(1).findIndex(([[l,t],[r,s],[u,b]])=>Math.hypot(x/100-(r+u)/2,y/100-(s+b)/2)<.038):-1
}
