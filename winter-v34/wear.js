import {art} from './toy-art.js?v=16.1';

const images=Object.fromEntries(['hat','bow','scarf'].map(id=>{
 const image=new Image();
 image.src='data:image/svg+xml,'+encodeURIComponent(window.knit?.[id]||art[id]);
 return [id,image];
}));
const stitches=new Path2D()
for(let row=-120;row<240;row+=18){
 for(let col=-360;col<390;col+=21){
  const top=row-col*col*.00048
  stitches.moveTo(col,top);stitches.lineTo(col+7,top+9);stitches.lineTo(col+14,top)
 }
}

// The front band and hanging end use separate local frames.
// Keep the original feathered paw on the pet. Only its cloth mask is opaque.
const pawMasks=new WeakMap()
function pawMask(sprite){
 if(pawMasks.has(sprite))return pawMasks.get(sprite)
 const mask=document.createElement('canvas')
 mask.width=sprite.naturalWidth
 mask.height=sprite.naturalHeight
 const ink=mask.getContext('2d')
 ink.drawImage(sprite,0,0)
 const pixels=ink.getImageData(0,0,mask.width,mask.height)
 for(let i=3;i<pixels.data.length;i+=4){
  pixels.data[i]=Math.min(255,pixels.data[i]*12)
 }
 ink.putImageData(pixels,0,0)
 pawMasks.set(sprite,mask)
 return mask
}

// Only the fabric is composited here, in the band's local coordinates.
const fabric=document.createElement('canvas')
fabric.width=800
fabric.height=360
function wrapNeck(target,rig,x,y,scale,angle){
 const c=fabric.getContext('2d')
 c.clearRect(0,0,fabric.width,fabric.height)
 const neck=new DOMMatrix().translate(x,y).rotate(angle*.42*180/Math.PI).scale(scale)
 const toLocal=neck.inverse()
 const shoulder=rig.rightArm?.point
 const turn=shoulder?Math.max(-.14,Math.min(.14,(shoulder.x-x)/scale*.002-.38)):0
 c.save()
 c.translate(400,120)
 function cloth(path,color,knit=false){
  const shape=new Path2D(path)
  c.fillStyle=color
  c.fill(shape)
  if(knit){
   c.save()
   c.clip(shape)
   c.strokeStyle='#ffdfbd80';c.lineWidth=4;c.stroke(stitches)
   c.restore()
  }
  c.strokeStyle='#843b36';c.lineWidth=6;c.lineJoin='round';c.stroke(shape)
 }
 // Round the folds above the paws and tuck both ends inside the shoulders.
 c.save()
 c.translate(-10,18)
 c.rotate(turn-.10)
 cloth('M-37 12 Q-35 65 -97 115 L-29 150 Q28 106 31 5Z','#c84938',true)
 cloth('M-78 98 L-16 130 -24 141 -89 110Z','#ffdd9b')
 c.restore()
 // The upper rim follows the chin. Narrow the returns above the arm roots.
 cloth('M-326 -22 Q-331 -54 -292 -44 C-177 -2 99 12 290 -43 Q360 -83 350 -25 L281 -15 Q-3 30 -326 -22Z','#983832')
 cloth('M-326 -32 C-310 -50 -249 -15 -151 -11 C-54 1 70 3 161 -14 C262 -21 327 -72 350 -45 Q363 -17 321 -15 C228 -7 178 9 121 48 C63 79 -112 74 -170 42 Q-239 3 -307 -5 Q-329 -9 -326 -32Z','#d25740',true)
 cloth('M-286 -18 C-167 28 99 55 305 -28 Q252 -5 216 3 C99 53 -109 52 -249 0Z','#ffe1a4')
 c.translate(-29,0)
 cloth('M-20 0 Q18 -10 55 -7 Q72 28 47 64 L-5 72 Q-32 49 -20 0Z','#bd4636',true)
 c.restore()
 c.save()
 c.globalCompositeOperation='destination-out'
 for(const paw of [rig.leftArm,rig.rightArm]){
  if(!paw?.sprite||!paw.layer.visible||!paw.layer.opacity)continue
  const local=toLocal.multiply(paw.transform)
  c.setTransform(local.a,local.b,local.c,local.d,local.e+400,local.f+120)
  c.drawImage(pawMask(paw.sprite),0,0)
 }
 c.restore()
 target.save()
 target.transform(neck.a,neck.b,neck.c,neck.d,neck.e,neck.f)
 target.drawImage(fabric,-400,-120)
 target.restore()
}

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
  wrapNeck(c,rig,neckX,neckY,scale,angle)
 }
}
export function drawSleepWear(c,slots,lift=0,fit=1){
 if(slots.headwear==='hat')layer(c,'hat',484,599-lift*.65,-.21,fit,.79);
 if(slots.headwear==='bow')layer(c,'bow',328,629-lift*.6,-.19,fit,.88);
 if(slots.neckwear)layer(c,'scarf',748,1000-lift*.1,.18,fit*.96,.86);
}
