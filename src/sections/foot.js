import { $, img } from '../lib.js'
const R = [['62vmin', 60, ['afro', 'gold', 'curls']], ['98vmin', -85, ['red', 'violet', 'wrap', 'lean']], ['140vmin', 120, ['jacket', 'collar', 'blonde', 'smoke', 'denim', 'wool']]]
export function initFoot() {
  $('#orbit').innerHTML = R.map(([d, t, ps]) => `<div style="--d:${d};--t:${Math.abs(t)}s;${t < 0 ? 'animation-direction:reverse' : ''}">${ps.map((p, i) => `<img src="${img('p-' + p)}" alt="" loading="lazy" style="--a:${i * 360 / ps.length + Math.abs(t)}deg">`).join('')}</div>`).join('')
}
