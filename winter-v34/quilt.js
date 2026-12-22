import {defaultQuilt,quiltMotifs,quiltStyles} from './quilt-style.js?v=16.1';

// Restore the drape and hem from the original V0.16 quilt (a2f41ee).
export const quiltTravel=250;
const motifs=Object.fromEntries(Object.entries(quiltMotifs).map(([key,path])=>[key,new Path2D(path)]));

export function drawQuilt(c,open,fit=1,lift=0,id=defaultQuilt){
 const shape=new Path2D(),edge=new Path2D(),folds=new Path2D();
 const {colors:[light,body,shade,outline,pattern],pattern:motif}=quiltStyles[id]??quiltStyles[defaultQuilt];
 const thread=outline;
 const point=(x,y)=>{
  const across=(x-500)/670;
  const depth=Math.max(0,Math.min(1,(1052-y)/398));
  // The lower edge stays on the pad as the upper edge slides and gathers into folds.
  return [710+(x-710)*fit+open*across*22,
   1050+(y-1050)*fit+open*(34+depth*338)+Math.sin(across*Math.PI*3)*open*depth*23-lift*depth];
 };
 const move=(path,x,y)=>path.moveTo(...point(x,y));
 const curve=(path,x1,y1,x2,y2,x,y)=>path.bezierCurveTo(...point(x1,y1),...point(x2,y2),...point(x,y));
 const hem=path=>{
  move(path,440,1000);
  curve(path,515,952,648,969,699,911);
  curve(path,747,860,749,723,821,670);
  curve(path,905,601,1020,657,1106,728);
  curve(path,1168,780,1186,874,1196,951);
 };
 hem(shape);
 curve(shape,1226,994,1184,1056,1137,1064);
 curve(shape,1068,1094,1017,1067,961,1075);
 curve(shape,856,1094,832,1069,766,1081);
 curve(shape,644,1090,612,1068,550,1076);
 curve(shape,484,1085,414,1053,440,1000);shape.closePath();
 c.save();c.lineJoin='round';c.lineCap='round';
 const gradient=c.createLinearGradient(795,680+open*270,860,1086);
 gradient.addColorStop(0,light);gradient.addColorStop(.46,body);gradient.addColorStop(1,shade);
 c.fillStyle=gradient;c.fill(shape);
 c.save();c.clip(shape);
 c.strokeStyle='#fff0d0';c.lineWidth=33;c.stroke(shape);
 c.strokeStyle=thread;c.lineWidth=2.5;c.setLineDash([4,7]);
 c.stroke(shape);c.setLineDash([]);
 hem(edge);
 if(id==='quiltPink'){
 c.lineCap='round';c.strokeStyle='#fff3db';c.lineWidth=52;c.setLineDash([1,29]);c.stroke(edge);c.setLineDash([]);
 }
 c.strokeStyle='#fff5dd';c.lineWidth=32;c.stroke(edge);
 c.strokeStyle='#e8cdaa';c.lineWidth=3;c.stroke(edge);
 move(folds,832,715);curve(folds,811,794,850,928,786,1026);
 move(folds,951,727);curve(folds,1090,839,996,921,1033,1031);
 move(folds,1127,832);curve(folds,1110,903,1174,920,1159,1007);
 move(folds,670,976);curve(folds,635,994,600,1000,540,1007);
 c.strokeStyle=outline;c.globalAlpha=.23;c.lineWidth=16;c.stroke(folds);
 c.translate(-5,-3);c.strokeStyle='#fffde8';c.globalAlpha=.44;c.lineWidth=7;c.stroke(folds);
 c.restore();
 c.save();c.clip(shape);
 for(const [x,y,r] of [[827,805,.84],[929,760,.62],[900,900,1.13],[1064,852,.75],[1001,969,.63],[706,1017,.66],[1130,1005,.51]]){
  c.save();c.translate(...point(x,y));c.rotate(.19+x*.001+open*.6);c.scale(r*fit,r*fit*(1-.67*open));
  c.fillStyle=pattern;c.fill(motifs[motif],'evenodd');c.restore();
 }
 c.restore();
 c.lineWidth=6;c.strokeStyle=outline;c.stroke(shape);c.restore();
 return shape;
}
