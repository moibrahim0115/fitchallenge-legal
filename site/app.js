const $=s=>document.querySelector(s),all=s=>document.querySelectorAll(s)
let ar=false,n=0,view=location.hash==='#journey'?3:0
const slides=[
[['30-day fitness challenge','The coach','at the core.','Your sets, effort and recovery shape the next workout in your 30-day plan, at home or in the gym.'],['تحدّي اللياقة في ٣٠ يوم','مخّ المدرب','قلب كل تمرين.','كل مجموعة بتسجّلها وتقييمك للمجهود بيساعدوا المدرب يظبط تمرينك الجاي في البيت أو الجيم.']],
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
 requestHeader()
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
const siteBar=$('body > header'),navMenu=$('#links'),mobileMenu=$('#menu'),extra=$('#extra-toggle')
const mobileNav=matchMedia('(max-width:1050px)')
function closeExtras(){extra.setAttribute('aria-expanded','false')}
function menu(open){
 navMenu.classList.toggle('open',open)
 mobileMenu.setAttribute('aria-expanded',String(open))
 closeExtras()
}
mobileMenu.onclick=()=>{
 const open=!navMenu.classList.contains('open')
 menu(open)
 if(open)navMenu.querySelector('a').focus({preventScroll:true})
}
extra.onclick=()=>extra.setAttribute('aria-expanded',String(extra.getAttribute('aria-expanded')!=='true'))
document.addEventListener('click',e=>{
 if(!e.target.closest('#menu,#extra-toggle'))menu(false)
})
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape')return
 if(navMenu.classList.contains('open')){menu(false);mobileMenu.focus({preventScroll:true})}
 else if(extra.getAttribute('aria-expanded')==='true'){closeExtras();extra.focus({preventScroll:true})}
})
document.addEventListener('focusin',e=>{
 if(!e.target.closest('.extras'))closeExtras()
 if(!e.target.closest('#links,#menu'))menu(false)
})
mobileNav.addEventListener('change',()=>menu(false))

// A fixed header contracts without changing the height of the document.
const areas=['core','method','experience','future','membership','policies'].map(id=>document.getElementById(id))
const linksByArea=new Map(Array.from(navMenu.querySelectorAll('a:not([data-legal])'),a=>[a.hash.slice(1),a]))
let navFrame=0,marked=''
function renderHeader(){
 navFrame=0
 const y=Math.max(0,scrollY),extent=document.documentElement.scrollHeight-innerHeight
 const limit=Math.min(200,innerHeight*.27)
 let active='core'
 for(const area of areas){
  if(area.getBoundingClientRect().top<=limit)active=area.id
 }
 if(active==='experience'&&view===3)active='journey'
 siteBar.classList.toggle('condensed',y>36)
 siteBar.style.setProperty('--read',String(extent>0?Math.min(1,y/extent):0))
 if(marked!==active){
  linksByArea.get(marked)?.removeAttribute('aria-current')
  linksByArea.get(active)?.setAttribute('aria-current','location')
  for(const [name,a] of linksByArea)a.classList.toggle('parent-active',name==='experience'&&(active==='method'||active==='journey'))
  extra.classList.toggle('in-view',active==='policies')
  marked=active
 }
}
function requestHeader(){
 if(!navFrame)navFrame=requestAnimationFrame(renderHeader)
}
window.addEventListener('scroll',requestHeader,{passive:true})
for(const type of ['resize','pageshow','fc-language','hashchange','load'])window.addEventListener(type,requestHeader)
if('ResizeObserver' in window)new ResizeObserver(requestHeader).observe(document.body)
requestHeader()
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
