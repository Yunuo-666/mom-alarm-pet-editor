import {bathItem,goods} from './goods.js?v=16.1';
import {supplies} from './newborn.js';
import {art,navArt} from './toy-art.js?v=16.1';
const $=id=>document.getElementById(id);
export function shopUI({state,rename,commit,serveSnack,preview,tip,beforeOpen,onNav,openSchool,home,bath}){
 const dlg=$('store'),page=$('shelf');
 let category='全部',selected=null;
 const names=['花园','小铺','学习打工','纪念册'];
 const actions=[home,open,openSchool,()=> $('diary').click()];
 const icons=[navArt[0],navArt[1],'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M2 10l10-6 10 6zM6 13v6q6 4 12 0v-6"/></svg>',navArt[3]];
 const dock=$('dock');
 names.forEach((name,index)=>{
  const button=document.createElement('button');
  button.innerHTML=icons[index]+name;
  button.onclick=actions[index];
  dock.append(button);
 });
 $('coins').onclick=open;
 $('homeward').onclick=home;
 dlg.onclose=()=>preview(null);
 const active=id=>goods[id].free?!state().slots.blanket:state().slots[goods[id].slot]===id;
 const count=id=>goods[id].free?1:goods[id].kind==='snack'?(state().snacks?.[id]??0):id==='rename'?(state().cards??0):Number(Object.hasOwn(state().owned,id));
 const owned=id=>count(id)>0;
 const bought=id=>!goods[id].free&&(owned(id)||state().log.some(row=>row.source===id));
 const price=id=>goods[id].free?'免费':goods[id].cost+' 金币';
 const shortfall=id=>Math.max(0,goods[id].cost-state().balance);
 const missing=id=>'还差 '+shortfall(id)+' 金币';
 const group=(id,item)=>id==='rename'?'改名卡':item.kind==='snack'?'点心':item.type;
 const groups=['全部','玩具','装饰','家具','点心','装扮','改名卡','洗护','已购买'];
 function open(){
  if(!beforeOpen()||!state())return;
  if(!dlg.open){category='全部';dlg.show()}
  list();
 }
 function header(){
  onNav(1);
  $('shopTitle').textContent='花园小铺';
  $('cash').innerHTML=art.coin+state().balance+' 金币';
 }
 function label(id){
  if(goods[id].free)return active(id)?'预览':'换回默认';
  if(!owned(id))return '购买';
  if(id==='rename')return '使用';
  if(goods[id].kind==='snack')return '喂食';
  if(goods[id].type==='装扮')return active(id)?'脱下':'穿戴';
  return active(id)?'收起':'放置';
 }

 function remoteArt(item){
  if(!item.image){const placeholder=document.createElement('span');placeholder.textContent='🍪';return placeholder}
  const img=document.createElement('img');img.src=item.image;img.alt='';img.width=48;img.height=48;
  img.style.objectFit='contain';img.onerror=()=>{img.replaceWith(document.createTextNode('🍪'))};return img;
 }
 function remoteCard(id,card){
  const item=goods[id],previewButton=document.createElement('button'),name=document.createElement('b'),
   meta=document.createElement('small'),action=document.createElement('button');
  previewButton.className='cardPreview';name.textContent=item.name;previewButton.append(remoteArt(item),name);
  previewButton.onclick=()=>detail(id);
  meta.textContent=(item.retired?'已下架':price(id))+' · '+count(id)+' 份';
  action.className='cardAction';action.textContent=owned(id)?'喂食':item.retired?'已下架':'购买';
  action.disabled=item.retired&&!owned(id);action.onclick=()=>operate(id);
  card.append(previewButton,meta,action);
 }
 function remoteDetail(id,purchased=false){
  const item=goods[id],back=document.createElement('button'),caption=document.createElement('div'),
   label=document.createElement('b'),qty=document.createElement('small'),note=document.createElement('p');
  back.textContent='‹ 返回小铺';back.onclick=list;caption.className='caption';label.textContent=item.name;
  qty.textContent='已有 '+count(id)+' 份';caption.append(remoteArt(item),label,qty);
  note.setAttribute('role','status');
  note.textContent=purchased?'购买成功 · −'+item.cost+' 金币 · 还剩 '+state().balance+' 金币':
   item.retired?'已经买到的点心还可以喂。':state().balance<item.cost?missing(id):'';
  page.replaceChildren(back,caption,note);
  if(owned(id)){
   const serve=document.createElement('button');serve.className='major';serve.textContent='喂给它';
   serve.onclick=()=>serveSnack(id);page.append(serve);
  }
  if(!item.retired){
   const buy=document.createElement('button');buy.textContent='确认购买 · '+item.cost+' 金币';
   buy.disabled=purchased||state().balance<item.cost;
   buy.onclick=()=>{if(buy.disabled)return;buy.disabled=true;if(commit(id,'buy'))remoteDetail(id,true);else tip('未保存成功')};
   page.append(buy);
  }
 }

 function operate(id){
  if(goods[id].free){
   const selectedQuilt=state().slots.blanket;
   if(!selectedQuilt)return detail(id);
   if(commit(selectedQuilt,'away')){
    list();$('shelfNotice').textContent='已换回默认被子';
   }else tip('未保存，请重试');
   return;
  }
  if(!owned(id))return detail(id);
  if(id==='rename')return rename();
  if(goods[id].kind==='snack')return serveSnack(id);
  const on=active(id);
  if(!commit(id,on?'away':'put')){tip('未保存，请重试');return}
  list();$('shelfNotice').textContent=(on?'已收起 · ':'使用中 · ')+goods[id].name;
 }
 function washCards(){
  if(!['全部','洗护','已购买'].includes(category))return [];
  return Object.entries(supplies).flatMap(([id,offer])=>{
   const stock=state().bath?.[id]?.length??0;
   const row=bathItem(state(),id)??offer;
   if((offer.retired||category==='已购买')&&!stock)return [];
   const card=document.createElement('article'),title=document.createElement('b'),
    qty=document.createElement('small'),action=document.createElement('button');
   const icon=offer.image?remoteArt(offer):document.createTextNode('🫧');
   const preview=document.createElement('button');
   preview.className='cardPreview';title.textContent=row.name;
   preview.append(icon,title);
   qty.textContent=id==='soap'?'免费 · 无限供应':(offer.retired?'已下架':offer.cost+' 金币')+' · 背包 '+stock+' 份';
   action.className='cardAction';
   action.textContent=id==='soap'||stock?'去洗澡':'选购';
   action.onclick=preview.onclick=()=>bath(id);
   card.className='shopCard';card.append(preview,qty,action);
   return [card];
  });
 }
 function list(){
  selected=null;preview(null);header();page.className='shopList';
  const items=Object.keys(goods).filter(id=>goods[id].stage==='young'&&(!goods[id].retired||owned(id)||category==='已购买')&&
   (category==='全部'||(category==='已购买'?bought(id):group(id,goods[id])===category)));
  page.innerHTML='<div class="shopCategories" role="group" aria-label="商品分类">'+
   groups.map(g=>`<button aria-pressed="${g===category}">${g}</button>`).join('')+
   '</div><div class="cards"></div><span id="shelfNotice" class="screenReader" role="status"></span>';
  page.querySelectorAll('.shopCategories button').forEach((btn,i)=>btn.onclick=()=>{
   category=groups[i];list()
  });
  const cards=page.querySelector('.cards');
  const washing=washCards();
  if(!items.length&&!washing.length){cards.innerHTML='<p class="emptyShelf">这里还没有买过的商品。</p>';return}
  for(const id of items){
   const it=goods[id],card=document.createElement('article');
   const unit=it.kind==='snack'?'份':id==='rename'?'张':'件';
   card.className='shopCard';
   if(it.remote){remoteCard(id,card);cards.append(card);continue}
   card.innerHTML=`<button class="cardPreview" data-item="${id}" aria-label="预览${it.name}">${art[it.art]}<b>${it.name}</b></button>
     <small>${price(id)} · ${count(id)} ${unit}</small><button class="cardAction${active(id)?' inUse':''}">${active(id)?'使用中 · ':''}${label(id)}</button>`;
   card.querySelector('.cardPreview').onclick=()=>detail(id);
   card.querySelector('.cardAction').onclick=()=>operate(id);
   cards.append(card)
  }
  cards.append(...washing);
 }
 function receipt(id){
  const item=goods[id];
  return '<span class="purchaseSpark" aria-hidden="true">✦</span>获得 '+item.name+' × 1 · −'+item.cost+' 金币 · 还剩 '+state().balance+' 金币';
 }
 function cardDetail(purchased=false){
  preview(null);header();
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
  if(button.disabled&&!purchased)button.insertAdjacentHTML('beforebegin','<p role="status">'+missing('rename')+'</p>');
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
  selected=id;page.className='shopDetail';
  if(id==='rename'){cardDetail();return}
  header();
  if(goods[id].remote){preview(null);remoteDetail(id);return}
  if(goods[id].kind==='snack'){
   const item=goods[id],count=state().snacks?.[id]??0;
   preview(null);
   page.innerHTML='<button id="backList">‹ 返回小铺</button><div class="caption">'+art[item.art]+'<div><b>'+item.name+
    '</b><small>已有 '+count+' 份</small></div></div><p role="status">'+message+'</p>'+
    (count?'<button class="major" id="serveSnack">喂给它</button>':'')+
    '<button id="buySnack">确认购买 · '+item.cost+' 金币</button>';
   $('backList').onclick=list;
   if(count)$('serveSnack').onclick=()=>serveSnack(id);
   const button=$('buySnack');
   button.disabled=state().balance<item.cost;
   if(button.disabled&&!message)page.querySelector('[role=status]').textContent=missing(id);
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
  const label=it.free?(on?'默认款使用中':'换回默认被子'):has?(wear?(on?'取下来':'戴上'):on?'收起来':it.slot==='bed'?'放进睡窝':other?'换下'+goods[other].name:'拿出来'):'确认购买 · '+it.cost+' 金币';
  page.innerHTML=`<button id="backList">‹ 返回商品</button>
   <div class="showcase ${it.slot}"><canvas width="720" height="540"></canvas></div>
   <div class="caption">${art[it.art]}<div><b>${it.name}</b><small>${price(id)} · ${has?'拥有 1 件':'效果预览'}${on?' · 使用中':''}</small></div></div>
   <p>${it.tip}</p><div role="status">${message||(poor?missing(id):'')}</div>
   <button class="major" id="confirmItem" ${poor||it.free&&on?'disabled':''}>${label}</button>`;
  preview(id,page.querySelector('canvas'));
  $('backList').onclick=list;
  const btn=$('confirmItem');
  btn.onclick=()=>{
   if(selected!==id||btn.disabled)return;
   if(it.free){operate(id);return}
   btn.disabled=true;
   if(!commit(id,!has?'buy':on?'away':'put')){page.querySelector('[role=status]').textContent='没有保存成功，请刷新后重试';return}
   if(!has){
    detail(id,receipt(id));
    $('backList').textContent='以后再用';
   }else{home();tip(on?'收好啦，还在背包里':it.slot==='bed'?'睡觉时就能看到小抱枕啦':it.tip)}
  }
 }
}
