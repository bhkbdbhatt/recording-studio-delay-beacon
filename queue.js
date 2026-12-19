function status(mix, now = Date.now()) {
  if (mix.done) return 'Delivered'
  const left = mix.due - now
  return left <= 0 ? 'Delayed' : left <= 30 * 60000 ? 'Due soon' : 'On track'
}

function totals(mixes, alerts, now = Date.now()) {
  const active = mixes.filter(m => !m.done)
  const today = alerts.filter(a => new Date(a.at).toDateString() === new Date(now).toDateString())
  return [active.length, active.filter(m => status(m, now) === 'Delayed').length,
    today.length, today.filter(a => a.avoided).length]
}
if (typeof module !== 'undefined') module.exports = {status, totals}
