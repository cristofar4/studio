import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { calm, onSee } from './lib.js'
import { initDock } from './sections/dock.js'
import { initHero } from './sections/hero.js'
import { initStage } from './sections/stage.js'
import { initWork } from './sections/work.js'
import { initTear } from './sections/tear.js'
import { initBrief } from './sections/brief.js'
import { initFoot } from './sections/foot.js'

gsap.registerPlugin(ScrollTrigger)
ScrollTrigger.config({ ignoreMobileResize: true })

const lenis = calm ? null : new Lenis({ lerp: 0.11 })
if (lenis) {
  lenis.on('scroll', ScrollTrigger.update)
  gsap.ticker.add(t => lenis.raf(t * 1000))
  gsap.ticker.lagSmoothing(0)
}
const go = (y, o = {}) => lenis ? lenis.scrollTo(y, { duration: 1.4, ...o }) : scrollTo(0, typeof y === 'number' ? y : y.getBoundingClientRect().top + scrollY)

document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return
  const el = document.querySelector(a.hash); if (!el) return
  e.preventDefault(); go(el); history.replaceState(null, '', a.hash)
  el.tabIndex = -1; el.focus({ preventScroll: true })
})

initHero(); initStage(go); initWork(go); initTear(go); initBrief(); initFoot(); initDock()

// The two WebGL parts load only when someone gets close to them.
onSee('#services', () => import('./sections/spiral.js').then(m => m.initSpiral(go)), '120%')
onSee('#try', () => import('./sections/lab.js').then(m => m.initLab()), '120%')

document.fonts.ready.then(() => ScrollTrigger.refresh())
