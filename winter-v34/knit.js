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
 scarf:yarn(`<path id="tail" d="M240 196Q244 253 203 321L259 344Q295 265 293 186Z"/><use href="#tail" fill="url(#v)"/>
 <path d="M216 301L269 323" stroke="#ffe3b0" stroke-width="14"/>
 <path id="wrap" d="M17 148Q8 107 61 125Q192 202 345 118Q390 99 382 148Q388 204 328 222Q177 287 44 205Q15 185 17 148Z"/><use href="#wrap" fill="url(#v)"/>
 <path d="M30 173Q180 279 369 164" fill="none" stroke="#ffe6b2" stroke-width="12"/>`)
}
