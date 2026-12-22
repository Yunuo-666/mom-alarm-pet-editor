import {unwell} from './newborn.js';
import {courses,latestResult,startStudy} from './school.js?v=15';
import {pauseActivity} from './activity.js';
const $=id=>document.getElementById(id);
const scenes={
 reading:{color:'#cf7854',tilt:-3,nod:5,arm:4,beat:3700},
 maths:{color:'#779b6b',tilt:6,nod:2,arm:8,beat:2900},
 painting:{color:'#9b76b1',tilt:-5,nod:6,arm:9,beat:2500},
 craft:{color:'#b77745',tilt:3,nod:5,arm:7,beat:3300},
 music:{color:'#547eaa',tilt:4,nod:2,arm:8,beat:1200}
};
const marks={
 reading:'<path d="M6 10q10-4 18 2 8-6 18-2v23q-10-3-18 3-8-6-18-3z" fill="#fff0ce"/><path d="M24 12v24M11 16l8 1m-8 6 8 1m10-7 8-1m-8 8 8-1"/>',
 maths:'<rect x="7" y="7" width="34" height="34" rx="6" fill="#f2f6cf"/><path d="m15 18 4-4v16m10-15q9-2 5 6l-6 8h8"/>',
 painting:'<path fill="#fbe7bf" d="M10 14c21-17 41 6 26 17-6 4-8-3-13 0-15 14-24-8-13-17Z"/><circle cx="15" cy="20" r="3" fill="#e88d85"/><circle cx="24" cy="14" r="3" fill="#acd68b"/><path d="M26 39 42 14" stroke-width="4"/>',
 craft:'<path fill="#fac880" d="M6 27h17v13H6z"/><path fill="#9ac8aa" d="M24 27h17v13H24z"/><path fill="#efaaa0" d="m14 25 10-16 10 16z"/>',
 music:'<path fill="#c2dbe8" d="m8 30 4-13 28 3-4 17z"/><path d="m17 19-3 12m10-11-3 13m10-12-3 14M9 7l23 9"/>'
};
export const schoolArt=id=>`<svg viewBox="0 0 48 48" role="presentation" stroke="${scenes[id].color}" stroke-width="2" fill="none" stroke-linejoin="round" stroke-linecap="round">${marks[id]}</svg>`;
export function lessonPose(id,time,finished=false){
 const c=scenes[id],beat=Math.sin(time/c.beat*Math.PI*2),blink=time%5300>5110;
 return {
  root:{scaleY:1+.006*Math.sin(time/640)},
  head:{tilt:c.tilt+2*beat,nod:(c.nod+1.5*beat)/9,shiftY:finished?-13:4},
  leftArm:{rotation:c.arm*beat,x:9+7*beat,y:-12},
  rightArm:{rotation:-c.arm*.58*beat,x:-8,y:-9},
  leftEye:{expression:blink?'closed':'open'},rightEye:{expression:blink?'closed':'open'},
  mouth:{expression:finished?'open':'smile'},tail:{rotation:3*beat}
 };
}
function round(c,x,y,w,h,r,fill){c.fillStyle=fill;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
export function drawClass(c,id,time,actor,prop,finished){
 c.resetTransform();c.clearRect(0,0,720,510);
 const light=c.createLinearGradient(0,0,0,510);light.addColorStop(0,'#ffebc9');light.addColorStop(.72,'#fff5da');light.addColorStop(.722,'#e7ca9d');light.addColorStop(1,'#f7dbac');
 c.fillStyle=light;c.fillRect(0,0,720,510);
 round(c,60,33,143,157,16,'#bd8e69');round(c,69,42,125,139,12,'#d6eedc');
 c.fillStyle='#f7eba6';c.beginPath();c.arc(158,77,19,0,Math.PI*2);c.fill();
 c.fillStyle='#edbd91';c.fillRect(127,43,7,137);c.fillRect(69,108,125,7);
 round(c,454,48,202,130,17,'#c49369');round(c,463,57,184,112,13,'#63816c');
 c.fillStyle='#fff3c9';c.font='26px sans-serif';c.textAlign='center';c.fillText(courses[id].name,555,124);
 round(c,230,406,272,39,13,'#ae7759');
 c.save();c.translate(123,15);c.scale(.37,.37);const joints=actor(lessonPose(id,time,finished));c.restore();
 round(c,205,380,320,61,14,'#b67f5c');round(c,198,369,334,25,10,'#e6b689');
 const hand=joints?.rightArm?.point;
 const handX=hand?123+hand.x*.37:367,handY=hand?15+hand.y*.37+21:347;
 const propSize={reading:94,maths:96,painting:102,craft:96,music:104}[id]??96;
 if(prop?.complete&&prop.naturalWidth)c.drawImage(prop,handX-propSize/2,handY-propSize*.58,propSize,propSize);
 if(id==='reading'&&time%3700>3050){c.save();c.translate(370,343);c.rotate(-.35);round(c,-8,-19,24,28,3,'#fff7dc');c.restore()}
 if(id==='painting'){c.strokeStyle='#e28c71';c.lineWidth=3;c.beginPath();c.moveTo(353,369);c.quadraticCurveTo(366,363,362+9*Math.sin(time/320),350);c.stroke()}
 if(id==='music'){c.fillStyle='#8672a4';c.font='23px sans-serif';c.fillText('♪',413,321-19*(time%900)/900)}
 if(finished){c.fillStyle='#955737';c.font='bold 28px sans-serif';c.fillText('我学会啦！',365,475)}
}
export function bindSchool({life,sync,mutate,preview,linkedJob,openJob,close}){
 const list=$('lessons'),dlg=$('school');
 let selected=null,showHelp=false;
 const mins=ms=>Math.ceil(ms/60000)+' 分钟';
 function refresh(){
  if(!dlg.open)return;
  const s=life(),a=s.school.active,done=s.school.done,last=latestResult(s.school);
  dlg.toggleAttribute('data-active',Boolean(a));
  const status=a?(s.sleeping?'睡觉中，醒来继续':'正在学习')+' · '+courses[a.id].name:last?'学会啦 · '+courses[last].name:'今天想学些什么？';
  $('schoolStatus').textContent=status;
  $('lessonProgress').hidden=!a;
  $('classScene').setAttribute('aria-label',s.sleeping?'小恐龙回睡窝了，醒来后继续':'小恐龙在花园学校的学习场景');
  if(a){
   $('lessonMeter').max=a.duration;$('lessonMeter').value=a.elapsed;
   $('lessonTime').textContent='已学 '+Math.floor(a.elapsed/60000)+' 分钟 · 还需 '+mins(a.duration-a.elapsed)+' 清醒时间';
   $('pauseLesson').textContent='暂停学习';
  }
  $('pauseLesson').hidden=!a;
  $('schoolHint').hidden=!showHelp;
  $('schoolHint').textContent=a?'关掉网页也会继续学，晚上会自动睡觉。':'挑一门喜欢的课，看看学些什么。';
  for(const b of list.querySelectorAll('button[data-lesson]')){
   const id=b.dataset.lesson;
   const paused=s.school.paused[id];
   b.querySelector('small').textContent=done[id]?'已学会':a?.id===id?
    (s.sleeping?'夜间休息':'学习中')+' · '+Math.floor(a.elapsed/60000)+'/'+a.duration/60000+' 分钟':
    paused?'已暂停 · '+Math.floor(paused.elapsed/60000)+'/'+paused.duration/60000+' 分钟':'尚未开始 · '+mins(courses[id].duration);
   b.setAttribute('aria-pressed',String(selected===id));
  }
  const id=selected||a?.id||last||'reading';
  preview(id,Boolean(done[id]),s.sleeping&&a?.id===id,Boolean(s.school.paused[id]));
  list.hidden=!!selected;
  $('lessonDetail').hidden=!selected;
  if(selected){
   const job=done[selected]&&s.stage==='late'?linkedJob(courses[selected].skill):null;
   const jobButton=$('lessonJob');
   jobButton.hidden=!job;
   if(job){
    jobButton.textContent='查看'+job.name;
    jobButton.onclick=()=>openJob(job.id);
   }
   const c=courses[selected];
   $('lessonName').textContent=c.name;
   $('lessonDesc').textContent=c.description+' 约需 '+mins(c.duration)+'，免费。';
   const current=a?.id===selected;
   $('lessonListBack').textContent=current?'选其他课程':'‹ 返回课程';
   $('lessonName').hidden=$('lessonDesc').hidden=current;
   const button=$('beginLesson');
   button.hidden=current;
   const paused=s.school.paused[selected];
   if(paused)$('lessonDesc').textContent+=' 已学 '+Math.floor(paused.elapsed/60000)+'/'+paused.duration/60000+' 分钟。';
   button.disabled=Boolean(a?.id===selected||done[selected])||unwell(s);
   const action=paused?'继续学习':'开始学习';
   button.textContent=done[selected]?'已经学会啦':a?.id===selected?'学习进行中':
    s.work.active?'暂停打工，'+action:a?'暂停当前课程，'+action:action;
   if(unwell(s))button.textContent='身体不适，先去看医生';
  }
 }
 for(const [id,c] of Object.entries(courses)){
  const button=document.createElement('button');button.dataset.lesson=id;
  button.innerHTML=schoolArt(id)+`<b>${c.name}</b><small></small>`;
  button.onclick=()=>{selected=id;refresh()};list.append(button);
 }
 $('lessonListBack').onclick=()=>{selected=null;refresh()};
 $('schoolHelp').onclick=()=>{showHelp=!showHelp;refresh()};
 $('dismissSchoolHint').onclick=()=>{showHelp=false;mutate(s=>{s.school.guide=true;return true});refresh()};
 $('beginLesson').onclick=()=>{if(mutate(s=>{if(!startStudy(s,selected))return false;s.school.guide=true;return true})){refresh();dlg.scrollTop=0}};
 $('pauseLesson').onclick=()=>{if(mutate(s=>pauseActivity(s.school)))close()};
 return {refresh,open(help=false){
  sync();if(!['middle','late'].includes(life().stage))return;
  selected=life().school.active?.id??null;showHelp=help||!life().school.guide;
  if(!dlg.open)dlg.show();
  refresh();dlg.scrollTop=0
 }};
}
