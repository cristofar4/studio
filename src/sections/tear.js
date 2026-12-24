import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { $, clamp, img, rng } from '../lib.js'
// A torn line: big slow wander plus small fibres.
function edge(seed, x0, x1) {
  const r = rng(seed), P = [], n = 240, a = r() * 6, b = r() * 6; let w = 0, v = 0
  for (let i = 0; i <= n; i++) {
    const t = i / n; v = v * .8 + (r() - .5) * .19; w = w * .97 + v; if (r() > .96) v += (r() - .5) * .9
    P.push([x0 + (x1 - x0) * t + Math.sin(t * 9 + a) * 1.300 + Math.sin(t * 21 + b) * .6 + w + (r() - .5) * .1, t * 100])
  }
  return P
}
const pc = P => P.map(p => `${p[0].toFixed(2)}% ${p[1].toFixed(2)}%`).join(',')
export function initTear(go) {
  const sheets = [['.sheet--1', 77, 60, 43], ['.sheet--2', 4242, 38, 62]].map(([sel, seed, a, b]) => {
    const el = $(sel), p = $('p', el), url = img(el.dataset.pic + (matchMedia('(max-aspect-ratio:1/1)').matches ? 'm' : '')), E = edge(seed, a, b), r = rng(seed + 9)
    const rag = (s, k) => { let w = .3; return E.map(([x, y]) => { w = w * .9 + r() * .075; return [x + s * (k + w + r() * .06), y] }) }
    const halves = [-1, 1].map(s => {
      const h = document.createElement('div'); h.className = 'half'
      const side = s < 0 ? '0% 100%,0% 0%' : '100% 100%,100% 0%'
      h.innerHTML = `<div class="cast" style="clip-path:polygon(${side},${pc(rag(-s, 1.1))})"></div><div class="rim" style="clip-path:polygon(${side},${pc(rag(-s, s < 0 ? .5 : .05))})"></div><div class="pic" style="clip-path:polygon(${side},${pc(E.map(([x, y]) => [x + (s > 0 ? .25 : 0), y]))});background-image:url(${url})"></div>`
      const t = p.cloneNode(true); if (s > 0) t.setAttribute('aria-hidden', 'true'); $('.pic', h).append(t)
      el.append(h); return h
    })
    p.remove(); return { el, halves }
  })
  const draw = v => sheets.forEach(({ el, halves }, i) => {
    const t = clamp(v * 2.500 - .2 - i * 1.150), e = t * t * (3 - 2 * t)
    halves.forEach((h, k) => { const s = k ? 1 : -1; h.style.transformOrigin = `${50 + s * 20}% 115%`; h.style.transform = `translate(${s * e * 62}%,${e * e * 14}%) rotate(${s * e * 17}deg)`; h.classList.toggle('open', t > 0) })
    el.style.visibility = t >= 1 ? 'hidden' : 'visible'
  })
  const st = ScrollTrigger.create({ trigger: '.tear', start: 'top top', end: 'bottom bottom', scrub: true, onUpdate: s => { draw(s.progress); $('.tear__hint').style.opacity = s.progress > .8 ? 0 : 1 } })
  draw(0)
  // Dragging sideways pulls the paper; it is the same movement as scrolling.
  const pin = $('#tearpin'); let x = null, y0 = 0
  pin.addEventListener('pointerdown', e => { x = e.clientX; y0 = scrollY; pin.setPointerCapture(e.pointerId) })
  pin.addEventListener('pointermove', e => { if (x !== null && Math.abs(e.clientX - x) > 4) go(Math.min(st.end, y0 + Math.abs(e.clientX - x) / pin.clientWidth * (st.end - st.start) * .85), { duration: .3 }) })
  ;['pointerup', 'pointercancel'].forEach(n => pin.addEventListener(n, () => x = null))
}
