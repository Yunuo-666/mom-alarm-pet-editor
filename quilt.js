import {defaultQuilt,quiltMotifs,quiltStyles} from './quilt-style.js?v=16.1';

export const quiltTravel=220;
const motifs=Object.fromEntries(Object.entries(quiltMotifs).map(([key,path])=>[key,new Path2D(path)]));
const print=[[.24,.31,.67],[.49,.21,.68],[.74,.29,.63],[.35,.57,.74],[.62,.52,.65],[.82,.67,.72],[.18,.76,.52],[.52,.82,.62]];

// u follows the bound top edge and v runs down the blanket to the foot of the pad.
export function drawQuilt(c,open,fit=1,lift=0,id=defaultQuilt){
 const {colors:[light,cloth,shade,seam,pattern],pattern:motif}=quiltStyles[id]??quiltStyles[defaultQuilt];
 const point=(u,v)=>{
  const fall=1-v;
  const neck=810+92*(1-u)**3+37*u*u-12*Math.sin(u*Math.PI)-lift*.75;
  const foot=1055+15*Math.sin(Math.PI*u);
  const x=720+u*443+v*(-42+u*92);
  const covered=neck+(foot-neck)*v;
  const folded=987+v*91+10*Math.sin(u*2.7*Math.PI+v*3);
  return [895+(x-895)*fit+open*(u-.42)*31,
   1064+((covered*(1-open)+folded*open)-1064)*fit+open*fall*Math.sin(u*Math.PI)*6];
 };
 const shape=new Path2D(),binding=new Path2D(),roll=new Path2D(),folds=new Path2D();
 const move=(path,u,v)=>path.moveTo(...point(u,v));
 const curve=(path,a,b,d,e,f,g)=>path.bezierCurveTo(...point(a,b),...point(d,e),...point(f,g));
 move(shape,.04,.17);curve(shape,.04,.04,.08,.01,.16,.015);
 curve(shape,.35,-.018,.66,-.014,.88,.021);curve(shape,.975,.023,.985,.12,.993,.22);
 curve(shape,1.008,.43,1.019,.70,.994,.85);curve(shape,.981,.95,.953,1,.893,1.006);
 curve(shape,.65,1.026,.38,1.032,.109,.993);curve(shape,.023,.978,.004,.89,.009,.77);
 curve(shape,.019,.53,.018,.32,.04,.17);shape.closePath();
 move(binding,.056,.22);curve(binding,.040,.095,.11,.055,.17,.056);
 curve(binding,.39,.029,.65,.034,.88,.068);curve(binding,.949,.077,.96,.162,.963,.24);
 curve(binding,.977,.53,.987,.8,.934,.921);curve(binding,.86,1.014,.265,.968,.12,.948);
 curve(binding,.035,.921,.035,.8,.037,.69);curve(binding,.04,.53,.043,.31,.056,.22);
 binding.closePath();
 move(roll,.05,.33);curve(roll,.28,.22,.49,.37,.64,.32);curve(roll,.8,.25,.91,.26,.976,.38);
 move(folds,.17,.17);curve(folds,.115,.35,.15,.59,.113,.81);
 move(folds,.47,.25);curve(folds,.55,.48,.39,.7,.424,.94);
 move(folds,.79,.19);curve(folds,.85,.42,.88,.56,.86,.82);
 c.save();c.lineCap='round';c.lineJoin='round';
 c.save();c.translate(0,12);c.fillStyle='#54403538';c.shadowColor='#4f382f6b';c.shadowBlur=17;c.fill(shape);c.restore();
 const gradient=c.createLinearGradient(830,810+open*168,930,1092);
 gradient.addColorStop(0,light);gradient.addColorStop(.39,cloth);gradient.addColorStop(1,shade);
 c.fillStyle=gradient;c.fill(shape);c.strokeStyle=seam;c.lineWidth=4;c.stroke(shape);
 c.save();c.clip(shape);
 c.strokeStyle=light;c.lineWidth=13;c.globalAlpha=.6;c.stroke(binding);
 c.strokeStyle=seam;c.lineWidth=2;c.globalAlpha=.55;c.setLineDash([5,6]);c.stroke(binding);c.setLineDash([]);
 c.globalAlpha=.22;c.lineWidth=18;c.stroke(folds);
 c.save();c.translate(-4,-2);c.globalAlpha=.27;c.strokeStyle=light;c.lineWidth=7;c.stroke(folds);c.restore();
 c.globalAlpha=.76;
 for(const [u,v,r] of print){
  c.save();c.translate(...point(u,v));c.rotate((u-.5)*.37+open*.24);c.scale(r*fit,r*fit*(1-.47*open));
  c.fillStyle=pattern;c.fill(motifs[motif],'evenodd');c.restore();
 }
 if(open>.04){
  c.globalAlpha=open*.54;c.strokeStyle=shade;c.lineWidth=13;c.stroke(roll);
  c.translate(0,-6);c.globalAlpha=open*.72;c.strokeStyle=light;c.lineWidth=8;c.stroke(roll);
 }
 c.restore();c.restore();
 return shape;
}
