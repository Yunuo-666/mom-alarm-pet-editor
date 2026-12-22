// Values in ms. Each transition on expression tracks is a single image swap.
export function demos(create,base){
 const list=[];
 function clip(name,durationMs=3200){
  const c=create('示例 · '+name,base);c.durationMs=durationMs;list.push(c);return c
 }
 function track(c,id,key,points){
  const keys=c.tracks[id][key]??=[];
  for(const [ms,value] of points)keys.push({ms,value,ease:key==='expression'?'step':'smooth'})
 }
 function blink(c,t,span=230,ids=['leftEye','rightEye']){
  for(const id of ids){
   if(!c.tracks[id].expression)track(c,id,'expression',[[0,'open']]);
   track(c,id,'expression',[[0,'soft'],[.13,'half'],[.29,'closed'],[.51,'half'],[.75,'soft'],[1,'open']].map(([p,v])=>[t+Math.round(span*p),v]))
  }
 }
 const mouth=(c,points)=>track(c,'mouth','expression',points);
 const head=(c,key,points)=>track(c,'head',key,points);
 blink(clip('单次眨眼',2400),820);
 const double=clip('连续眨眼',2900);blink(double,750,205);blink(double,1090,220);
 blink(clip('慢慢眨眼'),900,720);
 blink(clip('左眼眨眼',2500),680,390,['leftEye']);
 blink(clip('右眼眨眼',2500),720,385,['rightEye']);
 mouth(clip('自然张合'),[[0,'smile'],[540,'small'],[680,'mid'],[830,'open'],[1520,'mid'],[1690,'small'],[1930,'smile']]);
 mouth(clip('轻微张合'),[[0,'smile'],[510,'small'],[850,'smile'],[1130,'small'],[1300,'mid'],[1420,'small'],[1640,'smile'],[2200,'small'],[2430,'smile']]);
 const happy=clip('开心张嘴');mouth(happy,[[0,'smile'],[590,'small'],[685,'mid'],[775,'open'],[2170,'mid'],[2290,'small'],[2460,'smile']]);
 head(happy,'nod',[[0,0],[540,.16],[860,-.44],[1350,-.12],[2500,0]]);
 const chew=clip('咀嚼',3700);
 mouth(chew,[[0,'smile'],[340,'small'],[450,'mid'],[630,'small'],[750,'smile'],[970,'small'],[1120,'mid'],[1280,'small'],[1410,'smile'],[1690,'small'],[2020,'smile'],[2370,'small'],[2630,'smile']]);
 head(chew,'nod',[[0,0],[450,-.1],[750,.32],[1100,-.09],[1420,.31],[1710,0],[2050,.21],[2400,0],[2660,.14],[3080,0]]);
 const talk=clip('歪头张合',3900);
 head(talk,'tilt',[[0,0],[970,5.5],[2050,5],[3090,0]]);
 mouth(talk,[[0,'smile'],[830,'small'],[1000,'mid'],[1180,'open'],[1850,'mid'],[2010,'small'],[2200,'smile']]);
 const tilt=clip('左右歪头',5500);
 head(tilt,'tilt',[[0,0],[1040,-6],[1570,-6],[2400,0],[3430,5.5],[4050,5.5],[5000,0]]);
 head(clip('轻轻点头'),'nod',[[0,0],[550,-.16],[970,.84],[1220,.72],[1800,-.08],[2290,0]]);
 head(clip('左右摇头',4000),'shake',[[0,0],[620,-.65],[1270,.68],[1920,-.51],[2560,.39],[3210,0]]);
 const bob=clip('开心晃脑',4200);
 head(bob,'tilt',[[0,0],[510,-4.8],[1110,5.5],[1730,-4],[2360,3.9],[2920,-1],[3370,0]]);
 head(bob,'shiftY',[[0,0],[500,-7],[790,2],[1140,-8],[1470,1],[1740,-7],[2020,0],[2380,-5],[2730,0]]);
 for(const [id,v] of [['leftArm',-8],['rightArm',11],['tail',-10]])track(bob,id,'rotation',[[0,0],[530,v],[1150,-v],[1780,v*.85],[2420,-v*.7],[3150,0]]);
 mouth(bob,[[0,'small'],[300,'mid'],[490,'open'],[2610,'mid'],[2940,'small']]);
 const curious=clip('好奇歪头',4500);blink(curious,440);
 head(curious,'tilt',[[0,0],[700,0],[1620,7],[2540,6.7],[3800,0]]);
 head(curious,'shake',[[0,0],[750,0],[1770,.32],[2650,.3],[3600,0]]);
 const life=clip('生命预览 · 18 秒',18000);
 for(const [t,n] of [[1350,230],[5090,200],[5410,218],[10600,360],[15020,235]])blink(life,t,n);
 mouth(life,[[0,'open'],[1810,'mid'],[1990,'small'],[2250,'smile'],[3800,'small'],[4000,'mid'],[4270,'small'],[4490,'smile'],[6640,'small'],[6770,'mid'],[6980,'open'],[9130,'mid'],[9560,'small'],[10020,'smile'],[12280,'small'],[12530,'smile'],[13020,'small'],[13240,'mid'],[13480,'open']]);
 head(life,'tilt',[[0,0],[1620,0],[2830,-5.8],[3610,-5.6],[4630,0],[6500,0],[7130,4.8],[7810,-3.8],[8500,2.3],[9170,0],[14100,0],[15020,3.6],[15600,3.5],[16800,0]]);
 head(life,'nod',[[0,0],[5000,0],[5400,.41],[6100,0],[10220,0],[10710,.62],[11450,-.1],[11900,0]]);
 head(life,'shake',[[0,0],[2600,-.18],[4250,0],[6800,0],[7370,.44],[7980,-.52],[8730,.18],[9390,0],[14440,0],[15470,.36],[16670,0]]);
 head(life,'stretch',[[0,0],[6200,0],[7120,.012],[7700,0],[8400,.009],[9000,0]]);
 track(life,'root','scaleY',[[0,1],[1630,1.016],[3420,1],[5210,1.012],[6670,1],[8090,1.014],[9720,1],[11900,1.017],[13900,1],[15700,1.013],[17500,1]]);
 track(life,'tail','rotation',[[0,0],[600,-6],[1410,5],[2120,0],[4800,0],[5790,8],[6500,-6],[7270,6],[8230,0],[12100,0],[13200,-8],[14000,6],[14900,0],[16300,0],[17100,4]]);
 track(life,'leftArm','rotation',[[0,0],[3450,0],[4200,-5],[5100,0],[6750,0],[7230,7],[7840,-6],[8420,4],[9300,0]]);
 track(life,'rightArm','rotation',[[0,0],[2010,0],[2760,6],[3600,0],[6750,0],[7300,-9],[7950,7],[8540,-4],[9350,0],[12330,0],[13000,8],[13600,-4],[14400,0]]);
 return list;
}
