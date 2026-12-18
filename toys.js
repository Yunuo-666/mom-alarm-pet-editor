import {art} from './toy-art.js?v=10';
import {drawRig} from './rig.js?v=6';
const sprites={};
export async function loadToys(){
 await Promise.all(Object.entries(art).map(async([id,markup])=>{
  const img=new Image();
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(markup.replace('<svg ','<svg width="384" height="384" '));
  await img.decode();sprites[id]=img
 }))
}
const clamp=x=>Math.min(1,Math.max(0,x));
const ease=x=>.5-.5*Math.cos(Math.PI*clamp(x));
export class Playground{
 constructor(){this.start('',0)}
 start(id,t,x=870){
  this.id=id;this.at=t;this.from=x;this.popped=new Set();this.drag=null;this.hits=[]
 }
 pose(p,t){
  const a=t-this.at;
  if(a<0||a>4200||!this.id)return p;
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
 draw(c,slots,t,poses,images,bed=false){
  this.hits=[];
  const age=t-this.at;
  const sprite=(id,x,y,size,rotation=0,index=-1)=>{
   c.save();c.translate(x,y);c.rotate(rotation);c.drawImage(sprites[id],-size/2,-size/2,size,size);c.restore();
   this.hits.push({id,x,y,index,r:Math.max(78,size*.47)})
  };
  if(bed){if(slots.bed){sprite('pillow',256,1018,330,-.15);this.hits.push({id:'pillow',x:256,y:1018,r:175})}return}
  if(slots.left){
   c.save();c.translate(213,785);c.strokeStyle='#8d623f';c.lineWidth=16;c.beginPath();c.moveTo(0,0);c.lineTo(0,238);c.stroke();
   c.rotate(t/1800+(this.id==='wheel'?6*ease(age/2700):0));
   c.drawImage(sprites.wheel,55,55,274,274,-126,-126,252,252);c.restore();
   this.hits.push({id:'wheel',x:213,y:785,r:116})
  }
  if(slots.right)sprite('flower',1080,931,234,.07*Math.sin(t/880));
  const toy=slots.toy;
  if(!toy)return;
  const active=this.id===toy&&age>=0&&age<4200;
  if(toy==='bubbles'){
   sprite(toy,812,980,188);
   if(active)for(let i=0;i<6;i++){
    const q=(age-i*270)/2580;
    if(q<0||q>1||this.popped.has(i))continue;
    const x=826+(i%2?-1:1)*(110+78*Math.sin(i+q*4)),y=863-q*710;
    sprite('bubble',x,y,(119+35*(i%3))*Math.min(1,q*5,(1-q)*5),0,i)
   }
   return
  }
  const ball=toy==='ball',hold=active?ease(age/910)*(1-ease((age-(ball?2150:2820))/1040)):0;
  const origin=active?this.from+(837-this.from)*ease((age-1150)/650):837;
  const x=this.drag??(origin+(532-origin)*hold),y=954-164*hold-(ball&&active?Math.sin(Math.PI*clamp((age-2130)/910))*72:0);
  sprite(toy,x,y,ball?238:288,ball?(x-837)/103:.12*Math.sin(t/510));
  if(hold>.4&&poses)for(const id of ['leftArm','rightArm']){
   const {parent,layer}=poses[id];c.save();c.transform(parent.a,parent.b,parent.c,parent.d,parent.e,parent.f);
   drawRig(c,{layers:[layer]},images);c.restore()
  }
 }
 hit(x,y){return this.hits.findLast(h=>Math.hypot(h.x-x,h.y-y)<h.r)}
}
