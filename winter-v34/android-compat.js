(function(){
 // The shipped app's web UI shares its layout with the accepted playground.
 // Keep layout units usable on older updateable WebView versions without device-side testing.
 function viewport(){
  document.documentElement.style.setProperty('--app-height',window.innerHeight+'px');
 }
 viewport();
 window.addEventListener('resize',viewport);
 if(!window.structuredClone)window.structuredClone=function(value){return JSON.parse(JSON.stringify(value));};
 if(!Object.hasOwn)Object.hasOwn=function(value,key){return Object.prototype.hasOwnProperty.call(value,key);};
 if(!Array.prototype.at)Object.defineProperty(Array.prototype,'at',{value:function(index){
  return this[index<0?this.length+index:index];
 },configurable:true,writable:true});
})();
