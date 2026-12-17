import { canvasSize as size, catalog, defaults, getAsset, matrix, movePivot, placement,
  swapVariant, validate, drawRig, reference, legacy } from './rig.js?v=6';

const $ = id => document.getElementById(id);
const view = $('view'), ctx = view.getContext('2d');
const version=legacy?'05':'06',label=legacy?'V0.5':'V0.6';
const storageKey='momalarm-newborn-v'+version+'-rig-v1';
import {pose,limits} from './motion.js?v=6';
let phase=0,playing=false,last=0,frame;
const preview=()=>phase?pose(state,$('part').value,phase,+$('amount').value/100):state;
function tick(now){
  phase=(phase+Math.min(80,now-last)*Math.PI/1600*Number($('speed').value))%(2*Math.PI);
  last=now;draw();frame=requestAnimationFrame(tick);
}
function stop(){
  cancelAnimationFrame(frame);playing=false;phase=0;
  $('play').textContent='播放测试';draw();
}
function motionControls(){
  $('version').value=version;
  $('version').onchange=()=>location.replace($('version').value==='05'?'?v=05':'?v=06');
  const update=()=>{
    const degrees=limits[$('part').value];
    $('am').textContent=$('amount').value+'%'+(degrees?' · ±'+Number((degrees*$('amount').value/100).toFixed(1))+'°':'');
    $('sp').textContent=$('speed').value+'×';draw();
  };
  $('speed').oninput=$('amount').oninput=update;
  $('part').onchange=()=>{
    selected=$('part').value==='all'?'body':$('part').value;
    if(['solo','reference','compare'].includes(mode))setMode('rig');
    update();sync();
  };
  $('play').onclick=()=>{
    playing=!playing;
    if(playing){
      if(mode==='reference'||mode==='compare')setMode('rig');
      last=performance.now();frame=requestAnimationFrame(tick);
    }else cancelAnimationFrame(frame);
    $('play').textContent=playing?'暂停':'继续';
  };
  $('rest').onclick=()=>{stop();status('已回到静态姿态');};
  update();
}
const images = new Map(), alpha = new Map(), past = [], future = [];
let state = defaults(), selected = 'body', mode = 'compare', zoom = 1, offset = {x:0,y:0};
let ready = false, drag, gesture, layout = [];
const current = () => state.layers.find(layer => layer.id === selected);
const copy = data => structuredClone(data);
const status = text => { $('status').textContent = text; };
const json = () => JSON.stringify(state, null, 2);
const definitions = [
  ['x','位置 X',-1312,2624,1],['y','位置 Y',-1199,2398,1],['rotation','旋转 °',-180,180,.5],
  ['uniform','等比',.05,5,.01],['scaleX','缩放 X',.05,5,.01],['scaleY','缩放 Y',.05,5,.01],
  ['pivotX','中心 X',-100,legacy?650:1000,1],['pivotY','中心 Y',-100,legacy?650:1000,1],['opacity','不透明度',0,1,.01],
];

function remember() {
  past.push(copy(state));
  if (past.length > 100) past.shift();
  future.length = 0;
}
function persist(message = '已自动保存') {
  try { localStorage.setItem(storageKey,json()); status(message); }
  catch { status('自动保存不可用，请导出 JSON。'); }
}
function edit(action, message) {
  remember();
  action();
  sync();
  persist(message);
}
function step(from,to) {
  if (!from.length) return;
  to.push(copy(state));
  state = from.pop();
  sync();
  persist();
}

function draw() {
  if (!ready) return;
  const {width,height} = view.getBoundingClientRect();
  if (!width || !height) return;
  const dpr = devicePixelRatio || 1;
  if (view.width !== Math.round(width*dpr) || view.height !== Math.round(height*dpr)) {
    view.width = Math.round(width*dpr);
    view.height = Math.round(height*dpr);
  }
  ctx.setTransform(dpr,0,0,dpr,0,0);
  ctx.clearRect(0,0,width,height);
  const panes = mode === 'compare' ? 2 : 1;
  const cell = width/panes;
  const s = Math.min((cell-16)/size.width,(height-16)/size.height)*zoom;
  layout = [];
  for (let i=0;i<panes;i++) {
    const x = i*cell+(cell-size.width*s)/2+offset.x;
    const y = (height-size.height*s)/2+offset.y;
    const refOnly = mode==='reference' || (panes===2 && i===0);
    layout.push({ x,y,s,left:i*cell,right:(i+1)*cell,refOnly });
    ctx.save();
    ctx.beginPath();
    ctx.rect(i*cell,0,cell,height);
    ctx.clip();
    ctx.translate(x,y);
    ctx.scale(s,s);
    if (refOnly) ctx.drawImage(images.get(reference),0,0);
    else {
      drawRig(ctx,preview(),images);
      if (mode==='overlay') {
        ctx.globalAlpha = Number($('blend').value);
        ctx.drawImage(images.get(reference),0,0);
        ctx.globalAlpha = 1;
      }
      const layer = current();
      if ($('show-pivot').checked && mode!=='solo' && layer.visible) {
        ctx.translate(layer.x,layer.y);
        const r = 8/s;
        ctx.beginPath();
        ctx.moveTo(-r,0);ctx.lineTo(r,0);ctx.moveTo(0,-r);ctx.lineTo(0,r);
        ctx.lineWidth = 4/s;ctx.strokeStyle = 'white';ctx.stroke();
        ctx.lineWidth = 2/s;ctx.strokeStyle = '#206248';ctx.stroke();
      }
    }
    ctx.restore();
  }
  if (panes===2) {
    ctx.fillStyle = '#9eaea4';
    ctx.fillRect(cell,0,1,height);
  }
}

function button(label, action, attributes = {}) {
  const node = document.createElement('button');
  node.textContent = label;
  node.onclick = action;
  for (const [name,value] of Object.entries(attributes)) node.setAttribute(name,value);
  return node;
}
function renderLayers() {
  const panel = $('layers');
  panel.replaceChildren();
  for (const layer of [...preview().layers].reverse()) {
    const item = document.createElement('div');item.className='layer';
    const name = catalog[layer.id].name;
    const pick = button('',() => {
      selected=layer.id;sync();
      $('parameters').open=true;
    },{'data-layer':layer.id,'aria-pressed':layer.id===selected});
    pick.className='pick';
    const thumb = document.createElement('img');thumb.src=getAsset(layer).path;thumb.alt='';
    const caption = document.createElement('span');
    caption.textContent = name + (Object.keys(catalog[layer.id].options).length>1 ? ' · '+getAsset(layer).name : '');
    pick.append(thumb,caption);
    item.append(pick,button(layer.visible?'隐藏':'显示',() => edit(() => {layer.visible=!layer.visible;}),
      {'aria-label':(layer.visible?'隐藏':'显示')+name}),
      button(layer.locked?'解锁':'锁定',() => edit(() => {layer.locked=!layer.locked;}),
      {'aria-label':(layer.locked?'解锁':'锁定')+name,'aria-pressed':layer.locked}));
    panel.append(item);
  }
}
function fieldValue(layer,key) { return key==='uniform' ? Math.sqrt(layer.scaleX*layer.scaleY) : layer[key]; }
function setField(key,value) {
  const layer=current();
  if (key==='uniform') {
    const factor=value/fieldValue(layer,key);
    layer.scaleX*=factor;
    layer.scaleY*=factor;
  } else if (key==='pivotX') movePivot(layer,value,layer.pivotY);
  else if (key==='pivotY') movePivot(layer,layer.pivotX,value);
  else layer[key]=value;
}
function clamp(key,v) {
  if (key==='opacity') return Math.max(0,Math.min(1,v));
  if (key.startsWith('scale')) return Math.max(.001,Math.min(50,v));
  if (key==='uniform') {
    const layer=current(), base=fieldValue(layer,key);
    return Math.max(.001*base/Math.min(layer.scaleX,layer.scaleY),Math.min(50*base/Math.max(layer.scaleX,layer.scaleY),v));
  }
  const limit=key==='rotation'?3600:10000;
  return Math.max(-limit,Math.min(limit,v));
}
function renderFields() {
  for (const [key,label,min,max,delta] of definitions) {
    const row=document.createElement('div');row.className='field';
    const title=document.createElement('label');title.htmlFor=key;title.textContent=label;
    const slider=document.createElement('input');
    Object.assign(slider,{type:'range',min,max,step:delta});
    slider.setAttribute('aria-label',label+'滑块');
    const value=document.createElement('input');
    Object.assign(value,{type:'number',step:'any',id:key});
    value.setAttribute('aria-label',label);
    slider.oninput=() => {
      if (gesture!==slider) {remember();gesture=slider;}
      setField(key,clamp(key,Number(slider.value)));
      syncFields(slider);
      draw();
    };
    slider.onchange=() => { gesture=null;sync();persist(); };
    value.onchange=() => {
      if (Number.isFinite(value.valueAsNumber)) edit(() => setField(key,clamp(key,value.valueAsNumber)));
      else syncFields();
    };
    const nudge = direction => edit(() => setField(key,clamp(key,fieldValue(current(),key)+direction*delta)));
    row.append(title,slider,button('−',() => nudge(-1),{'aria-label':'减小'+label}),value,
      button('＋',() => nudge(1),{'aria-label':'增大'+label}));
    $('fields').append(row);
  }
}
function syncFields(skip) {
  const layer=current();
  for (const [key] of definitions) {
    const number=$(key), slider=number.parentElement.querySelector('input[type=range]');
    const value=Number(fieldValue(layer,key).toFixed(4));
    number.value=value;
    if(slider!==skip) slider.value=value;
    for (const control of number.parentElement.querySelectorAll('input,button')) control.disabled=layer.locked;
  }
  $('mirror').checked=layer.mirror;
  $('mirror').disabled=layer.locked;
}
function sync() {
  renderLayers();
  syncFields();
  const layer=current(), options=Object.entries(catalog[layer.id].options);
  $('selected-name').textContent=catalog[layer.id].name;
  $('variant-row').hidden=options.length<2;
  $('variant').replaceChildren(...options.map(([id,item]) => new Option(item.name,id)));
  $('variant').value=layer.variant;
  $('variant').disabled=layer.locked;
  const z=state.layers.indexOf(layer);
  $('raise').disabled=layer.locked || z===state.layers.length-1 || state.layers[z+1].locked;
  $('lower').disabled=layer.locked || z===0 || state.layers[z-1].locked;
  $('reset-layer').disabled=layer.locked;
  $('undo').disabled=!past.length;$('redo').disabled=!future.length;
  draw();
}
function reorder(delta) {
  const i=state.layers.indexOf(current()), j=i+delta;
  if (!state.layers[j] || current().locked || state.layers[j].locked) return;
  edit(() => { [state.layers[i],state.layers[j]]=[state.layers[j],state.layers[i]]; });
}
function setMode(value) {
  mode=value;
  document.querySelectorAll('[data-mode]').forEach(btn => btn.setAttribute('aria-pressed',btn.dataset.mode===mode));
  document.querySelector('main').classList.toggle('solo',mode==='solo');
  $('stage').classList.toggle('compare',mode==='compare');
  $('blend-label').hidden=mode!=='overlay';
  const labels = mode==='compare'?['用户认可原画',label+' 分层拼装']:
    [mode==='reference'?'用户认可原画':mode==='overlay'?'原画叠加于拼装结果':label+' 分层拼装'];
  $('labels').replaceChildren(...labels.map(text => Object.assign(document.createElement('span'),{textContent:text})));
  draw();
}
function hit(x,y) {
  const pane=layout.find(p => x>=p.left && x<p.right && !p.refOnly);
  if (!pane || mode==='solo') return null;
  for (const layer of [...preview().layers].reverse()) {
    if (!layer.visible || layer.opacity<=0) continue;
    const [a,b,c,d]=matrix(layer), det=a*d-b*c;
    const dx=(x-pane.x)/pane.s-layer.x, dy=(y-pane.y)/pane.s-layer.y;
    const px=Math.floor((d*dx-c*dy)/det+layer.pivotX);
    const py=Math.floor((-b*dx+a*dy)/det+layer.pivotY);
    const mask=alpha.get(getAsset(layer).path);
    if (px>=0 && py>=0 && px<mask.width && py<mask.height &&
        mask.data[(py*mask.width+px)*4+3]>30) return {layer:state.layers.find(item=>item.id===layer.id),pane};
  }
  return null;
}
const position = e => {const r=view.getBoundingClientRect();return {x:e.clientX-r.left,y:e.clientY-r.top};};
view.onpointerdown=e => {
  if (!ready || drag || e.button!==0) return;
  const {x,y}=position(e), result=$('pan').getAttribute('aria-pressed')==='true'?null:hit(x,y);
  if (result) {
    selected=result.layer.id;sync();
    if (result.layer.locked) {status('此图层已锁定');return;}
  }
  drag={id:e.pointerId,x,y,result,origin:result?{x:result.layer.x,y:result.layer.y}:{...offset},changed:false};
  view.setPointerCapture(e.pointerId);
};
view.onpointermove=e => {
  if (drag?.id!==e.pointerId) return;
  const {x,y}=position(e), dx=x-drag.x, dy=y-drag.y;
  if (!drag.changed && Math.hypot(dx,dy)<3) return;
  if (drag.result) {
    if (!drag.changed) remember();
    const {layer,pane}=drag.result;
    layer.x=clamp('x',drag.origin.x+dx/pane.s);layer.y=clamp('y',drag.origin.y+dy/pane.s);
    syncFields();
  } else offset={x:drag.origin.x+dx,y:drag.origin.y+dy};
  drag.changed=true;draw();
};
function finishDrag(e) {
  if (drag?.id!==e.pointerId) return;
  if (drag.changed && drag.result) {sync();persist();}
  drag=null;
}
view.onpointerup=finishDrag;
view.onpointercancel=finishDrag;
view.onlostpointercapture=finishDrag;
function setZoom(value) {zoom=Math.max(.2,Math.min(7,value));draw();}
function download(blob,name) {
  const url=URL.createObjectURL(blob);
  const link=document.createElement('a');link.href=url;link.download=name;link.click();
  setTimeout(() => URL.revokeObjectURL(url),1500);
}
function openAssets() {
  const grid=$('asset-grid');
  grid.replaceChildren();
  for (const [id, entry] of Object.entries(catalog)) {
    const layer=state.layers.find(item => item.id===id);
    for (const [variant, item] of Object.entries(entry.options)) {
      const active=layer.variant===variant;
      const label=Object.keys(entry.options).length===1 ? entry.name : entry.name+' · '+item.name;
      const tile=button('',() => {
        selected=id;
        $('parameters').open=true;
        $('asset-dialog').close();
        if (!active && !layer.locked) edit(() => {state.layers[state.layers.indexOf(layer)]=swapVariant(layer,variant);});
        else sync();
      },{'aria-label':label,'aria-pressed':active});
      tile.disabled=layer.locked && !active;
      const thumb=Object.assign(document.createElement('img'),{src:item.path,alt:''});
      tile.append(thumb,document.createTextNode(label));
      grid.append(tile);
    }
  }
  $('asset-dialog').showModal();
}
function selectCopyText() {
  const field=$('copy-text');
  field.focus();
  field.select();
}
function actions() {
  $('select-json').onclick=selectCopyText;
  $('open-assets').onclick=openAssets;
  $('zoom-in').onclick=() => setZoom(zoom*1.25);
  $('zoom-out').onclick=() => setZoom(zoom/1.25);
  $('fit').onclick=() => {offset={x:0,y:0};setZoom(1);};
  $('pan').onclick=() => $('pan').setAttribute('aria-pressed',$('pan').getAttribute('aria-pressed')!=='true');
  $('background').onchange=() => {
    $('stage').classList.remove('checker','light','dark');
    $('stage').classList.add($('background').value);
  };
  $('show-pivot').onchange=draw;$('blend').oninput=draw;
  document.querySelectorAll('[data-mode]').forEach(btn => {btn.onclick=() => setMode(btn.dataset.mode);});
  $('undo').onclick=() => step(past,future);$('redo').onclick=() => step(future,past);
  $('raise').onclick=() => reorder(1);$('lower').onclick=() => reorder(-1);
  $('mirror').onchange=() => edit(() => {current().mirror=$('mirror').checked;});
  $('variant').onchange=() => edit(() => {
    const i=state.layers.indexOf(current());
    state.layers[i]=swapVariant(current(),$('variant').value);
  },'已切换表情并保存');
  $('reset-layer').onclick=() => edit(() => {const i=state.layers.indexOf(current());state.layers[i]=placement(selected);},'已恢复部件默认参数');
  $('reset-all').onclick=() => { $('confirm').returnValue='';$('confirm').showModal(); };
  $('confirm').onclose=() => {if ($('confirm').returnValue==='reset') edit(() => {stop();state=defaults();},'已恢复校准版本');};
  $('import').onclick=() => $('file').click();
  $('file').onchange=async () => {
    const file=$('file').files[0];$('file').value='';
    if (!file) return;
    try {
      if (file.size>100000) throw Error('参数文件过大。');
      const next=validate(JSON.parse(await file.text()));edit(() => {stop();state=next;},'已导入并保存参数');
    } catch(error) {status('导入失败 · '+error.message);}
  };
  $('json').onclick=() => {download(new Blob([json()],{type:'application/json'}),'newborn-v'+version+'-rig.json');status('已导出 JSON');};
  $('copy').onclick=async () => {
    try {await navigator.clipboard.writeText(json());status('JSON 已复制');}
    catch {
      $('copy-text').value=json();
      $('copy-dialog').showModal();
      selectCopyText();
      status('已打开手动复制窗口');
    }
  };
  $('png').onclick=() => {
    const target=document.createElement('canvas');Object.assign(target,size);
    drawRig(target.getContext('2d'),state,images);
    target.toBlob(blob => {
      if (blob) {download(blob,'newborn-v'+version+'-rig.png');status('已导出透明 PNG');}
      else status('PNG 导出失败，请重试。');
    });
  };
}
async function start() {
  try {
    const paths=[reference,...Object.values(catalog).flatMap(item => Object.values(item.options).map(option=>option.path))];
    await Promise.all(paths.map(async path => {
      const img=new Image();img.src=path;await img.decode();images.set(path,img);
      if (path===reference) return;
      const scratch=document.createElement('canvas');
      scratch.width=img.naturalWidth;scratch.height=img.naturalHeight;
      const c=scratch.getContext('2d');c.drawImage(img,0,0);
      alpha.set(path,c.getImageData(0,0,scratch.width,scratch.height));
    }));
    let restored=false;
    try {
      const saved=localStorage.getItem(storageKey);
      if (saved) {state=validate(JSON.parse(saved));restored=true;}
    } catch {status('本地进度无法读取，已加载校准版本。');}
    if (matchMedia('(max-width: 760px)').matches) $('parameters').open=false;
    renderFields();actions();motionControls();ready=true;
    setMode('compare');sync();
    status(restored?'已恢复本地进度':label+' 素材已加载');
    new ResizeObserver(draw).observe(view);
  } catch(error) {
    status('素材加载失败，请刷新重试。');
    console.error(error);
  }
}
start();
