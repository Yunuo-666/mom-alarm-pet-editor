import {foods,ids} from './menu.js?v=10';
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
  const crisp=id==='carrot',soft=id==='banana';
  const lips=[[0,'mid'],[140,'small'],[330,'mid'],[455,milk?'small':'open']];
  const nod=[[0,0],[270,-.3]],grip=milk?1:soft?.75:.62;
  for(const [j,t] of bites.entries()){
   const last=j===bites.length-1;
   if(milk){
    lips.push([t-112,'smile'],[t+95,'small']);
    nod.push([t-165,-.62],[t+90,-.31]);
   }else{
    lips.push([t-61,'mid'],[t+14,'smile'],[t+(soft?225:115),'small'],[t+(soft?362:204),'smile']);
    if(!last)lips.push([bites[j+1]-(crisp?199:360),'mid'],[bites[j+1]-(crisp?135:195),'open']);
    nod.push([t-148,-.26],[t+(crisp?67:124),crisp?.46:soft?.34:.56]);
   }
  }
  const end=bites.at(-1);
  nod.push([end+420,milk?.31:-.12],[end+655,.27],[duration-180,0]);
  if(id==='berry')lips.push([1090,'small'],[1200,'mid'],[1390,'small'],[1530,'smile'],[1710,'small'],[1940,'smile']);
  if(!milk&&id!=='berry')lips.push([end+460,'small']);
  lips.push([end+(id==='berry'?1460:610),'smile'],[duration-525,'small'],[duration-318,'mid'],[duration-150,'open']);
  const hold=v=>[0,v*grip,v*grip*.91,v*grip,v*grip*.79,0];
  build('eat-'+id,(milk?'小口喝':crisp?'脆脆咬':'慢慢吃')+name,duration,{
   'head.tilt':[0,milk?-4:4-i,2,-1,0],leftArm:[0,-7,-4,-8,0],rightArm:[0,11,6,9,0],
   'leftArm.x':hold(32),'rightArm.x':hold(-47),'leftArm.y':hold(-21),'rightArm.y':hold(-30),
   tail:[0,-6,6,-4,7,-4,0]},
   lips,[[0,'open'],[bites[0]+38,'soft'],[bites[0]+123,milk?'closed':'half'],[milk?1870:bites[0]+369,'open'],[duration-1050,'soft'],[duration-940,'closed'],[duration-373,'half'],[duration-270,'soft'],[duration-125,'open']]);
  result['eat-'+id].tracks.head.nod=nod.map(([ms,value])=>({ms,value,ease:'smooth'}))
 }
 return result
}
