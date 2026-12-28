const $=s=>document.querySelector(s),all=s=>document.querySelectorAll(s)
let ar=false,n=0,view=location.hash==='#journey'?3:0
const slides=[
[['30-day fitness challenge','Own your','next 30.','A personal coach and a training plan that adapts to your effort, at home or in the gym.'],['تحدّي اللياقة في ٣٠ يوم','٣٠ يوم','على طريقتك.','مدرب شخصي وخطة بتتغيّر حسب مجهودك، سواء بتتمرّن في البيت أو في الجيم.']],
[['Mr. Fit','Train at','your pace.','Rate each workout from 1 to 10. Your coach uses that feedback to adjust what comes next.'],['مستر فيت','اتمرّن','على مهلك.','قيّم مجهودك من ١ لـ١٠ بعد التمرين. المدرب بيستخدم تقييمك عشان يظبط التمرين الجاي.']],
[['Miss Fit','Make time','for you.','Only have 10 minutes? Switch to a shorter session and keep your challenge going.'],['ميس فيت','وقت قليل؟','كمّلي التحدّي.','لو عندك ١٠ دقايق بس، اختاري تمرين أقصر وكمّلي التحدّي بتاعك.']]]
const lowMotion=matchMedia('(prefers-reduced-motion: reduce)')
const active=new Map()
function play(el,frames,duration=500,delay=0){
 if(lowMotion.matches||!el.animate)return
 active.get(el)?.cancel()
 const motion=el.animate(frames,{duration,delay,easing:'cubic-bezier(.21,.78,.21,1)',fill:'backwards'})
 active.set(el,motion)
 motion.onfinish=()=>{if(active.get(el)===motion)active.delete(el)}
}
lowMotion.addEventListener('change',()=>{for(const m of active.values())m.cancel();active.clear()})
function turnPage(dir){
 if(!dir||lowMotion.matches)return
 const sign=dir*(ar?-1:1)
 if(viewer.open){
 play($('#large'),[{opacity:.35,transform:'translateX('+sign*15+'%)'},{opacity:1,transform:'none'}],330)
 return
 }
 const center=$('.focus'),side=$(dir>0?'.after':'.before')
 const distance=Math.abs(side.offsetLeft+side.offsetWidth/2-center.offsetLeft-center.offsetWidth/2)
 const desktop=side.offsetWidth>0
 const shift=desktop?Math.min(distance,center.offsetWidth*.72):center.offsetWidth*.32
 const tilt=(dx,angle,scale)=>'perspective(1150px) translateX('+dx+'px) rotateY('+angle+'deg) scale('+scale+')'
 play(center,[
  {opacity:.4,transform:tilt(sign*shift,-sign*17,desktop?.77:.94)},
  {opacity:1,transform:tilt(-sign*5,sign*1.6,1.005),offset:.8},
  {opacity:1,transform:'none'}
 ],530)
 if(desktop){
  const behind=$(dir>0?'.before':'.after')
  const x=center.offsetLeft+center.offsetWidth/2-behind.offsetLeft-behind.offsetWidth/2
  play(behind,[{opacity:.95,filter:'brightness(1)',transform:tilt(x,0,center.offsetWidth/behind.offsetWidth)},{}],520)
  play(side,[{opacity:0,transform:tilt(sign*56,-sign*21,.87)},{}],500,45)
 }
 play($('#brief'),[{opacity:0,transform:'translateY(10px)'},{}],330,70)
 play(all('.tab svg')[view],[{transform:'scale(.72)'},{transform:'scale(1.15)'},{transform:'none'}],390)
}
function slide(delta){
 if(delta)play($('.copy'),[{opacity:.25,transform:'translateY(17px)'},{}],410)
 n=(n+delta+3)%3
 const [topic,a,b,p]=slides[n][+ar]
 $('.hero').dataset.slide=n
 $('#topic').textContent=topic
 $('h1').innerHTML=a+'<br><em>'+b+'</em>'
 $('#lead').textContent=p
 $('#count').textContent='0'+(n+1)
 $('.track div').style.width=(n+1)*100/3+'%'
 dispatchEvent(new Event('slide'))
}
const screens=[
 ['home','Check your effort, see today’s exercises and start a full session or a 10-minute workout.','شوف مجهودك وتمارين النهارده، وابدأ الجلسة كاملة أو اختار تمرين ١٠ دقايق.'],
 ['coach','Choose a question for your coach or jump straight into today’s session.','اختار سؤال للمدرب أو افتح تمرين النهارده من المحادثة.'],
 ['calendar','Pick a day to see its exercises, session length and training location.','اختار يوم من التقويم عشان تشوف التمارين ومدتها ومكان التمرين.'],
 ['journey','Check your consistency and compare your training effort over the last two weeks.','تابع نسبة التزامك وقارن مجهودك في التمرين خلال آخر أسبوعين.'],
 ['share','Choose a story or a post, then decide which progress details to share.','اختار ستوري أو بوست، وحدّد تفاصيل التقدّم اللي تحب تشاركها.']
]
const viewer=$('#viewer'),pan=$('.pan')
const src=i=>screens[(i+screens.length)%screens.length][0]+(ar?'-ar':'-en')+'.png'
function zoom(on){
 pan.classList.toggle('zoomed',on)
 $('#zoom').textContent=on?'−':'+'
 $('#zoom').ariaLabel=on?(ar?'تصغير':'Zoom out'):(ar?'تكبير':'Zoom in')
 pan.scrollLeft=(pan.scrollWidth-pan.clientWidth)/2
}
function full(){
 $('#large').src=src(view)
 $('#large').alt=$('#screen').alt
 zoom(false);pan.scrollTop=0
}
let revision=0
function show(i){
 const old=view,token=++revision
 view=(i+screens.length)%screens.length
 all('.tab').forEach((el,j)=>el.setAttribute('aria-pressed',j===view))
 const name=all('.tab span')[view].textContent
 const changed=old!==view
 const direction=changed?Math.sign(i-old):0
 const target=src(view)
 function paint(){
  if(token!==revision)return
  $('#screen').src=target
  for(const d of [-1,1])$(d===1?'.after img':'.before img').src=src(view+d)
  if(viewer.open)full()
  turnPage(direction)
 }
 if(changed&&!lowMotion.matches){
  const incoming=new Image()
  incoming.src=target
  incoming.decode().then(paint,paint)
 }else paint()
 $('#screen').alt=name
 $('#brief').textContent=screens[view][ar?2:1]
 $('#caption').textContent=name+' · '+(view+1)+'/5'
 $('.focus').ariaLabel=$('.expand span').textContent+' '+name
 $('#close').ariaLabel=ar?'إغلاق':'Close'
 all('[data-step]').forEach(btn=>{
  const d=Number(btn.dataset.step)
  btn.ariaLabel=d===1?(ar?'الشاشة التالية':'Next screen'):(ar?'الشاشة السابقة':'Previous screen')

 })
}
function select(i){
 show(i)
 history.replaceState(null,'',view===3?'#journey':'#experience')
}
all('[data-step]').forEach(btn=>btn.onclick=()=>select(view+Number(btn.dataset.step)))
$('.expand').onclick=$('.focus').onclick=()=>{viewer.showModal();full();play($('#large'),[{opacity:0,transform:'scale(.94)'},{}],260)}
$('#close').onclick=()=>viewer.close()
$('#zoom').onclick=$('#large').onclick=()=>zoom(!pan.classList.contains('zoomed'))
document.addEventListener('keydown',e=>{
 if(!viewer.open&&!$('#experience').contains(document.activeElement))return
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
 e.preventDefault();select(view+(e.key==='ArrowRight'?1:-1)*(ar?-1:1))
 }
})
for(const el of [$('.deck'),pan]){
 let point
 el.addEventListener('touchstart',e=>{point=e.touches.length===1?e.touches[0]:null},{passive:true})
 el.addEventListener('touchend',e=>{
 if(!point||el.classList.contains('zoomed'))return
 const dx=e.changedTouches[0].clientX-point.clientX,dy=e.changedTouches[0].clientY-point.clientY
 if(Math.abs(dx)>55&&Math.abs(dx)>Math.abs(dy)*1.6){
 if(e.cancelable)e.preventDefault()
 select(view+Math.sign(dx)*(ar?1:-1))
 }
 point=null
 },{passive:false})
}
function language(){
 document.documentElement.dir=ar?'rtl':'ltr'
 document.documentElement.lang=ar?'ar':'en'
 all('a[data-legal]:not([data-mounted])').forEach(link=>{
  const url=new URL(link.href)
  url.searchParams.set('lang',document.documentElement.lang)
  link.href=url.href
 })
 $('#lang span').textContent=ar?'English':'العربية'
 all('[data-ar]').forEach(el=>{if(el.dataset.en===undefined)el.dataset.en=el.textContent;el.textContent=ar?el.dataset.ar:el.dataset.en})
 for(const [id,label] of Object.entries({prev:['Previous','السابق'],next:['Next','التالي'],menu:['Menu','القائمة']}))$('#'+id).setAttribute('aria-label',label[+ar])
 slide(0);show(view)
 dispatchEvent(new Event('fc-language'))
}
$('#prev').onclick=()=>slide(-1)
$('#next').onclick=()=>slide(1)
$('#lang').onclick=()=>{
 ar=!ar
 language()
 try{localStorage.fcLanguage=ar?'ar':'en'}catch{}
 const dest=new URL(location.href)
 if(dest.searchParams.has('lang')){
  dest.searchParams.set('lang',ar?'ar':'en')
  try{history.replaceState(null,'',dest.href)}catch{}
 }
}
all('.tab').forEach((el,i)=>el.onclick=()=>select(i))
function menu(open){$('nav').classList.toggle('open',open);$('#menu').setAttribute('aria-expanded',open)}
$('#menu').onclick=()=>menu(!$('nav').classList.contains('open'))
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))menu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)})
all('a[href="#journey"],a[href="#experience"]').forEach(el=>el.onclick=e=>{
 e.preventDefault();show(el.hash==='#journey'?3:0);history.pushState(null,'',el.hash);$('#experience').scrollIntoView()
})
window.onhashchange=()=>{if(['#journey','#experience'].includes(location.hash)){show(location.hash==='#journey'?3:0);$('#experience').scrollIntoView()}}
const requestedLanguage=new URLSearchParams(location.search).get('lang')
if(requestedLanguage==='ar'||requestedLanguage==='en'){
 ar=requestedLanguage==='ar'
 try{localStorage.fcLanguage=requestedLanguage}catch{}
}else{
 try{ar=localStorage.fcLanguage==='ar'}catch{}
}
language()

if(location.hash==='#journey')$('#experience').scrollIntoView()

const heroSection=$('.hero')
new IntersectionObserver(([entry])=>{
 heroSection.classList.toggle('paused',!entry.isIntersecting)
}).observe(heroSection)

// A fixed educational example. No personal data, inference, or storage.
{
 const options=all('.core-choices button')
 const outcomes=all('#case-result > div')
 options.forEach((button,i)=>button.addEventListener('click',()=>{
  options.forEach((choice,j)=>choice.setAttribute('aria-pressed',String(i===j)))
  outcomes.forEach((result,j)=>{result.hidden=i!==j})
 }))
}
