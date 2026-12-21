(()=>{
const geometry=new WeakMap()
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
 stop(s)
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
 line(d,'#fff8e5',5);line(d,'#b87b11',2.3,'wire');line(d,'#ffce52',1)
 })
 hub(x,y,small?17:22)
 }
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.setAttribute('aria-hidden','true');svg.innerHTML=out;s.append(svg)
 if(id==='partners'){
 let prev=out.length
 for(const wire of svg.querySelectorAll('.wire')){const length=wire.getTotalLength();for(const t of [.36,.64,.93]){const p=wire.getPointAtLength(length*t);spark(p.x,p.y,small?.7:1)}}
 svg.insertAdjacentHTML('beforeend',out.slice(prev))
 }
 }
}
const boxes=[...document.querySelectorAll('#hop-tac [data-circuit]')]
if(!boxes.length)return
const reduce=matchMedia('(prefers-reduced-motion:reduce)')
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
 if(hidden||document.hidden||reduce.matches||!Element.prototype.animate||document.querySelector('.spr-reduced,.spr-locked,.spr-drawer-open,[data-spr-static],dialog[open],.spr-head [aria-expanded=true]'))return stop(active)
 // Keep a visible transmission intact. Never start one in transit.
 if(scrolling&&!active)return
 let winner,score=0
 for(const box of boxes){
 const r=box.querySelector('svg')?.getBoundingClientRect()
 if(!r)continue
 const t=box.querySelector('.world')?.getBoundingClientRect()||r
 const h=Math.min(innerHeight,t.bottom)-Math.max(85,t.top)
 if(active===box&&h>0&&box.classList.contains('transmitting'))return
 if(h>=.45*Math.min(t.height,innerHeight)&&h>score){winner=box;score=h}
 }
 if(active!==winner){stop(active);if(winner&&!scrolling)run(winner)}
}
function rebuild(){cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>{draw();choose()})}
const ro=new ResizeObserver(rebuild)
boxes.forEach(s=>{ro.observe(s);s.querySelectorAll('dt,.world,article,h2').forEach(e=>ro.observe(e))})
const observer=new IntersectionObserver(choose,{threshold:[0,.45,.7,1]})
boxes.forEach(s=>observer.observe(s.querySelector('.world')||s))
const state=new MutationObserver(choose)
state.observe(document.body,{attributes:true,attributeFilter:['class','data-spr-static']})
document.querySelectorAll('dialog,.spr-head [aria-expanded]').forEach(el=>state.observe(el,{attributes:true,attributeFilter:['open','aria-expanded']}))
window.addEventListener('scroll',()=>{
 scrolling=true
 clearTimeout(settle)
 settle=setTimeout(()=>{scrolling=false;choose()},140)
},{passive:true})
window.addEventListener('pagehide',()=>{hidden=true;clearTimeout(settle);scrolling=false;stop(active)})
window.addEventListener('pageshow',()=>{hidden=false;rebuild()})
document.addEventListener('visibilitychange',choose)
reduce.addEventListener('change',choose)
matchMedia('(max-width:850px)').addEventListener('change',rebuild)
document.fonts.ready.then(rebuild)

})();