const graphemes=Intl.Segmenter?new Intl.Segmenter(undefined,{granularity:'grapheme'}):null;
export function normalizeName(input){
 if(typeof input!=='string'||/[\p{Cc}\p{Cf}]/u.test(input))return null;
 const name=input.trim().normalize('NFC');
 const count=graphemes?[...graphemes.segment(name)].length:[...name].filter(x=>!/\p{M}/u.test(x)).length;
 return count>=1&&count<=12?name:null;
}
export function updateName(pet,input,now){
 const name=normalizeName(input);
 if(!name)return 'invalid';
 if(name===pet.name)return 'same';
 if(pet.name){
  if(!pet.shop?.cards)return 'empty';
  pet.shop.cards--;
  pet.shop.cardsUsed=(pet.shop.cardsUsed||0)+1;
 }
 (pet.names??=[]).push({from:pet.name||null,to:name,at:now});
 pet.name=name;
 return 'saved';
}
