(() => {
    const root = document.body;
    const word = root.querySelector('.spr-signature__word');
    if (!word || !window.IntersectionObserver) return;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let visible = false;
    function run(active) {
      if(active) word.classList.add('m4-ready');
      word.classList.toggle('m4-playing',active);
    }
    function sync() {
      const locked = reduced.matches || root.matches('.spr-reduced,[data-spr-static]');
      const enabled = !locked;
      const blocked = document.hidden || root.matches('.spr-locked,.spr-drawer-open') ||
        root.querySelector('dialog[open],.spr-head [aria-expanded=true]');
      run(enabled && visible && !blocked);
    }
    const observer = new MutationObserver(sync);
    observer.observe(root, {attributes:true,attributeFilter:['class','data-spr-static']});
    root.querySelectorAll('dialog,.spr-head [aria-expanded]').forEach(e =>
      observer.observe(e, {attributes:true,attributeFilter:['open','aria-expanded']}));
    document.addEventListener('visibilitychange', sync);
    reduced.addEventListener('change', sync);
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }, {rootMargin:'-70px 0px 0px'}).observe(word);
    sync();
})();

(()=>{
'use strict';
const mobile=matchMedia('(max-width:52rem)'),reduce=matchMedia('(prefers-reduced-motion:reduce)');
const diagrams = new Map();
let current, scheduled, wake, settledAt = 0;
function choose() {
 scheduled = 0;
 clearTimeout(wake);
 let next, best = Infinity;
 if (!document.hidden && !reduce.matches && !document.body.matches('.spr-reduced,.spr-locked,.spr-drawer-open,[data-spr-static]') &&
     !document.querySelector('dialog[open],.spr-head [aria-expanded=true]')) {
  for (const d of diagrams.values()) {
   if (!d.visible || !d.box.classList.contains('spr-running')) continue;
   const {top,bottom,height} = d.box.getBoundingClientRect();
   const shown = Math.min(innerHeight,bottom) - Math.max(0,top);
   if (shown < Math.min(innerHeight,height)*.25) continue;
   const distance = Math.abs(top + height/2 - innerHeight/2);
   if (distance < best) { next = d; best = distance; }
  }
 }
 if (current !== next) {
  current?.stop();
  current = next;
 }
 if (!current || current.busy()) return;
 const wait = Math.max(current.ready, settledAt) - performance.now();
 if (wait > 0) wake = setTimeout(schedule, Math.ceil(wait));
 else current.start();
}
function schedule() {
 if (!scheduled) scheduled = requestAnimationFrame(choose);
}
function suspend() {
 clearTimeout(wake);
 cancelAnimationFrame(scheduled);
 scheduled = 0;
 current?.stop();
 current = null;
}
const viewport = new IntersectionObserver(entries => {
 for (const entry of entries) diagrams.get(entry.target).visible = entry.isIntersecting;
 schedule();
});
const state = new MutationObserver(schedule);
state.observe(document.body,{attributes:true,attributeFilter:['class','data-spr-static']});
document.querySelectorAll('dialog,.spr-head [aria-expanded]').forEach(el =>
 state.observe(el,{attributes:true,attributeFilter:['open','aria-expanded']}));
window.addEventListener('scroll', () => {
 // Finish the current signal if still in view. Avoid starting one in transit.
 settledAt = performance.now() + 120;
 if (current?.busy()) schedule();
 else if (current || [...diagrams.values()].some(d => d.visible)) {
  clearTimeout(wake);
  wake = setTimeout(schedule,120);
 }
}, {passive:true});
window.addEventListener('resize',schedule);
window.addEventListener('pagehide',suspend);
window.addEventListener('pageshow',schedule);
document.addEventListener('visibilitychange',()=>document.hidden ? suspend() : schedule());
reduce.addEventListener('change',schedule);
document.querySelectorAll('[data-diagram]').forEach((box,i)=>{
 const mode='b',items=[...box.querySelectorAll(i?'dl>div':'article')];
 box.dataset.mode=mode;
 if(!i)box.dataset.rim='plus';
 let trace,raf,svg,paths=[],hub,frame,timer,stamp="",active=false,near=false;
 const stopped=()=>reduce.matches||!!box.closest('.spr-reduced');
 const running=()=>box.classList.contains('spr-running')&&!stopped()&&!document.hidden;
 function reset(){
  if(!active)return;active=false;clearTimeout(timer);cancelAnimationFrame(raf);trace?.remove();trace=null;svg?.getAnimations({subtree:true}).forEach(a=>a.cancel());
  items.forEach(e=>e.classList.remove('lit'));svg?.querySelectorAll('.active').forEach(e=>e.classList.remove('active'))
 }
 function draw(){
  const next=[mode,box.offsetWidth,box.offsetHeight,mobile.matches,...items.map(t=>t.offsetTop),box.querySelector('h2').offsetHeight].join('/');
  if(next===stamp)return;
  stamp=next;reset();svg?.remove();paths=[];
  const base=box.getBoundingClientRect(),w=base.width,h=base.height,m=mobile.matches;
  const rect=e=>{let a=e.getBoundingClientRect();return {x:a.left-base.left,y:a.top-base.top,w:a.width,h:a.height}};
  const tag=(parent,k,attrs)=>{let e=document.createElementNS('http://www.w3.org/2000/svg',k);for(let n in attrs)e.setAttribute(n,attrs[n]);parent.append(e);return e};
  svg=tag(document.createDocumentFragment(),'svg',{class:'wires',width:w,height:h,'aria-hidden':'true',fill:'none','stroke-linecap':'round','stroke-linejoin':'round'});
  function dot(x,y,r=4){
   tag(svg,'circle',{cx:x,cy:y,r:r+3,stroke:'currentColor',opacity:.55});
   return tag(svg,'circle',{cx:x,cy:y,r,fill:'currentColor',class:'dot'})
  }
  function wire(d,id,delay,duration,rail=true){
   const a=rail?tag(svg,'path',{d,class:'rail'}):null;
   const p=tag(svg,'path',{d,class:'pulse',pathLength:100});
   paths.push({a,p,id,delay,duration,d})
  }
  if(!i){
   const title=rect(box.querySelector('h2')),top=rect(items[0]).y;
   let x=Math.min(w-12,title.x+title.w+Math.max(34,(w-title.w)*.39)),y=title.y+title.h/2;
   if(m){
    x=8;y=top-22;
    items.forEach((el,j)=>{
     const t=rect(el.querySelector('span')),cy=t.y+t.h/2;
     const start='M8 '+y;
     wire(start+' V'+(cy-10)+' l10 10 H'+(t.x-4),j,90,1100)
    })
   }else{
    const fork=top-43;
    tag(svg,'path',{class:'rail',d:'M'+(title.x+title.w+18)+' '+y+' H'+x,'stroke-dasharray':'2 5'});
    wire('M'+x+' '+y+' V'+fork,-1,0,350);
    items.forEach((el,j)=>{
     const card=rect(el),t=rect(el.querySelector('span')),tx=t.x+t.w/2;
     const corner=Math.min(15,Math.abs(tx-x)/2),dir=Math.sign(tx-x);
     wire('M'+x+' '+fork+' H'+(tx-dir*corner)+' l'+(dir*corner)+' '+corner+' V'+(t.y-4),j,320,870);
     dot(tx,top,3)
    });
    dot(x,fork,3)
   }
   hub=dot(x,y,7)
  }else{
   const art=rect(box.querySelector('.join-art img')),cx=art.x+art.w*(m?.5:.597),cy=art.y+art.h*(m?.55:.491);
   if(m){
    for(let n=-4;n<=4;n++){
     let x=cx+art.w*n*.09,tail=cx+n*art.w*.037;
     tag(svg,'path',{class:'rail',d:'M'+x+' '+(art.y+5+Math.abs(n)*3)+' v'+(art.h*.1)+' L'+tail+' '+(cy-16)+' L'+cx+' '+cy});
     dot(x,art.y+5+Math.abs(n)*3,1.6)
    }
    for(let j=0;j<142;j++){
     const th=j*2.4,dist=Math.sqrt(j/142);
     tag(svg,'circle',{cx:cx+Math.cos(th)*dist*art.w*.41,cy:cy+Math.sin(th)*dist*art.h*.395,r:j%4===0?1.6:.9,fill:'currentColor',opacity:.18+j%7*.07})
    }
    for(const rad of [13,21,32])tag(svg,'circle',{cx,cy,r:rad,stroke:'currentColor','stroke-dasharray':rad===21?'1 4':'20 8',opacity:.4})
   }
   items.forEach((el,j)=>{
    const t=rect(el.querySelector('dt')),x=t.x-(m?14:19),y=t.y+t.h/2;
    if(m){
     const sx=cx+(j-1)*art.w*.24;
     wire('M'+sx+' '+(art.y+art.h-6)+' Q'+sx+' '+(cy+20)+' '+cx+' '+cy,j,0,1350);
     dot(sx,art.y+art.h-6,2.6).dataset.node=j
    }else{
     wire('M'+x+' '+y+' H'+(x-6)+' C'+(x-30)+' '+y+' '+(x-12)+' '+(cy+(j-1)*36)+' '+cx+' '+cy,j,0,1450)
    }
    dot(x,y,3.5).dataset.node=j
   });
   for(let n of [-1,0,1]){
    let y=cy+n*art.h*.195;
    if(m){const start=cx+art.w*n*.27;wire('M'+start+' '+(art.y+5+Math.abs(n)*9)+' v'+(art.h*.1)+' L'+(cx+n*art.w*.111)+' '+(cy-16)+' L'+cx+' '+cy,-1,0,1450,false);continue}
    wire('M'+(art.x+5)+' '+y+' H'+(art.x+art.w*.23)+' L'+(art.x+art.w*.31)+' '+(cy+n*art.h*.09)+' L'+cx+' '+cy,-1,0,1450,false)
   }
   hub=dot(cx,cy,5)
  }
  hub=tag(svg,'circle',{class:'hub-ring',cx:hub.getAttribute('cx'),cy:hub.getAttribute('cy'),r:i?10:12});
  box.append(svg);
 }

 function play(id=-1){
  reset();if(!svg||!running())return;
  active=true;
  const speed=id<0?1:.51;
  svg.querySelectorAll('[data-node]').forEach(e=>{if(id<0||+e.dataset.node===id)e.classList.add('active')});
  // One tight, temporary surface keeps the SVG rails and the cards out of the paint loop.
  const selected=paths.filter(t=>id<0||t.id<0||t.id===id);
  const ink=selected.map(t=>{
   if(!t.ink)t.ink={shape:new Path2D(t.d),length:t.p.getTotalLength(),bounds:t.p.getBBox(),delay:t.delay,duration:t.duration};
   return t.ink
  });
  const left=Math.floor(Math.min(...ink.map(t=>t.bounds.x)))-3;
  const top=Math.floor(Math.min(...ink.map(t=>t.bounds.y)))-3;
  const width=Math.ceil(Math.max(...ink.map(t=>t.bounds.x+t.bounds.width)))-left+3;
  const height=Math.ceil(Math.max(...ink.map(t=>t.bounds.y+t.bounds.height)))-top+3;
  trace=document.createElement('canvas');trace.setAttribute('aria-hidden','true');
  const dpr=Math.min(2,devicePixelRatio||1);
  trace.width=Math.ceil(width*dpr);trace.height=Math.ceil(height*dpr);
  trace.style.width=width+'px';trace.style.height=height+'px';trace.style.left=left+'px';trace.style.top=top+'px';
  trace.className='signal-ink';
  const ctx=trace.getContext('2d');
  if(ctx){
   box.append(trace);
   ctx.scale(dpr,dpr);ctx.translate(-left,-top);
   ctx.lineWidth=3.4;ctx.lineCap='round';ctx.lineJoin='round';
   ctx.strokeStyle=getComputedStyle(box).getPropertyValue('--spr-gold').trim();
   const start=performance.now();
   function tick(now){
    const ms=(now-start)/speed;
    ctx.clearRect(left,top,width,height);
    let pending=false;
    for(const t of ink){
     const u=(ms-t.delay)/t.duration;
     if(u>=1)continue;
     pending=true;if(u<0)continue;
     let a=u;
     for(let k=0;k<3;k++)a-=(a*(1.26+a*(-.78+.52*a))-u)/(1.26+a*(-1.56+1.56*a));
     const f=a*a*(3-2*a);
     ctx.globalAlpha=Math.min(1,f/.12,(1-f)/.12);
     ctx.setLineDash([t.length*.1,t.length*1.1]);ctx.lineDashOffset=t.length*(.1-1.1*f);
     ctx.stroke(t.shape)
    }
    if(pending)raf=requestAnimationFrame(tick);else{trace.remove();trace=null}
   }
   raf=requestAnimationFrame(tick)
  }else for(const t of selected){
   t.p.animate([{strokeDashoffset:'10',opacity:0},{opacity:1,offset:.12},{opacity:1,offset:.88},{strokeDashoffset:'-100',opacity:0}],{duration:t.duration,delay:t.delay,easing:'ease-in-out'})
  }
  hub.animate([{opacity:0,transform:'scale(.5)'},{opacity:.82,transform:'scale(1)'},{opacity:0,transform:'scale(.5)'}],{duration:540*speed,delay:i?1340*speed:0});
  const light=()=>{items.forEach((el,j)=>{if(id<0||id===j)el.classList.add('lit')});timer=setTimeout(()=>{
   reset();
   diagram.ready = performance.now()+2500;
   if (current === diagram) wake = setTimeout(schedule,2500);
  },(i?1820:550)*speed)};
  timer=setTimeout(light,(i?150:990)*speed)
 }
 const diagram = {
  box, visible:false, ready:0, busy:()=>active, stop:reset,
  start(){ if (!svg) draw(); play(); }
 };
 diagrams.set(box, diagram);
 viewport.observe(box);
 state.observe(box,{attributes:true,attributeFilter:['class']});
 const warm=new IntersectionObserver(([entry])=>{
  near=entry.isIntersecting;
  if(near){draw();schedule()}
 },{rootMargin:'600px 0px'});
 warm.observe(box);
 const ro=new ResizeObserver(()=>{
  cancelAnimationFrame(frame);
  if(near)frame=requestAnimationFrame(()=>{draw();schedule()});
 });
 ro.observe(box);items.forEach(e=>ro.observe(e));
});
})();
