const speed=.002;
const ramp=560;
const circle=Math.PI*2;
const normalize=angle=>(angle%circle+circle)%circle;
export const wheelStand='<path d="M50 50v77" stroke="#975c38" stroke-width="8" stroke-linecap="round"/><path d="M48 55v72" stroke="#ffd18a" stroke-width="3" stroke-linecap="round"/><path d="M30 136q2-11 20-11t20 11z" fill="#a6b975" stroke="#61774b" stroke-width="2"/>';
export const wheelBlades=['#fa927e','#ffd265','#82cdb6','#9bb9ee'].map((color,i)=>`<g transform="rotate(${i*90} 50 50)"><path d="M50 50Q20 53 9 13Q35 19 49 15Q62 31 50 50Z" fill="${color}" stroke="#876449" stroke-width="2"/><path d="M50 50Q30 44 12 16Q38 25 49 15Q54 31 50 50" fill="#fff6dc" opacity=".56"/></g>`).join('');
export const wheelCap='<circle cx="50" cy="50" r="7" fill="#ffe89a" stroke="#9b6743" stroke-width="2.5"/><circle cx="48" cy="48" r="2" fill="#fff7ce"/>';
export const wheelIcon=`<svg viewBox="0 0 100 140" aria-hidden="true">${wheelStand}${wheelBlades}${wheelCap}</svg>`;
export function wheelMotion(state,frame,now){
 const elapsed=Math.max(0,now-frame.at), initial=frame.speed, target=state.stopped?0:speed;
 const t=Math.min(elapsed,ramp), v=initial+(target-initial)*t/ramp;
 return {angle:normalize(frame.angle+(initial+v)*t/2+target*Math.max(0,elapsed-ramp)),speed:v};
}
export function wheelToggle(state,frame,now){
 const m=wheelMotion(state,frame,now),stopped=!state.stopped;
 const angle=normalize(m.angle+(stopped?m.speed*ramp/2:0));
 return {state:{stopped,angle},frame:{...m,at:now}};
}
