import {catalog,getAsset,defaults} from './rig.js?v=6';
import {loadFaces} from './head.js?v=2';
import {render} from './timeline2.js?v=2';
import {Pet} from './behavior.js?v=4';

const $=id=>document.getElementById(id);
const canvas=$('pet'),ctx=canvas.getContext('2d'),images=new Map();
const buttons=[...document.querySelectorAll('[data-action]')];
const garden=$('garden'),mood=$('mood'),spark=$('spark');
let pet,poses,frame,previous,scale,x0,y0,food;
function ui(){
 if(mood.textContent!==pet.mood){
  mood.textContent=pet.mood;
  $('bubble').animate([{scale:'.94'},{scale:'1'}],{duration:185,easing:'ease-out'});
 }
 if(garden.dataset.state===pet.state)return;
 garden.dataset.state=pet.state;
 const sleep=pet.state==='sleeping';
 $('nap').disabled=pet.locked&&!sleep;
 $('nap').textContent=sleep?'☀ 叫醒':'☾ 睡觉';
 $('hint').textContent=sleep?'轻轻摸两次，或按住叫醒我':pet.state==='tracking'?'在嘴边松手就能喂我啦':'来回摸摸头，或把草莓拖到嘴边';
 for(const btn of buttons){
  btn.disabled=pet.locked&&!(pet.state==='tracking'&&btn===feed);
  btn.classList.toggle('chosen',pet.locked&&btn.dataset.action===pet.event.action)
 }
}
const feed=buttons[2],prone=new Image();
let gesture,flight;
function mouth(){
 const p=poses.mouth.point;
 return {x:x0+p.x*scale,y:canvas.offsetTop+y0+p.y*scale}
}
function home(){
 const r=feed.querySelector('svg').getBoundingClientRect(),g=garden.getBoundingClientRect();
 return {x:r.left+r.width/2-g.left,y:r.top+r.height/2-g.top}
}
function berry(x,y,size=1,angle=0){
 if(!food){food=feed.querySelector('svg').cloneNode(true);food.id='berry';garden.append(food)}
 food.style.transform='translate('+x+'px,'+y+'px) rotate('+angle+'deg) scale('+size+')'
}
function removeBerry(){food?.remove();flight=food=null}
function fly(){
 const {from,back,at}=flight;
 const t=Math.min(1,back?(pet.time-at)/340:(pet.time-pet.event.at)*pet.event.speed/592);
 if(t>=1)return removeBerry();
 const end=back?home():mouth(),start=from||home();
 const u=Math.min(1,Math.max(0,(t-(from&&!back?.515:0))/(back?1:from?.365:.88)));
 const remain=(1-u)**2,bite=back?0:Math.max(0,(t-.61)/.39);
 berry(end.x+(start.x-end.x)*remain+(from?0:112*u*remain),end.y+(start.y-end.y)*remain,1-bite*bite*(3-2*bite),from?0:28*remain)
}
function sleepPose(ctx){
 const t=pet.time,stir=t-pet.stir;
 const lift=9-9*Math.cos(t*.00139)+(stir<900?20*Math.sin(stir*Math.PI/900):0);
 const age=t-pet.twitch;
 const twitch=age>=0&&age<850?Math.sin(age*Math.PI/425)*13:0;
 ctx.save();
 ctx.fillStyle='#85663238';ctx.beginPath();ctx.ellipse(659,1015,463,48,0,0,Math.PI*2);ctx.fill();
 // Ground-anchored breathing. Only the outer tail follows the twitch.
 const h=626+lift;
 const strip=(x,w,y)=>ctx.drawImage(prone,x,0,w,887,30+x*.71,1045-h+y,w*.71,h);
 if(!twitch)strip(0,1774,0);
 else{
  strip(0,1300,0);
  for(let x=1300;x<1540;x+=6)strip(x,7,twitch*((x-1300)/240)**2)
 }
 ctx.restore()
}
// Align eye rows before blending. Fold the lap into the pose while keeping
// the upper dome at full scale and the contact line fixed.
const layer=document.createElement('canvas'),ink=layer.getContext('2d');
function settle(k,pose){
 const xf=ctx.getTransform();
 if(layer.width!==canvas.width||layer.height!==canvas.height){
  layer.width=canvas.width;layer.height=canvas.height
 }
 function clear(){
  ink.resetTransform();ink.clearRect(0,0,layer.width,layer.height);ink.setTransform(xf)
 }
 const mix=Math.max(0,Math.min(1,(k-.62)/.19));
 const lift=595*(1-k);
 if(mix<1){
  clear();
  poses=render(ink,pet.rest,0,images,{...pose,head:{...pose.head,tilt:pose.head.tilt*(1-k)}});
  const a=poses.leftEye.point,b=poses.rightEye.point;
  const dx=(464-(a.x+b.x)/2)*k,dy=(841-(a.y+b.y)/2)*k;
  const knee=Math.round(xf.f+xf.d*640),floor=Math.round(xf.f+xf.d*1060);
  const fold=Math.round(knee+dy*xf.d);
  ctx.save();ctx.resetTransform();ctx.globalAlpha=1-mix;
  ctx.drawImage(layer,0,0,layer.width,knee,dx*xf.a,fold-knee,layer.width,knee);
  ctx.drawImage(layer,0,knee,layer.width,floor-knee,dx*xf.a,fold,layer.width,floor-fold);
  ctx.restore()
 }
 if(mix>0){
  clear();
  ink.translate(0,1045);ink.scale(1,1+lift/625);ink.translate(0,-1045);
  sleepPose(ink);
  ctx.save();ctx.resetTransform();ctx.globalAlpha=mix;ctx.globalCompositeOperation='lighter';
  ctx.drawImage(layer,0,0);ctx.restore()
 }
}
function paint(pose){
 const k=pet.down;
 if(k===1)return sleepPose(ctx);
 if(k>0)return settle(k,pose);
 ctx.save();
  poses=render(ctx,pet.rest,0,images,pose);
  if(['grumpy','upset'].includes(pet.state)){
   const angry=pet.state==='grumpy',age=pet.time-pet.event.at;
   ctx.globalAlpha=Math.min(1,age/210,(pet.event.clip.durationMs-age)/550);
   ctx.strokeStyle='#71662e';ctx.lineWidth=9;ctx.lineCap='round';
   for(const [eye,side] of [['leftEye',1],['rightEye',-1]]){
    const {x,y}=poses[eye].point,d=side*(angry?10:-10);
    ctx.beginPath();ctx.moveTo(x-24,y-60-d);ctx.quadraticCurveTo(x,y-65,x+24,y-60+d);ctx.stroke()
   }
  }
  ctx.restore();
}
function draw(dt){
 const width=canvas.clientWidth,height=canvas.clientHeight,dpr=Math.min(2,window.devicePixelRatio||1);
 if(!width||!height)return;
 const w=Math.round(width*dpr),h=Math.round(height*dpr);
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 scale=Math.min(width/1000,height/1165);
 x0=width/2-654*scale;y0=height*.88-1030*scale;
 if(y0+70*scale<0)y0=-70*scale;
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,w,h);
 ctx.setTransform(dpr*scale,0,0,dpr*scale,x0*dpr,y0*dpr);
 paint(pet.advance(dt));if(flight)fly();
 ui()
}
function tick(now){
 if(document.hidden)return;
 const elapsed=now-previous;
 if(elapsed>=1000/35){
  draw(Math.min(120,elapsed));previous=now
 }
 frame=requestAnimationFrame(tick)
}
function playback(){
 cancelAnimationFrame(frame);previous=performance.now();
 if(!document.hidden)frame=requestAnimationFrame(tick)
}
function feedback(action){
 const pt=poses[action==='feed'?'mouth':'head'].point;
 const x=x0+pt.x*scale,y=canvas.offsetTop+y0+pt.y*scale;
 spark.textContent=action==='pet'?'♥':'!';
 const left=Math.min(canvas.clientWidth-42,x+scale*342);
 Object.assign(spark.style,{left:left+'px',top:Math.max(30,y-scale*398)+'px',color:action==='pet'?'#ef786e':'#cc8432'});
 spark.animate([{opacity:0,transform:'scale(.35)'},{opacity:1,transform:'translateY(-10px) rotate(12deg)',offset:.26},
  {opacity:0,transform:'translateY(-42px) scale(.9)'}],{duration:960,easing:'ease-out'})
}
function interact(action){
 if(gesture||flight||!pet.start(action))return;
 if(action==='feed'){flight={};draw(0)}
 else{ui();feedback(action)}
}
function down(e){
 if(!poses||gesture||flight||!e.isPrimary||e.button!==0)return;
 const dragging=e.currentTarget===feed,sleep=pet.state==='sleeping';
 if(pet.locked&&(!sleep||dragging))return;
 const r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
 if(!dragging&&ctx.getImageData(Math.floor(x*canvas.width/r.width),Math.floor(y*canvas.height/r.height),1,1).data[3]<130)return;
 const head=!dragging&&!sleep&&poses.leftEye.parent.inverse().transformPoint({x:(x-x0)/scale,y:(y-y0)/scale}).y<536;
 gesture={id:e.pointerId,x:e.clientX,y:e.clientY,prev:e.clientX,dragging,head,sleep};
 e.currentTarget.setPointerCapture(e.pointerId);
 if(head||sleep)gesture.timer=setTimeout(()=>{
  if(sleep)pet.wake(true);else pet.start('petting');
  gesture.held=true
 },sleep?650:300)
}
function move(e){
 const g=gesture;if(!g||g.id!==e.pointerId)return;
 const dx=e.clientX-g.x,dy=e.clientY-g.y;
 if(!g.moved&&Math.hypot(dx,dy)<8)return;
 g.moved=true;clearTimeout(g.timer);
 if(g.dragging){
  if(pet.state!=='tracking')pet.start('tracking');
  const r=garden.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top-18,m=mouth();
  g.point={x,y};berry(x,y);
  pet.target=Math.tanh((x-m.x)/105);
  pet.near=Math.hypot(x-m.x,y-m.y)<Math.max(39,scale*120);
  pet.mood=pet.near?'啊——':'是给我的吗？'
 }else if(g.head&&(pet.state==="petting"||Math.abs(dx)>Math.abs(dy))){
  if(pet.state!=='petting')pet.start('petting');
  const r=canvas.getBoundingClientRect();
  pet.target=Math.tanh((e.clientX-r.left-r.width*.44)/80+(e.clientX-g.prev)/14);g.prev=e.clientX
 }
}
function end(e){
 const g=gesture;if(!g||g.id!==e.pointerId)return;
 const ok=e.type==='pointerup';
 if(ok)move(e);
 gesture=null;clearTimeout(g.timer);
 if(g.point){
  const success=ok&&pet.near;
  if(success)pet.start('feed');else pet.release();
  flight={from:g.point,back:!success,at:pet.time}
 }else if(pet.state==='petting')pet.release();
 else if(ok&&!g.moved&&!g.held){
  if(g.sleep)pet.wake();else interact(g.dragging?'feed':g.head?'pet':'poke')
 }
 ui()
}
function cancel(){if(gesture)end({id:gesture.id,pointerId:gesture.id})}
function reset(){
 cancel();removeBerry();spark.getAnimations().forEach(a=>a.cancel());
 pet=new Pet(defaults());draw(0);playback()
}
async function start(){
 prone.src="prone.png";await Promise.all([prone.decode(),loadFaces(images),...Object.keys(catalog).map(async id=>{
  const path=getAsset({id,variant:id}).path,img=new Image();
  img.src=path;await img.decode();images.set(path,img)
 })]);
 reset();
 buttons.forEach(btn=>btn.onclick=e=>{if(btn!==feed||!e.detail)interact(btn.dataset.action)});
 for(const el of [canvas,feed]){
  el.onpointerdown=down;el.onpointermove=move;
  el.onpointerup=el.onpointercancel=el.onlostpointercapture=end;
  el.oncontextmenu=e=>e.preventDefault()
 }
 $('nap').onclick=()=>{
  if(gesture||flight)return;
  if(pet.state==='sleeping')pet.wake(true);else pet.start('drowsy');
  ui()
 };
 window.addEventListener('blur',cancel);
 document.addEventListener('visibilitychange',cancel);
 $('reset').onclick=reset;
 document.addEventListener('visibilitychange',playback);
 new ResizeObserver(()=>draw(0)).observe(canvas)
}
start().catch(()=>{mood.textContent='加载失败，点此重试';$('bubble').onclick=()=>location.reload();$('reset').onclick=()=>location.reload()})
