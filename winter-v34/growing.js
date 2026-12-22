// Rig changes are local to a single draw. All anchors still run through render().
export function babyPose(pose,m){
 if(m>=1)return pose;
 const k=1-m,out={...pose};
 for(const side of ['left','right']){
  const sign=side==='left'?1:-1;
  for(const part of ['Arm','Foot','Eye']){
   const name=side+part,base=pose[name]||{};
   const arm=part==='Arm',eye=part==='Eye';
   const scale=1+k*(eye?.06:arm?-.115:-.075);
   out[name]={...base,scaleX:scale,scaleY:scale};
   if(!eye)Object.assign(out[name],{x:(base.x||0)+sign*k*(arm?14:10),y:(base.y||0)+k*(arm?9:7),rotation:(base.rotation||0)*(1-.22*k)})
  }
 }
 const head=pose.head||{};
 out.head={...head,stretch:(head.stretch||0)+.028*k,tilt:(head.tilt||0)*(1-.18*k)};
 out.tail={...pose.tail,rotation:(pose.tail?.rotation||0)*(1-.23*k)};
 return out
}
let shapes={newborn:[0,0,0],young:[.045,.06,.04],middle:[.10,.10,.065],late:[.145,.15,.09]};
export function configureStages(config){shapes=Object.fromEntries(Object.entries(config).map(([id,s])=>[id,[s.arms,s.feet,s.body]]))}
export function stagePose(pose, stage, next=stage, fraction=0){
 const a=stage==='adultArt'?[.29,.24,.17]:shapes[stage]||shapes.newborn;
 const b=shapes[next]||a;
 const [arms,feet,body]=a.map((v,i)=>v+(b[i]-v)*fraction);
 if(!arms)return pose;
 const out={...pose};
 for(const side of ['left','right']){
  const sign=side==='left'?-1:1;
  const arm=side+'Arm',foot=side+'Foot';
  out[arm]={...pose[arm],x:(pose[arm]?.x||0)+sign*42*arms,scaleX:(pose[arm]?.scaleX||1)*(1+arms*.5),scaleY:(pose[arm]?.scaleY||1)*(1+arms)};
  out[foot]={...pose[foot],x:(pose[foot]?.x||0)+sign*68*feet,scaleX:(pose[foot]?.scaleX||1)*(1+feet)};
 }
 out.root={...pose.root,scaleY:(pose.root?.scaleY||1)*(1+body)};
 out.head={...pose.head,stretch:(pose.head?.stretch||0)-body*.25};
 return out;
}
export const pinwheel=`<svg viewBox="0 0 100 140" aria-hidden="true">
<path stroke="#985e33" stroke-width="8" stroke-linecap="round" d="M50 50V135"/>
<path stroke="#f6c67a" stroke-width="4" stroke-linecap="round" d="M50 50V135"/>
<g>${['#ff9382','#ffce54','#80d1b0','#99bdec'].map((color,i)=>`<path transform="rotate(${90*i} 50 50)" d="M50 50Q8 47 19 10L50 13Z" fill="${color}" stroke="#96623e" stroke-width="2.4" stroke-linejoin="round"/><path transform="rotate(${90*i} 50 50)" fill="#fff9dd" opacity=".61" d="M21 13L48 16L47 44Z"/>`).join('')}
<circle cx="50" cy="50" r="9" fill="#fff2a3" stroke="#a86742" stroke-width="3"/></g></svg>`;
