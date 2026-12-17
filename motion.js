// Angular limits in degrees. The editor state stays in the rest pose.
export const limits={leftArm:10,rightArm:15,leftFoot:6,rightFoot:7,tail:12};
export function pose(state,part,phase,amount){
  return {...state,layers:state.layers.map(layer=>{
    if(!Object.hasOwn(limits,layer.id)||part!=='all'&&part!==layer.id)return layer;
    const sign=layer.id.startsWith('left')?-1:1;
    const wave=part==='all'&&layer.id==='tail'?Math.sin(2*phase):Math.sin(phase);
    const angle=wave*limits[layer.id]*amount*(part==='all'?sign*.78:1);
    return {...layer,rotation:layer.rotation+angle};
  })};
}
