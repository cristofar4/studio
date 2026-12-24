import site from '../../site.config.js'
import { $, $$ } from '../lib.js'
const WHAT = ['A person', 'A product', 'An event', 'An old print']
const DO = [['Retouch', '#d23d9c', '<path d="m4 20 10-10M16 3v5M13.500 5.500h5M20 11v4M18 13h4"/>'], ['Cut out', '#1c3fe0', '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.500 8 20 19M8.500 16 20 5"/>'], ['Colour', '#c23a10', '<path d="M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11z"/>'], ['Poster', '#141311', '<path d="M5 3h14v18H5zM8 7h8M8 17h5"/>'], ['New place', '#0c7a5c', '<path d="m3 19 6-10 4 6 3-4 5 8zM16 5h.010"/>'], ['Repair', '#7a4a1d', '<path d="M5 3h14v18H5zM13 3l-3 6 4 4-3 8"/>']]
export function initBrief() {
  $('#what').innerHTML = WHAT.map((w, i) => `<label><input type="radio" name="what" value="${w}" ${i ? '' : 'checked'}><span>${w}</span></label>`).join('')
  $('#do').innerHTML = DO.map(([n, c, d], i) => `<label><input type="checkbox" name="do" value="${n}" ${i < 1 ? 'checked' : ''}><i style="background:${c}"><svg viewBox="0 0 24 24">${d}</svg></i>${n}</label>`).join('')
  // This month, or next month when fewer than five days are left
  const now = new Date(), last = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
  const m = new Date(now.getFullYear(), now.getMonth() + (last - now.getDate() < 5 ? 1 : 0), 1), same = m.getMonth() === now.getMonth()
  const month = m.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' }), days = new Date(m.getFullYear(), m.getMonth() + 1, 0).getDate()
  $('#month').textContent = `Needed by, ${month}`
  $('#cal').innerHTML = ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(d => `<b class="d" aria-hidden="true">${d}</b>`).join('') + '<b></b>'.repeat((m.getDay() + 6) % 7) +
    Array.from({ length: days }, (_, i) => i + 1).map(d => same && d <= now.getDate() ? `<b class="past">${d}</b>` : `<label><input type="radio" name="day" value="${d}" aria-label="${d} ${month}"><span>${d}</span></label>`).join('')
  const f = $('#brief')
  const text = () => {
    const d = new FormData(f), todo = d.getAll('do').map(s => s.toLowerCase()), day = d.get('day')
    const list = todo.length > 1 ? todo.slice(0, -1).join(', ') + ' and ' + todo.at(-1) : todo[0]
    return `${d.get('what')}. ${list ? list[0].toUpperCase() + list.slice(1) : 'Not sure what it needs yet'}${day ? `, by ${day} ${month}` : ', no rush'}.`
  }
  const full = () => [text(), $('#note').value.trim()].filter(Boolean).join('\n\n')
  const sync = () => {
    $('#sum').textContent = text(); const b = encodeURIComponent(full())
    $('#mail').href = `mailto:${site.email}?subject=${encodeURIComponent('A photo that needs an after')}&body=${b}`
    if (site.whatsapp) { $('#wa').hidden = false; $('#wa').href = `https://wa.me/${site.whatsapp}?text=${b}` }
  }
  f.addEventListener('input', sync); sync()
  f.addEventListener('submit', async e => {
    e.preventDefault(); const b = $('#copy')
    try { await navigator.clipboard.writeText(full()); b.textContent = 'Copied' } catch { b.textContent = 'Copy blocked. Use email.' }
    setTimeout(() => b.textContent = 'Copy my brief', 2200)
  })
}
