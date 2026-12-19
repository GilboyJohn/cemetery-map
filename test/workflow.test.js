import { test } from 'node:test'
import assert from 'node:assert/strict'
import { seed, apply, project } from '../public/model.js'
const admin = { id: 'demo', staff: true, scope: '*' },
  guest = { id: 'visitor', staff: false },
  other = { id: 'other', staff: true, scope: 'unrelated' }
test('officers are scoped and hidden records stay private', () => {
  const s = seed()
  assert.throws(() => apply(s, 'visibility', { id: 'p0' }, other))
  apply(s, 'visibility', { id: 'p0' }, admin)
  assert.equal(project(s, guest).plots.length, 5)
  assert.equal(project(s, guest).log.length, 0)
})
test('box and date validation', () => {
  const s = seed(),
    d = { ...s.plots[0], id: '' }
  assert.throws(() => apply(s, 'record', d, admin))
  assert.throws(() => apply(s, 'record', { ...d, death: 1200 }, admin))
  apply(s, 'record', { ...d, box: 1 }, admin)
  assert.equal(s.plots.length, 7)
})
