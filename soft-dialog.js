export function confirmAction(message){
 const dialog=document.getElementById('confirmDialog');
 if(dialog.open)return Promise.resolve(false);
 dialog.returnValue='';
 document.getElementById('confirmText').textContent=message;
 return new Promise(resolve=>{
  dialog.addEventListener('close',()=>resolve(dialog.returnValue==='confirm'),{once:true});
  dialog.showModal();
 });
}
