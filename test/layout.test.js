import { test } from 'node:test'
import assert from 'node:assert/strict'
import { project, seed } from '../public/model.js'
import { readLayout, route } from '../layout.js'
import layout from '../examples/illustrative-layout.json' with { type: 'json' }

const visible = project(seed(), { staff: false }).plots
const request = { gate: 'north', plot: 'p0' }
test('same-name plots require separate IDs and cannot disclose a hidden record', () => {
  const [a, b] = visible.filter((p) => p.name === 'Lilia Santos')
  assert.notEqual(a.id, b.id)
  assert.throws(() => route(layout, visible, { ...request, plot: a.name }))
  assert.equal(route(layout, visible, request).metres, 36)
  assert.equal(route(layout, visible, { ...request, plot: b.id }).metres, 39)
  assert.throws(() => route(layout, [{ ...a, visible: false }], request))
  assert.throws(() => route(layout, [a, a], request))
})

test('step-free mode skips stairs and closures, never falls back to steps', () => {
  const path = route(layout, visible, request)
  assert.equal(path.verified, false)
  assert.deepEqual(path.segments, ['walk', 'ramp'])
  const cut = { ...layout, closures: ['shortcut', 'walk'] }
  assert.throws(() => route(cut, visible, request), /No open route/)
  const stairs = route(cut, visible, { ...request, stepFree: false })
  assert.deepEqual(stairs.segments, ['steps'])
  assert.equal(stairs.metres, 20)
  assert.equal(route(layout, visible, { ...request, gate: 'south' }).metres, 44)
})

test('closure changes recompute the shortest path and cannot self-verify', () => {
  const open = route({ ...layout, closures: [] }, visible, request)
  assert.deepEqual(open.segments, ['shortcut'])
  assert.equal(route(layout, visible, request).metres, 36)
  assert.throws(() => readLayout({ ...layout, verified: true }))
  assert.throws(() => route(layout, visible, { ...request, stepFree: 'no' }))
})

test('malformed paths, plots, coordinates and stale closures fail closed', () => {
  const edge = layout.segments[0]
  for (const change of [
    { version: 2 }, { gates: [{ ...layout.gates[0], lat: -95 }] },
    { gates: [{ ...layout.gates[0], lon: null }] }, { junctions: ['north'] },
    { plots: [layout.plots[0], layout.plots[0]] },
    { plots: [{ id: 'p1', at: 'unknown' }] },
    { closures: ['missing'] }, { segments: [edge, edge] },
    { segments: [{ ...edge, from: 'unknown' }] },
    { segments: [{ ...edge, stepFree: null }] },
    { segments: [{ ...edge, metres: -1 }] },
  ]) assert.throws(() => readLayout({ ...layout, ...change }))
})
