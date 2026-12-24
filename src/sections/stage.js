import gsap from 'gsap'
import { $, $$, calm, img, whileSeen } from '../lib.js'

const ic = { raw: '<rect x="4" y="3" width="16" height="18" rx="1"/><circle cx="12" cy="10" r="3"/><path d="M6 20c1-4 11-4 12 0"/>', card: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="m12 8 3 4-3 4-3-4z"/>', grid: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>', tv: '<rect x="3" y="8" width="18" height="12" rx="2"/><path d="m8 3 4 5 4-5M16 12v4"/>', crowd: '<path d="M12 6v14M7 8v10M17 8v10M3 10v6M21 10v6"/>', sky: '<path d="M7 18h10a4 4 0 0 0 .500-8 6 6 0 0 0-11.500 1A3.600 3.600 0 0 0 7 18z"/>' }
const ASKS = [
  ['raw', 'One photo. Five edits.', 'She stays exactly where she was standing. Everything else is up for discussion.', '#141311', '#e6e7e6'],
  ['card', '“Make me royalty.”', 'Queen of diamonds. Check her shadow: it knew first.', '#141311', '#c8d9da'],
  ['grid', '“I hate boxes.”', 'Four tiles, one person, and not one of them holds her in.', '#141311', '#d2d2d5'],
  ['tv', '“Put me on every channel.”', 'Eleven old sets, all playing, and she is lit by the screens.', '#ffffff', '#123b3b'],
  ['crowd', '“Everyone else can move.”', 'The rush is her as well. Only one of her stands still.', '#141311', '#e6dac6'],
  ['sky', '“Higher.”', 'Clouds behind, clouds in front, and evening light on her sleeves.', '#ffffff', '#3d7fc4']
]
// x%, y%, width in vh, photo
const TVS = [[14, 74, 40, 'afro'], [87, 73, 42, 'curls'], [31, 80, 36, 'mic'], [70, 80, 36, 'dusk'], [20, 47, 34, 'collar'], [80, 46, 35, 'wrap'], [37, 52, 33, 'crowd'], [63, 51, 33, 'gold'], [28, 22, 30, 'violet'], [73, 20, 31, 'smoke'], [50, 23, 34, 'jacket']]
const POOL = ['afro', 'curls', 'mic', 'dusk', 'collar', 'wrap', 'crowd', 'gold', 'violet', 'smoke', 'jacket', 'paint', 'moto', 'concert', 'blonde', 'lean']
// x%, bottom vh, height vh, flip, drift, sharper or softer
const CROWD = [[38, 17, 70, 1, 9, 2], [63, 17, 70, -1, -8, 2], [10, 13, 78, 1, 12, 2], [91, 14, 76, -1, -12, 2], [25, 1, 102, -1, 16, 1], [76, 0, 104, 1, -15, 1]]

export function initStage(go) {
  const sec = $('.stage'), pin = $('.stage__pin')
  $('#asks').innerHTML = ASKS.map(([, a, b, c]) => a[0] === 'O' ? `<div><h2>${a}</h2><p>${b}</p></div>` : `<div class="chat"><b>${a}</b><p>${b}</p></div>`).join('')
  $('#jump').innerHTML = ASKS.map(([k, a], i) => `<button type="button" aria-label="${i ? a : 'The original photo'}"><svg viewBox="0 0 24 24">${ic[k]}</svg></button>`).join('')
  $('#wall').innerHTML = TVS.map(([x, y, w, p]) => `<div class="tvset" style="left:${x}%;top:${y}%;width:calc(var(--vh)*${w / 100}*var(--tv,1))"><img class="pic" src="${img('p-' + p)}" alt="" loading="lazy"><img src="${img('tv')}" alt="" loading="lazy"></div>`).join('')
  $('#crowd').innerHTML = CROWD.map(([x, b, h, f, , s]) => `<img class="ghost" src="${img(s === 1 ? 'her-blur' : 'her-blur2')}" alt="" loading="lazy" style="left:${x}%;bottom:calc(var(--vh)*(${b / 100} + var(--up,0)));height:calc(var(--vh)*${h / 100}*var(--g,1));scale:${f} 1">`).join('')

  const paths = $$('.cardline path')
  function layout() {
    const W = pin.clientWidth, H = pin.clientHeight, tall = W < H
    // the card's border, broken at the two corners that hold the pips
    const x = W * .05, y = tall ? $('.her').offsetTop - 6 : H * .06, r = Math.min(W, H) * .07, X = W - x, Y = tall ? $('.her').offsetTop + $('.her').offsetHeight + 22 : H * .94
    const sx = W * (tall ? .3 : .17), sy = tall ? y + 158 : H * .42
    paths[0].setAttribute('d', `M${sx} ${y}H${X - r}Q${X} ${y} ${X} ${y + r}V${Y - (sy - y)}`)
    paths[1].setAttribute('d', `M${W - sx} ${Y}H${x + r}Q${x} ${Y} ${x} ${Y - r}V${sy}`)
    paths.forEach(p => { const l = p.getTotalLength(); p.style.strokeDasharray = l; p.style.setProperty('--l', l) })
    // one photograph shared across four tiles
    const t = $('.tiles'), tr = t.getBoundingClientRect(), pr = pin.getBoundingClientRect(), c = $('.court')
    $$('.tiles i').forEach(i => { i.style.backgroundImage = 'url(./img/court-empty.webp)'; i.style.backgroundSize = `${Math.max(tr.width, c.offsetWidth)}px auto`; i.style.backgroundPosition = `${-i.offsetLeft - Math.max(0, (c.offsetWidth - tr.width) / 2)}px ${-(i.offsetTop) - tr.width * .22}px` })
  }
  // Message bubbles hug their longest line, the way a chat app does
  const hug = () => $$('.chat b,#asks p').forEach(b => {
    b.style.width = ''; const r = document.createRange(); r.selectNodeContents(b); const c = getComputedStyle(b)
    b.style.width = Math.ceil(r.getBoundingClientRect().width + parseFloat(c.paddingLeft) * 2 + 1) + 'px'
  })
  document.fonts.ready.then(hug); addEventListener('resize', hug)
  layout(); addEventListener('resize', layout); $('.court').addEventListener('load', layout)

  const phone = () => pin.clientWidth < pin.clientHeight
  const N = ASKS.length, asks = $$('#asks>div'), jumps = $$('#jump button'), find = $('.find span')
  const tl = gsap.timeline({ defaults: { ease: 'power2.inOut', duration: .42 }, scrollTrigger: { trigger: sec, start: 'top top', end: 'bottom bottom', scrub: calm ? true : .6, invalidateOnRefresh: true, onUpdate: s => mark(s.progress * tl.duration()) } })
  let cur = -1
  function mark(t) {
    const i = Math.min(N - 1, Math.floor(t + .62)); 
    if (i !== cur) { cur = i; jumps.forEach((b, k) => { b.classList.toggle('on', k === i); b.classList.toggle('past', k < i) }); sec.dataset.now = ASKS[i][3] === '#ffffff' ? 'light' : 'dark' }
    find.textContent = 'afters'.slice(0, Math.round(Math.max(0, Math.min(6, (t - 1.62) * 16))))
  }
  const sc = k => '.sc--' + k
  // captions
  asks.forEach((a, i) => {
    if (i) tl.fromTo(a, { autoAlpha: 0, y: 70 }, { autoAlpha: 1, y: 0, duration: .26, ease: 'power3.out' }, i - .32)
    else gsap.set(a, { autoAlpha: 1 })
    if (i < N - 1) tl.to(a, { autoAlpha: 0, y: -60, duration: .2, ease: 'power2.in' }, i + .4)
  })
  // cut: marching selection, and the old background falls away
  tl.to('.her__march', { opacity: 1, duration: .1 }, .22).to('.her__march', { opacity: 0, duration: .15 }, .62)
    .to('.court', { yPercent: 118, rotation: 9, duration: .5, ease: 'power2.in' }, .42)
  // 1 card
  tl.fromTo(sc('card'), { clipPath: 'inset(0% 0% 100% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)' }, .55)
    .fromTo(paths, { strokeDashoffset: (i, p) => p.getTotalLength() }, { strokeDashoffset: 0, duration: .5 }, .7)
    .fromTo('.pip b,.pip i', { scale: 0 }, { scale: 1, duration: .25, stagger: .04, ease: 'back.out(2)' }, .75)
    .fromTo('.gem', { scale: 0, rotation: 180 }, { scale: 1, rotation: 0, duration: .35, ease: 'back.out(1.6)' }, .8)
    .fromTo('.her__shadow', { opacity: 0 }, { opacity: .62, duration: .3 }, .8)
    .to('.her__shadow', { opacity: 0, duration: .15 }, 1.45)
  // 2 grid
  tl.fromTo(sc('grid'), { autoAlpha: 0 }, { autoAlpha: 1, duration: .2 }, 1.5)
    .fromTo('.find', { y: -120 }, { y: 0, duration: .3, ease: 'back.out(1.5)' }, 1.58)
  $$('.tiles i').forEach((t, i) => tl.fromTo(t, { x: i % 2 ? '60vw' : '-60vw', y: i > 1 ? '50vh' : '-50vh', rotation: i % 2 ? 30 : -30 }, { x: 0, y: 0, rotation: 0, duration: .42, ease: 'power3.out' }, 1.5 + i * .04))
  tl.to('.her', { scale: () => phone() ? 1 : 1.07, duration: .3 }, 1.7).to('.her', { scale: 1, duration: .3 }, 2.45)
  // 3 televisions
  tl.fromTo(sc('tv'), { clipPath: 'circle(0% at 50% 45%)' }, { clipPath: 'circle(90% at 50% 45%)', duration: .4 }, 2.5)
    .fromTo('.tvset', { y: '-110vh', rotation: i => (i % 2 ? 1 : -1) * 14 }, { y: 0, rotation: 0, duration: .34, stagger: .024, ease: 'bounce.out' }, 2.55)
    .fromTo('.floor', { yPercent: 130 }, { yPercent: 0, duration: .3, ease: 'power3.out' }, 2.75)
    .fromTo('.her__tv', { opacity: 0 }, { opacity: 1, duration: .2 }, 2.6)
  // 4 crowd
  tl.fromTo(sc('crowd'), { clipPath: 'inset(0% 50% 0% 50%)' }, { clipPath: 'inset(0% 0% 0% 0%)' }, 3.5).to('.her__tv', { opacity: 0, duration: .2 }, 3.6)
  $$('.ghost').forEach((g, i) => tl.fromTo(g, { x: `${-CROWD[i][4] * 3}vw`, xPercent: -50 }, { x: `${CROWD[i][4] * .8}vw`, xPercent: -50, duration: 1.5, ease: 'none' }, 3.45))
  // 5 sky
  tl.fromTo(sc('sky'), { yPercent: 100 }, { yPercent: 0, duration: .45 }, 4.5)
    .set('.front', { visibility: 'visible' }, 4.5)
    .fromTo('.cl--3,.cl--4', { yPercent: 130 }, { yPercent: 0, duration: .6, ease: 'power2.out' }, 4.55)
    .fromTo('.higher', { yPercent: 90 }, { yPercent: 0, duration: .5, ease: 'power3.out' }, 4.7)
    .fromTo('.her__dusk', { opacity: 0 }, { opacity: 1, duration: .25 }, 4.6)
    .fromTo('.cl--1', { x: '12vw' }, { x: '-8vw', duration: 1, ease: 'none' }, 4.6)
    .to('.her', { y: () => phone() ? 0 : '-4vh', duration: .6 }, 4.7)
    .to({}, { duration: .2 }, 5.4)
  mark(0)
  jumps.forEach((b, i) => b.addEventListener('click', () => { const s = tl.scrollTrigger; go(s.start + (s.end - s.start) * Math.min(1, (i ? i + .14 : 0) / tl.duration())) }))

  // Channel surfing while the wall is on screen
  let on = false; whileSeen(pin, v => on = v)
  if (!calm) setInterval(() => {
    if (!on || cur !== 3) return
    const p = gsap.utils.random($$('.tvset .pic')); gsap.fromTo(p, { scaleY: .02 }, { scaleY: 1, duration: .25 }); p.src = img('p-' + gsap.utils.random(POOL))
  }, 480)
}
