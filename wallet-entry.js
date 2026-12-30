'use strict'
// Both headers use this entry. No provider discovery, signatures or transactions.
;(()=>{
  const button=document.querySelector('#wallet')
  const lang=document.documentElement.lang
  const cfg=studioLocales[lang]
  const words=Object.fromEntries(studioCopy.map(row=>[row[0],row[cfg.column]]))
  const isHome=button.hasAttribute('data-home')
  const dialog=document.createElement('dialog')
  dialog.id='wallet-picker'
  dialog.setAttribute('aria-labelledby','wallet-heading')
  dialog.setAttribute('aria-describedby','wallet-hint')
  document.body.append(dialog)
  button.setAttribute('aria-haspopup','dialog')
  button.setAttribute('aria-controls',dialog.id)
  const text=document.createElement('span')
  button.innerHTML='<svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10V7H5a2 2 0 0 1 0-4h12v4M3 5v14a2 2 0 0 0 2 2h15v-5"/><path d="M22 10h-6a3 3 0 1 0 0 6h6z"/><circle cx="16.5" cy="13" r=".65"/></svg>'
  button.append(text)
  function setLabel(label){
    const name=typeof label==='string'?label.trim():''
    text.textContent=name.length>13?name.slice(0,5)+'…'+name.slice(-4):name||words.walletAction
    button.title=name||words.walletAction
    button.setAttribute('aria-label',name?words.switch+' · '+name:words.walletAction)
    button.classList.toggle('connected',!!name)
  }
  function refresh(){
    demoStore.reload()
    setLabel(demoStore.snapshot().active)
  }
  function show(){
    const {active,wallets}=demoStore.snapshot()
    dialog.innerHTML=`<div class="we-top"><strong>MADAX　 /　 DEMO</strong><button aria-label="${words.close}" data-act="close">×</button></div>
      <h2 id="wallet-heading">${active?words.switch:words.pick}</h2>
      <p id="wallet-hint">${words.pickInfo}</p>
      ${wallets.map(w=>`<button class="we-item" data-act="select" data-wallet="${w}"><img width="36" height="36" src="assets/Mada-Wallet.svg" alt="">${w}<span>${w===active?words.current:'→'}</span></button>`).join('')}
      ${active?`<div class="we-actions"><a href="studio.html?lang=${lang}#account">${words.account} ↗</a><button data-act="logout">${words.disconnect}</button></div>`:''}`
    dialog.showModal()
    dialog.scrollTop=0
  }
  function open(){
    if(dialog.open)return
    // A host that owns the picker can claim the event synchronously.
    const event=new CustomEvent('madax:wallet-request',{cancelable:true,
      detail:{lang,source:isHome?'home':'studio',setLabel}})
    if(window.dispatchEvent(event))show()
  }
  dialog.addEventListener('click',event=>{
    // The studio has its own delegated order actions.
    event.stopPropagation()
    const choice=event.target.closest('button')
    if(!choice)return
    const before=demoStore.snapshot().active
    const next=choice.dataset.wallet||null
    dialog.close()
    if(choice.dataset.act==='close'||next===before)return
    demoStore.select(next)
    setLabel(next)
    window.dispatchEvent(new CustomEvent('madax:demo-wallet-changed',{detail:{before,active:next}}))
  })
  window.addEventListener('pagehide',()=>dialog.close())
  window.addEventListener('pageshow',e=>{if(e.persisted)refresh()})
  window.MadaxWalletEntry=Object.freeze({open,setLabel})
  if(isHome)button.addEventListener('click',open)
  setLabel(demoStore.snapshot().active)
})()
