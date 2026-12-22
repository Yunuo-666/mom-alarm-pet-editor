// Time is clip time in milliseconds. The last bite commits care exactly once.
export const foods={
 berry:{name:'草莓',gain:20,bites:[695],duration:3840},
 apple:{name:'苹果',gain:25,bites:[750,1870,3150],duration:4910},
 banana:{name:'香蕉',gain:30,bites:[905,2300],duration:4160},
 milk:{name:'牛奶',gain:15,bites:[890,1530,2530,3280],duration:4880},
 carrot:{name:'胡萝卜',gain:20,bites:[680,1150,1820,2390],duration:3890}
};
export const ids=Object.keys(foods);
export const lightAt=h=>h>=6&&h<17?'day':h>=17&&h<19?'dusk':'night';
export const levels=['喜欢','很喜欢','最喜欢'];
export function tastes(id){
 const offset=parseInt(id.replace(/-/g,'').slice(0,6),16)||0;
 return Object.fromEntries(ids.map((k,i)=>[k,[2,0,1,1,0][(i+offset)%5]]))
}
