// All food art shares the original 72 × 64 design box. Contact points in SVG units.
export const contact={apple:[25,16],milk:[36,4],banana:[8,26],carrot:[19,7]};
export function icon(id,stage=0){
 if(id==='berry')return document.querySelector('#fruit').innerHTML;
 const a={
 apple:`<path d="M36 22Q37 11 31 5" stroke="#88552c" stroke-width="4"/>
 <path fill="#97c765" stroke="#628d40" d="M37 14Q41 2 56 5Q52 16 37 14Z"/>
 <path fill="url(#fruitRed)" stroke="#bd4943" d="M36 18C13 6 4 31 17 51Q24 62 36 57Q50 63 58 44Q68 8 36 18Z"/>
 <path fill="none" stroke="#ffe5c6" stroke-width="4" d="M26 22Q20 23 19 30"/>
 ${stage?'<path d="M14 31Q15 15 30 17L36 18Q37 24 31 26Q27 33 20 31Z" fill="#fff3cb" stroke="#d77052"/>':''}`,
 banana:`<path fill="url(#fruitGold)" stroke="#b47a27" d="M7 29Q6 23 11 24C27 37 48 35 55 14L54 7L62 5L63 16C70 47 32 76 7 29Z"/>
 <path fill="#f6ad27" stroke="none" d="M12 34C33 56 59 37 62 18C61 52 29 64 12 34Z"/>
 <path fill="none" stroke="#fff6a5" stroke-width="3.6" d="M17 33Q37 45 53 27"/>
 <path fill="#b4c54d" stroke="#97772c" d="M55 15L53 7L62 5L63 16Q60 13 55 15Z"/>
 <path stroke="#80542b" stroke-width="4" d="M54 7L61 5M7 29L10 25"/>
 ${stage?'<path fill="#fff5cf" stroke="#c3862f" d="M21 32Q31 36 37 34Q32 38 32 42Q26 44 25 50Q18 46 15 42Z"/>':''}`,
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
 id==='banana'&&stage?'<path d="M0 0H35V30Q25 32 26 37Q20 36 19 41Q14 41 14 48H0Z"/>':'';
 return `<svg viewBox="0 0 72 64" aria-hidden="true" stroke-width="2.3" stroke-linejoin="round" stroke-linecap="round">
 ${cut?'<defs><mask id="eaten"><rect width="72" height="64" fill="white"/><g fill="black">'+cut+'</g></mask></defs>':''}
 <g ${cut?'mask="url(#eaten)"':''}>${a}</g></svg>`
}
