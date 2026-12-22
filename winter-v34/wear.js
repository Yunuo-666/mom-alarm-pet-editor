import {art} from './toy-art.js?v=16.1';

const images=Object.fromEntries(['hat','bow','scarf'].map(id=>{
 const image=new Image();
 image.src='data:image/svg+xml,'+encodeURIComponent(window.knit?.[id]||art[id]);
 return [id,image];
}));
const fits={
 hat:{size:372,depth:77,width:144,angle:-.13},
 bow:{size:230,depth:33,width:53,angle:-.18},
 scarf:{size:311,depth:16,width:110,angle:.12}
};
function layer(c,id,x,y,angle,scale,compression=1){
 const img=images[id],fit=fits[id];
 if(!img?.naturalWidth||!fit)return;
 c.save();c.translate(x,y);c.rotate(angle+fit.angle);c.scale(scale,scale*compression);
 c.fillStyle='#563c2c44';
 c.beginPath();c.ellipse(0,7,fit.width,id==='scarf'?20:13,0,0,Math.PI*2);c.fill();
 c.drawImage(img,-fit.size/2,-fit.size/2-fit.depth,fit.size,fit.size);
 c.restore();
}
export function drawWear(c,rig,slots,fit=1){
 const a=rig?.leftEye,b=rig?.rightEye,m=rig?.mouth;
 if(!a||!b||!m)return;
 const head=rig.head?.angle??0;
 const {a:xa,b:ya,c:xb,d:yb}=b.parent;
 const scale=Math.hypot(xa,ya)*fit,angle=Math.atan2(ya,xa)+head*Math.PI/180;
 const x=(a.point.x+b.point.x)/2,y=(a.point.y+b.point.y)/2;
 if(slots.headwear==='hat')layer(c,'hat',x+38*xa-253*xb,y+38*ya-253*yb,angle,scale);
 if(slots.headwear==='bow')layer(c,'bow',x-131*xa-218*xb,y-131*ya-218*yb,angle,scale);
 if(slots.neckwear){
  const left=rig.leftArm?.point,right=rig.rightArm?.point
  const shoulder=left&&right?(left.x+right.x)/2:m.point.x+80*scale
  const neckX=m.point.x+Math.max(40*scale,Math.min(94*scale,(shoulder-m.point.x)*.8))
  const drop=left&&right?((left.y+right.y)/2-m.point.y)*.54:96*scale
  const neckY=m.point.y+Math.max(128*scale,Math.min(143*scale,drop+35*scale))
  layer(c,'scarf',neckX,neckY,angle*.54-.12,scale*1.42,.72)
 }
}
export function drawSleepWear(c,slots,lift=0,fit=1){
 if(slots.headwear==='hat')layer(c,'hat',484,599-lift*.65,-.21,fit,.79);
 if(slots.headwear==='bow')layer(c,'bow',328,629-lift*.6,-.19,fit,.88);
 if(slots.neckwear)layer(c,'scarf',748,1000-lift*.1,.18,fit*.96,.86);
}
