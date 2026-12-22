import {activateActivity,validPaused} from './activity.js';
const minute=60000;
const course=(name,description,minutes,skill,career)=>({
 name,description,duration:minutes*minute,fee:0,stage:'middle',requires:[],skill,career
});
export const courses={
 reading:course('识字课','认识字，读一读喜欢的小故事。',30,'reading','图书管理'),
 maths:course('算术课','用数字卡片数一数花园里的花。',30,'arithmetic','财务'),
 painting:course('绘画课','用漂亮的颜色画出自己的小花园。',45,'painting','设计'),
 craft:course('手工课','用积木搭一座小房子。',45,'craft','手工艺'),
 music:course('音乐课','敲一敲小木琴，听听不同的声音。',45,'rhythm','表演')
};
export const newSchool=()=>({active:null,paused:{},done:{},first:null,grown:null,guide:false,seen:null});
export function validSchool(s,stamp){
 if(!s||typeof s.guide!=='boolean'||!s.done||Array.isArray(s.done)||typeof s.done!=='object')return false;
 if(![s.first,s.grown].every(x=>x===null||stamp(x)))return false;
 if(!Object.entries(s.done).every(([id,d])=>Object.hasOwn(courses,id)&&d&&stamp(d.at)&&stamp(d.duration)&&d.duration>0))return false;
 if(s.seen!==null&&!Object.hasOwn(s.done,s.seen))return false;
 const validTask=a=>!!(a&&Object.hasOwn(courses,a.id)&&!Object.hasOwn(s.done,a.id)&&
  [a.start,a.duration,a.elapsed].every(stamp)&&a.duration>0&&a.duration<=86400000&&a.elapsed<a.duration&&typeof a.manual==='boolean');
 return (s.active===null||validTask(s.active))&&validPaused(s,validTask);
}
export function startStudy(s,id){
 const c=Object.hasOwn(courses,id)?courses[id]:null;
 if(!c||!['middle','late'].includes(s.stage)||s.school.active?.id===id||Object.hasOwn(s.school.done,id))return false;
 return activateActivity(s,s.school,{id,duration:c.duration,elapsed:0});
}
export function studySegment(s,start,end){
 const a=s.school?.active;
 if(!a||a.manual||s.sleeping||!['middle','late'].includes(s.stage))return;
 const from=Math.max(start,a.start);
 if(end<=from)return;
 const used=Math.min(end-from,a.duration-a.elapsed);
 a.elapsed+=used;
 if(a.elapsed===a.duration){
  s.school.done[a.id]={at:from+used,duration:a.duration};
  s.school.active=null;
 }
}
export function latestResult(s){
 return Object.entries(s.done).sort((a,b)=>b[1].at-a[1].at)[0]?.[0];
}

// Read-only capability lookup for future activities.
export function learnedSkills(school){
 return Object.keys(school.done).map(id=>courses[id]?.skill).filter(Boolean);
}
