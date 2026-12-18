// Time is clip time in milliseconds. The last bite commits care exactly once.
export const foods={
 berry:{name:'草莓',gain:20,bites:[592],duration:3620},
 apple:{name:'苹果',gain:25,bites:[620,1450,2290],duration:4040},
 banana:{name:'香蕉',gain:30,bites:[780,1880],duration:3670},
 milk:{name:'牛奶',gain:15,bites:[810,1490,2170,2850],duration:4230},
 carrot:{name:'胡萝卜',gain:20,bites:[560,1060,1560,2050],duration:3530}
};
export const ids=Object.keys(foods);
export const lightAt=h=>h>=6&&h<17?'day':h>=17&&h<19?'dusk':'night';
export const levels=['喜欢','很喜欢','最喜欢'];
export function tastes(id){
 const offset=parseInt(id.replace(/-/g,'').slice(0,6),16)||0;
 return Object.fromEntries(ids.map((k,i)=>[k,[2,0,1,1,0][(i+offset)%5]]))
}
