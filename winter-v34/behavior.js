import {foods} from './menu.js?v=10';
import {picnic} from './picnic.js?v=10';
import {moves} from './moves.js?v=5';
import {rules,fresh} from './care.js?v=16.1';
import {gardenClips} from './garden-clips.js?v=4';
import {create,sample,project} from './timeline2.js?v=2';

// Local play time only. All cues use the editor's millisecond keyframe sampler.
const random=(a,b)=>a+Math.random()*(b-a);
const choose=items=>items[Math.floor(Math.random()*items.length)];
const ease=x=>x*x*(3-2*x);
export const napFold=t=>ease(Math.min(1,Math.max(0,(t-2200)/1050)));
export const wakeFold=t=>1-ease(Math.min(1,Math.max(0,t/1050)));
const mouth=['smile','small','mid','open'],eyes=['closed','half','soft','open'];
const neutral=()=>({root:{y:0,scaleY:1,scaleX:1},head:{tilt:0,nod:0,shake:0,shiftX:0,shiftY:0,stretch:0},
 leftFoot:{rotation:0},rightFoot:{rotation:0},leftArm:{x:0,y:0,rotation:0},rightArm:{x:0,y:0,rotation:0},tail:{rotation:0},
 leftEye:{expression:'open'},rightEye:{expression:'open'},mouth:{scaleY:1,expression:'open'}});
function blend(a,b,t){
 const out=neutral();
 for(const [id,entries] of Object.entries(out))for(const key of Object.keys(entries)){
  const l=a[id][key],r=b[id][key];
  if(key==='expression'){
   const states=id==='mouth'?mouth:eyes;
   entries[key]=states[Math.round(states.indexOf(l)*(1-t)+states.indexOf(r)*t)]
  }else entries[key]=l+(r-l)*t;
 }
 return out;
}
const variants={
 pet:['好舒服呀！','再摸摸我吧','好喜欢你呀'],
 poke:['咦？','有点痒呢！','吓我一小跳'],
 feed:['啊呜！','草莓好香呀','开饭啦！']
};
function reaction(base,action,index){
 const clip=create(action,base);clip.loop=false;
 const set=(id,key,points)=>{clip.tracks[id][key]=points.map(([ms,value])=>({ms,value,ease:key==='expression'?'step':'smooth'}))};
 const both=points=>{for(const id of ['leftEye','rightEye'])set(id,'expression',points)};
 const lips=p=>set('mouth','expression',p);
 const rotate=(id,p)=>set(id,'rotation',p);
 const tilt=p=>set('head','tilt',p);
 const nod=p=>set('head','nod',p);
 const sign=[1,-1,1][index];
 if(action==='pet'){
  clip.durationMs=2020;
  tilt([[0,0],[460,[5.8,-5.4,3][index]],[920,sign*3.6],[1380,index===2?-3:sign*1.4],[2010,0]]);
  nod([[0,0],[290,-.46],[690,.21],[1100,-.24],[1820,0]]);
  both([[0,'open'],[65,'soft'],[105,'half'],[145,'closed'],[index===1?1170:850,'half'],[1240,'soft'],[1360,'open']]);
  lips(index===1?[[0,'open'],[125,'mid'],[210,'small'],[315,'smile'],[1160,'small'],[1280,'mid'],[1480,'open']]:
   [[0,'open'],[860,'mid'],[980,'small'],[1100,'smile'],[1490,'small'],[1650,'mid'],[1780,'open']]);
  rotate('tail',[[0,0],[260,-9],[620,8],[980,-7],[1350,6],[1900,0]]);
  rotate('rightArm',[[0,0],[440,9+index],[820,3],[1230,8],[1930,0]]);
  rotate('leftArm',[[0,0],[560,-5-index],[1200,-2],[1950,0]]);
 }else if(action==='poke'){
  clip.durationMs=1340;
  const side=[-1,1,-.6][index];
  set('root','scaleY',[[0,1],[155,.954],[370,1.016],[650,.992],[1000,1]]);
  set('root','scaleX',[[0,1],[155,1.027],[380,.993],[920,1]]);
  tilt([[0,0],[220,side*4.8],[520,side*3.7],[1110,0]]);
  nod([[0,0],[160,-.51],[410,-.23],[680,.22],[1160,0]]);
  both([[0,'open'],[55,'half'],[95,'closed'],[205,'half'],[255,'open']]);
  lips([[0,'open'],[55,'mid'],[100,'small'],[415,index===1?'smile':'small'],[710,'small'],[860,'mid'],[1010,'open']]);
  rotate('rightArm',[[0,0],[230,11],[660,4],[1100,0]]);
  rotate('leftArm',[[0,0],[200,-8],[630,-3],[1110,0]]);
  rotate('tail',[[0,0],[250,-6*side],[640,2*side],[1230,0]]);
 }else{
  clip.durationMs=3620;
  tilt([[0,0],[460,[3,-3,1][index]],[1240,0],[2240,-sign*2.4],[2850,sign*4],[3500,0]]);
  nod([[0,0],[310,-.53],[660,.61],[990,-.08],[1240,.46],[1550,0],[1810,.39],[2100,-.04],[2330,.32],[2840,-.29],[3540,0]]);
  lips([[0,'open'],[80,'mid'],[145,'small'],[235,'mid'],[305,'open'],[560,'mid'],[630,'small'],[705,'smile'],
   [890,'small'],[1010,'mid'],[1140,'small'],[1220,'smile'],[1440,'small'],[1550,'mid'],[1690,'small'],[1780,'smile'],
   [2020,'small'],[2250,'smile'],[3020,'small'],[3200,'mid'],[3320,'open']]);
  both([[0,'open'],[580,'soft'],[630,'half'],[690,'closed'],[955,'half'],[1040,'soft'],[1110,'open'],
   [2140,'soft'],[2200,'half'],[2270,'closed'],[2930,'half'],[3010,'soft'],[3120,'open']]);
  rotate('leftArm',[[0,0],[530,-8+index*1.6],[1750,-6],[2580,-2],[3410,0]]);
  rotate('rightArm',[[0,0],[480,10+index],[1800,8],[2500,4],[3450,0]]);
  rotate('tail',[[0,0],[410,[-8,7,-6][index]],[880,sign*5],[1640,0],[2380,[-9,9,-6][index]],[2780,sign*7],[3240,-5],[3590,0]]);
 }
 return clip
}
function apply(out,clip,ms,gain=1,filter=()=>true){
 for(const [id,track] of Object.entries(clip.tracks))for(const key of Object.keys(track)){
  if(!filter(id,key)||!Object.hasOwn(out[id]||{},key))continue;
  const v=sample(clip,id,key,ms);
  out[id][key]=key==='expression'?v:out[id][key]+(v-out[id][key])*gain;
 }
}
export class Pet {
 constructor(base,life=fresh(),notify=()=>{}){
  this.life=life;this.notify=notify;this.actions={...moves(base),...picnic(base)};
  this.item='berry';this.visitAt=random(32000,63000);this.nextAction=1400;
  this.lastChoice={};this.deck={};this.manual=false;
  this.extra=gardenClips(base);this.down=0;this.pokes=[];this.inviteAt=random(23000,38000);
  this.base=base;this.rest=create('idle',base);
  this.samples=new Map(project(base).clips.map(c=>[c.name.replace('示例 · ',''),c]));
  this.samples.delete('我的动画');
  this.time=0;this.breath=0;this.period=random(3150,4200);
  this.lastFood=0;this.lastPet=0;this.nextMood=9500;this.mood='心情不错';
  this.state='idle';this.need='';this.prior={};this.pose=neutral();
  this.cues={
   blink:{next:random(850,1750),gap:[2000,4550],choices:['单次眨眼','单次眨眼','连续眨眼','慢慢眨眼']},
   head:{next:random(3200,5200),gap:[3400,6900],choices:['左右歪头','轻轻点头','左右摇头','好奇歪头']},
   mouth:{next:random(1800,3200),gap:[2800,5800],choices:['自然张合','轻微张合','开心张嘴']},
   tail:{next:random(300,1150),gap:[1200,4050],choices:['开心晃脑']}
  }
 }
 get taste(){return this.life.tastes[this.item]}
 get library(){
  return {...this.extra,...this.actions,...Object.fromEntries([...this.samples].map(([n,c])=>[n,c]))}
 }
 pick(key,items){
  if(!this.deck[key]?.length)this.deck[key]=[...items];
  const bag=this.deck[key],options=bag.filter(n=>n!==this.lastChoice[key]);
  const next=choose(options.length?options:bag);bag.splice(bag.indexOf(next),1);
  return this.lastChoice[key]=next
 }
 perform(id,text,manual=false,growthAction=null){
  const clip=this.library[id];
  this.begin('acting',text||clip.name);
  Object.assign(this.event,{clip,id,growthAction,growthStage:this.life.stage});this.manual=manual
 }
 decide(){
  const {food,mood,energy}=this.life,t=this.time;
  const tired=energy<rules.tired,empty=food<rules.empty,hungry=food<rules.hungry;
  if(this.tray)return;
  if(t>=this.visitAt&&!tired&&!empty){
   this.visitAt=t+random(60000,125000);
   this.nextAction=t+10500;
   this.perform('watch','小蝴蝶来啦');return
  }
  if(t>=this.nextAction){
   this.nextAction=t+random(hungry||tired?9100:14200,hungry||tired?17200:26000);
   const needs=[];
   if(hungry)needs.push('hungry');
   if(tired)needs.push('tired');
   const key=empty?'empty':needs.length?this.pick('needs:'+needs.join('-'),needs):'idle';
   const group={empty:['hug','droop','beg'],hungry:['look','rub','seek'],tired:['yawn','doze','sleepy'],idle:['shift','gaze','bounce','joy','breeze']};
   const id=this.pick(key,group[key]);
   this.perform(id,({empty:'肚子好饿呀…',hungry:'想尝一颗草莓',tired:'哄我睡一会儿吧',idle:mood<rules.lonely?'想被摸摸':'陪你坐一会儿'})[key]);
  }else if(t>=this.inviteAt&&!tired&&!hungry)this.begin('invite','摸摸我嘛')
 }
 get locked(){return ['sleeping','waking','falling','drowsy','eating','petting','tracking'].includes(this.state)||this.state==='happy'&&this.event.action==='feed'}
 schedule(){this.inviteAt=this.time+(this.life.mood<rules.lonely?random(21000,34000):random(35000,65000))}
 begin(state,mood){
  this.manual=false;this.event={at:this.time,action:state,clip:this.extra[state],from:this.pose,speed:1};
  this.state=state;this.mood=mood;if(state!=='acting')this.schedule();this.need='';
  for(const c of Object.values(this.cues))c.clip=null
 }
 wake(force=false){
  if(this.state!=='sleeping')return;
  if(force||this.time-this.stir<3200){this.notify('wake');this.begin('waking','唔…早呀')}
  else{this.stir=this.time;this.mood='嗯…再摸一下'}
 }
 release(completed=true){
  if(this.state==='petting'){
   if(completed&&this.event.growthStage===this.life.stage&&this.time-this.event.at>=220)this.notify('growth','pet');
   this.begin('release',Math.random()<.35?'还想再蹭蹭':'好舒服呀');
   this.lastPet=this.time
  }else if(this.state==='tracking')this.recover(this.pose,'等会儿再吃吧')
 }
 recover(out,mood){
  this.state='calm';this.last=out;this.recovery=this.time;this.mood=mood
 }
 start(action){
  const dropping=this.state==='tracking'&&action==='feed';
  const ordinary=action==='pet'||action==='poke';
  const canInterrupt=ordinary&&!['waking','sleeping'].includes(this.state);
  if(this.locked&&!dropping&&!canInterrupt)return false;
  if(canInterrupt&&this.down)this.down=0;
  if(action==='poke'){
   this.pokes=this.pokes.filter(t=>this.time-t<4500);
   if(this.time-this.pokes.at(-1)<130)return false;
   this.pokes.push(this.time);
   if(this.pokes.length>=3){
    this.notify('poke');
    const angry=this.pokes.length>=5;
    const state=angry?'grumpy':'upset';
    if(this.state!==state)this.begin(state,angry?'哼，想要抱抱':'轻一点嘛…');
    return true
   }
  }else this.pokes=[];
  if(action==='pet'||action==='petting')this.lastPet=this.time;
  const message={petting:'舒服得眯起眼啦',tracking:'是给我的吗？',drowsy:'有一点困了…'};
  if(message[action]){
   this.follow=this.target=0;this.near=false;
   this.begin(action,message[action]);
   if(action==='tracking')this.event.clip=this.actions['want-'+this.item];
   if(action==='petting'){this.event.growthStage=this.life.stage;this.notify(action)}return true
  }
  if(!Object.hasOwn(variants,action))return false;
  const index=choose([0,1,2].filter(i=>i!==this.prior[action]));
  this.manual=false;this.schedule();this.prior[action]=index;
  const speed=random(.94,1.07)*(action==="feed"&&this.item!=="berry"?1+this.taste*.035:1);
  this.event={action,index,speed,from:this.pose,clip:reaction(this.base,action,index),at:this.time-(dropping?305/speed:0)};
  this.state={pet:'happy',poke:'startled',feed:'eating'}[action];
  this.mood=variants[action][index];this.need='';
  if(action==='feed'){
   this.nextAction=this.time+random(11200,15900);
   this.event.item=this.item;
   this.event.taste=this.taste;
   const dish=foods[this.item];
   this.event.clip=this.actions['eat-'+this.item];
   this.mood=this.taste===2?'最爱的'+dish.name+'！':this.item==='milk'?'喝奶啦':'啊呜，'+dish.name;
   this.event.full=this.life.food>=rules.full;
   this.event.credit=true;
   if(this.event.full)this.mood='饱饱的，再尝一口';
  }else{
   this.notify(action);
   if(action==='pet')this.notify('growth','pet');
  }
  if(action==='pet')this.lastPet=this.time;
  for(const cue of Object.values(this.cues))cue.clip=null;
  return true
 }
 idle(out){
  const t=this.time;
  const low=this.life.energy<rules.tired;
  this.need=this.life.food<rules.hungry?'slightly_hungry':this.life.mood<rules.lonely?'wants_attention':'';
  const empty=this.life.food<rules.empty;
  if(empty){this.mood='肚子好饿呀…';out.mouth.expression='small'}
  if(t>=this.nextMood){
   this.mood=empty?'肚子好饿呀…':low?'眼皮有点沉…':this.need==='slightly_hungry'?'肚子有点空':this.need?'想被摸摸':choose(['喜欢和你在一起','正在发呆','心情不错']);
   this.nextMood=t+random(12500,22000)
  }
  this.active=[];
  for(const [name,cue] of Object.entries(this.cues)){
   if(!cue.clip&&t>=cue.next){
    cue.clip=this.samples.get(low&&name==="blink"?"慢慢眨眼":this.pick(name,[...new Set(cue.choices)]));cue.at=t;
    cue.gain=random(.6,1)*(low||this.life.food<rules.empty ? .58:1);cue.rate=name==='blink'?random(.91,1.15):random(.83,1.23);
   }
   if(!cue.clip)continue;
   const ms=(t-cue.at)*cue.rate;
   if(ms>=cue.clip.durationMs){
    cue.clip=null;
    const faster=(this.need==='slightly_hungry'&&name==='mouth')||(this.need==='wants_attention'&&name==='head');
    cue.next=t+random(...cue.gap)*(low?1.65:faster?.83:1);
    continue
   }
   this.active.push(name);
   if(name==='mouth'&&!empty){
    // The editor's mouth clips begin closed; ease into and out of them.
    const phase=Math.min(ms,cue.clip.durationMs-ms);
    out.mouth.expression=phase<100?'open':phase<205?'mid':phase<320?'small':sample(cue.clip,'mouth','expression',ms)
   }else if(name==='blink')apply(out,cue.clip,ms,1,id=>id.endsWith('Eye'));
   else if(name==='tail')apply(out,cue.clip,ms,cue.gain,id=>id==='tail');
   else apply(out,cue.clip,ms,cue.gain,id=>id==='head');
  }
 }
 advance(delta){
  this.time+=delta;
  this.breath+=delta/this.period;
  if(this.breath>=1){this.breath%=1;this.period=random(3200,4350)}
  let out=neutral();
  if(this.state==='idle')this.decide();
  if(this.state==='sleeping'){
   if(this.time-this.stir>3200&&this.time>=(this.sleepReplyUntil??0))this.mood='呼…呼…';
   if(this.time-this.twitch>850)this.twitch=this.time+random(8200,14900);
   return this.pose
  }
  if(this.state==='idle')this.idle(out);
  else if(this.state==='calm'){
   const t=(this.time-this.recovery)/480;
   if(t>=1){
    this.state='idle';this.mood=this.life.food<rules.empty?'肚子好饿呀…':this.life.food<rules.hungry?'肚子有点空':this.life.energy<rules.tired?'有点困啦':this.life.mood<rules.lonely?'想被摸摸':'心情不错';this.nextMood=this.time+random(6500,9700);
    for(const cue of Object.values(this.cues))cue.next=this.time+random(400,3600);
   }else out=blend(this.last,out,ease(t))
  }else{
   const {clip,from,at,speed,action}=this.event;
   const t=(this.time-at)*speed;
   if(t>=clip.durationMs&&this.event.growthAction){
    const reward=this.event.growthAction;this.event.growthAction=null;
    if(this.event.growthStage===this.life.stage)this.notify('growth',reward);
   }
   apply(out,clip,t);
   const fade=action==='poke'?85:action==='petting'?310:action==='release'?430:action==='waking'?0:155;
   if(t<fade)out=blend(from,out,ease(t/fade));
   if(action==='petting'||action==='tracking'){
    this.follow+=(this.target-this.follow)*(1-Math.exp(-delta/155));
    out.head.tilt+=this.follow*4;
    out.head.shiftX=this.follow*15;
    if(action==='tracking'){
     out.rightArm.rotation+=Math.sin(t/230)*(this.life.food<rules.hungry?6:3);
     out.tail.rotation+=this.taste*3*Math.sin(t/170);
     out.leftArm.rotation-=this.taste*3*Math.sin(t/250)**2;
     if(this.near)out.mouth.expression=this.item==='milk'?'small':'open'
    }
   }
   if(action==='drowsy'){
    if(t>=2350){this.state='falling';this.mood='晚安啦…'}
    this.down=napFold(t);
    if(t>=clip.durationMs){
     this.notify('nap');this.begin('sleeping','呼…呼…');this.stir=-Infinity;this.twitch=this.time+random(5300,9600)
    }
   }else if(action==='waking'){
    this.down=wakeFold(t);
    if(t>=clip.durationMs){
     const next=this.afterWake;
     this.afterWake=null;
     this.perform('stretch','睡得好香呀');
     next?.()
    }
   }else if(action==='feed'){
    const {item,taste,full}=this.event;
    const finish=foods[item].bites.at(-1);
    const excited=Math.sin(Math.PI*Math.min(1,t/1040));
    out.tail.rotation+=taste*excited*3*Math.sin(t/110);
    out.rightArm.y-=taste*excited*5;
    out.head.tilt+=taste*excited*1.25;
    if(item==='berry'&&t>=1240&&t<=2240)out.head.nod+=.24*Math.sin((t-1240)*Math.PI/250);
    if(t>=finish&&this.event.credit){this.event.credit=false;this.notify('feed',item)}
    if(t>=Math.max(finish+180,clip.durationMs-1220)){
     this.state='happy';this.mood=full?'吃饱啦':this.life.food>=rules.full?'肚子饱饱的':'好香呀！'
    }else if(t>=630)this.mood=({milk:'咕嘟，咕嘟…',apple:'咔嚓，再咬一口',carrot:'脆脆的！',banana:'软软甜甜的'})[item]||'嚼呀嚼…';
    if(t>=clip.durationMs)this.perform(full?'enough':taste===2?'favorite':this.pick('after',taste?['full','joy','sway']:['sway','full']),full?'吃饱啦':taste===2?'还想再尝一口':'好满足呀')
   }else if(action==='acting'){
    if(t>=clip.durationMs){this.manual=false;this.recover(out,'我陪着你呀')}
   }else if(action!=='tracking'&&t>=clip.durationMs&&!clip.loop){
    this.recover(out,({grumpy:'慢慢消气啦',upset:'没事啦',poke:'没事啦',invite:'我陪着你呀'})[action]||'好喜欢你呀')
   }
  }
  this.pose=out;
  if(this.manual)return out;
  const breathing=this.samples.get('轻微呼吸');
  const t=breathing.durationMs*this.breath;
  return {...out,root:{y:out.root.y,scaleX:out.root.scaleX*sample(breathing,'root','scaleX',t),
   scaleY:out.root.scaleY*sample(breathing,'root','scaleY',t)}}
 }
}

const trialReactions=new WeakMap();
// Read-only pose sampling, with the same production keyframe sampler.
export function trialReactionClips(base){
 let clips=trialReactions.get(base);
 if(!clips){
  clips=Object.fromEntries(['pet','poke'].map(action=>[action,[0,1,2].map(i=>reaction(base,action,i))]));
  trialReactions.set(base,clips)
 }
 return clips
}
export function trialClipPose(clip,time){
 const out=neutral();
 if(clip)apply(out,clip,Math.min(Math.max(0,time),clip.durationMs-(clip.loop?0.001:0)));
 return out
}
