const MIN=60000, HOUR=60*MIN;
const fields={
 schemaVersion:[1,1],revision:[0,2147483647],
 hatchBoostCapHours:[0,36],hatchCooldownMinutes:[5,1440],
 growthStageHours:[6,168],growthBoostMinutes:[5,120],growthCooldownMinutes:[5,1440]
};
export const MAX_HATCH_BOOST=fields.hatchBoostCapHours[1]*HOUR;
const defaults=Object.freeze({
 schemaVersion:1,revision:0,hatchBoostCapHours:24,hatchCooldownMinutes:120,
 growthStageHours:96,growthBoostMinutes:30,growthCooldownMinutes:120
});
let latest=defaults;

function valid(value){
 if(!value||typeof value!=='object'||Object.keys(value).length!==Object.keys(fields).length)return false;
 return Object.entries(fields).every(([key,[lo,hi]])=>
  Object.hasOwn(value,key)&&Number.isSafeInteger(value[key])&&value[key]>=lo&&value[key]<=hi);
}
export function petRules(s){return s.petRules||defaults}
export function readSavedPetRules(s){
 if(s.petRules!==undefined&&!valid(s.petRules))delete s.petRules;
}
export function acceptPetRules(raw){
 try{
  const value=JSON.parse(raw);
  if(valid(value)&&value.revision>latest.revision)latest=Object.freeze(value);
 }catch{}
}
export function startPetStageRules(s){
 if(latest.revision>petRules(s).revision)s.petRules=latest;
}
export function hatchNumbers(s){
 const r=petRules(s),cap=r.hatchBoostCapHours*HOUR;
 return {cap,credit:cap/4,cooldown:r.hatchCooldownMinutes*MIN};
}
export function growthNumbers(s){
 const r=petRules(s);
 return {duration:r.growthStageHours*HOUR,credit:r.growthBoostMinutes*MIN,cooldown:r.growthCooldownMinutes*MIN};
}
export function applyPetRules(s){
 const prev=petRules(s),next=latest;
 if(next.revision<=prev.revision||s.stage==='late')return false;
 let changed;
 if(s.stage==='egg'){
  if(next.hatchBoostCapHours<prev.hatchBoostCapHours||next.hatchCooldownMinutes>prev.hatchCooldownMinutes)return false;
  const extra=next.hatchBoostCapHours>prev.hatchBoostCapHours;
  const reduction=(prev.hatchCooldownMinutes-next.hatchCooldownMinutes)*MIN;
  // A higher cap reopens interactions, but never credits time until the user next interacts.
  if(extra){s.egg.credits=0;s.egg.visits[2]=0;s.egg.visits[3]=0}
  if(reduction)s.egg.until=s.egg.until.map(at=>Math.max(0,at-reduction));
  changed=extra||reduction>0;
 }else{
  if(next.growthStageHours>prev.growthStageHours||next.growthBoostMinutes<prev.growthBoostMinutes||
   next.growthCooldownMinutes>prev.growthCooldownMinutes)return false;
  changed=next.growthStageHours!==prev.growthStageHours||next.growthBoostMinutes!==prev.growthBoostMinutes||
   next.growthCooldownMinutes!==prev.growthCooldownMinutes;
 }
 s.petRules=next;
 return changed;
}
