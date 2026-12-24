import * as THREE from 'three'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { $, $$, calm, clamp, mix, img, whileSeen, rng } from '../lib.js'
const SVC = [['Retouching', 'Skin, stray hairs, dust, that one button. You still look like you.', 'retouch'], ['Cut-outs', 'Clean edges around hair, fur and glass, ready for any background.', 'cutout'], ['Colour', 'One mood across a whole shoot, from the first frame to the last.', 'colour'], ['New places', 'Keep the person, change the room, the weather or the hour.', 'place'], ['Posters', 'Type, texture and layout around your photo, sized for print and feed.', 'poster'], ['Repairs', 'Scans of torn, faded and folded family prints, put back together.', 'repair']]
const PICS = ['collar', 'wool', 'rose', 'milan', 'tomato', 'lean', 'afro', 'knit', 'jacket', 'denim', 'curls', 'pink', 'blinds', 'duo', 'bridge', 'wrap', 'gold', 'blonde']
export function initSpiral(go) {
  const cv = $('#spiral'), pin = $('.prints__pin')
  $('#svc').innerHTML = SVC.map(([n, p]) => `<li><button type="button">${n}</button><p>${p}</p></li>`).join('')
  $('#svcbar').innerHTML = SVC.map(([n]) => `<button type="button" aria-label="${n}"></button>`).join('')
  const lis = $$('#svc li'), bars = $$('#svcbar button'); let prog = 0, cur = -1, r3
  const choose = () => { const n = clamp(Math.floor(prog * SVC.length), 0, SVC.length - 1); if (n !== cur) { cur = n; lis.forEach((l, i) => l.classList.toggle('on', i === n)); bars.forEach((b, i) => { b.classList.toggle('on', i === n); b.classList.toggle('past', i < n) }) } }
  const st = ScrollTrigger.create({ trigger: '.prints', start: 'top top', end: 'bottom bottom', onUpdate: s => { prog = s.progress; choose() } }); prog = st.progress; choose()
  ;[lis.map(l => $('button', l)), bars].forEach(set => set.forEach((b, i) => b.addEventListener('click', () => go(st.start + (st.end - st.start) * (i + .5) / SVC.length))))
  try { r3 = new THREE.WebGLRenderer({ canvas: cv, alpha: true, antialias: true }) } catch { return }
  r3.setPixelRatio(Math.min(devicePixelRatio, 1.75))
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(36, 1, .1, 60); cam.position.z = 13
  scene.add(new THREE.HemisphereLight(0xffffff, 0xffb4c0, 2.300)); const sun = new THREE.DirectionalLight(0xffffff, 2.2); sun.position.set(-4, 7, 8); scene.add(sun)
  const helix = new THREE.Group(); scene.add(helix)
  const geo = (w, h, bend, wave = 0) => { const g = new THREE.PlaneGeometry(w, h, 24, 24), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, bend * (y / h + .5) ** 2 + Math.sin(x * 26) * wave) } g.computeVertexNormals(); return g }
  const gp = geo(1.56, 2, .34), gh = geo(1.56, 2, .1), gs = geo(1.7, 2.100, .2, .028), box = new THREE.BoxGeometry(1.6, 2, .22)
  const loader = new THREE.TextureLoader(), mats = PICS.map(n => {
    const t = new THREE.CanvasTexture(Object.assign(document.createElement('canvas'), { width: 460, height: 590 })); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4
    const c = t.image.getContext('2d'); c.fillStyle = '#fffdf8'; c.fillRect(0, 0, 460, 590)
    loader.load(img('p-' + n), x => { c.drawImage(x.image, 22, 22, 416, 546); t.needsUpdate = true; x.dispose() })
    return new THREE.MeshStandardMaterial({ map: t, side: 2, roughness: .75 })
  })
  // The six large prints are sharper and unlit, so their colours stay true
  const show = SVC.map(([, , n]) => {
    const t = new THREE.CanvasTexture(Object.assign(document.createElement('canvas'), { width: 896, height: 1148 })); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = r3.capabilities.getMaxAnisotropy()
    const c = t.image.getContext('2d'); c.fillStyle = '#fff'; c.fillRect(0, 0, 896, 1148)
    loader.load(img('s-' + n), x => { c.drawImage(x.image, 32, 28, 832, 1092); t.needsUpdate = true; x.dispose() })
    return new THREE.MeshBasicMaterial({ map: t, side: 2 })
  })
  const flat = [0x8a6be8, 0xe858ac, 0xff8a5c, 0xc6a071, 0xb99cf2].map(c => new THREE.MeshStandardMaterial({ color: c, side: 2, roughness: .6 }))
  const COUNT = 54, items = [], rand = rng(31); let k = 0
  for (let i = 0; i < COUNT; i++) {
    const photo = i % 3 !== 2, hero = i % 9 === 4 && i / 9 < 6 ? Math.floor(i / 9) : -1
    const m = hero >= 0 ? new THREE.Mesh(gh, show[hero]) : photo ? new THREE.Mesh(gp, mats[6 + k++ % (PICS.length - 6)]) : new THREE.Mesh(i % 5 ? gs : box, flat[i % 5])
    const a = i * .37, y = (i - COUNT / 2) * -.52
    m.position.set(Math.cos(a) * 4.6, y, Math.sin(a) * 4.6 - 1); m.rotation.set(-.32 + (rand() - .5) * .14, -a * .28 + (rand() - .5) * .2, -.12 + (rand() - .5) * .12)
    helix.add(m); items.push({ m, hero, p: m.position.clone(), q: m.quaternion.clone(), a, f: 0 })
  }
  const toys = [new THREE.TorusKnotGeometry(.16, .075, 80, 12, 2, 5), new THREE.TorusGeometry(.2, .1, 14, 40), new THREE.SphereGeometry(.17, 24, 18), new THREE.CylinderGeometry(.13, .13, .4, 28)]
  const candy = Array.from({ length: 22 }, (_, i) => { const m = new THREE.Mesh(toys[i % 4], flat[(i * 2) % 5]); m.position.set((rand() - .5) * 15, (rand() - .5) * 26, rand() * 4 - 1); helix.add(m); return m })
  let W, H, wide, big = 1.34, sy = .1; const size = () => { W = pin.clientWidth; H = pin.clientHeight; wide = W > H; r3.setSize(W, H, false); cam.aspect = W / H; cam.position.z = wide ? 13 : 17; cam.updateProjectionMatrix()
    // On a phone the print fills the room between the title and its caption
    if (!wide) {
      const y0 = pin.getBoundingClientRect().top, a = $('.prints h2').getBoundingClientRect().bottom - y0 + 14, b = $('#svc').getBoundingClientRect().top - y0 - 18
      const px = H / (2 * (17 - 6.6) * Math.tan(Math.PI / 10)); big = Math.min((b - a) / px / 2.06, W * .8 / px / 1.62); sy = (H / 2 - (a + b) / 2) / px
    } else { big = 1.34; sy = .1 }
  }
  size(); addEventListener('resize', size); document.fonts.ready.then(size)
  const slot = new THREE.Vector3(), qf = new THREE.Quaternion(), qi = new THREE.Quaternion(), e = new THREE.Euler(); let s = prog, seen = false, raf = 0, was = 0
  const frame = t => {
    raf = seen ? requestAnimationFrame(frame) : 0; t /= 1000; const dt = Math.min(.25, t - was); was = t
    s = calm ? prog : mix(s, prog, 1 - Math.exp(-dt * 5.6))
    helix.position.y = mix(-11.500, 11.500, s); helix.rotation.y = s * -3.2; helix.position.x = wide ? 1.7 : 0; helix.rotation.z = .1
    helix.updateMatrixWorld(); qi.copy(helix.quaternion).invert()
    for (const o of items) {
      if (o.hero < 0) { if (!calm) o.m.rotation.x += Math.sin(t * .8 + o.a) * .0006; continue }
      // the print for the current service leaves the spiral and comes to meet you
      // It moves on its own clock, so there is always a print in place wherever the scroll stops
      o.w = calm ? +(o.hero === cur) : clamp((o.w ?? 0) + (o.hero === cur ? dt / .55 : -dt / .4)); o.f = o.w * o.w * (3 - 2 * o.w)
      slot.set(wide ? 2.5 : 0, sy, wide ? 6.2 : 6.6); helix.worldToLocal(slot); o.m.position.lerpVectors(o.p, slot, o.f)
      e.set(-.06, wide ? -.2 : 0, (wide ? .05 : .025) + (calm ? 0 : Math.sin(t) * .02)); qf.setFromEuler(e).premultiply(qi); o.m.quaternion.slerpQuaternions(o.q, qf, o.f); o.m.scale.setScalar(mix(1, big, o.f))
    }
    if (!calm) candy.forEach((m, i) => { m.rotation.x = t * .5 + i; m.rotation.y = t * .3 + i })
    r3.render(scene, cam)
  }
  whileSeen(pin, v => { seen = v; if (v && !raf) raf = requestAnimationFrame(frame) })
}
