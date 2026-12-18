export const H=3600000;
export const kinds=['stroke','poke','rock','quilt'];
export const stages={
 egg:{duration:48*H,credit:1.5*H,cap:6*H,cooldown:2*H,actions:kinds,next:'newborn'},
 newborn:{duration:null,actions:['pet','poke','feed','nap'],sleep:20,wake:7,next:null}
};
export const rates={awake:{food:20,energy:-5},rest:{food:4,energy:15}};
export function upgrade(s,isNew=false){
 const remaining=isNew?stages.egg.duration:0;
 return {...s,version:3,stage:isNew?'egg':'newborn',born:null,age:0,nightRest:false,
  egg:{remaining,cover:false,bonus:0,visits:[0,0,0,0],until:[0,0,0,0]}}
}
export function validStage(s,stamp){
 const e=s.egg;
 return ['egg','newborn'].includes(s.stage)&&stamp(s.age)&&(s.born===null||stamp(s.born))&&typeof s.nightRest==='boolean'&&
  e&&typeof e.cover==='boolean'&&stamp(e.remaining)&&e.remaining<=stages.egg.duration&&stamp(e.bonus)&&e.bonus<=stages.egg.cap&&
  [e.visits,e.until].every(a=>Array.isArray(a)&&a.length===4&&a.every(stamp))&&
  (s.stage!=='egg'||(!s.sleeping&&s.born===null))
}
export function tend(s,i){
 const e=s.egg,c=stages.egg,now=s.last+s.sim;
 if(s.stage!=='egg'||!e.remaining||!kinds[i])return 0;
 if(i===3)e.cover=!e.cover;
 if(now<e.until[i])return 0;
 e.until[i]=now+c.cooldown;s.care=now;
 if(e.visits[i]++)return 0;
 const credit=Math.min(c.credit,c.cap-e.bonus,e.remaining);
 e.bonus+=credit;e.remaining-=credit;return credit
}
export function birth(s,initial,now){
 if(s.stage!=='egg'||s.egg.remaining)return false;
 s.stage=stages.egg.next;s.born=now;s.last=Math.max(s.last,now);s.egg.cover=false;s.age=0;
 Object.assign(s,initial);return true
}
export function boundary(t,h){
 const d=new Date(t);d.setHours(h,0,0,0);
 if(+d<=t)d.setDate(d.getDate()+1);
 return +d
}
export function night(t){
 const h=new Date(t).getHours();return h>=stages.newborn.sleep||h<stages.newborn.wake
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
 let t=Math.max(start,end-7*24*H);
 while(t<end){
  const bed=boundary(t,stage.sleep),morning=boundary(t,stage.wake);
  const napEnd=s.sleeping&&!s.nightRest?Math.max(t,s.since+rules.minNap,t+Math.round((100-s.energy)*H/rates.rest.energy)):Infinity;
  const stop=Math.min(bed,morning,napEnd,end),rate=s.sleeping?rates.rest:rates.awake;
  s.food=clamp(s.food-rate.food*(stop-t)/H);
  s.energy=clamp(s.energy+rate.energy*(stop-t)/H);
  if(stop===bed){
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
 if(s.sleeping)events.push('正在睡窝里休息');else if(s.food<40)events.push('肚子有点饿了');
 return events.join(' · ')||'回来啦，陪我坐坐吧'
}
