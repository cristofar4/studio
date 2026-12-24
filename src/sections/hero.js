import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { $, $$, calm, clamp, mix, img, whileSeen } from '../lib.js'

const LOOKS = ['#ff4d1c', '#1f49ff', '#e2399a', '#0f8a68']
const CHIPS = [['red', 8, 20, -9], ['gold', 27, 8, 6], ['afro', 77, 13, 8], ['ducati', 86, 50, -7], ['violet', 70, 66, 10]]

export function initHero() {
  const pin = $('.hero__pin'), done = $('#done'), poly = $('#quad polygon'), man = $('.shot--done .man'), cam = $('#cam'), burst = $('#burst')
  $('#chips').innerHTML = CHIPS.map(([n, x, y, r]) => `<img src="${img('p-' + n)}" alt="" style="left:${x}%;top:${y}%;rotate:${r}deg">`).join('')
  const names = ['top left', 'top right', 'bottom right', 'bottom left']
  $('#handles').innerHTML = names.map(n => `<button class="handle" type="button" aria-label="Frame corner, ${n}. Use the arrow keys to move it."></button>`).join('')
  const hs = $$('.handle')

  const tall = () => innerWidth / innerHeight < 1
  const start = () => tall() ? [[.2, .12], [.94, .08], [.86, .62], [.07, .54]] : [[.4, .07], [.83, .15], [.74, .95], [.3, .8]]
  let q = start(), W = 1, H = 1, open = calm ? 1 : 0, grow = 0, touched = false, seen = true, look = 0
  let origin = [.6, .7]
  const drift = [0, 1.7, 3.1, 4.6]
  const ends = [[-.02, -.02], [1.02, -.02], [1.02, 1.02], [-.02, 1.02]]

  function size() {
    W = pin.clientWidth; H = pin.clientHeight
    const p = pin.getBoundingClientRect(), m = man.getBoundingClientRect()
    const x = m.left - p.left + m.width * .885, y = m.top - p.top + m.height * .735
    origin = [x / W, y / H]; cam.style.transform = `translate(${x}px,${y}px)`
    burst.style.setProperty('--fx', x + 'px'); burst.style.setProperty('--fy', y + 'px')
    draw(0)
  }
  function draw(t) {
    const pts = q.map((p, i) => {
      const w = touched || calm ? 0 : 1 - grow
      let x = p[0] + Math.sin(t * .7 + drift[i]) * .012 * w, y = p[1] + Math.cos(t * .55 + drift[i] * 1.4) * .016 * w
      x = mix(origin[0], x, open); y = mix(origin[1], y, open)
      return [mix(x, ends[i][0], grow) * W, mix(y, ends[i][1], grow) * H]
    })
    const s = pts.map(p => p.map(v => v.toFixed(1)))
    done.style.clipPath = `polygon(${s.map(p => `${p[0]}px ${p[1]}px`).join(',')})`
    poly.setAttribute('points', s.map(p => p.join()).join(' '))
    hs.forEach((h, i) => h.style.transform = `translate(${s[i][0]}px,${s[i][1]}px)`)
  }
  gsap.ticker.add(t => { if (seen && !calm) draw(t) })
  whileSeen(pin, v => seen = v)

  const flash = first => {
    gsap.fromTo(burst, { opacity: 1 }, { opacity: 0, duration: .7, ease: 'power2.out' })
    if (first) return
    look = (look + 1) % LOOKS.length; done.style.setProperty('--look', LOOKS[look])
    if (!calm) gsap.fromTo('#chips img', { scale: .4 }, { scale: 1, duration: .8, stagger: .05, ease: 'elastic.out(1,.6)' })
  }
  cam.addEventListener('click', () => flash())

  // Corners and the whole frame can be dragged; arrow keys move a corner.
  hs.forEach((h, i) => {
    h.addEventListener('pointerdown', e => { e.preventDefault(); h.focus({ preventScroll: true }); h.setPointerCapture(e.pointerId); touched = true })
    h.addEventListener('pointermove', e => {
      if (!h.hasPointerCapture(e.pointerId)) return
      const r = pin.getBoundingClientRect(); q[i] = [clamp((e.clientX - r.left) / W, .01, .99), clamp((e.clientY - r.top) / H, .01, .99)]; if (calm) draw(0)
    })
    h.addEventListener('keydown', e => {
      const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d) return
      e.preventDefault(); touched = true; q[i] = [clamp(q[i][0] + d[0] * .025, .01, .99), clamp(q[i][1] + d[1] * .025, .01, .99)]; draw(0)
    })
  })
  const move = $('#move'); let last
  move.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') return; last = [e.clientX, e.clientY]; move.setPointerCapture(e.pointerId); touched = true })
  move.addEventListener('pointermove', e => {
    if (!last) return
    let dx = (e.clientX - last[0]) / W, dy = (e.clientY - last[1]) / H; last = [e.clientX, e.clientY]
    const xs = q.map(p => p[0]), ys = q.map(p => p[1])
    dx = clamp(dx, .01 - Math.min(...xs), .99 - Math.max(...xs)); dy = clamp(dy, .01 - Math.min(...ys), .99 - Math.max(...ys))
    q = q.map(p => [p[0] + dx, p[1] + dy]); if (calm) draw(0)
  })
  const stop = () => last = null
  move.addEventListener('pointerup', stop); move.addEventListener('pointercancel', stop)

  ScrollTrigger.create({
    trigger: '.hero', start: 'top top', end: 'bottom bottom', scrub: true,
    onUpdate: s => {
      grow = gsap.parseEase('power2.inOut')(clamp(s.progress / .72))
      gsap.set([...hs, cam, '#move'], { autoAlpha: grow > .15 ? 0 : 1 })
      gsap.set('.shot .man', { scale: 1 + grow * .1, transformOrigin: '50% 100%' })
      if (calm) draw(0)
    }
  })
  let wasTall = tall()
  addEventListener('resize', () => { if (tall() !== wasTall) { wasTall = tall(); q = start() } size() })
  size(); man.complete || man.addEventListener('load', size)
  if (!calm) {
    // The picture is taken as you arrive: flash first, then the frame opens out of the camera.
    gsap.fromTo('.shot--raw .word i', { yPercent: 60, opacity: 0 }, { yPercent: 0, opacity: 1, duration: .8, stagger: .05, ease: 'power4.out' })
    const o = { v: 0 }
    gsap.delayedCall(.75, () => { size(); flash(true) })
    gsap.to(o, { v: 1, delay: .8, duration: 1.5, ease: 'elastic.out(1,.75)', onUpdate: () => open = o.v })
    gsap.from('#chips img', { scale: 0, duration: 1, delay: 1.1, stagger: .07, ease: 'back.out(2)' })
  }
}
