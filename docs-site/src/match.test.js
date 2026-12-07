import assert from 'node:assert/strict'
import { test } from 'node:test'
import { initial, isMatch, notificationCount, reduce, trace } from './match.js'

const run = (...actions) => actions.reduce(reduce, initial)
const like = (who) => ({ type: 'swipe', who, choice: 'like' })
const pass = (who) => ({ type: 'swipe', who, choice: 'pass' })

test('two likes make a match and two notifications', () => {
  const s = run(like('priya'), like('arjun'))
  assert.ok(isMatch(s))
  assert.equal(notificationCount(s), 2)
})

test('a pass makes no match, and a swipe cannot be changed', () => {
  const s = run(pass('priya'), like('priya'), like('arjun'))
  assert.equal(s.priya, 'pass')
  assert.equal(isMatch(s), false)
})

test('a blocked pair never matches', () => {
  const s = run({ type: 'block' }, like('priya'), like('arjun'))
  assert.equal(isMatch(s), false)
  assert.equal(notificationCount(s), 0)
})

test('a match survives a notification outage and catches up', () => {
  const down = run({ type: 'notifier' }, like('priya'), like('arjun'))
  assert.ok(isMatch(down))
  assert.equal(notificationCount(down), 0)
  assert.equal(notificationCount(reduce(down, { type: 'notifier' })), 2)
})

test('stopping the service later does not take back notifications', () => {
  assert.equal(notificationCount(run(like('priya'), like('arjun'), { type: 'notifier' })), 2)
})

test('redelivery adds a log line but no notification', () => {
  const s = run(like('priya'), like('arjun'), { type: 'redeliver' })
  assert.equal(notificationCount(s), 2)
  assert.match(trace(s).at(-1).text, /nothing is added/)
})
