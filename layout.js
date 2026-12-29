// Route rehearsal for a separately authorized public register.
// Layout files have no authority to publish a name or certify a route.
import { check } from './public/rules.js'

function shape(row, keys) {
  check(row && typeof row === 'object' && !Array.isArray(row) &&
    Object.keys(row).length === keys.length &&
    keys.every((key) => Object.hasOwn(row, key)), 'Invalid layout fields.')
}

function claim(set, id) {
  check(typeof id === 'string' && /^[a-z0-9][a-z0-9_-]{0,63}$/i.test(id) &&
    !set.has(id), 'Invalid or repeated layout identifier.')
  set.add(id)
}

export function readLayout(data) {
  shape(data, ['version', 'gates', 'junctions', 'segments', 'closures', 'plots'])
  check(data.version === 1, 'Expected layout v1.')
  for (const key of ['gates', 'junctions', 'segments', 'closures', 'plots']) {
    check(Array.isArray(data[key]) && data[key].length <= 4096, 'Invalid layout list.')
  }
  check(data.gates.length && data.plots.length, 'Add a gate and a plot.')
  const nodes = new Set(), segments = new Set(), plots = new Set()
  for (const gate of data.gates) {
    shape(gate, ['id', 'lat', 'lon'])
    claim(nodes, gate.id)
    check(Number.isFinite(gate.lat) && Math.abs(gate.lat) <= 90 &&
      Number.isFinite(gate.lon) && Math.abs(gate.lon) <= 180,
    'Invalid gate coordinates.')
  }
  for (const junction of data.junctions) claim(nodes, junction)
  for (const edge of data.segments) {
    shape(edge, ['id', 'from', 'to', 'metres', 'stepFree'])
    claim(segments, edge.id)
    check(nodes.has(edge.from) && nodes.has(edge.to) && edge.from !== edge.to &&
      Number.isSafeInteger(edge.metres) && edge.metres > 0 && edge.metres <= 100000 &&
      typeof edge.stepFree === 'boolean', 'Invalid path segment.')
  }
  const closed = new Set()
  for (const id of data.closures) {
    claim(closed, id)
    check(segments.has(id), 'Unknown closed segment.')
  }
  for (const plot of data.plots) {
    shape(plot, ['id', 'at'])
    claim(plots, plot.id)
    check(nodes.has(plot.at), 'Unknown plot junction.')
  }
  return data
}

export function route(layout, publicPlots, { gate, plot, stepFree = true }) {
  readLayout(layout)
  check(typeof stepFree === 'boolean' && layout.gates.some((g) => g.id === gate),
    'Choose a gate and walking mode.')
  const target = layout.plots.find((p) => p.id === plot)
  check(target && publicPlots.filter((p) => p.id === plot && p.visible === true).length === 1,
    'Choose a visible plot by its unique identifier.')
  const closed = new Set(layout.closures)
  const adjacent = new Map()
  for (const edge of layout.segments) {
    if (closed.has(edge.id) || (stepFree && !edge.stepFree)) continue
    for (const [from, to] of [[edge.from, edge.to], [edge.to, edge.from]]) {
      if (!adjacent.has(from)) adjacent.set(from, [])
      adjacent.get(from).push({ edge, to })
    }
  }
  const distance = new Map([[gate, 0]]), via = new Map()
  const pending = new Set([gate])
  while (pending.size) {
    let node
    for (const id of pending) {
      if (node === undefined || distance.get(id) < distance.get(node)) node = id
    }
    pending.delete(node)
    if (node === target.at) break
    for (const { edge, to } of adjacent.get(node) || []) {
      const candidate = distance.get(node) + edge.metres
      if (candidate >= (distance.get(to) ?? Infinity)) continue
      distance.set(to, candidate)
      via.set(to, { from: node, segment: edge.id })
      pending.add(to)
    }
  }
  check(distance.has(target.at), 'No open route for the selected walking mode.')
  const segments = []
  for (let id = target.at; id !== gate; id = via.get(id).from) {
    segments.push(via.get(id).segment)
  }
  return { verified: false, gate, plot, stepFree,
    metres: distance.get(target.at), segments: segments.reverse() }
}
