import {balance,illnesses,supplies} from './newborn.js';
import {jobs} from './work.js?v=15';
import {defaultQuilt,quiltKeys,quiltPrice,quiltStyles} from './quilt-style.js?v=16.1';
export const gift=500;
const item=(name,cost,type,slot,action,tip)=>({name,cost,type,slot,action,tip,stage:'young'});
const snack=(name,cost,food,symbol)=>({name,cost,food,symbol,kind:'snack',stage:'young'});
export const goods={
 bow:{...item('蝴蝶结',100,'装扮','headwear',null,'戴在头顶，随小恐龙一起歪头。'),symbol:'🎀'},
 hat:{...item('小帽子',150,'装扮','headwear',null,'戴在头顶，可以替换原来的头饰。'),symbol:'👒'},
 scarf:{...item('围巾',180,'装扮','neckwear',null,'围在脖子上，可以和头饰一起佩戴。'),symbol:'🧣'},
 [defaultQuilt]:{...item(quiltStyles[defaultQuilt].name,0,'家具','blanket',null,'默认免费。收起付费被子后会使用这张棉被。'),free:true},
 ...Object.fromEntries(quiltKeys.map(id=>[id,item(quiltStyles[id].name,quiltPrice,'家具','blanket',null,'放进睡窝，盖上时可看到这款花纹。')])),
 lamp:{...item('小夜灯',250,'家具','lamp',null,'把休息室照得暖暖的。'),symbol:'💡'},
 sleepNest:{...item('新睡窝',450,'家具','nest',null,'换上软垫和厚边的新睡窝。'),symbol:'🛏️'},
 cake:snack('草莓蛋糕',15,'berry','🍰'),
 pudding:snack('布丁',20,'milk','🍮'),
 iceCream:snack('冰淇淋',25,'banana','🍦'),
 fruitPlate:snack('水果拼盘',40,'apple','🍇'),
 rename:{name:'改名卡',cost:50,type:'道具',kind:'consumable',tip:'想给小恐龙换一个新的名字？使用一张改名卡，就可以重新取名。',stage:'young'},
 wheel:item('彩虹小风车',50,'装饰','left','watch','点风车，看它跟着风转呀转。'),
 ball:item('彩色小皮球',80,'玩具','toy','joy','轻点或拖动球，它会抱一抱，再推给你。'),
 bubbles:item('泡泡玩具',60,'玩具','toy','watch','点泡泡瓶吹泡泡，再戳一戳飘起来的泡泡。'),
 bear:item('小熊玩偶',100,'玩具','toy','full','点小熊，陪它抱抱好朋友。'),
 flower:item('向日葵盆栽',40,'装饰','right','watch','放在花园右边，和它一起看花儿摇摆。'),
 pillow:item('柔软小抱枕',70,'家具','bed','sleep','放进睡窝，睡觉时就能靠着它歇一歇。')
};
for(const [id,it] of Object.entries(goods))it.art=id;

const contentId=id=>typeof id==='string'&&/^snack-x-[a-z0-9][a-z0-9-]{0,31}$/.test(id);
const foods=new Set(['berry','milk','banana','apple','carrot']);
const validName=name=>typeof name==='string'&&/^[\u3400-\u9fffA-Za-z0-9 ·（）()\-]{1,24}$/.test(name)&&name.trim()===name;
const validReceipt=x=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).length===4&&
 validName(x.name)&&foods.has(x.food)&&Number.isSafeInteger(x.cost)&&x.cost>=1&&x.cost<=1000&&
 Number.isSafeInteger(x.revision)&&x.revision>=1&&x.revision<=2147483647;
function addOffer(id,x,image){
 goods[id]={remote:true,kind:'snack',stage:'young',name:x.name,food:x.food,cost:x.cost,revision:x.revision,
  image:image??null,retired:!image};
}
export function installContentCatalog(offers,w){
 for(const id of Object.keys(goods))if(contentId(id))delete goods[id];
 const history=new Map();
 for(const row of w?.log??[])if(contentId(row.source)&&validReceipt(row.receipt)&&!history.has(row.source))history.set(row.source,row.receipt);
 for(const [id,x] of history)addOffer(id,x,null);
 if(!Array.isArray(offers)||offers.length>24)return;
 for(const offer of offers){
  if(!offer||!contentId(offer.id)||!/^\/pet\/content\/[0-9a-f]{64}\.png$/.test(offer.image))continue;
  const {id,name,food,cost,revision,image}=offer, original=history.get(id);
  if(validReceipt({name,food,cost,revision})&&(!original||original.food===food))addOffer(id,{name,food,cost,revision},image);
 }
}
function applyRemote(w,id,op,t,receipt=null){
 const count=w.snacks?.[id]??0;
 if(op==='eat'&&count>0){
  w.snacks[id]=count-1;w.log.push({source:'eat:'+id,amount:0,time:t});return true;
 }
 if(op!=='buy'||!validReceipt(receipt)||w.balance<receipt.cost||!Number.isSafeInteger(count+1))return false;
 (w.snacks??={})[id]=count+1;w.balance-=receipt.cost;
 w.log.push({source:id,amount:-receipt.cost,time:t,receipt});return true;
}

export function credit(w,source,amount,time){
 if(!Number.isSafeInteger(amount)||amount<=0||w.log.some(row=>row.source===source))return false;
 w.balance+=amount;w.log.push({source,amount,time});return true
}
export function wallet(time,newborn=false){
 const w={balance:0,owned:{},slots:{},log:[],used:null,played:null,learned:false};
 if(newborn)w.log.push({source:'gift',amount:0,time});else credit(w,'gift',gift,time);
 return w
}
export function change(w,id,op,t){
 if(!Object.hasOwn(goods,id)||goods[id].free)return false;
 const {slot,cost}=goods[id];
 if(contentId(id)){
  const {retired,name,food,revision}=goods[id];
  if(op==='buy'&&retired)return false;
  return applyRemote(w,id,op,t,op==='buy'?{name,food,cost,revision}:null);
 }
 if(goods[id].kind==='snack'){
  const count=w.snacks?.[id]??0;
  if(op==='eat'&&count>0){
   w.snacks[id]=count-1;
   w.log.push({source:'eat:'+id,amount:0,time:t});
   return true
  }
  if(op!=='buy'||w.balance<cost)return false;
  (w.snacks??={})[id]=count+1;
  w.balance-=cost;
  w.log.push({source:id,amount:-cost,time:t});
  return true
 }
 if(goods[id].kind==='consumable'){
  if(op!=='buy'||w.balance<cost)return false;
  w.cards=(w.cards||0)+1;w.balance-=cost;
  w.log.push({source:'rename',amount:-cost,time:t});return true;
 }
 if(op==='buy'){
  if(Object.hasOwn(w.owned,id)||w.balance<cost)return false;
  w.balance-=cost;w.owned[id]=t;w.log.push({source:id,amount:-cost,time:t});return true
 }
 if(!Object.hasOwn(w.owned,id))return false;
 if(op==='put'&&w.slots[slot]!==id){w.slots[slot]=id;w.used??={id,time:t};return true}
 if(op==='away'&&w.slots[slot]===id){delete w.slots[slot];return true}
 return false
}
export function bathItem(w,id){
 return w.bath?.[id]?.[0];
}
export function buyBath(w,id,t){
 const item=supplies[id];
 if(!Object.hasOwn(supplies,id)||id==='soap'||item.retired)return false;
 const {cost,mood,name,color}=item;
 const clean=item.clean??balance.washClean;
 return careRow(w,{source:'bath:'+id,amount:-cost,time:t,receipt:{cost,mood,name,color,clean}});
}
export function useBath(w,id,t){
 return id==='soap'||careRow(w,{source:'wash:'+id,amount:0,time:t});
}
export function buyMedicine(w,id,cost,at,time,name){
 return careRow(w,{source:'medicine:'+id+':'+at,amount:-cost,time,receipt:{name,cost}});
}
export function rewardCoin(w,id,time){
 return careRow(w,{source:'garden-coin:'+id,amount:1,time});
}
function careRow(w,row){
 const parts=row.source.split(':'),[kind,id,stamp]=parts,x=row.receipt;
 if(!Number.isSafeInteger(row.amount)||!Number.isSafeInteger(w.balance+row.amount)||w.balance+row.amount<0)return false;
 if(kind==='bath'){
  if(parts.length!==2||!Object.hasOwn(supplies,id)||id==='soap'||!x||Object.keys(x).length!==5||
    !Number.isFinite(x.clean)||x.clean<70||x.clean>100||!validName(x.name)||!['plain','milk','berry','flower'].includes(x.color)||!Number.isInteger(x.mood)||x.mood<0||x.mood>30||
    !Number.isInteger(x.cost)||x.cost<1||x.cost>1000||row.amount!==-x.cost)return false;
  ((w.bath??={})[id]??=[]).push(x);
 }else if(kind==='wash'){
  if(parts.length!==2||!Object.hasOwn(supplies,id)||!bathItem(w,id)||row.amount!==0||x!==undefined)return false;
  w.bath[id].shift();
 }else if(kind==='medicine'){
  if(parts.length!==3||!Object.hasOwn(illnesses,id)||!/^\d+$/.test(stamp)||+stamp>row.time||
    !x||Object.keys(x).length!==2||!validName(x.name)||!Number.isInteger(x.cost)||x.cost<1||x.cost>1000||row.amount!==-x.cost||
    w.log.some(prior=>prior.source.startsWith('medicine:')&&prior.source.endsWith(':'+stamp)))return false;
 }else if(kind==='garden-coin'){
  if(parts.length!==2||!/^\d{4}-\d{2}-\d{2}-\d+$/.test(id)||row.amount!==1||x!==undefined||
    w.log.some(prior=>prior.source===row.source))return false;
 }else return false;
 w.balance+=row.amount;w.log.push(row);
 return true;
}
// Temporary trial activity has its own, explicit accounting entries. Production
// validation below never permits any of these operations to be replayed.
function trialWalletRow(w,row){
 const p=row.source.split(':'),id=p[2],count=row.stock;
 if(p[0]!=='trial'||(id!=='rename'&&row.used!==undefined))return false;
 if(p.length===2&&p[1]==='balance'){
  if(count!==undefined||row.receipt!==undefined||!Number.isSafeInteger(row.amount)||!Number.isSafeInteger(w.balance+row.amount)||
    w.balance+row.amount<0||w.balance+row.amount>999999)return false;
  w.balance+=row.amount;
 }else{
  if(p.length!==3||p[1]!=='stock'||row.amount!==0||!Number.isSafeInteger(count)||count<0||count>999)return false;
  if(id.startsWith('sup-')){
   const key=id.slice(4),item=Object.hasOwn(supplies,key)?supplies[key]:null;
   if(!item||key==='soap')return false;
   const list=((w.bath??={})[key]??=[]);
   if(count<list.length)list.length=count;
   else if(count>list.length){
    const x=row.receipt;
    if(!x||Object.keys(x).length!==5||!Number.isFinite(x.clean)||x.clean<70||x.clean>100||
       !validName(x.name)||!['plain','milk','berry','flower'].includes(x.color)||
       !Number.isInteger(x.mood)||x.mood<0||x.mood>30||!Number.isInteger(x.cost)||x.cost<1||x.cost>1000)return false;
    for(let i=list.length;i<count;i++)list.push({...x});
   }else if(row.receipt!==undefined)return false;
  }else{
   if(row.receipt!==undefined)return false;
   const item=Object.hasOwn(goods,id)?goods[id]:null;
   if(!item||item.free)return false;
   if(item.kind==='snack'){
    if(item.retired&&count>(w.snacks?.[id]??0))return false;
    (w.snacks??={})[id]=count;
   }else if(id==='rename'){
    if(!Number.isSafeInteger(row.used)||row.used<(w.cardsUsed??0))return false;
    w.cards=count;w.cardsUsed=row.used;
   }
   else{
    if(count!==1||item.retired)return false;
    w.owned[id]??=row.time;
   }
  }
 }
 w.log.push(row);
 return true;
}
export function setTrialBalance(w,balance,time){
 return w.balance===balance||trialWalletRow(w,{source:'trial:balance',amount:balance-w.balance,time});
}
export function setTrialStock(w,id,stock,time){
 const row={source:'trial:stock:'+id,amount:0,stock,time};
 if(id==='rename')row.used=w.cardsUsed??0;
 if(id.startsWith('sup-')){
  const key=id.slice(4),item=Object.hasOwn(supplies,key)?supplies[key]:null;
  if(!item||key==='soap')return false;
  if(stock>(w.bath?.[key]?.length??0)){
   if(item.retired)return false;
   const {cost,mood,name,color}=item;row.receipt={cost,mood,name,color,clean:item.clean??balance.washClean};
  }
 }
 return trialWalletRow(w,row);
}
export function checkWallet(w,end,newborn=false){return validateWallet(w,end,newborn,false)}
export function checkTrialWallet(w,end,newborn=false){return validateWallet(w,end,newborn,true)}
function validateWallet(w,end,newborn,trial){

 if(!w||Array.isArray(w.owned)||Array.isArray(w.slots)||typeof w.owned!=='object'||typeof w.slots!=='object'||!Array.isArray(w.log)||!w.owned||!w.slots||typeof w.learned!=='boolean')return false;
 const valid=t=>Number.isSafeInteger(t)&&t>=0&&t<=end;
 const first=w.log[0];if(!first||!valid(first.time)||first.source!=='gift'||![0,gift].includes(first.amount)||!trial&&newborn&&first.amount!==0)return false;
 const copy=wallet(first.time,first.amount===0);
 let needsGift=first.amount===0&&!newborn;
 let lastWageTime=-1;
 const remoteFoods=new Map();
 for(const row of w.log.slice(1)){
  if(!row||typeof row.source!=='string'||!valid(row.time)||row.time<copy.log.at(-1).time)return false;
  if(trial&&row.source.startsWith('trial:')){if(!trialWalletRow(copy,row))return false;continue}
  if(row.source==='growth-gift'){
   if(!needsGift||row.amount!==gift)return false;
   needsGift=false;copy.balance+=gift;copy.log.push(row);continue;
  }
  if(/^(bath|wash|medicine|garden-coin):/.test(row.source)){
   if(!careRow(copy,row))return false;
   continue;
  }
  if(row.source.startsWith('work:')){
   const id=row.source.slice(5);
   if(!Object.hasOwn(jobs,id)||row.amount!==jobs[id].wage||row.time<=lastWageTime||
      !Number.isSafeInteger(copy.balance+row.amount))return false;
   lastWageTime=row.time;
   copy.balance+=row.amount;
   copy.log.push(row);
   continue;
  }
  const eating=row.source.startsWith('eat:');
  const id=eating?row.source.slice(4):row.source;
  if(contentId(id)){
   if(eating){
    if(row.amount!==0||Object.hasOwn(row,'receipt')||!applyRemote(copy,id,'eat',row.time))return false;
   }else{
    const x=row.receipt;
    if(!validReceipt(x)||row.amount!==-x.cost||(remoteFoods.has(id)&&remoteFoods.get(id)!==x.food)||
       !applyRemote(copy,id,'buy',row.time,x))return false;
    remoteFoods.set(id,x.food);
   }
   continue;
  }
  if(!change(copy,eating?row.source.slice(4):row.source,eating?'eat':'buy',row.time)||copy.log.at(-1).amount!==row.amount)return false
 }
 if((!trial&&needsGift)||JSON.stringify(w.bath??{})!==JSON.stringify(copy.bath??{}))return false;
 const counts=w.playCounts;
 if(counts!==undefined&&(!counts||typeof counts!=='object'||Array.isArray(counts)||
    Object.entries(counts).some(([id,count])=>!Object.hasOwn(copy.owned,id)||!goods[id]?.action||!Number.isSafeInteger(count)||count<1)))return false;
 const purchases=Object.keys(copy.owned).length;
 const snacks=w.snacks??{};
 if(typeof snacks!=='object'||Array.isArray(snacks)||Object.keys(snacks).length!==Object.keys(copy.snacks??{}).length||Object.entries(snacks).some(([id,count])=>!Number.isSafeInteger(count)||copy.snacks?.[id]!==count))return false;
 const cards=w.cards??0,used=w.cardsUsed??0;
 if(!Number.isSafeInteger(cards)||cards<0||!Number.isSafeInteger(used)||used<0||(used<(copy.cardsUsed??0)||cards+used-(copy.cardsUsed??0)!==(copy.cards??0)))return false;
 if(copy.balance!==w.balance||Object.keys(w.owned).length!==purchases||!Object.keys(copy.owned).every(id=>w.owned[id]===copy.owned[id]))return false;
 for(const [slot,id] of Object.entries(w.slots))if(typeof id!=='string'||goods[id]?.slot!==slot||!Object.hasOwn(copy.owned,id))return false;
 return [w.used,w.played].every(v=>v===null||valid(v.time)&&v.time>=copy.owned[v.id])&&(!Object.keys(w.slots).length||!!w.used)
}
