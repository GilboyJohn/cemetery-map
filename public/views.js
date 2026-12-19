import {
  ui,
  save,
  e,
  icon,
  btn,
  link,
  input,
  select,
  form,
  empty,
  tag,
  date,
  today,
  modal,
  notify,
  act,
  go,
  draw,
  signIn,
} from './app.js'

import { gardens } from './model.js'
import { plan } from './art.js'
export const labels = () => ['Find a grave', 'Saved places', 'Office']
const clean = (v) =>
  v.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()
const saved = () => ui.load('saved', [])
const plotline = (x) => `${x.garden} · Row ${x.row} · Box ${x.box}`
const entry = (x) =>
  `<div class="item"><div><h3>${e(x.name)}</h3><small>${x.birth}–${x.death} · ${plotline(x)}</small></div>${btn('Locate', 'find', x.id, 'secondary', 'map-pin')}</div>`
export function render() {
  const { plots, staff, log } = ui.data,
    f = ui.filter
  if (ui.page === 1)
    return `<div class="stack"><h1>Saved places</h1><p>Bookmarks stay on this device.</p><div>${
      plots
        .filter((x) => saved().includes(x.id) && x.visible)
        .map(entry)
        .join('') || empty('Open a burial record and choose Save place.')
    }</div></div>`
  if (ui.page === 2)
    return `<div class="stack"><div class="between"><h1>Memorial office</h1>${staff ? btn('Add record', 'edit', '', 'primary', 'plus') : btn('Staff sign in', 'login')}</div><p>Municipal Gardens · ${staff ? log.length + ' changes recorded' : 'Assigned officers can sign in to maintain plots.'}</p>${staff ? `<section class="panel">${plots.map((x) => `<div class="item"><div><h3>${e(x.name)} ${x.visible ? '' : tag('Hidden')}</h3><small>${x.birth}–${x.death} · ${plotline(x)}</small></div>${btn('Edit', 'edit', x.id, 'secondary', 'pencil')}${btn(x.visible ? 'Hide' : 'Publish', 'visibility', x.id, 'plain')}</div>`).join('')}</section>` : ''}</div>`
  const list = plots.filter(
    (x) => x.visible && clean(x.name).includes(clean(f.q || '')),
  )
  const x = list.find((x) => x.id === f.plot)
  const gate = f.gate || 'South'
  return `<div class="finder"><section class="stack">
 <div class="stack tight"><h1>Find a loved one</h1><p class="muted">Search the Municipal Gardens burial register.</p></div>
 <form data-form="search"><label>Full or partial name<input type="search" name="q" placeholder="Try Lilia Santos" maxlength="80" value="${e(f.q)}"></label><button class="primary">${icon('search')} Search records</button></form>
 ${
   x
     ? `<section class="stack result"><div class="between">${btn('Back to matches', 'back', '', 'plain', 'arrow-left')}${btn(saved().includes(x.id) ? 'Unsave' : 'Save place', 'save', x.id, 'secondary', 'bookmark')}</div>
 <div><h2>${e(x.name)}</h2><p>${x.birth}–${x.death}</p></div><strong>${plotline(x)}</strong>
 ${btn('Use my location', 'gps', x.id, 'primary', 'locate-fixed')}<small>${e(f.gps || 'Your location stays on this device. You can also choose a gate below.')}</small>
 ${select('Start at', 'gate', ['South', 'North'], gate)}
 <button class="secondary" data-do="showMap">View walking route</button><ol><li>From the ${gate.toLowerCase()} gate, follow the central path ${gate === 'South' ? 'north' : 'south'} to ${x.garden}.</li><li>Enter row ${x.row} on the ${gardens.indexOf(x.garden) % 2 ? 'east' : 'west'} side. Count ${x.box} boxes from the central path.</li></ol></section>`
     : `<section><h2>${f.q ? list.length + ' matches' : 'Sample records'}</h2>${list.map(entry).join('') || empty('No match. Try a family name or check the spelling.')}</section>`
 }
 </section><aside id="plan" class="stack"><div class="between"><h2>Municipal Gardens</h2>${tag('Illustrated demo')}</div><div class="map">${plan(x, gate)}</div>
 <div class="between"><strong>${icon('map-pin')} ${x ? plotline(x) : 'Select a name to trace the route'}</strong><small>Fictional grounds · Not for navigation</small></div></aside></div>`
}
export function change(el) {
  if (el.name === 'gate') {
    ui.filter.gate = el.value
    draw(true)
  }
}
export async function submit(t, d, id) {
  if (t === 'search') {
    ui.filter = { q: d.q }
    draw(true)
    return
  }
  if (t === 'record') await act(t, { ...d, id }, 'Burial register updated')
}
export async function click(t, id) {
  const f = ui.filter,
    x = ui.data.plots.find((x) => x.id === id)
  if (t === 'showMap') {
    document.querySelector('#plan').scrollIntoView({ block: 'center' })
    return
  }
  if (t === 'edit') {
    return modal(
      x ? 'Edit record' : 'Add record',
      form(
        'record',
        input('Name', 'name', 'text', x?.name, 'required maxlength="80"') +
          input('Birth year', 'birth', 'number', x?.birth) +
          input('Year of death', 'death', 'number', x?.death) +
          select('Garden', 'garden', gardens, x?.garden) +
          input(
            'Row (1–4)',
            'row',
            'number',
            x?.row,
            'required min="1" max="4"',
          ) +
          input(
            'Box (1–6)',
            'box',
            'number',
            x?.box,
            'required min="1" max="6"',
          ),
        'Save record',
        id,
      ),
    )
  }
  if (t === 'visibility')
    return act(t, { id }, x.visible ? 'Record hidden' : 'Record published')
  if (t === 'find') {
    Object.assign(f, {
      plot: id,
      q: ui.page === 1 ? '' : f.q,
      gps: '',
      gate: 'South',
    })
    if (ui.page !== 0) go(0)
    else draw(true)
    window.scrollTo(0, 0)
    return
  }
  if (t === 'save') {
    const a = saved()
    save('saved', a.includes(id) ? a.filter((i) => i !== id) : [...a, id])
    draw()
    return
  }
  if (t === 'back') {
    f.plot = ''
    draw(true)
  }
  if (t === 'gps') {
    const fallback = () => {
      f.gps = 'Location unavailable. Choose your starting gate.'
      draw()
    }
    if (!navigator.geolocation) return fallback()
    f.gps = 'Checking the nearest entrance…'
    draw()
    navigator.geolocation.getCurrentPosition(
      ({ coords: c }) => {
        if (f.plot !== id) return
        const dist = (lat) =>
          Math.hypot(
            (c.latitude - lat) * 111320,
            (c.longitude - 125.6) * 110500,
          )
        const north = dist(7.081),
          south = dist(7.079)
        if (Math.min(north, south) > 600 || c.accuracy > 100)
          f.gps =
            'Outside the sample grounds or low accuracy. Select a gate manually.'
        else {
          f.gate = north < south ? 'North' : 'South'
          f.gps =
            'Nearest sample gate selected. Accuracy ±' +
            Math.round(c.accuracy) +
            ' m.'
        }
        draw(true)
      },
      fallback,
      { timeout: 8500, enableHighAccuracy: true },
    )
  }
}
