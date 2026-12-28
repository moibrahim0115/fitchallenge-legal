// The classic callback runs first. Leave authentication URLs to that handler.
(() => {
  const root = document.documentElement
  const initial = new URL(location.href)
  const auth = ['code','token','token_hash','access_token','refresh_token','type','error']
  const fragment = new URLSearchParams(initial.hash.slice(1))
  if (auth.some(k => initial.searchParams.has(k) || fragment.has(k))) return

  const requested = initial.searchParams.get('lang')
  let lang = 'en'
  try { if (localStorage.fcLanguage === 'ar') lang = 'ar' } catch {}
  if (requested === 'ar' || requested === 'en') lang = requested
  else if (initial.hash.endsWith('-ar')) lang = 'ar'
  const arabic = lang === 'ar'
  root.lang = lang
  root.dir = arabic ? 'rtl' : 'ltr'
  root.classList.add('ready')
  document.title = 'FitChallenge — ' + (arabic ? root.dataset.nameAr : root.dataset.nameEn)
  try { localStorage.fcLanguage = lang } catch {}

  document.addEventListener('DOMContentLoaded', () => {
    const doc = document.getElementById('doc-' + lang)
    const sections = Array.from(doc.querySelectorAll('section[id]'))
    const jumps = Array.from(doc.querySelectorAll('[data-jump]'))
    const menu = doc.querySelector('details')
    const mobile = matchMedia('(max-width:860px)')
    const toggleMenu = () => { menu.open = !mobile.matches }
    toggleMenu()
    if (mobile.addEventListener) mobile.addEventListener('change', toggleMenu)
    else mobile.addListener(toggleMenu)
    document.querySelector('.docs').setAttribute('aria-label', arabic ? 'المستندات القانونية' : 'Legal documents')
    for (const a of document.querySelectorAll('[data-page],[data-home]')) {
      const dest = new URL(a.getAttribute('href'), location.href)
      dest.searchParams.set('lang', lang)
      a.href = dest.href
    }

    const other = arabic ? 'en' : 'ar'
    const change = document.querySelector('[data-switch][lang="' + lang + '"]')
    const sectionId = (id, locale) => id.replace(/-ar$/, '') + (locale === 'ar' ? '-ar' : '')
    const header = document.querySelector('header')
    let pending = false
    function highlight() {
      pending = false
      let selected = null
      const top = header.getBoundingClientRect().bottom + 50
      for (const s of sections) if (s.getBoundingClientRect().top <= top) selected = s
      if (window.scrollY > 0 && innerHeight + scrollY >= root.scrollHeight - 3) selected = sections[sections.length - 1]
      jumps.forEach((a, i) => {
        if (sections[i] === selected) a.setAttribute('aria-current', 'location')
        else a.removeAttribute('aria-current')
      })
      change.href = '?lang=' + other + (selected ? '#' + sectionId(selected.id, other) : '#top')
    }
    const update = () => {
      if (!pending) { pending = true; requestAnimationFrame(highlight) }
    }
    function followHash() {
      const raw = location.hash.slice(1)
      if (!raw || raw === 'top' || raw === 'main') return
      const target = sections.find(s => s.id === sectionId(raw,lang))
      if (!target) return
      if (target.id !== raw) {
        try { history.replaceState(null, '', '#' + target.id) } catch {}
      }
      target.scrollIntoView({behavior:'instant',block:'start'})
    }
    jumps.forEach(a => a.addEventListener('click', () => { if (mobile.matches) menu.open = false }))
    addEventListener('hashchange', followHash)
    addEventListener('scroll', update, {passive:true})
    addEventListener('resize', update)
    addEventListener('pageshow', () => {
      try {
        if (!requested && ['en','ar'].includes(localStorage.fcLanguage) && localStorage.fcLanguage !== lang) location.reload()
      } catch {}
    })
    followHash()
    if (document.fonts && location.hash) {
      const original = location.hash
      document.fonts.ready.then(() => { if (location.hash === original) followHash() })
    }
    highlight()
  })
})()
