import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { $, $$, clamp, img } from '../lib.js'
const WORK = [['paint', 'Full colour', 'Portrait retouch'], ['smoke', 'Loud hands', 'Tour poster'], ['ducati', 'Red room', 'Product photo'], ['afro', 'Quiet light', 'Skin retouch'], ['concert', 'Row one', 'Event colour'], ['gold', 'Sand storm', 'Colour grade'], ['phones', 'Turn it up', 'Shop photo'], ['violet', 'After dark', 'Relighting'], ['camaro', 'Night shift', 'Car photo']]
export function initWork(go) {
  const drum = $('#drum'), N = WORK.length, name = $('#workname'), hold = $('#hold')
  drum.innerHTML = WORK.map(([p, t, s]) => `<button type="button" aria-label="${t}, ${s}"><img src="${img('w-' + p)}" alt="" loading="lazy" draggable="false"></button>`).join('')
  const cards = $$('button', drum); let cur = -1
  const draw = p => {
    const h = cards[0].offsetHeight, R = h * 1.02, step = .92
    cards.forEach((c, i) => {
      const d = i - p, a = clamp(d * step, -2.2, 2.2), far = Math.abs(a)
      c.style.transform = `translate3d(0,${Math.sin(a) * R}px,${(Math.cos(a) - 1) * R}px) rotateX(${-a}rad)`
      c.style.visibility = far > 1.95 ? 'hidden' : 'visible'; c.style.setProperty('--o', clamp((far - .35) * .62, 0, .92)); c.style.zIndex = 20 - Math.round(far * 8)
    })
    const n = clamp(Math.round(p), 0, N - 1)
    if (n !== cur) { cur = n; cards.forEach((c, i) => c.classList.toggle('now', i === n)); name.children[0].textContent = WORK[n][1]; name.children[1].textContent = WORK[n][2] }
  }
  // Each photo settles for a moment before the wheel turns on.
  const settle = v => { const i = Math.floor(v), f = v - i; return i + (f < .5 ? 4 * f ** 3 : 1 - (-2 * f + 2) ** 3 / 2) }
  const st = ScrollTrigger.create({ trigger: '.work', start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: s => draw(settle(s.progress * (N - 1))), onRefresh: s => draw(settle(s.progress * (N - 1))) })
  cards.forEach((c, i) => c.addEventListener('click', () => go(st.start + (st.end - st.start) * i / (N - 1))))
  const raw = v => { drum.classList.toggle('raw', v); hold.classList.toggle('on', v) }
  hold.addEventListener('pointerdown', () => raw(true));['pointerup', 'pointerleave', 'pointercancel', 'blur'].forEach(e => hold.addEventListener(e, () => raw(false)))
  hold.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); raw(true) } }); hold.addEventListener('keyup', () => raw(false))
  hold.addEventListener('contextmenu', e => e.preventDefault())
}
