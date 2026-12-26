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
  modal,
  notify,
  act,
  go,
  draw,
  signIn,
} from './app.js'

import { gardens, topics, noteLimit } from './model.js'
import { plan } from './art.js'
export const labels = () => ['Find a grave', 'Saved places', 'Office']
const clean = (v) =>
  v.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().trim()
const guest = () => ui.shared && !ui.data.account
const saved = () => (ui.shared ? ui.data.saved : ui.load('saved', []))
const plotline = (x) => `${x.garden} · Row ${x.row} · Box ${x.box}`
const identity = (x) => `${e(x.name)} (${x.birth}–${x.death})`
const stamp = (iso) =>
  new Date(iso).toLocaleDateString(document.documentElement.lang, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
const access = () =>
  `<div class="row">${btn('Sign in', 'login')}${btn('Create account', 'register', '', 'secondary')}</div>`
const plotButton = (x, label, action, style, symbol = '', id = x.id) =>
  `<button type="button" class="${style}" data-do="${action}" data-id="${e(id)}" aria-label="${label} · ${identity(x)} · ${plotline(x)}">${symbol ? icon(symbol) : ''}${label}</button>`
const entry = (x, bookmark = false) =>
  `<li class="item memorial-entry"><div><h3>${e(x.name)}</h3><small>${x.birth}–${x.death} · ${plotline(x)}</small></div>
    <div class="row">${plotButton(x, 'Locate', 'find', 'secondary', 'map-pin')}
    ${bookmark ? plotButton(x, 'Remove', 'unsave', 'plain') : ''}</div></li>`
const listOf = (rows, none) =>
  rows.length
    ? `<ul class="register" role="list">${rows.join('')}</ul>`
    : empty(none)

function requestRow(r, review) {
  const x = ui.data.plots.find((p) => p.id === r.plot)
  const pending = r.status === 'pending'
  const status = pending
    ? 'Pending'
    : r.status === 'corrected'
      ? 'Corrected'
      : 'Unchanged'
  return `<li class="request stack tight">
    <div class="between"><h3>${identity(x)}</h3>${tag(status)}</div>
    <small>${plotline(x)}${x.visible ? '' : ' · Hidden'} · ${stamp(r.createdAt)}</small>
    <p><b>${e(r.topic)}</b> · ${e(r.details)}</p>
    ${
      pending
        ? `<div class="row">${
            review
              ? plotButton(x, 'Review request', 'review', 'secondary', '', r.id)
              : plotButton(x, 'Withdraw request', 'withdraw', 'plain', '', r.id)
          }</div>`
        : `<div class="office-reply"><small>Office reply · ${stamp(r.reviewedAt)}</small><p>${e(r.reply)}</p></div>`
    }
  </li>`
}

function savedPlaces() {
  if (guest())
    return `<section class="stack"><h1>Saved places</h1>
      <p>Sign in to save places privately across devices and track your correction requests.</p>
      ${access()}<div>${link('Find a grave', 0, 'plain', 'search')}</div></section>`
  const { plots, corrections } = ui.data
  const ids = saved()
  const entries = plots.filter((x) => x.visible && ids.includes(x.id))
  return `<div class="stack">
    <div class="stack tight"><h1>Saved places</h1>
      <p class="muted">${ui.shared ? 'Only you can see your saved places. Sign in on any device to find them.' : 'Bookmarks stay on this device.'}</p></div>
    <div class="grid">
      <section class="stack tight"><h2>Bookmarked plots</h2>
        ${listOf(
          entries.map((x) => entry(x, true)),
          'Open a published record and choose Save place.',
        )}
        <div>${link('Find a grave', 0, 'plain', 'search')}</div>
      </section>
      <section class="panel stack tight"><h2>My correction requests</h2>
        ${listOf(
          corrections.map((r) => requestRow(r, false)),
          'Choose Request a correction on a burial record to send a note to the office.',
        )}
        <small>Only published records appear here.</small>
      </section>
    </div>
  </div>`
}

function registerEntry(x) {
  return `<li class="item">
    <div><h3>${e(x.name)} ${x.visible ? '' : tag('Hidden')}</h3>
      <small>${x.birth}–${x.death} · ${plotline(x)}</small></div>
    <div class="row">${plotButton(x, 'Edit', 'edit', 'secondary', 'pencil')}
      ${plotButton(x, x.visible ? 'Hide' : 'Publish', 'visibility', 'plain')}</div></li>`
}

function office() {
  const { plots, managed, staff, reviews, log } = ui.data
  if (!staff)
    return `<section class="portal"><div class="stack"><h1>Memorial office</h1>
 <p>Officers maintain the burial register and review corrections. Sign in with your assigned account to work on a garden.</p>
 ${guest() ? access() : btn('Request officer access', 'account', '', 'secondary')}
 <h2>Found a mistake?</h2><p>Open a burial record, then choose Request a correction. You can follow the response in Saved places.</p>
 <div>${link('Find a grave', 0, 'plain', 'search')}</div></div><div class="portal-map" aria-hidden="true">${plan()}</div></section>`
  const pending = reviews.filter((r) => r.status === 'pending')
  const history = reviews.filter((r) => r.status !== 'pending')
  const records = plots.filter((p) => managed.includes(p.garden))
  const shown = records.filter(
    (p) =>
      (!ui.filter.zone || p.garden === ui.filter.zone) &&
      clean(p.name).includes(clean(ui.filter.record || '')) &&
      (!ui.filter.hiddenOnly || !p.visible),
  )
  const search = ui.filter.record || ui.filter.zone || ui.filter.hiddenOnly
  return `<div class="stack">
 <div class="between"><div><h1>Memorial office</h1><p class="muted">${managed.length === gardens.length ? 'Municipal Gardens' : e(managed.join(', '))} · ${records.length} records · ${log.length} changes</p></div>
 ${btn('Add record', 'edit', '', 'primary', 'plus')}</div>
 <div class="grid office">
  <section class="panel stack tight">
   <div class="between"><h2>Burial register</h2>${search ? btn('Reset filters', 'reset-office', '', 'plain', 'x') : ''}</div>
   <form class="registry-search" data-form="office-filter">
    ${input('Name', 'record', 'search', ui.filter.record, 'maxlength="80" placeholder="Search records" autocomplete="off"')}
    ${select('Garden', 'zone', [['', 'All gardens'], ...managed], ui.filter.zone, '')}
    <button class="primary">Filter</button>
    <label><input type="checkbox" name="only" ${ui.filter.hiddenOnly ? 'checked' : ''}>Hidden records only</label>
   </form>
   ${listOf(shown.map(registerEntry), search ? 'No matching records. Reset the filters to see the full register.' : 'Use Add record to register a burial.')}
  </section>
  <section class="stack inbox"><h2>Correction requests <span>${pending.length}</span></h2>
  ${listOf(
    pending.map((r) => requestRow(r, true)),
    'No requests awaiting review.',
  )}
  ${history.length ? '<details><summary>Reviewed requests (' + history.length + ')</summary>' + listOf(history.map((r) => requestRow(r, true))) + '</details>' : ''}
  </section>
 </div></div>`
}

function correctionLink(x) {
  const open = ui.data.corrections.some(
    (r) => r.plot === x.id && r.status === 'pending',
  )
  return open
    ? `<div class="between"><span>Correction pending</span>${link('View request', 1, 'plain')}</div>`
    : btn('Request a correction', 'request', x.id, 'plain')
}

function signInForPlot(id) {
  // The account flow clears filters. Restore just the selected public record,
  // leaving search text and location information out of the new session.
  signIn()
  document.querySelector('dialog').addEventListener(
    'close',
    () => {
      if (ui.page !== 0 || !ui.data?.account) return
      if (!ui.data.plots.some((p) => p.id === id && p.visible)) return
      ui.filter = { plot: id }
      draw()
    },
    { once: true },
  )
}

function grounds(x, gate, garden) {
  const title = x ? plotline(x) : 'Municipal Gardens'
  return `<aside id="plan" aria-labelledby="plan-title">
  <div class="between plan-head"><div><h2 id="plan-title">${title}</h2><p>${x ? 'Walking route from the ' + gate.toLowerCase() + ' gate' : 'Choose a garden to filter the register.'}</p></div>
  ${btn(ui.filter.zoom ? 'Fit map' : 'Enlarge map', 'zoom', '', 'secondary', ui.filter.zoom ? 'rotate-ccw' : 'plus')}</div>
  <div class="map-frame" tabindex="0" role="region" aria-label="Garden plan" ${ui.filter.zoom ? 'data-zoom="true"' : ''}>
   <div class="map">${plan(x, gate, garden)}
    ${gardens
      .map((g, i) =>
        x
          ? x.garden === g && x.row === 1
            ? ''
            : '<span class="garden-label garden-' + i + '">' + g + '</span>'
          : '<button type="button" data-do="garden" data-id="' +
            g +
            '" aria-pressed="' +
            (g === garden) +
            '" class="garden-label garden-' +
            i +
            '">' +
            g +
            '</button>',
      )
      .join('')}
   </div>
  </div>
  <div class="map-note">${icon('info', 17)} <span>Illustrative grounds only. Locations and paths are fictional.</span></div>
  </aside>`
}
function routeDetails(x, gate, f) {
  const bookmarked = saved().includes(x.id)
  return `<div class="route-sheet stack">
  <div class="between">${btn('Back to matches', 'back', '', 'plain', 'arrow-left')}${btn(bookmarked ? 'Unsave' : 'Save place', bookmarked ? 'unsave' : 'save', x.id, 'secondary', bookmarked ? 'bookmark-check' : 'bookmark')}</div>
  <div><h1>${e(x.name)}</h1><p class="life">${x.birth}–${x.death}</p></div>
  <dl class="address">${[
    ['Garden', x.garden],
    ['Row', x.row],
    ['Box', x.box],
  ]
    .map(([k, v]) => '<div><dt>' + k + '</dt><dd>' + v + '</dd></div>')
    .join('')}</dl>
  <section class="stack tight">
   <h2>Walking directions</h2>
   <div class="start">${select('Start at', 'gate', ['South', 'North'], gate)}${btn('Use my location', 'gps', x.id, 'primary', 'locate-fixed')}</div>
   <small role="status">${e(f.gps || 'Your location stays on this device. You can choose a gate manually.')}</small>
   <ol class="walk"><li>From the ${gate.toLowerCase()} gate, follow the central path ${gate === 'South' ? 'north' : 'south'} to ${x.garden}.</li>
   <li>Enter row ${x.row} on the ${gardens.indexOf(x.garden) % 2 ? 'east' : 'west'} side. Count ${x.box} boxes from the central path.</li></ol>
   ${btn('View walking route', 'showMap', '', 'secondary', 'route')}
  </section>
  <div>${correctionLink(x)}</div></div>`
}
export function render() {
  if (ui.page === 1) return savedPlaces()
  if (ui.page === 2) return office()
  const f = ui.filter
  const visible = ui.data.plots.filter((p) => p.visible)
  const query = clean(f.q || '')
  const all = visible.filter((x) => clean(x.name).includes(query))
  const list = all.filter((x) => !f.garden || x.garden === f.garden)
  const x = visible.find((p) => p.id === f.plot)
  const gate = f.gate || 'South'
  if (x)
    return (
      '<div class="finder guided">' +
      routeDetails(x, gate, f) +
      grounds(x, gate) +
      '</div>'
    )
  return `<div class="finder${f.q || f.garden ? ' filtered' : ''}">
 <section class="lookup">
  <h1>Find a loved one</h1>
  <p class="muted">Search the Municipal Gardens burial register.</p>
  <search><form data-form="search"><label for="search-name" class="sr-only">Full or partial name</label>
    ${icon('search', 22)}
    <input id="search-name" type="search" autocorrect="off" autocomplete="off" spellcheck="false" name="q" placeholder="Name or surname" maxlength="80" value="${e(f.q)}">
    <button class="primary" aria-label="Search records">Search</button>
  </form></search>
 </section>
 <section class="matches">
   <div class="between"><h2 aria-live="polite">${f.q || f.garden ? list.length + (list.length === 1 ? ' match' : ' matches') + (f.garden ? ' in ' + e(f.garden) : '') : 'Sample records'}</h2>
   ${f.q || f.garden ? btn('Clear', 'clear-search', '', 'plain', 'x') : ''}</div>
   ${listOf(
     list.map((x) => entry(x)),
     'No matches. Try a family name or clear the garden filter.',
   )}
 </section>
 ${grounds(null, gate, f.garden)}
 </div>`
}

function recordFields(x) {
  const years = `required min="1000" max="${new Date().getFullYear()}"`
  return (
    input(
      'Name',
      'name',
      'text',
      x?.name,
      'required maxlength="80" autocomplete="off"',
    ) +
    `<div class="paired">${input('Birth year', 'birth', 'number', x?.birth, years)}
      ${input('Year of death', 'death', 'number', x?.death, years)}</div>` +
    select('Garden', 'garden', ui.data.managed, x?.garden) +
    `<div class="paired">${input('Row (1–4)', 'row', 'number', x?.row, 'required min="1" max="4"')}
      ${input('Box (1–6)', 'box', 'number', x?.box, 'required min="1" max="6"')}</div>`
  )
}

function messageField(name, label, hint) {
  return `<div class="stack tight">
    <label for="${name}">${label}</label>
    <small id="${name}-hint">${hint} Up to ${noteLimit} characters.</small>
    <textarea id="${name}" name="${name}" rows="3" required maxlength="${noteLimit}" aria-describedby="${name}-hint"></textarea>
  </div>`
}

function requestForm(x) {
  return `<form data-form="correction" data-id="${e(x.id)}" method="post" aria-labelledby="dialog-title">
    <div><b>${identity(x)}</b><br>${plotline(x)}</div>
    <label for="topic">What needs correcting?
      <select id="topic" name="topic" required><option value="">Choose a topic</option>
        ${topics.map((v) => `<option>${e(v)}</option>`).join('')}
      </select>
    </label>
    ${messageField('details', 'Suggested change', 'Explain the change for the office. Use fictional details and omit contact information.')}
    <button class="primary" type="submit">Send request</button>
  </form>`
}

function reviewForm(r) {
  const x = ui.data.plots.find((p) => p.id === r.plot)
  return `<form data-form="resolve" data-id="${e(r.id)}" method="post" aria-labelledby="dialog-title">
    <div><b>${identity(x)}</b><br>${plotline(x)} ${x.visible ? '' : tag('Hidden')}</div>
    <div class="office-reply"><b>${e(r.topic)}</b><br>${e(r.details)}</div>
    <fieldset class="decision">
      <legend>Office decision</legend>
      <label for="corrected"><input id="corrected" type="radio" name="decision" value="corrected" required>Correct the record</label>
      <label for="unchanged"><input id="unchanged" type="radio" name="decision" value="unchanged" required>Keep the record unchanged</label>
    </fieldset>
    <fieldset class="amendment" hidden disabled><legend>Corrected record</legend>${recordFields(x)}</fieldset>
    ${messageField('reply', 'Reply to the visitor', 'Explain your decision. Omit private information.')}
    <button class="primary" type="submit">Resolve request</button>
  </form>`
}

export function change(el) {
  if (el.name === 'decision') {
    const fields = el.form.querySelector('.amendment')
    fields.hidden = fields.disabled = el.value !== 'corrected'
  }
  if (el.name === 'gate') {
    ui.filter.gate = el.value
    draw(true)
  }
}
export async function submit(t, d, id) {
  if (t === 'search') {
    ui.filter = { q: d.q.trim(), garden: ui.filter.garden }
    draw(true)
    return
  }
  if (t === 'office-filter') {
    Object.assign(ui.filter, {
      zone: d.zone,
      record: d.record,
      hiddenOnly: !!d.only,
    })
    return draw(true)
  }
  if (t === 'record') return act(t, { ...d, id }, 'Burial register updated')
  if (t === 'correction')
    return act(t, { ...d, id }, 'Request sent. Track it in Saved places.')
  if (t === 'resolve') return act(t, { ...d, id }, 'Request resolved')
  if (t === 'withdraw') return act(t, { id }, 'Request withdrawn')
}
export async function click(t, id) {
  const f = ui.filter,
    x = ui.data.plots.find((x) => x.id === id)
  if (t === 'garden') {
    if (!gardens.includes(id)) return
    f.garden = f.garden === id ? '' : id
    draw()
    document
      .querySelector('[data-do="garden"][data-id="' + id + '"]')
      ?.focus({ preventScroll: true })
    return
  }
  if (t === 'zoom') {
    f.zoom = !f.zoom
    const frame = document.querySelector('.map-frame')
    frame.dataset.zoom = String(f.zoom)
    const zoom = document.querySelector('[data-do=zoom]')
    zoom.innerHTML =
      icon(f.zoom ? 'rotate-ccw' : 'plus') +
      (f.zoom ? 'Fit map' : 'Enlarge map')
    const pin = frame.querySelector('.pin')
    if (f.zoom && pin) pin.scrollIntoView({ block: 'center', inline: 'center' })
    else frame.scrollLeft = (frame.scrollWidth - frame.clientWidth) / 2
    return
  }
  if (t === 'clear-search' || t === 'reset-office') {
    ui.filter = {}
    draw()
    document.querySelector('#search-name, .registry-search input')?.focus()
    return
  }
  if (t === 'showMap') {
    document.querySelector('#plan').scrollIntoView({ block: 'center' })
    return
  }
  if (t === 'request') {
    if (guest()) return signInForPlot(id)
    return modal('Request a correction', requestForm(x))
  }
  if (t === 'review') {
    const r = ui.data.reviews.find((r) => r.id === id)
    if (r) return modal('Review request', reviewForm(r))
  }
  if (t === 'withdraw') {
    const r = ui.data.corrections.find((r) => r.id === id)
    if (r)
      return modal(
        'Withdraw this request?',
        form(
          'withdraw',
          `<p>${e(r.details)}</p><small>This removes the request from the office queue.</small>`,
          'Withdraw request',
          id,
        ),
      )
  }
  if (t === 'edit') {
    return modal(
      x ? 'Edit record' : 'Add record',
      form('record', recordFields(x), 'Save record', id),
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
      zoom: false,
    })
    if (ui.page !== 0) go(0)
    else draw(true)
    window.scrollTo(0, 0)
    return
  }
  if (t === 'save' || t === 'unsave') {
    if (guest()) return signInForPlot(id)
    const message = t === 'save' ? 'Place saved' : 'Place removed'
    if (ui.shared) return act(t, { id }, message)
    const other = saved().filter((v) => v !== id)
    save('saved', t === 'save' ? [...other, id] : other)
    draw()
    notify(message)
    return
  }
  if (t === 'back') {
    f.plot = ''
    f.zoom = false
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
