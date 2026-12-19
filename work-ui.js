import {jobs,startWork,latestWork,hasSkill,toggleWorkPause} from './work.js?v=15';
import {courses} from './school.js?v=15';
const courseNames=new Map(Object.values(courses).map(course=>[course.skill,course.name]));
const icons={garden:'<svg viewBox="0 0 32 32"><path d="M16 27V9M16 15c-8 1-9-5-9-8 6 0 9 3 9 8Zm0 3c8 1 9-5 9-8-6 0-9 3-9 8Z" fill="#76a35c" stroke="#4f7844" stroke-width="2"/></svg>',library:'<svg viewBox="0 0 32 32"><path d="M6 6h19v21H6zM10 10h11M10 15h11M10 20h7" fill="none" stroke="#c17c58" stroke-width="2.5" stroke-linecap="round"/></svg>',shop:'<svg viewBox="0 0 32 32"><path d="M5 13h22v14H5zM4 13l3-7h18l3 7" fill="#f2b76d" stroke="#a86d4c" stroke-width="2"/><path d="M10 18h4m4 0h4" stroke="#a86d4c" stroke-width="2"/></svg>',painter:'<svg viewBox="0 0 32 32"><path d="m7 23 14-14 5 5L12 28H7z" fill="#e59b83" stroke="#a96758" stroke-width="2"/><path d="M20 8q5-4 7 1" fill="none" stroke="#7b9f66" stroke-width="2"/></svg>',craft:'<svg viewBox="0 0 32 32"><path d="M5 22h22v6H5zM8 21l5-10 5 10M18 21l5-6 3 6" fill="#b9d28d" stroke="#6e8c57" stroke-width="2"/></svg>',music:'<svg viewBox="0 0 32 32"><path d="M20 7v15M20 7l8-2v15" fill="none" stroke="#658bb0" stroke-width="2.5"/><circle cx="14" cy="23" r="5" fill="#e59b83" stroke="#a96758" stroke-width="2"/><circle cx="22" cy="20" r="5" fill="#e59b83" stroke="#a96758" stroke-width="2"/></svg>'};
export function bindWork({life,mutate,close,notice}){
 const dialog=document.getElementById('work'),list=document.getElementById('jobs');let selected=null;
 const fmt=ms=>Math.ceil(ms/60000)+' 分钟';
 function refresh(){
  if(!dialog.open)return;const s=life(),a=s.work.active;
  document.getElementById('workStatus').textContent=a?(a.manual?'工作已暂停':'正在'+jobs[a.id].name):latestWork(s.work)?jobs[latestWork(s.work)].name+'完成啦 · 已领取 '+s.work.done[latestWork(s.work)].wage+' 金币':'想做点什么呢？';
  document.getElementById('workProgress').hidden=!a;
  if(a){const c=jobs[a.id];document.getElementById('workMeter').max=a.duration;document.getElementById('workMeter').value=a.elapsed;document.getElementById('workTime').textContent='已工作 '+Math.floor(a.elapsed/60000)+' 分钟 · 还需 '+fmt(a.duration-a.elapsed);document.getElementById('pauseWork').textContent=a.manual?'继续工作':'暂停工作'}
  document.getElementById('pauseWork').hidden=!a;
  for(const b of list.querySelectorAll('[data-job]')){const id=b.dataset.job,c=jobs[id];b.querySelector('small').textContent=a?.id===id?'正在进行':c.requires&&!hasSkill(s,c.requires)?'需'+courseNames.get(c.requires):fmt(c.duration)+' · '+c.wage+' 金币';b.disabled=Boolean(a||(!hasSkill(s,c.requires)))}
  list.hidden=!!(a||selected);
  document.getElementById('jobDetail').hidden=!!a||!selected;if(selected){const c=jobs[selected];document.getElementById('jobName').textContent=c.name;document.getElementById('jobDesc').textContent=c.description+' 预计 '+fmt(c.duration)+'，完成后获得 '+c.wage+' 金币。';document.getElementById('beginWork').disabled=Boolean(a||s.school.active||!hasSkill(s,c.requires));document.getElementById('beginWork').textContent=s.school.active?'先结束当前课程':'开始工作';}
 }

 for(const [id,c] of Object.entries(jobs)){const b=document.createElement('button');b.dataset.job=id;b.innerHTML='<span class="jobIcon">'+icons[id]+'</span><b>'+c.name+'</b><small></small>';b.onclick=()=>{selected=id;refresh()};list.append(b)}
 document.getElementById('beginWork').onclick=()=>{document.getElementById('store')?.close();if(mutate(s=>startWork(s,selected))){notice('工作开始啦');refresh()}};
 document.getElementById('pauseWork').onclick=()=>{mutate(toggleWorkPause);refresh()};
 document.getElementById('jobListBack').onclick=()=>{selected=null;refresh()};
 document.getElementById('workHome').onclick=close;
 return {selection:()=>selected,open(id){if(life().stage!=='late')return;selected=typeof id==='string'&&Object.hasOwn(jobs,id)?id:null;dialog.show();refresh()},refresh}
}
