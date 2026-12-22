import {defaults,catalog} from '../rig.js?v=6'
import {loadFaces} from '../head.js?v=2'
import {project,sample,render} from '../timeline2.js?v=2'
import {babyPose,stagePose} from '../growing.js?v=13'
import {drawWear} from '../wear.js?v=16.1'
import {art} from './art.js'
const {sin,cos,PI}=Math
const images=new Map(),base=defaults(),clips=project(base).clips
const breath=clips.find(c=>c.name.endsWith('轻微呼吸'))
// Split at the arm seam so belly paint and upper arms sit behind the hands.
const clipWith=layers=>({...clips[0],base:{...base,layers}})
const cut=base.layers.findIndex(l=>l.id==='leftArm')
const torso=clipWith(base.layers.slice(0,cut))
const upper=clipWith([{...base.layers.find(l=>l.id==='body'),visible:false},...base.layers.slice(cut)])
const key=id=>catalog[id].options[id].path
const limbs=[]
export async function load(){
 await Promise.all([loadFaces(images),...Object.keys(catalog).map(async id=>{
  let img=new Image();img.src=key(id);await img.decode();images.set(key(id),img)
  if(!/Arm|Foot|tail/.test(id))return
  const layer=()=>{let a=document.createElement('canvas');a.width=img.width;a.height=img.height;return a.getContext('2d')}
  const target=layer(),masks=[1,2,3].map(n=>{
   let m=layer(),{stain}=art(m)
   if(id!=='tail'||n>=2){
    stain(id==='leftArm'?111:77,id==='tail'?117:img.height*.64,.52+n*.12,-.35)
    if(n>=2)stain(img.width*.62,46,.47,.45)
    if(n===3)stain(53,76,.76,.2)
   }
   m.globalCompositeOperation='destination-in';m.drawImage(img,0,0)
   return m.canvas
  })
  limbs.push((n,a)=>{
   if(!n||a===0){images.set(key(id),img);return}
   target.clearRect(0,0,img.width,img.height);target.globalAlpha=1;target.drawImage(img,0,0)
   target.globalAlpha=a;target.drawImage(masks[n-1],0,0);images.set(key(id),target.canvas)
  })
 })])
}
let last
export function pet(c,{t,stage,disease:d,level,dirty,fade,act,u,bath,contact,lean,low,hungry,wear,finish,basePose,maturity,slots,treatmentProgress}){
 const {at,oval,path,stain,glow,drop}=art(c)
 const sleep=act===12,rest=act===10,feed=act===11,play=act===13
 const relief=act===8||act===9||rest||feed||play
 const recovered=act===7||level===3
 if(recovered)d=0
 let k=d?[.68,1,.42][level]:0
 if(level===2)k*=1-.38*(treatmentProgress??Math.min(t/10,1))
 const phase=(t/(d===4?8:5.4)*[.86,1.22,.57,1][level]+.08)%1
 const burst=phase<.56?sin(PI*phase/.56)**2:0
 const pulse=(center,width)=>Math.exp(-(((phase-center)/width)**2))
 const symptom=sleep||relief||bath?0:k
 let blink=t%3.8>3.61,beat=sin(t*2),rub=d===2?burst*symptom:0
 let itch=d===3?burst*symptom:0,yawn=d===4?burst*symptom:0
 let sneeze=d===1?(pulse(.34,.042)-.48*pulse(.23,.08))*symptom:0
 const joy=(act===7?sin(PI*u)**2:finish)+(play?sin(PI*u)**2:0)
 const soothe=relief?sin(PI*u)**2:contact
 const sad=k>0&&!sleep&&soothe<.24&&finish<.12
 const tired=d===4||low||sleep
 const cycle=(t/(tired?5.8:3.65))%1*breath.durationMs
 const wave=sin(t*13),jump=joy*Math.max(0,sin(PI*4*u))
 let eye=sleep||blink||sneeze>.35||itch>.72||yawn>.45||soothe>.53?'closed':
  sad&&(d===4||level===1&&beat<.45||rub>.4)||low&&!soothe?'half':'open'
 const chew=feed&&u>.43
 const mouth=sad?'small':sleep?'smile':chew&&wave>0?'small':joy>.18?'open':soothe||tired||hungry?'smile':'open'
 const pose={
  root:{scaleX:sample(breath,'root','scaleX',cycle),scaleY:sample(breath,'root','scaleY',cycle),y:-86*jump+15*sneeze,rotation:finish*3*sin(t*23)+itch*1.7*wave+rub*2*sin(t*5)},
  tail:{rotation:(sleep?1:k?3:9)*sin(t*2.4)+joy*14*wave},
  head:{nod:sleep?.6:Math.min(1,k*.34+rub*.42+yawn*.58+sneeze+.21*soothe),
   tilt:sleep?-8:sin(t*1.48)*1.4+(d===2?-6: d===4?5:-3)*k+rub*3*sin(t*4)+lean*5+soothe*4+finish*6*sin(t*21),
   shiftY:sleep?22:10*k+16*yawn+14*sneeze+6*soothe,shake:itch*.35*wave+finish*.74*sin(t*24),stretch:-.024*rub},
  leftEye:{expression:eye},rightEye:{expression:eye},mouth:{expression:mouth,opacity:sad?0:1},
  shadow:{opacity:bath?0:1}
 }
 for(const [id,sign] of [['leftArm',1],['rightArm',-1]]){
  const hold=d===2&&!sleep?(1-.64*soothe):0
  const scratch=sign<0?itch:0,wipe=sign>0&&d===1?pulse(.18,.105)*symptom:0
  pose[id]={x:sign*(hold*89+rub*23*cos(t*6)+scratch*42+wipe*84),
   y:hold*24+sign*rub*18*sin(t*6)-scratch*(14+25*wave)-wipe*45,
   rotation:sign*(beat*3+hold*9+rub*13*sin(t*6)-scratch*(19+17*wave)-wipe*73-joy*(64+20*wave)-contact*13)}
 }
 const stamp=dirty+':'+fade.toFixed(2)
 if(last!==stamp){limbs.forEach(f=>f(dirty,fade));last=stamp}
 const draft=basePose&&!d&&!act?basePose:stagePose(babyPose(pose,maturity??(stage?1:0)),['newborn','young','middle','late'][stage])
 const lower=render(c,torso,0,images,draft)
 function follow(m,draw){c.save();c.transform(m.a,m.b,m.c,m.d,m.e,m.f);draw();c.restore()}
 follow(lower.body.parent,()=>{
  c.save();c.globalAlpha=fade
  if(dirty)stain(515,899,.53,-.4)
  if(dirty>=2){stain(552,852,.87,.4);stain(466,707,.6,-.22)}
  if(dirty===3){stain(560,770,.9,-.4);stain(534,660,.55,.18)}
  c.restore()
  if(d===3)for(let [x,y] of [[646,704],[610,739],[645,779]]){
   oval(x,y,49,39,glow(x,y,45,'#ff816eac','#fa938000'))
   oval(x,y,10,7,'#ea766393')
  }
  if(d===2&&!sleep){
   for(const [x,y,sign,id] of [[321,770,1,'leftArm'],[779,777,-1,'rightArm']]){
    const a=pose[id]
    at(x,y,()=>{
     c.scale(sign,1)
     const span=Math.abs(a.x)+29
     const g=c.createLinearGradient(0,-52,0,58)
     ;['#e9f3a4','#dce990','#c8d875','#afc15e'].forEach((color,i)=>g.addColorStop(i/3,color))
     path('M0 -48 Q-30 14 13 50 Q52 80 '+span+' 44 L'+span+' -46 Q47 -60 0 -48',g)
     path('M6 42 Q24 66 '+span+' 42',null,'#99a745',8)
    },sign*Math.atan2(a.y,Math.abs(a.x)+42))
   }
  }
 })
 const rig=render(c,upper,0,images,draft)
 follow(rig.mouth.parent,()=>{
  c.save();c.globalAlpha=fade
  if(dirty>=2)stain(349,395,.68,-.42)
  if(dirty===3){stain(683,339,1,.28);stain(438,318,.82,-.38);stain(764,601,.65,-.3);stain(340,595,.56,.35)}
  c.restore()
  if(d===1)oval(538,545,40,21,glow(538,546,38,'#e88065e0','#ff928000'))
  if(sad){
   if(d===4){
    for(const x of [420,663])oval(x,565,47,13,glow(x,565,47,'#b07a5b50','#b07a5b00'))
   }
   for(let x of [420,663])at(x,458,()=>{
    c.scale(x===420?1:-1,1)
    path(d===3?'M-28 -17Q0 3 27 5':'M-28 3Q8 2 26 -16',null,'#73662f',7+k*3)
   })
   if(yawn>.17||sneeze>.25)oval(540,590,19+18*yawn,15+29*yawn,'#a25843','#9d6243',5)
   else path(d===3?'M504 595Q520 580 536 592T572 589':'M505 599Q536 569 573 598',null,'#925c3e',10)
   if(d===1){
    drop(526,557+6*beat,.52+.16*beat)
    if(sneeze>.15)for(let i=-1;i<=1;i++)drop(538+i*75*sneeze,594+100*sneeze,.6*sneeze)
   }
  }
  if(feed&&u<.68||act===9&&u<.68){
   const f=Math.max(0,1-u/.52)
   at(534+230*f,589+110*f,()=>{
    if(feed){oval(0,0,36,33,'#ee6958','#b1593b');oval(10,-31,19,9,'#8ca84b');oval(-14,-9,7,9,'#ffd9b6')}
    else{path('M0 0L151 48',null,'#669c9c',21);oval(0,0,44,19,'#e6ffff','#669c9c');oval(0,-6,32,9,'#f7ad64')}
   },0,Math.min(1,Math.max(.01,(.68-u)*6)))
  }
  if((rest||act===8)&&soothe>.01)at(520+sin(t*6)*90,253-134*(1-soothe),()=>{
   c.globalAlpha=soothe;oval(0,0,69,48,'#fff1d4','#bb8657')
   for(let i=-1;i<=1;i++)oval(i*41,24-i*i*9,20,24,'#fff1d4')
  })
 })
 if(!bath)drawWear(c,rig,slots??[{},{headwear:'bow'},{headwear:'hat'},{neckwear:'scarf'}][wear],stage?1:.94)
 return rig
}
