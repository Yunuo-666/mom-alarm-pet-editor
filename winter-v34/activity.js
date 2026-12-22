export function pauseActivity(activity){
 const task=activity?.active;
 if(!task)return false;
 activity.paused[task.id]={...task,manual:true};
 activity.active=null;
 return true;
}

export function activateActivity(life,activity,task){
 const now=life.last+life.sim;
 const illness=life.newborn?.sick;
 if(illness&&!illness.plan&&now>=illness.worsens)return false;
 pauseActivity(life.school);
 pauseActivity(life.work);
 const prior=activity.paused[task.id];
 delete activity.paused[task.id];
 activity.first??=now;
 activity.active={...task,...prior,start:now,manual:false};
 if(life.sleeping){
  life.sleeping=life.nightRest=false;
  life.woke=now;
 }
 return true;
}

export function validPaused(activity,validTask){
 const paused=activity.paused;
 return !!paused&&typeof paused==='object'&&!Array.isArray(paused)&&
  Object.entries(paused).every(([id,task])=>task?.id===id&&task.manual===true&&
   id!==activity.active?.id&&validTask(task));
}
