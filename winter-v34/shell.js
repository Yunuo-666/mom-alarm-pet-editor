import {stages,H} from './stages.js?v=16.1';
export const shell=new Image();shell.src='egg.png';
const size=stages.egg.duration;
const smooth=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
const split='M -365 15 L -256 -3 -200 39 -138 -32 -72 11 -4 -54 65 25 127 -20 196 41 257 -21 366 5';
const top=new Path2D(split+' V-460 H-365Z'),base=new Path2D(split+' V460 H-365Z');
const branches=['M -4 -54 L 27 -121 4 -143 24 -184','M -72 11 L -98 69 -61 101 -79 154','M 127 -20 L 118 -85 153 -120','M -138 -32 L -173 -100 -163 -139'];
const seam=new Path2D(split);
const cracks=branches.map(d=>new Path2D(d));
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
 const hem='M-333 14C-315 -66 -203 8 -98 28Q0 48 86 18C202 -21 317 -67 337 15';
 const p=new Path2D(hem+'C406 297 302 370 84 387Q-111 407 -257 345Q-401 287 -333 14Z');
 const grad=c.createLinearGradient(0,0,0,390);
 for(const [pos,color] of [[0,'#ef9368'],[.35,'#ffdc9f'],[.8,'#ffb587'],[1,'#e58b74']])grad.addColorStop(pos,color);
 c.fillStyle=grad;c.lineWidth=8;c.strokeStyle='#b87950';c.fill(p);c.stroke(p);
 c.save();c.clip(p);
 for(let y=103;y<390;y+=74)for(let x=-352;x<368;x+=92)oval(c,x+(y%148<70?43:0),y,12,12,'#fff5d7');
 c.lineCap='round';
 for(const [d,width,color] of [['M-330 110Q-312 299 -198 322M335 116Q309 277 225 324',20,'#df83694d'],['M-335 30Q-96 147 317 20',48,'#d284554d'],['M-343 -5C-170 1 -105 153 340 4',5,'#bd794e88']]){
  c.strokeStyle=color;c.lineWidth=width;c.stroke(new Path2D(d))
 }
 c.restore();
 const cuff=new Path2D(hem+'Q356 86 294 78C86 99 16 210 -294 85Q-359 68 -333 14Z');
 c.fillStyle='#fff0ce';c.fill(cuff);c.strokeStyle='#c78756';c.lineWidth=7;c.stroke(cuff);
 c.fillStyle='#ef836b';c.fill(new Path2D('M0 117C-64 75 -19 48 0 76C20 47 62 76 0 117'))
}
export function hatchFrame(c,s,anim,dt,quiet,showPet){
 const e=s.egg;
 anim.time+=dt;
 const t=anim.time,a=t-anim.touch,p=1-e.remaining/size;
 const h=anim.open?anim.elapsed:0;
 const wave=Math.sin(Math.PI*Math.min(1,a/1470)),w=Math.sin(t/128);
 const ramp=(at,len)=>smooth((h-at)/len);
 const bump=.56*Math.sin(Math.PI*ramp(0,830))+.98*Math.sin(Math.PI*ramp(1100,1120));
 const push=ramp(1890,370)-.65*ramp(2260,250);
 const lift=.13*push+.9545*ramp(2560,1210),exit=ramp(5110,1650);
 const pop=.58*ramp(2420,780)-.22*ramp(3200,350)+.64*ramp(3550,720);
 const pulse=(quiet?.32:1)*(e.cover?.45:1);
 if(t>anim.next){anim.next=t+(5200+Math.random()*4800)*(1-.66*p)/pulse;anim.nudge=t}
 const u=Math.min(1,(t-anim.nudge)/1250);
 const sway=(anim.open?0:1)*Math.sin(u*4*Math.PI)*Math.sin(u*Math.PI)*(.025+.088*p)*pulse;
 const target=anim.finger?anim.finger.lean:anim.guideLean||0;
 anim.lean=(anim.lean||0)+(target-(anim.lean||0))*(1-Math.exp(-dt/112));
 const stroke=anim.act===0;
 const motion=stroke&&anim.finger?.moving?0:wave*[.135,.08,.24,.035][anim.act]*w;
 const rotation=((anim.finger?0:sway)+motion+anim.lean+bump*.14*Math.sin(h/(h<1000?91:57)))*(1-lift);
 const bounce=(anim.act===1?31:stroke?7:16)*wave*Math.abs(w)+bump*36*Math.abs(Math.sin(h/79));
 c.save();c.translate(654,618);c.globalAlpha=1-smooth((exit-.22)/.75);nest(c);c.restore();
 function piece(upper){
  if(upper&&lift>=1||!upper&&exit>=1)return;
  c.save();c.translate(654,618-bounce);
  c.translate(0,306);c.rotate(rotation);c.translate(0,-306);
  c.translate(upper?lift*235:0,upper?-lift*615:exit*425);
  if(upper)c.rotate(lift*.79);
  c.globalAlpha=upper?1-lift**3:1-smooth((exit-.22)/.75);
  if(lift)c.clip(upper?top:base);
  c.drawImage(shell,-646,-440,1292,1140);
  c.strokeStyle='#73865b';c.lineWidth=8;c.lineCap='round';c.lineJoin='round';
  for(let i=0;i<branches.length;i++)if(p>=[.72,.88,.967,.99][i]){
   c.lineWidth=7+4*ramp(i*320,590);c.stroke(cracks[i])
  }

  if(h>480){
   c.save();c.beginPath();const width=395*smooth((h-480)/1280);c.rect(-width,-96,width*2,180);c.clip();c.beginPath();c.rect(-286,-100,572,195);c.clip();c.stroke(seam);c.restore()
  }
  if(!upper&&e.cover&&h<1710){
   const fold=ramp(500,1200);
   c.globalAlpha*=1-fold;c.translate(0,fold*190);blanket(c)
  }
  c.restore()
 }
 if(lift){
  // Keep an inner wall behind the crack until the hatchling rises.
  c.save();c.translate(654,618-bounce);
  c.translate(0,306);c.rotate(rotation);c.translate(0,-306);
  c.globalAlpha=1-smooth(exit*2);
  const inner=c.createLinearGradient(0,-144,0,56);
  inner.addColorStop(0,'#fff1bd');inner.addColorStop(1,'#c19758');
  oval(c,0,0,278,147,inner);c.restore();
  piece(true);
  for(let i=0;i<6;i++){
   const q=ramp(2620+i*110,830);
   if(!q||q>=1)continue;
   c.save();c.globalAlpha=1-q*q;c.translate(654+(i%2?1:-1)*(152+q*(200+i*15)),609-260*Math.sin(q*Math.PI)+q*230);
   c.rotate(i+q*5);c.fillStyle='#fff9da';c.strokeStyle='#9aaa68';c.lineWidth=4;
   const chip=new Path2D('M-17 -14L24 -8L5 23Z');c.fill(chip);c.stroke(chip);c.restore()
  }
  c.save();
  const z=.42+.17*pop+.19*exit+.036*Math.sin(exit*Math.PI);
  c.beginPath();c.rect(0,0,1350,762+425*exit);c.clip();
  c.translate(654,1042+14*Math.sin(Math.PI*ramp(6660,380))+34*(1-pop)-239*pop*(1-exit)-64*Math.sin(exit*Math.PI));c.scale(z,z);c.translate(-654,-1042);
  c.globalAlpha=ramp(2650,500);showPet(h);c.restore()
 }
 piece(false);
 if(!anim.open&&wave>0||h>3370&&h<7470){
  const f=h?(h-3370)/4100:a/1470;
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
