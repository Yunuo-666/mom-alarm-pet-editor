import {advance,care,fresh,rules} from './care.js?v=16.1';
import {birth,finishStage,stages,growthRules,H} from './stages.js?v=16.1';
import {courses,newSchool,startStudy} from './school.js?v=15';
import {newWork,startWork} from './work.js?v=15';
import {change,goods} from './goods.js?v=16.1';
import {confirmAction} from './soft-dialog.js?v=16.1';

const $=id=>document.getElementById(id);
const order=['egg','newborn','young','middle','late'];
const minute=60000;

function changeStage(life,target){
 const now=life.last+life.sim;
 if(target==='egg'){
  const egg=fresh(life.last);
  return {...egg,id:life.id,name:life.name,names:life.names,scene:life.scene,tastes:life.tastes};
 }
 if(life.stage==='egg'){
  life.egg.remaining=0;
  birth(life,rules.initial,life.last);
  life.born=now;
 }
 if(order.indexOf(target)<order.indexOf(life.stage)){
  const i=order.indexOf(target);
  life.stage=target;life.age=0;
  life.growthCare={bonus:0,creditAge:0,recent:[]};
  if(i<2){life.shop=null;delete life.growth?.grow}
  if(i<3){life.school=newSchool();delete life.growth?.school}
  if(i<4){life.work=newWork();delete life.growth?.work}
 }
 while(life.stage!==target){
  const stage=stages[life.stage];
  life.age=Math.max(life.age,stage.duration);
  finishStage(life,stage.event);
 }
 return life;
}

export function bindTrialTools({life,enabled,active,mutate,restore,notice}){
 const buttons=[...document.querySelectorAll('[data-trial-tab]')];
 const panels=[...document.querySelectorAll('[data-trial-page]')];
 const values=[['food','trialFood'],['mood','trialMood'],['energy','trialEnergy']];
 function refresh(){
  const s=life();
  $('trialSummary').textContent=(active()?'临时试玩 · ':'修改将进入临时试玩 · ')+stages[s.stage].name;
  for(const [key,id] of values){
   $(id).value=Math.round(s[key]);
   $(id).nextElementSibling.value=$(id).value;
  }
  $('trialCoins').value=s.shop?.balance??500;
  $('trialAge').value=+(s.age/H).toFixed(2);
  $('trialBonus').value=s.growthCare.bonus/H;
  $('trialSetAge').disabled=$('trialSetBonus').disabled=!stages[s.stage].next||s.stage==='egg';
  $('trialYounger').disabled=s.stage==='egg';
  $('trialOlder').disabled=s.stage==='late';
  $('trialHatch').disabled=s.stage!=='egg';
  $('trialEgg').disabled=s.stage==='egg';
  $('trialSleep').disabled=s.stage==='egg';
  $('trialReset').disabled=$('trialExit').disabled=!active();
 }
 if(!enabled)return {refresh};
 const perform=(update,close=false)=>{
  mutate(update,close);
  refresh();
 };
 for(const b of buttons)b.onclick=()=>{
  for(const button of buttons)button.setAttribute('aria-pressed',String(button===b));
  for(const panel of panels)panel.hidden=panel.dataset.trialPage!==b.dataset.trialTab;
  notice('');refresh();
 };
 buttons[0].click();
 for(const b of document.querySelectorAll('[data-trial-skip]'))b.onclick=()=>
  perform(s=>{advance(s,s.last,+b.dataset.trialSkip*minute)},true);
 $('trialHatch').onclick=()=>perform(s=>{s.egg.remaining=0},true);
 $('trialEgg').onclick=async()=>{
  if(await confirmAction('让临时宠物回到待孵化阶段？'))perform(s=>changeStage(s,'egg'),true)
 };
 $('trialYounger').onclick=async()=>{
  if(await confirmAction('回退临时成长阶段？较后阶段的临时进度会清除。'))
   perform(s=>changeStage(s,order[order.indexOf(s.stage)-1]),true)
 };
 $('trialOlder').onclick=()=>perform(s=>changeStage(s,order[order.indexOf(s.stage)+1]),true);
 $('trialSleep').onclick=()=>perform(s=>{care(s,s.sleeping?'wake':'nap')},true);
 $('trialSetAge').onclick=()=>{
  const value=$('trialAge').valueAsNumber*H;
  if(!Number.isFinite(value)||value<0||value>growthRules.duration){notice('请输入 0 至 120 小时。');return}
  perform(s=>{s.age=Math.round(value);s.growthCare.creditAge=Math.min(s.growthCare.creditAge,s.age)});
 };
 $('trialSetBonus').onclick=()=>{
  const value=$('trialBonus').valueAsNumber*H;
  if(!Number.isFinite(value)||value<0||value>growthRules.stageCap||value%growthRules.credit!==0){
   notice('请输入 0 至 48 小时，以半小时为一档。');return
  }
  perform(s=>{s.growthCare.bonus=value;s.growthCare.creditAge=0});
 };
 $('trialClearCooldown').onclick=()=>{
  perform(s=>{s.growthCare.recent=[]});notice('临时副本的冷却及当日加速计数已清除。');
 };
 for(const [key,id] of values){
  $(id).oninput=()=>$(id).nextElementSibling.value=$(id).value;
  $(id).onchange=()=>{const value=+$(id).value;perform(s=>{s[key]=value})};
 }
 $('trialSetCoins').onclick=()=>{
  const amount=$('trialCoins').valueAsNumber;
  if(!Number.isSafeInteger(amount)||amount<0||amount>999999){notice('请输入 0 至 999999 金币。');return}
  perform(s=>{if(!s.shop)s=changeStage(s,'young');s.shop.balance=amount;return s});
  notice('临时余额已更新。');
 };
 function advanceTask(study,finish){
  const s=life();
  if(study?s.work.active:s.school.active){notice('请先完成另一项活动。');return}
  const nextLesson=Object.keys(courses).find(id=>!s.school.done[id]);
  if(study&&!s.school.active&&!nextLesson){notice('课程都已完成。');return}
  perform(copy=>{
   if(study&&order.indexOf(copy.stage)<3)copy=changeStage(copy,'middle');
   else if(!study&&copy.stage!=='late')copy=changeStage(copy,'late');
   const task=study?copy.school:copy.work;
   if(!task.active)(study?startStudy(copy,nextLesson):startWork(copy,'garden'));
   if(!task.active)return copy;
   const a=task.active,remaining=a.duration-a.elapsed;
   if(copy.sleeping)care(copy,'wake');
   const paused=a.manual;
   a.manual=false;
   advance(copy,copy.last,Math.min(remaining,finish?remaining:10*minute));
   if(task.active)task.active.manual=paused;
   return copy;
  },true);
 }
 $('trialStudyProgress').onclick=()=>advanceTask(true,false);
 $('trialStudyFinish').onclick=()=>advanceTask(true,true);
 $('trialWorkProgress').onclick=()=>advanceTask(false,false);
 $('trialWorkFinish').onclick=()=>advanceTask(false,true);
 $('trialGoods').onclick=()=>{
  perform(s=>{
   if(!s.shop)s=changeStage(s,'young');
   const balance=s.shop.balance;
   for(const [id,item] of Object.entries(goods)){
    if(item.free||(item.kind==='snack'?s.shop.snacks?.[id]>0:id==='rename'?s.shop.cards>0:Object.hasOwn(s.shop.owned,id)))continue;
    s.shop.balance+=item.cost;
    change(s.shop,id,'buy',s.last+s.sim);
   }
   s.shop.balance=balance;
   return s;
  },true);
  $('coins').click();
 };
 $('trialReset').onclick=async()=>{
  if(active()&&await confirmAction('清除本次临时修改，并重新从正常宠物的副本开始？')){
   perform(()=>restore());notice('临时副本已重置。');
  }
 };
 return {refresh};
}
