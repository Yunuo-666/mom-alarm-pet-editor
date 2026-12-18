import {stages,H} from './stages.js?v=7';
export const shell=new Image();shell.src='egg.png';
const size=stages.egg.duration;
const smooth=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
const split='M -365 15 L -256 -3 -200 39 -138 -32 -72 11 -4 -54 65 25 127 -20 196 41 257 -21 366 5';
const top=new Path2D(split+' V-460 H-365Z'),base=new Path2D(split+' V460 H-365Z');
const branches=['M -4 -54 L 27 -121 4 -143 24 -184','M -72 11 L -98 69 -61 101 -79 154','M 127 -20 L 118 -85 153 -120','M -138 -32 L -173 -100 -163 -139'];
const seam=new Path2D(split);
function oval(c,x,y,a,b,color){
 c.fillStyle=color;c.beginPath();c.ellipse(x,y,a,b,0,0,Math.PI*2);c.fill()
}
function nest(c){
 oval(c,0,367,420,66,'#72553426');
 oval(c,0,329,413,84,'#a57547');
 oval(c,0,319,405,77,'#f8c981');
 oval(c,0,303,363,66,'#c8945c');
 for(let i=0;i<9;i++){
  c.save();c.translate((i-4)*74,374-3*(i-4)**2);c.rotate((i%2?1:-1)*.29);
  oval(c,0,0,57,18,i%2?'#fce09e':'#efb56c');c.restore()
 }
}
function blanket(c){
 const p=new Path2D('M-288 77Q-158 140 14 107T289 71Q332 310 165 353Q0 388 -171 348Q-340 293 -288 77Z');
 const grad=c.createLinearGradient(0,95,0,370);grad.addColorStop(0,'#ffdfa5');grad.addColorStop(1,'#f39a77');
 c.fillStyle=grad;c.lineWidth=8;c.strokeStyle='#c27b53';c.fill(p);c.stroke(p);
 c.save();c.clip(p);
 for(let y=152;y<380;y+=72)for(let x=-300;x<320;x+=80)oval(c,x+(y%144<50?35:0),y,11,11,'#fff2cb');
 c.strokeStyle='#fff0ce';c.lineWidth=40;c.stroke(new Path2D('M-304 90Q-158 165 14 133T306 90'));c.restore()
}
export function hatchFrame(c,s,anim,dt,quiet,showPet){
 const e=s.egg;
 anim.time+=dt;
 const t=anim.time,a=t-anim.touch,p=1-e.remaining/size;
 const h=anim.open?anim.elapsed:0;
 const wave=Math.sin(Math.PI*Math.min(1,a/1470)),w=Math.sin(t/128);
 const bump=smooth(h/1850)*(1-smooth((h-1910)/430));
 const lift=smooth((h-1850)/1380),exit=smooth((h-3500)/1530),pop=smooth((h-2140)/960);
 const pulse=quiet?.32:1;
 if(t>anim.next){anim.next=t+(5200+Math.random()*4800)*(1-.66*p)/pulse;anim.nudge=t}
 const u=Math.min(1,(t-anim.nudge)/1250);
 const sway=Math.sin(u*4*Math.PI)*Math.sin(u*Math.PI)*(.025+.088*p)*pulse;
 const rotation=(sway+wave*[.065,.08,.24,.035][anim.act]*w+bump*.14*Math.sin(h/61))*(1-lift);
 const bounce=(anim.act===1?58:16)*wave*Math.abs(w)+bump*36*Math.abs(Math.sin(h/79));
 c.save();c.translate(654,618);c.globalAlpha=1-smooth((exit-.22)/.75);nest(c);c.restore();
 function piece(upper){
  if(upper&&lift>=1||!upper&&exit>=1)return;
  c.save();c.translate(654,618-bounce);
  c.translate(0,306);c.rotate(rotation);c.translate(0,-306);
  c.translate(upper?lift*160:0,upper?-lift*615:exit*370);
  if(upper)c.rotate(lift*.55);
  c.globalAlpha=upper?1-lift**3:1-smooth((exit-.22)/.75);
  if(lift)c.clip(upper?top:base);
  c.drawImage(shell,-646,-440,1292,1140);
  c.strokeStyle='#73865b';c.lineWidth=8;c.lineCap='round';c.lineJoin='round';
  for(let i=0;i<branches.length;i++)if(p>=[.72,.88,.967,.99][i]||h>600)c.stroke(new Path2D(branches[i]));
  if(h>480){
   c.save();c.beginPath();const width=395*smooth((h-480)/1280);c.rect(-width,-96,width*2,180);c.clip();c.beginPath();c.rect(-286,-100,572,195);c.clip();c.stroke(seam);c.restore()
  }
  if(!upper&&e.cover&&h<1600){c.globalAlpha*=1-smooth((h-480)/1100);blanket(c)}
  c.restore()
 }
 if(lift){
  piece(true);
  c.save();
  const z=.42+.17*pop+.41*exit+.036*Math.sin(exit*Math.PI);
  c.beginPath();c.rect(0,0,1350,762+425*exit);c.clip();
  c.translate(654,1042+34*(1-pop)-239*pop*(1-exit)-64*Math.sin(exit*Math.PI));c.scale(z,z);c.translate(-654,-1042);
  c.globalAlpha=smooth((h-1940)/360);showPet(h);c.restore()
 }
 piece(false);
 if(!anim.open&&wave>0||h>1950&&h<5210){
  const f=h?(h-1950)/3260:a/1470;
  for(let i=0;i<(h?9:4);i++){
   c.save();c.globalAlpha=Math.sin(Math.PI*f);c.translate(654+(i%2?1:-1)*(234+f*170+36*Math.sin(i)),610-(i*127%334)-210*f);
   c.scale(1+i%3*.23,1+i%3*.23);c.fillStyle=i%2?'#ff927e':'#ffbb49';
   c.fill(new Path2D(i%3?'M0 -29Q3 -4 22 0Q3 4 0 29Q-3 4 -22 0Q-3 -4 0 -29':'M0 21C-53 -10 -14 -43 0 -17C14 -43 53 -10 0 21'));c.restore()
  }
 }
}
export function shellText(e){
 const n=Math.ceil(e.remaining/60000);
 return n?'还要 '+(n>=60?Math.floor(n/60)+' 小时 ':'')+(n%60?n%60+' 分钟':''):'准备好啦，点一下见面吧'
}
