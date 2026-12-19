import {courses,newSchool,latestResult,learnedSkills} from './school.js?v=15';
import {bindSchool,drawClass,schoolArt} from './classroom.js?v=15.3';
import {jobs,startWork,latestWork,newWork} from './work.js?v=15';
import {drawJob,configureJobs} from './job-motion.js?v=15';
import {bindWork} from './work-ui.js?v=15.3';
import {updateName} from './names.js?v=13';
import {goods,change} from './goods.js?v=15';
import {Playground,loadToys} from './toys.js?v=13';
import {shopUI} from './shop.js?v=15.7';
import {art} from './toy-art.js?v=13';
import {babyPose,stagePose,configureStages} from './growing.js?v=13';
import {maturity,finishStage,gift,progress,stages,H,birth,tend,recap,boundary} from './stages.js?v=15';
import {hatchFrame,shell,shellText} from './shell.js?v=15';
import {foods,ids,levels,lightAt} from './menu.js?v=11';
import {icon,contact} from './treats.js?v=11';
import {rules,advance,care,fresh,key,v10,v11,v12,v09,oldKey,legacy,previousKey,parse} from './care.js?v=15';
import {catalog,getAsset,defaults} from './rig.js?v=6';
import {loadFaces} from './head.js?v=2';
import {render} from './timeline2.js?v=2';
import {Pet} from './behavior.js?v=15';

const $=id=>document.getElementById(id);
const canvas=$('pet'),ctx=canvas.getContext('2d'),images=new Map();
const buttons=[...document.querySelectorAll('[data-action]')];
const garden=$('garden'),mood=$('mood'),spark=$('spark');
let pet,poses,frame,previous,scale,x0,y0,food;
let testingEgg=false,previewSize=null,elapsedDemo=0;
function sizeNow(){
 if(previewSize==='demo')return .5-.5*Math.cos(Math.PI*Math.min(1,elapsedDemo/5500));
 return previewSize??maturity(life)
}
let life,stored,blocked=false,lastSync=0,tip='',nextTip=800,tipUntil=0;
let workUI,workTime=0,growthDuration=1800;
const labels=['摸摸我的头试试','在头顶来回滑一滑','点喂食，选一样给我尝尝','困了可以哄我睡觉'];
function write(){
 if(blocked||testingEgg)return;
 try{
  if(localStorage.getItem(key)!==stored)throw Error('changed');
  const raw=JSON.stringify(life);localStorage.setItem(key,raw);stored=raw
 }catch{blocked=true;$('backup').textContent='未保存 · 请备份'}
}
function meters(){
 light();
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
function save(){meters();write();pocket()}
let egg,autoBed=false,hiddenSince=0,dismiss;
const isEgg=()=>life.stage==='egg';
function summary(before,left){
 const reward=completionMessage(before);
 const text=reward||recap(life,before,left);
 if(!text)return;
 $('recap').textContent=text;$('recap').hidden=false;
 clearTimeout(dismiss);dismiss=setTimeout(()=>$('recap').hidden=true,5700)
}
function clock(){
 return new Date(life.last+life.sim).toLocaleTimeString('zh-CN',{hour12:false})
}
function followClock(){
 if(isEgg()||gesture||flight||pet.tray||document.hidden||$('panel').open)return;
 if(!life.sleeping&&pet.state==='sleeping')pet.wake(true);
 if(life.sleeping&&!pet.locked&&['idle','calm','acting','invite'].includes(pet.state)){
  autoBed=pet.start('drowsy')
 }
}
function badge(){
 if(!isEgg())return;
 const e=life.egg;
 main.classList.toggle('ready',!e.remaining);
 $('growth').value=1-e.remaining/stages.egg.duration;
 $('remain').textContent=egg.open?'小生命正在破壳':shellText(e);
 $('saved').textContent='孵化期 · 已加速 '+Math.round(e.bonus/H*100)/100+' 小时';
 $('quiltText').innerHTML=e.cover?'掀被子<small>透透气</small>':'盖被子<small>暖暖小窝</small>';
 $('meet').disabled=false;$('meet').textContent=egg.open?'跳过破壳演出':'陪它一起破壳'
}
function guideEgg(){
 egg.guide=egg.time;egg.nudge=-3000;egg.touch=-5000
}
function touchShell(i,act=i){
 if(!isEgg()||egg.open)return;
 advance(life);
 if(!life.egg.remaining){badge();startBirth();return}
 const left=life.egg.until[i]-life.last-life.sim;
 const add=tend(life,i);
 egg.guide=null;egg.touch=egg.time;egg.act=act;
 egg.reply=['好暖呀','咚咚，我在呢','摇呀摇，真舒服',life.egg.cover?'被窝暖暖的':'透透气呀'][i]+(add?' · 提前 '+Math.round(add/60000)+' 分钟':left>0?' · 好舒服':'');
 badge();save()
}
function startBirth(){
 if(!isEgg()||egg.open||!progress(life).ready)return;
 egg.finger=null;egg.open=true;egg.elapsed=0;
 $('recap').hidden=true;
 main.querySelector('footer').inert=true;badge()
}
function drawEgg(dt){
 if(egg.open&&!$('panel').open)egg.elapsed+=dt;
 const h=egg.elapsed,e=life.egg;
 const demo=egg.guide!==null&&!egg.open&&!egg.finger&&e.remaining&&egg.time-egg.guide<5100;
 const q=demo?(egg.time-egg.guide)/5100:0;
 const swing=Math.sin(q*Math.PI*6)*Math.sin(q*Math.PI);
 $('hand').toggleAttribute('hidden',!demo);egg.guideLean=swing*.13;
 if(demo)$('hand').style.transform='translateX('+(-36+canvas.clientWidth*.214*swing)+'px)';
 garden.dataset.state=egg.open?'hatching':'egg';
 const text=demo?(q<.5?'在蛋上左右摸一摸':'它会跟着你的手轻轻摇摆哦！'):egg.open?h<1050?'咚、咚…':h<2820?'咔嚓…再用点力！':h<4200?'让我瞧瞧…':h<5870?'原来你在这里呀！':'你好呀，我出生啦！':
  egg.time-egg.touch<2150?egg.reply:!e.remaining?'我准备好啦！':e.remaining<3*H?'快见面啦！':e.remaining<14*H?'听，蛋壳里有动静':e.cover?'暖呼呼，好舒服':'摸摸我，听听心跳';
 if(mood.textContent!==text)mood.textContent=text;
 hatchFrame(ctx,life,egg,dt,main.dataset.light==='night',t=>{
  const ease=(start,length)=>.5-.5*Math.cos(Math.PI*Math.min(1,Math.max(0,(t-start)/length)));
  const blink=Math.min(Math.abs(t-4540),Math.abs(t-6690));
  const eye=t<2930||blink<69?'closed':t<3130||blink<115?'half':t<3390||blink<155?'soft':'open';
  const look=ease(3050,620)-2*ease(3860,770)+ease(4940,690);
  const wave=Math.sin(ease(6060,1900)*Math.PI*4);
  render(ctx,pet.rest,0,images,babyPose({leftEye:{expression:eye},rightEye:{expression:eye},mouth:{expression:t<4620?'small':'open'},head:{tilt:look*5+wave*3},rightArm:{rotation:wave*13},tail:{rotation:-wave*9}},0))
 });
 if(h>=8050){
  birth(life,rules.initial,Date.now());save();reset();pet.perform('joy','你好呀，以后一起玩吧');openName(true)
 }
}
function setupEgg(){
 document.querySelectorAll('[data-tend]').forEach(el=>el.onclick=()=>{
  const i=+el.dataset.tend;touchShell(i,i===0&&Math.random()<.33?1:i)
 });
 $('meet').onclick=()=>{
  if(egg.open){egg.elapsed=8050;drawEgg(0)}
  else startBirth();
 };
 $('recap').onclick=()=>$('recap').hidden=true;
 canvas.addEventListener('pointerdown',ev=>{
  if(!isEgg()||egg.open||egg.finger||!ev.isPrimary||ev.button!==0)return;
  const r=canvas.getBoundingClientRect(),x=(ev.clientX-r.left-x0)/scale,y=(ev.clientY-r.top-y0)/scale;
  if(((x-654)/358)**2+((y-605)/420)**2>1)return;
  egg.guide=null;egg.finger={min:ev.clientX,max:ev.clientX,id:ev.pointerId,start:ev.clientX,last:ev.clientX,lean:0,lower:y>622};
  canvas.setPointerCapture(ev.pointerId)
 });
 canvas.addEventListener('pointermove',ev=>{
  const f=egg?.finger;if(!f||f.id!==ev.pointerId||egg.open)return;
  if(!f.moving&&Math.abs(ev.clientX-f.start)>6){
   f.moving=true;touchShell(0);egg.reply='好舒服，再摸摸我吧'
  }
  if(f.moving){
   f.lean=.155*Math.tanh((ev.clientX-f.last)/6+(ev.clientX-f.start)/135);
   f.min=Math.min(f.min,ev.clientX);f.max=Math.max(f.max,ev.clientX);
   if(f.max-f.min>40){
    if(!life.egg.learned){life.egg.learned=true;write()}
    if(egg.time-egg.touch>1080){egg.touch=egg.time;egg.reply='再摸一摸，好喜欢呀'}
   }
   f.last=ev.clientX
  }
 });
 for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,ev=>{
  const f=egg?.finger;if(!f||f.id!==ev.pointerId)return;
  egg.finger=null;
  if(f.moving)egg.touch=egg.time-1470;
  if(!f.moving&&event==='pointerup')touchShell(0,1)
 })
}
function completionMessage(before){
 const job=latestWork(life.work);
 const work=life.work?.done[job];
 if(work?.at>before)return jobs[job].name+'完成啦，收到 '+work.wage+' 金币';
 const lesson=latestResult(life.school);
 if(life.school?.done[lesson]?.at>before)return '我学会了'+courses[lesson].name+'！';
 return '';
}
function sync(periodic=false){
 if(!pet)return;
 const asleep=life.sleeping;
 const before=life.last+life.sim;
 advance(life);
 if(isEgg())badge();else pocket();followClock();schoolUI?.refresh();workUI?.refresh();
 const done=completionMessage(before);
 if(done){
  if(!document.hidden){
   notice(done);
   if(!life.sleeping&&!pet.locked)pet.perform('joy',done);
  }
  save();hiddenSince=life.last;
  return;
 }
 if(periodic!==true||asleep!==life.sleeping||Math.abs(life.last-hiddenSince)>=15000){save();hiddenSince=life.last}
}
function notify(action,item){
 if(action==='nap'&&autoBed){autoBed=false;return}
 const snack=action==='feed'?pet.event.snack:null;
 if(snack&&!change(life.shop,snack,'eat',life.last+life.sim))return;
 care(life,action,Date.now(),item);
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
 if(pet.tray||life.tips>=15||tip||pet.state!=='idle'||gesture||t<nextTip||$('panel').open)return;
 const i=labels.findIndex((_,j)=>!(life.tips&(1<<j)));
 if(i===-1)return;
 tip=labels[i];tipUntil=t+3700;nextTip=t+10300;
 life.tips|=1<<i;write();if(life.tips===15)$('help').textContent='看提示';
 if((i!==1&&i!==2)||matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 const el=i===1?document.createElementNS('http://www.w3.org/2000/svg','svg'):$('fruit').content.firstElementChild.cloneNode(true);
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
 return pet.event?.clip?.name&&pet.state!=='idle'&&pet.state!=='calm'?({pet:'摸摸头',poke:'戳一戳',feed:'吃'+foods[pet.item].name})[pet.event.action]||pet.event.clip.name:
 pet.state==='sleeping'?'睡眠呼吸':pet.state==='calm'?'平复':(pet.active||[]).map(k=>pet.cues[k].clip?.name).filter(Boolean).join('、')||'自然呼吸'
}
function controls(){
 const panel=$('panel'),note=$('note');
 let previewAt=null;
 function road(){
  const {current,next,remaining}=progress(life);
  $('coverCheck').textContent=life.egg.cover?'已盖好 · 掀开':'未盖被 · 盖好';
  const minutes=Math.ceil(remaining/60000);
  const duration=[Math.floor(minutes/1440)+' 天',Math.floor(minutes%1440/60)+' 小时',minutes%60+' 分钟'].filter(x=>!x.startsWith('0 ')).join(' ');
  $('roadTitle').textContent=current.name+(next?'　→　'+next.name+(next.enabled?'':'（预留）'):'');
  $('almost').hidden=$('showGrowth').hidden=current.id==='middle';
  $('distance').textContent=isEgg()?(life.egg.cover?'被窝暖暖的':'被子已掀开')+' · '+shellText(life.egg):
   current.id==='middle'?'幼年中期 · 后续阶段未开放':(minutes?'距下一次长大还有 '+duration:'已准备好，回到花园点「长大啦」')+
   (maturity(life)<1?' · 出生前三天慢慢长大':' · 标准体型');
  if(previewAt!==null){
   const virtual={...life,age:current.duration-Math.max(0,previewAt-Date.now())};
   const left=progress(virtual).remaining;
   $('keepsake').hidden=false;
   $('keepsake').textContent=left?'模拟中 · 还差 '+Math.ceil(left/60000)+' 分钟就要长大啦':(current.id==='young'?'成长纪念预览 · 我可以去上学啦！':'成长纪念预览 · 我的第一份零花钱，500 金币！');
  }
 }
 $('almost').onclick=()=>{previewAt=Date.now()+600000;road()};
 $('showGrowth').onclick=()=>{previewAt=Date.now();road()};
 $('teachEgg').onclick=()=>{panel.close();guideEgg()};
 $('tapEgg').onclick=()=>{panel.close();touchShell(0,1)};
 $('oldTest').onclick=()=>{
  $('eggReport').textContent='旧档已领 0、1、2 次，分别剩 '+[0,1,2].map(n=>{
   const a=fresh();a.version=4;a.egg.visits=[+(n>0),+(n>1),0,0];
   return (2-parse(JSON.stringify(a)).egg.credits)*1.5
  }).join('、')+' 小时'
 };
 $('coolTest').onclick=()=>{
  const a=fresh();const first=tend(a,0),again=tend(a,0);advance(a,a.last+2*H);
  $('eggReport').textContent='临时蛋 · 首次 / 立即 / 两小时后加速 '+[first,again,tend(a,0)].map(t=>t/H).join(' / ')+' 小时'
 };
 $('teachShop').onclick=()=>{if(life.shop){panel.close();shopHelp()}else note.textContent='先点临时进入幼年期'};
 for(const id of ['junior','setBudget','tryAll'])$(id).onclick=()=>{
  $('giftTest').click();finishStage(life,'grow');
  if(id==='setBudget')life.shop.balance=Math.max(0,Math.min(9999,Math.floor(+$('budget').value||0)));
  if(id==='tryAll')for(const key of Object.keys(goods))change(life.shop,key,'buy',life.last+life.sim);
  reset();notice('临时试玩 · 不影响原宠物')
 };
 $('strokeTest').onclick=()=>{panel.close();touchShell(0)};
 for(const [id,value] of [['tiny',0],['standard',1],['sizeDemo','demo']]){
  $(id).onclick=()=>{
   previewSize=value;elapsedDemo=0;panel.close();
   $('recap').hidden=true;$('endSize').hidden=false;clearTimeout(dismiss);
   $('endSize').onclick=()=>{previewSize=null;$('endSize').hidden=true}
  }
 }
 $('giftTest').onclick=()=>{
  sync();testingEgg=true;life=structuredClone(life);
  life.stage='newborn';life.shop=null;life.school=newSchool();life.age=stages.newborn.duration;life.sleeping=life.nightRest=false;
  $('returnPet').hidden=false;$('returnPet').textContent='退出试玩';$('ver').hidden=$('backup').hidden=true;
  panel.close();reset()
 };
 function schoolTrial(confirmGrowth){
  $('giftTest').click();finishStage(life,'grow');life.age=stages.young.duration;
  if(confirmGrowth)finishStage(life,'school');
  reset();notice('临时试玩 · 不影响原宠物');
 }
 $('trialMiddle').onclick=()=>schoolTrial(true);
 $('trialSchoolGrowth').onclick=()=>schoolTrial(false);
 $('trialLessons').onclick=()=>{if(life.stage!=='middle')schoolTrial(true);openSchool()};
 $('trialSchoolHelp').onclick=()=>{if(life.stage!=='middle')schoolTrial(true);openSchool(true)};
 function studyCopy(){
  if(!life.school.active){note.textContent='请先开始一门课';return false}
  if(!testingEgg){life=structuredClone(life);pet.life=life;testingEgg=true;$('returnPet').hidden=false;$('returnPet').textContent='退出试玩'}
  return true;
 }
 $('trialProgress').onclick=()=>{
  if(studyCopy()){const a=life.school.active;a.elapsed=Math.min(a.duration-1,Math.max(0,Math.round((+$('trialMinutes').value||0)*60000)));apply()}
 };
 $('trialFinish').onclick=()=>{
  if(studyCopy()){const a=life.school.active;a.manual=false;skip(2*1440,true);openSchool()}
 };
 $('trialLong').onclick=()=>{if(studyCopy())skip(365*1440,true)};
 $('trialBack').onclick=()=>{if(studyCopy()){advance(life,life.last-H);note.textContent='模拟时钟倒退，学习进度不变'}};
 $('trialResult').onclick=()=>{classTime=0;openSchool()};
 function workTrial(){
  sync();testingEgg=true;life=structuredClone(life);life.stage='newborn';life.shop=null;life.school=newSchool();life.work=newWork();life.age=stages.newborn.duration;life.sleeping=false;life.nightRest=false;
  finishStage(life,'grow');life.age=stages.young.duration;finishStage(life,'school');life.age=stages.middle.duration;finishStage(life,'work');
  $('returnPet').hidden=false;$('returnPet').textContent='退出试玩';reset();notice('临时试玩 · 不影响原宠物')
 }
 $('trialLate').onclick=workTrial;
 $('trialWork').onclick=()=>{if(life.stage!=='late')workTrial();openWork()};
 $('trialFinishWork').onclick=()=>{if(life.stage!=='late')workTrial();if(!life.work.active){startWork(life,'garden')}life.work.active.elapsed=life.work.active.duration-1;advance(life,life.last+60000);apply();openWork()};
 $('trialWorkProgress').onclick=()=>{if(life.stage!=='late')workTrial();if(!life.work.active)startWork(life,'garden');life.work.active.elapsed=Math.min(life.work.active.duration-1,Math.max(0,(+$('trialMinutes').value||0)*60000));apply();openWork()};
 $('bananaTest').onclick=()=>{$('dish').value='banana';$('quick').click()};
 $('coverCheck').onclick=()=>{life.egg.cover=!life.egg.cover;apply();panel.close()};
 $('ledger').onclick=()=>{
  const output=$('ledgerRows');
  if(!output.hidden){output.hidden=true;output.textContent='';return}
  output.textContent=(life.shop?.log||[]).map(row=>{
   const name=goods[row.source]?.name||jobs[row.source.slice(5)]?.name||'成长礼物';
   return new Date(row.time).toLocaleString('zh-CN')+' · '+name+' · '+row.amount+' 金币'
  }).join('\n');
  output.hidden=false;
 };
 function info(){
  road();
  $('schedule').textContent=(testingEgg?'临时试玩 · 不写入存档 · ':'')+(isEgg()?'孵化期 · '+shellText(life.egg):stages[life.stage].name+' · '+(life.sleeping?'睡眠':'清醒')+' · 作息 20:00–07:00')+' · 作息钟 '+clock();
  $('now').textContent='正在播放 · '+describe();
  $('clock').textContent='现实时间 '+new Date().toLocaleTimeString()+' · 累计模拟 '+Math.round(life.sim/60000)+' 分钟';
  $('identity').textContent=life.id.slice(0,8)+' · 已喂 '+life.counts.feed+' 次';
  for(const k of Object.keys(rules.initial)){
   const input=$('set'+k);
   if(document.activeElement!==input)input.value=Math.round(life[k]);
   input.nextElementSibling.value=input.value
  }
 }
 const apply=()=>{save();reset();info()};
 function remaining(ms){
  if(!isEgg())return;
  sync();life.egg.remaining=Math.min(ms,stages.egg.duration-life.egg.bonus);
  apply();panel.close()
 }
 $('setLeft').onclick=()=>{
  const n=$('left').valueAsNumber;
  if(Number.isFinite(n)&&n>=0&&n<=48)remaining(Math.round(n*H))
 };
 $('replay').onclick=()=>{$('trial').onclick();$('hatch').click()};
 $('trial').onclick=()=>{
  previewAt=null;$('keepsake').hidden=true;
  sync();testingEgg=true;life=fresh();$('recap').hidden=true;
  $('returnPet').hidden=false;$('ver').hidden=true;$('trial').hidden=true;$('backup').hidden=true;
  apply();panel.close()
 };
 $('panel').addEventListener('close',()=>{if(!$('school').open&&!$('store').open)chooseNav(0)});
 $('returnPet').onclick=()=>location.reload();
 $('near').onclick=()=>remaining(8*60000);
 $('hatch').onclick=()=>{remaining(0);startBirth()};
 function beforeBoundary(hour){
  if(isEgg())return;
  sync();const t=life.last+life.sim,at=boundary(t+5000,hour)-5000;
  advance(life,Date.now(),at-t);
  life.sleeping=life.nightRest=hour===7;
  if(life.sleeping)life.since=at-8*H;
  apply();panel.close()
 }
 $('bedtime').onclick=()=>beforeBoundary(stages.newborn.sleep);
 $('dawn').onclick=()=>beforeBoundary(stages.newborn.wake);
 $('overnight').onclick=()=>{
  if(isEgg())return;
  sync();const t=life.last+life.sim;
  const bed=boundary(t,stages.newborn.sleep),end=boundary(bed,stages.newborn.wake)+60000;
  advance(life,Date.now(),end-t);apply();panel.close();summary(t,0)
 };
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
  const before=life.last+life.sim,left=life.egg.remaining;
  advance(life,Date.now(),minutes*60000);
  summary(before,left);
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
  a.href=URL.createObjectURL(new Blob([JSON.stringify(life)],{type:'application/json'}));
  a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)
 };
 $('load').onclick=()=>$('file').click();
 $('file').onchange=async e=>{
  const f=e.target.files[0];e.target.value='';if(!f)return;
  try{
   if(f.size>8*1024*1024){note.textContent='备份超过 8 MB，请保留原文件';return}
   const next=parse(await f.text());
   if(!confirm('用这份生活备份替换当前记录？'))return;
   const before=next.last+next.sim,left=next.egg.remaining;life=advance(next);apply();summary(before,left);note.textContent=blocked?'当前只能临时使用，请导出备份':'已恢复生活存档'
  }catch{note.textContent='存档格式不正确，保留当前记录'}
 };
 for(const [id,c] of Object.entries(pet.library))$('list').add(new Option(c.name,id));
 $('preview').onclick=()=>{
  if(life.sleeping){note.textContent='请先叫醒它';return}
  reset();pet.perform($('list').value,null,true);panel.close()
 };
 for(const id of ['settings','backup','tools','diary'])$(id).onclick=()=>{
  closePages();if(id==='diary')chooseNav(3);previewAt=null;$('keepsake').hidden=true;cancel();stopGuide();sync();info();note.textContent=blocked?'浏览器限制保存、存档异常或其他页面已更新，请备份并刷新。':'';
  $('book').hidden=id!=='diary';if(id==='diary')diary();
  $('phase').value=life.scene;$('dish').onchange();
  $('preferences').hidden=id!=='settings';
  $('debug').hidden=id!=='tools';$('files').hidden=id!=='backup';panel.show()
 };
 $('close').onclick=()=>panel.close();
 $('showFiles').onclick=()=> $('backup').click();
 $('tools').hidden=!new URLSearchParams(location.search).has('dev');
 $('help').onclick=()=>{
  if(isEgg()){if(!egg.open)guideEgg();return}
  if(life.shop){shopHelp();return}
  stopGuide();life.tips=life.tips>=15?0:31;nextTip=0;write();updateHelp()
 };
 function updateHelp(){$('help').textContent=isEgg()||life.shop||life.tips>=15?'看提示':'关提示'}
 updateHelp();
 setInterval(()=>{if(!document.hidden&&panel.open)info()},500);
}
function ui(){
 scene();guide();
 const message=tip||pet.mood;
 if(mood.textContent!==message){
  mood.textContent=message;
  $('bubble').animate([{scale:'.94'},{scale:'1'}],{duration:185,easing:'ease-out'});
 }
 if(garden.dataset.state===pet.state)return;
 garden.dataset.state=pet.state;
 const sleep=pet.state==='sleeping';
 $('sleepQuilt').hidden=!sleep;
 $('sleepQuilt').textContent=life.sleepQuilt?'掀被子':'盖被子';
 $('nap').disabled=pet.locked&&!sleep;
 $('nap').classList.toggle('awake',sleep);
 $('napLabel').innerHTML=sleep?'叫醒它<small>轻轻唤醒它</small>':'去睡觉<small>让它休息一下</small>';
 $('hint').textContent=sleep?'轻摸睡着的小恐龙，连戳两次可以唤醒':pet.state==='tracking'?'在嘴边松手就能喂我啦':'来回摸摸头，或把草莓拖到嘴边';
 for(const btn of buttons){
  btn.disabled=false;
  btn.classList.toggle('chosen',pet.locked&&btn.dataset.action===pet.event.action)
 }
}
const feed=buttons[2],prone=new Image();
let gesture,flight;
const tray=$('tray'),main=document.querySelector('main');
let activeIcon,visitor;
function light(){
 main.dataset.light=life.scene==='auto'?lightAt(new Date(life.last+life.sim).getHours()):life.scene
}
function showTray(open){
 pet.tray=open;tray.hidden=!open;
 document.querySelector('.buttons').inert=open;
 if(open){
  stopGuide();life.traySeen=true;write();
  pet.perform('choose',life.food<rules.hungry?'小肚子在等呢':'今天吃什么呀？')
 }
}
function select(id,button){
 pet.item=id;activeIcon=button
}
function approach(from){
 const start=from||home();
 flight={from,start};showTray(false);draw(0)
}
function diary(){
 const s=life,day=t=>new Date(t).toLocaleDateString('zh-CN');
 const first=s.shop?.log.find(row=>row.amount<0);
 const wage=s.shop?.log.find(row=>row.source.startsWith('work:'));
 const events=[];
 if(s.born)events.push([s.born,'第一次见面']);
 if(first)events.push([first.time,'第一次购物 · '+goods[first.source].name]);
 if(s.school.first!==null)events.push([s.school.first,'第一次上课']);
 if(wage)events.push([wage.time,'第一次赚钱 · '+wage.amount+' 金币']);
 const giftRow=s.shop?.log.find(row=>row.source==='gift');
 if(giftRow)events.push([giftRow.time,'长成幼年早期']);
 if(s.school.grown!=null)events.push([s.school.grown,'长成幼年中期']);
 if(s.work.grown!=null)events.push([s.work.grown,'长成幼年后期']);
 const completed=Object.values(s.school.done);
 if(completed.length===Object.keys(courses).length){
  events.push([Math.max(...completed.map(record=>record.at)),'五门课都学会了']);
 }
 const elapsedStages=['newborn','young','middle','late'];
 const earlier=elapsedStages.slice(0,Math.max(0,elapsedStages.indexOf(s.stage)));
 const age=s.age+earlier.reduce((total,id)=>total+stages[id].duration,0);
 const days=s.born?Math.floor(age/(24*H)):0;
 const favorite=ids.reduce((best,id)=>s.meals[id]>(best?s.meals[best]:0)?id:best,null);
 const summary=$('memory');
 summary.replaceChildren();
 const title=document.createElement('strong');
 title.textContent=s.born?'已陪伴 '+days+' 天 · '+stages[s.stage].name:'我们还在等它破壳';
 summary.append(title);
 if(days>=30){
  const month=document.createElement('p');
  month.textContent='满月纪念 · 我们一起度过了 30 天';
  summary.append(month);
 }
 const list=document.createElement('ul');
 for(const [time,message] of events.sort((a,b)=>a[0]-b[0])){
  const row=document.createElement('li');row.textContent=day(time)+' · '+message;list.append(row)
 }
 summary.append(list);
 const notes=[];
 if(favorite)notes.push('最常吃 '+foods[favorite].name);
 const toy=Object.entries(s.shop?.playCounts||{}).sort((a,b)=>b[1]-a[1])[0]?.[0];
 if(toy)notes.push('最常玩 '+goods[toy].name);
 else if(s.shop?.played)notes.push('第一次一起玩 '+goods[s.shop.played.id].name);
 if(notes.length){
  const text=document.createElement('p');text.textContent=notes.join(' · ');summary.append(text)
 }
}
const yard=new Playground(),sample=new Playground();
const defaultWheel={stopped:false,angle:0};
let view=null,dragToy=null,nextVisit=18000,pillowAway=false,pillowStart=0,pillowTaps=0,pillowWindow=0,pillowBusy=false;
function openName(first=false){
 if(isEgg()||first&&life.name||!first&&!life.shop?.cards)return;
 const dlg=$('nameDialog'),input=$('petName'),error=$('nameError');
 $('nameTitle').textContent=first?'第一次取名 · 免费':'当前名字 · '+life.name;
 input.value=life.name||'';error.textContent='';
 $('nameCancel').onclick=()=>dlg.close();
 $('nameForm').onsubmit=e=>{
  e.preventDefault();
  if(!dlg.open)return;
  sync();const before=life,copy=structuredClone(life);
  const result=updateName(copy,input.value,life.last+life.sim);
  if(result!=='saved'){error.textContent=({invalid:'请输入 1～12 个可见字符',same:'新名字与当前名字相同',empty:'没有可用的改名卡'})[result];return}
  life=copy;write();
  if(blocked&&!testingEgg){life=before;error.textContent='未保存，请刷新后重试';return}
  pet.life=life;dlg.close();$('store').close();pocket();notice('以后我就叫'+life.name+'啦！',true);
 };
 if(!dlg.open)dlg.showModal();
}
function pocket(){
 $('petTitle').textContent=life.name?life.name+'的花园':'小恐龙的花园';
 $('firstName').hidden=isEgg()||!!life.name;
 $('firstName').onclick=()=>openName(true);
 const young=Boolean(life.shop);
 const ready=progress(life).ready;
 const stage=stages[life.stage];
 const offer=ready&&!isEgg()&&dismissedGrowth!==stage.event;
 $('growthOffer').hidden=!offer;
 $('growNow').textContent=growthCopy[stage.event]||''; $('pocket').hidden=isEgg()||life.stage==='late'||!ready;
 $('pocket').textContent=life.stage==='middle'?'我长大啦 · 可以开始工作了':young?'我长大啦 · 可以上学了':'我长大啦 · 打开商店';
 main.classList.toggle('young',young);
 document.body.classList.toggle('lifeNav',!isEgg());
 $('dock').hidden=isEgg();$('coins').hidden=!young;
 const nav=$('dock').children;
 if(nav.length===4){
  nav[1].hidden=!(young||ready&&!isEgg());
  nav[2].hidden=!['middle','late'].includes(life.stage);
  nav[3].hidden=isEgg();
 }
 $('schoolToWork').hidden=life.stage!=='late';
 const a=life.school.active,work=life.work?.active,status=$('studyStatus');
 const task=a||work;
 status.hidden=!task;
 if(task){
  const label=a?courses[a.id].name:jobs[work.id].name;
  const remaining=Math.ceil((task.duration-task.elapsed)/60000);
  const mode=task.manual?'已暂停':life.sleeping?'休息中':'进行中';
  status.textContent=label+' · '+mode+' · 剩 '+remaining+' 分钟';
 }
 const workAway=!!life.work?.active&&!life.work.active.manual&&!life.sleeping;
 const away=!!a&&!a.manual&&!life.sleeping;
 garden.classList.toggle('atSchool',away);
 main.querySelector('.controls').classList.toggle('studying',away||workAway);
 if(young&&$('coins').dataset.balance!==String(life.shop.balance)){
  $('coins').dataset.balance=life.shop.balance;$('coins').innerHTML=art.coin+life.shop.balance
 }
}
function notice(text,celebrate=false){
 const banner=$('recap');
 banner.classList.remove('celebrate');
 if(celebrate&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
  void banner.offsetWidth;
  banner.classList.add('celebrate');
 }
 clearTimeout(dismiss);$('recap').textContent=text;$('recap').hidden=false;
 dismiss=setTimeout(()=>$('recap').hidden=true,3900)
}
function shopHelp(){
 const w=life.shop;
 notice(!w.learned?Object.keys(w.owned).length?'打开背包，选一件放进花园吧':'点下方小铺，先看看喜欢哪一件':'从背包换玩具，回花园点它玩')
}
function commit(id,op){
 const before=life.shop;
 const next=structuredClone(before);
 if(!change(next,id,op,life.last+life.sim))return false;
 if(op==='put')next.learned=true;
 life.shop=next;write();
 if(blocked&&!testingEgg){life.shop=before;return false}
 pocket();
 if(op!=='buy'){yard.start('',pet.time);if(op==='put'&&goods[id].action&&id!=='wheel'&&!pet.locked)playItem(id,false)}
 return true
}
function serveSnack(id){
 if(!life.shop?.snacks?.[id]){notice('这种点心已经吃完啦');return}
 closePages();
 wakeFor(()=>{
  if(flight||gesture||pet.locked){notice('等它吃完这一口');return}
  select(goods[id].food,feed);
  if(!pet.start('feed'))return;
  pet.event.snack=id;
  pet.mood='啊呜，'+goods[id].name;
  approach(null)
 })
}
function rememberPlay(id){
 const wallet=life.shop;
 wallet.played??={id,time:life.last+life.sim};
 const counts=wallet.playCounts??={};
 counts[id]=(counts[id]??0)+1;
 write()
}
function playItem(id,byHand=true,x){
 if(!life.shop||pet.locked||pet.tray||life.sleeping||id==='pillow')return;
 const it=goods[id];if(!it||life.shop.slots[it.slot]!==id)return;
 if(byHand){
  yard.start(id,pet.time,x,true);
  rememberPlay(id)
  return;
 }
 stopGuide();yard.start(id,pet.time,x);
 pet.perform(it.action,({bear:'小熊，抱一抱',ball:'接住啦，推给你！',bubbles:'一起戳泡泡吧',flower:'花儿在点头呢',wheel:'风车转起来啦！'})[id]);
 nextVisit=pet.time+21500+Math.random()*18000
}
function toyTouch(e,x,y){
 if(!life.shop)return false;
 const hit=yard.hit((x-x0)/scale,(y-y0)/scale);
 if(!hit)return false;
 const id=hit.id;
 if(id==='wheel'&&life.shop.slots.left==='wheel'){
  const previous=life.wheel;
  life.wheel=yard.toggleWheel(previous??defaultWheel,performance.now());write();
  if(blocked&&!testingEgg)life.wheel=previous;
  return true;
 }
 if(id==='pillow'&&life.sleeping){
  if(pillowBusy)return true;
  const now=performance.now();if(now-pillowWindow>30000)pillowTaps=0;pillowWindow=now;pillowTaps++;pillowAway=true;pillowStart=now;pillowBusy=true;pet.twitch=pet.time;notice(pillowTaps>=3?'它醒来啦':'它在找自己的枕头');
  const actor=pet;
  setTimeout(()=>{if(pet!==actor)return;pillowAway=false;pillowBusy=false;if(pillowTaps>=3){actor.wake(true);pillowTaps=0}},pillowTaps>=3?2400:1800);return true;
 }
 if(garden.classList.contains('atSchool')||pet.locked||pet.tray)return false;
 if(id==='bubble'){
  yard.popped.add(hit.index);
  // Bubble feedback stays with the object.
  rememberPlay('bubbles')
 }else if(id==='ball'){
  dragToy=e.pointerId;canvas.setPointerCapture(dragToy);yard.drag=hit.x
 }else playItem(id);
 return true
}
function preview(id,el){
 view=id?{id,el,t:0}:null;
 sample.start(id,0)
 if(view)drawPreview(0)
}
function drawWear(ctx,rig,slots){
 if(!rig)return;
 const brow=rig.rightEye?.point,neck=rig.mouth?.point;
 if(!brow||!neck)return;
 const paint=(id,x,y,angle)=>{
  if(!id)return;
  ctx.save();
  ctx.translate(x,y);ctx.rotate(angle*Math.PI/180);
  ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='152px "Segoe UI Emoji",sans-serif';
  ctx.fillText(goods[id].symbol,0,0);
  ctx.restore()
 };
 const angle=rig.head?.angle||0;
 paint(slots.headwear,brow.x-30,brow.y-(slots.headwear==='hat'?354:282),angle);
 paint(slots.neckwear,neck.x-30,neck.y+129,angle*.5)
}
function drawRestFurniture(ctx,slots,cover=false,foreground=false){
 ctx.save();
 if(!foreground&&slots.lamp){
  const glow=ctx.createRadialGradient(1040,555,20,1040,555,330);
  glow.addColorStop(0,'#ffd887b0');glow.addColorStop(1,'#ffcf7900');
  ctx.fillStyle=glow;ctx.fillRect(710,225,660,660);
  ctx.fillStyle='#ad734b';ctx.fillRect(1026,590,28,225);
  ctx.beginPath();ctx.ellipse(1040,819,78,22,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#ffe495';ctx.strokeStyle='#ad734b';ctx.lineWidth=7;
  ctx.beginPath();ctx.moveTo(982,530);ctx.lineTo(1098,530);ctx.lineTo(1132,615);
  ctx.lineTo(948,615);ctx.closePath();ctx.fill();ctx.stroke();
 }
 if(!foreground&&slots.nest){
  ctx.beginPath();ctx.ellipse(648,984,532,126,0,0,Math.PI*2);
  ctx.fillStyle='#bc907e';ctx.fill();ctx.strokeStyle='#936957';ctx.lineWidth=10;ctx.stroke();
  ctx.beginPath();ctx.ellipse(650,965,469,88,0,0,Math.PI*2);
  ctx.fillStyle='#f4d9a9';ctx.fill();
 }
 if(foreground&&cover){
  ctx.fillStyle=slots.blanket?'#9acaa7':'#e4b991';
  ctx.strokeStyle=slots.blanket?'#588972':'#aa745b';ctx.lineWidth=7;
  ctx.beginPath();ctx.moveTo(410,863);ctx.quadraticCurveTo(684,770,1001,890);
  ctx.quadraticCurveTo(1106,945,1048,1020);ctx.quadraticCurveTo(779,1064,426,1002);
  ctx.quadraticCurveTo(380,960,410,863);ctx.fill();ctx.stroke();
  ctx.strokeStyle='#fff0cc';ctx.beginPath();ctx.moveTo(408,906);ctx.quadraticCurveTo(722,840,1038,932);ctx.stroke();
 }
 ctx.restore()
}
function drawPreview(dt){
 if(!view)return;
 const {el,id}=view;
 view.t+=dt;
 const t=view.t%4850;
 if(t<dt)sample.start(id,0);
 const c=el.getContext('2d');
 c.resetTransform();c.clearRect(0,0,720,540);c.setTransform(.46,0,0,.46,59,6);
 const slot=goods[id].slot,bed=['bed','lamp','nest','blanket'].includes(slot);
 let result;
 if(bed){
  c.drawImage($('nest'),70,772,1170,400);
  drawRestFurniture(c,{[slot]:id});
  const h=635+6*Math.sin(t/650);c.drawImage(prone,30,1045-h,1094,h);
  drawRestFurniture(c,{[slot]:id},slot==='blanket',true)
 }else result=render(c,pet.rest,0,images,sample.pose({root:{scaleY:1+.008*Math.sin(t/500)}},t));
 if(goods[id].type==='装扮')drawWear(c,result,{[slot]:id});
 else sample.draw(c,{[slot]:id},t,result,images,bed)
}
let schoolUI,classView,classTime=0,classStill;
const props=Object.fromEntries(Object.keys(courses).map(id=>{
 const img=new Image();img.src='data:image/svg+xml,'+encodeURIComponent(schoolArt(id).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '));return [id,img]
}));
function chooseNav(index){
 [...$('dock').children].forEach((b,i)=>i===index?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
}
function closePages(){
 for(const id of ['store','school','work','panel'])if($(id).open)$(id).close();
 chooseNav(0);classView=null;classStill=null;
}
function mutateSchool(update){
 sync();
 const copy=structuredClone(life);
 if(!update(copy))return false;
 const prior=life;life=copy;write();
 if(blocked&&!testingEgg){life=prior;return false}
 pet.life=life;pocket();return true;
}
const growthCopy={grow:'我长大了一点啦！',school:'我可以去上学啦！',work:'现在我也能自己赚钱啦！'};
let dismissedGrowth=null;
function offerGrowth(){
 sync();
 const {current,next,ready}=progress(life);
 if(!ready||current.id==='egg'||$('growthDialog').open)return;
 const dialog=$('growthDialog'),button=$('growthConfirm'),scene=$('growthScene'),ink=scene.getContext('2d');
 $('growthMessage').textContent=growthCopy[current.event];
 button.disabled=false;
 button.textContent='跳过演出，继续';
 dialog.showModal();
 const start=performance.now();
 function frame(now){
  if(!dialog.open)return;
  const t=Math.min(1,(now-start)/growthDuration);
  ink.resetTransform();ink.clearRect(0,0,scene.width,scene.height);
  ink.setTransform(.30,0,0,.30,23,16);
  render(ink,pet.rest,0,images,stagePose({head:{tilt:6*Math.sin(t*Math.PI)},rightArm:{rotation:12*Math.sin(t*Math.PI)},mouth:{expression:'smile'}},current.id,next.id,t));
  if(t<1)requestAnimationFrame(frame);else button.textContent='继续';
 }
 button.onclick=()=>{
  button.disabled=true;
  if(grow(current.event)){dismissedGrowth=null;dialog.close();pocket()}else button.textContent='继续';
 };
 requestAnimationFrame(frame);
}
function grow(event){
 if(dragToy!==null||gesture||flight)return false;
 if(!mutateSchool(s=>finishStage(s,event)))return false;
 previewSize=null;$('endSize').hidden=true;stopGuide();
 if(!life.sleeping&&!pet.locked)pet.perform('joy',event==='school'?'我长大啦！可以去上学了！':event==='work'?'我可以去打工啦！':'我长大啦！收到 '+gift+' 金币');
 notice(event==='school'?'下方出现「上学」啦':event==='work'?'下方出现「打工」啦':'收到 500 金币，商店和背包已开放');
 return true;
}
function openSchool(help=false){
 if(!['middle','late'].includes(life.stage))return;
 closePages();showTray(false);chooseNav(2);schoolUI.open(help===true)
}
function openWork(id){if(life.stage!=='late')return;closePages();showTray(false);chooseNav(2);workUI.open(id)}
function gardenControls(){
 schoolUI=bindSchool({life:()=>life,sync,mutate:mutateSchool,openJob:openWork,linkedJob:skill=>{
  const match=Object.entries(jobs).find(([,job])=>job.requires===skill);
  return match?{id:match[0],name:match[1].name}:null;
 },preview:(id,done,asleep,paused)=>{classView={id,done,asleep,paused}}});
 workUI=bindWork({life:()=>life,mutate:mutateSchool,close:closePages,notice});
 shopUI({state:()=>life.shop,name:()=>life.name,rename:()=>openName(!life.name),commit,serveSnack,preview,tip:notice,home:closePages,onNav:chooseNav,openSchool:()=>life.work?.active?openWork():openSchool(),openWork,
  beforeOpen:()=>{
   if(dragToy!==null||gesture||flight)return false;
   if(!life.shop){offerGrowth();return false;}
   for(const id of ['school','work','panel'])if($(id).open)$(id).close();
   showTray(false);classView=null;return true
  }});
 chooseNav(0);pocket();
 $('schoolHome').onclick=closePages;
 $('schoolToWork').onclick=openWork;
 $('workToSchool').onclick=()=>openSchool();
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&['school','store','work','panel'].some(id=>$(id).open))closePages();
 });
 $('studyStatus').onclick=()=>life.work?.active?openWork():openSchool();
 $('coins').setAttribute('aria-label','金币和商店');
 $('pocket').onclick=$('growNow').onclick=offerGrowth;
 for(const choice of document.querySelectorAll('[data-rig-stage]')){
  choice.onclick=()=>{
   const stage=choice.dataset.rigStage,dialog=$('growthDialog'),confirm=$('growthConfirm');
   $('panel').close();
   $('growthMessage').textContent=stages[stage].name+' · 同尺度预览';
   const ink=$('growthScene').getContext('2d');
   ink.resetTransform();ink.clearRect(0,0,440,390);ink.setTransform(.30,0,0,.30,23,16);
   render(ink,pet.rest,0,images,stagePose({},stage));
   confirm.disabled=false;confirm.onclick=()=>dialog.close();
   if(!dialog.open)dialog.showModal();
  };
 }
 $('growLater').onclick=()=>{dismissedGrowth=stages[life.stage].event;pocket()};
 $('growthClock').onclick=()=>{
  sync();const {remaining}=progress(life);
  if(remaining===null)return;
  if(!testingEgg){testingEgg=true;life=structuredClone(life);$('returnPet').hidden=false;$('returnPet').textContent='退出试玩'}
  advance(life,Date.now(),remaining+1000);
  $('panel').close();save();reset();
 };
 for(const id of ids){
  const b=document.createElement('button');b.dataset.food=id;
  b.innerHTML=icon(id)+foods[id].name;
  b.onclick=e=>{if(!e.detail&&!gesture&&!flight){select(id,b);interact('feed')}};
  $('choices').append(b);$('dish').add(new Option(foods[id].name,id))
 }
 levels.forEach((n,i)=>$('taste').add(new Option(n,i)));
 $('fold').onclick=()=>{if(!gesture&&!flight)showTray(false)};
 $('dish').onchange=()=>$('taste').value=life.tastes[$('dish').value];
 $('taste').onchange=()=>{life.tastes[$('dish').value]=+$('taste').value;write()};
 $('phase').onchange=()=>{life.scene=$('phase').value;light();write()};
 $('switchRoom').onclick=()=>{
  if(pet.locked&&!life.sleeping){$('note').textContent='等这个动作结束再切换';return}
  $('panel').close();showTray(false);$('nap').click()
 };
 for(const k of ['quick','visit'])$(k).onclick=()=>{
  if(pet.locked||flight){$('note').textContent='请先叫醒它，或等当前互动结束';return}
  $('panel').close();showTray(false);
  if(k==='quick'){select($('dish').value,feed);interact('feed')}
  else pet.perform('watch','看，小蝴蝶！')
 };
 $('check').onclick=()=>{
  $('note').textContent='格式 v'+life.version+' · '+life.id.slice(0,8)+(life.created===null?' · 创建日未知':' · 新存档')+' · 共喂食 '+life.counts.feed+' 次'
 }
}
function scene(){
 const state=pet.state;
 garden.classList.toggle('rest',['drowsy','falling','sleeping'].includes(state)||state==='waking'&&pet.time-pet.event.at<980);
 if(state==='acting'&&pet.event.id==='watch'&&visitor!==pet.event&&(!yard.id||pet.time-yard.at>4200)){
  visitor=pet.event;
  if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
   const w=canvas.clientWidth;
   $('butterfly').animate([[-.1,35],[.09,-28],[.22,-45],[.5,-52],[.76,-22],[1,18]].map(([x,y],i)=>({
    transform:'translate('+x*w+'px,'+y+'px) rotate('+(i%2?15:-12)+'deg) scaleX('+(i%2?.74:1)+')',opacity:i===0||i===5?0:1
   })),{duration:4400,easing:'ease-in-out'})
  }
 }
}
function mouth(){
 const p=poses.mouth.point;
 return {x:x0+p.x*scale,y:canvas.offsetTop+y0+p.y*scale}
}
function home(){
 const r=(activeIcon&&!activeIcon.closest('[hidden]')?activeIcon:feed).querySelector('svg').getBoundingClientRect(),g=garden.getBoundingClientRect();
 return {x:r.left+r.width/2-g.left,y:r.top+r.height/2-g.top}
}
function berry(x,y,size=1,angle=0){
 if(!food){
  const snack=pet.event?.snack;
  if(snack){
   food=document.createElement('span');
   food.className='snackArt';
   food.textContent=goods[snack].symbol;
  }else{
   const wrap=document.createElement('div');
   wrap.innerHTML=icon(pet.item,flight?.stage||0);
   food=wrap.firstElementChild;
  }
  food.id='berry';garden.append(food)
 }
 food.style.transform='translate('+x+'px,'+y+'px) rotate('+angle+'deg) scale('+size+')'
}
function removeBerry(){food?.remove();flight=food=null}
function fly(){
 const {from,back,at,start}=flight;
 if(back){
  const u=Math.min(1,(pet.time-at)/340);
  if(u===1)return removeBerry();
  const end=home();
  return berry(end.x+(from.x-end.x)*(1-u)**2,end.y+(from.y-end.y)*(1-u)**2)
 }
 const {item,at:begin,speed}=pet.event;
 const elapsed=(pet.time-begin)*speed,bites=foods[item].bites,last=bites.at(-1);
 if(elapsed>=last+(item==='milk'?350:item==='banana'?390:0))return removeBerry();
 const end=mouth();
 const smooth=v=>{const t=Math.min(1,Math.max(0,v));return t*t*(3-2*t)};
 const reach=item==='berry'?565:Math.min(624,bites[0]-95);
 const u=smooth((elapsed-(from?305:0))/(reach-(from?305:0)));
 const remain=1-u;
 let x=end.x+(start.x-end.x)*remain+(from?0:94*u*remain),y=end.y+(start.y-end.y)*remain;
 if(item==='berry'){
  const size=1-smooth((elapsed-last+262)/262);
  return berry(x,y+Math.sin(Math.PI*u)*6,size,from?0:28*remain)
 }
 if(item==='banana'&&elapsed>=last){
  const fall=smooth((elapsed-last)/390);
  if(flight.stage!==2){flight.stage=2;food?.remove();food=null}
  berry(end.x+10+fall*36,end.y+14+fall*64,1-fall*.32,fall*34);
  food.style.opacity=1-fall;return
 }
 const milk=item==='milk',stage=bites.filter(t=>elapsed>=t).length;
 const next=bites[stage]??last,prev=bites[stage-1]??0;
 const retreat=stage&&!milk?Math.sin(Math.PI*(elapsed-prev)/(next-prev))**2:0;
 const leave=item==='banana'?0:milk?smooth((elapsed-last)/350):smooth((elapsed-last+(item==='carrot'?174:281))/(item==='carrot'?174:281));
 const sip=milk?bites.reduce((v,t)=>v+smooth((elapsed-t+185)/310),0):0;
 const angle=milk?(-48-16*smooth((elapsed-480)/670)+4*Math.sin(sip*2*Math.PI)+22*leave)*u:retreat*(item==='banana'?-12:12);
 const [ax,ay]=contact[item],a=angle*Math.PI/180;
 const cuts=({apple:[[0,0],[0,11],[12,14]],banana:[[0,0],[4,14]],carrot:[[0,0],[6,6],[12,12],[18,18]]})[item];
 let cx=0,cy=0;
 if(cuts&&stage){
  const step=smooth((elapsed-prev)/162);
  cx=cuts[stage-1][0]*(1-step)+cuts[stage][0]*step;
  cy=cuts[stage-1][1]*(1-step)+cuts[stage][1]*step
 }
 const dx=(36-ax-cx)*80/72,dy=(32-ay-cy)*80/72;
 const w=(1-leave)*u;
 if(!milk&&stage!==flight.stage){
  flight.stage=stage;food?.remove();food=null
 }
 berry(x+(dx*Math.cos(a)-dy*Math.sin(a))*w+retreat*9+leave*12,
       y+(dx*Math.sin(a)+dy*Math.cos(a))*w+retreat*(item==='carrot'?10:19)+leave*(milk?34:0),1-leave,angle);
 if(milk){
  const liquid=food.querySelector('.level');
  if(!liquid)return;
  liquid.setAttribute('y',26+7.55*sip);liquid.setAttribute('height',31-7.55*sip)
 }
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
 if(k===1){
  const slots=life.shop?.slots||{};
  drawRestFurniture(ctx,slots);
  sleepPose(ctx);
  drawRestFurniture(ctx,slots,life.sleepQuilt,true);
  return;
 }
 if(k>0)return settle(k,pose);
 ctx.save();
  const drinking=pet.state==='eating'&&pet.item==='milk'&&(pet.time-pet.event.at)*pet.event.speed;
  const sip=drinking>495&&drinking<3390;
  const pout=sip||pose.mouth.expression==='small'&&(['grumpy','upset'].includes(pet.state)||pet.state==='acting'&&['droop','hug'].includes(pet.event.id));
  poses=render(ctx,pet.rest,0,images,pout?{...pose,mouth:{...pose.mouth,opacity:0}}:pose);
  drawWear(ctx,poses,life.shop?.slots||{});
  if(pout){
   const {point:{x,y},parent}=poses.mouth;
   ctx.save();ctx.translate(x,y);ctx.rotate(Math.atan2(parent.b,parent.a));
   ctx.strokeStyle='#ca7048';ctx.lineWidth=9;ctx.lineCap='round';
   if(sip){
    const tight=pose.mouth.expression==='smile';ctx.fillStyle='#ffb192';ctx.lineWidth=5;
    ctx.beginPath();ctx.ellipse(0,0,tight?13:17,tight?10:14,0,0,Math.PI*2);ctx.fill();ctx.stroke()
   }else{ctx.beginPath();ctx.moveTo(-23,4);ctx.quadraticCurveTo(-2,-10,22,4);ctx.stroke()}
   ctx.restore()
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
 if(document.hidden)return;
 const width=canvas.clientWidth,height=canvas.clientHeight,dpr=Math.min(2,window.devicePixelRatio||1);
 if(!width||!height)return;
 const w=Math.round(width*dpr),h=Math.round(height*dpr);
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 if(previewSize==='demo')elapsedDemo+=dt;
 const m=sizeNow();
 scale=Math.min(width/1000,height/1165);
 const nest=$('nest'),nestW=Math.min(width,scale*1170);
 if(nest.dataset.size!==w+','+h){
  nest.dataset.size=w+','+h;
  nest.style.width=nestW+'px';nest.style.top=(canvas.offsetTop+height*.88-nestW*.233)+'px'
 }
 if(!isEgg())scale*=.78+.22*m;
 x0=width/2-654*scale;y0=height*.88-1030*scale;
 if(y0+70*scale<0)y0=-70*scale;
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,w,h);
 ctx.setTransform(dpr*scale,0,0,dpr*scale,x0*dpr,y0*dpr);
 if(isEgg()){drawEgg(dt);return}
 followClock();
 let pose=stagePose(babyPose(pet.advance(dt),m),life.stage);
 if(garden.classList.contains('atSchool')){
  yard.draw(ctx,{left:life.shop?.slots.left},pet.time,null,images,false,life.wheel);
  ui();return;
 }
 const slots=life.shop?.slots;
 if(slots&&!pet.locked&&!pet.tray){
  if(pet.time>nextVisit&&pet.state==='idle'&&!$('panel').open){
   const opts=Object.values(slots).filter(id=>goods[id].action&&id!=='pillow'&&id!=='wheel');
   if(opts.length){
    const loved=opts.reduce((best,id)=>(life.shop.playCounts?.[id]||0)>(life.shop.playCounts?.[best]||0)?id:best,opts[0]);
    const chosen=life.shop.playCounts?.[loved]&&Math.random()<.55?loved:opts[Math.floor(Math.random()*opts.length)];
    playItem(chosen,false)
   }
   nextVisit=pet.time+28000+Math.random()*23000
  }
  pose=yard.pose(pose,pet.time)
 }
 paint(pose);
 if(slots){
  const reach=pillowAway?Math.min(1,Math.max(0,(performance.now()-pillowStart-610)/850)):null;
  if(pet.down===1)yard.draw(ctx,slots,pet.time,poses,images,true,life.wheel,reach,pet.base.layers.find(part=>part.id==='leftArm'));
  else if(!pet.down)yard.draw(ctx,pet.locked||pet.tray?{left:slots.left,right:slots.right}:slots,pet.time,poses,images,false,life.wheel);
 }
 if(flight)fly();
 ui()
}
function tick(now){
 if(document.hidden)return;
 const elapsed=now-previous;
 if(now-lastSync>=1000){sync(true);lastSync=now}
 const rate=$('school').open?(classView?.asleep?12:24):isEgg()?(egg.open||!$('hand').hasAttribute('hidden')||egg.finger||Math.abs(egg.lean)>.002||egg.time-egg.touch<1600||egg.time-egg.nudge<1300?32:9):pet.state==='sleeping'?15:pet.state==='idle'&&!pet.active?.length?21:32;
 if(elapsed>=1000/rate-1){
  if ($('work').open) {
   const work=life.work.active,id=work?.id||workUI.selection()||latestWork(life.work)||'garden';
   const context=$('workScene').getContext('2d');
   if(!life.sleeping&&!work?.manual)workTime+=Math.min(100,elapsed);
   drawJob(context,id,workTime,pose=>render(context,pet.rest,0,images,stagePose(pose,life.stage)),jobs[id].name,Boolean(!work&&life.work.done[id]));
  }else if($('school').open&&classView){
   const {id,done,asleep,paused}=classView,c=$('classScene').getContext('2d');
   const still=!asleep&&paused?id:null;
   if(still&&classStill===still){previous=now;frame=requestAnimationFrame(tick);return}
   classStill=still;
   if(!asleep&&!paused)classTime+=Math.min(100,elapsed);
   if(asleep){
    c.resetTransform();c.fillStyle='#e8dfed';c.fillRect(0,0,720,510);
    c.drawImage($('nest'),54,277,612,199);
    const breathing=3*Math.sin(classTime/900);
    c.drawImage(prone,119,149-breathing,482,279+breathing);
    c.fillStyle='#665278';c.textAlign='center';c.font='21px sans-serif';c.fillText('在睡窝休息，醒来再继续',360,92);
    classTime+=Math.min(100,elapsed);
   }else drawClass(c,id,classTime,pose=>render(c,pet.rest,0,images,stagePose(pose,life.stage)),props[id],done);
  }
  else if($('store').open)drawPreview(Math.min(120,elapsed));
  else draw(Math.min(120,elapsed));previous=now
 }
 frame=requestAnimationFrame(tick)
}
function playback(){
 garden.getAnimations({subtree:true}).forEach(a=>document.hidden?a.pause():a.play());
 cancelAnimationFrame(frame);previous=performance.now();
 if(!document.hidden)frame=requestAnimationFrame(tick)
}
function feedback(action){
 const pt=poses?.[action==='feed'?'mouth':'head']?.point;
 if(!pt)return;
 const x=x0+pt.x*scale,y=canvas.offsetTop+y0+pt.y*scale;
 spark.textContent=action==='pet'?'♥':'!';
 const left=Math.min(canvas.clientWidth-42,x+scale*342);
 Object.assign(spark.style,{left:left+'px',top:Math.max(30,y-scale*398)+'px',color:action==='pet'?'#ef786e':'#cc8432'});
 spark.animate([{opacity:0,transform:'scale(.35)'},{opacity:1,transform:'translateY(-10px) rotate(12deg)',offset:.26},
  {opacity:0,transform:'translateY(-42px) scale(.9)'}],{duration:960,easing:'ease-out'})
}
function wakeFor(action){
 if(pet.state==='sleeping'){pet.afterWake=action;pet.wake(true);return}
 if(pet.state==='waking'){pet.afterWake=action;return}
 action()
}
function sootheSleep(held=false){
 pet.stir=-Infinity;
 pet.twitch=pet.time;
 notice(held?'它舒服地蹭了蹭，继续睡着':'它闭着眼笑了笑')
}
function interact(action){
 if(pet.state==='sleeping'||pet.state==='waking'){
  if(action==='pet'&&pet.state==='sleeping'){sootheSleep();return}
  if(action==='poke'&&pet.state==='sleeping'){pet.wake();return}
  wakeFor(()=>interact(action));return;
 }
 if(garden.classList.contains('atSchool')||dragToy!==null||gesture)return;
 if(action==='play'){
  removeBerry();pet.down=0;
  const toy=life.shop?.slots.toy;
  if(toy&&!pet.locked)playItem(toy,false);
  else pet.perform('joy','来一起玩吧！');
  ui();
  return;
 }
 if(action==='pet'||action==='poke')removeBerry();
 if(!pet.start(action))return;
 if(action==='feed')approach(null);
 else{ui();feedback(action)}
}
function down(e){
 if(isEgg())return;
 if(!e.isPrimary||e.button!==0)return;
 const dragging=e.currentTarget!==canvas,sleep=pet.state==='sleeping';
 const r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
 const hit=!dragging&&yard.hit((x-x0)/scale,(y-y0)/scale);
 if(hit?.id==='wheel'&&toyTouch(e,x,y))return;
 if(garden.classList.contains('atSchool')||(!poses&&!sleep)||gesture||pet.state==='waking'||dragging&&(flight||pet.locked))return;
 if(!dragging&&toyTouch(e,x,y))return;
 if(!dragging&&ctx.getImageData(Math.floor(x*canvas.width/r.width),Math.floor(y*canvas.height/r.height),1,1).data[3]<130)return;
 const petPoint={x:(x-x0)/scale,y:(y-y0)/scale};
 // The sleeping sprite has its head on the upper-left side.
 const head=!dragging&&(sleep?petPoint.x<660&&petPoint.y<830:
  poses.leftEye.parent.inverse().transformPoint(petPoint).y<536);
 if(dragging)select(e.currentTarget.dataset.food||"berry",e.currentTarget);
 gesture={id:e.pointerId,x:e.clientX,y:e.clientY,prev:e.clientX,dragging,head,sleep};
 e.currentTarget.setPointerCapture(e.pointerId);
 if(head||sleep)gesture.timer=setTimeout(()=>{
  if(sleep)sootheSleep(true);else if(pet.start('petting'))removeBerry();
  gesture.held=true
 },sleep?650:300)
}
function move(e){
 if(dragToy!==null&&e.pointerId===dragToy){
  yard.drag=Math.max(260,Math.min(1030,(e.clientX-canvas.getBoundingClientRect().left-x0)/scale));return
 }
 const g=gesture;if(!g||g.id!==e.pointerId)return;
 const dx=e.clientX-g.x,dy=e.clientY-g.y;
 if(!g.moved&&Math.hypot(dx,dy)<8)return;
 g.moved=true;clearTimeout(g.timer);
 if(g.sleep){
  if(g.head&&!g.held){sootheSleep(true);g.held=true}
  return;
 }
 if(g.dragging){
  if(pet.state!=='tracking')pet.start('tracking');
  const r=garden.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top-18,m=mouth();
  g.point={x,y};berry(x,y);
  pet.target=Math.tanh((x-m.x)/105);
  pet.near=Math.hypot(x-m.x,y-m.y)<Math.max(39,scale*120);
  pet.mood=pet.near?(pet.item==='milk'?'来一口～':'啊——'):pet.taste===2?'最爱的'+foods[pet.item].name+'！':'是给我的吗？'
 }else if(g.head&&(pet.state==="petting"||Math.abs(dx)>Math.abs(dy))){
  if(pet.state!=='petting')pet.start('petting');
  const r=canvas.getBoundingClientRect();
  pet.target=Math.tanh((e.clientX-r.left-r.width*.44)/80+(e.clientX-g.prev)/14);g.prev=e.clientX
 }
}
function end(e){
 if(dragToy!==null&&e.pointerId===dragToy){
  dragToy=null;const x=yard.drag;yard.drag=null;if(e.type==='pointerup')playItem('ball',true,x);return
 }
 const g=gesture;if(!g||g.id!==e.pointerId)return;
 const ok=e.type==='pointerup';
 if(ok)move(e);
 gesture=null;clearTimeout(g.timer);
 if(g.point){
  const success=ok&&pet.near;
  if(success){pet.start('feed');approach(g.point)}
  else{pet.release();flight={from:g.point,back:true,at:pet.time}}
 }else if(pet.state==='petting')pet.release();
 else if(ok&&!g.moved&&!g.held){
  if(g.sleep){if(g.head)sootheSleep();else pet.wake()}else if(g.dragging&&activeIcon===feed)showTray(true);
  else interact(g.dragging?'feed':g.head?'pet':'poke')
 }
 ui()
}
function cancel(){dragToy=null;yard.drag=null;if(egg)egg.finger=null;if(gesture)end({id:gesture.id,pointerId:gesture.id})}
function reset(){
 pillowAway=pillowBusy=false;pillowWindow=pillowTaps=0;
 previewSize=null;$('endSize').hidden=true;
 cancel();removeBerry();spark.getAnimations().forEach(a=>a.cancel());
 autoBed=false;egg={guide:life.egg.learned?null:0,time:0,act:0,elapsed:0,touch:-5000,nudge:-3000,next:1100,open:false};
 main.classList.toggle('egg',isEgg());main.classList.remove('ready');
 $('panel').classList.toggle('isEgg',isEgg());
 main.querySelector('footer').inert=false;
 garden.classList.remove('rest');
 canvas.setAttribute('aria-label',isEgg()?'轻触恐龙蛋':'摸摸头或戳戳肚子');
 $('hand').setAttribute('hidden','');yard.start('',0);dragToy=null;nextVisit=18000;badge();pocket();pet=new Pet(defaults(),life,notify);showTray(false);activeIcon=feed;
 $('help').textContent=isEgg()||life.shop||life.tips>=15?'看提示':'关提示';
 if(life.sleeping){
  pet.down=1;pet.begin('sleeping','呼…呼…');pet.stir=-Infinity;pet.twitch=6500
 }else if(life.energy<rules.tired||life.food<rules.hungry)pet.nextAction=120;
 else pet.nextAction=5500;
 garden.dataset.state='';stopGuide();nextTip=pet.nextAction===120?6200:500;
 draw(0);playback()
}
async function start(){
 const movement=await fetch('./v13-motion.json?v=13').then(r=>{if(!r.ok)throw Error('movement: '+r.status);return r.json()});
 configureStages(movement.stages);configureJobs(movement.jobs);growthDuration=movement.growth.duration;
 prone.src="prone.png";await Promise.all([loadToys(),shell.decode(),prone.decode(),loadFaces(images),...Object.keys(catalog).map(async id=>{
  const path=getAsset({id,variant:id}).path,img=new Image();
  img.src=path;await img.decode();images.set(path,img)
 })]);
 try{
  stored=localStorage.getItem(key);
  const raw=stored??localStorage.getItem(v12)??localStorage.getItem(v11)??localStorage.getItem(v10)??localStorage.getItem(v09)??localStorage.getItem(oldKey)??localStorage.getItem(previousKey)??localStorage.getItem(legacy);
  life=raw===null?fresh():parse(raw);
  const before=life.last+life.sim,left=life.egg.remaining;
  advance(life);summary(before,left)
 }
 catch{blocked=true;life=fresh();$('backup').textContent='未保存 · 请备份'}
  setupEgg();save();reset();gardenControls();controls();
 buttons.forEach(btn=>btn.onclick=()=>{if(btn!==feed)interact(btn.dataset.action);else if(!gesture&&!garden.classList.contains('atSchool'))wakeFor(()=>{removeBerry();pet.down=0;showTray(true)})});
 for(const el of [canvas,...$('choices').children]){
  el.onpointerdown=down;el.onpointermove=move;
  el.onpointerup=el.onpointercancel=el.onlostpointercapture=end;
  el.oncontextmenu=e=>e.preventDefault()
 }
 $('sleepQuilt').onclick=()=>{
  if(pet.state!=='sleeping')return;
  const before=Boolean(life.sleepQuilt);
  life.sleepQuilt=!before;
  write();
  if(blocked&&!testingEgg){life.sleepQuilt=before;return}
  $('sleepQuilt').textContent=life.sleepQuilt?'掀被子':'盖被子';
  notice(life.sleepQuilt?'被窝暖暖的':'透透气，好舒服');
 };
 $('nap').onclick=()=>{
  if(dragToy!==null||gesture||flight)return;
  if(pet.state==='sleeping')pet.wake(true);else pet.start('drowsy');
  ui()
 };
 window.addEventListener('blur',cancel);
 document.addEventListener('visibilitychange',cancel);
 document.addEventListener('visibilitychange',()=>{
  const before=life.last+life.sim,left=life.egg.remaining;
  sync();if(!document.hidden)summary(before,left)
 });
 window.addEventListener('pagehide',sync);
 window.addEventListener('pageshow',()=>{sync();playback()});
 document.addEventListener('visibilitychange',playback);
 new ResizeObserver(()=>{if(!document.hidden)draw(0)}).observe(canvas)
}
start().catch(error=>{console.error('花园加载失败',error);mood.textContent='加载失败，点此重试';$('bubble').onclick=()=>location.reload();$('help').onclick=()=>location.reload()})
