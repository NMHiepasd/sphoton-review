(()=>{
const geometry=new WeakMap()
const boxes=[...document.querySelectorAll('#hop-tac [data-circuit]')]
if(!boxes.length)return
const modelBoxes=boxes.filter(s=>s.dataset.circuit==='models')
const partnerBoxes=boxes.filter(s=>s.dataset.circuit==='partners')
const reduce=matchMedia('(prefers-reduced-motion:reduce)')
const isReduced=()=>reduce.matches||!!document.querySelector('.spr-reduced,[data-spr-static]')
const isBlocked=()=>hidden||document.hidden||isReduced()||!Element.prototype.animate||!!document.querySelector('.spr-locked,.spr-drawer-open,dialog[open],.spr-head [aria-expanded=true]')

function draw(){
 const small=matchMedia("(max-width:850px)").matches
 for(const s of boxes){
 let a=s.getBoundingClientRect(),w=a.width, id=s.dataset.circuit
 function box(el){let r=el.getBoundingClientRect(),l=r.left-a.left,t=r.top-a.top-s.clientTop;return {l,t,x:l+r.width/2,y:t+r.height/2,b:t+r.height,w:r.width}}
 const h=box(s.querySelector('h2'))
 const points=[...s.querySelectorAll(id==='models'?'article b':small?'.ports b':'dt b')].map(box)
 const g=id==='partners'?box(s.querySelector('.world')):null
 // Coordinates relative to the diagram stay stable when the page scrolls.
 const key=JSON.stringify([small,w,h.b,points,g])
 if(geometry.get(s)===key&&s.querySelector('svg'))continue
 geometry.set(s,key)
 if(id==='models')stop(s); else clearPartnerPulse(s)
 s.querySelector('svg')?.remove()
 let out='<defs><radialGradient id="'+id+'glow"><stop stop-color="#fffce7"/><stop offset=".32" stop-color="#ffca39" stop-opacity=".88"/><stop offset="1" stop-color="#ffb000" stop-opacity="0"/></radialGradient></defs>'
 const halo='url(#'+id+'glow)'
 function dot(x,y,r,c){out+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+c+'"/>'}
 function line(d,col='#ca8c13',width=1.5,cl=''){out+='<path class="'+cl+'" d="'+d+'" stroke="'+col+'" stroke-width="'+width+'" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'}
 function spark(x,y,k=1){dot(x,y,10*k,halo);dot(x,y,3*k,'#e89b03');dot(x,y,1.8*k,'#fffef2')}
 function hub(x,y,r){
 out+='<g transform="translate('+x+' '+y+') scale('+r/24+')">'
 dot(0,0,43,halo)
 for(let j of [24,17,11]){out+='<circle r="'+j+'" fill="'+(j===17?'#e9a314':'none')+'" stroke="'+(j===11?'#fff7d3':'#91580b')+'" stroke-width="1.2" stroke-dasharray="'+(j===24?'22 4 8 4':'none')+'"/>'}
 for(let i=0;i<32;i++){let f=i*Math.PI/16,d=i%4?30:24;dot(d*Math.cos(f),d*Math.sin(f),i%4?.9:2,i%4?'#d9a637':'#864e03')}
 dot(0,0,18,halo);dot(0,0,6,'#fffef1');out+='</g>'
 }
 if(id==='models'){
 let x=small?5:w/2,y=h.b+(small?32:14)
 if(small){
 line('M'+(x-4)+' '+y+'V'+(points[2].y-10),'#e7c878',1)
 points.forEach(p=>line('M'+x+' '+y+'V'+(p.y-7)+'l7 7H'+p.l,'#ba8015',1.4,'wire'))
 points.forEach(p=>spark(x,p.y-7,.65))
 }else{
 points.forEach((p,i)=>{
 let dir=i-1,base=p.t-42,d=dir?'M'+x+' '+y+'l'+(dir*16)+' 0L'+(x+dir*40)+' '+base+'H'+(p.x-dir*20)+'L'+p.x+' '+(base+20)+'V'+p.t:'M'+x+' '+y+'V'+p.t
 if(dir){line('M'+x+' '+(y-6)+'l'+(dir*20)+' 0L'+(x+dir*44)+' '+(base-6)+'H'+(p.x-dir*18)+'l'+(dir*24)+' 24v13','#deb75b',1);dot(p.x+dir*6,base+31,2,'#d29824')}
 line(d,'#bc7d0e',1.65,'wire');spark(p.x,p.t-9,.75)
 if(dir){spark(x+dir*96,base);spark(p.x-dir*60,base,.8)}
 })
 }
 hub(x,y,small?14:23)
 }else{
 let x=g.l+g.w*.46,y=g.t+g.w*.51
 points.forEach((p,i)=>{
 let u=small?p.x:p.l,v=small?p.t:p.y,k=i-1
 let d=small?'M'+x+' '+y+'C'+(x+k*g.w*.36)+' '+(y+36)+' '+u+' '+(v-49)+' '+u+' '+v:'M'+x+' '+y+'C'+(x+g.w*(i===0?.68:.34))+' '+(y+k*g.w*(i===0?.13:.24))+' '+(u-(i===0?42:100))+' '+v+' '+u+' '+v
 out+='<g class="partner-branch" data-branch="'+i+'">'
 line(d,'#fff8e5',5);line(d,'#b87b11',2.4,'wire');line(d,'#ffce52',1.05)
 out+='</g>'
 })
 hub(x,y,small?17:22)
 }
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.setAttribute('aria-hidden','true');svg.innerHTML=out;s.append(svg)
 if(id==='partners'){
 svg.querySelectorAll('.partner-branch').forEach(branch=>{
  const wire=branch.querySelector('.wire')
  if(!wire)return
  let prev=out.length
  const length=wire.getTotalLength()
  for(const t of [.36,.64,.93]){const p=wire.getPointAtLength(length*t);spark(p.x,p.y,small?.7:1)}
  branch.insertAdjacentHTML('beforeend',out.slice(prev))
 })
 }
 }
}

let active,rest,settle,frame,hidden=false,scrolling=false
function clearSignal(s){
 const layer=s.querySelector('.spr-signal')
 if(layer){
  layer.getAnimations({subtree:true}).forEach(a=>a.cancel())
  layer.remove()
 }
 s.querySelectorAll('.lit').forEach(el=>el.classList.remove('lit'))
 s.classList.remove('transmitting')
}
function stop(s){
 if(!s||s!==active)return
 clearTimeout(rest)
 clearSignal(s)
 active=null
}
function run(s){
 active=s
 const mobile=matchMedia('(max-width:850px)').matches
 const targets=s.querySelectorAll(s.dataset.circuit==='models'?'article':mobile?'.ports b':'dt b')
 const svg=s.querySelector('svg')
 // Separate the changing strokes from the static globe, hubs and traces.
 const layer=svg.cloneNode(false)
 layer.classList.add('spr-signal')
 layer.style.transform='translateZ(0)'
 s.append(layer)
 s.classList.add('transmitting')
 for(let [i,path] of [...svg.querySelectorAll('.wire')].entries()){
  const pulse=document.createElementNS(svg.namespaceURI,'path')
  pulse.classList.add('pulse')
  pulse.setAttribute('d',path.getAttribute('d'))
  pulse.setAttribute('pathLength','100')
  pulse.setAttribute('fill','none')
  pulse.setAttribute('stroke','#ffc125')
  pulse.setAttribute('stroke-width','4')
  pulse.setAttribute('stroke-linecap','round')
  pulse.setAttribute('stroke-dasharray','12 112')
  layer.append(pulse)
  const a=pulse.animate([{strokeDashoffset:'12',opacity:0},{opacity:1,offset:.18},{opacity:1,offset:.9},{strokeDashoffset:'-100',opacity:0}],{duration:1380,delay:i*540,fill:'both',easing:'ease-in-out'})
  a.onfinish=()=>{if(pulse.isConnected)targets[i].classList.add('lit')}
 }
 rest=setTimeout(()=>{
  clearSignal(s)
  rest=setTimeout(()=>{active=null;choose()},2500)
 },3300)
}
function choose(){
 if(isBlocked())return stop(active)
 // Keep a visible transmission intact. Never start one in transit. Only models runs auto-transmission.
 if(scrolling&&!active)return
 let winner,score=0
 for(const box of modelBoxes){
 const r=box.querySelector('svg')?.getBoundingClientRect()
 if(!r)continue
 const h=Math.min(innerHeight,r.bottom)-Math.max(85,r.top)
 if(active===box&&h>0&&box.classList.contains('transmitting'))return
 if(h>=.45*Math.min(r.height,innerHeight)&&h>score){winner=box;score=h}
 }
 if(active!==winner){stop(active);if(winner&&!scrolling)run(winner)}
}

// V12-r01: per-item response for [data-circuit="partners"] (no continuous idle loop).
function clearPartnerPulse(s){
 const layer=s.querySelector('.spr-partner-signal')
 if(layer){
  layer.getAnimations({subtree:true}).forEach(a=>a.cancel())
  layer.remove()
 }
}
function pulsePartnerBranch(s,idx){
 clearPartnerPulse(s)
 if(isBlocked())return
 const svg=s.querySelector('svg')
 const wire=svg?.querySelector('.partner-branch[data-branch="'+idx+'"] .wire')
 if(!svg||!wire)return
 const layer=svg.cloneNode(false)
 layer.classList.add('spr-partner-signal')
 layer.style.transform='translateZ(0)'
 const pulse=document.createElementNS(svg.namespaceURI,'path')
 pulse.setAttribute('d',wire.getAttribute('d'))
 pulse.setAttribute('pathLength','100')
 pulse.setAttribute('fill','none')
 pulse.setAttribute('stroke','#ffc125')
 pulse.setAttribute('stroke-width','4')
 pulse.setAttribute('stroke-linecap','round')
 pulse.setAttribute('stroke-dasharray','14 114')
 layer.append(pulse)
 s.append(layer)
 const anim=pulse.animate(
  [{strokeDashoffset:'14',opacity:0},{opacity:1,offset:.16},{opacity:1,offset:.86},{strokeDashoffset:'-100',opacity:0}],
  {duration:680,easing:'ease-out'}
 )
 const done=()=>{if(layer.isConnected)layer.remove()}
 anim.onfinish=done
 anim.oncancel=done
}

for(const s of partnerBoxes){
 const entries=[...s.querySelectorAll('.entry')]
 const triggers=entries.map(e=>e.querySelector('.spr-partner-pick'))
 const ports=[...s.querySelectorAll('.ports b')]
 if(!entries.length||triggers.some(t=>!t))continue
 let currentIdx=-1
 let hoverIdx=-1
 let pinnedIdx=-1
 let manualLockUntil=0

 function hasFocusVisible(){
  const ae=document.activeElement
  return Boolean(ae&&s.contains(ae)&&ae.matches('.spr-partner-pick:focus-visible'))
 }

 function setActive(idx,opts={}){
  if(idx<-1||idx>=entries.length)return
  const changed=idx!==currentIdx
  currentIdx=idx
  if(idx<0)s.removeAttribute('data-active')
  else s.dataset.active=String(idx)
  entries.forEach((e,i)=>e.classList.toggle('is-active',i===idx))
  triggers.forEach((btn,i)=>btn.setAttribute('aria-pressed',i===idx?'true':'false'))
  ports.forEach((p,i)=>p.classList.toggle('is-active',i===idx))
  if(idx>=0&&opts.pulse&&(changed||opts.force))pulsePartnerBranch(s,idx)
 }

 setActive(-1,{pulse:false})

 entries.forEach((entry,i)=>{
  const btn=triggers[i]
  entry.addEventListener('pointerenter',ev=>{
   if(ev.pointerType==='mouse'){
    hoverIdx=i
    manualLockUntil=performance.now()+1200
    setActive(i,{pulse:true})
   }
  })
  entry.addEventListener('pointerleave',ev=>{
   if(ev.pointerType==='mouse'&&hoverIdx===i){
    hoverIdx=-1
    if(pinnedIdx>=0)setActive(pinnedIdx,{pulse:false})
    else if(!hasFocusVisible())setActive(-1,{pulse:false})
   }
  })
  btn.addEventListener('focus',()=>{
   if(btn.matches(':focus-visible')){
    manualLockUntil=performance.now()+2000
    setActive(i,{pulse:true})
   }
  })
  btn.addEventListener('blur',()=>{
   requestAnimationFrame(()=>{
    if(!hasFocusVisible()){
     if(hoverIdx>=0)setActive(hoverIdx,{pulse:false})
     else if(pinnedIdx>=0)setActive(pinnedIdx,{pulse:false})
     else setActive(-1,{pulse:false})
    }
   })
  })
  btn.addEventListener('click',()=>{
   manualLockUntil=performance.now()+2500
   if(pinnedIdx===i){
    pinnedIdx=-1
    setActive(hoverIdx>=0?hoverIdx:-1,{pulse:false})
   }else{
    pinnedIdx=i
    setActive(i,{pulse:true,force:true})
   }
  })
  btn.addEventListener('keydown',ev=>{
   if(ev.key==='Escape'){
    pinnedIdx=-1
    setActive(hoverIdx>=0?hoverIdx:-1,{pulse:false})
    return
   }
   let next=-1
   if(ev.key==='ArrowDown'||ev.key==='ArrowRight')next=(i+1)%triggers.length
   else if(ev.key==='ArrowUp'||ev.key==='ArrowLeft')next=(i-1+triggers.length)%triggers.length
   else if(ev.key==='Home')next=0
   else if(ev.key==='End')next=triggers.length-1
   if(next>=0){
    ev.preventDefault()
    manualLockUntil=performance.now()+2500
    pinnedIdx=next
    triggers[next].focus()
    setActive(next,{pulse:true})
   }
  })
 })

 document.addEventListener('pointerdown',ev=>{
  if(pinnedIdx>=0&&!s.contains(ev.target)){
   pinnedIdx=-1
   if(hoverIdx<0&&!hasFocusVisible())setActive(-1,{pulse:false})
  }
 })

 // On narrow/touch stacked layout, gently follow the central reading band once scroll settles without requiring a tap and without looping at rest.
 if('IntersectionObserver' in window){
  const visible=new Set()
  let readTimer=0
  function syncReadingPoint(){
   readTimer=0
   if(!visible.size||!matchMedia('(max-width:850px)').matches)return
   if(scrolling||performance.now()<manualLockUntil)return
   if(s.contains(document.activeElement)&&document.activeElement?.matches('.spr-partner-pick:focus-visible'))return
   let bestIdx=-1,bestDist=Infinity
   const mid=innerHeight*.44
   for(const el of visible){
    const i=entries.indexOf(el)
    if(i<0)continue
    const r=el.getBoundingClientRect()
    const dist=Math.abs((r.top+r.bottom)/2-mid)
    if(dist<bestDist){bestDist=dist;bestIdx=i}
   }
   if(bestIdx>=0&&bestIdx!==currentIdx)setActive(bestIdx,{pulse:false})
  }
  const readingIo=new IntersectionObserver(es=>{
   for(const e of es){
    if(e.isIntersecting)visible.add(e.target)
    else visible.delete(e.target)
   }
   if(!matchMedia('(max-width:850px)').matches)return
   clearTimeout(readTimer)
   if(scrolling)readTimer=setTimeout(syncReadingPoint,150)
   else syncReadingPoint()
  },{rootMargin:'-24% 0px -32% 0px',threshold:[0,.5]})
  entries.forEach(e=>readingIo.observe(e))
  window.addEventListener('scroll',()=>{
   if(!visible.size||!matchMedia('(max-width:850px)').matches)return
   clearTimeout(readTimer)
   readTimer=setTimeout(syncReadingPoint,150)
  },{passive:true})
 }
}

function syncPartnerMotion(){
 if(isBlocked())partnerBoxes.forEach(clearPartnerPulse)
}

function rebuild(){cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{draw();choose();syncPartnerMotion()})}
const ro=new ResizeObserver(rebuild)
boxes.forEach(s=>{ro.observe(s);s.querySelectorAll('dt,.world,article,h2').forEach(e=>ro.observe(e))})
const observer=new IntersectionObserver(choose,{threshold:[0,.45,.7,1]})
modelBoxes.forEach(s=>observer.observe(s))
const state=new MutationObserver(()=>{choose();syncPartnerMotion()})
state.observe(document.body,{attributes:true,attributeFilter:['class','data-spr-static']})
document.querySelectorAll('dialog,.spr-head [aria-expanded]').forEach(el=>state.observe(el,{attributes:true,attributeFilter:['open','aria-expanded']}))
window.addEventListener('scroll',()=>{
 if(!modelBoxes.length)return
 scrolling=true
 clearTimeout(settle)
 settle=setTimeout(()=>{scrolling=false;choose()},140)
},{passive:true})
window.addEventListener('pagehide',()=>{hidden=true;clearTimeout(settle);scrolling=false;stop(active);partnerBoxes.forEach(clearPartnerPulse)})
window.addEventListener('pageshow',()=>{hidden=false;rebuild()})
document.addEventListener('visibilitychange',()=>{choose();syncPartnerMotion()})
reduce.addEventListener('change',()=>{choose();syncPartnerMotion()})
matchMedia('(max-width:850px)').addEventListener('change',rebuild)
document.fonts.ready.then(rebuild)

})();
