import {rules,advance,care,fresh,key,parse} from './care.js?v=5';
import {catalog,getAsset,defaults} from './rig.js?v=6';
import {loadFaces} from './head.js?v=2';
import {render} from './timeline2.js?v=2';
import {Pet} from './behavior.js?v=5';

const $=id=>document.getElementById(id);
const canvas=$('pet'),ctx=canvas.getContext('2d'),images=new Map();
const buttons=[...document.querySelectorAll('[data-action]')];
const garden=$('garden'),mood=$('mood'),spark=$('spark');
let pet,poses,frame,previous,scale,x0,y0,food;
let life,stored,blocked=false,lastSync=0,tip='',nextTip=800,tipUntil=0;
const labels=['摸摸我的头试试','在头顶来回滑一滑','点草莓，或拖到我嘴边','困了可以哄我睡觉'];
function write(){
 if(blocked)return;
 try{
  if(localStorage.getItem(key)!==stored)throw Error('changed');
  const raw=JSON.stringify(life);localStorage.setItem(key,raw);stored=raw
 }catch{blocked=true;$('backup').textContent='未保存 · 请备份'}
}
function meters(){
 const {food,mood:m,energy:e,sleeping}=life,r=rules;
 for(const [id,v,label] of [
  ['food',food,food<r.empty?'肚子饿啦':food<r.hungry?'有点饿':food<r.full?'刚刚好':'吃饱啦'],
  ['moodValue',m,m<r.lonely?'想被摸摸':m>85?'好开心':'心情不错'],
  ['energy',e,sleeping?'睡觉中':e<r.tired?'有点困':e>70?'精神好':'很放松']]){
  $(id).value=v;$(id+'Label').textContent=label
 }
 feed.classList.toggle('suggest',food<r.hungry&&!sleeping);
 $('nap').classList.toggle('suggest',e<r.tired&&!sleeping)
}
function save(){meters();write()}
function sync(){
 if(!pet)return;
 advance(life);
 if(!life.sleeping&&pet.state==='sleeping'&&!gesture)pet.wake(true);
 save()
}
function notify(action){
 care(life,action);
 life.tips|=({pet:1,petting:3,feed:4,nap:8})[action]||0;
 if(life.tips>=15)$('help').textContent='看提示';
 save()
}
function stopGuide(){
 tip='';$('demo')?.remove()
}
function guide(){
 const t=pet.time;
 if(tip&&(pet.state!=='idle'||t>=tipUntil||gesture))stopGuide();
 if(life.tips>=15||tip||pet.state!=='idle'||gesture||t<nextTip||$('panel').open)return;
 const i=labels.findIndex((_,j)=>!(life.tips&(1<<j)));
 if(i===-1)return;
 tip=labels[i];tipUntil=t+3700;nextTip=t+10300;
 life.tips|=1<<i;write();if(life.tips===15)$('help').textContent='看提示';
 if((i!==1&&i!==2)||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 const el=i===1?document.createElementNS('http://www.w3.org/2000/svg','svg'):feed.querySelector('svg').cloneNode(true);
 if(i===1){
  el.setAttribute('viewBox','0 0 80 80');el.innerHTML='<use href="#caress"/>';
 }
 el.id='demo';garden.append(el);
 const p=i===1?{x:x0+scale*525,y:canvas.offsetTop+y0+scale*300}:home();
 el.style.left=p.x-31+'px';el.style.top=p.y-31+'px';
 const offsets=i===1?['-30px','33px','-30px','30px','0px']:['0 0','12px -65px','0 0'];
 el.animate(offsets.map(translate=>({translate})),{duration:2150,easing:'ease-in-out'}).onfinish=()=>el.remove()
}
function describe(){
 return pet.event?.clip?.name&&pet.state!=='idle'&&pet.state!=='calm'?({pet:'摸摸头',poke:'戳一戳',feed:'啊呜嚼草莓'})[pet.event.action]||pet.event.clip.name:
 pet.state==='sleeping'?'睡眠呼吸':pet.state==='calm'?'平复':(pet.active||[]).map(k=>pet.cues[k].clip?.name).filter(Boolean).join('、')||'自然呼吸'
}
function controls(){
 const panel=$('panel'),note=$('note');
 function info(){
  $('now').textContent='正在播放 · '+describe();
  $('clock').textContent='现实时间 '+new Date().toLocaleTimeString()+' · 累计模拟 '+Math.round(life.sim/60000)+' 分钟';
  $('identity').textContent=life.id.slice(0,8)+' · 已喂 '+life.counts.feed+' 颗草莓';
  for(const k of Object.keys(rules.initial)){
   const input=$('set'+k);
   if(document.activeElement!==input)input.value=Math.round(life[k]);
   input.nextElementSibling.value=input.value
  }
 }
 const apply=()=>{save();reset();info()};
 function setValues(values){
  sync();Object.assign(life,values);if(life.sleeping)care(life,'wake');
  apply();panel.close()
 }
 for(const k of Object.keys(rules.initial)){
  const input=$('set'+k);
  input.oninput=()=>input.nextElementSibling.value=input.value;
  input.onchange=()=>{sync();life[k]=+input.value;apply()}
 }
 for(const btn of document.querySelectorAll('[data-set]'))btn.onclick=()=>{
  const [food,mood,energy]=btn.dataset.set.split(',').map(Number);
  setValues({food,mood,energy})
 };
 function skip(minutes,reopen){
  sync();
  if(reopen)life=parse(JSON.stringify(life));
  advance(life,Date.now(),minutes*60000);
  apply();note.textContent='已模拟 '+minutes+' 分钟，刷新不会重复结算'
 }
 for(const b of document.querySelectorAll('[data-skip]'))b.onclick=()=>skip(+b.dataset.skip,false);
 $('offline').onclick=()=>skip(60,true);
 $('normal').onclick=()=>setValues(rules.initial);
 $('erase').onclick=()=>{
  if(!confirm('要清空这只小恐龙的生活记录吗？')||!confirm('确认重新开始？原有生活存档会被替换。'))return;
  life=fresh();apply();panel.close()
 };
 $('save').onclick=()=>{
  sync();const a=document.createElement('a');a.download='garden-'+life.id+'.json';
  a.href=URL.createObjectURL(new Blob([JSON.stringify(life,null,2)],{type:'application/json'}));
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
 };
 $('load').onclick=()=>$('file').click();
 $('file').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  try{
   if(f.size>64000)throw Error();
   const next=parse(await f.text());
   if(!confirm('用这份生活备份替换当前记录？'))return;
   life=advance(next);apply();note.textContent=blocked?'当前只能临时使用，请导出备份':'已恢复生活存档'
  }catch{note.textContent='存档格式不正确，保留当前记录'}
 };
 for(const [id,c] of Object.entries(pet.library))$('list').add(new Option(c.name,id));
 $('preview').onclick=()=>{
  if(life.sleeping){note.textContent='请先叫醒它';return}
  reset();pet.perform($('list').value,null,true);panel.close()
 };
 for(const id of ['backup','tools'])$(id).onclick=()=>{
  cancel();stopGuide();sync();info();note.textContent=blocked?'浏览器限制保存、存档异常或其他页面已更新，请备份并刷新。':'';
  $('debug').hidden=id!=='tools';$('files').hidden=id!=='backup';panel.showModal()
 };
 $('close').onclick=()=>panel.close();
 $('help').onclick=()=>{
  stopGuide();life.tips=life.tips>=15?0:31;nextTip=0;write();updateHelp()
 };
 function updateHelp(){$('help').textContent=life.tips>=15?'看提示':'关提示'}
 updateHelp();
 setInterval(()=>{if(!document.hidden&&panel.open)info()},500);
}
function ui(){
 guide();
 const message=tip||pet.mood;
 if(mood.textContent!==message){
  mood.textContent=message;
  $('bubble').animate([{scale:'.94'},{scale:'1'}],{duration:185,easing:'ease-out'});
 }
 if(garden.dataset.state===pet.state)return;
 garden.dataset.state=pet.state;
 const sleep=pet.state==='sleeping';
 $('nap').disabled=pet.locked&&!sleep;
 $('nap').classList.toggle('awake',sleep);
 $('napLabel').innerHTML=sleep?'叫醒它<small>轻轻唤醒它</small>':'哄它睡觉<small>让它休息一下</small>';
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
  const pout=pose.mouth.expression==='small'&&(['grumpy','upset'].includes(pet.state)||pet.state==='acting'&&['droop','hug'].includes(pet.event.id));
  poses=render(ctx,pet.rest,0,images,pout?{...pose,mouth:{...pose.mouth,opacity:0}}:pose);
  if(pout){
   const {point:{x,y},parent}=poses.mouth;
   ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(parent.b,parent.a));
   ctx.strokeStyle='#ca7048';ctx.lineWidth=9;ctx.lineCap='round';
   ctx.beginPath();ctx.moveTo(-23,4);ctx.quadraticCurveTo(-2,-10,22,4);ctx.stroke();ctx.restore()
  }
  if(['grumpy','upset'].includes(pet.state)||pet.state==='acting'&&['droop','hug'].includes(pet.event.id)){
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
 if(now-lastSync>=15000){sync();lastSync=now}
 const rate=pet.state==='sleeping'?15:pet.state==='idle'&&!pet.active?.length?21:32;
 if(elapsed>=1000/rate-1){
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
 if((!poses&&pet?.state!=='sleeping')||gesture||flight||!e.isPrimary||e.button!==0)return;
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
 pet=new Pet(defaults(),life,notify);
 $('help').textContent=life.tips>=15?'看提示':'关提示';
 if(life.sleeping){
  pet.down=1;pet.begin('sleeping','呼…呼…');pet.stir=-Infinity;pet.twitch=6500
 }else if(life.energy<rules.tired||life.food<rules.hungry)pet.nextAction=120;
 else pet.nextAction=5500;
 garden.dataset.state='';stopGuide();nextTip=pet.nextAction===120?6200:500;
 draw(0);playback()
}
async function start(){
 prone.src="prone.png";await Promise.all([prone.decode(),loadFaces(images),...Object.keys(catalog).map(async id=>{
  const path=getAsset({id,variant:id}).path,img=new Image();
  img.src=path;await img.decode();images.set(path,img)
 })]);
 try{stored=localStorage.getItem(key);life=stored===null?fresh():advance(parse(stored))}
 catch{blocked=true;life=fresh();$('backup').textContent='未保存 · 请备份'}
 save();reset();controls();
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
 document.addEventListener('visibilitychange',sync);
 window.addEventListener('pagehide',sync);
 window.addEventListener('pageshow',()=>{sync();playback()});
 document.addEventListener('visibilitychange',playback);
 new ResizeObserver(()=>draw(0)).observe(canvas)
}
start().catch(()=>{mood.textContent='加载失败，点此重试';$('bubble').onclick=()=>location.reload();$('help').onclick=()=>location.reload()})
