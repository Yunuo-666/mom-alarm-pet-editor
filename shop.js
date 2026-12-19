import {goods} from './goods.js?v=15';
import {art,navArt} from './toy-art.js?v=13';
const $=id=>document.getElementById(id);
export function shopUI({state,name,rename,commit,serveSnack,preview,tip,beforeOpen,onNav,openSchool,openWork,home}){
 const dlg=$('store'),page=$('shelf');
 let bag=false,category='玩具',selected=null;
 const names=['花园','小铺','学习打工','纪念册'];
 const actions=[home,()=>open(false),openSchool,()=> $('diary').click()];
 const icons=[navArt[0],navArt[1],'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M2 10l10-6 10 6zM6 13v6q6 4 12 0v-6"/></svg>',navArt[3]];
 const dock=$('dock');
 names.forEach((name,index)=>{
  const button=document.createElement('button');
  button.innerHTML=icons[index]+name;
  button.onclick=actions[index];
  dock.append(button);
 });
 $('coins').onclick=()=>open(false);
 $('homeward').onclick=home;
 dlg.onclose=()=>preview(null);
 const active=id=>state().slots[goods[id].slot]===id;
 const owned=id=>goods[id].kind==='snack'?Boolean(state().snacks?.[id]):id==='rename'?!!state().cards:Object.hasOwn(state().owned,id);
 function open(inBag){
  if(!beforeOpen()||!state())return;
  bag=inBag;category='玩具';list();if(!dlg.open)dlg.show();onNav(1)
 }
 function header(){
  onNav(1);
  $('shopTitle').textContent=bag?'我的背包':'花园小铺';
  $('cash').innerHTML=art.coin+state().balance+' 金币';
  dlg.scrollTop=0
 }
 function list(){
  selected=null;preview(null);header();
  const items=Object.keys(goods).filter(id=>goods[id].stage==='young'&&(!bag||owned(id)));
  const groups=['玩具','花园装饰','休息家具','点心','装扮','改名卡'];
  const group=(id,item)=>id==='rename'?'改名卡':item.kind==='snack'?'点心':
   item.type==='装饰'?'花园装饰':item.type==='家具'?'休息家具':item.type;
  page.innerHTML='<label class="shopFilter">挑选物品 <select id="shopCategory">'+
   groups.map(label=>'<option'+(label===category?' selected':'')+'>'+label+'</option>').join('')+
   '</select></label><div class="cards"></div>';
  $('shopCategory').onchange=event=>{category=event.target.value;list()};
  for(const id of items){
   const it=goods[id];if(group(id,it)!==category)continue;
   const b=document.createElement('button');b.dataset.item=id;
   b.innerHTML=`<div>${(art[it.art]||'<span class="snackArt" aria-hidden="true">'+it.symbol+'</span>')}</div><b>${it.name}</b><small>${id==='rename'&&owned(id)?'× '+state().cards:active(id)?'使用中':owned(id)&&id!=='rename'?'已拥有':it.cost+' 金币'}</small>`;
   page.querySelector('.cards').append(b);b.onclick=()=>detail(id)
  }
 }
 function receipt(id){
  const item=goods[id];
  return '<span class="purchaseSpark" aria-hidden="true">✦</span>获得 '+item.name+' × 1 · −'+item.cost+' 金币 · 还剩 '+state().balance+' 金币';
 }
 function cardDetail(purchased=false){
  preview(null);
  const card=goods.rename,count=state().cards||0;
  page.innerHTML='<button id="backList">‹ 返回小铺</button><div class="caption">'+art.rename+
   '<div><b>'+card.name+'</b><small>已有 '+count+' 张</small></div></div>'+
   '<p role="status">'+(purchased?receipt('rename'):card.tip)+'</p>'+
   (count?'<button class="major" id="useCard">现在改名字</button>':'')+
   '<button id="confirmCard">确认购买 · '+card.cost+' 金币</button>';
  $('backList').onclick=list;
  if(count)$('useCard').onclick=rename;
  const button=$('confirmCard');
  button.hidden=purchased;
  button.disabled=state().balance<card.cost;
  if(button.disabled&&!purchased)button.insertAdjacentHTML('beforebegin','<p>金币还不够。</p>');
  button.onclick=()=>{
   if(button.disabled)return;
   button.disabled=true;
   if(commit('rename','buy')){
    cardDetail(true);
    $('backList').textContent='以后再用';
   }else{tip('没有保存成功，请刷新后重试');button.disabled=false}
  };
 }
 function detail(id,message=''){
  selected=id;header();
  if(id==='rename'){cardDetail();return}
  if(goods[id].kind==='snack'){
   const item=goods[id],count=state().snacks?.[id]??0;
   preview(null);
   page.innerHTML='<button id="backList">‹ 返回小铺</button><div class="caption"><span class="snackArt" aria-hidden="true">'+item.symbol+'</span><div><b>'+item.name+
    '</b><small>已有 '+count+' 份</small></div></div><p role="status">'+message+'</p>'+
    (count?'<button class="major" id="serveSnack">喂给它</button>':'')+
    '<button id="buySnack">确认购买 · '+item.cost+' 金币</button>';
   $('backList').onclick=list;
   if(count)$('serveSnack').onclick=()=>serveSnack(id);
   const button=$('buySnack');
   button.disabled=state().balance<item.cost;
   if(button.disabled&&!message)page.querySelector('[role=status]').textContent='金币还不够。';
   button.onclick=()=>{
    if(button.disabled)return;
    button.disabled=true;
    if(commit(id,'buy'))detail(id,receipt(id));else{tip('未保存成功');button.disabled=false}
   };
   return;
  }
  const it=goods[id],has=owned(id),on=active(id),poor=!has&&it.cost>state().balance;
  const other=state().slots[it.slot];
  const wear=it.type==='装扮';
  const label=has?(wear?(on?'取下来':'戴上'):on?'收起来':it.slot==='bed'?'放进睡窝':other?'换下'+goods[other].name:'拿出来'):'确认购买 · '+it.cost+' 金币';
  page.innerHTML=`<button id="backList">‹ 返回${bag?'背包':'商品'}</button>
   <div class="showcase ${it.slot}"><canvas width="720" height="540"></canvas></div>
   <div class="caption">${(art[it.art]||'<span class="snackArt" aria-hidden="true">'+it.symbol+'</span>')}<div><b>${it.name}</b><small>${it.cost} 金币 · ${has?'已拥有':'效果预览'}</small></div></div>
   <p>${it.tip}</p><div role="status">${message||(poor?'金币还不够，先看看别的吧。':'')}</div>
   <button class="major" id="confirmItem" ${poor?'disabled':''}>${label}</button>`;
  preview(id,page.querySelector('canvas'));
  $('backList').onclick=list;
  const btn=$('confirmItem');
  btn.onclick=()=>{
   if(selected!==id||btn.disabled)return;
   btn.disabled=true;
   if(!commit(id,!has?'buy':on?'away':'put')){page.querySelector('[role=status]').textContent='没有保存成功，请刷新后重试';return}
   if(!has){
    detail(id,receipt(id));
    $('backList').textContent='以后再用';
   }else{dlg.close();tip(on?'收好啦，还在背包里':it.slot==='bed'?'睡觉时就能看到小抱枕啦':it.tip)}
  }
 }
}
