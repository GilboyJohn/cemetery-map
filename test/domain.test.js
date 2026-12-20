import { test } from 'node:test'
import assert from 'node:assert/strict'
import { apply, gardens, noteLimit, project, seed } from '../public/model.js'
import { Invalid } from '../public/rules.js'

const guest = { id: null, role: 'guest', staff: false, scope: '' }
const visitor = { ...guest, id: 'visitor-one', role: 'visitor' }
const other = { ...visitor, id: 'visitor-two' }
const officer = { id: 'officer-a', role: 'officer', staff: true, scope: 'Acacia' }
const banaba = { ...officer, id: 'officer-b', scope: 'Banaba' }
const admin = { id: 'administrator', role: 'admin', staff: true, scope: '*' }
const suggestion = { id: 'p0', topic: 'Name', details: 'Please check the spelling.' }

function rejected(s, type, values, u) {
  const before = structuredClone(s)
  assert.throws(() => apply(s, type, values, u), Invalid)
  assert.deepEqual(s, before)
}

test('anonymous access includes public plots and permits no mutations', () => {
  const s = seed()
  assert.equal(project(s, guest).plots.length, 6)
  for (const t of ['save', 'unsave', 'correction', 'withdraw', 'resolve', 'record', 'visibility'])
    rejected(s, t, suggestion, guest)
  rejected(s, 'save', suggestion, { ...guest, id: 'temporary' })
  rejected(s, 'record', s.plots[0], visitor)
  rejected(s, 'visibility', suggestion, visitor)
})

test('the Gardens office can review all four gardens, unknown assignments fail closed', () => {
  const s = seed()
  const office = { ...officer, scope: 'gardens' }
  for (const garden of gardens) {
    const { id } = s.plots.find((p) => p.garden === garden)
    apply(s, 'correction', { ...suggestion, id }, visitor)
  }
  const { managed, reviews } = project(s, office)
  assert.deepEqual(managed, gardens)
  assert.equal(reviews.length, gardens.length)
  const decision = { id: reviews[0].id, decision: 'unchanged', reply: 'Checked.' }
  for (const u of [
    { ...office, scope: 'other' },
    { ...office, scope: '*' },
    { ...office, role: 'visitor' },
    { ...office, staff: false },
  ]) {
    assert.equal(project(s, u).staff, false)
    assert.deepEqual(project(s, u).reviews, [])
    rejected(s, 'resolve', decision, u)
  }
  apply(s, 'resolve', decision, office)
  assert.equal(project(s, visitor).corrections[0].status, 'unchanged')
})

test('bookmarks are idempotent, private across roles and survive a new session', () => {
  const s = seed()
  apply(s, 'save', { id: 'p0', owner: other.id }, visitor)
  apply(s, 'save', { id: 'p0' }, visitor)
  assert.equal(s.saved.length, 1)
  assert.deepEqual(s.log, [])
  const persisted = JSON.parse(JSON.stringify(s))
  assert.deepEqual(project(persisted, { ...visitor, displayName: 'New' }).saved, ['p0'])
  for (const u of [other, guest, officer, admin])
    assert.deepEqual(project(persisted, u).saved, [])
  apply(s, 'save', { id: 'p0' }, other)
  apply(s, 'unsave', { id: 'p0', owner: visitor.id }, other)
  assert.deepEqual(project(s, other).saved, [])
  assert.deepEqual(project(s, visitor).saved, ['p0'])
  apply(s, 'unsave', { id: 'p0' }, visitor)
  assert.deepEqual(s.saved, [])
  rejected(s, 'save', { id: 'unknown' }, visitor)
})

test('visitor notes and office replies stay with the requester and assigned office', () => {
  const s = seed()
  apply(s, 'correction', { ...suggestion, status: 'corrected', owner: other.id }, visitor)
  const request = project(s, officer).reviews[0]
  assert.equal(request.status, 'pending')
  assert.equal(request.details, suggestion.details)
  assert.equal(project(s, admin).reviews.length, 1)
  assert.deepEqual(project(s, visitor).corrections, [request])
  assert.deepEqual(project(s, officer).corrections, [])
  assert.deepEqual(project(s, visitor).reviews, [])
  for (const u of [guest, other, banaba]) {
    const state = project(s, u)
    assert.deepEqual(state.corrections, [])
    assert.deepEqual(state.reviews, [])
    assert.deepEqual(state.log, [])
  }
  const decision = {
    ...s.plots[0],
    id: request.id,
    plot: 'p1',
    name: 'Lilia S. Santos',
    decision: 'corrected',
    reply: 'We updated the spelling.',
    visible: false,
  }
  for (const u of [visitor, other, banaba]) rejected(s, 'resolve', decision, u)
  apply(s, 'resolve', decision, officer)
  assert.equal(s.plots[0].name, decision.name)
  assert.equal(s.plots[0].visible, true)
  assert.equal(s.plots[1].name, 'Ramon de León')
  const result = project(s, visitor).corrections[0]
  assert.equal(result.status, 'corrected')
  assert.equal(result.reply, decision.reply)
  assert.ok(result.reviewedAt)
  assert.equal(s.corrections[0].reviewer, officer.id)
  assert.equal(project(s, officer).log.length, 1)
  assert.equal(project(s, banaba).log.length, 0)
  for (const u of [guest, visitor, other, officer, banaba, admin]) {
    const json = JSON.stringify(project(s, u))
    assert.equal(json.includes(visitor.id), false)
    assert.equal(json.includes(officer.id), false)
    assert.equal(json.includes(decision.reply), [visitor, officer, admin].includes(u))
  }
  rejected(s, 'resolve', decision, admin)
  rejected(s, 'withdraw', request, visitor)
})

test('a request requires a valid topic and bounded note, only its owner can withdraw', () => {
  const s = seed()
  for (const details of ['', '\n  ', null, {}, 'x'.repeat(noteLimit + 1)])
    rejected(s, 'correction', { ...suggestion, details }, visitor)
  rejected(s, 'correction', { ...suggestion, topic: 'invalid' }, visitor)
  apply(s, 'correction', suggestion, visitor)
  rejected(s, 'correction', suggestion, visitor)
  const { id } = s.corrections[0]
  apply(s, 'correction', suggestion, other)
  for (const u of [other, officer, admin]) rejected(s, 'withdraw', { id }, u)
  apply(s, 'withdraw', { id }, visitor)
  assert.equal(project(s, officer).reviews.length, 1)
  assert.equal(project(s, visitor).corrections.length, 0)
  assert.equal(project(s, other).corrections.length, 1)
  apply(s, 'correction', suggestion, visitor)
})

test('failed resolutions are atomic and a no-change reply never edits the plot', () => {
  const s = seed()
  const before = structuredClone(s.plots)
  apply(s, 'correction', suggestion, visitor)
  const decision = {
    ...s.plots[0], id: s.corrections[0].id,
    decision: 'corrected', reply: 'Checked the register.',
  }
  for (const fields of [
    {}, { birth: 2022 }, { row: 1, box: 6 }, { garden: 'Banaba' },
    { box: 7 }, { decision: 'unknown' }, { name: 'Different', reply: ' ' },
  ])
    rejected(s, 'resolve', { ...decision, ...fields }, officer)
  apply(s, 'resolve', { ...decision, decision: 'unchanged', name: 'Ignored' }, officer)
  assert.deepEqual(s.plots, before)
  assert.equal(project(s, visitor).corrections[0].status, 'unchanged')
  assert.equal(project(s, officer).reviews[0].reply, decision.reply)
})

test('hidden plots are absent from public search, bookmarks and request history', () => {
  const s = seed()
  apply(s, 'save', suggestion, visitor)
  apply(s, 'correction', suggestion, visitor)
  apply(s, 'visibility', suggestion, officer)
  for (const u of [guest, visitor, other, banaba]) {
    const data = project(s, u)
    assert.equal(data.plots.some((p) => p.id === suggestion.id), false)
    assert.deepEqual(data.saved, [])
    assert.deepEqual(data.corrections, [])
    assert.deepEqual(data.reviews, [])
  }
  assert.equal(project(s, officer).reviews.length, 1)
  rejected(s, 'save', suggestion, other)
  rejected(s, 'correction', suggestion, other)
  rejected(s, 'visibility', suggestion, banaba)
  apply(s, 'visibility', suggestion, officer)
  assert.deepEqual(project(s, visitor).saved, ['p0'])
  assert.equal(project(s, visitor).corrections.length, 1)
})

test('both the existing plot and destination garden must be in scope', () => {
  const s = seed()
  assert.deepEqual(project(s, officer).managed, ['Acacia'])
  assert.deepEqual(project(s, admin).managed, gardens)
  assert.equal(project(s, officer).plots.length, s.plots.length)
  rejected(s, 'record', { ...s.plots[1], garden: 'Acacia' }, officer)
  rejected(s, 'record', { ...s.plots[0], garden: 'Banaba', box: 1 }, officer)
  rejected(s, 'record', { ...s.plots[1], id: '', box: 4 }, officer)
  rejected(s, 'visibility', { id: '' }, officer)
  apply(s, 'correction', suggestion, visitor)
  const { id } = s.corrections[0]
  apply(s, 'record', { ...s.plots[0], garden: 'Banaba', box: 1 }, admin)
  for (const u of [officer, banaba]) {
    assert.equal(project(s, u).reviews.length, 0)
    rejected(s, 'resolve', { id, decision: 'unchanged', reply: 'Moved.' }, u)
  }
  apply(s, 'resolve', { id, decision: 'unchanged', reply: 'Moved.' }, admin)
  assert.equal(project(s, visitor).corrections[0].reply, 'Moved.')
})

test('previously stored workspaces and the standalone sample still work', () => {
  const demo = { id: 'demo', staff: true, scope: '*' }
  const s = { plots: seed().plots, log: [] }
  assert.deepEqual(project(s, demo).saved, [])
  assert.deepEqual(project(s, demo).reviews, [])
  apply(s, 'save', suggestion, demo)
  apply(s, 'correction', suggestion, demo)
  const request = project(s, demo).reviews[0]
  apply(s, 'resolve', { id: request.id, decision: 'unchanged', reply: 'Checked.' }, demo)
  assert.equal(project(s, demo).corrections[0].reply, 'Checked.')
})
