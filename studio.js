import {catalog,defaults,validate,getAsset} from './rig.js?v=6';
import {faces,facePath,headProps,loadFaces} from './head.js?v=2';
let grid=false;
function choose(id,key){
 pause();part=id;prop=key;refresh();
}
function expressionPanel(){
 const discrete=prop==='expression';
 $('choices').hidden=!discrete;
 document.querySelector('.adjust').hidden=discrete;
 $('headPanel').hidden=part!=='head';
 $('ease').disabled=discrete;
 if(discrete){
  $('ease').value='step';
  $('choices').replaceChildren(...Object.entries(faces[part]).map(([value,text])=>{
   const b=document.createElement('button');
   const thumb=new Image();thumb.src=value==='open'?getAsset({id:part,variant:part}).path:facePath(part,value);
   b.append(thumb,text);b.dataset.choice=value;
   b.onclick=()=>adjust({expression:value},true);return b
  }))
 }
 for(const id of ['head',...Object.keys(faces)])$(id).setAttribute('aria-pressed',part===id&&(id==='head'||discrete));
 for(const key of ['tilt','nod','shake'])$(key).setAttribute('aria-pressed',prop===key)
}
function extraControls(){
 for(const id of Object.keys(faces))$(id).onclick=()=>choose(id,'expression');
 $('head').onclick=()=>choose('head','tilt');
 for(const key of ['tilt','nod','shake'])$(key).onclick=()=>choose('head',key);
 $('neutral').onclick=()=>adjust(Object.fromEntries(Object.keys(headProps).map(key=>[key,0])),true);
 $('grid').onclick=()=>{grid=!grid;$('grid').setAttribute('aria-pressed',grid);draw()}
}
import {upgrade,attributes,names,props,curves,uid,create,project,parseClip,parseProject,clipType,sample,render} from './timeline2.js?v=2';
const $=id=>document.getElementById(id),store='momalarm-newborn-v06-animation-v2';
const canvas=$('scene'),ctx=canvas.getContext('2d'),images=new Map(),masks=new Map();
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),copy=structuredClone;
const status=msg=>$('notice').textContent=msg;
const base=()=>{
 try{return validate(JSON.parse(localStorage.getItem('momalarm-newborn-v06-rig-v1')))}
 catch{return defaults()}
};
let data,part='root',prop='y',time=0,zoom=1,pan={x:0,y:0},axis=1,auto=false,guides=true,panning=false;
let frame=0,last=0,draft={},clipboard,view,poses,handle,drag,pinch;
const past=[],future=[],pointers=new Map();
const clip=()=>data.clips.find(c=>c.id===data.active);
const ms=()=>clip().loop?Math.round(time)%clip().durationMs:Math.round(time);
const keys=()=>clip().tracks[part][prop]||[];
const current=()=>keys().find(k=>k.ms===ms());
const read=(id,key)=>draft[id]?.[key]??sample(clip(),id,key,time);
const limit=(key,v)=>key==='expression'?v:clamp(v,props[key][2],props[key][3]);
function save(msg='已自动保存'){
 try{localStorage.setItem(store,JSON.stringify(data));status(msg)}
 catch{status('无法本地保存，请立即导出项目');$('result').textContent='存储空间不足，请导出项目'}
}
function pause(){
 cancelAnimationFrame(frame);if(frame)time=Math.round(time);frame=0;$('play').textContent='播放';
}
function snapshot(){return {data:copy(data),time,part,prop}}
function change(action,msg){
 pause();past.push(snapshot());if(past.length>60)past.shift();future.length=0;
 action();draft={};refresh();save(msg);
}
function history(from,to){
 if(!from.length)return;
 pause();to.push(snapshot());({data,time,part,prop}=from.pop());draft={};refresh();save();
}
function leave(){
 if(!Object.keys(draft).length)return true;
 if(!confirm('有尚未记录的试调，放弃试调并继续？'))return false;
 draft={};fields();draw();status('已放弃试调');return true;
}
function write(id,key,value,ease){
 const list=clip().tracks[id][key]??=[];
 if(key==='expression')ease='step';
 else if(!ease&&prop==="expression")ease="smooth";
 const at=ms(),old=list.find(k=>k.ms===at);
 if(old){old.value=value;if(ease)old.ease=ease}
 else list.push({ms:at,value,ease:ease||$('ease').value});
 list.sort((a,b)=>a.ms-b.ms);
}
function record(){
 change(()=>{
  if(Object.keys(draft).length){
   for(const [id,fields] of Object.entries(draft))
    for(const [key,v] of Object.entries(fields))write(id,key,v);
  }else write(part,prop,read(part,prop));
 },'已记录关键帧');
}
function adjust(values,finish){
 pause();
 const entry=draft[part]??={};
 for(const [k,v] of Object.entries(values))entry[k]=limit(k,v);
 if(auto&&finish){record();return}
 fields();draw();status('试调中 · 点「记关键帧」保存当前变化');
}
function seek(t){
 pause();if(!leave()){fields();return}
 time=clamp(Math.round(t),0,clip().durationMs);fields();draw();reveal();
}
function play(now){
 const d=clip().durationMs;
 time+=(now-last)*parseFloat($('speed').value);last=now;
 if(time>=d){
  if(clip().loop)time%=d;
  else{time=d;pause();fields();draw();return}
 }
 fields();draw();if(axis>1)reveal();frame=requestAnimationFrame(play);
}
function reveal(){
 const rail=$('scroll'),x=rail.scrollWidth*time/clip().durationMs;
 if(x<rail.scrollLeft||x>rail.scrollLeft+rail.clientWidth)rail.scrollLeft=x-rail.clientWidth*.4;
}
function point(e){
 const r=canvas.getBoundingClientRect();
 return {x:e.clientX-r.left,y:e.clientY-r.top};
}
function draw(){
 const w=canvas.clientWidth,h=canvas.clientHeight,dpr=frame?Math.min(2,devicePixelRatio||1):devicePixelRatio||1;
 if(!w||!h)return;
 if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr)
 }
 const s=Math.min((w-38)/1312,h/1199)*zoom;
 view=new DOMMatrix().translate((w-38-1312*s)/2+pan.x,(h-1199*s)/2+pan.y).scale(s);
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);ctx.save();
 ctx.transform(s,0,0,s,view.e,view.f);
 poses=render(ctx,clip(),time,images,draft,grid);ctx.restore();handle=null;
 if(!guides||frame)return;
 const pose=poses[part],p=view.transformPoint(pose.point);
 const theta=pose.angle*Math.PI/180;
 const v=pose.parent.transformPoint({x:Math.sin(theta),y:-Math.cos(theta),w:0});
 const len=clamp(95*s,46,90)/Math.hypot(v.x,v.y);
 handle={x:p.x+v.x*len,y:p.y+v.y*len};
 ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(handle.x,handle.y);
 ctx.strokeStyle='#365c48';ctx.lineWidth=1.5;ctx.stroke();
 for(const [pt,r,color] of [[p,5,'#315f49'],[handle,10,'#e69c34']]){
  ctx.beginPath();ctx.arc(pt.x,pt.y,r,0,Math.PI*2);ctx.fillStyle=color;ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();
 }
}
function hit(p){
 for(const l of [...clip().base.layers].reverse()){
  const pose=poses[l.id];if(!l.visible||!pose.layer.opacity)continue;
  const {x,y}=pose.transform.inverse().transformPoint(p),mask=masks.get(l.id);
  if(x>=0&&y>=0&&x<mask.width&&y<mask.height&&mask.data[4*(Math.floor(y)*mask.width+Math.floor(x))+3]>35)return l.id;
 }
}
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const local=(p,parent)=>parent.inverse().transformPoint(view.inverse().transformPoint(p));
function angle(p){
 const v=local(p,drag.parent);
 return Math.atan2(v.y-drag.center.y,v.x-drag.center.x)*180/Math.PI;
}
canvas.onpointerdown=e=>{
 if(e.button!==0)return;pause();draw();canvas.setPointerCapture(e.pointerId);
 const p=point(e);pointers.set(e.pointerId,p);
 if(pointers.size>1){
  pinch={distance:Math.max(1,distance(...pointers.values())),zoom};
  if(drag?.edited&&auto)record();drag=null;return;
 }
 const turn=!panning&&handle&&distance(p,handle)<22;
 const id=panning?null:turn||part==='root'||part==='head'?part:hit(view.inverse().transformPoint(p));
 if(id&&id!==part){part=id;prop='x';refresh()}
 const pose=poses[part],parent=pose.parent;
 drag={p,id,parent,start:local(p,parent),pan:{...pan},turn,center:parent.inverse().transformPoint(pose.point),
   x:read(part,part==='head'?'shiftX':'x'),y:read(part,part==='head'?'shiftY':'y'),rotation:read(part,part==='head'?'tilt':'rotation')};
 if(turn){drag.angle=angle(p);prop=part==='head'?'tilt':'rotation';refresh()}
};
canvas.onpointermove=e=>{
 if(!pointers.has(e.pointerId))return;
 const p=point(e);pointers.set(e.pointerId,p);
 if(pinch){if(pointers.size>=2)zoom=clamp(pinch.zoom*distance(...pointers.values())/pinch.distance,.35,6);draw();return}
 if(!drag||!drag.edited&&distance(p,drag.p)<2)return;
 if(!drag.id){
  pan={x:drag.pan.x+p.x-drag.p.x,y:drag.pan.y+p.y-drag.p.y};draw();return
 }
 drag.edited=true;
 if(drag.turn){
  const next=angle(p);drag.rotation+=(next-drag.angle+540)%360-180;drag.angle=next;
  adjust({[part==='head'?'tilt':'rotation']:drag.rotation},false);
 }else{
  const v=local(p,drag.parent);
  adjust({[part==='head'?'shiftX':'x']:drag.x+v.x-drag.start.x,[part==='head'?'shiftY':'y']:drag.y+v.y-drag.start.y},false)
 }
};
canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>{
 if(!pointers.delete(e.pointerId))return;
 if(drag?.edited&&auto)record();
 drag=null;if(!pointers.size)pinch=null;
};
function options(el,items){el.replaceChildren(...items.map(([value,label])=>new Option(label,value)))}
function fields(){
 const c=clip(),at=ms(),v=read(part,prop),key=current();
 $('key').classList.toggle('active',!!key);
 document.documentElement.style.setProperty('--at',100*time/c.durationMs+'%');
 $('scrub').value=$('time').value=Math.round(time);
 if(prop==='expression'){for(const b of $('choices').children)b.setAttribute('aria-pressed',b.dataset.choice===v)}else{
 $('value').value=Number(v.toFixed(5));
 const range={x:500,y:500,rotation:180,scaleX:3,scaleY:3,opacity:1}[prop]??props[prop][3];
 const slider=$('slider');
 slider.min=Math.min(Math.max(-range,props[prop][2]),v);
 slider.max=Math.max(range,v);slider.step='any';slider.value=v;
 if(key)$('ease').value=key.ease;
 }
 for(const id of ['del','move','copyKey'])$(id).disabled=!key;
 $('paste').disabled=!clipboard||clipboard.prop!==prop||prop==='expression'&&!Object.hasOwn(faces[part],clipboard.value);
 $('discard').disabled=!Object.keys(draft).length;
 document.querySelectorAll('.dot.here').forEach(el=>el.classList.remove('here'));
 document.querySelectorAll('[data-time="'+at+'"]').forEach(el=>el.classList.add('here'));
}
function enableFrameDrag(el,k,container){
 let start,at,wasMoved=false;
 el.onpointerdown=e=>{
  if(e.button!==0||Object.keys(draft).length)return;
  pause();start=e.clientX;at=k.ms;wasMoved=false;el.setPointerCapture(e.pointerId);
 };
 el.onpointermove=e=>{
  if(start==null||Math.abs(e.clientX-start)<4&&!wasMoved)return;
  wasMoved=true;
  at=clamp(k.ms+Math.round((e.clientX-start)*clip().durationMs/container.clientWidth),0,clip().durationMs-Number(clip().loop));
  el.style.left=100*at/clip().durationMs+'%';status('移到 '+at+' 毫秒');
 };
 el.onpointercancel=()=>{start=null;refresh()};
 el.onpointerup=()=>{
  start=null;
  if(!wasMoved)return;
  if(keys().some(other=>other!==k&&other.ms===at)){refresh();status('此处已有帧');return}
  change(()=>{time=k.ms=at;keys().sort((a,b)=>a.ms-b.ms)},'已移动关键帧');
 };
}
function markers(container,id,key){
 container.replaceChildren();
 const c=clip();
 for(const k of c.tracks[id][key]||[]){
  const el=document.createElement('button');
  el.type='button';el.className='dot';el.textContent='◆';el.dataset.time=k.ms;
  el.style.left=100*k.ms/c.durationMs+'%';
  el.setAttribute('aria-label',names[id]+props[key][0]+' '+k.ms+' 毫秒');
  el.onclick=e=>{
   e.stopPropagation();if(!leave())return;
   pause();time=k.ms;part=id;prop=key;refresh();reveal();
  };
  if(container===$('diamonds'))enableFrameDrag(el,k,container);
  container.append(el);
 }
 container.onclick=e=>{
  if(!leave())return;
  const rect=container.getBoundingClientRect();
  part=id;prop=key;seek((e.clientX-rect.left)*c.durationMs/rect.width);refresh()
 };
}
function tracks(){
 const parent=$('tracks');
 for(const id of Object.keys(names)){
  let box=$('track-'+id);
  if(!box){
   box=document.createElement('details');box.id='track-'+id;
   const title=document.createElement('summary');title.textContent=names[id];box.append(title);
   for(const key of attributes(id)){const [label]=props[key];
    const row=document.createElement('div'),btn=document.createElement('button'),line=document.createElement('div');
    row.className='track';btn.textContent=label;line.className='line';
    btn.onclick=()=>{pause();part=id;prop=key;refresh()};
    row.append(btn,line);box.append(row);
   }
   parent.append(box);
  }
  if(id===part)box.open=true;
  [...box.querySelectorAll('.track')].forEach((row,i)=>{
   const key=attributes(id)[i];
   row.firstChild.setAttribute('aria-pressed',part===id&&key===prop);
   markers(row.lastChild,id,key);
  });
 }
}
function ruler(){
 $('strip').style.width=100*axis+'%';
 const steps=4*axis;
 $('ticks').replaceChildren(...Array.from({length:steps+1},(_,i)=>{
  const el=document.createElement('span');el.textContent=+(clip().durationMs*i/(1000*steps)).toFixed(3)+'s';return el
 }));
 reveal();
}
function refresh(){
 const c=clip();
 options($('clips'),data.clips.map(k=>[k.id,k.name]));$('clips').value=c.id;
 $('time').max=$('scrub').max=$('duration').value=c.durationMs;$('loop').checked=c.loop;
 if(!attributes(part).includes(prop))prop=attributes(part)[0];
 if($('ease').disabled&&prop!=='expression')$('ease').value='smooth';
 options($('prop'),attributes(part).map(k=>[k,props[k][0]]));expressionPanel();
 $('part').value=part;$('prop').value=prop;
 $('undo').disabled=!past.length;$('redo').disabled=!future.length;
 tracks();markers($('diamonds'),part,prop);ruler();fields();draw();
}
function eachTrack(fn){for(const track of Object.values(clip().tracks))for(const list of Object.values(track))fn(list)}
function jump(sign){
 const set=new Set();eachTrack(list=>list.forEach(k=>set.add(k.ms)));
 const times=[...set].sort((a,b)=>(a-b)*sign);
 seek(times.find(t=>(t-time)*sign>0)??(sign>0?clip().durationMs:0));
}
function modalName(label,value){
 const result=prompt(label,value)?.trim();
 if(result?.length>60){alert('名称最多 60 字');return}
 return result;
}
function activate(c){
 data.active=c.id;time=0;part='head';prop='tilt';axis=1;
}
function append(c){data.clips.push(c);activate(c)}
function bind(){
 document.querySelector("header a").onclick=e=>{if(!leave())e.preventDefault()};
 document.addEventListener("visibilitychange",()=>{if(document.hidden&&frame){pause();draw();fields()}});
 for(const id of ["time","duration","value","ease","slider","scrub"])$(id).onfocus=pause;
 options($('part'),Object.entries(names));options($('prop'),Object.entries(props).map(([k,[v]])=>[k,v]));
 options($('ease'),Object.entries(curves));$('ease').value='smooth';
 $('part').onchange=()=>{const id=$('part').value;choose(id,faces[id]?'expression':id==='head'?'tilt':Object.hasOwn(headProps,prop)||prop==='expression'?'x':prop)};
 $('prop').onchange=()=>{pause();prop=$('prop').value;refresh()};
 $('scrub').oninput=e=>seek(+e.target.value);
 $('time').onchange=e=>seek(+e.target.value);
 $('duration').onchange=e=>{
  const d=+e.target.value,c=clip();
  let max=0;eachTrack(list=>list.forEach(k=>max=Math.max(max,k.ms)));
  if(!Number.isInteger(d)||d<100||d>600000||d<max+Number(c.loop)||!leave()){
   e.target.value=c.durationMs;status('时长需为 100 至 600000 毫秒且覆盖已有帧');return;
  }
  change(()=>{c.durationMs=d;time=Math.min(time,d)})
 };
 $('loop').onchange=e=>{
  const c=clip();let end=false;
  eachTrack(list=>{if(list.some(k=>k.ms===c.durationMs))end=true});
  if(end||!leave()){e.target.checked=c.loop;status('请先把终点帧移到时长以内');return}
  change(()=>{c.loop=e.target.checked})
 };
 $('home').onclick=$('stop').onclick=()=>seek(0);
 $('prev').onclick=()=>jump(-1);$('next').onclick=()=>jump(1);
 $('play').onclick=()=>{
  if(frame){pause();time=Math.round(time);draw();fields();return}
  if(!leave())return;
  if(time>=clip().durationMs)time=0;
  last=performance.now();$('play').textContent='暂停';frame=requestAnimationFrame(play);
 };
 $('out').onclick=()=>{axis=Math.max(1,axis/2);ruler()};
 $('in').onclick=()=>{axis=Math.min(16,axis*2);ruler()};
 $('guide').onclick=e=>{guides=!guides;e.target.setAttribute('aria-pressed',guides);draw()};
 $('pan').onclick=e=>{panning=!panning;e.target.setAttribute('aria-pressed',panning)};
 $('fit').onclick=()=>{zoom=1;pan={x:0,y:0};draw()};
 $('minus').onclick=()=>{zoom=Math.max(.35,zoom/1.25);draw()};
 $('plus').onclick=()=>{zoom=Math.min(6,zoom*1.25);draw()};
 $('undo').onclick=()=>{if(leave())history(past,future)};
 $('redo').onclick=()=>{if(leave())history(future,past)};
 $('auto').onclick=e=>{
  if(!leave())return;
  auto=!auto;e.target.setAttribute('aria-pressed',auto);e.target.textContent='自动记录'+(auto?'开':'关');fields();draw();status(auto?'调整后立即记录':'先试调，再记关键帧')
 };
 $('value').onchange=e=>{if(Number.isFinite(e.target.valueAsNumber))adjust({[prop]:+e.target.value},true);else fields()};
 $('slider').oninput=e=>adjust({[prop]:+e.target.value},false);
 $('slider').onchange=()=>{if(auto)record()};
 for(const [id,sign] of [['inc',1],['dec',-1]])$(id).onclick=()=>adjust({[prop]:read(part,prop)+sign*props[prop][4]},true);
 $('key').onclick=record;
 $('discard').onclick=()=>{draft={};fields();draw();status('已取消试调')};
 $('ease').onchange=e=>{
  if(current()){
   const ease=e.target.value;
   if(!leave()){fields();return}
   change(()=>{current().ease=ease})
  }
 };
 $('copyKey').onclick=()=>{
  if(!current())return;
  clipboard={prop,...current()};fields();status('已复制当前属性帧，可在同类属性上粘贴');
 };
 $('paste').onclick=()=>{
  if(!clipboard||clipboard.prop!==prop||prop==='expression'&&!Object.hasOwn(faces[part],clipboard.value)||!leave())return;
  if(current()&&!confirm('覆盖此处关键帧？'))return;
  change(()=>write(part,prop,clipboard.value,clipboard.ease));
 };
 $('move').onclick=()=>{
  const key=current();if(!key||!leave())return;
  const input=prompt('移动到第几毫秒？',key.ms);
  if(!input?.trim())return;
  const at=Number(input);
  if(!Number.isInteger(at)||at<0||at>clip().durationMs-Number(clip().loop)||keys().some(k=>k.ms===at)){
   status('时间超出范围或已有关键帧');return
  }
  change(()=>{key.ms=time=at;keys().sort((a,b)=>a.ms-b.ms)})
 };
 $('del').onclick=()=>{if(current()&&leave())change(()=>keys().splice(keys().indexOf(current()),1))};
 $('clips').onchange=e=>{
  if(!leave()){refresh();return}
  pause();activate(data.clips.find(c=>c.id===e.target.value));refresh();save('已切换动画');
 };
 $('add').onclick=()=>{
  pause();if(!leave())return;
  const title=modalName('新动画名称','动画 '+(data.clips.length+1));
  if(title)change(()=>append(create(title,base())),'已从当前静态拼装新建');
 };
 $('manage').onclick=()=>{
  pause();if(!leave())return;$('manual').hidden=$('select').hidden=true;$('result').textContent=clip().name;
  $('library').showModal()
 };
 $('rename').onclick=()=>{
  const title=modalName('重命名',clip().name);
  if(title&&leave()){change(()=>{clip().name=title});$('result').textContent=title}
 };
 $('duplicate').onclick=()=>{
  if(!leave())return;
  change(()=>append({...copy(clip()),id:uid(),name:clip().name.slice(0,56)+' 副本'}));$('library').close()
 };
 $('remove').onclick=()=>{
  if(!confirm('确定删除「'+clip().name+'」？')||!leave())return;
  change(()=>{
   data.clips.splice(data.clips.indexOf(clip()),1);
   if(!data.clips.length)data.clips.push(create('我的动画',base()));
   activate(data.clips[0])
  });$('library').close()
 };
}
function files(){
 const select=()=>{$('manual').focus();$('manual').select()};
 $('select').onclick=select;
 for(const [id,whole] of [['one',false],['all',true],['copyOne',false],['copyAll',true]]){
  $(id).onclick=async()=>{
   const text=JSON.stringify(whole?data:clip(),null,2);
   if(id.startsWith('copy')){
    try{await navigator.clipboard.writeText(text);$('result').textContent='JSON 已复制'}
    catch{$('manual').value=text;$('manual').hidden=$('select').hidden=false;select();$('result').textContent='请全选后手动复制'}
   }else{
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:'application/json'}));
    a.download=(whole?'动画项目':clip().name)+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)
   }
  }
 }
 $('import').onclick=()=>$('file').click();
 $('file').onchange=async e=>{
  const file=e.target.files[0];e.target.value='';if(!file)return;
  try{
   const raw=JSON.parse(await file.text());
   if(raw.type===clipType){
    const c=parseClip(raw);
    if(!leave())return;
    if(data.clips.some(old=>old.id===c.id))c.id=uid();
    change(()=>append(c),'已导入独立动画')
   }else{
    const p=parseProject(raw);
    if(!confirm('用导入项目替换全部动画？建议先导出现有项目。')||!leave())return;
    change(()=>{data=p;activate(clip())},'已恢复动画项目')
   }
   $('library').close();
  }catch(err){$('result').textContent='导入失败 · '+err.message}
 };
}
async function start(){
 await Promise.all(Object.keys(catalog).map(async id=>{
  const path=getAsset({id,variant:id}).path,img=new Image();
  img.src=path;await img.decode();images.set(path,img);
  const scratch=document.createElement('canvas');scratch.width=img.width;scratch.height=img.height;
  const g=scratch.getContext('2d');g.drawImage(img,0,0);masks.set(id,g.getImageData(0,0,img.width,img.height));
 }));
 let raw;
 try{raw=localStorage.getItem(store)}catch{}
 if(raw)data=parseProject(JSON.parse(raw));
 else{
  let previous;try{previous=localStorage.getItem('momalarm-newborn-v06-animation-v1')}catch{}
  if(previous){try{data=upgrade(parseProject(JSON.parse(previous)),base())}catch{status('旧版项目无法读取，原记录已保留')}}
  data??=project(base());
 }
 await loadFaces(images);extraControls();part='head';prop='tilt';
 bind();files();refresh();save('动画已就绪 · 时间单位为毫秒');
 new ResizeObserver(draw).observe(canvas);
}
start().catch(err=>status('无法加载 · '+err.message));
