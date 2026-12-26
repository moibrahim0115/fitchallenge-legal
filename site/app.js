const $=s=>document.querySelector(s),all=s=>document.querySelectorAll(s)
let ar=false,n=0,view=location.hash==='#journey'?1:0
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
function show(i){
 view=i
 all('.tab').forEach((el,j)=>el.setAttribute('aria-pressed',j===i))
 $('#screen').src=['home','journey'][i]+(ar?'-ar':'-en')+'.png'
 $('#screen').alt=all('.tab strong')[i].textContent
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
all('.tab').forEach((el,i)=>el.onclick=()=>show(i))
function menu(open){$('nav').classList.toggle('open',open);$('#menu').setAttribute('aria-expanded',open)}
$('#menu').onclick=()=>menu(!$('nav').classList.contains('open'))
document.addEventListener('click',e=>{if(!e.target.closest('#menu'))menu(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)})
all('a[href="#journey"],a[href="#experience"]').forEach(el=>el.onclick=e=>{
 e.preventDefault();show(+(el.hash==='#journey'));history.pushState(null,'',el.hash);$('#experience').scrollIntoView()
})
window.onhashchange=()=>{if(['#journey','#experience'].includes(location.hash))show(+(location.hash==='#journey'))}
try{ar=localStorage.fcLanguage==='ar'}catch{}
language()
