// All positions are in V0.6 pixels. Draw each transparent stain in its part's rest space.
export function art(c){
 const {sin,cos,PI}=Math
 function at(x,y,f,r=0,s=1){c.save();c.translate(x,y);c.rotate(r);c.scale(s,s);f();c.restore()}
 function paint(p,color,line,w=5){
  if(color){c.fillStyle=color;c.fill(p)}
  if(line){c.lineJoin=c.lineCap='round';c.strokeStyle=line;c.lineWidth=w;c.stroke(p)}
 }
 function oval(x,y,w,h,color,line,d){let p=new Path2D();p.ellipse(x,y,w,h,0,0,2*PI);paint(p,color,line,d)}
 function path(p,...a){paint(new Path2D(p),...a)}
 function grad(g,colors){colors.forEach((a,i)=>g.addColorStop(i/(colors.length-1),a));return g}
 const linear=(x,y,u,v,...colors)=>grad(c.createLinearGradient(x,y,u,v),colors)
 const glow=(x,y,r,...colors)=>grad(c.createRadialGradient(x,y,0,x,y,r),colors)
 function stain(x,y,s,r){
  at(x,y,()=>{
   const grain=sin(x*45+y*17)
   c.scale(grain<0?-1:1,.71+.32*grain)
   c.globalAlpha*=.73+.19*cos(x*3)
   // Soft clay underpainting, streaks and broken edges
   oval(0,0,78,48,glow(0,0,74,'#80563999','#945a3380','#ab824000'))
   path(grain<-.25?'M-72 2 Q-65 -26 -10 -24 T61 -11 Q34 -4 59 4 T-14 17 Q-66 29 -72 2':'M-61 3Q-63 -12 -39 -15C-19 -47 4 -15 28 -25Q56 -29 46 -9Q78 -4 52 14C34 20 40 33 13 26Q1 39 -23 20Q-58 32 -61 3',linear(0,-28,0,32,'#ac783f55','#805232ac','#a6713f77'))
   for(let i=0;i<25;i++)oval(70*sin(i*74+grain),42*cos(41*i+grain),2+i%6,1+i%4,i%4?'#75472650':'#ffe19a63')
   path('M-45 2Q-22 -13 9 -10M-8 14L28 10',null,'#ffdaa444',4)
  },r,s)
 }
 function bubble(x,y,r,tint='#cdf5ff'){
  oval(x,y,r,r,glow(x-r*.22,y-r*.3,r*1.36,'#ffffffac',tint+'66','#b6e4f5c9','#fffef4ed'),'#fffef9dc',Math.max(1,r*.055))
  at(x,y,()=>{path('M-70 -27Q-56 -65 -19 -71',null,'white',13);oval(26,61,17,7,'#fff5de')},0,r/100)
 }
 function drop(x,y,s){
  at(x,y,()=>{path('M0 -19 Q-24 8 -8 15Q8 24 12 6Q12 -2 0 -19',linear(-10,0,11,0,'#efffff','#9ddbeecc','#6abed6bb'),'#e7ffff',2);oval(-4,4,3,5,'white')},0,s)
 }
 const wood='#925731'
 function back(t){
  oval(608,1110,548,84,'#586c383b')
  oval(603,899,535,137,linear(0,760,0,960,'#ffedb7','#e9a457','#c07b43'),wood,8)
  oval(603,901,499,111,linear(0,780,0,907,'#925130','#ce8643','#f8bf76'),wood)
  oval(603,925,488,100,linear(0,826,0,985,'#5fbdc5','#97e5de','#dffff2'),'#fffae2',7)
  for(let i=0;i<10;i++)oval(188+i*91,905+15*sin(i+t*3),29,4,'#f5ffffa0')
 }
 function front(t){
  const shell='M69 893 Q79 945 207 966 Q600 1044 997 966 Q1120 941 1137 893 L1085 1091 C1031 1214 163 1214 120 1091Z'
  path(shell,linear(85,0,1100,0,'#b36a39','#efab60','#ffcf85','#f7b96e','#d68a4b','#a85c34'),wood,8)
  c.save();c.clip(new Path2D(shell))
  for(let i=-5;i<=5;i++)at(603+i*97,980,()=>{
   path('M0 -80V230',null,'#995830',6);path('M6 -80V230',null,'#ffdd98',4)
   for(let j=1;j<=4;j++)at(18*j,i*9,()=>path('M0 -90C-16 45 14 48 0 98T2 219',null,'#95481b30',3),0,1)
   if(i%3===0)oval(44,69,9,23,null,'#9d502c42',4)
  },i*.046)
  path('M65 935 C211 1067 985 1067 1142 935',null,'#6c392846',51)
  for(const [dy,col,w] of [[0,'#774634',35],[-1,'#87a69b',25],[-9,'#e5f4d3',6]])at(0,dy,()=>path('M90 1024 C166 1170 1047 1170 1121 1024',null,col,w))
  c.restore()
  const rim='M69 898 C77 1050 1128 1050 1137 898'
  path(rim,null,wood,40);path(rim,null,linear(0,890,0,1025,'#ffefbd','#ffce83','#e89a54'),28)
  at(0,-8,()=>path(rim,null,'#ffeab0',7))
  for(let i=-5;i<=5;i++)oval(603+i*94,1133-81*(i/5)**2,7,7,'#ffe3a4',wood,3)
  for(let i=0;i<21;i++){
   const x=164+i*44
   bubble(x,975-58*((x-603)/440)**2+6*sin(3*t+i),13+11*(1+sin(7*i+t)))
  }
 }
 function shower(x,y,t){
  const dir=x<560?1:-1
  at(x,y,()=>{
   c.scale(dir,1)
   for(let i=-4;i<=4;i++){
    const u=i*12,v=i*18
    path('M'+u+' -218L'+v+' 0',null,'#b2e8fa9a',8)
    for(let j=0;j<3;j++){
     let f=(t*2.1+j/3+.12*i+1)%1
     oval(u+(v-u)*f,-218*(1-f),3,10,'#f6ffffec')
    }
    drop(v+sin(t*7+i)*13,-19+18*sin(t*12+i*5),.55)
   }
   path('M25 -271Q91 -340 191 -289L236 -252Q246 -223 214 -219L153 -262Q110 -281 65 -236Z',linear(0,-320,0,-230,'#fff2b3','#ffbe72','#d77a4e'),wood,7)
   path('M-79 -226Q-65 -315 1 -305Q63 -309 81 -226Z',linear(-78,0,77,0,'#67b4af','#dcfff1','#85d8cd','#4b9e9c'),'#497f79',7)
   oval(0,-228,83,22,'#d9f7e9','#497f79',7)
   for(let j=-3;j<=3;j++)oval(j*20,-228,5,4,'#488b88')
  })
 }
 function towel(x,y,t){
  at(x,y,()=>{
   path('M-132 -33Q-128 -88 -71 -73Q-25 -96 62 -62Q121 -78 130 -14L152 46Q132 89 76 79Q32 66 -58 86Q-138 98 -147 51Z',linear(0,-80,0,85,'#fff6d8','#ffdaa3','#ffbd95','#e89572'),'#bb724f',6)
   path('M-133 40Q-91 64 -29 43T139 39',null,'#fff4d9',17)
   path('M-111 -37Q-87 -58 -52 -49M-73 18Q-39 -9 11 -4M55 -44Q86 -28 87 3',null,'#fff5d898',12)
   for(let i=0;i<67;i++)oval(115*sin(i*5),49*cos(32*i),4,3,'#fff6d459')
  },sin(t*8)*.18)
 }
 return {at,oval,path,glow,stain,bubble,drop,front,back,shower,towel}
}
