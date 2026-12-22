import {hatchNumbers,growthNumbers,startPetStageRules} from './pet-rules.js';
import {advance,care,fresh,rules} from './care.js?v=16.1';
import {stages,growthRules,H,monthDuration,progress,shortTime} from './stages.js?v=16.1';
import {courses,newSchool,startStudy,latestResult} from './school.js?v=15';
import {jobs,newWork,startWork,latestWork,hasSkill} from './work.js?v=15';
import {wallet,goods,setTrialBalance,setTrialStock,rewardCoin} from './goods.js?v=16.1';
import {balance,dayKey,defaultEvents,hour,illnessCheck,illnesses,initCare,medicalClock,memories,remember,supplies,treatment,unwell,updateLow} from './newborn.js';
import {confirmAction} from './soft-dialog.js?v=16.1';

const $=id=>document.getElementById(id);
const order=Object.keys(stages).filter(id=>stages[id].enabled);
const minute=60000,day=24*H,maxJump=30*day,maxExport=512*1024;
const at=s=>s.last+s.sim;
const firstWallet=(s,absolute)=>s.shop??=wallet(absolute,true);
const values=[['food','trialFood','饱腹'],['mood','trialMood','心情'],['energy','trialEnergy','精神'],['clean',null,'清洁']];
const nowDay=t=>{const d=new Date(t);return new Date(t-d.getTimezoneOffset()*minute).toISOString().slice(0,16)};
const within=(x,min,max)=>Number.isFinite(x)&&x>=min&&x<=max;
const idOK=(x)=>typeof x==='string'&&/^event-x-[a-z0-9][a-z0-9-]{0,31}$/.test(x);
const tempFile=/\.json$/i;

export function shiftTrialStage(s,target){
 if(!order.includes(target)||s.stage===target)return s;
 const t=at(s);
 if(target==='egg'){
  const egg=fresh(s.last);
  return {...egg,id:s.id,name:s.name,names:s.names,scene:s.scene,tastes:s.tastes,sim:s.sim};
 }
 if(s.stage==='egg'){
  Object.assign(s,rules.initial);
  s.born=t;s.egg.remaining=0;s.egg.cover=false;
 }
 s.stage=target;s.small=target==='newborn';s.age=0;initCare(s,t);
 s.growthCare={bonus:0,creditAge:0,recent:[]};startPetStageRules(s);
 firstWallet(s,t);
 // Lower stages are not allowed to run later activities. This changes only
 // the disposable projection, and never calls finishStage/credits a gift.
 if(order.indexOf(target)<3){s.school=newSchool();delete s.growth?.school}
 if(order.indexOf(target)<4){s.work=newWork();delete s.growth?.work}
 return s;
}
export function forceTrialIllness(s,id,severe=false){
 if(s.stage==='egg'||!Object.hasOwn(illnesses,id))return false;
 let t=at(s);
 if(s.shop.log.some(r=>r.source.startsWith('medicine:')&&r.source.endsWith(':'+t))){advance(s,s.last,1);t=at(s)}
 s.newborn.sick={id,at:t,worsens:t+(severe?0:Math.round(balance.worsenHours*hour)),seen:null,plan:null};
 remember(s,'sick',t);
 medicalClock(s,t);
 return true;
}
function recoverTrial(s){
 const illness=s.newborn?.sick;
 if(!illness)return false;
 if(!illness.plan&&!treatment(s,false,()=>false))return false;
 illness.plan.end=at(s);
 medicalClock(s,at(s));
 return !s.newborn.sick;
}
const stock=(s,id)=>{
 if(!s.shop)return 0;
 if(id.startsWith('sup-'))return s.shop.bath?.[id.slice(4)]?.length??0;
 if(id==='rename')return s.shop.cards??0;
 return goods[id]?.kind==='snack'?s.shop.snacks?.[id]??0:Number(Object.hasOwn(s.shop.owned,id));
};
function setNeeds(s,updates){
 for(const [key,value] of Object.entries(updates)){
  if(key==='clean'){if(s.newborn)s.newborn.clean=value}
  else s[key]=value;
 }
 if(s.newborn)updateLow(s,at(s));
 return s;
}
function safeFile(s){
 const out=structuredClone(s);
 // Time bounds and all accounting are validated on import, not here.
 return JSON.stringify({kind:'momalarm-temporary-trial',version:1,pet:out});
}
export function trialFilePet(raw){
 if(typeof raw!=='string'||new TextEncoder().encode(raw).length>maxExport)throw Error('文件过大');
 const envelope=JSON.parse(raw);
 if(envelope?.kind!=='momalarm-temporary-trial'||envelope.version!==1||!envelope.pet||typeof envelope.pet!=='object')throw Error('这不是临时试玩存档');
 const refs=envelope.pet.trialEventIds;
 if(refs!==undefined&&(!Array.isArray(refs)||refs.length>100||!refs.every(idOK)))throw Error('临时事件记录有误');
 if((envelope.pet.shop?.log?.length??0)>6000)throw Error('流水过长');
 return JSON.stringify(envelope.pet);
}
function create(tag,attrs={},body=''){
 const el=document.createElement(tag);Object.assign(el,attrs);if(body)el.textContent=body;return el;
}
function row(host,label=''){
 const e=create('div',{className:'trialToolRow'});if(label)e.append(create('strong',{},label));host?.append(e);return e;
}
function select(host,label){
 const e=create('select');e.setAttribute('aria-label',label);host.append(e);return e;
}
function options(select,entries){
 if(!select)return;
 const sig=JSON.stringify(entries);
 if(select.dataset.signature===sig)return;
 const old=select.value;
 select.replaceChildren(...entries.map(([id,label])=>create('option',{value:id},label)));
 if(entries.some(([id])=>id===old))select.value=old;
 select.dataset.signature=sig;
}
function number(host,label,min,max,step=1,value=''){
 const e=create('input',{type:'number',min:String(min),max:String(max),step:String(step),value:String(value),inputMode:step===1?'numeric':'decimal'});
 e.setAttribute('aria-label',label);const l=create('label',{},label+' ');l.append(e);host.append(l);return e;
}
function textBox(host){const e=create('pre',{className:'trialToolStatus'});host.append(e);return e}
function show(el,line){if(el&&el.textContent!==line)el.textContent=line}
function field(el,value){if(el&&document.activeElement!==el)el.value=value}
const display=ms=>shortTime(Math.max(0,ms));

export function bindTrialTools({life,enabled,active,mutate,restore,copyFormal,importTrial,notice,
 openBath,cancelBath,openShop,playEvent,previewEvent,loadedEvents}){
 const extra=key=>document.querySelector('[data-trial-tools-extra="'+key+'"]');
 const button=(host,label,fn)=>{
  const b=create('button',{type:'button'},label);b.onclick=()=>{if(active())fn()};host.append(b);return b;
 };
 const on=(id,fn)=>{const b=$(id);if(b)b.onclick=()=>{if(active())fn()}};
 const confirm=async(message,fn)=>{if(active()&&await confirmAction(message)&&active())fn()};
 const perform=(op,{observe=false,message='临时副本已更新',reset=true,settle=true}={})=>{
  if(!active())return false;
  try{
   const result=mutate(op,{observe,reset,settle});
   refresh();
   notice(result===false?'没有变更，请检查当前阶段或状态。':message);
   return result!==false;
  }catch{notice('临时操作未完成；正式存档未改变。');return false}
 };
 const setStage=(id)=>perform(s=>shiftTrialStage(s,id),{observe:true,message:'已切换阶段；没有发放成长奖励。'});
 const skip=(ms,msg)=>within(ms,0,maxJump)?perform(s=>advance(s,s.last,Math.round(ms)),{observe:true,message:msg}):notice('单次最多快进 30 天。');
 const stageControls=extra('time'),statControls=extra('values'),careControls=extra('care'),eventControls=extra('events'),taskControls=extra('tasks'),goodsControls=extra('goods');
 let stageSelect,stageStatus,virtualDate,cleanSlider,careStatus,disease,bathSupply,careStock,eventPick,eventStatus,taskKind,taskPick,taskStatus,goodsPick,itemStock,goodsLog;
 const exact={};let activateTaskRows=()=>{};
 if(enabled&&stageControls){
  const sr=row(stageControls,'自由选择成长阶段');
  stageSelect=select(sr,'成长阶段');options(stageSelect,order.map(id=>[id,stages[id].name]));
  stageSelect.onchange=()=>{if(active())setStage(stageSelect.value)};
  stageStatus=textBox(stageControls);
  const presets=row(stageControls,'快进');
  // Existing 30 minute and one-day buttons remain available.
  for(const [label,minutes] of [['10分钟',10],['1小时',60],['6小时',360],['7天',10080]])button(presets,label,()=>skip(minutes*minute));
  const custom=row(stageControls,'自定义');
  const n=number(custom,'数量',0,43200,.01,1),units=select(custom,'快进单位');
  options(units,[['60000','分钟'],['3600000','小时'],['86400000','天']]);
  button(custom,'快进',()=>skip(n.valueAsNumber*+units.value));
  const clock=row(stageControls,'临时时钟（仅向前）');virtualDate=create('input',{type:'datetime-local'});
  virtualDate.setAttribute('aria-label','设置临时时钟');clock.append(virtualDate);
  button(clock,'设为此时间',()=>{
   const destination=new Date(virtualDate.value).getTime(),delta=destination-at(life());
   if(!within(delta,0,maxJump)){notice('请选择未来 30 天内的试玩时间。');return}
   skip(delta,'临时时钟已快进，系统时间未改变。');
  });
  const light=row(stageControls,'光照预览');
  for(const [id,label] of [['day','白天'],['dusk','黄昏'],['night','夜晚'],['auto','跟随时间']])button(light,label,()=>perform(s=>{s.scene=id},{observe:true}));
  button(stageControls,'一键待成长',()=>perform(s=>{
   if(s.stage==='egg'||s.stage==='late')return false;
   s.age=progress(s).naturalRequired;s.growthCare.creditAge=Math.min(s.growthCare.creditAge,s.age);
  },{observe:true}));
 }
 if(enabled&&statControls){
  for(const [key,id,label] of values){
   const e=row(statControls,label+'精确调整');
   if(!id){
    cleanSlider=create('input',{type:'range',min:'0',max:'100'});
    cleanSlider.setAttribute('aria-label','清洁滑块');e.append(cleanSlider);
    cleanSlider.onchange=()=>perform(s=>setNeeds(s,{clean:cleanSlider.valueAsNumber}));
   }
   const input=number(e,label,0,100);exact[key]=input;
   const set=(value)=>{
    if(!within(value,0,100)){notice('请输入 0–100。');return}
    if(key==='clean'&&!life().newborn){notice('孵化后才有清洁值。');return}
    perform(s=>setNeeds(s,{[key]:value}),{message:key==='mood'&&value<rules.floor?'试玩强制心情低于正式自然下限。':'临时数值已更新。'});
   };
   button(e,'设置',()=>set(input.valueAsNumber));
   for(const v of [0,10,40,70,100])button(e,String(v),()=>set(v));
  }
  const preset=row(statControls,'全部状态');
  for(const v of [100,10])button(preset,'全部 '+v,()=>perform(s=>setNeeds(s,Object.fromEntries(values.map(([k])=>[k,v])))));
  const coins=row(statControls,'临时增加金币');
  for(const v of [100,500,1000])button(coins,'+'+v,()=>updateCoins((life().shop?.balance??0)+v));
 }
 if(enabled&&careControls){
  careStatus=textBox(careControls);
  const clean=row(careControls,'清洁快捷值');
  for(const v of [0,20,40,70,100])button(clean,String(v),()=>afterHatch(s=>setNeeds(s,{clean:v})));
  const bath=row(careControls,'用品及真实洗澡流程');
  bathSupply=select(bath,'清洁用品');careStock=number(bath,'库存',0,99,1,1);
  button(bath,'设置指定库存',()=>setStock(bathSupply.value,careStock.valueAsNumber));
  button(bath,'领取全部清洁用品',()=>afterHatch(s=>{
   for(const [id,item] of Object.entries(supplies))if(id!=='soap'&&!item.retired)setTrialStock(s.shop,'sup-'+id,Math.max(1,stock(s,'sup-'+id)),at(s));
  },{message:'用品已加入临时库存。'}));
  for(const [mode,label] of [['manual','手动洗澡'],['quick','快速洗澡']])button(bath,label,()=>{
   if(life().stage==='egg'){notice('请先切换到孵化后的阶段。');return}
   if(life().sleeping)perform(s=>{care(s,'wake',s.last)},{message:'已唤醒临时宠物。'});
   openBath?.(bathSupply.value.slice(4)||'soap',mode);
  });
  button(bath,'重置洗澡交互',()=>{cancelBath?.();notice('已停止临时洗澡，不扣用品。')});
  const illness=row(careControls,'强制患病（仅试玩）');disease=select(illness,'疾病');
  for(const [severe,label] of [[false,'触发轻症'],[true,'触发持续不适']])button(illness,label,()=>afterHatch(s=>forceTrialIllness(s,disease.value,severe),
   {observe:true,message:'已进入真实患病状态，可在花园点熊医生。'}));
  button(illness,'切换轻症／持续不适',()=>afterHatch(s=>{
   const i=s.newborn.sick;if(!i||i.plan)return false;
   i.worsens=unwell(s)?at(s)+Math.round(balance.worsenHours*hour):at(s);medicalClock(s,at(s));
  },{observe:true}));
  const protect=row(careControls,'保护与概率判定');
  button(protect,'解除当前保护',()=>afterHatch(s=>{s.newborn.protectUntil=0}));
  button(protect,'重置新生保护',()=>afterHatch(s=>{s.newborn.protectUntil=at(s)+Math.round(balance.birthProtection*hour)}));
  button(protect,'重置每日判定',()=>afterHatch(s=>{s.newborn.check=null},{settle:false}));
  button(protect,'执行正常概率判定',()=>afterHatch(s=>{
   if(s.newborn.sick||at(s)<s.newborn.protectUntil||s.newborn.check&&(dayKey(at(s))<=s.newborn.check.day||
     at(s)-s.newborn.check.at<balance.checkHours*hour))return false;
   illnessCheck(s,at(s));
  },{settle:false,message:'已按当前规则判定，结果见判定记录。'}));
  const treatmentRow=row(careControls,'治疗与康复');
  for(const h of [1,2,12])button(treatmentRow,'治疗快进 '+h+' 小时',()=>{
   if(!life().newborn?.sick?.plan){notice('请先在熊医生处开始护理。');return}skip(h*H);
  });
  button(treatmentRow,'立即康复',()=>afterHatch(recoverTrial,{observe:true,message:'已按护理逻辑结算康复。'}));
  button(treatmentRow,'重置医疗状态',()=>confirm('清除临时疾病、治疗与保护？保留历史流水和纪念。',()=>afterHatch(s=>{
   Object.assign(s.newborn,{sick:null,check:null,protectUntil:0,since:{}});updateLow(s,at(s));
  },{settle:false})));
 }
 function availableEvents(){return [...defaultEvents,...(loadedEvents?.()??[])].filter(e=>e&&typeof e.id==='string'&&typeof e.text==='string')}
 function selectedEvent(){return availableEvents().find(e=>e.id===eventPick?.value)}
 if(enabled&&eventControls){
  const e=row(eventControls,'当前加载的生活事件');
  eventPick=select(e,'生活事件');eventStatus=textBox(eventControls);
  eventPick.onchange=()=>refresh();
  button(e,'预览对白与动画（不记账）',()=>{
   const event=selectedEvent();if(!event)return;
   if(life().stage==='egg'){notice('请先切换到孵化后的阶段。');return}
   previewEvent?.(event);
  });
  button(e,'在临时副本触发',()=>triggerEvent(false));
  button(e,'重新体验一次性事件',()=>triggerEvent(true));
  button(e,'重置该事件首次记录',()=>afterHatch(s=>resetEvent(s,eventPick.value),{settle:false}));
  button(e,'清除冷却与当日次数',()=>afterHatch(s=>{
   const record=s.newborn.events;Object.assign(record,{day:dayKey(at(s)),count:0,slot:-1,attempt:0,last:0});
  },{settle:false}));
 }
 if(enabled&&taskControls){
  const e=row(taskControls,'选择课程或职业');
  taskKind=select(e,'任务类型');options(taskKind,[['school','课程'],['work','职业']]);taskPick=select(e,'课程或职业');
  taskKind.onchange=()=>refresh();taskPick.onchange=()=>refresh();
  taskStatus=textBox(taskControls);
  const progressRow=row(taskControls,'任务进度');
  const pct=number(progressRow,'百分比',0,99,1,50);
  button(e,'直接开始／继续',()=>perform(s=>startSelected(s,taskKind.value,taskPick.value),{observe:true}));
  button(e,'快速解锁学习和工作',()=>perform(s=>{
   s=shiftTrialStage(s,'late');
   for(const [id,c] of Object.entries(courses))if(!Object.hasOwn(s.school.done,id)){
    if(s.school.active?.id===id)s.school.active=null;
    delete s.school.paused[id];s.school.done[id]={at:at(s),duration:c.duration};
   }
   return s;
  },{message:'临时课程已标记为学会，用现有规则解锁职业。'}));
  button(progressRow,'设置进度',()=>perform(s=>{
   const a=s[taskKind.value].active??s[taskKind.value].paused[taskPick.value],p=pct.valueAsNumber;
   if(!a||!within(p,0,99))return false;
   a.elapsed=Math.floor(a.duration*p/100);
  }));
  button(progressRow,'完成并核对结算',()=>advanceTask(taskKind.value,true,taskPick.value));
  button(progressRow,'重置所选任务',()=>confirm('重置所选临时任务进度？已结算的临时工资流水不会删除。',()=>perform(s=>{
   const group=s[taskKind.value],id=taskPick.value;
   if(group.active?.id===id)group.active=null;
   delete group.paused[id];delete group.done[id];
   if(group.seen===id)group.seen=null;if(group.lastDone===id)delete group.lastDone;
  })));
  activateTaskRows=()=>{const db=taskKind.value==='school'?courses:jobs;options(taskPick,Object.entries(db).map(([id,x])=>[id,x.name]));};
 }
 if(enabled&&goodsControls){
  const e=row(goodsControls,'现有商品及已加载热更新');
  goodsPick=select(e,'商品');itemStock=number(e,'库存',0,99,1,1);
  goodsPick.onchange=()=>refresh();
  button(e,'领取所选商品',()=>{
   const id=goodsPick.value,item=goods[id];if(!item||item.free||item.retired)return;
   setStock(id,Math.max(stock(life(),id),1));
  });
  button(e,'设置消耗品数量',()=>{
   const id=goodsPick.value,item=goods[id];if(!item||!['snack','consumable'].includes(item.kind)){notice('这不是消耗品。');return}
   setStock(id,itemStock.valueAsNumber);
  });
  const file=row(goodsControls,'临时存档');
  const input=create('input',{type:'file',hidden:true,accept:'.json,application/json'});file.append(input);
  button(file,'导出临时 JSON',()=>{
   const raw=safeFile(life());if(new TextEncoder().encode(raw).length>maxExport){notice('临时存档太大，无法导出。');return}
   const target=URL.createObjectURL(new Blob([raw],{type:'application/json'}));
   const a=create('a',{href:target,download:'momalarm-temporary-trial.json'});a.click();setTimeout(()=>URL.revokeObjectURL(target),5000);
  });
  // Some Android WebView hosts intentionally do not expose a file picker or
  // Blob downloads. Keep an explicit selectable/pasteable JSON path too.
  const portable=create('details',{className:'trialFileText'});
  portable.append(create('summary',{},'复制或粘贴临时 JSON'));
  const json=create('textarea',{rows:4,spellcheck:false,maxLength:maxExport});
  json.setAttribute('aria-label','临时存档 JSON');portable.append(json);file.append(portable);
  const importText=async contents=>{
   try{
    if(!active())return;
    const parsed=importTrial(trialFilePet(contents));
    if(!active())return;
    await confirm('用这个文件替换本次临时存档？正式宠物不受影响。',()=>perform(()=>parsed,{settle:false,message:'仅导入临时副本。'}));
   }catch{notice('不是可用的临时存档，正式宠物没有变化。')}
  };
  button(portable,'生成可复制的临时 JSON',()=>{
   const raw=safeFile(life());
   if(new TextEncoder().encode(raw).length>maxExport){notice('临时存档太大，无法导出。');return}
   json.value=raw;json.focus();json.select();
  });
  button(portable,'导入粘贴的 JSON',()=>importText(json.value));
  button(file,'导入临时 JSON',()=>input.click());
  input.onchange=async()=>{
   const chosen=input.files[0];input.value='';
   if(!active()||!chosen)return;
   if(chosen.size>maxExport||!tempFile.test(chosen.name)){notice('仅支持 512 KB 内的临时 JSON。');return}
   try{await importText(await chosen.text())}catch{notice('无法读取临时文件。')}
  };
  button(file,'重新复制当前正式宠物',()=>confirm('重新读取正式宠物作为临时副本？本次临时改动将丢失。',()=>perform(()=>copyFormal(),{settle:false,message:'正式存档仅被读取。'})));
  goodsLog=textBox(goodsControls);
 }
 function updateCoins(amount){
  if(!Number.isSafeInteger(amount)||!within(amount,0,999999)){notice('请输入 0–999999 金币。');return}
  return afterHatch(s=>setTrialBalance(s.shop,amount,at(s)),{message:'已记入临时调试流水，不是工资或购买。'});
 }
 function afterHatch(op,params){
  if(life().stage==='egg'){notice('请先切换到孵化后的阶段。');return false}
  return perform(op,params);
 }
 function setStock(id,count){
  if(!Number.isSafeInteger(count)||!within(count,0,99)){notice('请输入 0–99。');return}
  if(id==='sup-soap'){notice('普通香皂始终免费无限供应。');return}
  return afterHatch(s=>setTrialStock(s.shop,id,count,at(s)),{message:'已记入临时库存调试流水。'});
 }
 function resetEvent(s,id){
  if(!id)return false;
  if(Object.hasOwn(memories,id))delete s.newborn.first[id];
  if(id==='dream')s.newborn.events.dream=null;
  s.trialEventIds=(s.trialEventIds??[]).filter(x=>x!==id);
  return true;
 }
 function triggerEvent(replay){
  const event=selectedEvent();if(!event)return;
  if(life().sleeping||life().school.active||life().work.active||life().newborn?.sick){notice('请先让宠物健康、清醒，并回到花园休息。');return}
  if(afterHatch(s=>{
   if(replay)resetEvent(s,event.id);
   if(idOK(event.id)&&s.trialEventIds?.includes(event.id))return false;
   const t=at(s),record=s.newborn.events,day=dayKey(t);
   // Same gameplay effects as a normal event, but the formal claim bridge is never called.
   if(event.id==='coin'&&!rewardCoin(s.shop,day+'-'+Math.floor(t/hour),t))return false;
   if(idOK(event.id)){const claimed=s.trialEventIds??=[];if(claimed.length>=100)return false;claimed.push(event.id)}
   record.count=Math.min(balance.eventLimit,(record.day===day?record.count:0)+1);record.day=day;record.last=t;
   if(event.id==='dream')record.dream=null;
   if(Object.hasOwn(memories,event.id))remember(s,event.id,t);
   return true;
  },{observe:true,message:'临时事件已触发。'}))playEvent?.(event);
 }
 function startSelected(s,kind,id){
  const initial=s.stage;
  if(kind==='school'&&order.indexOf(s.stage)<3)s=shiftTrialStage(s,'middle');
  if(kind==='work'&&s.stage!=='late')s=shiftTrialStage(s,'late');
  if(!(kind==='school'?startStudy(s,id):startWork(s,id))&&initial===s.stage)return false;
  return s;
 }
 function advanceTask(kind,finish,picked){
  const study=kind==='school',s=life(),key=s[kind].active?.id??picked??(study?Object.keys(courses).find(id=>!s.school.done[id]):'garden');
  if(!key){notice('课程都已完成。');return}
  if(s[study?'work':'school'].active){notice('请先暂停另一项活动。');return}
  perform(copy=>{
   if(!copy[kind].active){const ret=startSelected(copy,kind,key);if(ret===false)return false;copy=ret}
   const a=copy[kind].active;
   if(!a)return false;
   if(copy.sleeping)care(copy,'wake',copy.last);
   const before=copy.shop.balance,remaining=a.duration-a.elapsed;
   advance(copy,copy.last,Math.min(remaining,finish?remaining:10*minute));
   if(finish)queueMicrotask(()=>notice(copy[kind].active?'尚未完成（留意睡眠或持续不适）。':
    study?'课程完成，已记录学习结果。':'工作完成，临时工资 '+(copy.shop.balance-before)+' 金币。'));
   return copy;
  },{observe:true});
 }
 function refresh(){
  const s=life();if(!s)return;
  show($('trialSummary'),'临时试玩 · '+stages[s.stage].name);
  if(stageSelect)field(stageSelect,s.stage);
  if(stageStatus)show(stageStatus,nowDay(at(s)).replace('T',' ')+' · '+(progress(s).remaining===null?'当前已到最后阶段':'到下一阶段 '+display(progress(s).remaining))+
   '\n'+'已加速 '+display(s.stage==='egg'?s.egg.bonus:s.growthCare.bonus)+(s.stage==='egg'?' · 摸蛋 '+s.egg.credits+' 次':' · '+s.growthCare.recent.length+' 项互动冷却记录'));
  if(virtualDate){virtualDate.min=nowDay(at(s));if(!virtualDate.value)virtualDate.value=nowDay(at(s))}
  for(const [key,id] of values){
   const val=key==='clean'?s.newborn?.clean:s[key],input=id?$(id):cleanSlider;
   if(input){input.disabled=val===undefined;field(input,Math.round(val??0));if(id)show(input.nextElementSibling,val===undefined?'—':String(Math.round(val)))}
   if(exact[key]){exact[key].disabled=val===undefined;field(exact[key],Math.round(val??0))}
  }
  field($('trialCoins'),s.shop?.balance??0);
  field($('trialRemaining'),+(Math.max(0,progress(s).remaining??0)/H).toFixed(2));
  $('trialRemaining').max=(s.stage==='egg'?stages.egg.duration:growthNumbers(s).duration)/H;
  $('trialSetRemaining').disabled=s.stage==='late';
  field($('trialAge'),+(s.age/H).toFixed(2));
  $('trialAge').max=growthNumbers(s).duration/H;
  field($('trialBonus'),(s.stage==='egg'?s.egg.bonus:s.growthCare.bonus)/H);
  $('trialSetAge').disabled=s.stage==='egg'||!stages[s.stage].next;
  $('trialSetBonus').disabled=!stages[s.stage].next;
  $('trialBonus').max=(s.stage==='egg'?hatchNumbers(s).cap:Math.max(s.growthCare.bonus,growthNumbers(s).duration))/H;
  $('trialYounger').disabled=s.stage==='egg';$('trialOlder').disabled=s.stage==='late';
  $('trialMonth').hidden=s.stage!=='late'||s.born===null;
  $('trialHatch').disabled=s.stage!=='egg';$('trialEgg').disabled=s.stage==='egg';$('trialSleep').disabled=s.stage==='egg';
  $('trialReset').disabled=$('trialExit').disabled=!active();
  options(disease,Object.entries(illnesses).map(([id,x])=>[id,x.name]));
  options(bathSupply,Object.entries(supplies).filter(([id,x])=>!x.retired||stock(s,'sup-'+id)>0).map(([id,x])=>['sup-'+id,x.name]));
  if(careStock)field(careStock,stock(s,bathSupply.value));
  if(careStatus){
   const n=s.newborn,i=n?.sick,c=n?.check,t=at(s);
   const protects=n&&n.protectUntil>t?(n.first.well!==undefined&&n.protectUntil>=n.first.well+24*hour?'康复保护 ':'新生保护 ')+display(n.protectUntil-t):'无保护';
   show(careStatus,!n?'孵化后开放护理。':(i?illnesses[i.id].name+' · '+(i.plan?'治疗中':unwell(s)?'持续不适':'轻症'):'健康')+
    ' · 清洁 '+Math.round(n.clean)+'\n'+protects+(i?.plan?' · '+(i.plan.cost?'付费治疗':'免费护理')+' · '+display(i.plan.end-t):'')+
    '\n判定：'+(c?c.day+' · '+(c.result?illnesses[c.result].name:'未患病'):'尚未判定'));
  }
  options(eventPick,availableEvents().map(e=>[e.id,(memories[e.id]??e.name??e.text.slice(0,14))+(e.enabled===false?'（已停用）':'')]));
  const event=selectedEvent(),record=s.newborn?.events;
  if(eventStatus)show(eventStatus,event?[event.id+' · '+(event.trigger??(event.sleep?'睡眠':'花园空闲')),
   '阶段 '+(event.stages?.map(id=>stages[id]?.name).join('、')??'孵化后')+' · 概率 '+(event.chance===undefined?balance.eventChance:event.chance/10)+'%',
   '时段 '+(event.start===undefined?'不限':event.start+'–'+event.end+' 分')+' · 日期 '+(event.from??'不限')+' 至 '+(event.to??'不限'),
   '全局间隔 '+balance.eventGap+' 小时 · 当日 '+(record?.day===dayKey(at(s))?record.count:0)+' / '+balance.eventLimit+' 项',
   (idOK(event.id)?(s.trialEventIds?.includes(event.id)?'临时副本已触发':'签名事件 · 一次性'):'内置事件')+' · '+event.animation,event.text].join('\n'):'暂无事件');
  activateTaskRows();
  if(taskStatus){
   const kind=taskKind.value,id=taskPick.value,a=s[kind].active??s[kind].paused[id],done=s[kind].done[id];
   const db=kind==='school'?courses:jobs,x=db[id];
   show(taskStatus,a?(db[a.id]?.name??a.id)+' · '+(a.manual?'手动暂停':s.sleeping?'休息暂停':unwell(s)?'持续不适':'正在进行')+
    ' · '+Math.floor(a.elapsed/a.duration*100)+'% · 剩 '+display(a.duration-a.elapsed):x?.name+' · '+(done?'已完成'+(done.wage?'，工资 '+done.wage:''):
    kind==='work'&&!hasSkill(s,x?.requires)?'需先取得课程技能':'未开始'));
  }
  options(goodsPick,Object.entries(goods).map(([id,x])=>[id,x.name+(x.remote?'（热更新）':'')+(x.retired?'（已下架）':'')]));
  if(itemStock)field(itemStock,stock(s,goodsPick.value));
  if(goodsLog){
   const rows=s.shop?.log??[],format=r=>r.source+' '+(r.amount>0?'+':'')+r.amount+(r.stock===undefined?'':' · 库存 '+r.stock);
   const purchases=rows.filter(r=>r.amount<0&&!r.source.startsWith('trial:'));
   const detail=rows.slice(-20).map(format).join('\n');
   show(goodsLog,'购买记录（最近 10 笔／共 '+purchases.length+' 笔）\n'+(purchases.slice(-10).map(format).join('\n')||'无')+
    '\n\n钱包流水（最近 20 条／共 '+rows.length+' 条）\n'+(detail||'暂无流水'));
  }
 }
 if(!enabled)return {refresh};
 for(const b of document.querySelectorAll('[data-trial-skip]'))b.onclick=()=>{if(active())skip(+b.dataset.trialSkip*minute)};
 on('trialSetRemaining',()=>{
  const s=life(),max=s.stage==='egg'?stages.egg.duration:growthNumbers(s).duration,value=$('trialRemaining').valueAsNumber*H;
  if(!within(value,0,max)){notice('请输入 0 至 '+max/H+' 小时。');return}
  perform(next=>{
   if(next.stage==='egg')next.egg.remaining=Math.round(value);
   else{const p=progress(next);next.age=Math.max(0,p.naturalRequired-Math.round(value));next.growthCare.creditAge=Math.min(next.growthCare.creditAge,next.age)}
  },{observe:true});
 });
 on('trialHatch',()=>perform(s=>{if(s.stage!=='egg')return false;s.egg.remaining=0},{observe:true}));
 on('trialEgg',()=>confirm('让临时宠物回到待孵化阶段？',()=>setStage('egg')));
 on('trialYounger',()=>confirm('回退临时阶段？后续解锁与不兼容进度将从这份临时副本移除。',()=>setStage(order[order.indexOf(life().stage)-1])));
 on('trialOlder',()=>setStage(order[order.indexOf(life().stage)+1]));
 on('trialMonth',()=>perform(s=>{if(s.stage==='late'&&s.born!==null)s.born=Math.max(0,Math.min(s.born,s.last-monthDuration))},{observe:true}));
 on('trialSleep',()=>afterHatch(s=>{care(s,s.sleeping?'wake':'nap',s.last)},{observe:true}));
 on('trialSetAge',()=>{
  const value=$('trialAge').valueAsNumber*H,max=growthNumbers(life()).duration;
  if(!within(value,0,max)){notice('请输入 0 至 '+max/H+' 小时。');return}
  afterHatch(s=>{s.age=Math.round(value);s.growthCare.creditAge=Math.min(s.growthCare.creditAge,s.age)});
 });
 on('trialSetBonus',()=>{
  const cur=life(),value=$('trialBonus').valueAsNumber*H,max=cur.stage==='egg'?hatchNumbers(cur).cap:Math.max(cur.growthCare.bonus,growthNumbers(cur).duration);
  if(!within(value,0,max)||value%growthRules.credit!==0){notice('请输入 0 至 '+max/H+' 小时，以半小时为一档。');return}
  perform(s=>{
   if(s.stage==='egg'){const old=s.egg.bonus;s.egg.bonus=Math.min(hatchNumbers(s).cap,value);
    s.egg.remaining=Math.max(0,Math.min(stages.egg.duration,s.egg.remaining+old-s.egg.bonus));
   }else{s.growthCare.bonus=value;s.growthCare.creditAge=0}
  });
 });
 on('trialClearCooldown',()=>perform(s=>{s.growthCare.recent=[];s.egg.until=[0,0,0,0]},{message:'已清除冷却，保留已赚到的加速。'}));
 for(const [key,id] of values.filter(([,i])=>i)){
  const e=$(id);
  e.oninput=()=>{if(active()){show(e.nextElementSibling,e.value);field(exact[key],e.value)}};
  e.onchange=()=>perform(s=>setNeeds(s,{[key]:e.valueAsNumber}));
 }
 on('trialSetCoins',()=>updateCoins($('trialCoins').valueAsNumber));
 on('trialStudyProgress',()=>advanceTask('school',false));
 on('trialStudyFinish',()=>advanceTask('school',true));
 on('trialWorkProgress',()=>advanceTask('work',false));
 on('trialWorkFinish',()=>advanceTask('work',true));
 on('trialGoods',()=>{
  if(afterHatch(s=>{
   if(s.stage==='newborn')s=shiftTrialStage(s,'young');
   for(const [id,item] of Object.entries(goods))if(!item.free&&!item.retired&&stock(s,id)===0)setTrialStock(s.shop,id,1,at(s));
   return s;
  },{observe:true,message:'已领取全部有售商品，没有伪造购买。'}))openShop?.();
 });
 on('trialReset',()=>confirm('清除本次临时修改，并从初始临时副本重新开始？',()=>perform(()=>restore(),{settle:false,message:'临时副本已重置。'})));
 return {refresh};
}
