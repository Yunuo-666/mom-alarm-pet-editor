// Rest-space control cage. Source coordinates are local to the V0.6 torso.
// The flat head zone shares its affine matrix with the face; the chest absorbs it.
export const headProps={
 tilt:['歪头 °',0,-12,12,.25],nod:['点头',0,-1,1,.05],shake:['摇头',0,-1,1,.05],
 shiftX:['横移',0,-40,40,1],shiftY:['升降',0,-32,32,1],stretch:['伸展',0,-.08,.08,.005]
};
const eyes={open:'睁眼',soft:'轻闭',half:'半闭',closed:'闭眼'};
export const faces={leftEye:eyes,rightEye:eyes,mouth:{open:'开心张嘴',mid:'中等张嘴',small:'微张',smile:'微笑闭嘴'}};
export function facePath(id,value){return 'assets/expressions-v02/'+id+'-'+value+'.png'}
export async function loadFaces(images){
 const skin=new Image();skin.src=facePath("mouth","skin");await skin.decode();images.set("mouth-skin",skin);
 await Promise.all(Object.entries(faces).flatMap(([id,list])=>Object.keys(list).slice(1).map(async value=>{
  const path=facePath(id,value),img=new Image();img.src=path;await img.decode();images.set(path,img)
 })))
}
const xs=Array.from({length:15},(_,i)=>60*i);
const ys=[0,60,120,180,240,300,360,420,480,537,556,576,596,616,636,656,676,696,716,736,756,776,796,856,916,942];
export function cage(read){
 const [tilt,nod,shake,dx,dy,stretch]=Object.keys(headProps).map(k=>read('head',k));
 const active=!!(tilt||nod||shake||dx||dy||stretch);
 const affine=new DOMMatrix().translate(383+dx+shake*19,533+dy+nod*14)
  .rotate(tilt).scale(1-.022*shake**2-.22*stretch,1+stretch-.04*nod).translate(-383,-533);
 const face=affine.translate(shake*9,nod*6);
 function warp(x,y){
  const t=Math.max(0,Math.min(1,(796-y)/259)),w=t*t*(3-2*t);
  return {x:x+w*(affine.a*x+affine.c*y+affine.e-x),y:y+w*(affine.b*x+affine.d*y+affine.f-y),u:x,v:y}
 }
 return {active,face,affine,warp,rows:ys.map(y=>xs.map(x=>warp(x,y)))}
}
export function meshLines(ctx,geometry,transform){
 ctx.save();ctx.transform(transform.a,transform.b,transform.c,transform.d,transform.e,transform.f);
 ctx.strokeStyle='#14746699';ctx.lineWidth=1.7;ctx.beginPath();
 geometry.rows.forEach((row,j)=>row.forEach(({x,y},i)=>{
  for(const p of [row[i-1],geometry.rows[j-1]?.[i],geometry.rows[j-1]?.[i-1]]){
   if(p){ctx.moveTo(x,y);ctx.lineTo(p.x,p.y)}
  }
 }));
 ctx.stroke();ctx.restore()
}
// Rasterize the mesh with pixel-center coverage. No alpha seams between triangles.
// Use premultiplied bilinear filtering, at the display resolution, capped at 1:1.
let src,surface,g,out;
function texture(img){
 const c=document.createElement('canvas');c.width=img.width;c.height=img.height;
 const gc=c.getContext('2d');gc.drawImage(img,0,0);
 src=gc.getImageData(0,0,c.width,c.height).data;
 for(let i=0;i<src.length;i+=4){
  const a=src[i+3]/255;
  src[i]*=a;src[i+1]*=a;src[i+2]*=a
 }
 surface=document.createElement('canvas');g=surface.getContext('2d')
}
function tri(A,B,C){
 const det=(B.x-A.x)*(C.y-A.y)-(C.x-A.x)*(B.y-A.y);
 if(det<=0)return;
 const ux=((B.u-A.u)*(C.y-A.y)-(C.u-A.u)*(B.y-A.y))/det;
 const vx=((B.v-A.v)*(C.y-A.y)-(C.v-A.v)*(B.y-A.y))/det;
 const uy=((C.u-A.u)*(B.x-A.x)-(B.u-A.u)*(C.x-A.x))/det;
 const vy=((C.v-A.v)*(B.x-A.x)-(B.v-A.v)*(C.x-A.x))/det;
 const end=Math.min(surface.height,Math.ceil(Math.max(A.y,B.y,C.y)-.5));
 const buf=out.data;
 const points=[A,B,C,A];
 for(let r=Math.max(0,Math.ceil(Math.min(A.y,B.y,C.y)-.5));r<end;r++){
  let left=Infinity,right=-Infinity;
  const y=r+.5;
  for(let edge=0;edge<3;edge++){
   const p=points[edge],q=points[edge+1];
   if((p.y>y)!==(q.y>y)){
    const x=p.x+(y-p.y)*(q.x-p.x)/(q.y-p.y);
    if(x<left)left=x;if(x>right)right=x;
   }
  }
  const start=Math.max(0,Math.ceil(left-.5)),stop=Math.min(surface.width,Math.ceil(right-.5));
  let u=A.u+ux*(start+.5-A.x)+uy*(y-A.y)-.5,v=A.v+vx*(start+.5-A.x)+vy*(y-A.y)-.5;
  for(let x=start,i=(r*surface.width+start)*4;x<stop;x++,i+=4,u+=ux,v+=vx){
   const a=Math.max(0,Math.min(839,u)),b=Math.max(0,Math.min(941,v));
   const l=Math.min(838,a|0),t=Math.min(940,b|0),j=(t*840+l)*4;
   const fx=a-l,fy=b-t,f0=(1-fx)*(1-fy),f1=fx*(1-fy),f2=(1-fx)*fy,f3=fx*fy;
   const alpha=src[j+3]*f0+src[j+7]*f1+src[j+3363]*f2+src[j+3367]*f3;
   if(alpha<.5)continue;
   buf[i+3]=alpha;
   const k=255/alpha;
   for(let m=0;m<3;m++)buf[i+m]=(src[j+m]*f0+src[j+m+4]*f1+src[j+m+3360]*f2+src[j+m+3364]*f3)*k;
  }
 }
}
export function paintBody(ctx,body,img,geometry,opacity){
 if(!src)texture(img);
 const t=ctx.getTransform().multiply(body);
 const scale=Math.max(.3,Math.min(1,Math.ceil(Math.max(Math.hypot(t.a,t.b),Math.hypot(t.c,t.d))*8)/8));
 const pad=208,width=Math.ceil(1256*scale),height=Math.ceil(1150*scale);
 if(surface.width!==width||surface.height!==height||!out){
  surface.width=width;surface.height=height;out=g.createImageData(width,height)
 }else out.data.fill(0);
 const rows=geometry.rows.map(row=>row.map(p=>({...p,x:(p.x+pad)*scale,y:(p.y+pad)*scale})));
 for(let j=1;j<rows.length;j++)for(let i=1;i<xs.length;i++){
  const a=rows[j-1][i-1],b=rows[j-1][i],c=rows[j][i],d=rows[j][i-1];
  tri(a,b,c);tri(a,c,d)
 }
 g.putImageData(out,0,0);ctx.save();ctx.globalAlpha*=opacity;
 ctx.transform(body.a,body.b,body.c,body.d,body.e,body.f);
 ctx.drawImage(surface,-pad,-pad,width/scale,height/scale);ctx.restore()
}
