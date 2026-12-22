// Temporary visual inspection only. This module has no save, economy, or event-claim API.
import {trialReactionClips} from './behavior.js?v=16.1';
import {foods} from './menu.js?v=11';
import {courses} from './school.js?v=15';
import {jobs} from './work.js?v=15';
import {goods} from './goods.js?v=16.1';
import {defaultEvents,illnesses} from './newborn.js';

const groups={
 basics:'基础动作',emotion:'表情与情绪',feed:'喂食与亲密互动',play:'玩耍',sleep:'睡眠与苏醒',
 clean:'清洁与洗澡',medical:'患病与康复',growth:'成长与破壳',events:'生活事件',activity:'学习与打工'
};
const sleepIds=new Set(['drowsy','waking','stretch','yawn','doze','sleepy']);
const emotionIds=new Set(['upset','grumpy','droop','hug','beg','look','rub','joy','sway','gaze']);
const feedIds=new Set(['petting','release','tracking','invite','choose','favorite','full','enough','seek']);
const basicsIds=new Set(['轻微呼吸','双手摆动','摇尾巴','协调循环','生命预览 · 18 秒','左右歪头','轻轻点头','左右摇头','开心晃脑','好奇歪头']);
const toySlots=['left','right','toy','bed'];

function clipGroup(id){
 if(sleepIds.has(id))return 'sleep';
 if(id==='scratch')return 'clean';
 if(id==='sneeze')return 'medical';
 if(id==='watch'||id==='breeze'||id==='bounce')return 'play';
 if(feedIds.has(id)||id.startsWith('eat-')||id.startsWith('want-'))return 'feed';
 if(emotionIds.has(id))return 'emotion';
 return basicsIds.has(id)||/[a-z]/i.test(id)?'basics':'emotion'
}

export function listTrialEvents(state,signed=[]){
 if(!state||state.stage==='egg')return [];
 return [...defaultEvents,...signed].filter(event=>event&&typeof event.id==='string'&&
  typeof event.text==='string'&&(!Array.isArray(event.stages)||event.stages.includes(state.stage)));
}

export function trialAnimationCatalog(actor,state,signed=[],transition={}){
 if(!actor||!state)return [];
 if(state.stage==='egg')return [
  {id:'egg-idle',name:'蛋宝宝待机摇晃',group:'basics',type:'egg',motion:'idle',duration:1600},
  {id:'egg-stroke',name:'摸蛋回应',group:'feed',type:'egg',act:0,duration:1470},
  {id:'egg-heartbeat',name:'听到蛋宝宝心跳',group:'feed',type:'egg',act:1,duration:1470},
  {id:'egg-rock',name:'摇蛋回应',group:'feed',type:'egg',act:2,duration:1470},
  {id:'egg-quilt',name:'盖被子回应',group:'sleep',type:'egg',act:3,duration:1470},
  {id:'egg-hatch',name:'完整破壳演出',group:'growth',type:'egg',motion:'hatch',duration:8050}
 ];
 const library=actor.library;
 const clips=Object.entries(library).map(([id,clip])=>({
  id:'clip:'+id,key:id,name:clip.name.replace(/^示例 · /,''),group:clipGroup(id),type:'clip',
  clip,duration:clip.durationMs,
  food:id.startsWith('eat-')&&Object.hasOwn(foods,id.slice(4))?id.slice(4):null
 }));
 for(const [action,variants] of Object.entries(trialReactionClips(actor.base)))
  variants.forEach((clip,i)=>clips.push({id:'gesture:'+action+':'+i,key:action,
   name:(action==='pet'?'点摸头':'戳肚子')+' · 变化 '+(i+1),group:'feed',type:'clip',clip,duration:clip.durationMs}));
 clips.push(
  {id:'sleep-breath',name:'睡眠呼吸和尾尖动作',group:'sleep',type:'sleep',motion:'breath',duration:4600},
  {id:'sleep-soothe',name:'梦里被轻摸的反应',group:'sleep',type:'sleep',motion:'soothe',duration:1500},
  {id:'sleep-quilt',name:'掀被后的蜷身反应',group:'sleep',type:'sleep',motion:'quilt',duration:1300},
  {id:'sleep-enter',name:'犯困 → 躺下 → 入睡',group:'sleep',type:'sleep',motion:'entry',clip:library.drowsy,
   duration:library.drowsy.durationMs+3600},
  {id:'sleep-exit',name:'睁眼 → 起身 → 伸懒腰',group:'sleep',type:'sleep',motion:'wake',clip:library.waking,next:library.stretch,
   duration:library.waking.durationMs+library.stretch.durationMs},
  {id:'bath-manual',name:'手动洗澡（实际搓洗、冲洗、擦干）',group:'clean',type:'flow',action:'bath-manual'},
  {id:'bath-quick',name:'快速洗澡（临时副本实操）',group:'clean',type:'flow',action:'bath-quick'},
  {id:'doctor',name:'看熊医生、治疗与康复（临时副本实操）',group:'medical',type:'flow',action:'doctor'}
 );
 if(transition.next)clips.push({id:'grow:'+transition.next.id,name:'完整成长演出 · '+transition.next.name,
  group:'growth',type:'growth',from:state.stage,to:transition.next.id,duration:transition.duration});
 for(const [id,disease] of Object.entries(illnesses)){
  const clip=library[disease.animation];
  if(clip)clips.push({id:'illness:'+id,name:disease.name+' · '+disease.symptom,group:'medical',
   type:'clip',key:disease.animation,clip,duration:clip.durationMs,text:disease.symptom+'，有点不舒服。'});
 }
 if(state.shop&&['young','middle','late'].includes(state.stage)){
  for(const [id,item] of Object.entries(goods)){
   if(!toySlots.includes(item.slot))continue;
   const clip=library[item.action]??library['轻微呼吸'];
   if(!['wheel','pillow'].includes(id)&&!library[item.action])continue;
   clips.push({id:'toy:'+id,name:item.name+' · '+(id==='pillow'?'睡梦伸手':'花园实景'),
    type:'toy',group:'play',key:item.action,clip,slot:item.slot,toy:id,duration:Math.max(4200,clip.durationMs)});
  }
 }
 if(['middle','late'].includes(state.stage)){
  for(const [id,course] of Object.entries(courses))clips.push({
   id:'school:'+id,name:course.name+' · 学习场景',type:'task',group:'activity',task:id,working:false,duration:5500});
  if(state.stage==='late')for(const [id,job] of Object.entries(jobs))clips.push({
   id:'work:'+id,name:job.name+' · 打工场景',type:'task',group:'activity',task:id,working:true,duration:5500});
 }
 for(const event of listTrialEvents(state,signed)){
  const clip=event.animation==='none'?null:library[event.animation];
  clips.push({id:'event:'+event.id,key:event.animation,name:'对白 · '+event.text,group:'events',
   type:'event',clip,text:event.text,duration:Math.max(4200,clip?.durationMs??0,Math.min(16000,1800+Array.from(event.text).length*140))});
 }
 return clips;
}

export function bindTrialAnimation({state,actor,events,transition,active,canPlay,paint,cleanup,flow,panel}){
 const extra=document.getElementById('trialAnimationExtra'),dock=document.getElementById('trialDockActions');
 let selected='',category='',speed=1,loop=false,observing=false,session=null,sequence=null,playingItem,selectedStage=null;
 const empty={playing:()=>false,stop(){},draw(){},refresh(){},previewEvent(){return false}};
 if(!extra||!dock)return empty;
 const node=(tag,text)=>{
  const e=document.createElement(tag);if(text!==undefined)e.textContent=text;return e
 };
 const button=(label,action)=>{
  const b=node('button',label);b.type='button';b.onclick=action;return b
 };
 const select=(label,choices,change)=>{
  const e=node('select');e.setAttribute('aria-label',label);for(const [value,label] of choices){const option=node('option',label);option.value=value;e.append(option)}
  e.onchange=()=>change(e.value);return e
 };
 const caption=node('output','自然待机');caption.setAttribute('role','status');
 const pickGroup=select('动作分类',[],value=>{category=value;selected='';refresh()});
 const pickEntry=select('动作',[],value=>{selected=value;details()});
 const speedPick=select('播放速度',[['0.5','0.5 倍'],['1','1 倍'],['2','2 倍']],value=>speed=+value);speedPick.value='1';
 const loopPick=select('播放方式',[['once','单次'],['loop','循环']],value=>loop=value==='loop');
 const observe=node('input');observe.type='checkbox';observe.onchange=()=>{observing=observe.checked;if(session)panel.setObserving(observing)};
 const obsText=node('label','纯净观察');obsText.prepend(observe);
 const menu=node('div');menu.className='trialAnimPick';menu.append(pickGroup,pickEntry);
 const settings=node('div');settings.className='trialAnimRow';settings.append(speedPick,loopPick,obsText);
 const detailsText=node('small','');
 const controls=node('div');controls.className='trialAnimRow';
 const play=button('播放',()=>start(current()));
 const previous=button('上一个',()=>jump(-1)), next=button('下一个',()=>jump(1));
 const all=button('连续播放本类',playAll);
 controls.append(play,previous,next,all);
 extra.replaceChildren(menu,settings,detailsText,controls,caption);
 const bar=node('div');bar.className='trialAnimBar';
 const compact=node('div');compact.className='trialAnimRow';
 const dockText=node('output');dockText.setAttribute('role','status');
 const pause=button('暂停',toggle),replay=button('重播',again),stopButton=button('停止',()=>stop());
 compact.append(button('‹',()=>jump(-1)),pause,replay,button('›',()=>jump(1)),stopButton);
 compact.firstChild.setAttribute('aria-label','上一个动画');
 compact.children[3].setAttribute('aria-label','下一个动画');
 bar.append(dockText,compact);dock.replaceChildren(bar);
 panel.showDockActions?.(false);
 let catalog=[],lockedInputs=null;
 function lockGarden(value){
  if(value&&!lockedInputs){
   lockedInputs=[document.querySelector('main'),document.getElementById('dock')].filter(Boolean).map(e=>[e,e.inert]);
   for(const [e] of lockedInputs)e.inert=true;
  }else if(!value&&lockedInputs){
   for(const [e,wasInert] of lockedInputs)e.inert=wasInert;
   lockedInputs=null;
  }
 }
 const options=()=>catalog.filter(entry=>entry.group===category);
 const current=()=>catalog.find(entry=>entry.id===selected);
 function resetChoices(control,values,value){
  control.replaceChildren(...values.map(([key,label])=>{const option=node('option',label);option.value=key;return option}));
  control.value=value;control.disabled=!values.length;
 }
 function details(){
  const e=current();
  play.textContent=e?.type==='flow'?'进入体验':'播放';
  detailsText.textContent=!e?'当前阶段没有此类动画':e.type==='flow'?'走真实页面流程，只处理临时副本，不支持变速或循环。':
   '纯预览 · '+(e.duration/1000).toFixed(1)+' 秒 · 不结算数值、奖励或纪念';
  play.disabled=!e;
  previous.disabled=next.disabled=options().length<2;
  all.disabled=!options().some(e=>e.type!=='flow');
 }
 function refresh(){
  if(!active()){catalog=[];return}
  const stage=state()?.stage;
  if(stage!==selectedStage){selectedStage=stage;selected='';category=''}
  catalog=trialAnimationCatalog(actor(),state(),events(),transition());
  const cats=Object.keys(groups).filter(group=>catalog.some(e=>e.group===group));
  category=cats.includes(category)?category:(cats[0]||'');
  const choices=options();
  selected=choices.some(e=>e.id===selected)?selected:(choices[0]?.id||'');
  resetChoices(pickGroup,cats.map(id=>[id,groups[id]]),category);
  resetChoices(pickEntry,choices.map(e=>[e.id,e.name]),selected);
  details();
 }
 function updateStatus(){
  const label=session?(session.paused?'已暂停：':'播放中：')+session.item.name:'自然待机';
  caption.textContent=label;dockText.textContent=label;pause.textContent=session?.paused?'继续':'暂停';
 }
 function stop(){
  if(!session)return false;
  session=null;sequence=null;
  lockGarden(false);
  panel.setObserving(false);panel.setPlaybackActive?.(false);panel.showDockActions?.(false);
  cleanup();updateStatus();return true
 }
 function begin(item,chain){
  if(!item||!active()||!canPlay()){panel.notice('请先结束当前互动，在花园里再预览。');return false}
  if(item.type==='flow'){
   stop();panel.collapse();return flow(item.action)!==false
  }
  if(session)cleanup();
  playingItem=item;session={item,time:0,paused:false};
  sequence=chain??null;
  lockGarden(true);panel.setPlaybackActive?.(true);panel.showDockActions?.(true);
  panel.collapse();panel.setObserving(observing);
  updateStatus();return true
 }
 function start(item){return begin(item,null)}
 function playAll(){
  const list=options().filter(item=>item.type!=='flow');
  if(list.length)begin(list[0],list.slice(1))
 }
 function again(){if(playingItem)begin(playingItem,sequence)}
 function toggle(){if(session){session.paused=!session.paused;updateStatus()}}
 function jump(direction){
  const list=options().filter(e=>!session||e.type!=='flow');
  if(!list.length)return;
  const index=list.findIndex(item=>item.id===(session?.item.id??selected));
  const target=list[(Math.max(0,index)+direction+list.length)%list.length];
  selected=target.id;pickEntry.value=selected;details();if(session)start(target);
 }
 function draw(dt){
  if(!session||!active())return false;
  if(!session.paused)session.time+=Math.max(0,Math.min(120,dt))*speed;
  let {item,time}=session;
  if(time>=item.duration){
   if(sequence?.length){
    const next=sequence[0];begin(next,sequence.slice(1));item=next;time=0;
   }else if(loop&&!sequence)time=session.time%=item.duration;
   else{stop();return false}
  }
  paint(item,time);return true;
 }
 function previewEvent(event){
  refresh();
  const existing=catalog.find(e=>e.id==='event:'+event?.id);
  if(!existing){panel.notice('当前阶段没有这条事件的预览。');return false}
  category='events';selected=existing.id;refresh();return start(existing);
 }
 return {refresh,stop,draw,previewEvent,playing:()=>!!session};
}
