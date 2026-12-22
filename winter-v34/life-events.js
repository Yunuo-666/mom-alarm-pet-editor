const dayKey=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-');

// Stable draw for one event on one local date. Re-opening the garden is not another roll.
function dailyRoll(pet,id,day){
 let hash=2166136261;
 for(const c of pet+'|'+id+'|'+day)hash=Math.imul(hash^c.charCodeAt(0),16777619);
 return (hash>>>0)%1000
}
export function eligibleEvents(events,state,clock=Date.now()){
 const d=new Date(clock),day=dayKey(d),minute=d.getHours()*60+d.getMinutes();
 const within=(stamp,h)=>Number.isFinite(stamp)&&stamp>0&&stamp<=clock&&clock-stamp<=h*3600000;
 const flags={
  garden_idle:true,
  woke_recent:within(state.woke,3),
  learned_recent:within(state.learned,12),
  work_recent:within(state.worked,12),
  sleepy:state.sleepy===true
 };
 return events.filter(e=>e.stages.includes(state.stage)&&(!e.from||day>=e.from)&&(!e.to||day<=e.to)&&
 (e.start===e.end||(e.start<e.end?minute>=e.start&&minute<e.end:minute>=e.start||minute<e.end))&&
 flags[e.trigger]===true&&dailyRoll(state.pet,e.id,day)<e.chance);
}
