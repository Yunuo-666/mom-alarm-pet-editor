
let styles={
 garden:[2600,18,-8,'#72abbf'],library:[3100,25,7,'#d78664'],shop:[2700,16,-4,'#efbc6d'],
 painter:[2100,13,-6,'#b68cc9'],craft:[3000,18,4,'#dea979'],music:[1200,10,8,'#7fb99b']
};
export function configureJobs(config){styles=Object.fromEntries(Object.entries(config).map(([id,s])=>[id,[s.period,s.reach,s.tilt,s.color]]))}
function box(c,x,y,w,h,r,color){c.fillStyle=color;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()}
export function drawJob(c,id,time,actor,title,done){
 const [period,reach,tilt,color]=styles[id]||styles.garden;
 const beat=Math.sin(time/period*Math.PI*2);
 c.resetTransform();c.fillStyle='#ffefcc';c.fillRect(0,0,720,420);
 box(c,37,40,164,148,13,'#c6946e');box(c,45,49,148,130,9,'#d7ebc4');
 box(c,500,48,185,88,12,'#d7e7c1');c.font='bold 22px sans-serif';c.textAlign='center';c.fillStyle='#3f5b41';c.fillText(title,592,98);
 c.fillStyle='#d6e5ad';c.fillRect(0,319,720,101);
 c.save();c.translate(147,8);c.scale(.31,.31);
 const p=actor({head:{tilt:tilt+3*beat,nod:.22+.15*beat},rightArm:{x:23+17*beat,y:-24,rotation:reach*beat},leftArm:{rotation:-7*beat},mouth:{expression:done?'open':'smile'}});
 const hand=p.rightArm?.point,x=hand?147+.31*hand.x:412,y=hand?8+.31*hand.y:275;
 c.restore();
 box(c,178,313,366,45,14,'#b37b58');box(c,168,300,386,23,8,'#e8b785');
 c.save();c.translate(x,y);c.rotate(beat*(id==='garden'?.6:.2));
 const propScale=id==='painter'?1.6:id==='garden'?1.42:1.5;
 c.scale(propScale,propScale);
 if(id==='garden'){
  box(c,-15,-8,35,23,5,color);c.strokeStyle='#477e8c';c.lineWidth=4;c.beginPath();c.arc(-13,3,8,Math.PI/2,1.5*Math.PI);c.stroke();c.beginPath();c.moveTo(17,10);c.lineTo(34,-1);c.stroke();
 }else if(id==='painter'){
  box(c,-2,-17,6,30,2,'#946044');box(c,-3,-20,8,9,2,color);
 }else{
  box(c,-17,-9,35,22,4,color);box(c,-11,-5,22,3,1,'#fff1d0');
  if(id==='music')for(let i=-12;i<=12;i+=8)box(c,i,0,2,10,1,'#5f866b');
  if(id==='craft'){c.fillStyle='#d39472';c.beginPath();c.moveTo(-6,-10);c.lineTo(0,-21);c.lineTo(7,-10);c.fill()}
 }
 c.restore();
 if(id==='garden'){
  box(c,480,297,45,29,6,'#c88968');c.fillStyle='#76a859';c.beginPath();c.ellipse(503,287,14,20,-.3,0,Math.PI*2);c.fill();
  if(beat>0){c.fillStyle='#68abe0';for(let i=0;i<5;i++){c.beginPath();c.ellipse(x+36+i*8,y+13+i*i*.75,2,4,.25,0,Math.PI*2);c.fill()}}
 }else{
  box(c,436,289,88,22,5,'#fff3d4');
  if(id==='music'){c.font='25px sans-serif';c.fillStyle='#607b66';c.fillText('♪',x+33,y-43-17*beat)}
  if(id==='painter'){c.strokeStyle='#cf7791';c.beginPath();c.ellipse(480,297,17,7,0,0,Math.PI*(1+Math.max(0,beat)));c.stroke()}
 }
 if(done){c.fillStyle='#6b4b32';c.font='21px sans-serif';c.fillText('工作完成啦！',360,391)}
}

