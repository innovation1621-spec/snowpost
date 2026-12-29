import {decorate,drawSky,sky,prints,titles,wallAt,postersReady} from './city.js'
import {placePrint} from './print.js'
import angles from './angles.js'
const $=s=>document.querySelector(s),pi=Math.PI
let state='door',muted=false,ac,playing=false,song=0,hold=0,blown=false,toast=0,ringAt=0,job,frame,opened=false
let hud=$('#hud'),cap=$('#caption'),overlay=$('#overlay'),menu=$('#menu'),key=$('#key'),lock=$('#lock')
function audio(){if(window.AudioContext){ac??=new AudioContext();if(!muted)ac.resume()}}
function note(f,d=.45,v=.09,t=0){if(muted||!ac)return;let o=ac.createOscillator(),g=ac.createGain(),a=ac.currentTime+t;o.frequency.value=f;g.gain.setValueAtTime(.0001,a);g.gain.exponentialRampToValueAtTime(v,a+.013);g.gain.exponentialRampToValueAtTime(.0001,a+d);o.connect(g);g.connect(ac.destination);o.start(a);o.stop(a+d)}
$('#audio').onclick=()=>{audio();muted=!muted;record.muted=muted;$('#audio').setAttribute('aria-pressed',!muted);if(muted)ac?.suspend();else{ac?.resume();note(880)}}
const names={desk:'新年桌',music:'唱片机',window:'窗户',glass:'草莓杯',cake:'新年蛋糕',phone:'翻盖手机',photo:'拍立得',letter:'信件'}
const spots={}
for(let k in names){
let b=document.createElement('button');b.textContent=names[k];b.onclick=()=>go(k);menu.append(b)
let dot=document.createElement('button');dot.setAttribute('aria-label',names[k]);dot.hidden=true;dot.innerText='✦';dot.onclick=()=>go(k);$('#spots').append(dot);spots[k]=dot}
const posters=document.createElement('button')
posters.textContent='海报墙';posters.onclick=()=>gallery(2);menu.append(posters)
$('#list').onclick=()=>menu.hidden=!menu.hidden
$('#home').onclick=()=>go('room')
const viewport=$('#scene'),stage=$('#stage'),art=$('#art'),wheel=$('#wheel'),live=$('#live'),orbitBtn=$('#orbit')
let angle=0,viewerPaint,seq=0,grab,zoom=1,last=''
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),warm={}
function pre(name){if(!warm[name]){let asset=new Image();asset.src=name+'.webp';warm[name]=asset}return warm[name]}
function display(name,smooth=false){
 let img=pre(name);if(last===name){seq++;return}
 let id=++seq
 function reveal(){
 if(id!==seq)return
 if(smooth&&last&&!(state==='room'&&/^(room|orbit)/.test(last))){
 let old=art.cloneNode(true)
 const sources=art.querySelectorAll('canvas')
 old.querySelectorAll('canvas').forEach((c,i)=>c.getContext('2d').drawImage(sources[i],0,0))
 old.removeAttribute('id');old.classList.add('vanish');stage.insertBefore(old,art.nextSibling);setTimeout(()=>old.remove(),650)}
 art.style.backgroundImage='url('+img.src+')';placePrint(art,name);decorate(art,name);last=name
 }
 if(img.naturalWidth)reveal();else img.onload=reveal
}
pre('polaroid');pre('room');pre('desk')
function mark(name){
 let keys=state==='room'?['desk','music','window']:state==='desk'?['phone','photo','letter','cake','glass']:[]
 for(let k in spots){
 let node=spots[k];node.hidden=!keys.includes(k)
 if(!node.hidden){let [x,y]=angles[name][k];node.style.left=x+'%';node.style.top=y+'%'}
 }
}
function view(){
 if(state==='door')return
 let general=state==='room',name=general?(angle?'orbit'+angle:'room'):state==='cake'&&blown?'wish':state
 orbitBtn.hidden=!general
 live.hidden=state!=='live';stage.hidden=!live.hidden
 document.body.dataset.view=state;if(state==='live'){mark('room');return}
 if(!angles[name])return
 stage.dataset.view=state;stage.style.setProperty('--scale',zoom)
 document.body.dataset.view=state
 display(name,true);mark(name)
}
orbitBtn.onclick=async()=>{
 go('live');cap.textContent='加载 3D 模型…'
 try{
 viewerPaint=await (await import('./viewer.js')).start(live,go,gallery)
 if(state==='live')cap.textContent='拖动旋转 · 双指或滚轮缩放'
 }catch(e){console.warn('Room 3D:',e.message);if(state==='live'){go('room');cap.textContent='当前设备使用多角度渲染 · 左右拖动查看'}}
}
addEventListener('resize',()=>{if(state==='live')viewerPaint?.()})
const touches=new Map()
let pinch=0,baseZoom=1
function gap(){let [a,b]=[...touches.values()];return Math.hypot(a.x-b.x,a.y-b.y)}
function setZoom(value){
 zoom=clamp(value,.86,1.8)
 stage.style.setProperty('--scale',zoom)
}
viewport.addEventListener('pointerdown',e=>{
 if(!ready||state!=='room'||e.pointerType!=='touch'||e.target.closest('button'))return
 touches.set(e.pointerId,e)
 if(touches.size===2){pinch=gap()||1;baseZoom=zoom;grab=null}
})
viewport.onpointerdown=e=>{if(pinch||e.target.closest('button')||!ready||state!=='room')return;grab=[e.clientX,e.clientY,angle];viewport.setPointerCapture(e.pointerId)}
viewport.onpointermove=e=>{
 if(touches.has(e.pointerId))touches.set(e.pointerId,e)
 if(pinch){if(touches.size===2)setZoom(baseZoom*gap()/pinch);return}
 if(!grab)return;let a=clamp(grab[2]+Math.round((e.clientX-grab[0])/Math.min(74,innerWidth*.109)),-4,4)
 if(angle!==a){angle=a;let n=angle?'orbit'+a:'room';display(n);mark(n)}}
viewport.onpointercancel=e=>{touches.delete(e.pointerId);if(!touches.size)pinch=0;grab=null}
viewport.onpointerup=e=>{
 touches.delete(e.pointerId)
 if(pinch){if(!touches.size)pinch=0;grab=null;return}
 if(e.target.closest('button')&&!grab)return
 let r=stage.getBoundingClientRect(),x=(e.x-r.x)/r.width*100,y=(e.y-r.y)/r.height*100,still=!grab||Math.abs(e.x-grab[0])<7;grab=null
 if(!still||!ready||!['desk','room'].includes(state))return
 let name=state==='desk'?'desk':angle?'orbit'+angle:'room'
 const poster=state==='room'?wallAt(name,x,y):-1
 if(poster>=0){gallery(poster);return}
 let list=state==='room'?['desk','music','window']:['phone','cake','letter','photo','glass']
 let close=list.map(k=>[k,Math.hypot(x-angles[name][k][0],y-angles[name][k][1])]).sort((a,b)=>a[1]-b[1])
 if(close[0][1]<(state==='desk'?15:9))go(close[0][0])
 else if(state==='room'&&y>45&&y<73&&x>36&&x<70)go('desk')
}
viewport.onwheel=e=>{if(state!=='room')return;setZoom(zoom-e.deltaY*.0009)}
onkeydown=e=>{if(!ready)return;if(e.key==='Escape')go(!overlay.hidden&&!['window','gallery'].includes(state)?'desk':'room')
 if(state==='room'&&['ArrowLeft','ArrowRight'].includes(e.key)){angle=clamp(angle+(e.key==='ArrowLeft'?-1:1),-4,4);view()}}
function update(t){
 if(state==='room'&&!document.hidden)drawSky(t)
 if(state==='cake'&&hold){
 let amount=Math.min(1,(t-hold)/1250)
 $('#hold').style.setProperty('--p',amount*100+'%')
 if(amount>=1){blown=true;hold=0;display('wish',true);wish()}
 }
 if(state==='glass'&&toast){
 let t0=(t-toast)/1000
 let j=clamp(Math.round(10*Math.min(t0/.51,(1.7-t0)/.74)),0,10)
 display(j?'toast'+j:'glass')
 if(t0>1.7)toast=0
 }
 requestAnimationFrame(update)
}
requestAnimationFrame(update)

let ready=false
function enter(){
 if(opened)return;for(let i=1;i<=1;i++){pre('orbit'+i);pre('orbit-'+i)}
 opened=true;audio();note(466,.27);note(699,.34,.12,.16);note(932,.55,.07,.32)
 $('#entry').classList.add('entering');$('#spots').hidden=true;state='room';view()
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 if(!reduced&&stage.animate)stage.animate([{transform:'scale(.72)'},{transform:'scale(1)'}],{duration:1900,delay:860,fill:'backwards',easing:'cubic-bezier(.3,0,.22,1)'})
 setTimeout(()=>{ready=true;$('#entry').hidden=true;go('room')},reduced?1900:2760)
}
let drag
key.onpointerdown=e=>{audio();drag=[e.clientX,e.clientY];key.setPointerCapture(e.pointerId);key.classList.add('moving');lock.classList.add('lit')}
key.onpointermove=e=>{if(!drag)return;key.style.translate='calc(-50% + '+(e.clientX-drag[0])+'px) calc(-50% + '+(e.clientY-drag[1])+'px)'}
key.onpointerup=e=>{if(!drag)return;let r=key.getBoundingClientRect(),l=lock.getBoundingClientRect(),cx=l.left+l.width/2,cy=l.top+l.height/2
if(Math.hypot(e.clientX-cx,e.clientY-cy)<Math.max(62,l.width)||r.left<cx&&r.right>cx&&Math.abs(r.top+r.height/2-cy)<64||Math.hypot(e.clientX-drag[0],e.clientY-drag[1])<6)enter()
key.onpointercancel()}
key.onpointercancel=()=>{drag=null;key.style.translate='';key.classList.remove('moving');lock.classList.remove('lit')}
key.onclick=e=>{if(!e.detail)enter()};lock.onclick=enter
function action(txt,fn){let b=document.createElement('button');b.textContent=txt;b.onclick=fn;cap.append(b);return b}
const tracks=[
{id:'snow',title:'窗边初雪',artist:'First Snow · Piano'},
{id:'cafe',title:'草莓咖啡馆',artist:'Strawberry Café · City Pop'},
{id:'midnight',title:'零点烟火',artist:'Midnight Lights · Indie Pop'}]
const record=new Audio()
record.setAttribute('playsinline','')
let localURL='',pickName=''
const pick=$('#pick')
pick.onchange=()=>{
 const f=pick.files[0];if(!f)return
 pickName=f.name;const old=localURL;localURL=URL.createObjectURL(f)
 tracks[3]={title:'本地音乐',artist:'仅在此设备播放'}
 urls[3]=localURL;selectTrack(3)
 if(old)URL.revokeObjectURL(old)
 pick.value=''
}
record.preload='none'
const timeCode=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')
const urls=tracks.map(t=>new URL(t.id+'.mp3',location.href).href)
let issue=''
function progress(){
 if(state!=='music')return
 const bar=$('#recordSeek')
 if(!bar)return
 const total=Number.isFinite(record.duration)?record.duration:(song===3?0:36)
 bar.max=total;bar.value=record.currentTime
 $('#elapsed').textContent=timeCode(record.currentTime)
 $('#length').textContent=timeCode(total)
}
function player(){
 playing=!record.paused&&!record.ended&&!record.error
 wheel.style.animationPlayState=playing?'running':'paused'
 if(state!=='music')return
 cap.innerHTML='<div class="label707">ROOM 707　·　STEREO</div>'
 const list=document.createElement('div');list.className='songs';cap.append(list)
 tracks.forEach((track,i)=>{
  const row=document.createElement('button')
  row.setAttribute('aria-label',track.title+' 播放')
  row.innerHTML='<i>0'+(i+1)+'</i><span>'+track.title+'<small>'+track.artist+'</small></span><b>'+(i===song&&playing?'♫':'▶')+'</b>'
  if(i===song)row.setAttribute('aria-current','true')
  row.onclick=()=>selectTrack(i);if(i===3)row.querySelector('small').textContent=pickName
  list.append(row)
 })
 list.insertAdjacentHTML('afterend','<div class="playhead"><span id="elapsed"></span><input id="recordSeek" type="range" aria-label="歌曲进度" min="0" step="1"><span id="length"></span></div>')
 $('#recordSeek').oninput=e=>{
  if(record.src!==urls[song])record.src=urls[song]
  record.currentTime=Number(e.target.value);progress()
 }
 progress()
 action('上一首',()=>change(-1))
 action(playing?'暂停':'播放',()=>playing?record.pause():selectTrack(song))
 action('下一首',()=>change(1));action('本地选歌',()=>pick.click())
 if(issue){const msg=document.createElement('small');msg.textContent=issue;cap.append(msg)}
}
function selectTrack(i){
 issue='';song=i
 const src=urls[i]
 if(record.src!==src||record.error)record.src=src
 record.muted=muted
 record.play().catch(e=>{
  if(e.name==='AbortError'||src!==record.src)return
  issue=e.name==='NotAllowedError'?'请点播放继续':'音频加载失败，请点播放重试'
  player()
 })
 player()
}
function change(step){selectTrack((song+step+tracks.length)%tracks.length)}
record.ontimeupdate=record.onloadedmetadata=progress
record.onplaying=record.onpause=player
record.onended=()=>change(1)
function clink(){toast=performance.now();note(1568,.88,.085,.51);note(2093,.9,.055,.55);cap.innerHTML='新年快乐！敬我们一起走过的这一年。<br>';action('再碰一次',clink)}
function wish(){
cap.innerHTML=blown?'愿你的心愿，慢慢实现。<br>':'闭上眼睛，许个愿吧。<br>'
if(blown){action('重新点燃',()=>{blown=false;display('cake',true);wish()});return}
let b=action('长按吹灭蜡烛',()=>{});b.id='hold';b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);hold=performance.now()};b.onpointerup=b.onpointercancel=()=>{hold=0;b.style.setProperty('--p','0%')};b.onkeydown=e=>{if(!hold&&['Enter',' '].includes(e.key))hold=performance.now()};b.onkeyup=b.onpointerup
}
function modal(html,back='desk'){
$('#spots').hidden=true;overlay.hidden=false;overlay.innerHTML=html+'<button class="exit">返回</button>';hud.hidden=true;$('#audio').hidden=state==='phone'
$('.exit').onclick=()=>go(back)
}
function go(k){
audio();$('#spots').hidden=false;clearTimeout(job);cancelAnimationFrame(frame);overlay.hidden=true;overlay.replaceChildren();$('#audio').hidden=false;hud.hidden=false;menu.hidden=true;state=k;hold=0;toast=0;zoom=1;stage.classList.remove('buzzing');view();cap.innerHTML='';cap.hidden=false;$('#home').hidden=k==='room'
if(k==='room')cap.textContent='左右滑动环顾 · 双指缩放'
if(k==='desk'){ringAt=0;cap.textContent='走近新年桌…';job=setTimeout(()=>{ringAt=performance.now();stage.classList.add('buzzing');note(830,.22);note(1245,.33,.09,.15);if(!muted)navigator.vibrate?.([100,70,100]);cap.textContent='✉ 您有一条未读短信　·　点击手机'},870)}
if(k==='music')player()
if(k==='glass'){for(let j=1;j<=10;j++)pre('toast'+j);cap.textContent='拿起两只草莓杯…';job=setTimeout(clink,790)}
if(k==='cake')wish()
if(k==='letter'){note(660);modal('<article class="card letter"><small>ROOM 707　 /　 JAN. 01</small><h2>亲爱的你，</h2><p>刚才烟花响的时候，我下意识地往旁边挪了一点，给你留了个看得最清楚的位置。</p><p>桌上还有一块草莓蛋糕。等你来了，我们把唱片翻到另一面，慢慢聊聊这一年。</p><p>新年快乐。愿你有很多值得期待的明天，也有随时可以回来坐坐的地方。</p><em>在 707 等你的朋友　♡</em></article>')}
if(k==='photo'){note(990,.06);modal('<article class="card photo"><img src="polaroid.webp" alt="窗边吃蛋糕的女孩"><div>Happy New Year ♡</div></article>')}
if(k==='phone'){record.pause();modal('<iframe style="background:transparent" allow="autoplay" title="新年翻盖手机" src="phone.html'+('#?sound='+(muted?'mute':'on')+'&date='+(location.hash.match(/^#(?:date|birthday)=([0-9]{4,8})$/)?.[1]||''))+'"></iframe>')}
if(k==='window')fireworks()
}
function gallery(index){
 go('gallery')
 modal('<section class="artfolio"><canvas width="720" height="494"></canvas><div><button aria-label="上一张">‹</button><span></span><button aria-label="下一张">›</button></div></section>','room')
 const el=$('.artfolio'),[prev,next]=el.querySelectorAll('button')
 const paint=()=>{
  el.querySelector('canvas').getContext('2d').drawImage(prints[index],0,0)
  el.querySelector('span').textContent='0'+(index+1)+'　/　'+titles[index]
 }
 prev.onclick=()=>{index=(index+4)%5;paint()};next.onclick=()=>{index=(index+1)%5;paint()}
 postersReady.then(paint)
}
function fireworks(){
 modal('<canvas id="fire"></canvas><div class="wishline">Happy New Year<small>下一场烟花，也一起看吧。</small></div>','room')
 const canvas=$('#fire'),ctx=canvas.getContext('2d')
 function loop(t){
  if(state!=='window')return
  if(drawSky(t)){
   const d=Math.min(2,devicePixelRatio),w=Math.round(innerWidth*d),h=Math.round(innerHeight*d)
   if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
   const scale=Math.max(w/1200,h/800)
   ctx.drawImage(sky,(w-1200*scale)*.58,(h-800*scale)*.35,1200*scale,800*scale)
  }
  frame=requestAnimationFrame(loop)
 }
 frame=requestAnimationFrame(loop)
}
