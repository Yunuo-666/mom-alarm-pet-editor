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
export function credit(w,source,amount,time){
 if(!Number.isSafeInteger(amount)||amount<=0||w.log.some(row=>row.source===source))return false;
 w.balance+=amount;w.log.push({source,amount,time});return true
}
export function wallet(time){
 const w={balance:0,owned:{},slots:{},log:[],used:null,played:null,learned:false};
 credit(w,'gift',gift,time);return w
}
export function change(w,id,op,t){
 if(!Object.hasOwn(goods,id)||goods[id].free)return false;
 const {slot,cost}=goods[id];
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
export function checkWallet(w,end){
 if(!w||Array.isArray(w.owned)||Array.isArray(w.slots)||typeof w.owned!=='object'||typeof w.slots!=='object'||!Array.isArray(w.log)||!w.owned||!w.slots||typeof w.learned!=='boolean')return false;
 const valid=t=>Number.isSafeInteger(t)&&t>=0&&t<=end;
 const first=w.log[0];if(!first||!valid(first.time)||first.source!=='gift'||first.amount!==gift)return false;
 const copy=wallet(first.time);
 let lastWageTime=-1;
 for(const row of w.log.slice(1)){
  if(!row||typeof row.source!=='string'||!valid(row.time)||row.time<copy.log.at(-1).time)return false;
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
  if(!change(copy,eating?row.source.slice(4):row.source,eating?'eat':'buy',row.time)||copy.log.at(-1).amount!==row.amount)return false
 }
 const counts=w.playCounts;
 if(counts!==undefined&&(!counts||typeof counts!=='object'||Array.isArray(counts)||
    Object.entries(counts).some(([id,count])=>!Object.hasOwn(copy.owned,id)||!goods[id]?.action||!Number.isSafeInteger(count)||count<1)))return false;
 const purchases=Object.keys(copy.owned).length;
 const snacks=w.snacks??{};
 if(typeof snacks!=='object'||Array.isArray(snacks)||Object.keys(snacks).length!==Object.keys(copy.snacks??{}).length||Object.entries(snacks).some(([id,count])=>!Number.isSafeInteger(count)||copy.snacks?.[id]!==count))return false;
 const cards=w.cards??0,used=w.cardsUsed??0;
 if(!Number.isSafeInteger(cards)||cards<0||!Number.isSafeInteger(used)||used<0||cards+used!==(copy.cards??0))return false;
 if(copy.balance!==w.balance||Object.keys(w.owned).length!==purchases||!Object.keys(copy.owned).every(id=>w.owned[id]===copy.owned[id]))return false;
 for(const [slot,id] of Object.entries(w.slots))if(typeof id!=='string'||goods[id]?.slot!==slot||!Object.hasOwn(copy.owned,id))return false;
 return [w.used,w.played].every(v=>v===null||valid(v.time)&&v.time>=copy.owned[v.id])&&(!Object.keys(w.slots).length||!!w.used)
}
