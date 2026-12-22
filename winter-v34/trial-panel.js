// Presentation only: this module never reads or writes a pet, wallet or save.
const preferenceKey='momalarm-trial-category-v1';

export function bindTrialPanel({panel,active,onOpen=()=>{},onReopen=()=>{}}){
 const get=id=>document.getElementById(id);
 const root=get('debug'),tabs=[...root.querySelectorAll('[data-trial-tab]')],pages=[...root.querySelectorAll('[data-trial-page]')];
 const nav=get('trialCategorySelect'),scroller=get('trialScroller'),modeButton=get('trialMode'),close=get('close');
 const dock=get('trialDock'),dockActions=get('trialDockActions'),reopen=get('trialReopen');
 const note=get('note'),dockNote=get('trialDockFeedback');
 let mode='full',category=tabs[0].dataset.trialTab,loaded=false,available=false,feedbackTimer=0;

 function select(id,{persist=true}={}){
  if(!tabs.some(button=>button.dataset.trialTab===id))return;
  const changed=category!==id;
  category=id;
  nav.value=id;
  for(const button of tabs)button.setAttribute('aria-pressed',String(button.dataset.trialTab===id));
  for(const page of pages)page.hidden=page.dataset.trialPage!==id;
  if(changed)scroller.scrollTop=0;
  if(persist&&active()){
   try{
    const bridge=globalThis.MomAlarmPetSave;
    if(typeof bridge?.setTrialCategory==='function'&&bridge.setTrialCategory(id)!==false)return;
   }catch{}
   try{sessionStorage.setItem(preferenceKey,id)}catch{}
  }
 }
 function syncShell(){
  dock.hidden=!available||!active()||panel.open;
  reopen.setAttribute('aria-expanded',String(panel.open));
 }
 function open(){
  if(!active())return;
  available=true;
  if(!loaded){
   loaded=true;
   let saved;
   try{saved=globalThis.MomAlarmPetSave?.readTrialCategory?.()}catch{}
   if(!tabs.some(button=>button.dataset.trialTab===saved)){
    try{saved=sessionStorage.getItem(preferenceKey)}catch{}
   }
   if(saved)select(saved,{persist:false});
  }
  root.hidden=false;
  onOpen();
  if(!panel.open)panel.show();
  syncShell();
 }
 function collapse(){
  if(panel.open)panel.close();
  syncShell();
 }
 function notice(message){
  clearTimeout(feedbackTimer);
  const value=String(message??'');
  note.textContent=value;
  dockNote.textContent=value;
  dockNote.hidden=!value;
  if(value)feedbackTimer=setTimeout(()=>{
   note.textContent='';
   dockNote.textContent='';
   dockNote.hidden=true;
  },4400);
 }
 function setMode(value){
  mode=value==='compact'?'compact':'full';
  panel.dataset.trialMode=mode;
  const compact=mode==='compact';
  modeButton.textContent=compact?'展开':'紧凑';
  modeButton.setAttribute('aria-pressed',String(compact));
  modeButton.setAttribute('aria-label',compact?'切换到完整面板':'切换到紧凑面板');
 }
 function showDockActions(value){
  dockActions.hidden=!(active()&&value);
  syncShell();
 }
 function setPlaybackActive(value){
  const enabled=active()&&!!value;
  document.body.toggleAttribute('data-trial-playing',enabled);
  if(!enabled)document.body.removeAttribute('data-trial-observing');
  showDockActions(enabled);
 }
 function setObserving(value){
  const enabled=active()&&!!value;
  document.body.toggleAttribute('data-trial-observing',enabled);
  if(enabled)collapse();
 }
 function clear(){
  available=false;
  setObserving(false);
  setPlaybackActive(false);
  notice('');
  collapse();
  dock.hidden=true;
 }

 for(const button of tabs)button.addEventListener('click',()=>select(button.dataset.trialTab));
 nav.addEventListener('change',()=>select(nav.value));
 modeButton.addEventListener('click',()=>setMode(mode==='full'?'compact':'full'));
 close.addEventListener('click',collapse);
 reopen.addEventListener('click',()=>{onReopen();open()});
 panel.addEventListener('close',syncShell);
 setMode(mode);select(category,{persist:false});syncShell();
 return {open,collapse,notice,setObserving,setPlaybackActive,showDockActions,clear,syncShell};
}

