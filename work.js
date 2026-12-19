import {courses} from './school.js?v=15';
const minute=60000;
const job=(name,description,duration,wage,requires,skill)=>({name,description,duration:duration*minute,wage,requires,skill,stage:'late'});
export const jobs={
 garden:{name:'花园小帮手',description:'浇浇花，整理小花园。',duration:30*minute,wage:15,requires:[],skill:'garden',stage:'late'},
 library:job('图书整理员','把书本整齐地放回书架。',60,40,'reading','reading'),
 shop:job('商店小助手','帮忙数一数货架上的物品。',60,40,'arithmetic','arithmetic'),
 painter:job('小画家','画一幅漂亮的小作品。',90,65,'painting','painting'),
 craft:job('手工小工匠','做一件可爱的小手工。',90,65,'craft','craft'),
 music:job('音乐表演员','演奏一小段轻快的音乐。',90,65,'rhythm','rhythm')
};
export const newWork=()=>({active:null,done:{},first:null,guide:false});
export function validWork(w,stamp){
 if(!w||!w.done||typeof w.done!=='object'||Array.isArray(w.done))return false;
 if(w.first!==null&&!stamp(w.first)||typeof w.guide!=='boolean')return false;
 for(const [id,d] of Object.entries(w.done))if(!jobs[id]||!d||!stamp(d.at)||!Number.isSafeInteger(d.wage)||d.wage<0)return false;
 const a=w.active;
 return a===null||!!(jobs[a.id]&&[a.start,a.elapsed,a.duration].every(stamp)&&a.duration===jobs[a.id].duration&&a.elapsed<a.duration&&a.wage===jobs[a.id].wage&&typeof a.manual==='boolean'&&a.settled===false);
}
export function hasSkill(s,required){return !required||(Array.isArray(required)&&required.length===0)||Object.keys(s.school?.done||{}).some(id=>s.school.done[id]&&courses[id]?.skill===required)}
export function startWork(s,id){
 const c=jobs[id]; if(!c||s.stage!=='late'||s.work.active||s.school?.active||!hasSkill(s,c.requires))return false;
 const now=s.last+s.sim;
 if(s.sleeping){s.sleeping=s.nightRest=false;s.woke=now}s.work.first??=now;s.work.active={id,start:now,elapsed:0,duration:c.duration,wage:c.wage,manual:false,settled:false};return true;
}
export function workSegment(s,start,end){
 const a=s.work?.active;if(!a||a.manual||s.sleeping||s.stage!=='late'||end<=start)return;
 a.elapsed+=Math.min(end-start,a.duration-a.elapsed);
 if(a.elapsed>=a.duration){a.elapsed=a.duration;s.work.done[a.id]={at:end,wage:a.wage};s.work.active=null;s.work.lastDone=a.id;s.shop.balance+=a.wage;s.shop.log.push({source:'work:'+a.id,amount:a.wage,time:end});}
}
export function latestWork(w){return w?.lastDone||Object.entries(w?.done||{}).sort((a,b)=>b[1].at-a[1].at)[0]?.[0]||null}

export function toggleWorkPause(s){
 const active=s.work.active;
 if(!active)return false;
 active.manual=!active.manual;
 if(!active.manual&&s.sleeping){
  s.sleeping=s.nightRest=false;
  s.woke=s.last+s.sim;
 }
 return true
}
