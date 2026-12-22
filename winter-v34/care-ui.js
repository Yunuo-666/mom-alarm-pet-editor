import {balance,illnesses,supplies,remember,treatment,unwell} from './newborn.js';
import {bathItem,buyBath,buyMedicine,useBath} from './goods.js?v=16.1';
import {art} from './toy-art.js?v=16.1';
import {confirmAction} from './soft-dialog.js';

export function bindCareUI({state,sync,mutate,available,prepare,feedback,remaining,cue}){
 const $=id=>document.getElementById(id);
 const shop=$('bathShop'),scene=$('bathScene'),viewport=$('bathViewport'),doctor=$('doctorDialog');
 const locked=[document.querySelector('header'),document.querySelector('footer'),document.querySelector('.controls'),
  document.querySelector('.meters'),$('growthArea'),$('gardenActivity'),$('gardenMessages'),$('pet'),$('pocket')];
 $('doctorBear').innerHTML=art.bear;
 let session=null,selected='soap';


 function renderShop(){
  const {shop:wallet}=state(),rows=$('bathGoods');
  $('bathBalance').textContent='金币 '+wallet.balance;
  rows.replaceChildren();
  for(const [id,offer] of Object.entries(supplies)){
   const stock=wallet.bath?.[id]?.length??0;
   if(offer.retired&&!stock)continue;
   const label=document.createElement('label'),input=document.createElement('input'),text=document.createElement('span');
   input.type='radio';input.name='bathSupply';input.value=id;
   input.disabled=id!=='soap'&&!stock;input.checked=id===selected;
   input.onchange=()=>{selected=id};
   if(offer.image){
    const img=document.createElement('img');img.src=offer.image;img.alt='';label.append(img);
   }
   const item=bathItem(wallet,id)??offer;
   text.textContent=item.name+' · 心情 +'+item.mood+(id==='soap'?' · 免费无限供应':' · 库存 '+stock);
   const icon=document.createElement('i');
   const color={milk:'#ffc66f',strawberry:'#ef7886',blossom:'#be95dc'}[id];
   icon.innerHTML=`<svg width="38" height="44" viewBox="0 0 44 48" stroke="#496d61" stroke-width="2">${id==='soap'?'<rect x="3" y="16" width="38" height="24" rx="10" fill="#a5ddda"/><ellipse cx="22" cy="25" rx="10" ry="5" fill="#efffff"/>':'<path d="M22 14V5h13M15 10h14v7H15z" fill="#fff"/><rect x="6" y="16" width="32" height="29" rx="9" fill="'+color+'"/><path fill="#fff9de" d="'+({milk:'M22 21Q7 39 22 39Q37 39 22 21',strawberry:'M22 40Q2 19 22 25Q42 19 22 40',blossom:'M22 25Q10 16 16 30Q7 40 22 36Q37 42 28 30Q34 16 22 25'})[id]+'"/>'}</svg>`;
   text.innerHTML='<b></b><small></small>';
   text.firstChild.textContent=item.name;
   text.lastChild.textContent='心情 +'+item.mood+'　'+(id==='soap'?'免费不限':'库存 '+stock);
   label.prepend(input,icon);label.append(text);
   const entry=document.createElement('div');entry.className='bathOffer';entry.append(label);
   if(id!=='soap'&&!offer.retired){
    const buy=document.createElement('button');buy.textContent=offer.cost+' 金币\n购买';
    buy.disabled=wallet.balance<offer.cost;
    buy.onclick=()=>{if(mutate(s=>buyBath(s.shop,id,s.last+s.sim))){selected=id;renderShop()}};
    entry.append(buy);
   }
   rows.append(entry);
  }
 }
 function stopBath(){
  session=null;
  scene.hidden=true;viewport.replaceChildren();
  for(const target of locked)target.inert=false;
 }
 function finish(active){
  if(session!==active||!available()){stopBath();return}
  const changed=mutate(s=>{
   if(s.sleeping||!useBath(s.shop,active.id,s.last+s.sim))return false;
   s.newborn.clean=Math.max(s.newborn.clean,active.clean);
   s.mood=Math.min(100,s.mood+active.mood);
   remember(s,'bath',s.last+s.sim);
   return true;
  });
  stopBath();
  if(changed)feedback('洗得干干净净，好舒服！','joy');
 }

 function startBath(quick){
  const life=state(),item=selected==='soap'?supplies.soap:bathItem(life.shop,selected);
  if(!item||life.sleeping||session||!available())return;
  shop.close();
  const active={id:selected,mood:item.mood,clean:item.clean??balance.washClean};
  session=active;
  scene.hidden=false;
  for(const target of locked)target.inert=true;
  const frame=document.createElement('iframe');
  frame.title='洗澡动画';
  frame.src='care-preview.html';
  frame.onload=()=>{
   if(session!==active)return;
   const now=state(),sick=now.newborn?.sick;
   const start=frame.contentWindow.startHostedBath;
   if(!start){stopBath();feedback('洗澡动画加载失败，请重试。');return}
   start({
    stage:['newborn','young','middle','late'].indexOf(now.stage),
    disease:sick?['cold','tummy','skin','tired'].indexOf(sick.id)+1:0,
    level:sick?.plan?2:unwell(now)?1:0,
    clean:now.newborn.clean,
    soap:Math.max(0,['plain','milk','berry','flower'].indexOf(item.color)),
    quick,complete:()=>finish(active)
   }).catch(()=>{
    if(session===active){stopBath();feedback('洗澡动画加载失败，请重试。')}
   });
  };
  viewport.append(frame);
  $('bathCancel').focus({preventScroll:true});
 }
 function openBath(id='soap'){
  if(!available()||shop.open)return;
  if(state().sleeping){feedback('先轻轻叫醒它，再一起洗澡。');return}
  if(!prepare())return;
  selected=id==='soap'||bathItem(state().shop,id)?id:'soap';
  renderShop();shop.showModal();
 }
 $('bathOpen').onclick=()=>openBath();
 $('bathBack').onclick=()=>shop.close();
 $('bathCancel').onclick=()=>{stopBath();$('bathOpen').focus()};
 $('bathManual').onclick=()=>startBath(false);
 $('bathQuick').onclick=()=>startBath(true);

 function refreshDoctor(){
  const life=state(),i=life.newborn?.sick,pay=$('payCare');
  $('doctorOpen').hidden=!i;
  if(!doctor.open)return;
  if(!i){doctor.close();return}
  const condition=illnesses[i.id],left=(i.plan?.end??0)-life.last-life.sim;
  const accelerate=i.plan?.cost===0&&left>Math.max(2*3600000,i.plan.paidDuration);
  const price=i.plan?.upgradeCost??condition.cost;
  const medicine=i.plan?.medicine??condition.medicine;
  $('diagnosis').textContent=condition.name+' · '+(i.plan?'治疗中':unwell(life)?'持续不适':'轻症');
  $('symptoms').textContent=condition.symptom;
  $('doctorAdvice').textContent=condition.description+(unwell(life)?' 学习和工作先休息，原有进度会保留。':'');
  const countdown=i.plan?'距离康复 '+remaining(left):'金币 '+life.shop.balance+' · 看诊免费';
  if($('recoveryTime').textContent!==countdown)$('recoveryTime').textContent=countdown;
  $('freeCare').hidden=!!i.plan;
  pay.hidden=!!i.plan&&!accelerate;
  pay.disabled=life.shop.balance<price;
  const text=document.createTextNode(medicine+' · '+price+' 金币');
  pay.replaceChildren(text);
  if(condition.image){
   const img=document.createElement('img');img.alt='';img.src=condition.image;pay.prepend(img);
  }
 }
 $('doctorOpen').onclick=()=>{
  if(!available()||!state().newborn?.sick||!prepare(false))return;
  if(!mutate(s=>{
   const i=s.newborn.sick;if(!i)return false;
   i.seen??=s.last+s.sim;remember(s,'doctor',i.seen);return true;
  }))return;
  doctor.showModal();refreshDoctor();
 };
 $('doctorBack').onclick=()=>{doctor.close();cue?.(8)};
 const treat=paid=>{
  if(!mutate(s=>treatment(s,paid,(cost,i,name)=>buyMedicine(s.shop,i.id,cost,i.at,s.last+s.sim,name))))return;
  doctor.close();cue?.(9);
 };
 $('freeCare').onclick=()=>{treat(false);refreshDoctor()};
 $('payCare').onclick=async()=>{
  const i=state().newborn.sick;
  if(!i)return;
  const offer=illnesses[i.id],at=i.at,planAt=i.plan?.at;
  const cost=i.plan?.upgradeCost??offer.cost,medicine=i.plan?.medicine??offer.medicine;
  if(!await confirmAction('使用 '+cost+' 金币购买'+medicine+'并开始治疗？'))return;
  if(!doctor.open||!available())return;
  sync();
  const current=state().newborn.sick;
  if(current?.at===at&&current.plan?.at===planAt)treat(true);
  refreshDoctor();
 };
 function cancel(){
  if(session)stopBath();
  if(shop.open)shop.close();
  if(doctor.open)doctor.close();
 }
 return {openBath,refresh:refreshDoctor,cancel,busy:()=>!!session,back:()=>{
  if(!session&&!shop.open&&!doctor.open)return false;
  cancel();return true;
 }};
}
