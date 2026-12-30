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
  const providers=Object.freeze([
    ['metamask','MetaMask'],['binance','Binance Wallet'],['okx','OKX Wallet'],
    ['tokenpocket','TokenPocket'],['walletconnect','WalletConnect'],['trust','Trust Wallet']
  ].map(([id,name])=>Object.freeze({id,name})))
  const source=isHome?'home':'studio'
  const recentKey='madax.preview.provider.v1'
  const lookup=id=>providers.find(p=>p.id===id)
  let selected=null
  function recent(){
    try{return lookup(sessionStorage.getItem(recentKey))}catch{return null}
  }
  function request(type,extra={}){
    return window.dispatchEvent(new CustomEvent('madax:wallet-'+type,{cancelable:true,
      detail:{lang,source,setLabel,...extra}}))
  }
  const icon=(id,size=34)=>`<img width="${size}" height="${size}" src="assets/wallets/${id}.svg" alt="">`
  const closeButton=()=>`<button class="we-close" aria-label="${words.close}" data-act="close">×</button>`
  function show(focusId){
    const {active}=demoStore.snapshot()
    const last=recent()
    selected=null
    dialog.classList.remove('we-profile')
    dialog.innerHTML=`${closeButton()}<div class="we-grid">
      <div class="we-list"><div class="we-tag">MADAX · ${words.demoOnly}</div>
      <h2 id="wallet-heading">${active?words.switch:words.walletAction}</h2>
      <p id="wallet-hint">${words.pickInfo}</p>
      <div class="we-options" role="group" aria-label="${words.available}">
        ${providers.map(({id,name})=>`<button class="we-item" data-provider="${id}">${icon(id)}${name}${last?.id===id?`<small>${active?words.current:words.recent}</small>`:''}</button>`).join('')}
      </div>
      ${active?`<div class="we-actions"><a href="studio.html?lang=${lang}#account">${words.account} ↗</a><button data-act="logout">${words.disconnect}</button></div>`:''}
      </div>
      <aside class="we-help">
        <h3>${words.aboutWallet}</h3>
        <div><img src="assets/Mada-Wallet.svg" alt="" width="46" height="46"><div><b>${words.identityTitle}</b><p>${words.identityHelp}</p></div></div>
        <div><img src="assets/Mada-Orange.svg" alt="" width="46" height="46"><div><b>${words.controlTitle}</b><p>${words.controlHelp}</p></div></div>
        <a href="${cfg.home}#risk">${words.risk} ↗</a>
      </aside></div>`
    if(!dialog.open)dialog.showModal()
    dialog.scrollTop=0
    if(lookup(focusId))dialog.querySelector('[data-provider="'+focusId+'"]').focus({preventScroll:true})
  }
  function profiles(provider){
    selected=provider
    const {active,wallets}=demoStore.snapshot()
    dialog.classList.add('we-profile')
    dialog.innerHTML=`${closeButton()}<div class="we-list">
      <button data-act="back" class="we-back">← ${words.backWallet}</button>
      <div class="we-provider">${icon(provider.id,44)}${provider.name}</div>
      <h2 id="wallet-heading">${words.demoAccount}</h2>
      <p id="wallet-hint">${words.profileHelp}</p>
      ${wallets.map(w=>`<button class="we-item" data-act="select" data-wallet="${w}">${w}<span>${w===active?words.current:'→'}</span></button>`).join('')}
      <p class="we-note">${words.pickInfo}</p></div>`
    dialog.scrollTop=0
    dialog.querySelector('[data-act=back]').focus({preventScroll:true})
  }
  function open(){
    if(!dialog.open&&request('request',{providers}))show()
  }
  dialog.addEventListener('click',event=>{
    event.stopPropagation()
    if(event.target.closest('a')){dialog.close();return}
    const choice=event.target.closest('button')
    if(!choice)return
    const provider=lookup(choice.dataset.provider)
    if(provider){
      if(request('select',{providerId:provider.id,providerName:provider.name}))profiles(provider)
      else dialog.close()
      return
    }
    if(choice.dataset.act==='back'){show(selected.id);return}
    dialog.close()
    if(choice.dataset.act==='close')return
    if(choice.dataset.act==='logout'&&!request('disconnect',{providerId:recent()?.id||null}))return
    const before=demoStore.snapshot().active
    const next=choice.dataset.wallet||null
    if(next&&selected){
      try{sessionStorage.setItem(recentKey,selected.id)}catch{/* Optional recent-provider hint. */}
    }
    if(next===before)return
    demoStore.select(next)
    setLabel(next)
    window.dispatchEvent(new CustomEvent('madax:demo-wallet-changed',{detail:{before,active:next,providerId:next?selected.id:null}}))
  })
  window.addEventListener('pagehide',()=>dialog.close())
  window.addEventListener('pageshow',e=>{if(e.persisted)refresh()})
  window.MadaxWalletEntry=Object.freeze({open,setLabel,providers})
  if(isHome)button.addEventListener('click',open)
  setLabel(demoStore.snapshot().active)
})()
