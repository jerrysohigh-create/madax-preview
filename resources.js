'use strict'
;(()=>{
  const query=document.getElementById('query')
  if(query){
    const clear=document.getElementById('clear')
    const items=[...document.querySelectorAll('#faq details')]
    function search(){
      const v=query.value.trim().toLowerCase()
      clear.hidden=!v
      for(const item of items)item.hidden=!item.textContent.toLowerCase().includes(v)
      document.getElementById('no-result').hidden=items.some(item=>!item.hidden)
    }
    clear.onclick=()=>{query.value='';search();query.focus()}
    query.oninput=search
    search()
  }
  const picker=document.getElementById('file-lang')
  if(picker){
    picker.onchange=()=>{
      for(const group of document.querySelectorAll('[data-set]'))group.hidden=group.dataset.set!==picker.value
    }
    picker.onchange()
  }
  const lang=document.documentElement.lang
  const messages={
    'zh-Hans':['网络连接中断。当前界面仍可浏览。','重新加载'],
    'zh-Hant':['網路連線中斷。目前介面仍可瀏覽。','重新載入'],
    en:['Offline. You can still view this screen.','Reload']
  }
  const notice=document.createElement('div')
  notice.className='net-notice'
  notice.setAttribute('role','status')
  const reload=document.createElement('button')
  reload.onclick=()=>location.reload()
  function update(){
    const [message,button]=messages[lang]||messages.en
    reload.textContent=button
    notice.replaceChildren(message,reload)
    notice.hidden=navigator.onLine
  }
  update()
  document.body.append(notice)
  window.addEventListener('online',update)
  window.addEventListener('offline',update)
})()
