import {studySegment,newSchool} from './school.js?v=15';
import {workSegment,newWork} from './work.js?v=15';
import {wallet,gift,checkWallet} from './goods.js?v=16.1';
export const H=3600000;
const day=24*H;
export const growthRules={duration:120*H,minAge:72*H,credit:H/2,cooldown:2*H,dailyCap:16*H,stageCap:48*H,window:day};
const careKinds=['pet','play','feed','nap'];
const stageOrder=['newborn','young','middle','late'];
const growthCare=()=>({bonus:0,creditAge:0,recent:[]});
export function realDays(s){return s.born==null?null:Math.floor(Math.max(0,s.last-s.born)/day)}
export function migrateGrowth(s,stamp){
 if(!s.growthCare){
  if(s.born!=null&&stageOrder.includes(s.stage)){
   s.age=Math.max(0,s.last-s.born-stageOrder.indexOf(s.stage)*growthRules.duration);
  }
  s.growthCare=growthCare();
 }
 const g=s.growthCare,r=growthRules;
 return stamp(g.bonus)&&g.bonus<=r.stageCap&&g.bonus%r.credit===0&&stamp(g.creditAge)&&g.creditAge<=s.age&&
  Array.isArray(g.recent)&&g.recent.length<=r.dailyCap/r.credit&&g.recent.every((row,i,list)=>
   row&&careKinds.includes(row.kind)&&stamp(row.at)&&row.at<=s.last&&(!i||list[i-1].at<=row.at));
}
export function awardGrowth(s,kind,now){
 const r=growthRules,g=s.growthCare;
 if(!g||!careKinds.includes(kind)||now<s.last||s.stage==='egg'||s.stage==='late'||progress(s).ready)return 0;
 if(g.bonus>=r.stageCap)return 0;
 const recent=g.recent.filter(row=>s.last-row.at<r.window);
 if(recent.length*r.credit>=r.dailyCap||recent.some(row=>row.kind===kind&&s.last-row.at<r.cooldown))return 0;
 g.recent=[...recent,{at:s.last,kind}];
 g.bonus+=r.credit;g.creditAge=s.age;
 return r.credit;
}
export const nightIdle=10*60000;
export const kinds=['stroke','poke','rock','quilt'];
// Durations are stage-local. Only released destinations can change saved state.
export const species={
 dinosaur:{
  egg:{id:'egg',name:'孵化期',duration:48*H,touchCredits:2,credit:1.5*H,cap:6*H,cooldown:2*H,
   actions:kinds,next:'newborn',event:'hatch',enabled:true,sleep:null,wake:null},
  newborn:{id:'newborn',name:'新生期',duration:growthRules.duration,actions:['pet','poke','feed','nap','wake'],
   sleep:20,wake:7,next:'young',event:'grow',enabled:true},
  young:{id:'young',name:'幼年早期',enabled:true,duration:growthRules.duration,actions:['pet','poke','feed','nap','wake','shop'],sleep:20,wake:7,next:'middle',event:'school'},
  middle:{id:'middle',name:'幼年中期',enabled:true,duration:growthRules.duration,actions:['pet','poke','feed','nap','wake','shop','study'],sleep:20,wake:7,next:'late',event:'work'},
  late:{id:'late',name:'幼年后期',enabled:true,duration:null,actions:['pet','poke','feed','nap','wake','shop','study','work'],sleep:20,wake:7,next:null,event:null}
 }
};
export const stages=species.dinosaur;
export function progress(s,config=stages){
 const current=config[s.stage],next=config[current.next];
 const bonus=s.growthCare?.bonus??0;
 const naturalRequired=current.id==='egg'||current.duration===null?current.duration:
  Math.max(growthRules.minAge,current.duration-bonus,s.growthCare?.creditAge??0);
 const remaining=current.id==='egg'?s.egg.remaining:naturalRequired===null?null:Math.max(0,naturalRequired-s.age);
 return {current,next,remaining,naturalRequired,bonus,ready:remaining===0&&!!next?.enabled}
}
// An animation must finish in the foreground before the caller commits its event.
export function finishStage(s,event,config=stages){
 const {current,next,ready,naturalRequired}=progress(s,config);
 if(!ready||event!==current.event)return false;
 s.stage=next.id;s.age=Math.max(0,s.age-naturalRequired);
 const recent=s.growthCare?.recent??[];
 s.growthCare={...growthCare(),recent};
 if(event!=='hatch')(s.growth??={})[event]=s.last+s.sim;
 if(event==='school'){s.school??=newSchool();s.school.grown=s.last+s.sim}
 if(event==='work'){s.work??=newWork();s.work.grown=s.last+s.sim}
 if(event==='grow'&&!s.shop)s.shop=wallet(s.last+s.sim);
 return true
}
export const rates={awake:{food:20,energy:-5},rest:{food:4,energy:15}};
export function upgrade(s,isNew=false){
 const remaining=isNew?stages.egg.duration:0;
 return {...s,version:7,school:newSchool(),work:newWork(),small:isNew,shop:null,stage:isNew?'egg':'newborn',born:null,age:0,nightRest:false,growthCare:growthCare(),
  egg:{learned:false,credits:0,remaining,cover:false,bonus:0,visits:[0,0,0,0],until:[0,0,0,0]}}
}
export function validStage(s,stamp){
 const e=s.egg;
 return ['egg','newborn','young','middle','late'].includes(s.stage)&&stamp(s.age)&&(s.born===null||stamp(s.born))&&typeof s.nightRest==='boolean'&&
  e&&typeof e.cover==='boolean'&&stamp(e.remaining)&&e.remaining<=stages.egg.duration&&stamp(e.bonus)&&e.bonus<=stages.egg.cap&&
  [e.visits,e.until].every(a=>Array.isArray(a)&&a.length===4&&a.every(stamp))&&
  (s.stage!=='egg'||(!s.sleeping&&s.born===null))
}
export function tend(s,i){
 const e=s.egg,c=stages.egg,now=s.last+s.sim;
 if(s.stage!=='egg'||!e.remaining||!kinds[i])return 0;
 if(i===1)i=0;
 if(i===3)e.cover=!e.cover;
 if(now<e.until[i])return 0;
 e.until[i]=now+c.cooldown;s.care=now;
 e.visits[i]++;
 if(i===0){if(e.credits>=c.touchCredits)return 0;e.credits++}
 else if(e.visits[i]>1)return 0;
 const credit=Math.min(c.credit,c.cap-e.bonus,e.remaining);
 e.bonus+=credit;e.remaining-=credit;return credit
}
export function birth(s,initial,now){
 if(!finishStage(s,'hatch'))return false;
 s.small=true;s.born=now;s.last=Math.max(s.last,now);s.egg.cover=false;
 Object.assign(s,initial);return true
}
export function boundary(t,h){
 const d=new Date(t);d.setHours(h,0,0,0);
 if(+d<=t)d.setDate(d.getDate()+1);
 return +d
}
export function night(t,stage=stages.newborn){
 const h=new Date(t).getHours();return stage.sleep!==null&&(h>=stage.sleep||h<stage.wake)
}
const clamp=v=>Math.max(0,Math.min(100,v));
export function settle(s,start,end,rules){
 const dt=end-start;
 if(dt<=0)return;
 if(s.stage==='egg'){s.egg.remaining=Math.max(0,s.egg.remaining-dt);return}
 s.age+=dt;
 if(s.mood>rules.floor)s.mood=Math.max(rules.floor,s.mood-rules.drift*dt/H);
 const stage=stages[s.stage];
 // After several complete nights energy has saturated, and food has bottomed out.
 // Replaying the last week is sufficient even after years away.
 let t=start;
 while(t<end){
  const studying=s.school?.active&&!s.school.active.manual;
  const working=s.work?.active&&!s.work.active.manual;
  if(!studying&&!working&&t<end-7*24*H)t=end-7*24*H;
  const bed=boundary(t,stage.sleep),morning=boundary(t,stage.wake);
  const napEnd=s.sleeping&&!s.nightRest?Math.max(t,s.since+rules.minNap,t+Math.round((100-s.energy)*H/rates.rest.energy)):Infinity;
  const task=studying?s.school.active:working?s.work.active:null;
  const lastTask=Math.max(0,...Object.values(s.school?.done||{}).map(d=>d.at),...Object.values(s.work?.done||{}).map(d=>d.at));
  const sleepAt=!s.sleeping&&!task&&night(t,stage)?Math.max(t,Math.max(s.woke,lastTask)+nightIdle):Infinity;
  const taskEnd=task&&!s.sleeping?t+task.duration-task.elapsed:Infinity;
  const stop=Math.min(bed,morning,napEnd,sleepAt,taskEnd,end),rate=s.sleeping?rates.rest:rates.awake;
  studySegment(s,t,stop);
  workSegment(s,t,stop);
  s.food=clamp(s.food-rate.food*(stop-t)/H);
  s.energy=clamp(s.energy+rate.energy*(stop-t)/H);
  if(stop===sleepAt||stop===bed&&!task){
   if(!s.sleeping)s.since=stop;
   s.nightRest=s.sleeping=true
  }else if((stop===morning||stop===napEnd)&&s.sleeping){
   s.woke=stop;s.nightRest=s.sleeping=false
  }
  t=stop
 }
}
export function recap(s,before,left){
 const end=s.last+s.sim;
 if(end-before<60000)return '';
 if(s.stage==='egg')return s.egg.remaining?'离开时，孵化又前进了 '+Math.round((left-s.egg.remaining)/60000)+' 分钟':'蛋壳在动，等你一起迎接它';
 const time=t=>new Date(t).toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit',hour12:false});
 const events=[[s.since,'入睡'],[s.woke,'醒来']].filter(([t])=>t>before&&t<=end).sort((a,b)=>a[0]-b[0]).map(([t,v])=>time(t)+v);
 const completed=Object.values(s.school?.done||{}).filter(d=>d.at>before&&d.at<=end).length;
 if(completed)events.push('上完了 '+completed+' 门课');
 if(s.sleeping)events.push('正在睡窝里休息');else if(s.food<40)events.push('肚子有点饿了');
 return events.join(' · ')||'回来啦，陪我坐坐吧'
}

export {gift};
const price=50; // V0.9 windmill migration only
export const infancy=72*H;
export function maturity(s){
 if(s.stage!=='newborn'||!s.small)return 1;
 const x=Math.min(1,(s.born==null?s.age:Math.max(s.age,s.last-s.born))/infancy);
 return x*x*(3-2*x)
}
export function validWallet(s,stamp){
 if(typeof s.small!=='boolean')return false;
 if(['young','middle','late'].includes(s.stage))return checkWallet(s.shop,s.last+s.sim);
 if(s.stage!=='young')return s.shop===null;
 const w=s.shop;
 return !!w&&stamp(w.gift)&&w.gift<=s.last+s.sim&&
  (w.bought===null?w.balance===gift&&w.placed===null:
   stamp(w.bought)&&w.bought>=w.gift&&w.bought<=s.last+s.sim&&w.balance===gift-price&&
    (w.placed===null||stamp(w.placed)&&w.placed>=w.bought&&w.placed<=s.last+s.sim))
}
