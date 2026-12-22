import {initCare,validCare,updateLow,illnessCheck,effects,balance} from './newborn.js';
import {readSavedPetRules} from './pet-rules.js';
import {pauseActivity} from './activity.js';
import {newSchool,validSchool} from './school.js?v=15';
import {newWork,validWork} from './work.js?v=15';
import {wallet,change,checkWallet,checkTrialWallet} from './goods.js?v=16.1';
import {validWallet,stages,upgrade,validStage,settle,night,migrateGrowth,migrateEggBoost} from './stages.js?v=16.1';
import {foods,ids,tastes} from './menu.js?v=10';
import {normalizeName} from './names.js?v=13';
export const legacy='yunuo.garden.life.v05',previousKey='yunuo.garden.life.v06',oldKey='yunuo.garden.life.v07',v09='yunuo.garden.life.v09',v10='yunuo.garden.life.v10',v11='yunuo.garden.life.v11',v12='yunuo.garden.life.v12',key='yunuo.garden.life.v13';
function extend(s,now,old){
 return {...s,version:2,created:old?null:now,recordFrom:now,scene:'auto',
  tastes:tastes(s.id),meals:Object.fromEntries(ids.map(k=>[k,k==='berry'?s.counts.feed:0])),
  first:{},traySeen:false}
}
export const rules={
 initial:{food:80,mood:80,energy:90},hunger:20,fatigue:5,rest:15,drift:1,
 floor:35,berry:foods.berry.gain,cuddle:9,treat:4,annoy:4,full:70,hungry:40,empty:20,tired:30,lonely:55,
 minNap:10*60000
};
const hour=3600000,limit=x=>Math.max(0,Math.min(100,x));
export function fresh(now=Date.now()){
 return upgrade(extend({version:1,id:crypto.randomUUID(),...rules.initial,last:now,care:now,
  sleeping:false,since:0,woke:0,sim:0,counts:{pet:0,feed:0,poke:0,nap:0},tips:0},now,false),true)
}
export function parse(raw){return parseSave(raw,false)}
// Only the separately gated trial import UI calls this path. The real save
// parser and Android bridge continue to reject trial accounting entries.
export function parseTrial(raw){return parseSave(raw,true)}
function parseSave(raw,trial){
 const s=JSON.parse(raw);
 const stamp=x=>Number.isSafeInteger(x)&&x>=0&&x<8640000000000000;
 if(!s||![1,2,3,4,5,6,7].includes(s.version)||typeof s.id!=='string'||!/^[-\w]{1,80}$/.test(s.id)||
 !['food','energy','mood'].every(k=>Number.isFinite(s[k])&&limit(s[k])===s[k])||
 !['last','care','since','woke','sim'].every(k=>stamp(s[k]))||
 !['pet','feed','poke','nap'].every(k=>stamp(s.counts?.[k]))||
 typeof s.sleeping!=='boolean'||s.since>s.last+s.sim||!Number.isInteger(s.tips)||s.tips<0||s.tips>31)
 throw Error('无法识别生活存档');
 if(s.version===1)return upgrade(extend(s,Date.now(),true));
 if(!stamp(s.recordFrom)||!(s.created===null||stamp(s.created))||
   !['auto','day','dusk','night'].includes(s.scene)||typeof s.traySeen!=='boolean'||
   !ids.every(k=>[0,1,2].includes(s.tastes?.[k])&&stamp(s.meals?.[k]))||
   ids.reduce((n,k)=>n+s.meals[k],0)!==s.counts.feed||
   !s.first||typeof s.first!=='object'||Array.isArray(s.first)||
   Object.entries(s.first).some(([k,v])=>![...ids,'nap'].includes(k)||!stamp(v)))
   throw Error('陪伴记录格式无效');
 if(s.last+s.sim>8600000000000000)throw Error('时间超出范围');
 if(s.version===2){const v=upgrade(s);v.nightRest=v.sleeping&&night(v.last+v.sim);return v}
 if(s.version===3){s.version=4;s.small=s.stage==='egg';s.shop=null}
 readSavedPetRules(s);
 if(!validStage(s,stamp))throw Error('阶段不正确');
 if(s.version===4){
  if(!validWallet(s,stamp))throw Error('旧版钱包异常');
  const e=s.egg;
  e.credits=Number(e.visits[0]>0)+Number(e.visits[1]>0);
  e.until[0]=Math.max(e.until[0],e.until[1]);e.learned=false;
  if(s.shop){
   const old=s.shop;s.shop=wallet(old.gift);
   if(old.bought!==null)change(s.shop,'wheel','buy',old.bought);
   if(old.placed!==null)change(s.shop,'wheel','put',old.placed)
  }
  s.version=5
 }
 if(s.version===5){s.version=6;s.school=newSchool()}
 if(s.version===6){s.version=7;s.work=newWork()}
 for(const activity of [s.school,s.work]){
  if(activity&&!Object.hasOwn(activity,'paused'))activity.paused={};
 }
 if(!validSchool(s.school,stamp)||(s.stage!=='middle'&&s.stage!=='late'&&(s.school.active||s.school.first!==null||s.school.grown!==null||Object.keys(s.school.done).length||Object.keys(s.school.paused).length)))throw Error('学习记录无效');
 if(!validWork(s.work,stamp))throw Error('工作记录无效');
 // V3.3.4 kept user-paused tasks in the active slot. Night rest only sets sleeping.
 for(const activity of [s.school,s.work])if(activity.active?.manual)pauseActivity(activity);
 if(s.school.active&&s.work.active)throw Error('活动同时进行');
 if(typeof s.small!=='boolean'||typeof s.egg.learned!=='boolean'||![0,1,2].includes(s.egg.credits)||
   (s.stage==='egg'?s.shop!==null:s.shop!==null?!(trial?checkTrialWallet:checkWallet)(s.shop,s.last+s.sim,s.stage==='newborn'):s.stage!=='newborn'||!!s.newborn))throw Error('成长记录无效');
 if(s.name!=null&&normalizeName(s.name)!==s.name)throw Error('名字无效');
 if(s.wheel!=null&&(typeof s.wheel.stopped!=='boolean'||!Number.isFinite(s.wheel.angle)||s.wheel.angle<0||s.wheel.angle>=Math.PI*2))throw Error('风车状态无效');
 if(s.names!=null&&(!Array.isArray(s.names)||s.names.some(n=>!n||!stamp(n.at)||normalizeName(n.to)!==n.to||(n.from!==null&&normalizeName(n.from)!==n.from))))throw Error('改名记录无效');
 if(!migrateGrowth(s,stamp))throw Error('互动成长记录无效');
 if(s.newborn!==undefined){
  if(!validCare(s,stamp))throw Error('护理记录无效');
  const illness=s.newborn.sick,plan=illness?.plan;
  if(plan?.cost&&!s.shop.log.some(row=>row.source==='medicine:'+illness.id+':'+illness.at&&
     row.time===plan.at&&row.amount===-plan.cost&&row.receipt.name===plan.medicine))throw Error('护理购药流水不匹配');
 }
 migrateEggBoost(s);
 return s
}
// last is a real-clock high water mark. Simulated intervals live on a separate axis.
export function advance(s,now=Date.now(),skip=0){
 const start=s.last+s.sim;
 s.last=Math.max(now,s.last);s.sim+=skip;
 if(s.stage!=='egg'&&!s.newborn){
  initCare(s,s.last+s.sim);
  s.shop??=wallet(start,true);
 }
 settle(s,start,s.last+s.sim,rules);
 if(s.stage!=='egg'&&!skip&&!s.sim)illnessCheck(s,s.last);
 return s
}
export function care(s,action,now=Date.now(),item='berry'){
 advance(s,now);
 if(action==='petting')action='pet';
 if(!stages[s.stage].actions.includes(action))return;
 const t=s.last+s.sim;
 if(action==='wake'){if(s.sleeping)s.woke=t;s.nightRest=s.sleeping=false;return}
 s.counts[action]++;s.care=t;
 if(action==='nap'){s.first.nap??=now;s.nightRest=night(t,stages[s.stage]);s.sleeping=true;s.since=t;s.tips|=8}
 if(action==='pet')s.mood=limit(s.mood+rules.cuddle);
 if(action==='feed'){if(!s.meals[item])s.first[item]=now;s.meals[item]++;s.food=limit(s.food+foods[item].gain*(effects(s)==='tummy'?balance.tummyFood:1));s.mood=limit(s.mood+rules.treat)}
 if(action==='poke'&&s.mood>rules.floor)s.mood=Math.max(rules.floor,s.mood-rules.annoy);
 updateLow(s,t);
}
