const $=s=>document.querySelector(s),all=s=>document.querySelectorAll(s)
let ar=false,n=0,view=location.hash==='#journey'?3:0
const slides=[
[['30-day fitness challenge','Own your','next 30.','A personal coach and a training plan that adapts to your effort, at home or in the gym.'],['تحدّي اللياقة في ٣٠ يوم','٣٠ يوم','على طريقتك.','مدرب شخصي وخطة بتتغيّر حسب مجهودك، سواء بتتمرّن في البيت أو في الجيم.']],
[['Mr. Fit','Train at','your pace.','Rate each workout from 1 to 10. Your coach uses that feedback to adjust what comes next.'],['مستر فيت','اتمرّن','على مهلك.','قيّم مجهودك من ١ لـ١٠ بعد التمرين. المدرب بيستخدم تقييمك عشان يظبط التمرين الجاي.']],
[['Miss Fit','Make time','for you.','Only have 10 minutes? Switch to a shorter session and keep your challenge going.'],['ميس فيت','وقت قليل؟','كمّلي التحدّي.','لو عندك ١٠ دقايق بس، اختاري تمرين أقصر وكمّلي التحدّي بتاعك.']]]
function slide(delta){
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
function show(i){
 view=(i+screens.length)%screens.length
 all('.tab').forEach((el,j)=>el.setAttribute('aria-pressed',j===view))
 const name=all('.tab span')[view].textContent
 $('#screen').src=src(view)
 $('#screen').alt=name
 $('#brief').textContent=screens[view][ar?2:1]
 $('#caption').textContent=name+' · '+(view+1)+'/5'
 $('.focus').ariaLabel=$('.expand span').textContent+' '+name
 $('#close').ariaLabel=ar?'إغلاق':'Close'
 all('[data-step]').forEach(btn=>{
  const d=Number(btn.dataset.step)
  btn.ariaLabel=d===1?(ar?'الشاشة التالية':'Next screen'):(ar?'الشاشة السابقة':'Previous screen')
  if(btn.querySelector('img'))btn.querySelector('img').src=src(view+d)
 })
 if(viewer.open)full()
}
function select(i){
 show(i)
 history.replaceState(null,'',view===3?'#journey':'#experience')
}
all('[data-step]').forEach(btn=>btn.onclick=()=>select(view+Number(btn.dataset.step)))
$('.expand').onclick=$('.focus').onclick=()=>{viewer.showModal();full()}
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
 $('#lang span').textContent=ar?'English':'العربية'
 all('[data-ar]').forEach(el=>{el.dataset.en??=el.textContent;el.textContent=ar?el.dataset.ar:el.dataset.en})
 for(const [id,label] of Object.entries({prev:['Previous','السابق'],next:['Next','التالي'],menu:['Menu','القائمة']}))$('#'+id).setAttribute('aria-label',label[+ar])
 slide(0);show(view)
}
$('#prev').onclick=()=>slide(-1)
$('#next').onclick=()=>slide(1)
$('#lang').onclick=()=>{ar=!ar;language();try{localStorage.fcLanguage=ar?'ar':'en'}catch{}}
all('.tab').forEach((el,i)=>el.onclick=()=>select(i))
function menu(open){$('nav').classList.toggle('open',open);$('#menu').setAttribute('aria-expanded',open)}
$('#menu').onclick=()=>menu(!$('nav').classList.contains('open'))
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))menu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)})
all('a[href="#journey"],a[href="#experience"]').forEach(el=>el.onclick=e=>{
 e.preventDefault();show(el.hash==='#journey'?3:0);history.pushState(null,'',el.hash);$('#experience').scrollIntoView()
})
window.onhashchange=()=>{if(['#journey','#experience'].includes(location.hash)){show(location.hash==='#journey'?3:0);$('#experience').scrollIntoView()}}
try{ar=localStorage.fcLanguage==='ar'}catch{}
language()

if(location.hash==='#journey')$('#experience').scrollIntoView()
