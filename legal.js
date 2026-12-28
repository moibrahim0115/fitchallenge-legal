// One reader shared by the public documents and the inline tabs on /site/.
(() => {
  'use strict'
  const root = document.documentElement
  const embedded = document.currentScript.hasAttribute('data-embed')
  const base = new URL('.', document.currentScript.src)
  const here = new URL(location.href)
  const ar = () => root.lang === 'ar'
  const idIn = (id, lang) => id.replace(/-ar$/, '') + (lang === 'ar' ? '-ar' : '')
  const msg = (en, arabic) => ar() ? arabic : en
  const list = (el, selector) => Array.from(el.querySelectorAll(selector))
  const normal = s => s.toLowerCase().normalize('NFKD')
    .replace(/[\u0300-\u036f\u0640\u064b-\u065f\u0670]/g,'')
    .replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[٠-٩]/g,n=>'٠١٢٣٤٥٦٧٨٩'.indexOf(n))
    .replace(/[.,/?!،؟\u2010-\u2015-]/g,' ').trim()
  const readers = new WeakMap()

  function initReader(doc, onToggle) {
    if (readers.has(doc)) return readers.get(doc)
    const rows = list(doc, 'details')
    const field = doc.querySelector('input')
    const group = doc.querySelector('.lr-list')
    const tools = doc.querySelector('.lr-tools')
    const reset = doc.querySelector('.lr-clear')
    const expand = doc.querySelector('.lr-all')
    const status = doc.querySelector('.lr-status')
    const index = rows.map(row => normal(row.textContent))
    let saved = null
    const visible = () => rows.filter(row => !row.hidden)
    function sync() {
      if (!tools) return
      const shown = visible()
      expand.hidden = !shown.length
      expand.querySelector('span').textContent = shown.every(row => row.open)
        ? msg('Collapse all','طيّ الكل') : msg('Expand all','عرض الكل')
    }
    function filter() {
      const value = normal(field.value)
      const words = value.split(/\s+/)
      if (value && !saved) saved = rows.map(r => r.open)
      rows.forEach((row,i) => {
        row.hidden = Boolean(value) && !words.every(word => index[i].includes(word))
        row.classList.remove('lr-first')
        if (value) row.open = !row.hidden
        else if (saved) row.open = saved[i]
      })
      if (!value) saved = null
      const shown = visible()
      group.hidden = shown.length === 0
      if (shown.length) shown[0].classList.add('lr-first')
      reset.hidden = !field.value
      status.textContent = !value ? '' : shown.length ?
        msg('Matching sections · ', 'البنود المطابقة · ') + shown.length.toLocaleString(ar()?'ar-EG':'en')
        : msg('No matches. Try a different word.', 'لم نجد نتيجة. جرّب كلمة أخرى.')
      sync()
    }
    function clear() { if (field && field.value) { field.value = ''; filter() } }
    if (tools) {
      tools.hidden = false
      field.addEventListener('input',filter)
      field.addEventListener('keydown',e => { if (e.key === 'Escape') clear() })
      reset.onclick = () => { clear(); field.focus() }
      expand.onclick = () => {
        const shown = visible()
        const open = shown.some(row => !row.open)
        shown.forEach(row => { row.open = open })
        sync()
      }
    }
    let last = ''
    for (const row of rows) {
      row.addEventListener('toggle', sync)
      row.querySelector('summary').addEventListener('click', () => {
        last = row.open ? '' : row.id
        if (onToggle) onToggle(last)
      })
    }
    const api = {
      doc, clear,
      selected: () => {
        const opened = visible().filter(row=>row.open)
        const picked = opened.find(r=>r.id === last)
        return picked ? picked.id : opened.length===1 ? opened[0].id : ''
      },
      reveal(fragment) {
        clear()
        const target = rows.find(r => r.id === idIn(fragment,doc.lang))
        if (target) {
          target.open = true
          last = target.id
          sync()
        }
        return target
      },
      beforePrint() {
        const previous = rows.map(row=>[row.hidden,row.open])
        const wasHidden = group.hidden
        group.hidden = false
        rows.forEach(row=>{row.hidden=false;row.open=true})
        return () => {
          group.hidden = wasHidden
          rows.forEach((row,i)=>{[row.hidden,row.open]=previous[i]})
          sync()
        }
      }
    }
    sync()
    readers.set(doc, api)
    return api
  }
  function printSupport(getReader) {
    let restore
    addEventListener('beforeprint', () => {
      const reader = getReader()
      if (restore || !reader) return
      restore = reader.beforePrint()
      if (embedded) document.body.classList.add('lr-print')
    })
    addEventListener('afterprint', () => {
      if (restore) restore()
      restore = null
      document.body.classList.remove('lr-print')
    })
  }
  function direct() {
    // Keep the existing email confirmation callback in charge of auth URLs.
    const fragment = new URLSearchParams(here.hash.slice(1))
    if (['code','token','token_hash','access_token','refresh_token','type','error']
      .some(k=>here.searchParams.has(k)||fragment.has(k))) return
    const locale = here.searchParams.get('lang')
    let lang = 'en'
    try { if (localStorage.fcLanguage === 'ar') lang='ar' } catch {}
    if (locale === 'ar' || locale === 'en') lang=locale
    else if (here.hash.endsWith('-ar')) lang='ar'
    root.lang=lang
    root.dir=ar()?'rtl':'ltr'
    root.classList.add('lr-ready')
    document.title='FitChallenge — '+msg(root.dataset.nameEn,root.dataset.nameAr)
    try { localStorage.fcLanguage=lang } catch {}
    document.addEventListener('DOMContentLoaded', () => {
      const doc=document.getElementById('doc-'+lang)
      document.querySelector('.docs').setAttribute('aria-label',msg('Legal documents','المستندات القانونية'))
      for (const a of list(document,'[data-page],[data-home]')) {
        const dest=new URL(a.href)
        dest.searchParams.set('lang',lang)
        a.href=dest.href
      }
      const other=ar()?'en':'ar'
      const change=document.querySelector('[data-switch][lang="'+lang+'"]')
      const translation=id=>{change.href='?lang='+other+(id?'#'+idIn(id,other):'#top')}
      const reader=initReader(doc,translation)
      function go() {
        const raw=location.hash.slice(1)
        if (!raw || raw==='top'||raw==='main'||raw==='doc-'+lang) {translation('');return}
        const target=reader.reveal(raw)
        if (!target) return
        translation(target.id)
        if (target.id !== raw) history.replaceState(history.state,'','#'+target.id)
        const top=target.getBoundingClientRect().top+scrollY-document.querySelector('header').offsetHeight-15
        scrollTo({top:Math.max(0,top),behavior:'instant'})
      }
      addEventListener('hashchange',go)
      go()
      if(here.hash) addEventListener('load',()=>{
        // Some embedded browsers do their own fragment scroll after first paint.
        const align=()=>{
          if (location.hash.replace(/-ar$/,'')===here.hash.replace(/-ar$/,'')) go()
        }
        requestAnimationFrame(align)
      },{once:true})
      printSupport(()=>reader)
    })
  }

  function site() {
    const area = document.getElementById('policies')
    const strip = area.querySelector('.lr-strip')
    const tabs = area.querySelector('.lr-tabs')
    const back = area.querySelector('.lr-back')
    const names = ['terms','privacy']
    const panels = names.map(key=>document.getElementById('panel-'+key))
    const buttons = names.map(key=>document.getElementById('tab-'+key))
    const sources = new Map()
    const links = list(document,'a[data-legal]')
    const nav = list(document,'#links a[data-legal]')
    const route = () => /^#(terms|privacy)(?:\/([a-z-]+))?$/.exec(location.hash)
    let current = 'terms', reader, returnPoint, generation=0
    function labels() {
      area.setAttribute('aria-label',msg('Terms and privacy','الشروط والخصوصية'))
      tabs.setAttribute('aria-label',area.getAttribute('aria-label'))
      back.setAttribute('aria-label',msg('Return to previous position','الرجوع للمكان السابق'))
    }
    labels()
    tabs.setAttribute('role','tablist')
    names.forEach((key,i)=>{
      buttons[i].setAttribute('role','tab')
      buttons[i].setAttribute('aria-controls',panels[i].id)
      panels[i].setAttribute('role','tabpanel')
      panels[i].setAttribute('aria-labelledby',buttons[i].id)
      panels[i].tabIndex=0
    })
    function urlFor(key) {
      const url=new URL(key+'.html',base)
      url.searchParams.set('lang',root.lang)
      return url
    }
    function mount(a) {
      const dest=new URL(a.href)
      const key=names.find(k=>dest.pathname===urlFor(k).pathname)
      if (!key || dest.origin!==base.origin) return
      a.href='#'+key+(dest.hash?'/'+dest.hash.slice(1).replace(/-ar$/,''):'')
      a.dataset.mounted=key
    }
    links.forEach(mount)
    function getSource(key) {
      if (!sources.has(key)) {
        const docURL = new URL(key+'.html?v=tabs2',base)
        sources.set(key,fetch(docURL).then(async res=>{
          if(!res.ok) throw new Error('Document unavailable')
          const parsed=new DOMParser().parseFromString(await res.text(),'text/html')
          const articles={}
          for(const lang of ['ar','en']) {
            const article=parsed.getElementById('doc-'+lang)
            if (!article || article.dataset.document!==key || !article.querySelector('details')) throw new Error('Invalid document')
            articles[lang]=article
          }
          return articles
        }).catch(error=>{sources.delete(key);throw error}))
      }
      return sources.get(key)
    }
    function renderDoc(source,key) {
      const doc=document.importNode(source[root.lang],true)
      doc.id='inline-'+key+'-'+root.lang
      const head=doc.querySelector('h1')
      const title=document.createElement('h2')
      title.className=head.className
      while(head.firstChild)title.appendChild(head.firstChild)
      head.replaceWith(title)
      for(const link of list(doc,'a[data-page]')) {
        const absolute=new URL(link.getAttribute('href'),base)
        absolute.searchParams.set('lang',root.lang)
        link.href=absolute.href
        mount(link)
      }
      return doc
    }
    function selectTab(key) {
      current=key
      names.forEach((name,i)=>{
        const selected=name===key
        buttons[i].setAttribute('aria-selected',String(selected))
        buttons[i].tabIndex=selected?0:-1
        panels[i].hidden=!selected
      })
      mark()
    }
    function mark() {
      const visible=area.getBoundingClientRect().top<=document.querySelector('header').offsetHeight+48
        &&area.getBoundingClientRect().bottom>150
      nav.forEach(a=>{
        if (visible && a.dataset.mounted===current) a.setAttribute('aria-current','location')
        else a.removeAttribute('aria-current')
      })
    }
    function jump(target,keyboard) {
      const tab=buttons[names.indexOf(current)]
      const focus=target ? target.querySelector('summary') : tab
      if (keyboard) focus.focus({preventScroll:true})
      const header=document.querySelector('header').offsetHeight
      const el=target||strip.parentElement
      const start=el.getBoundingClientRect().top+scrollY
      const inset=target ? strip.offsetHeight+10 : 0
      window.scrollTo({top:Math.max(0,start-header-inset),behavior:'instant'})
    }
    async function show(key,fragment='',scroll=false,keyboard=false) {
      const ticket=++generation
      const panel=panels[names.indexOf(key)]
      selectTab(key)
      reader=null
      let doc=panel.querySelector('.lr-reader')
      if (!doc || doc.lang!==root.lang) {
        const loading=document.createElement('div')
        loading.className='lr-status'
        loading.setAttribute('role','status')
        loading.textContent=msg('Loading…','جارٍ التحميل…')
        panel.textContent=''; panel.appendChild(loading)
        try {
          const source=await getSource(key)
          if(ticket!==generation)return
          doc=renderDoc(source,key)
          panel.textContent=''; panel.appendChild(doc)
        } catch {
          if(ticket!==generation)return
          const retry=document.createElement('button')
          retry.type='button'
          retry.textContent=msg('Retry','إعادة المحاولة')
          retry.onclick=()=>show(key,fragment,true,true)
          const link=document.createElement('a')
          const dest=urlFor(key)
          if(fragment)dest.hash=idIn(fragment,root.lang)
          link.href=dest.href
          link.textContent=msg('Open document directly','فتح المستند مباشرة')
          loading.classList.add('lr-failure')
          loading.textContent=msg('Could not load this document.','تعذّر تحميل المستند.')
          loading.append(retry,link)
          if(scroll)jump(null,keyboard)
          return
        }
      }
      reader=initReader(doc)
      if(scroll)reader.clear()
      const target=fragment ? reader.reveal(fragment):null
      if(scroll) {
        jump(target,keyboard)
        // Initial deep links can precede font loading and the app gallery layout.
        if (document.fonts && document.fonts.status==='loading') {
          const position=scrollY
          document.fonts.ready.then(()=>{
            if (generation===ticket && Math.abs(position-scrollY)<4) jump(target,false)
          })
        }
      }
    }
    function navigate(key,fragment,origin,keyboard) {
      if (!area.contains(origin)) {
        const prev=route()
        const onPage=prev && returnPoint && area.getBoundingClientRect().top<innerHeight
        if(!onPage) {
          const section=Array.from(document.querySelectorAll('main>section,footer')).reverse()
            .find(el=>el.getBoundingClientRect().top <= document.querySelector('header').offsetHeight+8)
          returnPoint={y:scrollY,hash:prev?'':location.hash,origin,section,offset:section?.getBoundingClientRect().top}
        }
      }
      const hash='#'+key+(fragment?'/'+fragment:'')
      if(location.hash!==hash) history.pushState(null,'',hash)
      back.hidden=false
      show(key,fragment,true,keyboard)
    }
    document.addEventListener('click',e=>{
      const a=e.target.closest('a[data-mounted]')
      if(!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey)return
      e.preventDefault()
      navigate(a.dataset.mounted,a.hash.split('/')[1]||'',a,true)
    })
    tabs.addEventListener('keydown',e=>{
      const i=buttons.indexOf(e.target)
      if(i<0 || !['ArrowRight','ArrowLeft','Home','End'].includes(e.key))return
      e.preventDefault()
      const next=e.key==='Home'?0:e.key==='End'?1:1-i
      navigate(names[next],'',buttons[next],true)
    })
    back.onclick=()=>{
      const point=returnPoint
      returnPoint=null
      back.hidden=true
      history.pushState(null,'',point?.hash||'#top')
      const focus=point?.origin
      if(focus && focus.offsetWidth)focus.focus({preventScroll:true})
      else document.querySelector('header .brand').focus({preventScroll:true})
      const y=point?.section ? scrollY+point.section.getBoundingClientRect().top-point.offset : point?.y||0
      scrollTo({top:y,behavior:'instant'})
    }
    function openURL(initial) {
      const value=route()
      if (value) {
        back.hidden=false
        show(value[1],value[2],true,!initial)
      } else if(initial) show('terms')
      else {back.hidden=true;returnPoint=null;if(!reader)show(current)}
    }
    addEventListener('hashchange',()=>openURL(false))
    addEventListener('fc-language',()=>{
      labels()
      const rect=area.getBoundingClientRect()
      const active=rect.top<innerHeight*.6 && rect.bottom>0
      const selected=reader ? reader.selected().replace(/-ar$/,'') : ''
      panels.forEach(panel=>{panel.textContent=''})
      show(current,selected,active)
    })
    let pending=false
    addEventListener('scroll',()=>{
      if(!pending){pending=true;requestAnimationFrame(()=>{pending=false;mark()})}
    },{passive:true})
    openURL(true)
    printSupport(()=>route() || area.getBoundingClientRect().top<innerHeight ? reader:null)
  }
  if(embedded)site()
  else direct()
})()
