if(window.MomAlarmPetSave)throw Error('仅供独立浏览器试玩')
let sampleRevision=0
const commitSample=()=>String(++sampleRevision)
window.MomAlarmPetSave={readSave:()=>JSON.stringify({revision:'0'}),commitSave:commitSample,commitContentPurchase:commitSample,commitCare:commitSample,canCommitCare:()=>true}
const yarn=(body)=>`<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400" viewBox="0 0 400 400">
<defs><pattern id="v" width="22" height="20" patternUnits="userSpaceOnUse"><path d="M3 3L11 14 19 3" fill="none" stroke="#ffdfbd" stroke-opacity=".46" stroke-width="5" stroke-linecap="round"/></pattern></defs>
<g stroke="#803f39" stroke-width="7" stroke-linejoin="round" fill="#d25740">${body}</g></svg>`
window.knit={
 hat:yarn(`<circle cx="186" cy="61" r="47" fill="#fff0cc"/>
 <path id="cap" d="M34 255Q33 90 180 90Q333 80 359 259Z"/><use href="#cap" fill="url(#v)"/>
 <path d="M52 188Q190 138 341 193L349 218Q195 165 46 213Z" fill="#ffe7b8" stroke="none"/>
 <rect x="17" y="221" width="369" height="92" rx="37" fill="#f08757"/>
 <path d="M47 264H359" stroke="#b44b39" stroke-dasharray="5 17" stroke-width="60"/>
 <path d="M278 240h63v54h-63z" fill="#fff2cb"/><path d="M310 248l-19 30h38z" fill="#367466" stroke="none"/>`),
 scarf:yarn(`<path id="tail" d="M222 200Q271 301 350 300L322 377Q221 360 168 222Z"/><use href="#tail" fill="url(#v)"/>
 <path d="M336 328L314 382" stroke="#ffe3b0" stroke-width="18"/>
 <path id="wrap" d="M16 155Q20 112 56 126Q186 171 351 114Q392 102 387 160L381 210Q382 248 341 255Q192 302 52 258Q10 246 16 155Z"/><use href="#wrap" fill="url(#v)"/>
 <path d="M27 216Q162 276 375 203" fill="none" stroke="#ffe6b2" stroke-width="15"/>`)
}
