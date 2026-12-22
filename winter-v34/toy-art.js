import {wheelIcon as pinwheel} from './wheel.js?v=13';
import {quiltMotifs,quiltStyles} from './quilt-style.js?v=16.1';
const svg=body=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" stroke-linecap="round" stroke-linejoin="round" stroke="#8e5b3f" stroke-width="2.6">${body}</svg>`;
const oval=(x,y,a,b,c,stroke='#915733')=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${c}" stroke="${stroke}"/>`;
const orbit=(n,path)=>Array.from({length:n},(_,i)=>`<g transform="rotate(${360*i/n} 60 60)">${path}</g>`).join('');
const face=oval(47,58,2,3,'#59352b','#59352b')+oval(73,58,2,3,'#59352b','#59352b')+
 oval(39,65,5,3,'#fa9881','none')+oval(81,65,5,3,'#fa9881','none');
export const art={
 bow:svg('<path fill="#ef9db0" d="M56 53Q24 19 14 34Q5 60 17 81Q29 88 57 65Q84 89 104 77Q116 58 106 34Q96 19 63 53Z"/><path fill="#dc7a98" d="M54 63L39 102L58 94L65 72L82 102L93 91L68 63Z"/><rect x="51" y="47" width="19" height="24" rx="8" fill="#ffc5ce"/>'),
 hat:svg('<path d="M9 81Q13 68 37 70L87 66Q105 66 113 78Q118 91 100 98Q66 108 20 97Q10 94 9 81Z" fill="#cf915a"/><path d="M21 81Q31 76 31 52Q34 29 49 26Q73 19 87 35L96 76Q76 93 21 81Z" fill="#ffdc9f"/><path d="M28 69Q60 83 93 64L96 76Q67 95 23 81Z" fill="#86ae8e"/><path d="M10 81Q25 92 66 90Q96 88 111 77Q122 87 101 94Q63 105 20 94Q11 91 10 81Z" fill="#ecc184"/><path d="M38 43q6-12 19-11" stroke="#fff0c4" stroke-width="4" fill="none"/>'),
 scarf:svg('<path d="M13 40Q15 23 55 24Q99 21 107 38L103 49Q64 61 17 52Z" fill="#bc7180"/><path d="M72 51Q86 45 96 60Q88 79 99 103L79 111Q67 97 67 81L51 105L35 94Q48 76 54 59Z" fill="#d58488"/><path d="M25 40Q49 50 95 36L104 45Q102 67 62 70Q26 69 15 56L13 44Z" fill="#f1ad9e"/><path d="M28 50q25 15 64-4m-17 53 5 8m4-13 6 10m-45-8 6 5" fill="none" stroke="#ffe1ba"/><ellipse cx="65" cy="60" rx="14" ry="8" fill="#ec9d93"/>'),
 lamp:svg('<ellipse cx="60" cy="98" rx="28" ry="9" fill="#b57b56"/><rect x="56" y="53" width="8" height="43" rx="4" fill="#ba885b"/><path d="M36 26Q61 15 83 26L99 63Q58 76 21 63Z" fill="#ffe49b"/><path d="M61 32L65 42L75 46L65 49L61 61L58 49L47 46L58 42Z" fill="#fff8d8" stroke="none"/>'),
 sleepNest:svg('<ellipse cx="60" cy="69" rx="51" ry="34" fill="#bd8c7f"/><ellipse cx="60" cy="62" rx="43" ry="25" fill="#f4dab1"/><path d="M31 66Q37 44 61 48Q85 44 91 66Q62 83 31 66Z" fill="#ffe9c9" stroke="#cc9d7c"/>'),
 cake:svg('<path d="M25 49L94 40L83 94Q55 106 26 91Z" fill="#e89c77"/><path d="M25 62Q56 72 91 54L87 72Q54 87 26 76Z" fill="#fff0d1"/><path d="M25 49Q39 29 72 28Q95 29 94 40Q69 63 25 49Z" fill="#ffd3cf"/><path d="M57 29Q50 17 60 15Q79 11 73 25L66 35Z" fill="#e97873"/><path d="M58 17l6-5 6 5" fill="none" stroke="#719054"/>'),
 pudding:svg('<ellipse cx="60" cy="88" rx="47" ry="16" fill="#b7d9d4"/><path d="M34 38Q60 24 86 38L97 84Q65 103 23 84Z" fill="#ffd184"/><ellipse cx="60" cy="39" rx="27" ry="12" fill="#b77451"/><path d="M38 51q-1 13 6 19" stroke="#fff1bf" stroke-width="5" fill="none"/>'),
 iceCream:svg('<path d="M35 57L57 108Q60 114 64 107L87 57Z" fill="#ddb477"/><path d="M45 71l24 20m-16-22 23 12m-26 4 24-14m-17 27 14-10" fill="none" stroke="#bb895e"/><path d="M35 61Q15 55 24 43Q22 24 42 22Q59 6 77 23Q96 23 93 42Q103 58 88 64Q75 71 65 61Q51 70 35 61Z" fill="#f6b5c5"/>'),
 fruitPlate:svg('<ellipse cx="60" cy="76" rx="51" ry="29" fill="#a9cfca"/><ellipse cx="60" cy="73" rx="41" ry="20" fill="#e4f2df"/><path d="M47 44Q57 31 69 46Q83 37 88 50Q96 74 70 81Q52 76 47 44Z" fill="#e98879"/><path d="M67 45q4-14 14-13" fill="none" stroke="#6b894d"/><path d="M18 66Q40 40 59 58Q45 92 18 66Z" fill="#f3bc65"/><path d="M22 65q15 10 29-6" fill="none" stroke="#fff3c9"/><g fill="#9c89b5"><circle cx="91" cy="59" r="8"/><circle cx="98" cy="69" r="8"/><circle cx="86" cy="73" r="8"/><circle cx="93" cy="81" r="7"/></g>'),
 rename:svg('<rect x="12" y="26" width="96" height="70" rx="12" fill="#ffedba"/><circle cx="37" cy="58" r="16" fill="#a4c88c"/><path d="M24 62q3-17 15-15 13 1 11 16-8 8-26-1" fill="#7ea768"/><circle cx="33" cy="54" r="2" fill="#54382b"/><circle cx="42" cy="54" r="2" fill="#54382b"/><path d="M59 51h33m-33 11h24m-24 11h29" stroke="#bd875c"/><path d="m87 36 3 5 6 1-5 4 1 6-5-3-5 3 1-6-4-4 6-1z" fill="#f5b952"/>'),
 wheel:pinwheel.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '),
 ball:svg(`<defs><radialGradient id="shine" cx=".32" cy=".23" r=".78"><stop stop-color="#fff" stop-opacity=".45"/><stop offset=".6" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#aa4537" stop-opacity=".24"/></radialGradient></defs>
 <circle cx="60" cy="60" r="52" fill="#ff8376"/>
 <path fill="#ffde63" d="M47 36Q81 4 109 43Q78 20 47 36Q76 67 43 109Q25 77 47 36"/>
 <path fill="#77cece" d="M47 36Q108 22 111 69Q101 92 85 105Q99 57 47 36M47 36Q14 40 15 86Q-1 54 19 28Q28 23 47 36"/>
 <ellipse cx="47" cy="36" rx="13" ry="10" fill="#fff8d3"/><circle cx="60" cy="60" r="52" fill="url(#shine)"/>
 <path d="M24 46Q19 55 21 63" fill="none" stroke="white" stroke-width="5"/>`),
 bear:svg(`<g fill="#ce8049"><circle cx="31" cy="29" r="17"/><circle cx="89" cy="29" r="17"/></g>
 ${[31,89].map(x=>oval(x,29,9,9,'#ffb595')).join('')}
 ${oval(60,85,29,28,'#db9151')+oval(60,90,17,19,'#ffe2ab','none')}
 ${[33,87].map(x=>oval(x,100,15,14,'#da8b49')+oval(x,102,8,7,'#ffcf9a','none')+oval(x,76,13,15,'#ecaa61')).join('')}
 <path fill="#ff7f69" d="M44 64L78 76L75 60L43 77Z"/>
 <g transform="translate(0 -11)">${oval(60,55,37,30,'#efb16a')+face+oval(60,68,14,10,'#ffe8be','none')+oval(60,64,5,3,'#653e2e')}
 <path d="M60 66v4q-5 5 -8 0m8 0q5 5 8 0" fill="none"/><path d="M39 42q8 -8 17 -7" stroke="#ffda92" stroke-width="5"/></g>`),
 flower:svg(`<path d="M61 86V44M59 77Q26 79 25 57Q53 52 59 77M62 75Q73 49 95 58Q91 79 62 75" fill="#91c966" stroke="#5f893d"/>
 <g transform="translate(16 -6) scale(.72)">${orbit(10,oval(60,31,11,22,'#ffd557'))+oval(60,60,24,24,'#cc8349')+face}
 <path d="M53 68q7 8 14 0" fill="none"/></g>
 <path fill="#ed9269" d="M32 83H88L81 108Q60 117 39 108Z"/><rect x="28" y="78" width="64" height="12" rx="6" fill="#ffca89"/>
 <path fill="#fff4cb" stroke="none" d="M60 107Q42 90 60 96Q78 90 60 107"/></svg>`.replace('</svg>','')),
 pillow:svg(`<path fill="#f3a1aa" d="M12 40Q0 12 31 24Q60 14 90 24Q118 13 108 42Q115 60 108 80Q120 105 88 97Q61 107 30 97Q1 109 12 79Q5 60 12 40Z"/>
 <rect x="15" y="27" width="90" height="64" rx="23" fill="#ffdbcb" stroke="#e98c86" stroke-dasharray="4 5"/>
 <path fill="#fff2ae" d="M60 32L69 48L88 51L74 65L77 83L60 75L43 83L46 65L32 51L51 48Z"/>
 <path stroke="#87583b" fill="none" d="M48 58q4 6 8 0m8 0q4 6 8 0m-8 7q-4 5 -8 0"/>`),
 bubbles:svg(`<path fill="#88cfdb" d="M21 56Q13 107 25 110Q49 116 68 108L65 56Z"/>
 <rect x="16" y="44" width="55" height="18" rx="7" fill="#ffb25e"/>
 <path d="M26 70v21" stroke="#eefeff" stroke-width="5"/>${oval(47,85,12,12,'#ffe490')}
 <g transform="rotate(15 90 30)"><path d="M90 102V45" stroke-width="10"/><path d="M90 102V45" stroke="#fe9583" stroke-width="5"/>${oval(90,31,16,19,'#ff9d8b')+oval(90,31,10,13,'#d0f8ff')}</g>
 ${oval(43,25,13,13,'#c8f6ff','#70b5ce')+oval(18,13,7,7,'#ffe6ff','#bf94d5')}<path d="M37 23l3 -4" stroke="white" stroke-width="4"/>`),
 bubble:svg(`<defs><linearGradient id="b" x2=".4" y2="1"><stop stop-color="#81e1ff"/><stop offset=".5" stop-color="#fff" stop-opacity=".32"/><stop offset="1" stop-color="#ffa1cb"/></linearGradient></defs>
 ${oval(60,60,54,54,'url(#b)','#77adcc')}<path d="M22 49Q24 31 44 24M83 90l8 -9" stroke="white" stroke-width="10" fill="none"/>`),
 coin:svg('<circle cx="60" cy="60" r="51" fill="#f8b133" stroke-width="6"/><circle cx="60" cy="57" r="40" fill="#ffdf64" stroke="#ffeaa4" stroke-width="7"/><path fill="#eda122" stroke="#dc8f1c" d="M60 22L70 44L95 47L76 65L81 90L60 77L39 90L44 65L25 47L50 44Z"/>')
};
for(const [id,{colors:[light,cloth,shade,seam,ink],pattern}] of Object.entries(quiltStyles)){
 art[id]=svg(`<path d="M14 39Q15 29 35 27Q69 21 94 27Q105 30 107 42L112 87Q107 99 93 99L25 100Q11 96 9 86Z" fill="${cloth}" stroke="${seam}"/>
 <path d="M16 40Q54 23 99 35M16 89Q46 96 103 90" stroke="${light}" stroke-width="5" fill="none"/>
 <path d="M24 90q8-24 20-39m40-14q-1 29 14 49" stroke="${shade}" opacity=".34" fill="none"/>
 <g fill="${ink}" stroke="none" fill-rule="evenodd"><path transform="translate(39 55) scale(.55)" d="${quiltMotifs[pattern]}"/><path transform="translate(72 70) scale(.64)" d="${quiltMotifs[pattern]}"/><path transform="translate(92 52) scale(.43)" d="${quiltMotifs[pattern]}"/><path transform="translate(49 84) scale(.39)" d="${quiltMotifs[pattern]}"/></g>`);
}
export const navArt=['M3 12L12 4L21 12V21H3ZM10 21V14H14V21','M3 10L5 4H19L21 10Q18 15 15 10Q12 15 9 10Q6 15 3 10M5 13V21H19V13M10 21V16H14V21','M9 6V3H15V6M5 21V10Q5 5 12 5T19 10V21ZM8 20V14H16V20M8 10H16','M4 4H19V21H4ZM2 8H6M2 15H6M10 9H16M10 13H14'].map(d=>`<svg viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" fill="#ffeeaf"><path d="${d}"/></svg>`);
