import geometry from './v06.js?v=6';
export const legacy = new URLSearchParams(location.search).get('v')==='05';
export const canvasSize = { width: 1312, height: 1199 };
export const assetSet = legacy?'newborn-v0.5':'newborn-v0.6';
export const reference = 'assets/reference/approved_character_fullbody.png';
const ratio = 1312 / 700;

// Measurements are in the 700 px wide reference proof. Pivots use original PNG pixels.
const asset = (path, name, bounds, pivot, box, rotation = 0) =>
  ({ path: 'assets/layers/' + path + '.png', name, bounds, pivot, box, rotation });
const original = {
  tail: { name:'尾巴', options:{ tail:asset('body/tail','尾巴',[4,4,308,238],[66,138],[435,406,152,117],-3) } },
  body: { name:'身体与背鳍', options:{ body:asset('body/body_base_faceless','身体与背鳍',[4,4,531,606],[244,469],[111,53,446,506],-0.34) } },
  leftFoot: { name:'左脚', options:{ leftFoot:asset('limbs/left_foot','左脚',[4,4,198,175],[81,40],[139.5,468.5,107,94.5],6) } },
  rightFoot: { name:'右脚', options:{ rightFoot:asset('limbs/right_foot','右脚',[4,4,197,177],[124,41],[343,469,116,101],1.5) } },
  leftArm: { name:'左手', options:{ leftArm:asset('limbs/left_arm','左手',[4,4,175,169],[118,47],[132,368,83,92],-81) } },
  rightArm: { name:'右手', options:{ rightArm:asset('limbs/right_arm','右手',[4,4,173,167],[52,48],[356,365,86,105],81) } },
  leftCheek: { name:'左腮红', options:{ leftCheek:asset('face/cheek_left','左腮红',[4,4,171,134],[87,69],[133,285,77,63]) } },
  rightCheek: { name:'右腮红', options:{ rightCheek:asset('face/cheek_right','右腮红',[4,4,171,134],[87,69],[367,285.5,82,65]) } },
  leftEye: { name:'左眼', options:{
    open:asset('face/eye_open_left','睁眼',[4,4,91,123],[47,63],[204,250.25,40.75,49],6),
    closed:asset('face/eye_closed_left','闭眼',[0,4,68,60],[34,32],[204,269,40,20]),
    smile:asset('face/eye_smile_left','开心眼',[0,4,97,66],[48,35],[202,259,44,27]) } },
  rightEye: { name:'右眼', options:{
    open:asset('face/eye_open_right','睁眼',[4,4,91,123],[47,63],[333.25,250.5,41.5,49.5],4),
    closed:asset('face/eye_closed_right','闭眼',[4,4,81,59],[42,32],[334,269,40,20]),
    smile:asset('face/eye_smile_right','开心眼',[2,4,120,66],[61,35],[332,259,44,27]) } },
  mouth: { name:'嘴巴', options:{
    open:asset('face/mouth_open','张嘴',[0,4,129,120],[64,60],[263,292.5,52,40]),
    smile:asset('face/mouth_smile','微笑',[4,4,94,60],[49,32],[263,300,49,25]) } },
};
export const catalog=legacy?original:Object.fromEntries(Object.entries(geometry).map(([id,{box,pivot}])=>{
  const name=original[id]?.name || '地面阴影';
  return [id,{name,options:{[id]:{name,path:'assets/v06/'+id+'.png',pivot,box}}}];
}));

export function placement(id, variant = Object.keys(catalog[id].options)[0]) {
  if(!legacy){
    const {box:[left,top],pivot:[pivotX,pivotY]}=geometry[id];
    return {id,variant,x:left+pivotX,y:top+pivotY,pivotX,pivotY,scaleX:1,scaleY:1,rotation:0,opacity:1,mirror:false,visible:true,locked:false};
  }
  const { bounds:[l,t,r,b], pivot:[pivotX,pivotY], box:[x,y,w,h], rotation } = catalog[id].options[variant];
  const layer = { id, variant, x:(x+w/2)*ratio, y:(y+h/2)*ratio, scaleX:w*ratio/(r-l),
    scaleY:h*ratio/(b-t), rotation, pivotX:(l+r)/2, pivotY:(t+b)/2, opacity:1, mirror:false, visible:true, locked:false };
  movePivot(layer, pivotX, pivotY);
  return layer;
}

export const defaults = () => ({ version:1, assetSet, canvas:{...canvasSize}, layers:Object.keys(catalog).map(id => placement(id)) });
export const getAsset = layer => catalog[layer.id].options[layer.variant];

export function matrix(layer) {
  const angle = layer.rotation * Math.PI / 180;
  const cos = Math.cos(angle), sin = Math.sin(angle);
  const sx = layer.scaleX * (layer.mirror ? -1 : 1), sy = layer.scaleY;
  return [cos*sx, sin*sx, -sin*sy, cos*sy];
}

export function movePivot(layer, x, y) {
  const [a,b,c,d] = matrix(layer);
  const dx = x-layer.pivotX, dy = y-layer.pivotY;
  layer.x += a*dx+c*dy;
  layer.y += b*dx+d*dy;
  layer.pivotX = x;
  layer.pivotY = y;
}

export function swapVariant(layer, variant) {
  const before = placement(layer.id, layer.variant);
  const next = placement(layer.id, variant);
  const offsetX = layer.pivotX - before.pivotX, offsetY = layer.pivotY - before.pivotY;
  return { ...layer, variant, x:layer.x+next.x-before.x, y:layer.y+next.y-before.y,
    pivotX:next.pivotX+offsetX, pivotY:next.pivotY+offsetY,
    scaleX:layer.scaleX*next.scaleX/before.scaleX, scaleY:layer.scaleY*next.scaleY/before.scaleY };
}

const limits = { x:[-10000,10000],y:[-10000,10000],rotation:[-3600,3600],
  scaleX:[.001,50],scaleY:[.001,50],pivotX:[-10000,10000],pivotY:[-10000,10000],opacity:[0,1] };

export function validate(value) {
  if (value?.version !== 1 || value.assetSet !== assetSet ||
      value.canvas?.width !== canvasSize.width || value.canvas?.height !== canvasSize.height ||
      !Array.isArray(value.layers) || value.layers.length !== Object.keys(catalog).length)
    throw Error('参数与当前素材不匹配，请先切换对应版本。');
  const seen = new Set();
  const layers = value.layers.map(layer => {
    if (!layer || !Object.hasOwn(catalog, layer.id) || seen.has(layer.id) ||
        !Object.hasOwn(catalog[layer.id].options, layer.variant)) throw Error('图层标识或替代素材无效。');
    seen.add(layer.id);
    const clean = { id:layer.id, variant:layer.variant };
    for (const [field,[min,max]] of Object.entries(limits)) {
      const v = layer[field];
      if (!Number.isFinite(v) || v < min || v > max) throw Error('图层参数超出有效范围。');
      clean[field] = v;
    }
    for (const flag of ['visible','locked','mirror']) {
      if (typeof layer[flag] !== 'boolean') throw Error('图层开关参数无效。');
      clean[flag] = layer[flag];
    }
    return clean;
  });
  return { version:1, assetSet, canvas:{...canvasSize}, layers };
}

export function drawRig(ctx, state, images) {
  for (const layer of state.layers) {
    if (!layer.visible || layer.opacity === 0) continue;
    ctx.save();
    ctx.globalAlpha *= layer.opacity;
    const [a,b,c,d] = matrix(layer);
    // Canonicalize equivalent transforms before rasterization to avoid subpixel drift.
    const tx = Math.round((layer.x-a*layer.pivotX-c*layer.pivotY)*1e9)/1e9;
    const ty = Math.round((layer.y-b*layer.pivotX-d*layer.pivotY)*1e9)/1e9;
    ctx.transform(a,b,c,d,tx,ty);
    ctx.drawImage(images.get(getAsset(layer).path),0,0);
    ctx.restore();
  }
}
