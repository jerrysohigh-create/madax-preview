'use strict'
;(()=>{
  const $=s=>document.querySelector(s)
  const words=JSON.parse($('#words').textContent)
  const params=new URLSearchParams(location.search)
  const pages={'zh-Hans':'index.html','zh-Hant':'zh-tw.html',en:'en.html'}
  const defaults=/^zh-(TW|HK|MO|Hant)/i.test(navigator.language)?'zh-Hant':/^zh/i.test(navigator.language)?'zh-Hans':'en'
  const lang=Object.hasOwn(words,params.get('lang'))?params.get('lang'):defaults
  const t=words[lang]
  const states={
    maintenance:['503',t.maintenance,t.paused],
    offline:['OFF',t.offline,t.offlineNote],
    error:['500',t.error,t.errorNote],
    missing:['404',t.notFound,t.missing]
  }
  const mode=document.body.dataset.page==='404'?'missing':Object.hasOwn(states,params.get('state'))?params.get('state'):'maintenance'
  const [code,title,body]=states[mode]
  document.documentElement.lang=lang
  document.title='MADAX · '+title
  $('#sys-label').textContent=mode==='missing'?'MADAX / 404':t.preview
  $('#sys-code').textContent=code
  $('#sys-title').textContent=title
  $('#sys-body').textContent=body
  $('#status-lang').value=lang
  $('#status-lang').setAttribute('aria-label',t.language)
  $('#status-lang').onchange=e=>{
    const url=new URL(location.href)
    url.searchParams.set('lang',e.target.value)
    location.replace(url.href)
  }
  $('#home-link').textContent=t.back
  $('#brand').href=$('#home-link').href=pages[lang]
  $('#help-link').textContent=t.guides
  $('#help-link').href=pages[lang]+'#docs'
  if(mode==='offline'||mode==='error'){
    const retry=document.createElement('button')
    retry.className='action outline'
    retry.textContent=t.tryAgain
    retry.onclick=()=>location.reload()
    $('#help-link').replaceWith(retry)
  }
  $('#examples strong').textContent=t.examples
  for(const [key,[id]] of Object.entries(states)){
    const a=document.createElement('a')
    a.href='status.html?lang='+lang+'&state='+key
    a.textContent=id
    if(mode===key)a.setAttribute('aria-current','page')
    $('#examples div').append(a)
  }
})()
