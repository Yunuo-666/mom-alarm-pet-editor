import {validate,catalog,matrix,drawRig} from './rig.js?v=6';

export const props={
 x:['水平 X',0,-10000,10000,1],y:['垂直 Y',0,-10000,10000,1],
 rotation:['旋转 °',0,-3600,3600,.5],scaleX:['缩放 X',1,.001,20,.01],
 scaleY:['缩放 Y',1,.001,20,.01],opacity:['不透明度',1,0,1,.01]
};
export const names={root:'整体角色',...Object.fromEntries(Object.entries(catalog).map(([k,v])=>[k,v.name]))};
export const curves={linear:'线性',smooth:'缓入缓出',in:'缓入',out:'缓出',step:'阶梯'};
export const projectType='newborn-project',clipType='newborn-clip';
export const uid=()=>crypto.randomUUID();
export function create(name,base){
 return {type:clipType,version:1,id:uid(),name,durationMs:3200,loop:true,base:structuredClone(base),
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
 return {type:projectType,version:1,active:clips[0].id,clips};
}
function check(test){if(!test)throw Error('动画格式或关键帧无效，请使用 V0.1 导出的 V0.6 动画。')}
export function parseClip(c){
 check(c?.type===clipType&&c.version===1&&typeof c.id==='string'&&/^[\w-]{1,80}$/.test(c.id)&&typeof c.name==='string'&&c.name.trim()&&c.name.length<=60);
 check(Number.isInteger(c.durationMs)&&c.durationMs>=100&&c.durationMs<=600000&&typeof c.loop==='boolean');
 check(Array.isArray(c.origin)&&c.origin.length===2&&c.origin.every(n=>Number.isFinite(n)&&Math.abs(n)<=10000));
 check(Array.isArray(c.events)&&!c.events.length&&c.tracks&&Object.keys(c.tracks).length===Object.keys(names).length);
 const base=validate(c.base);
 for(const id of Object.keys(names)){
  const track=c.tracks[id];check(track&&typeof track==='object'&&!Array.isArray(track));
  for(const [prop,keys] of Object.entries(track)){
   check(Object.hasOwn(props,prop)&&Array.isArray(keys));
   let prev=-1;
   for(const k of keys){
    check(k&&Number.isInteger(k.ms)&&k.ms>prev&&k.ms<=c.durationMs-(c.loop?1:0)&&Object.hasOwn(curves,k.ease));
    check(Number.isFinite(k.value)&&k.value>=props[prop][2]&&k.value<=props[prop][3]);prev=k.ms;
   }
  }
 }
 return {...c,base};
}
export function parseProject(p){
 check(p?.type===projectType&&p.version===1&&Array.isArray(p.clips)&&p.clips.length);
 const clips=p.clips.map(parseClip);
 check(new Set(clips.map(c=>c.id)).size===clips.length&&clips.some(c=>c.id===p.active));
 return {...p,clips};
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
 const start=a.ms-(lo===0?d:0),end=b.ms+(lo===keys.length?d:0);
 return a.value+(b.value-a.value)*ease(a.ease,(t-start)/(end-start));
}
export function render(ctx,c,ms,images,draft={}){
 const read=(id,key)=>draft[id]?.[key]??sample(c,id,key,ms);
 const [x,y]=c.origin;
 const [a0,b0,c0,d0]=matrix({rotation:read("root","rotation"),scaleX:read("root","scaleX"),scaleY:read("root","scaleY")});
 const root=new DOMMatrix([a0,b0,c0,d0,x+read("root","x")-a0*x-c0*y,y+read("root","y")-b0*x-d0*y]);
 const poses={root:{point:root.transformPoint({x,y}),parent:new DOMMatrix(),angle:read('root','rotation')}};
 for(const base of c.base.layers){
  const id=base.id,layer={...base},parent=id==='shadow'?new DOMMatrix():root;
  for(const key of Object.keys(props)){
   if(['scaleX','scaleY','opacity'].includes(key))layer[key]*=read(id,key);
   else layer[key]+=read(id,key);
  }
  const [a,b,m,n]=matrix(layer);
  const transform=parent.translate(layer.x,layer.y).multiply(new DOMMatrix([a,b,m,n,0,0])).translate(-layer.pivotX,-layer.pivotY);
  poses[id]={layer,parent,point:parent.transformPoint(layer),transform,angle:layer.rotation};
  ctx.save();ctx.transform(parent.a,parent.b,parent.c,parent.d,parent.e,parent.f);
  if(id!=='shadow')ctx.globalAlpha=read('root','opacity');
  drawRig(ctx,{layers:[layer]},images);ctx.restore();
 }
 return poses;
}
