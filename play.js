import {catalog,getAsset,defaults} from './rig.js?v=6';
import {loadFaces} from './head.js?v=2';
import {render} from './timeline2.js?v=2';
import {Pet} from './behavior.js?v=3';

const $=id=>document.getElementById(id);
const canvas=$('pet'),ctx=canvas.getContext('2d'),images=new Map();
const buttons=[...document.querySelectorAll('[data-action]')];
const garden=$('garden'),mood=$('mood'),spark=$('spark');
let pet,poses,frame,previous,scale,x0,y0,food;
function ui(){
 if(mood.textContent!==pet.mood){
  mood.textContent=pet.mood;
  $('bubble').animate([{scale:'.94'},{scale:'1'}],{duration:185,easing:'ease-out'});
 }
 if(garden.dataset.state!==pet.state){
  garden.dataset.state=pet.state;
  for(const btn of buttons){
   btn.disabled=pet.busy;
   btn.classList.toggle('chosen',pet.busy&&btn.dataset.action===pet.event.action)
  }
 }
}
function draw(dt){
 const width=canvas.clientWidth,height=canvas.clientHeight,dpr=Math.min(2,window.devicePixelRatio||1);
 if(!width||!height)return;
 const w=Math.round(width*dpr),h=Math.round(height*dpr);
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 scale=Math.min(width/1000,height/1165);
 x0=width/2-654*scale;y0=height*.88-1030*scale;
 if(y0+70*scale<0)y0=-70*scale;
 ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,w,h);
 ctx.setTransform(dpr*scale,0,0,dpr*scale,x0*dpr,y0*dpr);
 poses=render(ctx,pet.rest,0,images,pet.advance(dt));
 if(food){
  const t=Math.min(1,(pet.time-pet.event.at)*pet.event.speed/592);
  if(t===1){food.remove();food=null}
  else{
   const r=buttons[2].querySelector("svg").getBoundingClientRect(),g=garden.getBoundingClientRect();
   const target=poses.mouth.point;
   // Ease toward the moving mouth, then stay centered for the final bite.
   const u=Math.min(1,t/.88),remaining=(1-u)**2;
   const x=(r.left+r.width/2-g.left)*remaining+(x0+target.x*scale)*(1-remaining)+28*4*u*remaining;
   const y=(r.top+r.height/2-g.top)*remaining+(canvas.offsetTop+y0+target.y*scale)*(1-remaining);
   const bite=Math.max(0,(t-.61)/.39),size=1-bite*bite*(3-2*bite);
   food.style.transform="translate("+x+"px,"+y+"px) rotate("+remaining*28+"deg) scale("+size+")"
  }
 }
 ui()
}
function tick(now){
 if(document.hidden)return;
 const elapsed=now-previous;
 if(elapsed>=1000/35){
  draw(Math.min(120,elapsed));previous=now
 }
 frame=requestAnimationFrame(tick)
}
function playback(){
 cancelAnimationFrame(frame);previous=performance.now();
 if(!document.hidden)frame=requestAnimationFrame(tick)
}
function feedback(action){
 const pt=poses[action==='feed'?'mouth':'head'].point;
 const x=x0+pt.x*scale,y=canvas.offsetTop+y0+pt.y*scale;
 if(action==='feed'){
  food=buttons[2].querySelector("svg").cloneNode(true);food.id="berry";garden.append(food);
  Object.assign(food.style,{position:"absolute",pointerEvents:"none",width:"80px",height:"72px",left:"-40px",top:"-36px"});
  draw(0);return
 }
 spark.textContent=action==='pet'?'♥':'!';
 const left=Math.min(canvas.clientWidth-42,x+scale*342);
 Object.assign(spark.style,{left:left+'px',top:Math.max(30,y-scale*398)+'px',color:action==='pet'?'#ef786e':'#cc8432'});
 spark.animate([{opacity:0,transform:'scale(.35)'},{opacity:1,transform:'translateY(-10px) rotate(12deg)',offset:.26},
  {opacity:0,transform:'translateY(-42px) scale(.9)'}],{duration:960,easing:'ease-out'})
}
function interact(action){
 if(!pet.start(action))return;
 ui();feedback(action)
}
function touch(e){
 if(!poses||pet.busy)return;
 const r=canvas.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
 // Read the displayed silhouette only on a tap, excluding the translucent shadow.
 if(ctx.getImageData(Math.floor(x*canvas.width/r.width),Math.floor(y*canvas.height/r.height),1,1).data[3]<130)return;
 const world={x:(x-x0)/scale,y:(y-y0)/scale};
 const face=poses.leftEye.parent.inverse().transformPoint(world);
 interact(face.y<536?'pet':'poke')
}
function reset(){
 food?.remove();food=null;spark.getAnimations().forEach(a=>a.cancel());
 pet=new Pet(defaults());draw(0);playback()
}
async function start(){
 await Promise.all([loadFaces(images),...Object.keys(catalog).map(async id=>{
  const path=getAsset({id,variant:id}).path,img=new Image();
  img.src=path;await img.decode();images.set(path,img)
 })]);
 reset();
 buttons.forEach(btn=>btn.onclick=()=>interact(btn.dataset.action));
 canvas.onclick=touch;
 $('reset').onclick=reset;
 document.addEventListener('visibilitychange',playback);
 new ResizeObserver(()=>draw(0)).observe(canvas)
}
start().catch(()=>{mood.textContent='加载失败，点此重试';$('bubble').onclick=()=>location.reload();$('reset').onclick=()=>location.reload()})
