import {art} from './toy-art.js?v=16.1';
import {drawRig} from './rig.js?v=6';
import {wheelBlades,wheelStand,wheelCap,wheelMotion,wheelToggle} from './wheel.js?v=13';
const sprites={};
const wheelParts={wheelBlades,wheelStand,wheelCap};
const defaultWheel={stopped:false,angle:0};
export async function loadToys(){
 await Promise.all(Object.entries({...art,...Object.fromEntries(Object.entries(wheelParts).map(([id,part])=>[id,`<svg viewBox="0 0 100 140" xmlns="http://www.w3.org/2000/svg">${part}</svg>`]))}).map(async([id,markup])=>{
  const img=new Image();
  const size=Object.hasOwn(wheelParts,id)?'width="100" height="140"':'width="384" height="384"';
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(markup.replace('<svg ','<svg '+size+' '));
  await img.decode();sprites[id]=img
 }))
}
const clamp=x=>Math.min(1,Math.max(0,x));
const ease=x=>.5-.5*Math.cos(Math.PI*clamp(x));
function grounding(c,x,y,w,h){
 c.save();c.fillStyle='#65573729';c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fill();c.restore();
}
export class Playground{
 constructor(){this.start('',0)}
 wheelSync(state,now){
  if(this.wheelState!==state){
   this.wheelState=state;
   this.wheelFrame={angle:state.angle,speed:state.stopped?0:.002,at:now};
  }
 }
 toggleWheel(state,now){
  this.wheelSync(state,now);
  const next=wheelToggle(state,this.wheelFrame,now);
  this.wheelState=next.state;this.wheelFrame=next.frame;
  return next.state;
 }
 paintWheel(c,state,now){
  this.wheelSync(state,now);
  const {angle}=wheelMotion(state,this.wheelFrame,now);
  grounding(c,232,1027,71,12);
  c.save();c.translate(232,802);c.scale(1.04,1);
  c.drawImage(sprites.wheelStand,-125,-125,250,350);
  c.save();c.rotate(angle);c.drawImage(sprites.wheelBlades,-125,-125,250,350);c.restore();
  c.drawImage(sprites.wheelCap,-125,-125,250,350);c.restore();
  this.hits.push({id:'wheel',x:232,y:826,r:117});
 }
 start(id,t,x=870,independent=false){
  this.independent=independent;
  this.id=id;this.at=t;this.from=x;this.popped=new Set();this.drag=null;this.hits=[]
 }
 pose(p,t){
  const a=t-this.at;
  if(a<0||a>4200||!this.id||this.independent)return p;
  const reach=ease(a/640)*(1-ease((a-2600)/700));
  const hold=this.id==='ball'||this.id==='bear',blink=Math.abs(a-1700)<130;
  const out={...p,head:{...p.head,tilt:reach*(this.id==='wheel'?-5:4),nod:reach*(hold?.78:-.45)}};
  if(hold){
   const push=this.id==='ball'?Math.sin(Math.PI*clamp((a-2050)/680)):0;
   out.leftArm={x:28*reach,y:15*reach,rotation:reach*9};
   out.rightArm={x:-25*reach+27*push,y:10*reach,rotation:-13*reach+16*push}
  }else out.rightArm={rotation:12*reach*Math.sin(a/300)};
  if(blink||this.id==='bear'&&a>1100&&a<2600)out.leftEye=out.rightEye={expression:'closed'};
  if(this.id==='bear')out.mouth={expression:'smile'};
  return out
 }
 draw(c,slots,t,poses,images,bed=false,wheel=defaultWheel,pillowReach=null,sleepArm=null,wheelNow=performance.now()){
  this.hits=[];
  const age=t-this.at;
  const sprite=(id,x,y,size,rotation=0,index=-1)=>{
   c.save();c.translate(x,y);c.rotate(rotation);c.drawImage(sprites[id],-size/2,-size/2,size,size);c.restore();
   this.hits.push({id,x,y,index,r:Math.max(78,size*.47)})
  };
  if(slots.left)this.paintWheel(c,wheel,wheelNow);
  if(bed){
   if(slots.bed){
    const reach=pillowReach===null?1:ease(pillowReach);
    const x=224-124*(1-reach),y=1028+17*(1-reach);
    grounding(c,x,y+81,109,15);sprite('pillow',x,y,278,-.15);
    if(sleepArm&&pillowReach>0){
     const handReach=Math.sin(Math.PI*pillowReach);
     drawRig(c,{layers:[{...sleepArm,x:x+104+32*handReach,y:y-66,
      rotation:-24-25*handReach,scaleX:sleepArm.scaleX*.8,scaleY:sleepArm.scaleY*.8,
      opacity:Math.min(1,pillowReach*8,(1-pillowReach)*10)}]},images);
    }
   }
   return;
  }
  if(slots.right){
   grounding(c,1160,1048,72,12);
   sprite('flower',1160,954,253,this.id==='flower'&&age<1800?.15*Math.sin(age/108)*(1-age/1800):.027*Math.sin(t/880));
  }
  const toy=slots.toy;
  if(!toy)return;
  const active=this.id===toy&&age>=0&&age<4200;
  if(toy==='bubbles'){
   grounding(c,937,1050,61,11);sprite(toy,937,967,199);
   if(active)for(let i=0;i<6;i++){
    const q=(age-i*270)/2580;
    if(q<0||q>1||this.popped.has(i))continue;
    const x=826+(i%2?-1:1)*(110+78*Math.sin(i+q*4)),y=863-q*710;
    sprite('bubble',x,y,(119+35*(i%3))*Math.min(1,q*5,(1-q)*5),0,i)
   }
   return
  }
  const ball=toy==='ball',hold=active&&!this.independent?ease(age/910)*(1-ease((age-(ball?2150:2820))/1040)):0;
  const restingX=952;
  const origin=active?this.from+(restingX-this.from)*ease((age-1150)/650):restingX;
  const roll=ball&&active&&this.independent?134*ease(age/1300):0;
  const x=this.drag??(origin+(532-origin)*hold+roll),y=979-189*hold-(ball&&active?Math.sin(Math.PI*clamp((age-2130)/910))*72:0);
  if(hold<.1)grounding(c,x,1050,ball?83:95,14);
  sprite(toy,x,y-(ball?8:32),ball?216:292,ball?(x-restingX)/103:.095*Math.sin(t/510));
  if(hold>.4&&poses)for(const id of ['leftArm','rightArm']){
   const {parent,layer}=poses[id];c.save();c.transform(parent.a,parent.b,parent.c,parent.d,parent.e,parent.f);
   drawRig(c,{layers:[layer]},images);c.restore()
  }
 }
 hit(x,y){return this.hits.findLast(h=>Math.hypot(h.x-x,h.y-y)<h.r)}
}
