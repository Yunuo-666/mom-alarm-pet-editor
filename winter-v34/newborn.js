import {pauseActivity} from './activity.js';
export const hour=3600000;
export const memories={bath:'第一次洗澡',sick:'第一次生病',doctor:'第一次看医生',well:'第一次康复',
 dream:'第一次做梦',butterfly:'第一次发现蝴蝶',flower:'第一次主动送礼'};
const attributes=['food','mood','energy','clean'];
export const supplies={
 soap:{name:'普通香皂',cost:0,mood:5,color:'plain'},
 milk:{name:'牛奶沐浴露',cost:5,mood:10,color:'milk'},
 strawberry:{name:'草莓沐浴露',cost:8,mood:15,color:'berry'},
 blossom:{name:'鲜花沐浴露',cost:10,mood:20,color:'flower'}
};
export const illnesses={
 cold:{name:'小感冒',symptom:'打喷嚏、流鼻涕',description:'让它多休息，按时照顾它。',medicine:'感冒药',cost:10,animation:'sneeze'},
 tummy:{name:'肚子不舒服',symptom:'揉肚子、皱眉',description:'它今天胃口小了一些，需要慢慢休息。',medicine:'肚肚药',cost:15,animation:'rub'},
 skin:{name:'皮肤痒痒',symptom:'时不时挠身体',description:'可以照常洗澡，开始护理后它会慢慢舒服起来。',medicine:'护理药膏',cost:10,animation:'scratch'},
 tired:{name:'疲劳症',symptom:'打哈欠、没精神',description:'让它睡得舒服些，给身体一点恢复时间。',medicine:'活力药水',cost:15,animation:'yawn'}
};
export const defaultEvents=[
 {id:'sneeze',text:'阿嚏！可能是花园里的花粉。',animation:'sneeze'},
 {id:'dream',text:'妈妈，我梦见自己坐在一朵大云上！',animation:'sway',sleep:true},
 {id:'butterfly',text:'妈妈，刚刚有一只蝴蝶飞过去！',animation:'watch'},
 {id:'coin',text:'我在花园里捡到一枚金币！',animation:'joy'},
 {id:'cuddle',text:'妈妈，再陪我坐一小会儿吧。',animation:'sway'},
 {id:'flower',text:'妈妈，这朵小花送给你！',animation:'joy'}
];
export const balance={};
export function configureCare(schema,config){
 for(const [key,[value]] of Object.entries(schema))balance[key]=config?.rules?.[key]??value;
 for(const [key,value] of Object.entries(config?.supplies??{}))Object.assign(supplies[key],value);
 for(const [key,value] of Object.entries(config?.illnesses??{}))Object.assign(illnesses[key],value);
 for(const event of defaultEvents)Object.assign(event,config?.events?.[event.id]);
}
export const dayKey=t=>{
 const d=new Date(t);
 return [d.getFullYear(),d.getMonth()+1,d.getDate()].map(x=>String(x).padStart(2,'0')).join('-');
};
const date=value=>typeof value==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(value);
const clamp=value=>Math.max(0,Math.min(100,value));
const delay=key=>Math.round(balance[key]*hour);
export function initCare(s,time){
 if(s.stage==='egg'||s.newborn)return;
 s.newborn={clean:100,from:time,since:{},threshold:balance.lowThreshold,protectUntil:time+delay('birthProtection'),
  first:{},check:null,sick:null,events:{day:'',count:0,slot:-1,attempt:0,last:0,dream:null}};
}
export function validCare(s,stamp){
 const n=s.newborn,e=n?.events,i=n?.sick,check=n?.check,end=s.last+s.sim;
 const past=t=>stamp(t)&&t<=end;
 const pairs=(value,keys)=>value&&typeof value==='object'&&!Array.isArray(value)&&
  Object.entries(value).every(([key,t])=>keys.includes(key)&&past(t));
 return s.stage!=='egg'&&n&&Number.isFinite(n.clean)&&clamp(n.clean)===n.clean&&
  Number.isFinite(n.threshold)&&n.threshold>=5&&n.threshold<=40&&pairs(n.since,attributes)&&
  (n.from===undefined||past(n.from))&&stamp(n.protectUntil)&&pairs(n.first,Object.keys(memories))&&e&&(e.day===''||date(e.day))&&
  Number.isInteger(e.count)&&e.count>=0&&e.count<=2&&Number.isSafeInteger(e.slot)&&e.slot>=-1&&
  past(e.attempt)&&past(e.last)&&(e.dream===null||past(e.dream))&&
  (check===null||check&&past(check.at)&&date(check.day)&&(check.result===null||Object.hasOwn(illnesses,check.result)))&&
  (i===null||i&&Object.hasOwn(illnesses,i.id)&&past(i.at)&&stamp(i.worsens)&&i.worsens>=i.at&&
   (i.seen===null||past(i.seen)&&i.seen>=i.at)&&
   (i.plan===null||i.plan&&past(i.plan.at)&&i.plan.at>=i.at&&stamp(i.plan.end)&&i.plan.end>i.plan.at&&
    Number.isInteger(i.plan.cost)&&i.plan.cost>=0&&i.plan.cost<=1000&&
    Number.isSafeInteger(i.plan.protection)&&i.plan.protection>=24*hour&&i.plan.protection<=336*hour&&
    Number.isInteger(i.plan.upgradeCost)&&i.plan.upgradeCost>=1&&i.plan.upgradeCost<=1000&&
    Number.isSafeInteger(i.plan.paidDuration)&&i.plan.paidDuration>=hour/4&&i.plan.paidDuration<=12*hour&&
    typeof i.plan.medicine==='string'&&i.plan.medicine.length>=1&&i.plan.medicine.length<=24));
}
export function remember(s,key,t){s.newborn.first[key]??=t}
function value(s,key){return key==='clean'?s.newborn.clean:s[key]}
export function updateLow(s,t){
 const n=s.newborn;
 if(n.threshold!==balance.lowThreshold){n.since={};n.threshold=balance.lowThreshold}
 for(const key of attributes){
  if(value(s,key)<n.threshold)n.since[key]??=t;
  else delete n.since[key];
 }
}
export function effects(s){
 const i=s.newborn.sick;
 return i&&!i.plan?i.id:null;
}
export function medicalBoundary(s,t){
 const i=s.newborn.sick;
 const next=i?.plan?.end??i?.worsens??Infinity;
 return next>t?next:Infinity;
}
export function medicalClock(s,t){
 const n=s.newborn,i=n.sick;
 if(!i)return;
 if(i.plan&&t>=i.plan.end){
  remember(s,'well',i.plan.end);n.protectUntil=i.plan.end+i.plan.protection;n.sick=null;
 }else if(!i.plan&&t>=i.worsens){
  pauseActivity(s.school);pauseActivity(s.work);
 }
}
export function unwell(s,t=s.last+s.sim){
 const i=s.newborn?.sick;
 return !!i&&!i.plan&&t>=i.worsens;
}
export function careSegment(s,start,end,rate,rules){
 const n=s.newborn,issue=effects(s),duration=(end-start)/hour;
 const values={food:Math.max(0,s.food-rate.food*duration),energy:clamp(s.energy+rate.energy*duration*
  (s.sleeping?1:issue==='cold'?balance.coldEnergy:issue==='tired'?balance.tiredEnergy:1)),
  mood:s.mood>rules.floor?Math.max(rules.floor,s.mood-rules.drift*duration*(issue==='skin'?balance.skinMood:1)):s.mood,
  clean:Math.max(0,n.clean-(s.sleeping?balance.sleepDirt:balance.awakeDirt)*duration)};
 if(end<=n.from)values.clean=n.clean;
 else if(start<n.from)values.clean=Math.max(0,n.clean-(s.sleeping?balance.sleepDirt:balance.awakeDirt)*(end-n.from)/hour);
 const velocities={food:rate.food,energy:-rate.energy*(s.sleeping?1:issue==='cold'?balance.coldEnergy:issue==='tired'?balance.tiredEnergy:1),
  mood:rules.drift*(issue==='skin'?balance.skinMood:1),clean:s.sleeping?balance.sleepDirt:balance.awakeDirt};
 if(end<=n.from){for(const key of attributes)if(key!=='clean')s[key]=values[key];return}
 updateLow(s,Math.max(start,n.from??0));
 for(const key of attributes){
  const before=value(s,key),after=values[key];
  if(after<n.threshold&&before>=n.threshold)n.since[key]=Math.min(end,start+Math.floor((before-n.threshold)*hour/velocities[key])+1);
  if(after>=n.threshold)delete n.since[key];
  if(key==='clean')n.clean=after;else s[key]=after;
 }
}
export function illnessCheck(s,t){
 const n=s.newborn,day=dayKey(t);
 if(n.sick||t<n.protectUntil||n.check&&(day<=n.check.day||t-n.check.at<delay('checkHours')))return;
 const low=attributes.filter(key=>n.since[key]!==undefined&&t-n.since[key]>=delay('lowHours'));
 n.check={day,at:t,result:null};
 if(Math.random()*100>=balance['risk'+Math.min(3,low.length)])return;
 const weights={cold:balance.coldWeight,tummy:balance.tummyWeight,skin:balance.skinWeight,tired:balance.tiredWeight};
 for(const [key,id] of [['food','tummy'],['clean','skin'],['energy','tired']])if(low.includes(key))weights[id]*=balance.linkedWeight;
 let draw=Math.random()*Object.values(weights).reduce((a,b)=>a+b,0);
 const id=Object.keys(weights).find(key=>(draw-=weights[key])<0)??'cold';
 n.check.result=id;n.sick={id,at:t,worsens:t+delay('worsenHours'),seen:null,plan:null};
 remember(s,'sick',t);
}
export function treatment(s,paid,pay){
 const n=s.newborn,i=n.sick,t=s.last+s.sim;
 if(!i)return false;
 const prior=i.plan,offer=illnesses[i.id];
 const terms=prior??{upgradeCost:offer.cost,paidDuration:delay('paidHours'),medicine:offer.medicine,
  protection:delay('recoveryProtection')};
 const end=Math.min(prior?.end??Infinity,t+(paid?terms.paidDuration:delay('freeHours')));
 if(prior&&(!paid||prior.cost>0||prior.end<=t+2*hour||end>=prior.end))return false;
 const cost=paid?terms.upgradeCost:0;
 if(cost&&!pay(cost,i,terms.medicine))return false;
 i.plan={...terms,at:t,end,cost};
 return true;
}
