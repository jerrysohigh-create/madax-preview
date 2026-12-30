'use strict'
const $ = sel => document.querySelector(sel)
const $$ = sel => [...document.querySelectorAll(sel)]
const t = JSON.parse($('#text').textContent)
const lang = $('#language'), pop = $('#languages'), menu = $('#toggle'), nav = $('#navigation')
function dropdown(which) {
  pop.hidden = which !== lang
  nav.classList.toggle('open', which === menu)
  for (const el of [lang,menu]) el.setAttribute('aria-expanded', String(which === el))
}
for (const el of [lang,menu]) el.onclick=()=>dropdown(el.getAttribute('aria-expanded')==='true'?null:el)
document.addEventListener('click', e=>{if(!e.target.closest('.langs,#toggle')) dropdown()})
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
    if(!pop.hidden)lang.focus()
    if(nav.classList.contains('open'))menu.focus()
    dropdown()
  }
})
document.addEventListener('focusin',e=>{if(!e.target.closest('header'))dropdown()})
const sections=$$('main section[id]'), links=$$('nav a')
let current='top'
function updateNav(){
  current=sections.filter(s=>s.getBoundingClientRect().top<innerHeight*.36).at(-1)?.id||'top'
  if(scrollY+innerHeight>=document.documentElement.scrollHeight-4)current='docs'
  links.forEach(a=>{
    const match=a.hash==='#'+(current==='risk'?'faq':current)
    a.classList.toggle('active',match)
    match?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current')
  })
}
window.addEventListener('scroll',updateNav,{passive:true})
window.addEventListener('resize',updateNav)
updateNav()
const params=new URLSearchParams(location.search)
let offline=params.get('demo')==='offline', scenario=0
function showJob(){
  const row=$('.job tbody tr:nth-child(2)')
  row.classList.toggle('moved',offline)
  row.querySelector('b').textContent=offline?'D':'B'
  row.cells[2].textContent=offline?t.moved:t.processing
  $('.job p').textContent=offline?t.fail:t.wait
  $('#simulate span').textContent=offline?t.reset:t.normal
}
$('#simulate').onclick=()=>{offline=!offline;showJob()}
showJob()
const choices=$$('.choices button')
function bill(i){
  scenario=i
  choices.forEach((el,j)=>el.setAttribute('aria-pressed',String(i===j)))
  const captions=i===1?0:6, extras=i===2?0:24, settled=captions+extras
  $('#detail').textContent=t['detail'+(i+1)]
  const totals=[settled,settled*9/10,settled/10,6-captions]
  $$('.calc dd b').forEach((el,j)=>el.textContent=totals[j])
}
choices.forEach((el,i)=>el.onclick=()=>bill(i))
bill([1,2].includes(Number(params.get('bill')))?Number(params.get('bill')):0)
for(const a of $$('#languages a')) {
  const base=a.getAttribute('href')
  const sync=()=>{
    const query=new URLSearchParams()
    if(offline)query.set('demo','offline')
    if(scenario)query.set('bill',scenario)
    const anchor=['#risk','#roadmap','#faq','#docs'].find(hash=>{
      const box=$(hash).getBoundingClientRect()
      return box.top<=innerHeight*.45 && box.bottom>innerHeight*.2
    })
    a.href=base+(query.size?'?'+query:'')+(anchor||'#'+current)
  }
  a.addEventListener('click',sync)
  a.addEventListener('focus',sync)
  a.addEventListener('pointerenter',sync)
}
// The line field is decorative. It represents no live network activity.
const canvas=$('canvas'),ctx=canvas.getContext('2d'),box=$('.visual'),motion=$('.motion')
const reduced=matchMedia('(prefers-reduced-motion: reduce)')
let paused=reduced.matches, visible=true, frame=0, elapsed=0, last=0, w,h
let seed=72
function random(){seed=(seed*16807)%2147483647;return seed/2147483647}
const stars=Array.from({length:350},()=>[random(),random(),random()])
function light(x,y,r,opacity) {
  ctx.globalAlpha=opacity
  const g=ctx.createRadialGradient(x,y,0,x,y,r*7)
  g.addColorStop(0,'#ff7d38');g.addColorStop(.26,'#ff4b2055');g.addColorStop(1,'#ff4b2000')
  ctx.fillStyle=g;ctx.fillRect(x-7*r,y-7*r,r*14,r*14)
  ctx.fillStyle='#ffd0a1';ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()
}
function paint(time) {
  ctx.clearRect(0,0,w,h)
  const s=Math.min(w/1200,h/710)
  ctx.save();ctx.translate(w/2,h/2);ctx.scale(s,s)
  for(const [a,b,c] of stars){
    ctx.globalAlpha=(.20+.55*c)*(.8+.2*Math.sin(time+80*a))
    ctx.fillStyle=c>.73?'#ff7a41':'#9db7c3'
    ctx.fillRect((a-.5)*1290,(b-.5)*680,c*1.7+.3,c*1.7+.3)
  }
  // Two offset bundles of curves carry pulses behind the VI mark.
  for(let side=0;side<2;side++){
    const n=side?20:37
    for(let j=0;j<n;j++){
      const v=j/(n-1)-.5
      const at=u=>{
        const x=1520*u-760
        const y=(side?-5:84)-x*(side?.22:.28)+(side?-1:1)*92*Math.sin(u*8+(side?.9:1.1)+.18*Math.cos(time*.6)) +v*(side?125:192)*Math.cos(5*u+v*.9+time*.07)
        return [x,y]
      }
      ctx.strokeStyle=side?'#9cb4c3':'#ff602d'
      ctx.globalAlpha=(side?.18:.52)*(.85-.7*Math.abs(v))
      ctx.lineWidth=j%7===0?1.3:.75
      ctx.beginPath()
      for(let k=0;k<=100;k++)ctx.lineTo(...at(k/100))
      ctx.stroke()
      if(j%3===0 || j%5===0){
        const u=(.04*time+j*.618+side*.21)%1
        light(...at(u),1.5+(j%4)*.59,.93)
      }
    }
  }
  ctx.restore()
}
function tick(now){
  frame=0
  if(paused||!visible||document.hidden)return
  if(now-last>=32){
    elapsed+=Math.min(50,now-last)/1000;last=now;paint(elapsed)
  }
  frame=requestAnimationFrame(tick)
}
function refresh(){
  cancelAnimationFrame(frame)
  $('.hero').classList.toggle('paused',paused||!visible)
  motion.setAttribute('aria-label',paused?motion.dataset.play:motion.dataset.pause)
  motion.title=motion.getAttribute('aria-label')
  if(visible&&!paused&&!document.hidden)frame=requestAnimationFrame(tick)
}
function size(){
  const ratio=Math.min(2,devicePixelRatio||1)
  w=canvas.clientWidth;h=canvas.clientHeight
  canvas.width=w*ratio;canvas.height=h*ratio
  ctx.setTransform(ratio,0,0,ratio,0,0);paint(elapsed)
}
new ResizeObserver(size).observe(box)
new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;refresh()}).observe(box)
motion.onclick=()=>{paused=!paused;refresh()}
reduced.addEventListener('change',e=>{paused=e.matches;refresh()})
document.addEventListener('visibilitychange',refresh)
size();refresh()

