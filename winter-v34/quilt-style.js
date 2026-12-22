export const quiltPrice=200;
export const defaultQuilt='creamOrange';
export const quiltStyles={
 creamOrange:{name:'奶油橙被子',colors:['#ffdfb6','#f6b57f','#d88964','#b7775f','#fff1d2'],pattern:'heart'},
 quiltBlue:{name:'星空蓝被子',colors:['#bfdded','#8ab5d6','#5b82ad','#4d6c91','#ffecab'],pattern:'star'},
 quiltPink:{name:'草莓粉被子',colors:['#ffdee1','#f3aebb','#cf859f','#ad667f','#fff0d6'],pattern:'heart'},
 blanket:{name:'薄荷绿被子',colors:['#dfefcf','#a8d0b3','#76a88b','#5b8974','#fff0c7'],pattern:'flower'},
 quiltPurple:{name:'香芋紫被子',colors:['#e5ddf4','#bcabdd','#8f7eb4','#746597','#fff2c8'],pattern:'moon'},
 quiltYellow:{name:'奶油黄被子',colors:['#fff2c7','#eed283','#c5a164','#9b7750','#fff9e2'],pattern:'flower'}
};
export const quiltMotifs={
 heart:'M0 13C-8 6-19-2-12-9Q-6-15 0-7Q6-15 12-9C19-2 8 6 0 13Z',
 star:'M0-14L4-5L14-4L7 3L9 13L0 8L-9 13L-7 3L-14-4L-4-5Z',
 flower:'M0-5C-11-19 10-19 3-5C20-12 20 9 5 5C14 19-8 21-4 6C-20 11-19-10 0-5ZM0-3A3 3 0 1 0 0 3A3 3 0 1 0 0-3Z',
 moon:'M7-13A14 14 0 1 0 12 10Q-4 14-4-1Q-4-10 7-13Z'
};
export const quiltKeys=Object.keys(quiltStyles).filter(id=>id!==defaultQuilt);
