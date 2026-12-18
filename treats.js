// All food art shares the original 72 × 64 design box. Contact points in SVG units.
export const contact={apple:[25,16],milk:[36,4],banana:[23,9],carrot:[19,7]};
export function icon(id,stage=0){
 if(id==='berry')return document.querySelector('#fruit').innerHTML;
 const a={
 apple:`<path d="M36 22Q37 11 31 5" stroke="#88552c" stroke-width="4"/>
 <path fill="#97c765" stroke="#628d40" d="M37 14Q41 2 56 5Q52 16 37 14Z"/>
 <path fill="url(#fruitRed)" stroke="#bd4943" d="M36 18C13 6 4 31 17 51Q24 62 36 57Q50 63 58 44Q68 8 36 18Z"/>
 <path fill="none" stroke="#ffe5c6" stroke-width="4" d="M26 22Q20 23 19 30"/>
 ${stage?'<path d="M14 31Q15 15 30 17L36 18Q37 24 31 26Q27 33 20 31Z" fill="#fff3cb" stroke="#d77052"/>':''}`,
 banana:`<path fill="#fff2bf" stroke="#d89d39" d="M35 44Q15 25 19 10Q22 3 29 9Q33 24 49 27Z"/>
 <path fill="url(#fruitGold)" stroke="#c4822b" d="M29 28Q43 35 53 23L57 28Q50 49 33 53Q19 57 9 48Q27 48 30 35Q20 41 8 33Q20 32 22 22Z"/>
 <path fill="#ffe384" stroke="#c4822b" d="M33 30Q50 27 61 48Q50 42 47 48Q48 36 33 30Z"/>
 <path stroke="#fff2aa" fill="none" d="M27 48Q36 46 40 39"/>`,
 milk:`<path fill="#ffc68c" stroke="#b77946" d="M27 18Q26 13 32 11V7C32 1 40 1 40 7V11Q46 13 45 18Z"/>
 <rect x="21" y="21" width="30" height="39" rx="10" fill="#c9e8ed" stroke="#568aa1"/>
 <rect class="level" x="24" y="26" width="24" height="31" rx="5" fill="#fffdf2" stroke="none"/>
 <path d="M44 31h6M46 37h4M44 43h6" stroke="#7dabbd"/>
 <rect x="18" y="15" width="36" height="10" rx="5" fill="#ffb786" stroke="#cb784d"/>
 <path fill="#f49081" stroke="none" d="M34 47Q20 37 29 35Q32 34 34 37Q39 31 41 38Q42 42 34 47Z"/>
 <path d="M26 31v8" stroke="#fff" stroke-width="3"/>`,
 carrot:`<path fill="#91c765" stroke="#55884c" d="M42 44C65 31 67 45 54 47C75 50 62 60 52 52C57 68 42 62 44 50Z"/>
 <path fill="url(#rootOrange)" stroke="#c16130" d="M16 11Q14 3 22 7Q47 18 54 33C61 48 41 58 32 44Q20 27 16 11Z"/>
 <path d="M32 13l-4 5m16 5-6 6m-7 10 5-4" stroke="#da702d" fill="none"/>
 <path d="M46 31q6 6 1 11" stroke="#ffd592" stroke-width="3" fill="none"/>`
 }[id];
 const cut=id==='apple'&&stage?'<circle cx="22" cy="13" r="12"/><circle cx="13" cy="19" r="10"/><circle cx="13" cy="26" r="8"/>'+(stage>1?'<circle cx="40" cy="12" r="17"/><circle cx="53" cy="20" r="12"/>':''):
 id==='carrot'&&stage?'<path d="M0 0H'+(24+stage*13)+'L0 '+(24+stage*13)+'Z"/>':
 id==='banana'&&stage?'<circle cx="24" cy="5" r="14"/>':'';
 return `<svg viewBox="0 0 72 64" aria-hidden="true" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round">
 ${cut?'<defs><mask id="eaten"><rect width="72" height="64" fill="white"/><g fill="black">'+cut+'</g></mask></defs>':''}
 <g ${cut?'mask="url(#eaten)"':''}>${a}</g></svg>`
}
