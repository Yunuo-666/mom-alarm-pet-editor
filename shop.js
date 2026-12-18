import {goods} from './goods.js?v=13';
import {art,navArt} from './toy-art.js?v=13';
const $=id=>document.getElementById(id);
export function shopUI({state,name,rename,commit,preview,tip,beforeOpen,onNav,openSchool,openWork,home}){
 const dlg=$('store'),page=$('shelf');
 let bag=false,category='全部',selected=null;
 const names=['花园','背包','商店','学习','打工','记录'];
 $('dock').innerHTML=names.map((name,i)=>`<button>${i===3?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M2 10l10-6 10 6zM6 13v6q6 4 12 0v-6"/></svg>':i===4?'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M4 18h16M7 18V8h10v10M9 8V5h6v3M10 12h4"/></svg>':navArt[i===5?3:i===1?2:i===2?1:i]}${name}</button>`).join('');
 const nav=Array.from($('dock').children);
 nav[0].onclick=home;
 nav[1].onclick=()=>open(true);nav[2].onclick=()=>open(false);nav[3].onclick=openSchool;nav[4].onclick=openWork;nav[5].onclick=()=>$('diary').click();
 $('coins').onclick=()=>open(false);
 $('homeward').onclick=home;
 dlg.onclose=()=>preview(null);
 const active=id=>state().slots[goods[id].slot]===id;
 const owned=id=>id==='rename'?!!state().cards:Object.hasOwn(state().owned,id);
 function open(inBag){
  if(!beforeOpen()||!state())return;
  bag=inBag;category='全部';list();if(!dlg.open)dlg.show();onNav(inBag?1:2)
 }
 function header(){
  onNav(bag?1:2);
  $('shopTitle').textContent=bag?'我的背包':'花园小铺';
  $('cash').innerHTML=art.coin+state().balance+' 金币';
  dlg.scrollTop=0
 }
 function list(){
  selected=null;preview(null);header();
  const items=Object.keys(goods).filter(id=>goods[id].stage==='young'&&(!bag||owned(id)));
  page.innerHTML=`<div class="saying">${bag?'点物品放进花园，也可以收起来。':'挑一件喜欢的，先看看怎么玩。'}</div>
   <div class="tabs">${['全部','玩具','装饰','家具','道具'].map(name=>`<button class="${category===name?'active':''}">${name}</button>`).join('')}</div><div class="cards"></div>`;
  page.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{category=b.textContent;list()});
  for(const id of items){
   const it=goods[id];if(category!=='全部'&&category!==it.type)continue;
   const b=document.createElement('button');b.dataset.item=id;
   b.innerHTML=`<div>${art[it.art]}</div><b>${it.name}</b><small>${id==='rename'&&bag?'× '+state().cards:active(id)?'使用中':owned(id)&&id!=='rename'?'已拥有':it.cost+' 金币'}</small>`;
   page.querySelector('.cards').append(b);b.onclick=()=>detail(id)
  }
  const swap=document.createElement('button');swap.className='major';swap.textContent=bag?'去小铺看看':'打开背包';
  swap.onclick=()=>{bag=!bag;category='全部';list()};page.append(swap)
 }
 function cardDetail(message=''){
  preview(null);
  const card=goods.rename;
  const description=bag?'背包中有 '+(state().cards||0)+' 张':'50 金币 · 可重复购买';
  page.innerHTML=`<button id="backList">‹ 返回</button><div class="caption">${art.rename}<div><b>${card.name}</b><small>${description}</small></div></div><p>${card.tip}</p><p role="status">${message}</p><button class="major" id="confirmCard">${bag?'使用改名卡':'确认购买 · 50 金币'}</button>`;
  if(bag){const current=document.createElement('p');current.textContent='当前名字 · '+(name()||'尚未取名');page.querySelector('[role=status]').before(current)}
  $('backList').onclick=list;
  const button=$('confirmCard');button.disabled=bag?!state().cards:state().balance<card.cost;
  button.onclick=()=>{
   if(button.disabled)return;
   button.disabled=true;
   if(bag){rename();button.disabled=false;return}
   cardDetail(commit('rename','buy')?'已放进背包':'没有保存成功');
  };
 }
 function detail(id,message=''){
  selected=id;header();
  if(id==='rename'){cardDetail();return}
  const it=goods[id],has=owned(id),on=active(id),poor=!has&&it.cost>state().balance;
  const other=state().slots[it.slot];
  const label=has?(on?'收进背包':it.slot==='bed'?'放进睡窝':other?'换下'+goods[other].name:'放进花园'):'确认购买 · '+it.cost+' 金币';
  page.innerHTML=`<button id="backList">‹ 返回${bag?'背包':'商品'}</button>
   <div class="showcase ${it.slot}"><canvas width="720" height="540"></canvas></div>
   <div class="caption">${art[it.art]}<div><b>${it.name}</b><small>${it.cost} 金币 · ${has?'已拥有':'效果预览'}</small></div></div>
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
    detail(id,'买好啦！已放进背包。');
    const go=document.createElement('button');go.textContent='去背包看看';go.onclick=()=>{bag=true;category='全部';list()};go.style.marginTop='10px';page.append(go);
    const next=$('confirmItem');next.disabled=true;setTimeout(()=>next.disabled=false,470)
   }else{dlg.close();tip(on?'收好啦，还在背包里':it.slot==='bed'?'睡觉时就能看到小抱枕啦':it.tip)}
  }
 }
}
