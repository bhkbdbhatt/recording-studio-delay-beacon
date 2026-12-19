const test = require('node:test')
const assert = require('node:assert/strict')
const {status, totals} = require('./queue')
test('time advances through warning and overdue; delivery stops the clock', () => {
  const mix = {due: 3600000}
  assert.equal(status(mix,0),'On track')
  assert.equal(status(mix,1800000),'Due soon')
  assert.equal(status(mix,3600001),'Delayed')
  assert.equal(status({...mix,done:true},4000000),'Delivered')
})
test('daily alert outcomes are independent of current queue status', () => {
  const now = new Date(2026,5,1,12).getTime()
  const logs = [{at:now,avoided:true},{at:now},{at:now-86400000,avoided:true}]
  assert.deepEqual(totals([{due:now-1},{done:true}],logs,now),[1,1,2,1])
})
