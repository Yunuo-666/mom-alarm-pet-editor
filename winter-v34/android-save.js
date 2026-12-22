import {fresh} from './care.js?v=16.1';
import {H,stages,night} from './stages.js?v=16.1';
import {normalizeName} from './names.js?v=13';

let revision='0';
const bridge=()=>window.MomAlarmPetSave;
export function readAndroid(){
 const packet=JSON.parse(bridge().readSave());
 if(packet.error||!(/^\d+$/).test(String(packet.revision)))throw Error('pet storage unavailable');
 revision=String(packet.revision);
 return {raw:packet.raw??null,legacy:packet.legacy??null};
}
export function saveAndroid(life,confirmPurchase=false,care=false){
 const raw=JSON.stringify(life);
 const next=care?bridge().commitCare(revision,raw):confirmPurchase?bridge().commitContentPurchase(revision,raw):bridge().commitSave(revision,raw);
 if(care&&next==='interrupted')return false;
 if(!(/^\d+$/).test(String(next)))throw Error('pet save failed');
 revision=String(next);
 return true;
}

export function migrateNative(old,now=Date.now()){
 if(!old)return fresh(now);
 const s=fresh(now);
 const real=Number.isSafeInteger(old.wallHigh)&&old.wallHigh>0?Math.min(now,old.wallHigh):now;
 const time=Number.isSafeInteger(old.now)&&old.now>=0?old.now:0;
 const stamp=point=>Number.isSafeInteger(point)&&point>=0&&point<=time?Math.max(0,real-(time-point)):null;
 s.id=old.id;
 s.last=real;
 s.created=stamp(old.adoptedAt);
 if(Number.isInteger(old.level)&&old.level>=0){
  s.stage='newborn';s.small=true;s.egg.remaining=0;
  const born=Number.isSafeInteger(old.birthday)&&old.birthday>0&&old.birthday<=real?old.birthday:null;
  s.born=born;s.age=born==null?0:real-born;
  for(const [native,current] of [['hunger','food'],['mood','mood'],['energy','energy']])
   if(Number.isFinite(old[native]))s[current]=Math.max(0,Math.min(100,old[native]));
  const name=normalizeName(old.name);
  if(name)s.name=name;
  if(Number.isSafeInteger(old.sleepingUntil)&&old.sleepingUntil>time&&old.sleepingUntil<=time+8*H){
   s.sleeping=true;s.since=Math.max(0,real+old.sleepingUntil-time-8*H);
   s.nightRest=night(real);
  }
 }else{
  s.egg.cover=old.covered===true;
  const elapsed=s.created==null?0:real-s.created;
  const nativeCredit=Number.isSafeInteger(old.credits)?Math.max(0,old.credits):0;
  s.egg.bonus=Math.min(stages.egg.cap,nativeCredit);
  s.egg.remaining=old.readyEggOverride===true||elapsed+nativeCredit>=stages.egg.duration?
   0:Math.max(0,stages.egg.duration-elapsed-s.egg.bonus);
  // Native slots and web reward ledgers are not equivalent. Keep those in the sealed original backup.
 }
 if(Array.isArray(old.album)){
  s.legacyMemories=old.album.slice(0,2000).flatMap(row=>{
   const at=stamp(row?.at);
   return at!==null&&typeof row.title==='string'&&row.title.length<=160?[[at,row.title]]:[];
  });
 }
 return s;
}
