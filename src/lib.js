export const $ = (s, r = document) => r.querySelector(s)
export const $$ = (s, r = document) => [...r.querySelectorAll(s)]
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))
export const mix = (a, b, t) => a + (b - a) * t
export const img = n => `./img/${n}.webp`

export function onSee(sel, fn, margin = '0%') {
  const io = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { io.disconnect(); fn() } }, { rootMargin: margin })
  io.observe($(sel))
}
// Calls fn(true/false) as an element comes on and off screen, so nothing animates unseen.
export function whileSeen(el, fn) { new IntersectionObserver(es => fn(es[es.length - 1].isIntersecting)).observe(el) }

// Small seeded random, so torn edges look the same on every visit.
export function rng(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647 }
