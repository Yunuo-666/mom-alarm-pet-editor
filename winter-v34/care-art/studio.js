import {load,pet} from './pet.js'
import {art} from './art.js'
const $=id=>document.getElementById(id),canvas=document.querySelector('canvas'),c=canvas.getContext('2d')
const {at,oval,bubble,drop,shower,towel,back,front,path}=art(c)
function options(id,names){names.split(' ').forEach(n=>$(id).add(new Option(n)))}
options('stage','新生期 幼年早期 幼年中期 幼年晚期')
options('disease','健康 小感冒 肚子不舒服 皮肤痒痒 疲劳症')
options('level','轻症 持续不适 治疗中 完全康复')
options('soap','普通香皂 牛奶沐浴露 草莓沐浴露 鲜花沐浴露')
options('wear','不穿戴 蝴蝶结 帽子 围巾')
options('speed','0.5× 1× 2×')
options('dirt','干净 轻微脏污 中度脏污 严重脏污')
options('clip','状态待机 进入浴盆 搓泡泡 冲洗 擦干 出浴完成 快速洗澡 完全康复 诊断安抚 服药 摸头 喂食 睡觉 玩耍 手动洗澡 小感冒症状 揉肚子 抓挠 打哈欠')
const idx=id=>$(id).selectedIndex,choose=(id,i)=>$(id).selectedIndex=i
choose('speed',1);choose('level',1);choose('disease',2)
let act=0,t=0,elapsed=0,paused=false,step=1,progress=0,trail=[],foam=[],cursor=null,lastTouch=-10
let scale,ox,oy,offset=0,old=0
const {sin,cos,PI}=Math,clamp=(x,l=0,h=1)=>Math.min(h,Math.max(l,x)),ease=x=>clamp(x)**2*(3-2*clamp(x))
function resetTouch(){cursor=null;lastTouch=-10;trail=[];foam=[];progress=0}
function play(i=idx('clip')){
 act=i;choose('clip',i);elapsed=t=0;step=1;resetTouch()
 paused=false;$('pause').textContent='暂停';$('go').textContent='重播'
}
function dirt(){
 const v=+$('clean').value
 $('value').textContent='清洁 '+v
 choose('dirt',v>=70?0:v>=40?1:v>=20?2:3)
}
dirt()
$('clean').oninput=dirt
$('dirt').onchange=()=>{$('clean').value=[95,55,30,9][idx('dirt')];dirt()}
$('clip').onchange=$('go').onclick=()=>play()
$('manual').onclick=()=>play(14)
$('fast').onclick=()=>play(6)
$('prev').onclick=()=>play((idx('clip')+18)%19)
$('next').onclick=()=>play((idx('clip')+1)%19)
$('pause').onclick=()=>{$('pause').textContent=(paused=!paused)?'继续':'暂停'}
$('stop').onclick=()=>play(0)
$('level').onchange=()=>play(idx('level')===3?7:0)
$('disease').onchange=()=>{if(idx('level')===3)choose('level',1);if(!act||act===7)play(0)}
$('hide').onclick=()=>{$('hide').textContent=document.body.classList.toggle('full')?'面板':'净屏'}
function point(e){
 const r=canvas.getBoundingClientRect()
 return {x:clamp(((e.clientX-r.left)*canvas.width/r.width-ox)/scale,260,854),y:clamp(((e.clientY-r.top)*canvas.height/r.height-oy)/scale-offset,255,913)}
}
canvas.onpointerdown=e=>{
 if(paused||act!==14||step<2||step>4)return
 canvas.setPointerCapture(e.pointerId);cursor=point(e);lastTouch=t
}
canvas.onpointermove=e=>{
 if(paused||!canvas.hasPointerCapture(e.pointerId)||!cursor||act!==14||step>4)return
 const p=point(e),dist=Math.hypot(cursor.x-p.x,cursor.y-p.y)
 if(dist<6)return
 lastTouch=t
 for(let i=0;i<dist;i+=26)trail.push({x:cursor.x+(p.x-cursor.x)*i/dist,y:cursor.y+(p.y-cursor.y)*i/dist})
 cursor=p
 progress=clamp(progress+Math.min(100,dist)/(step===2?5100:4200))
 if(progress===1){
  if(step===2)foam=trail
  trail=[];step++;elapsed=0;progress=0;lastTouch=t
 }
}
const durations=[Infinity,1.5,3.6,3.4,3,2.3,8.9,3.2,3.6,3.6,3.1,3.1,8,3.8,Infinity,6,6,6,9]
const route=[1.12,2.38,1.95,1.55,1.9]
const tint=['#cff6ff','#fff2cd','#ffcada','#e6d5ff']
const auto=p=>({x:551+240*sin(p*PI*7),y:311+527*p+45*cos(12*p)})
function dots(i){return {x:557+Math.sin(47*i)*236,y:340+475*(i%11)/10}}
function frame(dt){
 elapsed+=dt;t+=dt
 let u=clamp(elapsed/durations[act]),phase=act>=1&&act<=5?act:0,p=u
 if(act===6){
  let time=elapsed;phase=1
  while(phase<5&&time>=route[phase-1])time-=route[phase++-1]
  p=clamp(time/route[phase-1])
 }
 if(act===14){
  if(step===1&&elapsed>=1.35){step=2;elapsed=0}
  phase=step;p=step===1?elapsed/1.35:step===5?clamp(elapsed/2.3):progress
  if(step===5)u=p
 }
 const manual=act===14,bath=!!phase
 const entry=phase===1?ease(p):phase===5?1-ease((p-.22)/.41):bath?1:0
 const finish=phase===5?sin(PI*p)**2:0
 const touch=manual?cursor||{x:752,y:584}:auto(p)
 const contact=phase>=2&&phase<=4?(manual?1-ease((t-lastTouch)/.85):sin(PI*p)**.5):0
 const stage=idx('stage'),m=stage?1:.78
 scale=Math.min(canvas.width/1190,canvas.height/1440)*m
 ox=canvas.width/2-604*scale;oy=canvas.height*.852-1058*scale
 offset=-35*entry-(phase===1?105*sin(PI*p)**2:phase===5?90*sin(PI*ease((p-.13)/.55))**2:0)
 c.resetTransform();c.clearRect(0,0,canvas.width,canvas.height)
 c.setTransform(scale,0,0,scale,ox,oy)
 function tub(draw){
  if(entry<=0)return
  c.save();c.globalAlpha=entry;c.translate(0,165*(1-entry));draw(t);c.restore()
 }
 tub(back)
 c.save();c.translate(0,offset)
 const fade=phase===2?1-.32*p:phase===3?.68*(1-ease(p)):phase>=4?0:1
 pet(c,{t,stage,disease:act>=15?act-14:idx('disease'),level:idx('level'),dirty:idx('dirt'),fade,act,u,bath,contact,lean:contact*(touch.x-560)/300,low:$('low').checked,hungry:$('hungry').checked,wear:idx('wear'),finish})
 if(phase===2||phase===3){
  const points=phase===2?trail:foam
  const count=manual?points.length:phase===2?Math.floor(115*p):115
  for(let i=0;i<count;i++){
   const a=manual?points[i]:auto(i/115)
   let x=a.x+46*sin(i*17.4),y=a.y+45*cos(i*41)+6*sin(t*3+i)
   if(y>437&&y<632&&x>340&&x<741){
    // Keep eyes readable even when the finger passes directly over them.
    y=y<530?427+10*sin(i):645+8*cos(i)
   }
   const age=phase===2?ease((count-i)/7+(manual?t-lastTouch:0)*3):manual?1:ease((i/115-p)*8+.6)
   let rinse=1
   if(phase===3&&manual){
    rinse=1-ease((p-.63)/.37)
    for(const b of trail)if(Math.hypot(b.x-x,b.y-y)<110)rinse=0
   }
   const r=(24+16*sin(i*7)+3*sin(t*4+i))*age*rinse
   if(r>1){
    if(x>280&&x<815&&y>375&&y<720)y=y<520?365:730
    const kind=idx('soap')
    bubble(x,y,r,tint[kind])
    if(kind&&i%3===0){
     bubble(x+r*.7,y-r*.5,r*.57,tint[kind])
     oval(x-r*.45,y-r*.4,r*.18,r*.14,'#fff')
    }
   }
  }
 }
 if(phase===3||phase===4){
  for(let i=0;i<28;i++){
   let {x,y}=dots(i)
   let wet=phase===3?ease(p*5):1-ease((p-i/35)*5)
   if(y>440&&y<624&&x>355&&x<740)continue
   if(manual&&phase===4&&trail.some(b=>Math.hypot(b.x-x,b.y-y)<115))wet=0
   if(wet>.01)drop(x,y+35*sin(t*2+i),wet*(.48+.34*cos(i)))
  }
 }
 if(phase===3)shower(touch.x,touch.y,manual&&t-lastTouch>.65?lastTouch+.65:t)
 if(phase===4)towel(touch.x,touch.y,manual&&t-lastTouch>.65?lastTouch+.65:t)
 if(phase===2)at(touch.x,touch.y,()=>{
  oval(0,0,73,42,tint[idx('soap')],'#a59070',5);oval(-9,-10,50,19,'#ffffff9c')
  bubble(48,17,26);bubble(64,-8,13)
 },.3*sin(9*t))
 c.restore();tub(front)
 if(phase===5||act===7){
  let q=phase===5?p:u
  for(let i=0;i<18;i++){
   let a=i*2.4
   at(560+cos(a)*(300+q*250),567+sin(a)*(320+q*200)+130*q*q,()=>{
    if(phase===5&&i%2)drop(0,0,1.1)
    else path('M0 -34Q4 -4 25 0Q4 4 0 34Q-4 4 -25 0Q-4 -4 0 -34','#fffbc0','#e6b855',3)
   },a+q,Math.max(.001,sin(PI*q)))
  }
 }
 let msg=bath?['','扑通，坐好啦','来回搓出泡泡','冲掉泡泡','用毛巾轻轻擦','干干净净啦'][phase]:
 ['','', '', '', '', '', '', '我又有力气啦！','熊医生说，放松一点','咕嘟，慢慢咽下去','妈妈陪着我','啊呜一口','呼……','一起玩吧'][act]||
 (idx('level')===3?'好舒服呀':idx('disease')&&idx('level')===2?'我在慢慢好起来': ['','鼻子痒痒的……','肚肚有点疼','这里好痒呀','眼睛快睁不开了'][idx('disease')]||($('hungry').checked?'肚子有点空':$('low').checked?'想歇一会儿':'妈妈，我在这里'))
 if(manual&&phase>=2&&phase<=4)msg+=' · '+Math.floor(100*p)+'%'
 document.querySelector('output').textContent=msg
 if(u>=1){
  if($('loop').checked)play(act)
  else{
   if(phase===5){
    $('clean').value=100;dirt();
    const complete=onHostComplete;
    onHostComplete=null;
    complete?.();
   }
   if(act===7)choose('level',3)
   if(act===9&&idx('disease'))choose('level',2)
   act=0;resetTouch()
  }
 }
}
const ready=load()
window.startHostedBath=options=>ready.then(()=>startHostedBath(options))
window.startHostedPreview=close=>{
 $('closePreview').hidden=false;
 $('closePreview').onclick=close;
}
await ready
function tick(now){
 if(document.hidden){old=now;requestAnimationFrame(tick);return}
 const r=canvas.getBoundingClientRect(),w=Math.max(1,Math.min(2000,Math.round(1160*r.width/r.height)))
 if(canvas.width!==w||canvas.height!==Math.round(w*r.height/r.width)){canvas.width=w;canvas.height=Math.round(w*r.height/r.width)}
 frame(paused?0:Math.min(.08,(now-old)/1000)*[.5,1,2][idx('speed')]);old=now
 requestAnimationFrame(tick)
}
requestAnimationFrame(tick)

// The host owns inventory, time and completion. This page only draws the session.
export function startHostedBath({stage,disease,level,clean,soap,quick,complete}){
 document.body.classList.add('hosted-bath');
 for(const [id,value] of Object.entries({stage,disease,level,soap}))choose(id,value);
 $('clean').value=clean;dirt();
 onHostComplete=complete;
 play(quick?6:14);
}
let onHostComplete;
