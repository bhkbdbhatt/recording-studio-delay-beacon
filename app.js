const $ = selector => document.querySelector(selector)
const esc = value => String(value ?? '').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`)
const icon = name => `<i data-lucide="${name}" aria-hidden="true"></i>`
const time = at => new Date(at).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'})
const day = at => new Date(at).toLocaleDateString('en-US',{month:'short',day:'numeric'})
const fullDate = () => new Date().toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'})
const minute = 60000
const statuses = ['Delayed','Due soon','On track','Delivered']
const stages = ['Not asked','Invited','Accepted','Paid','Declined']

function initialData(demo) {
  const now = Date.now()
  const mixes = demo ? [
    ['Midnight Drive','Nova Lane',3,'Alex Chen',-45,1],
    ['Golden Hour','Eli Brooks',2,'Maya Ross',-20,4],
    ['Undertow','The Currents',4,'Sam Rivera',18,5],
    ['Afterglow','Aria West',2,'Jamie Lee',52,2],
    ['In Orbit','Kairo',1,'Zoe Park',95,3],
    ['Evergreen','Marlowe',3,'Alex Chen',150,6],
    ['Daybreak','Luna Rae',1,'Maya Ross',212,0],
    ['Open Roads','Atlas',2,'Sam Rivera',260,7]
  ].map(([title,artist,version,person,offset,cover],id)=>({id,title,artist,version,person,cover,due:now+offset*minute})) : []
  const alerts = demo ? [
    ['Violet Sky','Maya Ross',8,false],['Slow Motion','Alex Chen',32,true],
    ['Paper Planes','Zoe Park',65,true],['Silhouettes','Jamie Lee',110,true]
  ].map(([title,person,ago,avoided],id)=>({title,person,at:now-ago*minute,avoided,id,message:`Hi ${person}, the mix revision for ${title} is running late. I’ll send an update when it’s ready.`})) : []
  const teams = ['Echo Park Studio','Studio North','Low Tide Audio'].map((name,id)=>({
    name:demo?name:'',stage:demo?[2,1,0][id]:0,notes:''
  }))
  return {mixes,alerts,teams}
}
let demo = localStorage.getItem('beaconMode') !== 'pilot'
const key = () => demo?'beaconSample':'beaconPilot'
function load() {
  const data = JSON.parse(localStorage.getItem(key())) || initialData(demo)
  localStorage.setItem(key(),JSON.stringify(data))
  return data
}
let data = load()
let filter = 'Active'
const route = () => ['#alerts','#teams'].includes(location.hash)?location.hash:'#overview'
function relative(at) {
  const mins = Math.floor((Date.now()-at)/minute)
  return mins < 1?'Just now':mins<60?`${mins}m ago`:mins<1440?`${Math.floor(mins/60)}h ago`:day(at)
}
function waveform(seed) {
  let bars = ''
  for(let i=0;i<39;i++) {
    const phase = i+seed*7
    const h = 3+Math.abs(Math.cos(phase*.33)*Math.sin(phase*1.73)*Math.sin(i*.08))*46
    bars += `<rect x="${i*3}" y="${26-h/2}" width="1.8" height="${h}" rx=".9"/>`
  }
  return `<svg class="wave" aria-hidden="true" viewBox="0 0 117 52">${bars}</svg>`
}
function metrics() {
  const stats = totals(data.mixes,data.alerts)
  return `<section class="metrics" aria-label="Today's metrics">${[
    ['audio-lines','Active revisions'],['clock-3','Delayed'],['bell','Alerts sent'],['circle-check','Follow-ups avoided']
  ].map(([symbol,label],i)=>`<div class="card metric tone${i}"><div>${icon(symbol)}${label}</div>
    <strong>${stats[i]}</strong>${waveform(i)}</div>`).join('')}</section>`
}
function row(m) {
  const state = status(m)
  const index = statuses.indexOf(state)
  const initials = m.person.split(/\s+/).slice(0,2).map(n=>n[0]).join('').toUpperCase()
  const logged = data.alerts.some(a=>a.mix===m.id)
  const late = Math.max(1,Math.floor((Date.now()-m.due)/minute))
  const secondary = index===0?`${late>=60?Math.floor(late/60)+'h ':''}${late%60}m late`:day(m.due)!==day(Date.now())?day(m.due):''
  return `<div class="row">
    <button class="track plain" data-edit="${m.id}"><img alt="" src="cover${m.cover}.jpg"><span><b>${esc(m.title)}</b><small>${esc(m.artist)} · V${m.version}</small></span></button>
    <div class="person"><span class="avatar color${m.person.charCodeAt(0)%5}">${esc(initials)}</span>${esc(m.person)}</div>
    <div class="due">${time(m.due)}<small class="${index===0?'late':''}">${secondary}</small></div>
    <span class="pill state${index}">${state}</span>
    <div class="actions">${m.done?'':logged?`<button data-log="${data.alerts.find(a=>a.mix===m.id).id}" class="plain sent">${icon('check')} Sent</button>`:
    `<button class="alert ${index===0?'urgent':''}" data-alert="${m.id}">${icon('bell')} Alert</button>`}
    <button class="plain more" aria-label="Manage ${esc(m.title)}" data-edit="${m.id}">${icon('ellipsis')}</button></div>
  </div>`
}
function queue() {
  const items = data.mixes.filter(m=>filter==='All revisions'||(filter==='Active'?!m.done:status(m)===filter)).sort((a,b)=>a.due-b.due)
  return `<section class="card queue"><div class="sectionTitle"><h2>Revision queue <span class="count">${items.length}</span></h2>
    <label class="filter">${icon('list-filter')}${filter==='Active'?'Filter':filter}<select aria-label="Filter revisions" id="filter">
    ${['Active','All revisions',...statuses].map(f=>`<option ${filter===f?'selected':''}>${f}</option>`).join('')}</select>${icon('chevron-down')}</label></div>
    <div class="row headings"><span>Track / Artist</span><span>Next up</span><span>Due time</span><span>Status</span><span>Action</span></div>
    ${items.map(row).join('')||`<p class="empty">${filter==='Active'?'No active revisions. Add a revision to start tracking.':'No matching revisions.'}</p>`}</section>`
}
function feed(full=false) {
  return `<section class="card feed"><div class="sectionTitle"><h2>${full?'Sent alerts':'Recent alerts'}</h2>${full?'':`<a href="#alerts">View all ${icon('arrow-up-right')}</a>`}</div>
  ${data.alerts.slice(0,full?undefined:4).map(a=>`<button class="entry plain" data-log="${a.id}">
    <span class="symbol">${icon('bell-ring')}</span><span><b>${esc(a.title)}</b><small>Sent to ${esc(a.person)}</small>
    ${a.avoided?`<small class="success">${icon('circle-check')}Follow-up avoided</small>`:full?'<small>Record outcome</small>':''}</span>
    <time>${full?day(a.at)+' · '+time(a.at):relative(a.at)}</time></button>`).join('')||'<p class="empty">Manually logged alerts will appear here.</p>'}</section>`
}
function pilot(full=false) {
  const count = data.teams.filter(t=>t.stage>0).length
  return `<section class="card pilot"><div class="sectionTitle"><h2>${icon('users')} Paid pilot</h2><b>$39</b></div>
    <div class="progressText">Teams invited <b>${count} / 3</b></div>
    <div class="progress">${data.teams.map((_,i)=>`<span class="${i<count?'filled':''}"></span>`).join('')}</div>
    ${full?data.teams.map((t,i)=>`<button class="team plain" data-team="${i}"><span>${esc(t.name)||`Team ${i+1}`}<small>${esc(t.notes)||'Add objection or feedback'}</small></span>${stages[t.stage]} ${icon('chevron-right')}</button>`).join(''):
      `<a href="#teams">Manage pilot ${icon('arrow-right')}</a>`}</section>`
}
function render() {
  const page = route()
  const overview = page==='#overview'
  const title = overview?'Studio overview':page==='#teams'?'Pilot teams':'Alert log'
  document.title = title+' · Delay Beacon'
  document.querySelectorAll('nav a').forEach(a=>a.setAttribute('aria-current',a.hash===page?'page':'false'))
  $('#studio').textContent = demo?'Demo studio':'My studio'
  $('#mode').textContent = demo?'Sample data · Switch to live pilot':'Live pilot · Switch to demo'
  $('#main').innerHTML = `<div class="intro"><div><h1>${title}</h1><div class="date">${icon('calendar-days')}${fullDate()}</div></div>
    ${overview?`<button class="primary" id="add">${icon('plus')}Add revision</button>`:''}</div>
    ${overview?`${metrics()}<div class="layout">${queue()}<aside>${feed()}${pilot()}</aside></div>`:
    page==='#teams'?pilot(true):metrics()+feed(true)}`
  lucide.createIcons()
}

const modal = $('dialog')
const form = $('#form')
let timer
function notify(text) {
  $('#notice').textContent = text
  clearTimeout(timer)
  timer = setTimeout(()=>$('#notice').textContent='',3500)
}
function openForm(title,content,action,submit) {
  form.innerHTML = `<div class="sectionTitle"><h2 id="dialogTitle">${title}</h2>
    <button type="button" class="plain" aria-label="Close" data-close>${icon('x')}</button></div>
    ${content}<div class="buttons"><button type="button" data-close>Cancel</button><button class="primary">${action}</button></div>`
  form.onsubmit = event=>{
    event.preventDefault()
    const values = Object.fromEntries(new FormData(form))
    submit(values)
    localStorage.setItem(key(),JSON.stringify(data))
    modal.close()
    render()
  }
  lucide.createIcons()
  modal.showModal()
}
function field(label,name,value='',type='text',extra='') {
  return `<label>${label}<input name="${name}" type="${type}" value="${esc(value)}" required ${type==='text'?'pattern=".*\\S.*" maxlength="64"':''} ${extra}></label>`
}
function edit(m) {
  const due = new Date(m?.due??Date.now()+60*minute)
  const local = new Date(+due-due.getTimezoneOffset()*minute).toISOString().slice(0,16)
  openForm(m?'Manage revision':'Add revision',`
    ${field('Track title','title',m?.title)}
    <div class="pair">${field('Artist','artist',m?.artist)}${field('Version','version',m?.version??1,'number','min="1" max="999"')}</div>
    ${field('Next up · person to notify','person',m?.person)}
    ${field('Due time','due',local,'datetime-local')}
    ${m?`<label class="check"><input type="checkbox" name="done" ${m.done?'checked':''}>Delivered</label>
    <button class="plain late" type="button" id="remove">Delete revision</button>`:''}`,m?'Save changes':'Add revision',values=>{
      const record = m || {id:Date.now(),cover:data.mixes.length%8}
      Object.assign(record,values,{person:values.person.trim(),due:+new Date(values.due),version:Number(values.version),done:!!values.done})
      if(!m) data.mixes.push(record)
      filter = record.done?'Delivered':'Active'
      notify(m?'Revision updated':'Revision added')
    })
  if(m) $('#remove').onclick = ()=>{
    if(!confirm('Delete this revision? Past alerts will stay in the log.')) return
    data.mixes = data.mixes.filter(item=>item!==m)
    localStorage.setItem(key(),JSON.stringify(data))
    modal.close()
    render()
  }
}
function copyButton() {
  $('#copy').onclick = async ()=>{
    const message = $('#message')
    message.select()
    try {
      await navigator.clipboard.writeText(message.value)
      $('#copy').textContent='Copied'
    } catch {
      $('#copy').textContent='Press Ctrl/Cmd + C to copy'
    }
  }
}
function compose(m) {
  const message = `Hi ${m.person}, ${m.title} (V${m.version}) by ${m.artist}, due ${day(m.due)} at ${time(m.due)}, ${m.due<=Date.now()?'is running late':'may be delayed'}. I’ll let you know as soon as the mix is ready.`
  openForm('Delay alert',`<p>Copy and send this message to ${esc(m.person)} in your usual channel, then mark it as sent.</p>
    <label>Message<textarea id="message" name="message" required>${esc(message)}</textarea></label>
    <button type="button" id="copy">${icon('copy')} Copy message</button>`,'Mark as sent',({message})=>{
      const at = Date.now()
      data.alerts.unshift({id:at,mix:m.id,at,title:m.title,person:m.person,message,avoided:false})
      notify('Alert logged')
    })
  copyButton()
}
function outcome(a) {
  openForm('Alert outcome',`<b>${esc(a.title)} · ${esc(a.person)}</b><small>${day(a.at)} at ${time(a.at)}</small>
    <p>${esc(a.message)}</p>
    <label class="check"><input type="checkbox" name="avoided" ${a.avoided?'checked':''}>Follow-up avoided</label>
    <small>Check only if the recipient confirmed they didn’t need to chase this revision.</small>`,
    'Save outcome',v=>{a.avoided=!!v.avoided;notify('Outcome saved')})
}
function team(t) {
  openForm('Paid pilot · $39',`${field('Team name','name',t.name)}
    <label>Invitation status<select name="stage">${stages.map((s,i)=>`<option value="${i}" ${t.stage===i?'selected':''}>${s}</option>`).join('')}</select></label>
    <label>Objections and feedback<textarea name="notes">${esc(t.notes)}</textarea></label>
    <label>Invitation<textarea id="message">Would your team try a one-day paid pilot for $39? We’ll track mix revisions and manually notify the next person when a handoff runs late. We’ll count how many follow-ups that saves. What would make you hesitate?</textarea></label>
    <button type="button" id="copy">${icon('copy')} Copy invitation</button>`,'Save team',v=>{
      Object.assign(t,v,{stage:Number(v.stage)})
      notify('Team saved')
    })
  copyButton()
}
function switchMode() {
  openForm(demo?'Demo studio':'My studio',`<p>${demo?'You’re viewing sample revisions, alerts and pilot teams. Switch to your live pilot to track real handoffs.':'Switch back to the sample studio to explore the dashboard.'}</p>
    <small>Both workspaces are saved separately in this browser.</small>`,demo?'Switch to live pilot':'Switch to demo',()=>{
      demo=!demo
      localStorage.setItem('beaconMode',demo?'demo':'pilot')
      data=load()
      filter='Active'
    })
}
document.addEventListener('click',event=>{
  const button = event.target.closest('button')
  if(!button) return
  const {close,edit:id,alert,log,team:index} = button.dataset
  if(close!==undefined) modal.close()
  else if(['workspace','mode'].includes(button.id)) switchMode()
  else if(button.id==='add') edit()
  else if(id) edit(data.mixes.find(m=>m.id===+id))
  else if(alert) compose(data.mixes.find(m=>m.id===+alert))
  else if(log) outcome(data.alerts.find(a=>a.id===+log))
  else if(index) team(data.teams[index])
})
document.addEventListener('change',event=>{
  if(event.target.id==='filter') {filter=event.target.value;render();$('#filter').focus()}
})
window.addEventListener('hashchange',()=>{modal.close();render();window.scrollTo(0,0)})
setInterval(()=>{
  if(modal.open) return
  const focused = document.activeElement
  if(!$('#main').contains(focused)) return render()
  const controls = 'button, select, a'
  const index = [...$('#main').querySelectorAll(controls)].indexOf(focused)
  render()
  $('#main').querySelectorAll(controls)[index]?.focus({preventScroll:true})
},15000)
render()
