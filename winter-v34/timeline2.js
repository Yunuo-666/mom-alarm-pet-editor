import {validate,catalog,matrix,drawRig} from './rig.js?v=6';

export const props={
 x:['水平 X',0,-10000,10000,1],y:['垂直 Y',0,-10000,10000,1],
 rotation:['旋转 °',0,-3600,3600,.5],scaleX:['缩放 X',1,.001,20,.01],
 scaleY:['缩放 Y',1,.001,20,.01],opacity:['不透明度',1,0,1,.01]
};
import {faces,facePath,headProps,cage,meshLines,paintBody} from './garden-mesh.js?v=6';
import {demos} from './life.js?v=2';
export const bodyKeys=Object.keys(props);
Object.assign(props,headProps,{expression:['表情','open']});
export function attributes(id){
 return id==='head'?Object.keys(headProps):faces[id]?['expression',...bodyKeys]:bodyKeys;
}
export function upgrade(p,base){
 const added=demos(create,base);
 return {...p,clips:[...added,...p.clips],active:added.at(-1).id}
}
export const names={head:"头部变形",root:'整体角色',...Object.fromEntries(Object.entries(catalog).map(([k,v])=>[k,v.name]))};
export const curves={linear:'线性',smooth:'缓入缓出',in:'缓入',out:'缓出',step:'阶梯'};
export const projectType='newborn-project',clipType='newborn-clip';
export const uid=()=>crypto.randomUUID();
export function create(name,base){
 return {type:clipType,version:2,id:uid(),name,durationMs:3200,loop:true,base:structuredClone(base),
   origin:[590,1058],tracks:Object.fromEntries(Object.keys(names).map(id=>[id,{}])),events:[]};
}
export function project(base){
 const clips=[create('我的动画',base)];
 for(const [title,parts] of [['轻微呼吸',['root']],['双手摆动',['leftArm','rightArm']],['摇尾巴',['tail']],['协调循环',['root','leftArm','rightArm','tail','leftFoot','rightFoot']]]){
  const clip=create('示例 · '+title,base);
  for(const id of parts){
   const track=clip.tracks[id];
   const keys=vs=>vs.map((value,i)=>({ms:i*3200/vs.length,value,ease:'smooth'}));
   if(id==='root'){
    track.scaleY=keys([1,1.019]);track.scaleX=keys([1,.991]);
   }else{
    const v={leftArm:10,rightArm:-15,tail:12,leftFoot:5,rightFoot:-6}[id]*(parts.length>2?.72:1);
    track.rotation=keys(parts.length>2&&id==='tail'?[v,-v,v,-v]:[v,-v]);
   }
  }
  clips.push(clip);
 }
 return upgrade({type:projectType,version:2,clips},base);
}
function check(test){if(!test)throw Error('动画格式或关键帧无效，请使用 V0.1 或 V0.2 导出的 V0.6 动画。')}
export function parseClip(c){
 check(c?.type===clipType&&[1,2].includes(c.version)&&typeof c.id==='string'&&/^[\w-]{1,80}$/.test(c.id)&&typeof c.name==='string'&&c.name.trim()&&c.name.length<=60);
 check(Number.isInteger(c.durationMs)&&c.durationMs>=100&&c.durationMs<=600000&&typeof c.loop==='boolean');
 check(Array.isArray(c.origin)&&c.origin.length===2&&c.origin.every(n=>Number.isFinite(n)&&Math.abs(n)<=10000));
 if(c.version===1)c={...c,version:2,tracks:{...c.tracks,head:{}}};
 check(Array.isArray(c.events)&&!c.events.length&&c.tracks&&Object.keys(c.tracks).length===Object.keys(names).length);
 const base=validate(c.base);
 for(const id of Object.keys(names)){
  const track=c.tracks[id];check(track&&typeof track==='object'&&!Array.isArray(track));
  for(const [prop,keys] of Object.entries(track)){
   check(attributes(id).includes(prop)&&Array.isArray(keys));
   let prev=-1;
   for(const k of keys){
    check(k&&Number.isInteger(k.ms)&&k.ms>prev&&k.ms<=c.durationMs-(c.loop?1:0)&&Object.hasOwn(curves,k.ease));
    if(prop==="expression")check(k.ease==="step"&&Object.hasOwn(faces[id],k.value));
    else check(Number.isFinite(k.value)&&k.value>=props[prop][2]&&k.value<=props[prop][3]);prev=k.ms;
   }
  }
 }
 return {...c,base};
}
export function parseProject(p){
 check(p?.type===projectType&&[1,2].includes(p.version)&&Array.isArray(p.clips)&&p.clips.length);
 const clips=p.clips.map(parseClip);
 check(new Set(clips.map(c=>c.id)).size===clips.length&&clips.some(c=>c.id===p.active));
 return {...p,version:2,clips};
}
export function ease(kind,t){
 switch(kind){case 'step':return 0;case 'smooth':return t*t*(3-2*t);case 'in':return t*t;case 'out':return 1-(1-t)**2;default:return t}
}
export function sample(c,id,prop,time){
 const keys=c.tracks[id][prop],d=c.durationMs;
 if(!keys?.length)return props[prop][1];
 if(keys.length===1)return keys[0].value;
 let t=c.loop?time%d:time;
 let lo=0,hi=keys.length;
 while(lo<hi){const m=(lo+hi)>>1;if(keys[m].ms<=t)lo=m+1;else hi=m}
 if(!c.loop&&lo===0)return keys[0].value;
 if(!c.loop&&lo===keys.length)return keys.at(-1).value;
 const a=keys[lo-1]||keys.at(-1),b=keys[lo]||keys[0];
 if(prop==="expression")return a.value;
 const start=a.ms-(lo===0?d:0),end=b.ms+(lo===keys.length?d:0);
 return a.value+(b.value-a.value)*ease(a.ease,(t-start)/(end-start));
}
export function render(ctx,c,ms,images,draft={},grid=false){
 const read=(id,key)=>draft[id]?.[key]??sample(c,id,key,ms);
 const [x,y]=c.origin;
 const [a0,b0,c0,d0]=matrix({rotation:read("root","rotation"),scaleX:read("root","scaleX"),scaleY:read("root","scaleY")});
 const root=new DOMMatrix([a0,b0,c0,d0,x+read("root","x")-a0*x-c0*y,y+read("root","y")-b0*x-d0*y]);
 const poses={root:{point:root.transformPoint({x,y}),parent:new DOMMatrix(),angle:read('root','rotation')}};
 const geometry=cage(read);
 function layerAt(base){
  const layer={...base};
  for(const key of bodyKeys){
   if(['scaleX','scaleY','opacity'].includes(key))layer[key]*=read(layer.id,key);
   else layer[key]+=read(layer.id,key);
  }
  return layer
 }
 function local(layer){
  const [a,b,m,n]=matrix(layer);
  return new DOMMatrix([a,b,m,n,layer.x-a*layer.pivotX-m*layer.pivotY,layer.y-b*layer.pivotX-n*layer.pivotY]);
 }
 const body=local(layerAt(c.base.layers.find(l=>l.id==='body')));
 const face=geometry.active?root.multiply(body).multiply(geometry.face).multiply(body.inverse()):root;
 poses.head={point:root.multiply(body).transformPoint(geometry.warp(383,533)),parent:root,angle:read('head','tilt')};
 let overrides;
 for(const base of c.base.layers){
  const id=base.id,layer=layerAt(base);
  const follows=faces[id]||id==='leftCheek'||id==='rightCheek';
  const parent=id==='shadow'?new DOMMatrix():follows?face:root;
  const transform=parent.multiply(local(layer));
  const expression=faces[id]?read(id,'expression'):'open';
  poses[id]={layer,parent,point:parent.transformPoint(layer),transform,angle:layer.rotation,expression};
  ctx.save();ctx.transform(parent.a,parent.b,parent.c,parent.d,parent.e,parent.f);
  if(id!=='shadow')ctx.globalAlpha=read('root','opacity');
  if(id==='body'&&geometry.active){
   if(layer.visible&&layer.opacity)paintBody(ctx,body,images.get(catalog.body.options.body.path),geometry,layer.opacity);
  }else{
   if(expression!=='open'){
    overrides??=new Map(images);
    overrides.set(catalog[id].options[id].path,images.get(facePath(id,expression)))
   }
   drawRig(ctx,{layers:[layer]},overrides||images)
  }
  if(id==="body"&&layer.visible&&read("mouth","expression")!=="open"){
   const patch=body.multiply(geometry.affine);
   ctx.transform(patch.a,patch.b,patch.c,patch.d,patch.e,patch.f);ctx.globalAlpha*=layer.opacity;
   ctx.drawImage(images.get("mouth-skin"),262,425);
  }
  ctx.restore()
 }
 poses.paintPaws=target=>{
  target.save()
  target.transform(root.a,root.b,root.c,root.d,root.e,root.f)
  drawRig(target,{layers:[poses.leftArm.layer,poses.rightArm.layer]},images)
  target.restore()
 }
 if(grid)meshLines(ctx,geometry,root.multiply(body));
 return poses
}
