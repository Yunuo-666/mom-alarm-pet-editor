import {art as careArt} from './care-art/art.js';
import {load as loadCareArt, pet as paintCareArt} from './care-art/pet.js';
import {balance,configureCare,dayKey,defaultEvents,effects,illnesses,memories,remember,updateLow,hour} from './newborn.js';
import {bindCareUI} from './care-ui.js';
import {acceptPetRules,applyPetRules,startPetStageRules,hatchNumbers} from './pet-rules.js';
import {courses,latestResult} from './school.js?v=15';
import {bindSchool,drawClass,schoolArt} from './classroom.js?v=15.3';
import {jobs,latestWork} from './work.js?v=15';
import {drawJob,configureJobs} from './job-motion.js?v=15';
import {bindWork} from './work-ui.js?v=15.3';
import {updateName} from './names.js?v=13';
import {goods,change,installContentCatalog,rewardCoin} from './goods.js?v=16.1';
import {Playground,loadToys} from './toys.js?v=16.1';
import {shopUI} from './shop.js?v=16.1';
import {art} from './toy-art.js?v=16.1';
import {pauseActivity} from './activity.js';
import {drawQuilt,quiltTravel} from './quilt.js?v=16.1';
import {drawWear,drawSleepWear} from './wear.js?v=16.1&art=34i';
import {bindTrialTools} from './trial-tools.js?v=16.1';
import {bindTrialPanel} from './trial-panel.js';
import {babyPose,stagePose,configureStages} from './growing.js?v=13&art=34i';
import {maturity,finishStage,gift,progress,stages,H,monthDuration,birth,tend,realDays,awardGrowth,boostStatus,growthCooldownUntil,shortTime} from './stages.js?v=16.1';
import {hatchFrame,shell,shellText} from './shell.js?v=16.1';
import {foods,ids,lightAt} from './menu.js?v=11';
import {icon,contact} from './treats.js?v=11';
import {rules,advance,care,parse,parseTrial} from './care.js?v=16.1';
import {readAndroid,saveAndroid,migrateNative} from './android-save.js';
import {catalog,getAsset,defaults} from './rig.js?v=6';
import {loadFaces} from './garden-mesh.js?v=6';
import {render} from './timeline2.js?v=2&art=34i';
import {eligibleEvents} from './life-events.js';
import {Pet,trialClipPose,napFold,wakeFold} from './behavior.js?v=16.1';
import {bindTrialAnimation} from './trial-animation.js';

const $=id=>document.getElementById(id);
const canvas=$('pet'),ctx=canvas.getContext('2d'),images=new Map();
const buttons=[...document.querySelectorAll('[data-action]')];
const garden=$('garden'),mood=$('mood'),spark=$('spark');
const gardenMessages=$('gardenMessages');
const reducedMotion=matchMedia('(prefers-reduced-motion:reduce)');
const stageSize={young:.89,middle:.95,late:1};
let pet,poses,frame,previous,scale,x0,y0,food;
let trialAnimation;
let testingEgg=false,trialSeed,replayGuide=false,trialPanel,trialRefresh;
const sizeNow=()=>maturity(life);
let life,blocked=false,hostPaused=false,lastSync=0,tip='',nextTip=800,tipUntil=0;
let careUI,workUI,workTime=0,growthDuration=1800;
const labels=['摸摸我的头试试','在头顶来回滑一滑','点喂食，选一样给我尝尝','困了可以哄我睡觉'];
const quiltHint='轻点被子，或向下拉开、向上盖好。';
const covered=()=>life.sleepQuilt!==false;
const clampQuilt=value=>Math.max(0,Math.min(1,value));
let quiltOpen=0,quiltGesture,quiltPath,quiltReaction=-Infinity;
const nativeTrial=()=>window.MomAlarmPetSave?.isTrialGarden?.()===true;
function write(confirmPurchase=false){
 if(blocked||testingEgg||nativeTrial()||confirmedBirth)return;
 try{
  saveAndroid(life,confirmPurchase)
 }catch{blocked=true;$('saveWarning').hidden=false}
}
function meters(){
 garden.classList.toggle('dim',life.lampOn===false);$('bed').textContent=life.sleeping?'起床':'暖窝';
 light();
 const {food,mood:m,energy:e,sleeping}=life,r=rules;
 const available=!sleeping&&!life.school.active&&!life.work.active;
 for(const [id,v,label] of [
  ['food',food,food<r.empty?'肚子饿啦':food<r.hungry?'有点饿':food<r.full?'刚刚好':'吃饱啦'],
  ['moodValue',m,m<r.lonely?'想被摸摸':m>85?'好开心':'心情不错'],
  ['energy',e,sleeping?'睡觉中':e<r.tired?'有点困':e>70?'精神好':'很放松']]){
  $(id).value=v;$(id+'Label').textContent=label
 }
 if(life.newborn){
  const clean=life.newborn.clean;
  $('clean').value=clean;
  $('cleanLabel').textContent=clean>=70?'干净':clean>=40?'略脏':clean>=20?'想洗澡':'脏兮兮';

 }
 careUI?.refresh();
 feed.classList.toggle('suggest',food<r.hungry&&available);
 $('nap').classList.toggle('suggest',e<r.tired&&available)
}
function save(){meters();write();pocket()}
let egg,confirmedBirth,hiddenSince=0,dismiss,boostTimer;
let lifePage='garden';
let lifeEvents=[],nextLifeEventPoll=0,lifeEventLine=null;
let lastRulesPoll=-Infinity;
const isEgg=()=>life.stage==='egg';
function summary(before){
 const reward=completionMessage(before);
 if(reward)notice(reward);
}
function followClock(){
 if(isEgg()||gesture||flight||pet.tray||document.hidden||$('panel').open||careUI?.busy())return;
 if(!life.sleeping&&pet.state==='sleeping')pet.wake(true);
 if(life.sleeping&&!pet.locked&&['idle','calm','acting','invite'].includes(pet.state)){
  if(pet.start('drowsy'))pet.event.automaticNap=true;
 }
}
function badge(){
 if(!isEgg())return;
 const e=life.egg;
 main.classList.toggle('ready',!e.remaining);
 $('growth').value=1-e.remaining/stages.egg.duration;
 $('remain').textContent=egg.open?'蛋壳正在打开':e.remaining?'距离孵化':'准备好破壳啦！';
 $('hatchTime').hidden=!e.remaining||egg.open;
 $('hatchTime').textContent=shortTime(e.remaining);
 $('saved').hidden=!e.bonus;
 $('savedTime').textContent=shortTime(e.bonus);
 $('quiltText').innerHTML=e.cover?'掀被子<small>透透气</small>':'盖被子<small>暖暖小窝</small>';
 $('meet').disabled=false;$('meet').textContent=egg.open?'跳过破壳演出':'准备好破壳啦！'
}
function guideEgg(){
 egg.guide=egg.time;egg.nudge=-3000;egg.touch=-5000
}
function touchShell(i,act=i){
 if(!isEgg()||egg.open)return;
 advance(life);
 if(!life.egg.remaining){badge();return}
 const left=life.egg.until[i]-life.last-life.sim;
 const add=tend(life,i);
 egg.guide=null;egg.touch=egg.time;egg.act=act;
 egg.reply=['好暖呀','咚咚，我在呢','摇呀摇，真舒服',life.egg.cover?'被窝暖暖的':'透透气呀'][i]+(add?' · 提前 '+Math.round(add/60000)+' 分钟':left>0?' · 好舒服':'');
 badge();save()
}
function startBirth(){
 if(!isEgg()||egg.open||!progress(life).ready)return;
 const eggLife=life,next=structuredClone(life);
 if(!birth(next,rules.initial,Date.now()))return;
 life=next;write();life=eggLife;
 if(blocked&&!testingEgg)return;
 confirmedBirth=next;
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
 paintEggVisual(life,egg,dt);
 if(h>=8050){
  life=confirmedBirth;confirmedBirth=null;advance(life);save();reset();pet.perform('joy','你好呀，以后一起玩吧');
  $('birthCelebrate').showModal()
 }
}
function paintEggVisual(visualLife,visualEgg,dt){
 hatchFrame(ctx,visualLife,visualEgg,dt,main.dataset.light==='night',t=>{
  const ease=(start,length)=>.5-.5*Math.cos(Math.PI*Math.min(1,Math.max(0,(t-start)/length)));
  const blink=Math.min(Math.abs(t-4540),Math.abs(t-6690));
  const eye=t<2930||blink<69?'closed':t<3130||blink<115?'half':t<3390||blink<155?'soft':'open';
  const look=ease(3050,620)-2*ease(3860,770)+ease(4940,690);
  const wave=Math.sin(ease(6060,1900)*Math.PI*4);
  render(ctx,pet.rest,0,images,babyPose({leftEye:{expression:eye},rightEye:{expression:eye},mouth:{expression:t<4620?'small':'open'},head:{tilt:look*5+wave*3},rightArm:{rotation:wave*13},tail:{rotation:-wave*9}},0))
 });
}
function setupEgg(){
 $('birthContinue').onclick=()=>$('birthCelebrate').close();
 $('birthCelebrate').addEventListener('close',()=>highlightNav(3));
 document.querySelectorAll('[data-tend]').forEach(el=>el.onclick=()=>{
  const i=+el.dataset.tend;touchShell(i,i===0&&Math.random()<.33?1:i)
 });
 $('meet').onclick=()=>{
  if(egg.open){egg.elapsed=8050;drawEgg(0)}
  else startBirth();
 };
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
 if(!pet||trialAnimation?.playing())return;
 if(periodic)pollPetRules();
 const asleep=life.sleeping;
 const newbornBefore=life.newborn;
 const healthBefore=newbornBefore?.sick;
 const checkedBefore=newbornBefore?.check;
 const before=life.last+life.sim;
 advance(life);
 if(life.sleeping&&careUI?.busy())careUI.cancel();
 if(!asleep&&life.sleeping)clearGardenGuide();
 careUI?.refresh();
 if(testingEgg&&$('panel').open)trialRefresh?.();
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
 if(periodic!==true||healthBefore!==life.newborn?.sick||checkedBefore!==life.newborn?.check||asleep!==life.sleeping||Math.abs(life.last-hiddenSince)>=15000){save();hiddenSince=life.last}
 if(periodic)pollLifeEvents();
}
function notify(action,item){
 if(action==='growth'){completeGrowth(item);return}
 if(action==='nap'&&pet.event.automaticNap)return;
 const now=Date.now();
 const alreadyAsleep=life.sleeping;
 const snack=action==='feed'?pet.event.snack:null;
 if(snack&&!change(life.shop,snack,'eat',life.last+life.sim))return;
 care(life,action,now,item);
 life.tips|=({pet:1,petting:3,feed:4,nap:8})[action]||0;
 if(life.tips>=15)$('help').textContent='播放提示';
 if((action!=='feed'&&(action!=='nap'||alreadyAsleep))||!completeGrowth(action,now))save();
}
function completeGrowth(kind,now=Date.now()){
 if(document.hidden||blocked&&!testingEgg||trialAnimation?.playing())return false;
 advance(life,now);
 const prior=structuredClone(life.growthCare);
 const amount=awardGrowth(life,kind,now);
 if(!amount)return false;
 save();
 if(blocked&&!testingEgg){life.growthCare=prior;return false}
 const badge=$('growthSpark');
 clearTimeout(boostTimer);
 badge.textContent='成长加速'+amount/60000+'分钟';
 badge.getAnimations().forEach(animation=>animation.cancel());
 badge.hidden=false;
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches)badge.animate([
  {opacity:0,translate:'0 9px'},{opacity:1,translate:'0 0',offset:.2},{opacity:1,translate:'0 0',offset:.76},{opacity:0,translate:'0 -9px'}
 ],{duration:1550});
 boostTimer=setTimeout(()=>badge.hidden=true,1550);
 return true;
}
function stopGuide(){
 tip='';replayGuide=false;
 const demo=$('demo');
 demo?.getAnimations().forEach(animation=>animation.cancel());
 demo?.remove();
}
function clearGardenGuide(){
 stopGuide();
 clearTimeout(quiltGuideTimer);
 $('quiltGuide').hidden=true;
 mood.textContent=pet.mood;
}
function gardenGuideAllowed(){
 return !life.school.active&&!life.work.active&&!life.sleeping&&lifePage==='garden'&&
  !['panel','store','school','work','growthDialog','birthCelebrate'].some(id=>$(id)?.open)&&
  !pet.tray&&!gesture&&!flight&&!pet.locked;
}
function guide(){
 const t=pet.time;
 if(!gardenGuideAllowed()||life.food<rules.empty){stopGuide();return}
 if(tip&&(!['idle','calm','invite'].includes(pet.state)||t>=tipUntil))stopGuide();
 if(tip||(!replayGuide&&(life.tips>=15||pet.state!=='idle'||t<nextTip)))return;
 const replay=replayGuide;replayGuide=false;
 const i=replay?1:labels.findIndex((_,j)=>!(life.tips&(1<<j)));
 if(i===-1)return;
 tip=labels[i];tipUntil=t+3700;nextTip=t+10300;
 if(!replay){life.tips|=1<<i;write();}if(life.tips===15)$('help').textContent='播放提示';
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
function controls(){
 const panel=$('panel'),note=$('note');
 const active=()=>testingEgg&&!hostPaused&&!blocked&&!document.hidden&&!confirmedBirth;
 let trial;
 const ensureTrial=()=>trial??=bindTrialTools({
  life:()=>life,
  enabled:true,
  active,
  mutate(update,{observe=false,reset:resetView=true,settle=true}={}){
   if(!active())return false;
   const copy=structuredClone(life);
   if(settle)advance(copy);
   const outcome=update(copy);
   if(outcome===false||!active())return false;
   life=outcome&&typeof outcome==='object'?outcome:copy;
   pet.life=life;
   clearTimeout(dismiss);$('recap').hidden=true;dismissedGrowth=null;
   if(resetView)reset();
   save();
   careUI?.refresh();schoolUI?.refresh();workUI?.refresh();
   if(observe)trialPanel.collapse();
   return true;
  },
  restore:()=>structuredClone(trialSeed),
  copyFormal:()=>{
   if(!active())throw Error('trial is closed');
   const {raw,legacy}=readAndroid();
   const source=raw===null?(legacy===null?structuredClone(trialSeed):migrateNative(legacy)):parse(raw);
   advance(source);applyPetRules(source);
   trialSeed=structuredClone(source);return source;
  },
  importTrial:raw=>{if(!active())throw Error('trial is closed');return parseTrial(raw)},
  notice:message=>{
   note.textContent=message;
   if(!panel.open&&message)notice(message);
  },
  openBath:(id,kind)=>{
   if(!active())return;trialPanel.collapse();closePages();
   careUI.openBath(id);
   if($('bathShop').open)$(kind==='quick'?'bathQuick':'bathManual').click();
  },
  cancelBath:()=>{if(active())careUI?.cancel()},
  openShop:()=>{if(active())$('coins').click()},
  playEvent:event=>{if(active()){closePages();stopGuide();showLifeEvent(event)}},
  previewEvent:event=>{if(active())trialAnimation?.previewEvent(event)},
  loadedEvents:()=>lifeEvents
 });
 trialRefresh=()=>trial?.refresh();
 trialPanel=bindTrialPanel({panel,active,onOpen:()=>{ensureTrial().refresh();trialAnimation?.refresh()},onReopen:()=>trialAnimation?.stop()});
 function exitTrial(){
  if(!testingEgg)return;
  trialAnimation?.stop();careUI?.cancel();
  // Keep both write guards up through navigation and pagehide.
  if(nativeTrial())location.assign('/pet/exit');else location.reload();
 }
 $('returnPet').onclick=$('trialExit').onclick=exitTrial;
 $('diary').onclick=()=>{
  closePages();cancel();stopGuide();sync();setLifePage('memory');diary();chooseNav(3);
 };
 $('settings').onclick=()=>{
  closePages();cancel();stopGuide();
  if(isEgg()){if(!egg.open)guideEgg();return}
  if(life.sleeping){showQuiltHelp();return}
  if(!gardenGuideAllowed())return;
   replayGuide=true;guide();ui();
 };
 window.petOpenTrial=()=>{
  window.petRequestTrial=false;
  if(blocked)return;
  if(!testingEgg){
   sync();if(blocked)return;
   trialSeed=structuredClone(life);life=structuredClone(trialSeed);
   testingEgg=true;reset();
  }
  $('debug').hidden=false;note.textContent='';trialPanel.open();
 };
 if(window.petRequestTrial)window.petOpenTrial();
}
function ui(){
 scene();guide();
 if(lifeEventLine&&(performance.now()>=lifeEventLine.until||!eventCanRead()))lifeEventLine=null;
 const illness=life.newborn?.sick;
 const message=illness&&!life.sleeping&&!careUI?.busy()&&['idle','calm','acting'].includes(pet.state)?
  (illness.plan?'熊医生说，我在慢慢恢复。':illnesses[illness.id].symptom+'，有点不舒服。'):
  lifeEventLine?.text||tip||pet.mood;
 if(mood.textContent!==message){
  mood.textContent=message;
  $('bubble').animate([{scale:'.94'},{scale:'1'}],{duration:185,easing:'ease-out'});
 }
 if(garden.dataset.state===pet.state)return;
 garden.dataset.state=pet.state;
 const sleep=pet.state==='sleeping';
 $('help').textContent='播放提示';
 if(!sleep)$('quiltGuide').hidden=true;
 canvas.tabIndex=sleep?0:-1;
 canvas.setAttribute('aria-label',sleep?'睡眠被子，点击或按确认键切换。也可以滑动被子。':'摸摸头或戳戳肚子');
 if(sleep&&!life.quiltHintSeen){life.quiltHintSeen=true;write();showQuiltHelp()}
 $('nap').disabled=pet.locked&&!sleep&&!life.school.active&&!life.work.active;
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
 feed.parentElement.inert=open;
 feed.setAttribute('aria-expanded',String(open));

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
function setLifePage(page){
 if(pet&&page!=='garden')clearGardenGuide();
 lifePage=page;
 $('gardenHome').hidden=page!=='garden';
 $('memoryPage').hidden=page!=='memory';
 $('growthPage').hidden=page!=='growth';
 document.querySelector('main').classList.toggle('journal',page!=='garden');
 if(page==='garden'){refreshPetRules();pollPetRules()}
}
function timeText(ms){
 const minutes=Math.max(0,Math.ceil(ms/60000)),days=Math.floor(minutes/1440),hours=Math.floor(minutes%1440/60);
 return (days?days+'天':'')+(hours?hours+'小时':'')+(minutes%60?minutes%60+'分钟':'');
}
function drawGrowth(){
 const {current,remaining,bonus}=progress(life);
 const duration=current.duration||1,natural=Math.min(duration,life.age);
 $('growthArea').hidden=false;
 $('growthStage').textContent=current.name;
 const month=life.born===null?null:Math.max(0,monthDuration-(life.last-life.born));
 const countdown=remaining??month;
 $('growthLabel').textContent=remaining===null?(month?'距离满月':month===0?'满月纪念':''):(remaining?'距离成长':'等你确认');
 $('growthTime').hidden=!countdown;
 $('growthTime').textContent=countdown?timeText(countdown):'';
 $('naturalBar').style.width=(current.duration===null?100:100*Math.min(natural,duration)/duration)+'%';
 $('bonusBar').style.width=100*Math.min(bonus,duration-natural)/duration+'%';
}
function displayBoost(s,kind){
 const status=boostStatus(s,kind);
 if(status==='加速已满'&&s.stage==='egg')return '本项已领完';
 if(!status||status==='可加速'||status==='加速已满'||status==='等待确认')return status==='等待确认'?'':status;
 const now=s.stage==='egg'?s.last+s.sim:s.last;let at;
 if(s.stage==='egg')at=s.egg.until[({stroke:0,rock:2,quilt:3})[kind]];
 else at=growthCooldownUntil(s,kind);
 if(!at||at<=now)return status;
 const displayAt=s.stage==='egg'?Math.ceil(at/60000)*60000:at;
 const d=new Date(displayAt),today=new Date(now),tomorrow=new Date(now);tomorrow.setDate(tomorrow.getDate()+1);
 const same=(a,b)=>a.toDateString()===b.toDateString();
 const prefix=same(d,today)?'':same(d,tomorrow)?'明日':(d.getMonth()+1)+'月'+d.getDate()+'日';
 const clock=prefix+d.toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',hour12:false});
 return clock+(s.stage==='egg'?' 后可加速':' 可加速');
}
function updateBoostLabels(){
 const ready=progress(life).ready;
 const full=isEgg()&&life.egg.bonus>=hatchNumbers(life).cap;
 $('boostSummary').hidden=ready||!full;
 if(full&&!ready)
  $('boostSummaryTitle').textContent=life.egg.bonus?'这次已提前 '+shortTime(life.egg.bonus):'这次孵化没有额外加速';
 const controls=[...buttons.map(b=>[b,b.dataset.action]),...Array.from(document.querySelectorAll('[data-tend]'),b=>[b,({0:'stroke',2:'rock',3:'quilt'})[b.dataset.tend]]),[$('nap'),'nap']];
 for(const [button,kind] of controls){
  if(!button)continue;
  let label=button.querySelector('.boostLabel');
  if(!label){label=document.createElement('span');label.className='boostLabel';button.append(label)}
  const text=ready||full||kind==='nap'&&life.sleeping?'':displayBoost(life,kind);
  label.textContent=text;label.hidden=!text;
 }
}

function diary(){
 const s=life,day=t=>new Date(t).toLocaleDateString('zh-CN');
 const first=s.shop?.log.find(row=>row.amount<0);
 const wage=s.shop?.log.find(row=>row.source.startsWith('work:'));
 const events=Array.isArray(s.legacyMemories)?s.legacyMemories.filter(row=>
  Array.isArray(row)&&Number.isSafeInteger(row[0])&&typeof row[1]==='string'):[];
 for(const [id,at] of Object.entries(s.newborn?.first??{}))events.push([at,memories[id]]);
 if(s.born)events.push([s.born,'第一次见面']);
 if(first&&(first.receipt||goods[first.source]))events.push([first.time,'第一次购物 · '+(first.receipt?.name??goods[first.source].name)]);
 if(s.school.first!==null)events.push([s.school.first,'第一次上课']);
 if(s.work.first!=null)events.push([s.work.first,'第一次打工']);
 if(wage)events.push([wage.time,'第一次工资 · '+wage.amount+' 金币']);
 const giftRow=s.shop?.log.find(row=>row.source==='growth-gift'||row.source==='gift'&&row.amount>0);
 if(giftRow)events.push([giftRow.time,'长成幼年早期']);
 if(s.school.grown!=null)events.push([s.school.grown,'长成幼年中期']);
 if(s.work.grown!=null)events.push([s.work.grown,'长成幼年后期']);
 const completed=Object.values(s.school.done);
 if(completed.length===Object.keys(courses).length){
  events.push([Math.max(...completed.map(record=>record.at)),'五门课都学会了']);
 }
 const days=realDays(s);
 const favorite=ids.reduce((best,id)=>s.meals[id]>(best?s.meals[best]:0)?id:best,null);
 const summary=$('memory');
 summary.replaceChildren();
 const title=document.createElement('strong');
 title.textContent=(s.name||'小恐龙')+' · '+(days===null?stages[s.stage].name:'陪伴 '+days+' 天 · '+stages[s.stage].name);
 title.className='memoryCover';
 summary.append(title);
 if(days>=30){
  const month=document.createElement('p');
  month.textContent='满月纪念 · 我们一起度过了 30 天';
  month.className='monthCard';
  summary.append(month);
 }
 const list=document.createElement('ul');
 events.sort((a,b)=>a[0]-b[0]);
 summary.append(list);
 const notes=[];
 if(favorite)notes.push('最常吃 '+foods[favorite].name);
 const toy=Object.entries(s.shop?.playCounts||{}).sort((a,b)=>b[1]-a[1])[0]?.[0];
 if(toy)notes.push('最常玩 '+goods[toy].name);
 else if(s.shop?.played)notes.push('第一次一起玩 '+goods[s.shop.played.id].name);
 if(notes.length){
  const text=document.createElement('p');text.textContent=notes.join(' · ');summary.append(text)
  text.className='memoryMeta';
 }
 const perPage=window.innerHeight<520?(days>=30&&notes.length?2:3):5;
 const pages=Math.max(1,Math.ceil(events.length/perPage));
 const paging=document.createElement('div');
 paging.className='memoryPaging';
 paging.innerHTML='<button>‹ 上一页</button><span></span><button>下一页 ›</button>';
 paging.hidden=pages===1;summary.append(paging);
 const [back,position,forward]=paging.children;
 let page=0;
 function renderPage(){
  list.replaceChildren(...events.slice(page*perPage,(page+1)*perPage).map(([time,message])=>{
   const item=document.createElement('li');item.textContent=day(time)+' · '+message;return item;
  }));
  back.disabled=page===0;forward.disabled=page===pages-1;position.textContent=(page+1)+' / '+pages;
 }
 back.onclick=()=>{page--;renderPage()};forward.onclick=()=>{page++;renderPage()};renderPage();
}
const yard=new Playground(),sample=new Playground();
const defaultWheel={stopped:false,angle:0};
let view=null,dragToy=null,nextVisit=18000,pillowAway=false,pillowStart=0,pillowTaps=0,pillowWindow=0,pillowBusy=false;
function openName(first=false){
 if(isEgg()||first&&life.name||!first&&!life.shop?.cards)return;
 const dlg=$('nameDialog'),input=$('petName'),error=$('nameError');
 $('nameTitle').textContent=first?'给它取个名字':'给'+life.name+'改名';
 $('nameCost').textContent=first?'第一次取名免费':'确认后将消耗 1 张改名卡';
 input.value=life.name||'';error.textContent='';
 let composing=false;
 input.oncompositionstart=()=>{composing=true};
 input.oncompositionend=()=>{composing=false};
 $('nameCancel').onclick=()=>dlg.close();
 $('nameForm').onsubmit=e=>{
  e.preventDefault();
  if(!dlg.open||composing)return;
  sync();const before=life,copy=structuredClone(life);
  const result=updateName(copy,input.value,life.last+life.sim);
  if(result!=='saved'){error.textContent=({invalid:'请输入 1～12 个可见字符',same:'新名字与当前名字相同',empty:'没有可用的改名卡'})[result];return}
  life=copy;write();
  if(blocked&&!testingEgg){life=before;error.textContent='未保存，请刷新后重试';return}
  pet.life=life;dlg.close();$('store').close();pocket();notice('以后我就叫'+life.name+'啦！',true);
 };
 if(!dlg.open)dlg.showModal();
 placeNameDialog();
 input.focus({preventScroll:true});input.select();
}
function placeNameDialog(){
 const dialog=$('nameDialog');
 if(!dialog.open)return;
 const viewport=window.visualViewport;
 const height=viewport?.height??window.innerHeight;
 const margin=Math.max(6,Math.min(height*.15,height-248));
 dialog.style.setProperty('--name-top',((viewport?.offsetTop??0)+margin)+'px');
 dialog.style.setProperty('--name-room',Math.max(0,height-margin-6)+'px');
 dialog.classList.toggle('narrowKeyboard',height<290);
}
function pocket(){
 const heading=isEgg()?'神秘的蛋':life.name||'小恐龙';
 $('petTitleName').textContent=heading;
 $('petTitleSuffix').hidden=isEgg();
 $('petTitle').setAttribute('aria-label',isEgg()?heading:heading+'的花园');
 $('firstName').hidden=isEgg()||!!life.name;
 $('petTitle').hidden=false;
 garden.setAttribute('aria-label',isEgg()?'神秘的蛋':'花园');
 $('firstName').onclick=()=>openName(true);
 $('returnPet').hidden=!testingEgg;
 main.classList.toggle('trial',testingEgg);
 drawGrowth();
 const young=!!life.shop&&!['egg','newborn'].includes(life.stage);
 const ready=progress(life).ready;
 const stage=stages[life.stage];
 const offer=ready&&!isEgg();
 $('growthOffer').hidden=!offer;
 $('growNow').textContent='我要长大啦！'; $('pocket').hidden=true;
 main.classList.toggle('young',young);
 document.body.classList.toggle('lifeNav',!isEgg());
 $('dock').hidden=isEgg();$('coins').hidden=!young;
 const nav=$('dock').children;
 if(nav.length===4){
  nav[1].hidden=!young;
  nav[2].hidden=!['middle','late'].includes(life.stage);
  nav[2].lastChild.textContent=life.stage==='late'?'学习打工':'学习';
  nav[3].hidden=isEgg();
 }
 $('schoolToWork').hidden=life.stage!=='late';
 const a=life.school.active,work=life.work.active,status=$('studyStatus');
 const task=a||work;
 $('gardenActivity').hidden=!task;
 if(task){
  const label=a?courses[a.id].name:jobs[work.id].name;
  const remaining=Math.ceil((task.duration-task.elapsed)/60000);
  status.textContent=label+' · '+(life.sleeping?'休息中':'进行中')+' · '+remaining+' 分钟';
  $('pauseActivity').textContent=a?'暂停学习':'暂停打工';
 }
 const away=!!task&&!life.sleeping;
 const wasAway=garden.classList.contains('atSchool');
 garden.classList.toggle('atSchool',away);
 if(away&&!wasAway&&pet){
  clearGardenGuide();
  showTray(false);
 }
 if(young&&$('coins').dataset.balance!==String(life.shop.balance)){
  $('coins').dataset.balance=life.shop.balance;$('coins').innerHTML=art.coin+life.shop.balance
 }
 updateBoostLabels();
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
function ordinary(text){
 stopGuide();pet.mood=text;
 if(pet.state==='sleeping')pet.sleepReplyUntil=pet.time+1500;
}
function shopHelp(){
 const w=life.shop;
 ordinary(!w.learned?Object.keys(w.owned).length?'打开小铺，选一件放进花园吧':'点下方小铺，先看看喜欢哪一件':'在小铺换玩具，回花园点它玩')
}
function commit(id,op){
 if(confirmedBirth||blocked&&!testingEgg||testingEgg&&goods[id]?.remote)return false;
 const before=life.shop;
 const next=structuredClone(before);
 if(!change(next,id,op,life.last+life.sim))return false;
 if(op==='put')next.learned=true;
 life.shop=next;write(op==='buy'&&goods[id].remote===true);
 if(blocked&&!testingEgg){life.shop=before;return false}
 pocket();
 if(op!=='buy'){yard.start('',pet.time);if(op==='put'&&goods[id].action&&id!=='wheel'&&!pet.locked)playItem(id,false)}
 return true
}
function serveSnack(id){
 if(testingEgg&&goods[id]?.remote)return;
 if(!life.shop?.snacks?.[id]){notice('这种点心已经吃完啦');return}
 closePages();
 if(!pauseForGarden())return;
 wakeFor(()=>{
  if(flight||gesture||pet.locked||life.school.active||life.work.active){notice('等它吃完这一口');return}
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
const playLines={bear:'小熊，抱一抱',ball:'接住啦，推给你！',bubbles:'一起戳泡泡吧',flower:'花儿在点头呢',wheel:'风车转起来啦！'};
function playItem(id,byHand=true,x,award=false){
 if(byHand&&!pauseForGarden())return;
 if(!life.shop||pet.locked||pet.tray||life.sleeping||id==='pillow')return;
 const it=goods[id];if(!it||life.shop.slots[it.slot]!==id)return;
 if(byHand){
  yard.start(id,pet.time,x,true);
  rememberPlay(id);ordinary(playLines[id]);
  if(award&&id!=='wheel'){
   const actor=pet,stage=life.stage,at=yard.at;
   setTimeout(()=>{if(pet===actor&&life.stage===stage&&yard.at===at&&yard.id===id&&lifePage==='garden'&&!document.hidden&&!pet.locked)completeGrowth('play')},620);
  }
  return;
 }
 stopGuide();yard.start(id,pet.time,x);
 pet.perform(it.action,playLines[id],false,award?'play':null);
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
  if(pillowBusy||!pauseForGarden())return true;
  const now=performance.now();if(now-pillowWindow>30000)pillowTaps=0;pillowWindow=now;pillowTaps++;pillowAway=true;pillowStart=now;pillowBusy=true;pet.twitch=pet.time;ordinary('唔……我的枕头呢？');
  const actor=pet;
  setTimeout(()=>{if(pet!==actor)return;pillowAway=false;pillowBusy=false;if(pillowTaps>=3){actor.wake(true);pillowTaps=0}},pillowTaps>=3?2400:1800);return true;
 }
 if(garden.classList.contains('atSchool')||pet.locked||pet.tray||!pauseForGarden())return false;
 if(id==='bubble'){
  yard.popped.add(hit.index);
  // Bubble feedback stays with the object.
  rememberPlay('bubbles')
 }else if(id==='ball'){
  dragToy=e.pointerId;canvas.setPointerCapture(dragToy);yard.drag=hit.x
 }else playItem(id,true,undefined,true);
 return true
}
function preview(id,el){
 view=id?{id,el,t:0}:null;
 sample.start(id,0)
 if(view)drawPreview(0)
}
let lampBlend=0;
const lampOffset=82;
function drawRestFurniture(ctx,slots,glowLevel=1){
 ctx.save();
 if(slots.lamp){
  ctx.save();ctx.translate(lampOffset,0);
  const glow=ctx.createRadialGradient(1040,555,20,1040,555,330);
  glow.addColorStop(0,'#ffd887b0');glow.addColorStop(1,'#ffcf7900');
  if(glowLevel>0){ctx.save();ctx.globalAlpha=glowLevel;ctx.fillStyle=glow;ctx.fillRect(710,225,660,660);ctx.restore()}
  if(slots.lamp==='lamp'){mushroom(ctx,glowLevel)}else{
  ctx.fillStyle='#ad734b';ctx.fillRect(1026,590,28,225);
  ctx.beginPath();ctx.ellipse(1040,819,78,22,0,0,Math.PI*2);ctx.fill();
  ctx.fillStyle='#ffe495';ctx.strokeStyle='#ad734b';ctx.lineWidth=7;
  ctx.beginPath();ctx.moveTo(982,530);ctx.lineTo(1098,530);ctx.lineTo(1132,615);
  ctx.lineTo(948,615);ctx.closePath();ctx.fill();ctx.stroke();}
  ctx.restore();
 }
 if(slots.nest){
  ctx.beginPath();ctx.ellipse(648,984,532,126,0,0,Math.PI*2);
  ctx.fillStyle='#a15d48';ctx.fill();ctx.strokeStyle='#936957';ctx.lineWidth=10;ctx.stroke();
  ctx.beginPath();ctx.ellipse(650,965,469,88,0,0,Math.PI*2);
  ctx.fillStyle='#ffdfa7';ctx.fill();plush(ctx);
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
  const h=635+6*Math.sin(t/650);c.drawImage(prone,30,1045-h,1774*.71,h);
  if(slot==='blanket')drawQuilt(c,0,1,h-635,id)
 }else{
  const pose=sample.pose({root:{scaleY:1+.008*Math.sin(t/500)}},t);
  result=render(c,pet.rest,0,images,stagePose(babyPose(pose,sizeNow()),life.stage));
 }
 if(goods[id].type==='装扮')drawWear(c,result,{[slot]:id});
 else sample.draw(c,{[slot]:id},t,result,images,bed)
}
let schoolUI,classView,classTime=0,classStill;
const props=Object.fromEntries(Object.keys(courses).map(id=>{
 const img=new Image();img.src='data:image/svg+xml,'+encodeURIComponent(schoolArt(id).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '));return [id,img]
}));
const taskCanvas=document.createElement('canvas');
taskCanvas.width=720;taskCanvas.height=510;
const taskInk=taskCanvas.getContext('2d');
let taskTouch;
function drawGardenTask(id,working,time){
 let actorTransform;
 const actor=pose=>{
  actorTransform=taskInk.getTransform();
  return drawTaskActor(taskInk,pose);
 };
 if(working)drawJob(taskInk,id,time,actor,jobs[id].name,false);
 else drawClass(taskInk,id,time,actor,props[id],false);
 const height=working?420:510;
 const width=Math.min(canvas.clientWidth*.94,canvas.clientHeight*720/height);
 const displayHeight=width*height/720;
 const dpr=canvas.width/canvas.clientWidth;
 ctx.save();ctx.setTransform(dpr,0,0,dpr,0,0);
 const x=(canvas.clientWidth-width)*.5,y=(canvas.clientHeight-displayHeight)*.5;
 ctx.beginPath();ctx.roundRect(x,y,width,displayHeight,16);ctx.clip();
 ctx.drawImage(taskCanvas,0,0,720,height,x,y,width,displayHeight);
 taskTouch=new DOMMatrix().translate(x,y).scale(width/720).multiply(actorTransform);
 ctx.restore();
}
function drawTaskActor(context,pose){
 const joints=render(context,pet.rest,0,images,stagePose(pose,life.stage));
 drawWear(context,joints,life.shop?.slots||{});
 return joints;
}
function chooseNav(index){
 [...$('dock').children].forEach((b,i)=>i===index?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
}
function closePages(){
 if(pet)clearGardenGuide();
 for(const id of ['store','school','work','panel'])if($(id).open)$(id).close();
 setLifePage('garden');chooseNav(0);classView=null;classStill=null;
}
function pauseForGarden(){
 if(!life.school.active&&!life.work.active)return true;
 // The task may reach completion in sync() just before the manual pause.
 return mutateSchool(s=>pauseActivity(s.school)||pauseActivity(s.work))||
  !life.school.active&&!life.work.active;
}
function mutateSchool(update){
 sync();
 const copy=structuredClone(life);
 if(!update(copy))return false;
 const prior=life;life=copy;write();
 if(blocked&&!testingEgg){life=prior;return false}
 pet.life=life;
 if((copy.school.active&&copy.school.active.id!==prior.school.active?.id)||
    (copy.work.active&&copy.work.active.id!==prior.work.active?.id)){
  clearGardenGuide();
  pet.afterWake=null;
  cancel();
  removeBerry();
  showTray(false);
 }
 meters();pocket();return true;
}
const growthCopy={grow:'我长大了一点啦！',school:'我可以去上学啦！',work:'现在我也能自己赚钱啦！'};
let dismissedGrowth=null;
function highlightNav(index){
 const entry=$('dock').children[index];
 if(entry&&!entry.hidden)entry.animate([{background:'#ffe7ad'},{background:'transparent'}],{duration:2600});
}
function paintGrowthVisual(ink,from,to,t){
 render(ink,pet.rest,0,images,stagePose({head:{tilt:6*Math.sin(t*Math.PI)},rightArm:{rotation:12*Math.sin(t*Math.PI)},mouth:{expression:'smile'}},from,to,t))
}
function offerGrowth(){
 sync();
 const {current,next,ready}=progress(life);
 if(!ready||current.id==='egg'||$('growthDialog').open)return;
 // Commit once on the explicit confirmation, before the disposable animation.
 if(!grow(current.event))return;
 const dialog=$('growthDialog'),button=$('growthConfirm'),scene=$('growthScene'),ink=scene.getContext('2d');
 $('growthMessage').textContent=next.name+' · '+growthCopy[current.event];
 $('growthUnlock').textContent={
  grow:'🛍 花园小铺 · 玩具与装扮'+(life.shop?.log.some(row=>row.source==='gift')?' · 成长礼物：'+gift+'金币':''),
  school:'📚 去上课 · 学习新技能',
  work:'💼 去打工 · 学会的技能可以解锁对应工作，也能赚金币'
 }[current.event];
 button.disabled=false;
 button.textContent='跳过演出';
 dialog.showModal();
 const start=performance.now();
 function frame(now){
  if(!dialog.open)return;
  const t=Math.min(1,(now-start)/growthDuration);
  ink.resetTransform();ink.clearRect(0,0,scene.width,scene.height);
  ink.setTransform(.30,0,0,.30,23,16);
  paintGrowthVisual(ink,current.id,next.id,t);
  if(t<1)requestAnimationFrame(frame);else button.textContent='继续';
 }
 button.onclick=()=>{dialog.close();pocket();highlightNav(current.event==='grow'?1:2)};
 requestAnimationFrame(frame);
}
function grow(event){
 if(dragToy!==null||gesture||flight)return false;
 if(!mutateSchool(s=>{
  const wallet=s.shop;
  const repeatTrialGift=testingEgg&&event==='grow'&&wallet?.log.some(row=>row.source==='growth-gift');
  if(!finishStage(s,event))return false;
  if(repeatTrialGift&&wallet.log.at(-1)?.source==='growth-gift'){
   wallet.balance-=wallet.log.pop().amount;
  }
  pauseActivity(s.school);pauseActivity(s.work);
  return true;
 }))return false;
 stopGuide();
 if(!life.sleeping&&!pet.locked)pet.perform('joy',event==='school'?'我长大啦！可以去上学了！':event==='work'?'我可以去打工啦！':'我长大啦！收到 '+gift+' 金币');
 notice(event==='school'?'下方可以点「学习」了':event==='work'?'在「学习打工」里可以去打工了':'收到 '+gift+' 金币，小铺已开放');
 return true;
}
function openSchool(help=false){
 if(!['middle','late'].includes(life.stage))return;
 closePages();showTray(false);chooseNav(2);schoolUI.open(help===true)
}
function openWork(id){if(life.stage!=='late')return;closePages();showTray(false);chooseNav(2);workUI.open(id)}
function careTransaction(update){
 if(!careGardenOpen())return false;
 advance(life);
 if(!careGardenOpen())return false;
 const prior=life,next=structuredClone(prior);
 if(!update(next))return false;
 updateLow(next,next.last+next.sim);
 if(!testingEgg&&(nativeTrial()||!window.MomAlarmPetSave?.canCommitCare?.()))return false;
 try{
  if(!testingEgg&&!saveAndroid(next,false,true))return false;
 }catch{blocked=true;$('saveWarning').hidden=false;return false}
 life=next;pet.life=next;meters();pocket();
 return true;
}
function closeCarePreview(){
 const dialog=$('carePreviewDialog');
 if(!dialog.open)return false;
 dialog.close();
 dialog.replaceChildren();
 return true;
}
function gardenControls(){
 $('carePreviewOpen').onclick=()=>{
  if(!testingEgg||hostPaused||document.hidden)return;
  trialAnimation?.stop();
  const dialog=$('carePreviewDialog');
  const frame=document.createElement('iframe');
  frame.title='护理动画与状态组合';
  frame.src='care-preview.html';
  frame.onload=()=>frame.contentWindow.startHostedPreview?.(closeCarePreview);
  dialog.onclose=()=>dialog.replaceChildren();
  dialog.append(frame);
  $('panel').close();
  dialog.showModal();
 };

 careUI=bindCareUI({state:()=>life,sync,mutate:careTransaction,
  available:careGardenOpen,cue:cueCare,
  prepare:(pauseTask=true)=>{
   if(gesture||flight||dragToy||pet.locked&&(pauseTask||pet.state!=='sleeping')||careUI?.busy())return false;
   showTray(false);clearGardenGuide();lifeEventLine=null;return !pauseTask||pauseForGarden();
  },
  feedback:(line,animation)=>{if(animation&&!reducedMotion.matches)pet.perform(animation,line);else notice(line)},
  remaining:shortTime});
 window.visualViewport?.addEventListener('resize',placeNameDialog);
 window.visualViewport?.addEventListener('scroll',placeNameDialog);
 schoolUI=bindSchool({life:()=>life,sync,mutate:mutateSchool,close:closePages,openJob:openWork,linkedJob:skill=>{
  const match=Object.entries(jobs).find(([,job])=>job.requires===skill);
  return match?{id:match[0],name:match[1].name}:null;
 },preview:(id,done,asleep,paused)=>{classView={id,done,asleep,paused}}});
 workUI=bindWork({life:()=>life,mutate:mutateSchool,close:closePages,notice});
 shopUI({state:()=>life.shop,rename:()=>openName(!life.name),commit,serveSnack,preview,tip:notice,home:closePages,onNav:chooseNav,openSchool:()=>life.work?.active?openWork():openSchool(),
  bath:id=>{closePages();careUI.openBath(id)},
  beforeOpen:()=>{
   if(dragToy!==null||gesture||flight)return false;
   if(!stages[life.stage].actions.includes('shop')){offerGrowth();return false;}
   for(const id of ['school','work','panel'])if($(id).open)$(id).close();
   setLifePage('garden');showTray(false);classView=null;return true
  }});
 chooseNav(0);pocket();
 $('schoolHome').onclick=closePages;
 $('schoolToWork').onclick=openWork;
 $('workToSchool').onclick=()=>openSchool();
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&['school','store','work','panel'].some(id=>$(id).open))closePages();
 });
 $('studyStatus').onclick=()=>life.work.active?openWork():openSchool();
 $('pauseActivity').onclick=()=>{if(pauseForGarden())draw(0)};
 $('growthProgress').onclick=null;
 $('backGrowth').onclick=closePages;
 $('growthRouteConfirm').onclick=()=>{closePages();offerGrowth()};
 $('coins').setAttribute('aria-label','金币和商店');
 $('pocket').onclick=$('growNow').onclick=offerGrowth;
 $('growLater').onclick=()=>{dismissedGrowth=stages[life.stage].event;pocket()};
 feed.setAttribute('aria-controls','tray');
 $('closeTray').onclick=()=>{showTray(false);feed.focus({preventScroll:true})};
 for(const id of ids){
  const b=document.createElement('button');b.dataset.food=id;
  b.innerHTML=icon(id)+foods[id].name;
  b.onclick=e=>{if(!e.detail&&!gesture&&!flight){select(id,b);interact('feed')}};
  $('choices').append(b)
 }
 document.addEventListener('click',e=>{
  if(!pet.tray||gesture||flight||tray.contains(e.target)||feed.contains(e.target))return;
  if(e.target.closest('button,a')){showTray(false);return}
  e.stopImmediatePropagation();showTray(false);
 },true);
}
function scene(){
 const state=pet.state;
 garden.classList.toggle('rest',['drowsy','falling','sleeping'].includes(state)||state==='waking'&&pet.time-pet.event.at<980);
 if(state==='acting'&&pet.event.id==='watch'&&visitor!==pet.event&&(!yard.id||pet.time-yard.at>4200)){
  visitor=pet.event;
  if(!matchMedia('(prefers-reduced-motion:reduce)').matches){
   const w=canvas.clientWidth;
   $('butterfly').animate(trialButterflyFrames(w),{duration:4400,easing:'ease-in-out'})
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
function berry(x,y,size=1,angle=0,visual=null){
 let sprite=visual?visual.food:food;
 const actor=visual?.actor??pet;
 if(!sprite){
  const snack=actor.event?.snack;
  if(snack){
   sprite=document.createElement('span');
   sprite.className='snackArt';
   sprite.innerHTML=art[snack];
  }else{
   const wrap=document.createElement('div');
   wrap.innerHTML=icon(actor.item,(visual??flight)?.stage||0);
   sprite=wrap.firstElementChild;
  }
  sprite.id='berry';garden.append(sprite);
  if(visual)visual.food=sprite;else food=sprite
 }
 sprite.style.transform='translate('+x+'px,'+y+'px) rotate('+angle+'deg) scale('+size+')'
}
function removeBerry(visual=null){
 if(visual){visual.food?.remove();visual.food=null;return}
 food?.remove();flight=food=null
}
function fly(visual=null){
 const motion=visual??flight,actor=visual?.actor??pet;
 const {from,back,at,start}=motion;
 const drawBerry=(x,y,size,angle)=>berry(x,y,size,angle,visual);
 const remove=()=>removeBerry(visual);
 const sprite=()=>visual?visual.food:food;
 const clearSprite=()=>{sprite()?.remove();if(visual)visual.food=null;else food=null};
 if(back){
  const u=Math.min(1,(actor.time-at)/340);
  if(u===1)return remove();
  const end=home();
  return drawBerry(end.x+(from.x-end.x)*(1-u)**2,end.y+(from.y-end.y)*(1-u)**2)
 }
 const {item,at:begin,speed}=actor.event;
 const elapsed=(actor.time-begin)*speed,bites=foods[item].bites,last=bites.at(-1);
 if(elapsed>=last+(item==='milk'?350:item==='banana'?390:0))return remove();
 const end=mouth();
 const smooth=v=>{const t=Math.min(1,Math.max(0,v));return t*t*(3-2*t)};
 const reach=item==='berry'?565:Math.min(624,bites[0]-95);
 const u=smooth((elapsed-(from?305:0))/(reach-(from?305:0)));
 const remain=1-u;
 let x=end.x+(start.x-end.x)*remain+(from?0:94*u*remain),y=end.y+(start.y-end.y)*remain;
 if(item==='berry'){
  const size=1-smooth((elapsed-last+262)/262);
  return drawBerry(x,y+Math.sin(Math.PI*u)*6,size,from?0:28*remain)
 }
 if(item==='banana'&&elapsed>=last){
  const fall=smooth((elapsed-last)/390);
  if(motion.stage!==2){motion.stage=2;clearSprite()}
  drawBerry(end.x+10+fall*36,end.y+14+fall*64,1-fall*.32,fall*34);
  sprite().style.opacity=1-fall;return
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
 if(!milk&&stage!==motion.stage){
  motion.stage=stage;clearSprite()
 }
 drawBerry(x+(dx*Math.cos(a)-dy*Math.sin(a))*w+retreat*9+leave*12,
       y+(dx*Math.sin(a)+dy*Math.cos(a))*w+retreat*(item==='carrot'?10:19)+leave*(milk?34:0),1-leave,angle);
 if(milk){
  const liquid=sprite().querySelector('.level');
  if(!liquid)return;
  liquid.setAttribute('y',26+7.55*sip);liquid.setAttribute('height',31-7.55*sip)
 }
}
function cleanlinessTier(clean){
 return clean>=70?0:clean>=40?1:clean>=20?2:3;
}
function sleepPose(ctx,actor=pet){
 const t=actor.time,stir=t-actor.stir;
 const lift=9-9*Math.cos(t*.00139)+(stir<900?20*Math.sin(stir*Math.PI/900):0);
 const age=t-actor.twitch;
 const twitch=age>=0&&age<850?Math.sin(age*Math.PI/425)*13:0;
 ctx.save();
 ctx.fillStyle='#85663238';ctx.beginPath();ctx.ellipse(659,1015,463,48,0,0,Math.PI*2);ctx.fill();
 // Ground-anchored breathing. Only the outer tail follows the twitch.
 const reaction=actor.state==='sleeping'?Math.max(0,1-(t-(actor.quiltAt??quiltReaction))/900):0;
 const curl=reaction?Math.sin(reaction*Math.PI)*.027:0;
 const h=626+lift-135*curl;
 const strip=(x,w,y)=>ctx.drawImage(prone,x,0,w,887,30+x*.71*(1-curl),1045-h+y,w*.71*(1-curl),h);
 if(!twitch)strip(0,1774,0);
 else{
  strip(0,1300,0);
  for(let x=1300;x<1540;x+=6)strip(x,7,twitch*((x-1300)/240)**2)
 }
 const dirty=cleanlinessTier(life.newborn?.clean??100);
 if(dirty){
  ctx.translate(30,1045-h);
  ctx.scale(.71*(1-curl),h/887);
  const {stain}=careArt(ctx);
  stain(390,777,.57,-.35);
  if(dirty>=2){stain(922,754,.8,.2);stain(485,419,.68,-.4)}
  if(dirty===3){stain(750,350,.92,.28);stain(1092,607,.6,-.16)}
 }
 ctx.restore()
 return lift
}
// Align eye rows before blending. Fold the lap into the pose while keeping
// the upper dome at full scale and the contact line fixed.
const layer=document.createElement('canvas'),ink=layer.getContext('2d');
function settle(k,pose,actor=pet,slots=life.shop?.slots||{}){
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
  drawWear(ink,poses,slots);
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
  sleepPose(ink,actor);
  drawSleepWear(ink,slots,0,.94+.06*sizeNow());
  ctx.save();ctx.resetTransform();ctx.globalAlpha=mix;ctx.globalCompositeOperation='lighter';
  ctx.drawImage(layer,0,0);ctx.restore()
 }
}
let careCue=null;
let lastIllness=null;
const viewedRecoveries=new Set();
function drawCareRecovery(ctx,u){
 const {at,path}=careArt(ctx);
 for(let i=0;i<18;i++){
  const angle=i*2.4;
  at(560+Math.cos(angle)*(300+u*250),567+Math.sin(angle)*(320+u*200)+130*u*u,()=>{
   path('M0 -34Q4 -4 25 0Q4 4 0 34Q-4 4 -25 0Q-4 -4 0 -34','#fffbc0','#e6b855',3);
  },angle+u,Math.max(.001,Math.sin(Math.PI*u)));
 }
}
function cueCare(act){
 careCue={act,start:pet.time,id:life.id};
}
function paint(pose,actor=pet,slots=life.shop?.slots||{},quilt=quiltOpen){
 const k=actor.down;
 if(k===1){
  drawRestFurniture(ctx,slots,lampBlend);
  const lift=sleepPose(ctx,actor);
  const fit=.94+.06*sizeNow();
  drawSleepWear(ctx,slots,lift,fit);
  quiltPath=drawQuilt(ctx,quilt,fit,lift,slots.blanket);
  return;
 }
 if(slots.lamp)drawRestFurniture(ctx,{lamp:slots.lamp},lampBlend);
 if(k>0)return settle(k,pose,actor,slots);
 ctx.save();
  const drinking=actor.state==='eating'&&actor.item==='milk'&&(actor.time-actor.event.at)*actor.event.speed;
  const sip=drinking>495&&drinking<3390;
  const pout=sip||pose.mouth.expression==='small'&&(['grumpy','upset'].includes(actor.state)||actor.state==='acting'&&['droop','hug'].includes(actor.event.id));
  const sick=life.newborn?.sick;
  const stamp=lastIllness?.end;
  if(!sick&&stamp&&lastIllness.id===life.id){
   const key=life.id+':'+stamp;
   if(!viewedRecoveries.has(key)){viewedRecoveries.add(key);cueCare(7)}
  }
  lastIllness=sick?{id:life.id,end:sick.plan?.end}:null;
  const clean=life.newborn?.clean??100;
  const dirty=cleanlinessTier(clean);
  const cueAge=careCue?.id===life.id?(actor.time-careCue.start)/3200:Infinity;
  const cue=cueAge>=0&&cueAge<1?careCue.act:0;
  if(dirty||sick||cue){
   const act=cue||({petting:10,eating:11,happy:13}[actor.state]??0);
   const stage=['newborn','young','middle','late'].indexOf(life.stage);
   const level=sick?.plan?2:sick&&life.last+life.sim>=sick.worsens?1:0;
   const treatmentProgress=sick?.plan?Math.max(0,Math.min(1,(life.last+life.sim-sick.plan.at)/(sick.plan.end-sick.plan.at))):0;
   poses=paintCareArt(ctx,{stage,maturity:sizeNow(),slots,disease:sick?['cold','tummy','skin','tired'].indexOf(sick.id)+1:0,
    level,treatmentProgress,dirty,fade:1,act,u:cue?cueAge:Math.max(0,Math.min(1,(actor.time-(actor.event?.at??actor.time))/3200)),
    t:actor.time/1000,bath:false,contact:0,lean:0,finish:0,basePose:pose});
   if(cue===7)drawCareRecovery(ctx,cueAge);
   ctx.restore();return;
  }
  poses=render(ctx,pet.rest,0,images,pout?{...pose,mouth:{...pose.mouth,opacity:0}}:pose);
  drawWear(ctx,poses,slots);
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
  if(['grumpy','upset'].includes(actor.state)||actor.state==='acting'&&['droop','hug'].includes(actor.event.id)){
   const angry=actor.state==='grumpy',age=actor.time-actor.event.at;
   ctx.globalAlpha=Math.max(0,Math.min(1,age/210,(actor.event.clip.durationMs-age)/550));
   ctx.strokeStyle='#71662e';ctx.lineWidth=9;ctx.lineCap='round';
   for(const [eye,side] of [['leftEye',1],['rightEye',-1]]){
    const {x,y}=poses[eye].point,d=side*(angry?10:-10);
    ctx.beginPath();ctx.moveTo(x-24,y-60-d);ctx.quadraticCurveTo(x,y-65,x+24,y-60+d);ctx.stroke()
   }
  }
  ctx.restore();
}
// Preview state is disposable and never enters the normal Pet.advance, reward,
// purchase, event, or save paths. Real flow launchers are explicitly separate.
let trialFood=null,trialYard=null,trialButterfly=null,trialFrame=null;
function clearTrialVisual(){
 if(trialFood){removeBerry(trialFood);trialFood=null}
 trialButterfly?.cancel();trialButterfly=null;trialYard=null;trialFrame=null;
 garden.classList.toggle('atSchool',Boolean(!life.sleeping&&(life.school.active||life.work.active)));
 const sleep=['drowsy','falling','sleeping'].includes(pet.state)||pet.state==='waking'&&pet.time-pet.event.at<980;
 garden.classList.toggle('rest',sleep);
}
function trialButterflyFrames(w){
 return [[-.1,35],[.09,-28],[.22,-45],[.5,-52],[.76,-22],[1,18]].map(([x,y],i)=>({
  transform:'translate('+x*w+'px,'+y+'px) rotate('+(i%2?15:-12)+'deg) scaleX('+(i%2?.74:1)+')',opacity:i===0||i===5?0:1
 }))
}
function drawTrialFrame(item,time){
 if(trialFrame?.item!==item||time<trialFrame.time){
  clearTrialVisual();trialYard=new Playground();
  trialYard.start(item.toy==='wheel'?'':item.toy||'',0);
 }
 trialFrame={item,time};
 garden.classList.remove('atSchool');
 const text=item.text??item.name;
 if(mood.textContent!==text)mood.textContent=text;
 if(item.type==='egg'){
  garden.classList.remove('rest');
  const hatching=item.motion==='hatch';
  paintEggVisual({egg:{...life.egg,remaining:hatching?0:life.egg.remaining,
   cover:item.act===3?!life.egg.cover:life.egg.cover}},
   {act:item.act??0,time,open:hatching,elapsed:hatching?time:0,guideLean:0,
    touch:item.act===undefined?-5000:0,nudge:item.motion==='idle'?0:-3000,next:Infinity,lean:0},0);
  return
 }
 garden.classList.remove('rest');
 if(item.type==='growth'){
  paintGrowthVisual(ctx,item.from,item.to,Math.min(1,time/item.duration));return
 }
 if(item.type==='task'){drawGardenTask(item.task,item.working,time);return}
 const slots={...life.shop?.slots};
 let clip=item.clip,ms=time;
 const actor={state:'acting',down:0,time,stir:-Infinity,twitch:620,quiltAt:-Infinity,
  item:item.food,event:{id:item.key,item:item.food,clip,at:0,speed:1}};
 if(item.type==='sleep'){
  if(item.motion==='entry'){
   actor.down=ms<clip.durationMs?napFold(ms):1;
   actor.state=actor.down===1?'sleeping':ms<2350?'drowsy':'falling';
  }else if(item.motion==='wake'){
   if(ms<clip.durationMs){actor.state='waking';actor.down=wakeFold(ms)}
   else{ms-=clip.durationMs;clip=item.next;actor.event={id:'stretch',clip,at:time-ms,speed:1}}
  }else{
   actor.down=1;actor.state='sleeping';
   if(item.motion==='soothe')actor.stir=actor.twitch=0;
   if(item.motion==='quilt'){actor.quiltAt=0;actor.twitch=0}
  }
 }else if(item.key==='drowsy'){actor.down=napFold(ms);actor.state=ms<2350?'drowsy':'falling'}
 else if(item.key==='waking'){actor.down=wakeFold(ms);actor.state='waking'}
 else if(['grumpy','upset'].includes(item.key))actor.state=item.key;
 if(item.food)actor.state='eating';
 if(item.type==='toy'){
  slots[item.slot]=item.toy;
  if(item.toy==='pillow'){actor.down=1;actor.state='sleeping';actor.twitch=0}
 }
 garden.classList.toggle('rest',actor.down>.04||['drowsy','falling','sleeping'].includes(actor.state));
 let pose=stagePose(babyPose(trialClipPose(clip,ms),sizeNow()),life.stage);
 if(item.type==='toy'&&item.toy!=='pillow')pose=trialYard.pose(pose,ms);
 paint(pose,actor,slots,item.motion==='quilt'?1:life.sleepQuilt===false?1:0);
 if(actor.down===1)trialYard.draw(ctx,slots,ms,poses,images,true,life.wheel,
  item.toy==='pillow'?Math.min(1,Math.max(0,(ms-610)/850)):null,
  pet.base.layers.find(part=>part.id==='leftArm'),time);
 else if(!actor.down)trialYard.draw(ctx,slots,ms,poses,images,false,life.wheel,null,null,time);
 if(item.food){
  trialFood??={start:home(),actor,stage:0};trialFood.actor=actor;
  fly(trialFood);
 }
 if(item.key==='watch'){
  trialButterfly??=$('butterfly').animate(trialButterflyFrames(canvas.clientWidth),{duration:4400,easing:'ease-in-out'});
  trialButterfly.pause();trialButterfly.currentTime=Math.min(4400,time);
 }
}
function mountTrialAnimation(){
 if(!trialPanel)return;
 trialAnimation=bindTrialAnimation({state:()=>life,actor:()=>pet,events:()=>lifeEvents,
  transition:()=>({next:progress(life).next,duration:growthDuration}),
  active:()=>testingEgg,panel:trialPanel,paint:drawTrialFrame,cleanup:clearTrialVisual,
  canPlay:()=>testingEgg&&!hostPaused&&!document.hidden&&!confirmedBirth&&lifePage==='garden'&&
    !blocked&&!gesture&&dragToy===null&&!quiltGesture&&!flight&&!egg?.finger&&!careUI?.busy()&&!pet.tray&&
    !['eating','tracking','petting','waking','drowsy','falling'].includes(pet.state)&&!pet.event?.growthAction&&
    ![...document.querySelectorAll('dialog[open]')].some(dialog=>dialog.id!=='panel'),
  flow:action=>{
   if(!testingEgg||isEgg())return false;
   if(action==='doctor'){
    if(!life.newborn?.sick){
     trialPanel.open?.();trialPanel.notice('先在「清洁医疗」设置一种疾病，再从花园进入熊医生。');return false
    }
    $('doctorOpen').click();return $('doctorDialog').open
   }
   careUI.openBath();
   if(!$('bathShop').open){
    trialPanel.open?.();trialPanel.notice('就绪后才能洗澡，请先叫醒小恐龙或结束当前互动。');return false
   }
   $(action==='bath-quick'?'bathQuick':'bathManual').click();
   return !$('bathScene').hidden
  }
 });
 trialAnimation.refresh()
}

function draw(dt){
 taskTouch=null;
 if(document.hidden)return;
 const width=canvas.clientWidth,height=canvas.clientHeight,dpr=Math.min(2,window.devicePixelRatio||1);
 if(!width||!height)return;
 const w=Math.round(width*dpr),h=Math.round(height*dpr);
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 const m=sizeNow(),eggStage=isEgg();
 const floor=eggStage?height*.88:Math.max(10,height-12-(trialAnimation?.playing()?0:pet.down)*18);
 // Keep the artwork on a common ground line. Reserve room for hats, toys
 // and full-body poses inside the canvas independently of the message row.
 const size=adultView?1.055:life.stage==='newborn'?.78+.06*m:stageSize[life.stage];
 scale=eggStage?Math.min(width/1000,height/1165):Math.min(width/1450,(floor-6)/1100)*size;
 x0=width/2-654*scale;y0=floor-1058*scale;
 if(eggStage)y0=floor-1030*scale;
 const messageY=eggStage||garden.classList.contains('atSchool')?0:Math.max(0,Math.round(y0-58));
 const messageShift='0 '+messageY+'px';
 if(gardenMessages.style.translate!==messageShift)gardenMessages.style.translate=messageShift;
 const nest=$('nest'),nestW=Math.min(width,scale*1220),nestTop=canvas.offsetTop+y0+1000*scale-nestW*.233;
 const nestSize=nestW+','+nestTop;
 if(nest.dataset.size!==nestSize){
  nest.dataset.size=nestSize;
  nest.style.width=nestW+'px';nest.style.top=nestTop+'px'
 }
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,w,h);
 ctx.setTransform(dpr*scale,0,0,dpr*scale,x0*dpr,y0*dpr);
 if(trialAnimation?.draw(dt))return;
 if(eggStage){drawEgg(dt);return}
 if(careUI?.busy()||$('carePreviewDialog').open)return;
 followClock();
 const lampTarget=Number(life.lampOn!==false);
 lampBlend=reducedMotion.matches?lampTarget:
  lampBlend+(lampTarget-lampBlend)*(1-Math.exp(-dt/130));
 let pose=stagePose(babyPose(pet.advance(dt),m),adultView?'adultArt':life.stage);
 if(adultView){
  const beat=Math.sin(pet.time/850);
  pose.tail.rotation+=beat*6;
  pose.head.tilt+=beat*1.6;
  for(const side of ['leftEye','rightEye']){
   pose[side].scaleX=pose[side].scaleY=.9;
  }
 }
 quiltPath=null;
 const target=quiltGesture?.value??(pet.state==='sleeping'&&covered()?0:1);
 quiltOpen=quiltGesture||reducedMotion.matches?target:
  quiltOpen+(target-quiltOpen)*(1-Math.exp(-dt/76));
 if(garden.classList.contains('atSchool')){
  const work=life.work?.active,study=life.school.active;
  if(study&&!study.manual){classTime+=dt;drawGardenTask(study.id,false,classTime)}
  else if(work&&!work.manual){workTime+=dt;drawGardenTask(work.id,true,workTime)}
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
 if(document.hidden||hostPaused)return;
 const elapsed=now-previous;
 if(now-lastSync>=1000){sync(true);lastSync=now}
 const rate=trialAnimation?.playing()?32:$('school').open?(classView?.asleep?12:24):isEgg()?(egg.open||!$('hand').hasAttribute('hidden')||egg.finger||Math.abs(egg.lean)>.002||egg.time-egg.touch<1600||egg.time-egg.nudge<1300?32:9):quiltGesture||garden.classList.contains('atSchool')?40:pet.state==='sleeping'?24:pet.state==='idle'&&!pet.active?.length?21:32;
 if(elapsed>=1000/rate-1){
  if ($('work').open) {
   const work=life.work.active,id=work?.id||workUI.selection()||latestWork(life.work)||'garden';
   const context=$('workScene').getContext('2d');
   if(!life.sleeping&&!work?.manual)workTime+=Math.min(100,elapsed);
   drawJob(context,id,workTime,pose=>drawTaskActor(context,pose),jobs[id].name,Boolean(!work&&life.work.done[id]));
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
   }else drawClass(c,id,classTime,pose=>drawTaskActor(c,pose),props[id],done);
  }
  else if($('store').open)drawPreview(Math.min(120,elapsed));
  else draw(Math.min(120,elapsed));previous=now
 }
 frame=requestAnimationFrame(tick)
}
function playback(){
 const hidden=document.hidden||hostPaused;
 garden.getAnimations({subtree:true}).forEach(a=>hidden?a.pause():a.play());
 cancelAnimationFrame(frame);previous=performance.now();
 if(!hidden)frame=requestAnimationFrame(tick)
}
window.petHostActive=function(active){
 hostPaused=!active;
 if(!active){closeCarePreview();trialAnimation?.stop();lifeEventLine=null;careUI?.cancel()}
 else trialPanel?.showDockActions(Boolean(trialAnimation?.playing()));
 if(pet){cancel();sync();playback()}
 trialPanel?.syncShell();
};
window.petGoBack=function(){
 if(closeCarePreview())return true;
 if(trialAnimation?.stop())return true;
 for(const id of ['confirmDialog','nameDialog','growthDialog','birthCelebrate']){
  if($(id).open){$(id).close();return true}
 }
 if(careUI?.back())return true;
 if(lifePage!=='garden'||['school','store','work','panel'].some(id=>$(id).open)){
  closePages();return true;
 }
 if(pet?.tray){showTray(false);return true}
 return false;
};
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
 ordinary(held?'唔……好舒服。':'呼……嘿嘿。');
 const actor=pet,stage=life.stage,at=pet.time;
 setTimeout(()=>{if(pet===actor&&life.stage===stage&&pet.state==='sleeping'&&pet.twitch===at&&lifePage==='garden')completeGrowth('pet')},320);
}
let quiltGuideTimer;
function showQuiltHelp(){
 if(garden.classList.contains('atSchool')||$('growthDialog')?.open||$('birthCelebrate')?.open)return;
 const hint=$('quiltGuide');
 hint.textContent=quiltHint;hint.hidden=false;
 clearTimeout(quiltGuideTimer);quiltGuideTimer=setTimeout(()=>hint.hidden=true,5200);
}
function quiltHit(x,y){
 ctx.save();ctx.resetTransform();
 ctx.lineWidth=6;
 const hit=ctx.isPointInPath(quiltPath,x,y)||ctx.isPointInStroke(quiltPath,x,y);
 ctx.restore();
 return hit;
}
function setQuilt(next){
 if(!pauseForGarden())return;
 const before=life.sleepQuilt;
 life.sleepQuilt=next;write();
 if(blocked&&!testingEgg){life.sleepQuilt=before;return}
 $('quiltGuide').hidden=true;
 if(!next&&before!==false){
  quiltReaction=pet.time;pet.twitch=pet.time;
 }
}
function interact(action){
 if(dragToy!==null||gesture||flight||!pauseForGarden())return;
 if(pet.state==='sleeping'||pet.state==='waking'){
  if(action==='pet'&&pet.state==='sleeping'){sootheSleep();return}
  if(action==='poke'&&pet.state==='sleeping'){pet.wake();return}
  wakeFor(()=>interact(action));return;
 }
 if(action==='play'){
  removeBerry();pet.down=0;
  const toy=life.shop?.slots.toy;
  if(pet.locked)return;
  if(toy)playItem(toy,false);
  else pet.perform('joy','来一起玩吧！');
  completeGrowth('play');
  ui();
  return;
 }
 if(action==='pet'||action==='poke')removeBerry();
 if(!pet.start(action))return;
 if(action==='feed')approach(null);
 else{if(action==='poke')completeGrowth('play');ui();feedback(action)}
}
function down(e){
 if(isEgg())return;
 if(!e.isPrimary||e.button!==0)return;
 const dragging=e.currentTarget!==canvas,sleep=pet.state==='sleeping';
 if(gesture||quiltGesture||dragToy!==null||flight||pet.state==='waking')return;
 if(dragging?(!pet.tray||pet.locked):pet.tray)return;
 const r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
 let head=false;
 if(!dragging&&garden.classList.contains('atSchool')){
  const point=taskTouch?.inverse().transformPoint({x,y});
  if(!point||point.x<240||point.x>1080||point.y<145||point.y>935||!pauseForGarden())return;
  head=point.y<536;
  draw(0);
 }else if(!dragging){
  if(life.shop?.slots.lamp){
   const lx=(x-x0)/scale-lampOffset,ly=(y-y0)/scale;
   if(lx>=948&&lx<=1132&&ly>=530&&ly<=841){
    const before=life.lampOn;life.lampOn=before===false;write();
    if(blocked&&!testingEgg)life.lampOn=before;
    else ordinary(life.lampOn?'小夜灯亮啦':'小夜灯关好啦');
    return;
   }
  }
  const hit=yard.hit((x-x0)/scale,(y-y0)/scale);
  if(hit?.id==='wheel'&&toyTouch(e,x,y))return;
  if(!poses&&!sleep)return;
  if(sleep&&hit?.id==='pillow'&&toyTouch(e,x,y))return;
  if(sleep&&quiltPath&&quiltHit((x-x0)/scale,(y-y0)/scale)){
   if(!pauseForGarden())return;
   quiltGesture={id:e.pointerId,last:e.clientY,value:quiltOpen,moved:false};
   canvas.setPointerCapture(e.pointerId);return;
  }
  if(toyTouch(e,x,y))return;
  if(ctx.getImageData(Math.floor(x*canvas.width/r.width),Math.floor(y*canvas.height/r.height),1,1).data[3]<130)return;
  const petPoint={x:(x-x0)/scale,y:(y-y0)/scale};
  // The sleeping sprite has its head on the upper-left side.
  if(!pauseForGarden())return;
  head=sleep?petPoint.x<660&&petPoint.y<830:
   poses.leftEye.parent.inverse().transformPoint(petPoint).y<536;
 }
 if(dragging)select(e.currentTarget.dataset.food||"berry",e.currentTarget);
 gesture={id:e.pointerId,x:e.clientX,y:e.clientY,prev:e.clientX,dragging,head,sleep};
 e.currentTarget.setPointerCapture(e.pointerId);
 if(head||sleep)gesture.timer=setTimeout(()=>{
  if(sleep)sootheSleep(true);else if(pet.start('petting'))removeBerry();
  gesture.held=true
 },sleep?650:300)
}
function move(e){
 if(quiltGesture?.id===e.pointerId){
  const delta=e.clientY-quiltGesture.last;
  quiltGesture.moved||=Math.abs(delta)>=7;
  if(quiltGesture.moved){
   quiltGesture.value=clampQuilt(quiltGesture.value+delta/(quiltTravel*scale));
   quiltGesture.last=e.clientY;
  }
  return;
 }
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
 if(quiltGesture?.id===e.pointerId){
  const g=quiltGesture,ok=e.type==='pointerup';
  if(ok)move(e);
  quiltGesture=null;
  if(ok&&pet.state==='sleeping')setQuilt(g.moved?g.value<.5:!covered());
  return;
 }
 if(dragToy!==null&&e.pointerId===dragToy){
  dragToy=null;const x=yard.drag;yard.drag=null;if(e.type==='pointerup')playItem('ball',true,x,true);return
 }
 const g=gesture;if(!g||g.id!==e.pointerId)return;
 const ok=e.type==='pointerup';
 if(ok)move(e);
 gesture=null;clearTimeout(g.timer);
 if(g.point){
  const success=ok&&pet.near;
  if(success&&pet.start('feed'))approach(g.point);
  else{pet.release();flight={from:g.point,back:true,at:pet.time}}
 }else if(pet.state==='petting')pet.release(ok);
 else if(ok&&!g.moved&&!g.held){
  if(g.sleep){if(g.head)sootheSleep();else pet.wake()}
  else interact(g.dragging?'feed':g.head?'pet':'poke');
 }
 ui()
}
function cancel(){dragToy=null;yard.drag=null;quiltGesture=null;if(egg)egg.finger=null;if(gesture)end({id:gesture.id,pointerId:gesture.id})}
function reset(){
 trialAnimation?.stop();
 lifeEventLine=null;
 pillowAway=pillowBusy=false;pillowWindow=pillowTaps=0;
 cancel();removeBerry();spark.getAnimations().forEach(a=>a.cancel());
 $('quiltGuide').hidden=true;
 clearTimeout(boostTimer);$('growthSpark').hidden=true;
 lampBlend=Number(life.lampOn!==false);
 quiltOpen=life.sleeping&&covered()?0:1;quiltReaction=-Infinity;quiltPath=null;
 egg={guide:life.egg.learned?null:0,time:0,act:0,elapsed:0,touch:-5000,nudge:-3000,next:1100,open:false};
 main.classList.toggle('egg',isEgg());main.classList.remove('ready');
 $('panel').classList.toggle('isEgg',isEgg());
 main.querySelector('footer').inert=false;
 garden.classList.remove('rest');
 canvas.setAttribute('aria-label',isEgg()?'轻触神秘的蛋':'摸摸头或戳戳肚子');
 $('hand').setAttribute('hidden','');yard.start('',0);dragToy=null;nextVisit=18000;badge();pocket();pet=new Pet(defaults(),life,notify);showTray(false);activeIcon=feed;
 $('help').textContent='播放提示';
 if(life.sleeping){
  pet.down=1;pet.begin('sleeping','呼…呼…');pet.stir=-Infinity;pet.twitch=6500
 }else if(life.energy<rules.tired||life.food<rules.hungry)pet.nextAction=120;
 else pet.nextAction=5500;
 garden.dataset.state='';stopGuide();nextTip=pet.nextAction===120?6200:500;
 draw(0);playback()
}
function careGardenOpen(){
 return !!life&&!!pet&&!isEgg()&&!blocked&&!confirmedBirth&&lifePage==='garden'&&!hostPaused&&!document.hidden;
}
function rulesGardenOpen(){
 return lifePage==='garden'&&!testingEgg&&!blocked&&!confirmedBirth&&!!life&&!!pet&&!hostPaused&&!document.hidden;
}
function eventHandsBusy(){
 return !!(careUI?.busy()||flight||gesture||quiltGesture||dragToy||egg?.finger||pet?.tray||
    document.querySelector('dialog[open]'));
}
function eventCanRead(){
 return (rulesGardenOpen()||testingEgg&&careGardenOpen())&&!life.newborn?.sick&&!life.sleeping&&!life.school.active&&!life.work.active&&!eventHandsBusy()&&
    $('recap').hidden!==false&&!['eating','petting','tracking','sleeping','waking','drowsy','falling'].includes(pet.state);
}
// The greeting is only painted text; input always wins and uses the existing handlers.
const interruptLifeEvent=()=>{lifeEventLine=null};
document.addEventListener('pointerdown',interruptLifeEvent,true);
document.addEventListener('keydown',interruptLifeEvent,true);
document.addEventListener('click',interruptLifeEvent,true);
let lastSymptom=-Infinity;
function showLifeEvent(event){
 if(event.animation!=='none'&&!reducedMotion.matches&&pet.library[event.animation])pet.perform(event.animation,'');
 const duration=Math.max(4200,Math.min(16000,1800+Array.from(event.text).length*140));
 lifeEventLine={text:event.text,until:performance.now()+duration};
 ui();
}
function pollLifeEvents(){
 if(!rulesGardenOpen()||isEgg()||life.school.active||life.work.active||eventHandsBusy()||
    lifeEventLine||tip||$('recap').hidden===false)return;
 const tick=performance.now(),now=life.last;
 if(tick<nextLifeEventPoll)return;
 nextLifeEventPoll=tick+2000;
 if(life.newborn.sick||life.newborn.clean<40){
  if(!life.sleeping&&pet.state==='idle'&&tick-lastSymptom>60000){
   lastSymptom=tick;
   const illness=effects(life);
   const animation=illness?illnesses[illness].animation:life.newborn.clean<40?'scratch':null;
   if(animation&&animation!=='none'&&!reducedMotion.matches)pet.perform(animation,'');
   if(!life.newborn.sick)ordinary('妈妈，我想洗个澡。');
  }
  if(life.newborn.sick)return;
 }else if(life.newborn.clean<70&&!life.sleeping&&pet.state==='idle'&&tick-lastSymptom>120000&&!reducedMotion.matches){
  lastSymptom=tick;pet.perform('scratch','');
 }
 if(life.sleeping?pet.state!=='sleeping':pet.state!=='idle')return;
 const pending=life.newborn.events.dream;
 const dream=defaultEvents.find(event=>event.id==='dream');
 if(pending!==null&&!life.sleeping){
  if(careTransaction(s=>{s.newborn.events.dream=null;return true}))showLifeEvent(dream);
  return;
 }
 const day=dayKey(now),slot=Math.floor(now/hour);
 const old=life.newborn.events;
 if(slot<=old.slot||day<old.day||now-old.attempt<balance.eventHours*hour)return;
 const count=day===old.day?old.count:0;
 const state={pet:life.id,stage:life.stage,woke:life.woke,
  learned:life.school?.done[latestResult(life.school)]?.at,
  worked:life.work?.done[latestWork(life.work)]?.at,sleepy:life.energy<rules.tired};
 const options=defaultEvents.filter(event=>event.enabled!==false&&
  Boolean(event.sleep)===life.sleeping&&(!event.sleep||pending===null)&&
  (event.trigger!=='woke_recent'||life.woke>0&&now-life.woke<=3*hour)&&
  (event.trigger!=='sleepy'||state.sleepy));
 if(!life.sleeping)options.push(...eligibleEvents(lifeEvents,state,now));
 let picked=null;
 if(count<balance.eventLimit&&now-old.last>=balance.eventGap*hour&&Math.random()*100<balance.eventChance&&options.length){
  const event=options[Math.floor(Math.random()*options.length)];
  if(!event.id.startsWith('event-x-')||window.MomAlarmPetSave?.claimLifeEvent?.(life.id,event.id))picked=event;
 }
 const applied=careTransaction(s=>{
  const record=s.newborn.events;
  record.slot=slot;record.attempt=now;record.day=day;record.count=count;
  if(!picked)return true;
  if(picked.id==='coin'&&!rewardCoin(s.shop,day+'-'+Math.floor(now/hour),now)){picked=null;return true}
  record.count++;record.last=now;
  if(picked.id==='dream')record.dream=now;
  if(Object.hasOwn(memories,picked.id))remember(s,picked.id,now);
  return true;
 });
 if(applied&&picked&&!picked.sleep)showLifeEvent(picked);
}
function pollPetRules(){
 if(!rulesGardenOpen())return;
 const now=performance.now();
 if(now-lastRulesPoll<60000)return;
 lastRulesPoll=now;
 window.MomAlarmPetSave?.requestPetRulesRefresh?.();
}
function refreshPetRules(){
 if(!rulesGardenOpen())return;
 acceptPetRules(window.MomAlarmPetSave?.readPetRules?.());
 advance(life);
 if(!applyPetRules(life))return;
 save();
 if(isEgg())badge();else pocket();
 if(!blocked&&lifePage==='garden')notice('小恐龙的成长规则已更新');
}
window.petRulesChanged=refreshPetRules;
window.petPollRules=pollPetRules;
async function start(){
 const movement=await fetch('./v13-motion.json?v=13').then(r=>{if(!r.ok)throw Error('movement: '+r.status);return r.json()});
 configureStages(movement.stages);configureJobs(movement.jobs);growthDuration=movement.growth.duration;
 prone.src="prone.png";await Promise.all([loadCareArt(),loadToys(),shell.decode(),prone.decode(),loadFaces(images),...Object.keys(catalog).map(async id=>{
  const path=getAsset({id,variant:id}).path,img=new Image();
  img.src=path;await img.decode();images.set(path,img)
 })]);
 const schema=await fetch('./newborn-rules.json').then(r=>r.json());
 let careConfig={};
 try{careConfig=JSON.parse(window.MomAlarmPetSave?.readNewbornCare?.()||'{}')}catch{}
 configureCare(schema,careConfig);
 const raw=null,legacy=null;
 life=shiftTrialStage(migrateNative(null),'late');
 life.sim=((12-new Date().getHours()+24)%24)*3600000;life.scene='day';life.name='小诺';
 seedCoins(life.shop,100,life.last);
 for(const key of ['milk','strawberry','blossom'])stockSample(life.shop,'sup-'+key,3,life.last);
 life.shop.slots={headwear:'hat',neckwear:'scarf',lamp:'lamp',nest:'sleepNest',blanket:'quiltPink'};
 
 if(life.newborn?.sick?.plan)lastIllness={id:life.id,end:life.newborn.sick.plan.end};
 let offers=[];
 try{offers=JSON.parse(window.MomAlarmPetSave?.readPetContent?.()||'[]')}catch{}
 installContentCatalog(offers,life.shop);
 try{
  const events=JSON.parse(window.MomAlarmPetSave?.readLifeEvents?.()||'[]');
  if(Array.isArray(events)&&events.length<=24)lifeEvents=events;
 }catch{}
 acceptPetRules(window.MomAlarmPetSave?.readPetRules?.());
 if(raw===null&&legacy===null)startPetStageRules(life);
 const before=life.last+life.sim;
 advance(life);applyPetRules(life);summary(before);
 if(nativeTrial()){
  trialSeed=structuredClone(life);life=structuredClone(trialSeed);
  testingEgg=true;window.petRequestTrial=true;
 }
  setupEgg();save();reset();gardenControls();controls();
 mountTrialAnimation();
 $('trialAnimationExtra').append($('carePreviewOpen'));
 $('carePreviewOpen').hidden=false;
 for(const button of buttons){
   if(button!==feed)button.onclick=()=>interact(button.dataset.action);
  }
  const openFood=()=>{
   if(lifePage!=='garden'||life.school.active||life.work.active)return;
   removeBerry();pet.down=0;showTray(true);
  };
  feed.onclick=()=>{
   if(pet.tray){showTray(false);return}
   if(pet.afterWake===openFood){pet.afterWake=null;return}
   if(gesture||dragToy!==null||flight||!pauseForGarden())return;
   wakeFor(openFood);
  };
 for(const el of [canvas,...$('choices').children]){
  el.onpointerdown=down;el.onpointermove=move;
  el.onpointerup=el.onpointercancel=el.onlostpointercapture=end;
  el.oncontextmenu=e=>e.preventDefault()
 }
 canvas.onkeydown=e=>{
  if(!['Enter',' '].includes(e.key)||e.repeat||pet.state!=='sleeping')return;
  e.preventDefault();quiltGesture=null;setQuilt(!covered());
 };
 $('nap').onclick=()=>{
  if(dragToy!==null||gesture||flight||!pauseForGarden())return;
  if(pet.state==='sleeping')pet.wake(true);else pet.start('drowsy');
  ui()
 };
 window.addEventListener('blur',cancel);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){closeCarePreview();trialAnimation?.stop();careUI?.cancel()}else trialPanel?.showDockActions(Boolean(trialAnimation?.playing()))});
 window.addEventListener('pagehide',()=>{closeCarePreview();trialAnimation?.stop();careUI?.cancel()});
 document.addEventListener('visibilitychange',cancel);
 document.addEventListener('visibilitychange',()=>sync());
 window.addEventListener('pagehide',sync);
 window.addEventListener('pageshow',()=>{sync();playback()});
 document.addEventListener('visibilitychange',()=>{playback();trialPanel?.syncShell()});
 new ResizeObserver(()=>{if(!document.hidden)draw(0)}).observe(canvas)
}
import {shiftTrialStage} from './trial-tools.js?v=16.1'
import {setTrialStock as stockSample,setTrialBalance as seedCoins} from './goods.js?v=16.1'
function mushroom(c,on){
 function oval(x,y,w,h,color){
 c.beginPath();c.ellipse(x,y,w,h,0,0,7);c.fillStyle=color;c.fill()
 }
 oval(1040,812,97,25,'#945947')
 oval(1040,706,47,108,on>.5?'#ffe99f':'#ddd4bc')
 oval(1040,592,135,102,'#a54a38')
 oval(1040,581,130,98,'#e47851')
 for(const [x,y,r] of [[974,565,21],[1050,515,17],[1116,570,22]])oval(x,y,r,r,'#ffe8b8')
 oval(1040,625,126,39,on>.5?'#fff2bc':'#bfa890')
}
function plush(c){
 for(let i=0;i<65;i++){
 const t=i*.097;c.beginPath();c.arc(650+498*Math.cos(t),979+99*Math.sin(t),31,0,7);c.fillStyle='#fff0d0';c.fill()
 }
}
function restDemo(sleep){
 care(life,sleep?'nap':'wake');life.sleepQuilt=true;reset();save()
}
$('bed').onclick=()=>restDemo(!life.sleeping)
$('wash').onclick=()=>{if(life.sleeping)restDemo(false);$('bathOpen').click()}
$('hourBtn').onclick=()=>{
 life.scene=({day:'dusk',dusk:'night',night:'day'})[life.scene]
 $('hourBtn').textContent=({day:'白天',dusk:'黄昏',night:'夜晚'})[life.scene];light()
}
let adultView=false
function toggleAdult(enabled){
 adultView=enabled
 main.classList.toggle('adultArt',enabled)
 $('adultDemo').textContent=enabled?'切回幼年':'成年预览'
 if(enabled)shiftTrialStage(life,'late')
 if(enabled&&life.sleeping)restDemo(false)
}
$('adultDemo').onclick=()=>toggleAdult(!adultView)
const sheet=$('sheet')
function page(title,body,actions){
 sheet.classList.remove("gridMenu")
 sheet.innerHTML='<h2>'+title+'</h2>'+body
 for(const [i,[name,action]] of actions.entries()){
  const button=document.createElement('button')
  button.textContent=name;button.onclick=action
  if(!i)button.className='go'
  sheet.append(button)
 }
 if(title!=='试玩总览'){const home=document.createElement('button');home.textContent='试玩总览';home.onclick=()=>$('overview').onclick();sheet.append(home)}
 if(!sheet.open)sheet.showModal()
 sheet.scrollTop=0
}
const closeSheet=()=>sheet.close()
const potato=document.createElement('div')
potato.id='potato';potato.hidden=true
potato.innerHTML=`<svg viewBox="0 0 130 150"><ellipse cx="63" cy="128" rx="61" ry="16" fill="#75462e38"/>
<g fill="#a24b47" stroke="#703945" stroke-width="4"><path d="M9 112Q10 79 63 75Q97 74 121 61Q123 111 71 124Q17 141 9 112Z"/>
<path d="M13 109Q19 81 62 79L85 76Q65 113 13 109Z" fill="#ffba48"/>
<path d="M26 98L37 91M51 87L57 86" stroke="#fff2ae" stroke-linecap="round"/></g>
<g fill="none" stroke="white" stroke-width="6" stroke-linecap="round">${[36,58,80].map((x,i)=>'<path style="animation-delay:-'+i*.6+'s" d="M'+x+' 65q10-13 0-23t2-23"/>').join('')}</g></svg>`
garden.append(potato)
function stock(){
 const slots=life.shop.slots
 const goodsList=[['围','针织围巾','neckwear','scarf'],['帽','针织帽','headwear','hat'],['被','毛绒被子','blanket','quiltPink'],['垫','毛绒睡垫','nest','sleepNest'],['灯','蘑菇暖灯','lamp','lamp']]
 page('冬日小铺','<p>试用不扣金币 · 刷新后恢复样例</p>',[
 ...goodsList.map(([,name,key,id])=>[(slots[key]===id?'收起　':'试用　')+name,()=>{
  if(slots[key]===id)delete slots[key];else slots[key]=id
  closeSheet();restDemo(['blanket','nest','lamp'].includes(key))
 }]),
 [life.lampOn===false?'点亮暖灯':'熄灭暖灯',()=>{
 slots.lamp='lamp';life.lampOn=life.lampOn===false;closeSheet();restDemo(true)
 }],
 [(potato.hidden?'摆上':'收起')+'　烤红薯',()=>{potato.hidden=!potato.hidden;closeSheet()}],
 ['闹钟首页 · 语音卡样稿',voiceCard],['返回花园',closeSheet]])
}
$('winterShop').onclick=stock
function voiceCard(){
 page('早安，小诺',`<div class="voice"><b>07:30</b><p>周一至周五</p><strong>▶　与诺的语音　 0:12</strong></div><p>语音卡薄霜样稿 · 仅展示</p>`,[['回到冬日小铺',stock]])
}
const cardSVG=`<svg viewBox="0 0 360 260" xmlns="http://www.w3.org/2000/svg">`
const mountainScene=`
<rect width="360" height="260" fill="#cee3dd"/><circle cx="277" cy="56" r="33" fill="#fff0bd"/>
<path fill="#8ab5b0" d="M0 89Q57 28 100 107Q154 15 198 89L236 112Q300 75 360 38V260H0Z"/>
<path fill="#528885" d="M0 145Q52 116 114 139T233 117Q290 68 360 95V260H0Z"/>
<path fill="#e2ede3" opacity=".65" d="M0 128Q70 150 202 123T360 130V166Q253 135 168 166T0 148Z"/>
<path fill="#2d625e" d="M0 155Q45 126 115 179Q255 211 360 137V260H0Z"/>
<g transform="translate(240 146)"><path stroke="#993d27" stroke-width="9" d="M-41 63V-22M41 63V-22M-20 56V-22M20 56V-22"/>
<path id="eaves" fill="#234546" stroke="#dec08a" stroke-width="3" d="M-75-39Q-47-23 0-63Q47-23 75-39L59-24H-59Z"/>
<use href="#eaves" transform="translate(0 -25) scale(.68)"/>
<rect x="-35" y="-24" width="70" height="22" fill="#74382b"/><text text-anchor="middle" y="-8" font-size="13" fill="#ffdc92">青城山</text>
<path fill="#97a6a0" d="M-40 41H40L98 114H-98Z"/><path stroke="#637874" stroke-width="5" d="M-49 55H49M-62 70H62M-76 88H76M-88 105H88"/></g>`
const mountainCaption=`<text x="16" y="31" fill="#24534c" font-size="20" font-weight="700">青城山</text><text x="16" y="51" fill="#326760" font-size="11" letter-spacing="2">四川 · 都江堰</text>`
const mountain=cardSVG+mountainScene+mountainCaption+'</svg>'
{
const icon='<img src="bell.svg" alt="青城山竹编铃铛">'
const portrait='<canvas id="visitor" width="720" height="620"></canvas>'
function animateTrip(id,still=false,canvas=$('visitor'),card=0){
 const c=canvas.getContext('2d'),clip=pet.actions[id],start=performance.now()
 function frame(t){
  if(!sheet.open||!c.canvas.isConnected)return
  const time=still||reducedMotion.matches?810:(t-start)%clip.durationMs
  const pose=stagePose(babyPose(trialClipPose(clip,time),sizeNow()),card>=4?'adultArt':life.stage)
  if(card){
   const up=[1,5,9,10,11,12].includes(card)
   if(up)Object.assign(pose.head,{nod:-.85,tilt:card===9?12:6,shiftY:-15})
   if([2,7,8].includes(card))Object.assign(pose.head,{nod:.94,tilt:-9,shiftY:22})
   if(card===3)pose.head.tilt=12
   if(up){
    for(const eye of [pose.leftEye,pose.rightEye]){
     eye.y=-13
     eye.x=-12
    }
   }
   if(card===4)Object.assign(pose.leftArm,{x:-52,y:-18,rotation:87})
   if(card===8)Object.assign(pose.leftArm,{x:-56,y:39,rotation:64})
   if(card===11)Object.assign(pose.leftArm,{y:-60,rotation:148})
   if(card===6)pose.leftFoot.y=-44
   if(card===12){
    Object.assign(pose.leftFoot,{x:44,y:42,rotation:-11})
    Object.assign(pose.rightFoot,{x:-40,y:42,rotation:11})
    pose.root.y=-38
   }
   if(card===10){
    Object.assign(pose.leftArm,{rotation:205,x:-71,y:-140})
    Object.assign(pose.rightArm,{rotation:8,y:-16})
   }
  }
  // Leave room for the taller adult pose and pompom, keeping feet anchored.
  c.resetTransform();c.clearRect(0,0,720,canvas.height)
  c.setTransform(.51,0,0,.51,26,48+canvas.height-620)
  if(id==='droop')pose.mouth.opacity=0
  const rig=render(c,pet.rest,0,images,pose)
  const outfit=canvas.closest('.print')?.querySelector('[data-layer="outfit"]')
  if(outfit){
   const clothes=outfit.getContext('2d')
   clothes.resetTransform()
   clothes.clearRect(0,0,outfit.width,outfit.height)
   clothes.setTransform(c.getTransform())
   drawWear(clothes,rig,{headwear:'hat',neckwear:'scarf'})
  }else drawWear(c,rig,life.shop.slots)
  if(id==='droop'){
   const {x,y}=rig.mouth.point
   c.strokeStyle='#b65b40';c.lineWidth=10;c.lineCap='round'
   c.beginPath();c.moveTo(x-24,y+6);c.quadraticCurveTo(x,y-16,x+24,y+6);c.stroke()
  }
  if(!still&&!reducedMotion.matches)requestAnimationFrame(frame)
 }
 frame(start)
}
const travel={away:false,walk:false,read:false,missed:false,returning:false}
const scene=(extra='')=>'<div class="scene">'+portrait+extra+'</div>'
let route=0
const target=()=>routes[route]
function destinations(){
 const unlocked=stages[life.stage].actions.includes('work')
 page('想去哪儿走走？','<p>解锁打工即可散步、去四川省内旅行。成年后开放省外与海外。</p>',
 [...(unlocked||adultView?[['无名散步 · 40 分钟',()=>askOut(true)],
 ...routes.slice(0,adultView?13:4).map((name,i)=>[name,()=>{route=i;askOut(false)}])]:[]),
 ['我的背包',backpack],['返回花园',closeSheet]])
}
function askOut(walk){
 travel.walk=walk
 page('小诺想出门',scene()+'<p>'+(walk?'妈妈，我想出去散散步！':'妈妈，我想去'+target().split('｜').pop()+'看看，可以吗？')+'</p>',
 [['查看费用',fare],['再想想',destinations]])
 animateTrip('bounce')
}
function depart(){
 closeSheet();restDemo(false)
 Object.assign(travel,{away:true,returning:false,read:false,missed:false})
 main.classList.add('away');$('trip').textContent=travel.walk?'散步':'邮箱'
 countdown(travel.walk?2400:1125)
}
garden.insertAdjacentHTML('beforeend','<div id="awayNote"></div>')
let clockTimer
function countdown(seconds){
 clearInterval(clockTimer)
 const note=$('awayNote'),end=Date.now()+seconds*1000
 note.innerHTML='<b>'+(travel.returning?'小诺正在回家':travel.walk?'小诺去散步啦':'小诺在'+target()+'')+'</b><span id="leftTime"></span>'
 function add(label,fn){
  const b=document.createElement('button');b.textContent=label;b.onclick=fn;note.append(b)
 }
 if(travel.returning)add('预览到家',arrive)
 else{
  if(!travel.walk)add('查看明信片',postcard)
  add('提前叫回',recall)
  add('预览自然到家',arrive)
 }
 function tick(){
  const s=Math.max(0,Math.ceil((end-Date.now())/1000))
  $('leftTime').textContent='距回家 '+Math.floor(s/60)+':'+String(s%60).padStart(2,'0')+' · 示例'
  if(!s)arrive()
 }
 tick();clockTimer=setInterval(tick,1000)
}
function recall(){
 page('我还没玩够…',scene()+'<p>妈妈，再玩一小会儿，好吗？</p>',
 [['好，再玩一会儿',closeSheet],['坚持叫回',()=>{
 closeSheet()
 if(travel.walk)return arrive()
 travel.returning=true;countdown(600)
 }]])
 animateTrip('droop')
}
function postcard(){
 page(target()+'寄来的明信片',cardArt(route)+'<p>'+places[route][2]+'</p>',
 [['放大明信片',()=>showPlace(route,postcard,letter)],['打开游戏邮箱',mail],['看看花园',closeSheet]])
 paintCards()
}
function incoming(){
 page('小诺的视频来电',scene()+'<p>模拟来电 · '+target()+'</p>',
 [['接听',videoDemo],['预览未接',()=>{travel.missed=true;mail()}],['回花园',closeSheet]])
 animateTrip('gaze')
}
function videoDemo(){
 travel.missed=false
 page('小诺 · 模拟通话','<div class="photo call">'+landscape(route)+portrait+'</div><p>妈妈，看看我身后！</p>',
 [['结束通话',mail],['预览到家',arrive]])
 animateTrip('beg')
}
function arrive(){
 clearInterval(clockTimer);main.classList.remove('away');$('trip').textContent='旅行'
 travel.away=false
 if(!travel.walk)updateDot()
 page('妈妈，我回来啦！',scene(travel.walk?'':souvenir(route)),
 travel.walk?[['回花园',closeSheet]]:[['打开邮箱',mail],['回花园',closeSheet]])
 animateTrip('joy')
}
let received=false, balanceDemo=100, low=false
const envelope='<svg width="42" height="34" viewBox="0 0 48 38"><rect x="2" y="6" width="44" height="30" rx="6" fill="#ffd295" stroke="#ad653e" stroke-width="2"/><path d="M4 9L24 24 44 9" fill="#fff5dc" stroke="#ad653e" stroke-width="2"/><path fill="#bc5143" d="M24 31Q7 14 24 19Q41 14 24 31"/></svg>'
function updateDot(){
 $('inbox').classList.toggle('unread',!travel.read)
}
function mail(){
 page('我的邮箱','',[
 [(travel.read?'已读':'未读')+' · 小诺　'+target()+'来信'+(packedItems.has(route)?' · 已领取':''),letter],
 ['与诺的礼物 · 一封短信',()=>gift(false)],['与诺的礼物 · '+(received?'已领取':'可领取'),()=>gift(true)],
 ['旅行收藏',albumView], [travel.missed?'未接来电 · 模拟回拨':'预览小诺来电',incoming],['回花园',closeSheet]])
 for(const b of [...sheet.querySelectorAll('button')].slice(1,3))b.insertAdjacentHTML('afterbegin',envelope)
}
function gift(items){
 page('与诺的礼物',envelope+'<p>发件人 · 与诺</p><p>'+(items?'给你留了点路上的零花钱，还有一份热乎乎的点心。':'今天的云像一顶白帽子。等你回来，我们一起看晚霞吧。')+'</p>'+(items?'<div class="gift">金币 × 12　烤红薯 × 1</div>':''),
 [...(items&&!received?[['领取全部',()=>{received=true;balanceDemo+=12;gift(true)}]]:[]),
 ...(items&&received?[['已领取 · 去背包',backpack]]:[]),['返回邮箱',mail]])
}
const packedItems=new Set()
function letter(){
 travel.read=true;updateDot()
 const [,item,note]=places[route]
 page('小诺 · '+target()+'来信','<div class="mini">'+cardArt(route)+'</div><p class="note">'+note+'</p><div class="bag">'+souvenir(route)+item+'</div>',[
 ['放大明信片',()=>showPlace(route,letter,letter)],
 [packedItems.has(route)?'已领取 · 在暖窝试摆':'领取纪念品',()=>{
 packedItems.add(route);zoomGift(route,letter)
 }],['旅行收藏',albumView],['返回邮箱',mail]])
 paintCards()
 sheet.querySelector('.mini').onclick=()=>showPlace(route,letter,letter)
}
function place(index){
 if(travel.away){clearInterval(clockTimer);travel.away=false;main.classList.remove('away');$('trip').textContent='旅行'}
 closeSheet();$('bell')?.remove()
 const fixture={挂钩:'hook',木架:'ledge',软木板:'board',磁贴板:'board magnet'}[places[index][3]]
 garden.insertAdjacentHTML('beforeend','<div id="bell" class="'+fixture+'">'+souvenir(index)+'</div>')
 restDemo(true)
}
function backpack(){
 page('我的背包','',[
 ...[...packedItems].map(i=>[places[i][1]+' · 摆进暖窝',()=>place(i)]),['示例背包 · 全部纪念品',sampleBag],
 ...(received?[['烤红薯 · 摆到花园',()=>{potato.hidden=false;closeSheet()}]]:[]),
 ...($('bell')?[['收回纪念品',()=>{$('bell').remove();backpack()}]]:[]),
 ['旅行收藏',albumView],['返回邮箱',mail],['回花园',closeSheet]])

}
function fare(){
 const cost=travel.walk?0:28,amount=low?3:balanceDemo
 page('出发前 · 示例','<div class="gift">费用 '+cost+' 金币　余额 '+amount+' 金币</div><p id="reward" role="status">'+(amount<cost?'金币不足':'准备好了吗？')+'</p>',[
 ...(amount>=cost?[['确认出发',()=>{balanceDemo-=cost;travel.read=false;updateDot();depart()}]]:[]),
 [low?'恢复余额':'体验余额不足',()=>{low=!low;fare()}],
 ...[['零花钱',5],['课程奖学金',10],['首次毕业奖励',20]].map(([name,n])=>[name,()=>{$('reward').textContent=name+'　+'+n+' 金币 · 示例'}]),
 ['返回',destinations]])
}
$('trip').onclick=()=>travel.away?(travel.returning?arrive():travel.walk?recall():mail()):destinations()
$('inbox').onclick=mail
$('collection').onclick=$('album').onclick=albumView
$('fitDemo').onclick=()=>page('针织围巾','<p>选好阶段后，轻摸头顶或轻点身体。</p>',
 ['late','young','adult'].flatMap(stage=>['待机','互动'].map((label,i)=>[(stage==='adult'?'成年样板':stages[stage].name)+' · '+label,()=>{
 closeSheet();toggleAdult(stage==='adult');shiftTrialStage(life,adultView?'late':stage);Object.assign(life.shop.slots,{neckwear:'scarf',headwear:'hat'})
 restDemo(false);if(i)pet.perform('joy','好暖和呀')
 }])))
window.openSample=()=>{
 updateDot()
 $('overview').onclick=overview
 if(location.hash==='#overview')overview()
 if(location.hash==='#adult')toggleAdult(true)
 if(location.hash==='#cards')albumView()
 if(location.hash==='#bath')$('wash').click()
 if(location.hash==='#travel')destinations()
 if(location.hash==='#scarf')$('fitDemo').click()
}
// Destination, keepsake, handwritten note, display, portrait framing and pose.
// Coordinates are in the 360 × 260 postcard, with y measured at the feet.
const places=[
 ['青城山','竹编铃铛','妈妈，山路绕了好几个弯。我在山门前歇脚，听见小铃铛也在喘气，叮、叮、叮。','挂钩'],
 ['四川科技馆','火箭徽章','我跟着小火箭倒数，三、二、一！它飞过屋顶的时候，我的两只脚也离地啦。','软木板',78,229,177,'bounce',true],
 ['九寨沟 · 五花海','碧水吊坠','我坐在栈道边看一片红叶。它游过水底的树枝，连一点儿都没碰到。','挂钩',278,228,154,'look'],
 ['墨石公园 · 木雅石林','石林摆件','我在木雅石林旁歪了歪头。那块尖石头也有背鳍，妈妈，它是不是在学我？','木架',81,244,173,'seek',true],
 ['新疆火焰山','赤焰挂件','我学着拿叶子扇火焰山。扇了三下，红山纹丝不动，倒是我的脸凉快啦。','挂钩',269,242,175,'sway'],
 ['布达拉宫','红白宫磁贴','我数着红宫上面的金屋顶，一只白鸟飞过来，害我又从一开始数了。','磁贴板',285,242,153,'gaze'],
 ['北京故宫 · 太和殿','宫灯','我踩着太和殿前的石砖，一格跳一下。回头一看，小脚印怎么走歪了？','挂钩',80,235,166,'shift',true],
 ['哈尔滨冰雪世界','冰晶城堡','我从冰滑梯边滚来一颗雪球。蓝光一照，它就变成一颗小月亮了。','木架',282,243,157,'hug'],
 ['三亚海边 · 天涯海角','贝壳','天涯石旁边，浪花送来一枚贝壳。我刚伸出小爪子，它又想把贝壳带走！','木架',243,239,172,'look'],
 ['日本·东京｜浅草寺雷门','迷你雷门灯笼','我仰起头才看全「雷門」两个字。要是住进这盏红灯笼，尾巴都能在里面打个转！','挂钩',78,250,186,'gaze',true],
 ['美国·纽约｜自由女神像','铜绿小火炬','渡轮晃了一下，我赶紧扶住栏杆。另一只爪子还举得高高的，像不像她？','木架',260,262,204,'beg'],
 ['英国·伦敦｜大本钟','钟楼台钟','我隔着泰晤士河数钟声。红巴士开过来，叮、叮……哎，我数到第几下啦？','木架',86,245,172,'beg',true],
 ['法国·巴黎｜埃菲尔铁塔','黄铜镂空铁塔','我站在特罗卡德罗的台阶上看铁塔。三只鸽子一阶一阶跳下来，也挤在我旁边仰起头。','木架',264,233,149,'gaze']
]
const routes=places.map(p=>p[0])
function souvenir(i){
 return i?'<img src="cards/gift-'+i+'.svg" alt="'+places[i][1]+'">':icon
}
function landscape(i){
 return i?'<img class="scenery" src="cards/'+i+'.svg" alt="'+routes[i]+'">':mountain
}
// This choice belongs only to the current preview page.
let cardOutfit='winter'
function outfitSwitch(){
 return '<div class="outfitSwitch" role="group" aria-label="明信片穿搭">'+
  [['winter','冬装'],['plain','常服']].map(([key,label])=>
   '<label><input type="radio" name="cardOutfit" value="'+key+'" '+(cardOutfit===key?'checked':'')+'><span>'+label+'</span></label>'
  ).join('')+'</div>'
}
sheet.addEventListener('change',event=>{
 if(event.target.name!=='cardOutfit')return
 cardOutfit=event.target.value
 sheet.dataset.outfit=cardOutfit
})
function cardArt(i){
 const [,,,,x,y,w,,flip]=places[i]
 const style=i?'left:'+(x-w/2)/3.6+'%;width:'+w/3.6+'%;bottom:'+(260-y)/2.6+'%;transform:scaleX('+(flip?-1:1)+')':''
 const size=' width="720" height="'+(i>=4?730:620)+'" style="'+style+'"'
 const rail=i===10?'<svg class="rail" viewBox="0 0 360 260"><path d="M18 260V236M132 260V227M315 260V214" stroke="#354d57" stroke-width="9"/><path d="M0 237L360 212" stroke="#733e30" stroke-width="12"/><path d="M0 234L360 209" stroke="#f0aa64" stroke-width="5"/></svg>':''
 const back=!i?cardSVG+mountainScene+'</svg>':rail?landscape(i):'<img src="cards/back-'+i+'.svg" alt="'+routes[i]+'">'
 const front=!i?cardSVG+mountainCaption+'</svg>':rail||'<img src="cards/front-'+i+'.svg" alt="">'
 return '<div class="photo print"><div data-layer="background">'+back+'</div>'+
  '<canvas data-layer="pose" data-pose="'+i+'"'+size+'></canvas>'+
  '<canvas data-layer="outfit" aria-hidden="true"'+size+'></canvas>'+
  '<div data-layer="foreground" aria-hidden="true">'+front+'</div></div>'
}
function paintCards(){
 sheet.querySelectorAll('[data-pose]').forEach(canvas=>{
  const i=Number(canvas.dataset.pose)
  animateTrip(places[i][7]||'joy',true,canvas,i)
 })
}
function showPlace(i,back,read=()=>readNote(i,back)){
 page(routes[i],outfitSwitch()+'<div class="magnifier">'+cardArt(i)+'</div>',[
 ['阅读留言',read],['放大细节',toggleZoom],
 ...(back===albumView?[['下一张 · '+routes[(i+1)%routes.length],()=>showPlace((i+1)%routes.length,albumView)]]:[]),
 ['返回',back]])
 paintCards()
 const viewport=sheet.querySelector('.magnifier')
 function toggleZoom(){
  const zoom=viewport.classList.toggle('zoom')
  sheet.querySelectorAll('button')[1].textContent=zoom?'还原画面':'放大细节'
  if(zoom){
   viewport.scrollLeft=(viewport.scrollWidth-viewport.clientWidth)/2
   viewport.scrollTop=(viewport.scrollHeight-viewport.clientHeight)/2
  }
 }
 viewport.onclick=toggleZoom
}
function readNote(i,back){
 const [name,item,note]=places[i]
 page(name,cardArt(i)+'<p class="note">'+note+'</p><div class="bag">'+souvenir(i)+item+'</div>',[
 [packedItems.has(i)?'已领取 · 在暖窝试摆':'领取纪念品',()=>{packedItems.add(i);zoomGift(i,()=>readNote(i,back))}],
 ['再看大图',()=>showPlace(i,back)],['返回',back]])
 paintCards()
}
function zoomGift(i,back){
 page(places[i][1],'<div class="bigGift">'+souvenir(i)+'</div><p>暖窝 · '+places[i][3]+(i===11?'　仅作装饰':'')+'</p>',[['在暖窝试摆',()=>place(i)],['返回',back]])
}
function sampleBag(){
 page('示例背包','<p>点开可放大，摆放会替换上一件。</p>',places.map(([name,item],i)=>[item+' · '+places[i][3],()=>zoomGift(i,sampleBag)]))
 places.forEach((_,i)=>sheet.querySelectorAll('button')[i].insertAdjacentHTML('afterbegin',souvenir(i)))
}
function albumView(){
 page('旅行收藏','<p>13 张明信片 · 轻点放大</p>'+outfitSwitch()+'<div class="prints"></div>',[['我的背包',backpack],['回花园',closeSheet]])
 const album=sheet.querySelector('.prints')
 places.forEach(([name],i)=>{
  const button=document.createElement('button')
  button.innerHTML=cardArt(i)+'<span>'+name+'</span>'
  button.onclick=()=>showPlace(i,albumView)
  album.append(button)
 })
 paintCards()
}
function stopTrip(){
 clearInterval(clockTimer)
 Object.assign(travel,{away:false,returning:false})
 main.classList.remove('away')
 $('trip').textContent='旅行'
}
function gardenSample(sleep){
 stopTrip();closeSheet();restDemo(sleep)
}
function bathSample(id){
 gardenSample(false)
 if(id!=='soap')stockSample(life.shop,'sup-'+id,3,life.last)
 $('wash').click()
 document.querySelector('#bathGoods input[value="'+id+'"]').click()
 $('bathQuick').click()
}
function overview(){
 page('试玩总览','<p>暖暖的冬天 · 刷新重置示例</p>',[
 ['旅行地图 · 直达各状态',routeMenu],
 ['旅行收藏 · 明信片',albumView],['示例背包',sampleBag],
 [adultView?'切回幼年后期':'一键成年',()=>{
 shiftTrialStage(life,'late');toggleAdult(!adultView);gardenSample(false)
 }],
 ['语音模仿',()=>mimic(0)],['响铃样板',()=>ringSample(false)],
 ['冬季花园',()=>gardenSample(false)],['暖窝',()=>gardenSample(true)],
 ['冬物',()=>{stopTrip();stock()}],['围巾试戴',()=>{stopTrip();$('fitDemo').click()}],
 ['普通洗澡',()=>bathSample('soap')],['付费洗澡 · 牛奶',()=>bathSample('milk')],
 ['邮箱',mail],['示例附件',()=>gift(true)],
 ['金币反馈',()=>{stopTrip();route=0;travel.walk=false;low=false;fare()}],
 ['隐藏内容预览／有剧透',()=>{
 page('月球 · 构图初稿','<div class="photo"><img width="100%" src="sky-sample.png">'+portrait+'</div><p>成年并完成四川科技馆旅行后，由小诺主动提出，妈妈同意才出发。</p>',[])
 animateTrip('joy',true)
 }],['关闭',closeSheet]])
 sheet.classList.add('gridMenu')
}
function routeMenu(){
 page('选择目的地','<p>试玩直达 · 跳过成长和费用</p>',[
 ['无名散步',()=>jumpMenu(-1)],
 ...routes.map((name,i)=>[name,()=>jumpMenu(i)])])
 sheet.classList.add('gridMenu')
}
function jumpMenu(i){
 const walk=i<0
 function jump(fn){
 stopTrip();route=walk?0:i
 if(i>=4)toggleAdult(true)
 Object.assign(travel,{walk,read:false,missed:false})
 fn()
 }
 page(walk?'无名散步':routes[i],walk?'<p>散步不寄明信片，叫回即到家。</p>': cardArt(i),[
 ['出发请求',()=>jump(()=>askOut(walk))],['途中',()=>jump(depart)],
 ...(!walk?[['模拟通话',()=>jump(()=>{depart();incoming()})]]:[]),
 ['提前召回',()=>jump(()=>{depart();recall()})],
 ['回家',()=>jump(arrive)],
 ...(!walk?[['收信',()=>jump(letter)],['收藏大图',()=>jump(()=>showPlace(i,()=>jumpMenu(i)))]]:[]),
 ['换个目的地',routeMenu]])
 if(!walk)paintCards()
}
function mimic(i){
 const labels=['倾听','复述','等待']
 page('语音模仿 · '+labels[i],scene()+'<p class="echo">'+['妈妈说「早上好」 ♪','小诺学着说「早…早上好！」','小诺等妈妈再说一句 …'][i]+'</p><small>无声示例 · 不使用麦克风</small>',
 labels.map((label,j)=>[label,()=>mimic(j)]))
 animateTrip(['gaze','beg','bounce'][i])
}
function ringSample(egg){
 page('响铃预览 · 仅演示','<strong style="font-size:42px">07:30</strong><p id="ringText">起床啦，记得穿暖一点</p><div class="ringArt">'+(egg?'<img src="egg.png" alt="恐龙蛋">':portrait)+'</div>',
 [[egg?'切换小恐龙':'切换恐龙蛋',()=>ringSample(!egg)],['稍后提醒',()=>$('ringText').textContent='已暂停 · 示例 07:35'],['关闭提醒',overview]])
 if(!egg)animateTrip('bounce')
}
}

start().then(()=>window.openSample()).catch(error=>{console.error('花园加载失败',error);mood.textContent='加载失败，点此重试';$('bubble').onclick=()=>location.reload();$('help').onclick=()=>location.reload()})
