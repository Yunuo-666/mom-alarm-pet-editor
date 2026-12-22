import {create} from './timeline2.js?v=2';
// Tightly scoped delta tracks relative to the approved seated rig.
export function moves(base){
 const result={};
 function add(id,name,durationMs,tracks,eyes=[],mouth=[]){
  const c=result[id]={...create(name,base),id:'life-'+id,durationMs,loop:false};
  for(const [path,values] of Object.entries(tracks)){
   const [layer,key='rotation']=path.split('.');
   c.tracks[layer][key]=values.map((value,i)=>({value,ms:Math.round(i*durationMs/(values.length-1)),ease:'smooth'}))
  }
  for(const layer of ['leftEye','rightEye','mouth']){
   const seq=layer==='mouth'?mouth:eyes;
   if(seq.length)c.tracks[layer].expression=seq.map(([ms,value])=>({ms,value,ease:'step'}))
  }
 }
 const look=[[0,'open'],[470,'soft'],[1730,'open']],soft=[[0,'mid'],[280,'small'],[1840,'mid'],[2170,'open']];
 const grin=[[0,'mid'],[180,'small'],[360,'smile'],[1650,'small'],[1980,'mid'],[2220,'open']];
 const content=[[0,'soft'],[195,'half'],[310,'closed'],[1390,'half'],[1580,'soft'],[1820,'open']];
 const ask=[[0,'small'],[380,'mid'],[610,'open'],[1260,'mid'],[1530,'small'],[1900,'mid'],[2070,'open']];
 const cuddle={'leftArm.x':[0,53,48,0],'rightArm.x':[0,-65,-59,0],'leftArm.y':[0,39,33,0],'rightArm.y':[0,39,44,0]};
 add('look','低头看看肚子',2590,{'head.tilt':[0,3,-2,0],'head.nod':[0,.82,.74,0],'head.shiftY':[0,20,16,0],tail:[0,4,0]},look,soft);
 add('rub','小手揉肚子',2970,{'rightArm.x':[0,-45,-23,-52,-28,-41,0],'rightArm.y':[0,33,51,19,49,21,0],rightArm:[0,-9,5,-7,4,0],'head.tilt':[0,-4,-2,0]},look,soft);
 add('scratch','挠挠身体',2050,{'leftArm.x':[0,52,32,54,36,0],'leftArm.y':[0,44,58,42,54,0],leftArm:[0,10,-6,9,-5,0]},look,soft);
 add('sneeze','打喷嚏',1530,{'head.nod':[0,-.35,-.55,.8,.36,0],'root.scaleY':[1,1.01,1.035,.964,1.008,1]},[[0,'open'],[450,'half'],[790,'closed'],[1170,'open']],ask);
 add('seek','歪头找草莓',2600,{'head.shake':[0,-.65,-.4,0],'head.tilt':[0,-6,-5,0],'head.nod':[0,.6,.3,0],leftArm:[0,-9,-5,0],tail:[0,-5,6,-3,0]},[],ask);
 add('hug','双手抱肚子',3260,{...cuddle,'head.nod':[0,.84,.5,.65,0],'head.shiftY':[0,19,22,0],'root.scaleY':[1,.983,.985,1]},look,soft);
 add('droop','瘪嘴低头',2880,{'head.tilt':[0,5,4,0],'head.shiftY':[0,29,24,0],'head.nod':[0,.92,.8,0],leftArm:[0,8,4,0],rightArm:[0,-11,-9,0]},[[0,'open'],[380,'soft'],[680,'half'],[1750,'soft'],[2260,'open']],soft);
 add('beg','张嘴招招手',2700,{'leftArm.y':[0,30,27,0],rightArm:[0,14,3,13,2,0],'rightArm.y':[0,-13,-4,-15,0],'head.tilt':[0,-4,2,0],'head.nod':[0,-.42,.14,0]},[],ask);
 add('full','吃饱揉肚肚',2470,{...cuddle,rightArm:[0,-11,4,-10,0],'head.tilt':[0,-3,4,0],tail:[0,6,-4,0]},content,grin);
 add('joy','开心伸小手',2350,{rightArm:[0,14,3,13,0],leftArm:[0,-9,-3,-8,0],'root.scaleY':[1,1.027,1,1.018,1],tail:[0,-8,9,-6,0]},content,grin);
 add('sway','甜甜晃脑',2520,{'head.tilt':[0,6,-5,4,0],'head.nod':[0,-.4,.26,-.3,0],tail:[0,9,-8,7,-3,0]},content,grin);
 add('yawn','困困打哈欠',3720,{'head.nod':[0,-.65,-.61,.55,0],'head.stretch':[0,.036,.024,0],'mouth.scaleY':[1,1.1,1.14,1],leftArm:[0,-7,-4,0],rightArm:[0,10,5,0]},[[0,'soft'],[490,'half'],[970,'closed'],[2430,'half'],[2890,'soft'],[3400,'open']],[[0,'small'],[430,'mid'],[770,'open'],[2060,'mid'],[2390,'small'],[2590,'smile'],[3140,'small'],[3400,'mid'],[3600,'open']]);
 add('doze','脑袋打盹',3540,{'head.nod':[0,.45,.92,.94,-.12,0],'head.shiftY':[0,14,29,30,-4,0],'head.tilt':[0,4,6,0]},[[0,'soft'],[580,'half'],[1050,'closed'],[2570,'half'],[2780,'open']],grin);
 add('sleepy','困倦轻晃',3120,{'head.shake':[0,-.4,.48,-.32,0],'head.tilt':[0,-4,3,0],rightArm:[0,11,8,0]},content,soft);
 add('stretch','醒来伸懒腰',2580,{'root.scaleY':[1,1.033,1.025,1],'head.nod':[0,-.55,-.31,0],leftArm:[0,-10,-8,0],rightArm:[0,15,10,0],tail:[0,-7,6,0]},content,ask);
 add('shift','挪挪小脚',2440,{leftFoot:[0,6,0,0,0],rightFoot:[0,0,-7,0],'root.scaleX':[1,1.012,1],'head.tilt':[0,2,-3,0]});
 add('gaze','安静发呆',3060,{'head.shiftX':[0,12,9,0],'head.tilt':[0,4,4,0],tail:[0,-3,0]},look,grin);
 add('bounce','轻轻弹一弹',1440,{'root.scaleY':[1,.977,1.032,.995,1],'root.y':[0,0,-9,0,0],leftArm:[0,3,-9,0],rightArm:[0,-3,13,0]});
 return result
}
