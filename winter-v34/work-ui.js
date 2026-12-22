import {unwell} from './newborn.js';
import {jobs,startWork,latestWork,hasSkill} from './work.js?v=15';
import {courses} from './school.js?v=15';
import {pauseActivity} from './activity.js';
const courseNames=new Map(Object.values(courses).map(course=>[course.skill,course.name]));
const icons={garden:'<svg viewBox="0 0 32 32"><path d="M16 27V9M16 15c-8 1-9-5-9-8 6 0 9 3 9 8Zm0 3c8 1 9-5 9-8-6 0-9 3-9 8Z" fill="#76a35c" stroke="#4f7844" stroke-width="2"/></svg>',library:'<svg viewBox="0 0 32 32"><path d="M6 6h19v21H6zM10 10h11M10 15h11M10 20h7" fill="none" stroke="#c17c58" stroke-width="2.5" stroke-linecap="round"/></svg>',shop:'<svg viewBox="0 0 32 32"><path d="M5 13h22v14H5zM4 13l3-7h18l3 7" fill="#f2b76d" stroke="#a86d4c" stroke-width="2"/><path d="M10 18h4m4 0h4" stroke="#a86d4c" stroke-width="2"/></svg>',painter:'<svg viewBox="0 0 32 32"><path d="m7 23 14-14 5 5L12 28H7z" fill="#e59b83" stroke="#a96758" stroke-width="2"/><path d="M20 8q5-4 7 1" fill="none" stroke="#7b9f66" stroke-width="2"/></svg>',craft:'<svg viewBox="0 0 32 32"><path d="M5 22h22v6H5zM8 21l5-10 5 10M18 21l5-6 3 6" fill="#b9d28d" stroke="#6e8c57" stroke-width="2"/></svg>',music:'<svg viewBox="0 0 32 32"><path d="M20 7v15M20 7l8-2v15" fill="none" stroke="#658bb0" stroke-width="2.5"/><circle cx="14" cy="23" r="5" fill="#e59b83" stroke="#a96758" stroke-width="2"/><circle cx="22" cy="20" r="5" fill="#e59b83" stroke="#a96758" stroke-width="2"/></svg>'};
export function bindWork({life,mutate,close}){
 const dialog=document.getElementById('work'),list=document.getElementById('jobs');let selected=null;
 const hint=document.getElementById('workHint');
 const help=document.getElementById('workHelp');
 if(help)help.onclick=()=>{hint.hidden=!hint.hidden};
 const fmt=ms=>Math.ceil(ms/60000)+' 分钟';
 function refresh(){
  if(!dialog.open)return;const s=life(),a=s.work.active;
  dialog.toggleAttribute('data-active',Boolean(a));
  const last=latestWork(s.work);
  const $=id=>document.getElementById(id);
  $('workStatus').textContent=a?(s.sleeping?'夜间休息 · ':'打工中 · ')+jobs[a.id].name:
   last?jobs[last].name+'完成啦 · 已领取 '+s.work.done[last].wage+' 金币':'想做点什么呢？';
  $('workProgress').hidden=!a;
  $('pauseWork').hidden=!a;
  $('pauseWork').textContent='暂停打工';
  if(a){
   $('workMeter').max=a.duration;
   $('workMeter').value=a.elapsed;
   $('workTime').textContent='已工作 '+Math.floor(a.elapsed/60000)+' 分钟 · 还需 '+fmt(a.duration-a.elapsed);
  }
  for(const b of list.querySelectorAll('[data-job]')){
   const id=b.dataset.job,c=jobs[id],paused=s.work.paused[id];
   const task=a?.id===id?a:paused;
   b.disabled=!hasSkill(s,c.requires);
   b.querySelector('small').textContent=task?
    (paused?'已暂停':s.sleeping?'夜间休息':'打工中')+' · '+Math.floor(task.elapsed/60000)+'/'+task.duration/60000+' 分钟':
    b.disabled?'需'+courseNames.get(c.requires):'尚未开始 · '+c.wage+' 金币';
  }
  list.hidden=!!selected;
  $('jobDetail').hidden=!selected;
  if(selected){
   const c=jobs[selected],paused=s.work.paused[selected],button=$('beginWork');
   const current=a?.id===selected;
   $('jobListBack').textContent=current?'选其他工作':'‹ 返回职业';
   $('jobName').hidden=$('jobDesc').hidden=button.hidden=current;
   $('jobName').textContent=c.name;
   $('jobDesc').textContent=c.description+' 预计 '+fmt(c.duration)+'，完成后获得 '+c.wage+' 金币。';
   if(paused)$('jobDesc').textContent+=' 已工作 '+Math.floor(paused.elapsed/60000)+'/'+paused.duration/60000+' 分钟。';
   const action=paused?'继续打工':'开始打工';
   button.disabled=a?.id===selected||!hasSkill(s,c.requires)||unwell(s);
   button.textContent=a?.id===selected?'打工进行中':s.school.active?'暂停学习，'+action:
    a?'暂停当前工作，'+action:action;
   if(unwell(s))button.textContent='身体不适，先去看医生';
  }
 }

 for(const [id,c] of Object.entries(jobs)){const b=document.createElement('button');b.dataset.job=id;b.innerHTML='<span class="jobIcon">'+icons[id]+'</span><b>'+c.name+'</b><small></small>';b.onclick=()=>{selected=id;refresh()};list.append(b)}
 document.getElementById('beginWork').onclick=()=>{document.getElementById('store')?.close();if(mutate(s=>startWork(s,selected))){refresh();dialog.scrollTop=0}};
 document.getElementById('pauseWork').onclick=()=>{if(mutate(s=>pauseActivity(s.work)))close()};
 document.getElementById('jobListBack').onclick=()=>{selected=null;refresh()};
 document.getElementById('workHome').onclick=close;
 return {selection:()=>selected,open(id){if(life().stage!=='late')return;selected=typeof id==='string'&&Object.hasOwn(jobs,id)?id:life().work.active?.id??null;if(hint)hint.hidden=true;dialog.show();refresh();dialog.scrollTop=0},refresh}
}
