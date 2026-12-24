import { $, $$, calm } from '../lib.js'
const TOOLS = [
  ['top', 'Frame', '#141311', '<path d="M7 3v14h14M3 7h14v14"/>'],
  ['edits', 'Edits', '#1c3fe0', '<path d="m12 3 9 5-9 5-9-5zM3 12.500l9 5 9-5M3 17l9 5 9-5"/>'],
  ['work', 'Work', '#5b5750', '<rect x="4" y="8" width="16" height="8" rx="1.500"/><path d="M6 5h12M8 2h8M6 19h12M8 22h8"/>'],
  ['services', 'Services', '#d23d9c', '<path d="M4 6l9-3 3 9-9 3zM12 14l7-1 1 8-8 1z"/>'],
  ['drafts', 'Drafts', '#b21410', '<path d="M5 3h14v18H5zM13 3l-3 5 4 4-4 4 2 5"/>'],
  ['try', 'Try it', '#0c7a5c', '<path d="m4 20 11-11M15 3v4M13 5h4M20 10v4M18 12h4M7 4v2M6 5h2"/>'],
  ['send', 'Send', '#c23a10', '<path d="M21 3 3 10.500l7 3.500 3.500 7zM10 14 21 3"/>']
]
export function initDock() {
  const dock = $('#dock')
  dock.innerHTML = TOOLS.map(([id, n, c, d]) => `<a href="#${id}" aria-label="${n}" style="background:${c}"><svg viewBox="0 0 24 24">${d}</svg><span>${n}</span></a>`).join('')
  const as = $$('a', dock)
  if (!calm && matchMedia('(hover:hover)').matches) {
    dock.addEventListener('pointermove', e => {
      // Layout widths change as tiles grow, so measure from each tile's own centre.
      const xs = as.map(a => { const r = a.getBoundingClientRect(); return r.left + r.width / 2 })
      as.forEach((a, i) => a.style.setProperty('--s', (1 + .5 * Math.exp(-(((e.clientX - xs[i]) / 62) ** 2))).toFixed(3)))
    })
    dock.addEventListener('pointerleave', () => as.forEach(a => { a.style.transition = 'width .25s,height .25s'; a.style.setProperty('--s', 1); setTimeout(() => a.style.transition = '', 260) }))
  }
  const top = $('#topbar'), secs = $$('[data-tone]')
  const tick = () => {
    const y = 40; let cur = secs[0]
    for (const s of secs) if (s.getBoundingClientRect().top <= y) cur = s
    top.classList.toggle('light', (cur.dataset.now || cur.dataset.tone) === 'light')
    top.classList.toggle('at-hero', cur.id === 'top' || cur.matches('.foot'))
    const mid = secs.filter(s => s.id && s.getBoundingClientRect().top <= innerHeight * .5).pop() || secs[0]
    as.forEach(a => { const on = a.hash === '#' + mid.id; a.classList.toggle('on', on); on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current') })
  }
  addEventListener('scroll', tick, { passive: true }); tick()
}
