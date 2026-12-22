import {create} from './timeline2.js?v=2';

// Equal time knots for continuous motion, explicit millisecond cues for faces.
export function gardenClips(base){
 const clips={};
 function add(id,name,durationMs,tracks,eyes=[],mouth=[],loop=false){
  const c=clips[id]={...create(name,base),id:'garden-'+id,durationMs,loop};
  for(const [path,values] of Object.entries(tracks)){
   const [layer,key='rotation']=path.split('.');
   c.tracks[layer][key]=values.map((value,i)=>({ms:Math.round(durationMs*i/(values.length-1+Number(loop))),value,ease:'smooth'}))
  }
  for(const layer of ['leftEye','rightEye','mouth']){
   const list=layer==='mouth'?mouth:eyes;
   if(list.length)c.tracks[layer].expression=list.map(([ms,value])=>({ms,value,ease:'step'}))
  }
 }
 const closed=[[0,'closed']],smile=[[0,'smile']];
 add('petting','掌心蹭蹭',3660,{'head.tilt':[-2,2],'head.nod':[.2,-.17,.05,-.11],rightArm:[0,0,7,2,0,0],leftArm:[0,0,-4,0],tail:[-6,7,-5,8,-7,4]},closed,smile,true);
 add('release','还想再摸摸',1400,{'head.tilt':[0,3,2,0],tail:[0,-6,3,0]},[[0,'closed'],[490,'half'],[720,'soft'],[950,'open']],[[0,'smile'],[825,'small'],[1040,'mid'],[1250,'open']]);
 add('tracking','等一口草莓',900,{'head.nod':[0,-.4,-.22],rightArm:[0,6,4]},[],[[0,'small'],[240,'mid']]);
 add('upset','轻一点嘛',2330,{'head.nod':[0,.78,.57,.4,0],'head.shiftY':[0,19,16,0],leftArm:[0,9,6,0],rightArm:[0,-12,-9,0],tail:[0,2,0]},[[0,'half'],[130,'closed'],[460,'half'],[670,'soft'],[1600,'open']],[[0,'small'],[2020,'mid']]);
 add('grumpy','哼，挠痒痒',2900,{'head.shake':[0,-.84,.72,-.66,.56,-.27,0,0],'head.tilt':[0,-5,4,-3,0],leftArm:[0,9,7,0],rightArm:[0,-11,-8,0]},[[0,'soft'],[185,'closed'],[550,'half'],[920,'soft'],[2150,'open']],[[0,'small'],[2300,'mid']]);
 add('invite','摸摸我嘛',3060,{'head.tilt':[0,5,5,2,0],rightArm:[0,1,14,2,13,3,0],tail:[0,-8,7,-6,4,0]},[[0,'open'],[1210,'half'],[1290,'closed'],[1380,'half'],[1450,'open']],[[0,'open'],[310,'mid'],[560,'small'],[1170,'mid'],[1510,'open']]);
 add('drowsy','困得点头',3250,{'head.nod':[0,.45,.05,.7,.45,.9],'head.tilt':[0,-4,-2,-6],'head.shiftY':[0,3,10,32],leftArm:[0,4,8],rightArm:[0,-5,-11],tail:[0,4,7]},[[0,'open'],[360,'soft'],[580,'half'],[740,'closed'],[1180,'half'],[1390,'soft'],[1660,'half'],[2010,'closed']],[[0,'open'],[450,'mid'],[690,'small'],[1240,'smile']]);
 add('waking','迷糊醒来',3050,{'head.nod':[.9,.52,-.28,.21,0],'head.shiftY':[32,12,0,0],'head.tilt':[-6,-4,4,-3,0],leftArm:[8,3,0],rightArm:[-11,-3,0],tail:[7,4,-5,0]},[[0,'closed'],[990,'half'],[1360,'soft'],[1650,'closed'],[1880,'half'],[2100,'soft'],[2440,'open']],[[0,'smile'],[1450,'small'],[2090,'mid'],[2560,'open']]);
 return clips
}
