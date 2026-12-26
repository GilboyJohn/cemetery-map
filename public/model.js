import { str, num, check, pick, item, id } from './rules.js'

export const topics = ['Name', 'Birth or death year', 'Garden, row or box', 'Other']
export const noteLimit = 400
export const gardens = ['Acacia', 'Banaba', 'Camia', 'Dama']
export const seed = () => ({
  plots: [
    ['Lilia Santos', 1943, 2017, 0, 3, 5],
    ['Ramon de León', 1939, 2009, 1, 2, 2],
    ['Elena Reyes', 1950, 2020, 2, 4, 6],
    ['Lilia Santos', 1921, 1998, 3, 1, 3],
    ['Jaime Cruz', 1935, 2006, 0, 1, 6],
    ['Corazón Flores', 1949, 2019, 1, 3, 5],
  ].map(([name, birth, death, g, row, box], i) => ({
    id: 'p' + i,
    name,
    birth,
    death,
    garden: gardens[g],
    row,
    box,
    visible: true,
  })),
  saved: [],
  corrections: [],
  log: [],
})

// Older standalone workspaces used a sample administrator without a role.
function managedGardens(u) {
  if (!u.id || !u.staff) return []
  const demo = !u.role && u.id === 'demo'
  if (u.scope === '*' && (demo || u.role === 'admin')) return gardens
  if (u.role !== 'officer') return []
  if (u.scope === 'gardens') return gardens
  return gardens.includes(u.scope) ? [u.scope] : []
}

function signedIn(u) {
  return !!u.id && (u.role === 'visitor' || managedGardens(u).length > 0)
}

export function project(s, u) {
  const managed = managedGardens(u)
  const published = new Set(s.plots.filter((p) => p.visible).map((p) => p.id))
  const office = new Set(
    s.plots.filter((p) => managed.includes(p.garden)).map((p) => p.id),
  )
  const authenticated = signedIn(u)
  const mine = (x) => authenticated && x.owner === u.id && published.has(x.plot)
  const requests = s.corrections ?? []
  // Keep the account identifiers in storage, including for office reviews.
  const summary = (r) => ({
    id: r.id,
    plot: r.plot,
    topic: r.topic,
    details: r.details,
    status: r.status,
    createdAt: r.createdAt,
    reply: r.reply,
    reviewedAt: r.reviewedAt,
  })

  return {
    revision: s.revision,
    staff: managed.length > 0,
    managed,
    plots: s.plots.filter((p) => p.visible || office.has(p.id)),
    saved: (s.saved ?? []).filter(mine).map((x) => x.plot),
    corrections: requests.filter(mine).map(summary),
    reviews: requests
      .filter((x) => office.has(x.plot) && managed.includes(x.garden))
      .map(summary),
    log: s.log
      .filter((x) => office.has(x.plot) && (!x.garden || managed.includes(x.garden)))
      .map(({ plot, action, at }) => ({ plot, action, at })),
  }
}

function recordFields(s, d, current, managed) {
  const garden = pick(d.garden, managed)
  const now = new Date().getFullYear()
  const birth = num(d.birth, 1000, now)
  const fields = {
    name: str(d.name),
    birth,
    death: num(d.death, birth, now),
    garden,
    row: num(d.row, 1, 4),
    box: num(d.box, 1, 6),
  }
  check(
    !s.plots.some(
      (p) =>
        p.id !== current?.id &&
        p.garden === garden &&
        p.row === fields.row &&
        p.box === fields.box,
    ),
    'That box is already assigned.',
  )
  return fields
}

function note(value) {
  check(typeof value === 'string', 'Enter a message.')
  return str(value.replace(/\r?\n/g, ' '), noteLimit)
}

export function apply(s, t, d, u) {
  check(signedIn(u), 'Sign in to continue.')
  const at = new Date().toISOString()
  const requests = s.corrections ?? []

  if (t === 'save' || t === 'unsave' || t === 'correction') {
    // Check visibility before disclosing whether an ID exists.
    const p = item(s.plots.filter((x) => x.visible), d.id)
    const mine = (x) => x.owner === u.id && x.plot === p.id
    if (t !== 'correction') {
      const saved = (s.saved ?? []).filter((x) => !mine(x))
      if (t === 'save') saved.unshift({ owner: u.id, plot: p.id })
      s.saved = saved
      return
    }
    check(
      !requests.some((x) => mine(x) && x.status === 'pending'),
      'You already have an open request for this record.',
    )
    const request = {
      id: id(),
      owner: u.id,
      plot: p.id,
      garden: p.garden,
      topic: pick(d.topic, topics),
      details: note(d.details),
      status: 'pending',
      createdAt: at,
    }
    requests.unshift(request)
    s.corrections = requests
    return
  }
  if (t === 'withdraw') {
    const index = requests.findIndex(
      (x) => x.id === d.id && x.owner === u.id && x.status === 'pending',
    )
    check(index >= 0, 'Request unavailable.')
    requests.splice(index, 1)
    return
  }

  const managed = managedGardens(u)
  check(managed.length, 'Office access is required.')
  const officePlot = (id) =>
    item(s.plots.filter((x) => managed.includes(x.garden)), id)
  const recordChange = (p, action) =>
    s.log.unshift({ plot: p.id, garden: p.garden, action, at, actor: u.id })

  if (t === 'resolve') {
    const request = item(
      requests.filter((x) => managed.includes(x.garden) && x.status === 'pending'),
      d.id,
    )
    const p = officePlot(request.plot)
    const status = pick(d.decision, ['corrected', 'unchanged'])
    const reply = note(d.reply)
    if (status === 'corrected') {
      const fields = recordFields(s, d, p, managed)
      check(
        Object.keys(fields).some((key) => p[key] !== fields[key]),
        'Edit the record or choose to keep it unchanged.',
      )
      Object.assign(p, fields)
    }
    Object.assign(request, { status, reply, reviewedAt: at, reviewer: u.id })
    recordChange(p, status)
    return
  }

  if (t === 'visibility') {
    const p = officePlot(d.id)
    p.visible = !p.visible
    recordChange(p, t)
    return
  }
  check(t === 'record')
  const current = d.id ? officePlot(d.id) : null
  const fields = recordFields(s, d, current, managed)
  const p = current ?? { id: id(), visible: true }
  Object.assign(p, fields)
  if (!current) s.plots.unshift(p)
  recordChange(p, t)
}
