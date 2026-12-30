'use strict'
// Local fixtures only. The UI reads a fresh snapshot on every action.
const demoStore = (() => {
  const key = 'madax.preview.v1'
  const wallets = ['DEMO-A01','DEMO-B02']
  const parents = ['DEMO-R17','DEMO-R28']
  const outcomes = ['success','failed','rejected']
  const cap = 3000
  const unit = 10000, rate = '0.0100'
  let memory = false
  let state = { active:null, linked:[], orders:[] }
  function reload(){
    if(memory)return
    try {
      state = { active:null, linked:[], orders:[] }
      const saved = JSON.parse(sessionStorage.getItem(key))
      if(saved && Array.isArray(saved.linked) && Array.isArray(saved.orders) && [null,...wallets].includes(saved.active) &&
        saved.linked.every(w=>wallets.includes(w)) &&
        saved.orders.every(o=>wallets.includes(o.owner)&&outcomes.includes(o.result)&&
          Number.isInteger(o.qty)&&o.qty>0&&o.qty<=cap&&Number.isSafeInteger(o.time)&&o.time>0&&o.time<=Date.now()&&
          /^MX-D[0-9]+$/.test(o.id))) state=saved
    } catch { memory=true }
  }
  reload()
  function save(){
    try {sessionStorage.setItem(key, JSON.stringify(state))}
    catch {memory=true}
  }
  function quote(qty){
    const mha = qty*unit
    return {qty,mha,usdt:mha*Number(rate),rate,
      pools:[['pool',60],['team',22],['lp',8],['eco',10]].map(([name,pct])=>({name,pct,amount:mha*pct/100}))}
  }
  function snapshot(){
    const now=Date.now()
    const orders=state.orders.map(o=>({...o,...quote(o.qty),status:now<o.time+2200?'pending':o.result}))
    const mine=orders.filter(o=>o.owner===state.active)
    const used=orders.reduce((s,o)=>s+(['pending','success'].includes(o.status)?o.qty:0),0)
    return {wallets,outcomes,cap,memory,active:state.active,parent:parents[wallets.indexOf(state.active)],
      linked:state.linked.includes(state.active),remaining:Math.max(0,cap-used),
      pending:mine.find(o=>o.status==='pending'),orders:mine,
      refreshAt:orders.filter(o=>o.status==='pending').at(-1)?.time}
  }
  function select(wallet){
    if(wallet!==null&&!wallets.includes(wallet))return
    state.active=wallet
    save()
  }
  function link(){
    const s=snapshot()
    if(!s.active||s.linked)return
    state.linked.push(s.active)
    save()
  }
  function submit(qty,result){
    const s=snapshot()
    if(!s.active||!s.linked||s.pending||!Number.isInteger(qty)||qty<1||
        qty>s.remaining||!outcomes.includes(result))return null
    const id='MX-D'+String(state.orders.length+1).padStart(4,'0')
    state.orders.unshift({owner:s.active,id,time:Date.now(),result,qty})
    save()
    return id
  }
  return {reload,snapshot,select,link,quote,submit}
})()
