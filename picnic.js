import {foods,ids} from './menu.js?v=6';
import {create} from './timeline2.js?v=2';

export function picnic(base){
 const result={};
 function build(id,name,durationMs,tracks,lips=[],eyes=[]){
  const clip=result[id]={...create(name,base),id:'picnic-'+id,durationMs,loop:false};
  for(const [path,values] of Object.entries(tracks)){
   const [layer,k='rotation']=path.split('.');
   clip.tracks[layer][k]=values.map((value,i)=>({ms:Math.round(durationMs*i/(values.length-1)),value,ease:'smooth'}))
  }
  for(const id of ['mouth','leftEye','rightEye']){
   const a=id==='mouth'?lips:eyes;
   if(a.length)clip.tracks[id].expression=a.map(([ms,value])=>({ms,value,ease:'step'}))
  }
 }
 const smile=[[0,'mid'],[220,'small'],[450,'smile'],[1500,'small'],[1700,'mid'],[1920,'open']];
 const happy=[[0,'open'],[360,'soft'],[440,'closed'],[1200,'half'],[1360,'open']];
 build('choose','闻到香味',2260,{'head.tilt':[0,-5,2,0],'head.nod':[0,.42,.08,.38,0],leftArm:[0,-7,0],tail:[0,-7,8,-4,0]},[[0,'mid'],[360,'small'],[820,'open']]);
 build('favorite','最爱的味道',2440,{rightArm:[0,13,4,14,0],leftArm:[0,-9,-3,-8,0],tail:[0,-9,9,-7,5,0],'head.tilt':[0,6,-4,2,0],'root.scaleY':[1,1.024,1,1.016,1]},smile,happy);
 build('enough','饱饱地靠一靠',2370,{'head.nod':[0,-.45,.29,0],'rightArm.y':[0,30,22,0],'rightArm.x':[0,-34,-29,0],tail:[0,4,0]},smile,happy);
 build('watch','咦，小蝴蝶',4580,{'head.shiftX':[0,-12,-9,11,18,0],'head.shake':[0,-.6,-.26,.4,.72,0],'head.tilt':[0,-5,-3,4,6,0],'head.nod':[0,-.48,-.24,-.37,0],rightArm:[0,0,2,13,5,0],tail:[0,-4,5,0]},[[0,'mid'],[680,'small'],[2100,'mid'],[2870,'open']]);
 build('breeze','听花园里的风',3650,{'head.tilt':[0,4,3,0],'head.stretch':[0,.018,0],leftArm:[0,-5,0],tail:[0,4,-3,0]},smile,happy);
 for(const [i,id] of ids.entries()){
  const {name,duration,bites}=foods[id],milk=id==='milk';
  build('want-'+id,'期待'+name,1640,{
   'head.tilt':[0,[-3,4,-5,2,5][i],0],'head.nod':[0,milk?-.42:.36,0],
   tail:[0,3+i,-4-i,0],rightArm:[0,5+i*2,0]
  },[[0,'small'],[200+i*40,'mid'],[470+i*50,'open']]);
  if(id==='berry')continue;
  const lips=[[0,'mid'],[260,milk?'small':'open']];
  for(const t of bites){
   if(milk)lips.push([t-130,'smile'],[t+68,'small']);
   else lips.push([t-75,'mid'],[t+20,'smile'],[t+176,'small'],[t+280,'open'])
  }
  lips.push([bites.at(-1)+410,'mid'],[bites.at(-1)+535,'smile'],[duration-300,'small'],[duration-135,'open']);
  const nod={milk:[0,-.65,-.46,-.65,-.43,-.58,-.3,.2,0],apple:[0,-.3,.39,-.24,.54,-.12,.4,0],banana:[0,-.23,.4,-.18,.24,0],carrot:[0,-.25,.39,-.22,.41,-.24,.34,-.21,.31,0]}[id];
  build('eat-'+id,(milk?'小口喝':'慢慢吃')+name,duration,{'head.nod':nod,'head.tilt':[0,milk?-4:4-i,2,0],leftArm:[0,-6,-4,0],rightArm:[0,10,6,0],tail:[0,-4,5,-3,4,0]},
   lips,[[0,'open'],[720,'soft'],[840,milk?'closed':'half'],[milk?2100:1090,'open'],[duration-806,'closed'],[duration-326,'soft'],[duration-150,'open']])
 }
 return result
}
