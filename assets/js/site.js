// Theme button, gentle reveals and chart tooltips. No network requests, no cookies.
(function () {
  var root = document.documentElement, KEY = 'attenda-theme'
  var LABEL = { auto: 'Auto theme, follows your computer', light: 'Light theme', dark: 'Dark theme' }
  var SHORT = { auto: 'Auto', light: 'Light', dark: 'Dark' }
  function mode() { var t = root.getAttribute('data-theme'); return t === 'light' || t === 'dark' ? t : 'auto' }
  function paint(btn) { var m = mode(); btn.setAttribute('data-mode', m); btn.setAttribute('aria-label', LABEL[m] + '. Change theme'); var s = btn.querySelector('.tt-text'); if (s) s.textContent = SHORT[m] }
  document.querySelectorAll('.theme-toggle').forEach(function (btn) {
    paint(btn)
    btn.addEventListener('click', function () {
      var next = { auto: 'light', light: 'dark', dark: 'auto' }[mode()]
      if (next === 'auto') { root.removeAttribute('data-theme'); try { localStorage.removeItem(KEY) } catch (e) {} }
      else { root.setAttribute('data-theme', next); try { localStorage.setItem(KEY, next) } catch (e) {} }
      document.querySelectorAll('.theme-toggle').forEach(paint)
    })
  })

  // Printing: load every picture and show every section first, so no page prints blank.
  window.addEventListener('beforeprint', function () { document.querySelectorAll('img[loading="lazy"]').forEach(function (i) { i.loading = 'eager' }); document.querySelectorAll('.reveal').forEach(function (el) { el.classList.add('seen') }) })

  // Reveal sections as they come into view; without support, everything is simply shown.
  var items = document.querySelectorAll('.reveal')
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('seen'); io.unobserve(e.target) } }) }, { rootMargin: '0px 0px -8% 0px' })
    items.forEach(function (el) { io.observe(el) })
  } else items.forEach(function (el) { el.classList.add('seen') })

  // Tooltips on chart marks, on hover. Every value is also in the table under each chart.
  var tip = document.createElement('div'); tip.className = 'tip'; tip.setAttribute('aria-hidden', 'true'); document.body.appendChild(tip)
  function show(el, x, y) {
    var v = el.getAttribute('data-value'), l = el.getAttribute('data-label'); if (!v) return
    tip.textContent = ''; var s = document.createElement('strong'); s.textContent = v; tip.appendChild(s); tip.appendChild(document.createTextNode(l || ''))
    var r = tip.getBoundingClientRect(), px = Math.min(window.innerWidth - r.width - 8, x + 14), py = y - r.height - 12
    tip.style.left = Math.max(8, px) + 'px'; tip.style.top = (py < 8 ? y + 18 : py) + 'px'; tip.classList.add('on')
  }
  function hide() { tip.classList.remove('on') }
  document.querySelectorAll('.chart g.datum').forEach(function (g) {
    g.addEventListener('pointermove', function (e) { show(g, e.clientX, e.clientY) })
    g.addEventListener('pointerleave', hide)
  })
})()
