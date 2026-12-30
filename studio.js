'use strict'
;(()=>{
const $=sel=>document.querySelector(sel)
const lang=new URLSearchParams(location.search).get('lang')
const locale=Object.hasOwn(studioLocales,lang)?lang:'zh-Hans'
const cfg=studioLocales[locale]
const t=Object.fromEntries(studioCopy.map(row=>[row[0],row[cfg.column]]))
const num=n=>n.toLocaleString('en-US')
const date=n=>new Date(n).toLocaleString(locale,{hour12:false})
const main=$('main'), dialog=$('dialog')
const store=demoStore
let qty=1, filter='all', timer
const action=(id,label,cls='primary')=>`<button class="${cls}" data-act="${id}">${label}</button>`
const row=(label,value)=>`<div class="row"><dt>${label}</dt><dd>${value}</dd></div>`
const badge=status=>`<span class="badge ${status}">${t[status]}</span>`
const eyebrow=label=>`<div class="eyebrow">${label}</div>`
const panel=(title,content)=>`<article><h2>${title}</h2>${content}</article>`
const amount=q=>`<div class="amount"><span>${t.total}</span><strong>${num(q.usdt)} <small>USDT</small></strong></div>`
const summary=q=>`<dl>${row(t.value,num(q.mha)+' MHA')}${row(t.rate,'1 MHA = '+q.rate+' USDT')}${row(t.fees,t.unknown)}</dl>`
function allocation(q,posted=true){
  return `<h3>${posted?t.split:t.preview} <small>MHA</small></h3>
  <div class="stripe" aria-hidden="true"></div><dl class="pools">${q.pools.map(p=>row(t[p.name]+' · '+p.pct+'%',num(p.amount))).join('')}</dl>`
}
document.documentElement.lang=locale
$('#nodes').textContent=t.demo
$('#profile').textContent=t.account
$('#language').value=locale
$('#language').onchange=e=>{
  const url=new URL(location.href)
  url.searchParams.set('lang',e.target.value)
  location.replace(url.href)
}
$('#home').href=$('#return').href=cfg.home
$('#return').textContent='← '+t.home
$('#risk-return').href=cfg.home+'#risk'
$('#risk-return').textContent=t.risk
function popup(title,body){
  dialog.innerHTML=`<div class="dialogHead"><span>MADAX　 /　 DEMO</span><button aria-label="${t.close}" data-act="close">×</button></div>
    <h2 id="dialogTitle">${title}</h2>${body}`
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
  dialog.querySelector('button').focus({preventScroll:true})
}
function wallet(s){
  popup(s.active?t.switch:t.pick,`<p>${t.pickInfo}</p>
    ${s.wallets.map((w,i)=>`<button class="choice" data-act="select" data-wallet="${w}"><img width="36" src="assets/Mada-Wallet.svg" alt="">${w}<span>${s.active===w?t.current:'→'}</span></button>`).join('')}
    ${s.active?action('logout',t.disconnect,'secondary'):''}`)
}
function bind(s){
  popup(t.bind,`<dl>${row(t.me,s.active)}${row(t.parent,s.parent)}</dl><p>${t.warning}</p>
    <label class="agree"><input type="checkbox" id="agree">${t.accept}</label>
    <div class="pair">${action('close',t.cancel,'secondary')}<button class="primary" data-act="link" disabled>${t.bind}</button></div>`)
  $('#agree').onchange=e=>dialog.querySelector('[data-act=link]').disabled=!e.target.checked
}
function review(s){
  const q=store.quote(qty)
  popup(t.confirm,`<dl>${row(t.me,s.active)}${row(t.parent,s.parent)}${row(t.count,num(qty))}</dl>
    ${summary(q)}${allocation(q,false)}<p class="fine">${t.flow}</p>${amount(q)}
    <label class="line">${t.outcome}<select id="outcome">${s.outcomes.map(k=>`<option value="${k}">${t[k]}</option>`).join('')}</select></label>
    <div class="pair">${action('close',t.cancel,'secondary')}${action('submit',t.send)}</div>`)
}
function node(s){
  qty=s.remaining ? Math.min(qty,s.remaining) : 1
  main.innerHTML=`<div class="grid">
   <section>${eyebrow(t.detail)}<h1>MADAX Node</h1>
   <img class="pass" src="assets/node-${cfg.suffix}.svg" alt="${t.sample}" width="856" height="540">
   <div class="stats"><div>${t.cap}<b>${num(s.cap)}</b></div><div>${t.left}<b>${num(s.remaining)}</b></div><div>${t.unit}<b>${num(store.quote(1).mha)} MHA</b></div></div>
   <p>${t.about} ${t.limits}</p></section>
   ${panel(t.build,`<div class="line"><label for="qty">${t.count}</label><div class="step">
    <button data-act="minus" aria-label="${t.less}">−</button><input id="qty" inputmode="numeric" maxlength="5" value="${Math.min(qty,s.remaining)}" aria-describedby="error"><button data-act="plus" aria-label="${t.more}">+</button></div></div>
    <p role="alert" id="error"></p><div id="quote" aria-live="polite"></div>
    ${action('next','')}<p class="fine">${t.flow}</p>`)}
   </div>`
  $('#qty').disabled=!s.remaining
  $('#qty').oninput=refreshQuote
  refreshQuote()
}
function refreshQuote(){
  const s=store.snapshot(), v=$('#qty').value, n=Number(v)
  const valid=/^[1-9]\d*$/.test(v)&&n<=s.remaining
  if(valid)qty=n
  $('#qty').setAttribute('aria-invalid',String(!valid))
  $('#error').textContent=valid?'':s.remaining?t.invalid:t.full
  $('[data-act=minus]').disabled=!s.remaining||n===1
  $('[data-act=plus]').disabled=!s.remaining||n===s.remaining
  const q=store.quote(valid?n:0)
  $('#quote').innerHTML=summary(q)+allocation(q)+amount(q)
  const next=$('[data-act=next]')
  next.disabled=!valid||!!s.pending
  next.textContent=(s.pending?t.pending:!s.active?t.connect:!s.linked?t.verify:t.review)+'  →'
}
function account(s){
  const done=s.orders.filter(o=>o.status==='success')
  const count=done.reduce((a,o)=>a+o.qty,0)
  const list=s.orders.filter(o=>filter==='all'||o.status===filter)
  main.innerHTML=eyebrow('MADAX　 /　 ID')+`<h1>${t.account}</h1>`+
   (!s.active?`<article class="single"><p>${t.login}</p>${action('wallet',t.connect)}</article>`:
   `<section class="identity"><div><span>${t.me}</span><b>${s.active}</b>${action('wallet',t.switch,'text')}</div>
   <div><span>${t.parent}</span><b>${s.linked?s.parent:t.open}</b>${s.linked?t.linked:action('bind',t.verify,'text')}</div>
   <div><span>${t.done}</span><b>${num(count)}</b></div>
   <div><span>${t.spent}</span><b>${num(done.reduce((a,o)=>a+o.usdt,0))} USDT</b></div></section>
   <article class="history"><div class="line"><h2>${t.history}</h2>
   <select id="filter" aria-label="${t.status}">${['all','pending',...s.outcomes].map(k=>`<option value="${k}" ${filter===k?'selected':''}>${t[k]}</option>`).join('')}</select></div>
   ${list.map(o=>`<a class="entry" href="#order/${o.id}"><div><b>${o.id}</b><small>${date(o.time)}</small></div><strong>${num(o.usdt)} USDT</strong>${badge(o.status)}<span aria-label="${t.view}">→</span></a>`).join('')||
    `<p class="empty">${s.orders.length?t.none:t.empty}</p>`}</article>
   <a class="back" href="#node">+　${t.demo}</a>`)
  if($('#filter'))$('#filter').onchange=e=>{filter=e.target.value;account(store.snapshot());$('#filter').focus()}
}
function receipt(s,id){
  const o=s.orders.find(x=>x.id===id)
  const back=`<a class="back" href="#account">←　${t.back}</a>`
  if(!o){main.innerHTML=`<h1>${t.missing}</h1>${back}`;return}
  const status=o.status
  main.innerHTML=`<div class="receipt">${back}<article>
  <div class="result ${status}" role="status"><div class="symbol" aria-hidden="true">${({pending:'',success:'✓',failed:'!',rejected:'×'})[status]}</div>
  <div><h1>${t[status]}</h1><p>${t[status+'Info']}</p></div></div>
  <h2>${t.order}</h2><dl>${row(t.id,id)}${row(t.time,date(o.time))}${row(t.me,s.active)}${row(t.parent,s.parent)}${row(t.count,o.qty)}</dl>
  ${summary(o)}${allocation(o,status==='success')}${amount(o)}
  <a class="primary" href="${status==='failed'||status==='rejected'?'#node':'#account'}">${['failed','rejected'].includes(status)?t.retry:t.history} →</a>
  </article></div>`
}
function render(move=true){
  clearTimeout(timer)
  const s=store.snapshot()
  const [route,id]=location.hash.slice(1).split('/')
  const active=route==='account'||route==='order'
  $('#notice').textContent=s.memory?t.storage:t.sandbox
  $('#wallet').textContent=s.active||t.connect
  $('#nodes').setAttribute('aria-current',active?'false':'page')
  $('#profile').setAttribute('aria-current',active?'page':'false')
  document.title='MADAX · '+(route==='order'?t.order:active?t.account:t.demo)
  if(route==='order')receipt(s,id)
  else if(active)account(s)
  else node(s)
  if(move){window.scrollTo(0,0);main.focus({preventScroll:true})}
  if(s.refreshAt)timer=setTimeout(()=>render(false),Math.max(50,s.refreshAt+2250-Date.now()))
}
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-act]')
  if(!b||b.disabled)return
  const s=store.snapshot()
  switch(b.dataset.act){
    case 'close':dialog.close();break
    case 'wallet':wallet(s);break
    case 'logout':
    case 'select':
      if(s.active!==b.dataset.wallet){
        if(s.active)qty=1
        store.select(b.dataset.wallet||null);filter='all'
        if(location.hash.startsWith('#order/'))location.hash='account'
      }
      dialog.close();render(false);$('[data-act=next]:not(:disabled)')?.focus({preventScroll:true});break
    case 'minus':
    case 'plus':
      $('#qty').value=Math.max(1,Math.min(s.remaining,qty+(b.dataset.act==='plus'?1:-1)))
      refreshQuote();break
    case 'bind':bind(s);break
    case 'link':
      if($('#agree').checked){store.link();dialog.close();render(false);($('[data-act=next]')||$('#wallet')).focus({preventScroll:true})}break
    case 'next':
      refreshQuote()
      if(!b.disabled){if(!s.active)wallet(s);else if(!s.linked)bind(s);else review(s)}
      break
    case 'submit':{
      b.disabled=true
      const id=store.submit(qty,$('#outcome').value)
      dialog.close()
      if(id){qty=1;filter='all';location.hash='order/'+id}
      else render(false)
    }
  }
})
window.addEventListener('hashchange',()=>{dialog.close();render()})
window.addEventListener('pageshow',e=>{if(e.persisted){dialog.close();render(false)}})
render()
})()
