import { test } from 'node:test'
import assert from 'node:assert/strict'
import { apply, project, seed } from '../public/model.js'
import { Invalid } from '../public/rules.js'

const office = { id: 'office', role: 'admin', staff: true, scope: '*' }
const visitor = { id: null, role: 'guest', staff: false, scope: '' }
const twins = (s) => project(s, visitor).plots.filter((p) => p.name === 'Lilia Santos')

test('moving and hiding one namesake preserves the other plot and both identities', () => {
  const s = seed()
  const matches = twins(s)
  assert.equal(matches.length, 2)
  const [first, second] = structuredClone(matches)
  assert.notEqual(first.id, second.id)
  const moved = { ...first, row: 4, box: 1 }
  apply(s, 'record', moved, office)
  assert.deepEqual(twins(s).find((p) => p.id === first.id), moved)
  apply(s, 'visibility', { id: first.id }, office)
  assert.deepEqual(twins(s), [second])
  apply(s, 'visibility', { id: first.id }, office)
  const restored = twins(s)
  assert.equal(restored.length, 2)
  assert.deepEqual(restored.find((p) => p.id === first.id), moved)
  assert.deepEqual(restored.find((p) => p.id === second.id), second)
})

test('a hidden box stays occupied until the office moves the record', () => {
  const s = seed()
  const original = structuredClone(s.plots[0])
  apply(s, 'visibility', { id: original.id }, office)
  const before = structuredClone(s)
  const replacement = { ...original, id: '', name: 'Sample Resident' }
  assert.throws(() => apply(s, 'record', replacement, office), Invalid)
  assert.deepEqual(s, before)
  apply(s, 'record', { ...original, row: 4, box: 1 }, office)
  apply(s, 'record', replacement, office)
  const occupants = s.plots.filter((p) =>
    p.garden === original.garden && p.row === original.row && p.box === original.box)
  assert.equal(occupants.length, 1)
  assert.equal(occupants[0].name, replacement.name)
  assert.notEqual(occupants[0].id, original.id)
})
