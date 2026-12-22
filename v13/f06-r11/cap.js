(() => {
  const panels = document.querySelectorAll('.spr-capabilities');
  function loadActive(){
    for (const panel of panels) if (!panel.hidden) {
      for (const img of panel.querySelectorAll('.spr-cap-art img[data-src]')){
        img.src = img.dataset.src;
        img.removeAttribute('data-src');
        img.hidden = false;
      }
    }
  }
  const changes = new MutationObserver(loadActive);
  for (const panel of panels) changes.observe(panel,{attributes:true,attributeFilter:['hidden']});
  loadActive();
  if (!window.IntersectionObserver || !Element.prototype.animate) return;
  const paths = {
    booking:[[98,146],[143,138],[199,129],[226,124]],
    shop:[[115,83],[139,79],[134,95],[195,121]],
    console:[[140,98],[157,74],[170,79],[187,55]],
    phone:[[128,110],[128,147],[190,136],[213,114]],
    network:[[126,117],[126,132],[171,150],[227,138]],
    team:[[126,138],[162,155],[247,140],[212,124]],
    blocks:[[118,97],[118,128],[170,151],[222,128],[222,97]],
    data:[[106,121],[106,126],[170,147],[170,108],[170,76]],
    chip:[[87,50],[118,65],[145,77],[170,77]],
    chat:[[103,53],[190,38],[202,55],[183,107],[220,101]],
    book:[[142,142],[211,132],[197,95],[244,134]],
    scan:[[98,89],[170,89],[242,89]],
    plot:[[105,110],[137,83],[164,92],[193,61],[237,23]],
    eye:[[204,90],[194,114],[170,124],[146,114],[136,90],[146,66],[170,56],[194,66],[204,90]],
    sensor:[[170,137],[170,65],[170,137]]
  };
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const modal = document.querySelector('#spr-advice');
  const allCards = [...document.querySelectorAll('.spr-cap-art')];
  const cards = [...document.querySelectorAll('.spr-cap:not([data-cap=web]) .spr-cap-art')];
  const seen = new WeakSet(), ready = new Set(), running = new Map();
  const blocked = () => motion.matches || document.hidden || modal?.open ||
    document.body.classList.contains('spr-reduced');
  const observer = new IntersectionObserver(entries => {
    for (const e of entries) {
      const el = e.target;
      if (e.intersectionRatio >= .74 && e.isIntersecting) ready.add(el);
      else ready.delete(el);
      if (!e.isIntersecting) {running.get(el)?.cancel();running.delete(el);}
    }
    play();
  }, {threshold:[0,.74]});
  function play(){
    if (blocked()) { for(const a of running.values()) a.cancel(); return; }
    let delay = Math.max(0, ...Array.from(running.values(),a => a.effect.getTiming().delay - 1540 + 620 - (a.currentTime || 0)));
    for (const el of cards){
      if (!ready.has(el) || seen.has(el) || !el.offsetWidth) continue;
      const image = el.querySelector('img');
      if (!image.complete || !image.naturalWidth) continue;
      seen.add(el);
      const dot = document.createElement('i');
      el.append(dot);
      const frames = p => p.map(([x,y],i)=>({
        transform:'translate('+((x/6.8-0.5)*100)+'%,'+((y/6.8-0.5)*100)+'%)',
        opacity:i===0||i===p.length-1?0:1
      }));
      const timing = {duration:1740,delay,easing:'ease-in-out'};
      const a = dot.animate(frames([[0,96],[52,96],[73,115],[107,115]]),timing);
      const b = dot.animate(frames(paths[el.dataset.icon]),{...timing,delay:delay+1540,duration:1500});
      running.set(el,b);
      b.oncancel = b.onfinish = () => {
        a.cancel(); dot.remove(); running.delete(el); observer.unobserve(el);
      };
      delay += 620;
    }
  }
  for(const el of cards){
    el.querySelector('img').addEventListener('load',play,{once:true});
    observer.observe(el);
  }
  const mo = new MutationObserver(play);
  mo.observe(document.body,{attributes:true,attributeFilter:['class']});
  if(modal) mo.observe(modal,{attributes:true,attributeFilter:['open']});
  motion.addEventListener('change',play);
  document.addEventListener('visibilitychange',play);
  window.addEventListener('pagehide',()=>{observer.disconnect();ready.clear();for(const a of running.values()) a.cancel()});
  window.addEventListener('pageshow',e=>{if(e.persisted)for(const el of cards)if(!seen.has(el))observer.observe(el)});
  // Fixed highlights on the 340 x 178 artwork. Independent of the one-shot trace.
  const phone = matchMedia('(max-width:579px)');
  const lights = {
    booking:[[185,86.2],[226,123.8],[184,44.4]],
    shop:[[163,81.9],[197.6,122.4],[236.3,114.1]],
    console:[[189.3,64.5],[246,126.9],[190,43.4]],
    phone:[[177.6,58.3],[168.8,125.6],[215.5,115.1]],
    network:[[191,77],[171,150],[231.6,109.2]],
    team:[[104,46],[165,65],[228,47],[245,140]],
    blocks:[[117,86.9],[170,77.9],[223,86.9],[170,151]],
    data:[[95,98.8],[165,50.8],[235,98.8],[170,151]],
    chip:[[170,77],[207,95],[133,95]],
    chat:[[184,105.8],[202,103],[220,100.1]],
    book:[[209,95],[243,133],[132,56]],
    scan:[[98,89],[219,89],[242,89]],
    plot:[[137,82.8],[164,92],[237,22.8]],
    eye:[[166,86],[200.6,99.5],[128,66]],
    sensor:[[170,65],[120.6,52.2],[219.4,52.2],[170,134]]
  };
  const glowing = new Map();
  const pulses = new IntersectionObserver(entries => {
    for (const {target,intersectionRatio} of entries) {
      if (intersectionRatio < .35) { clearLight(target); continue; }
      const img = target.querySelector('img');
      if (!img.naturalWidth || glowing.has(target) || !phone.matches || blocked() || !target.offsetWidth) continue;
      const points = lights[target.dataset.icon];
      if (!points) continue;
      const phase = allCards.indexOf(target) * .73;
      const nodes = points.map(([x,y],index) => {
        const spot = document.createElement('span');
        spot.className = 'spr-cap-pulse';
        spot.style.left = (x / 340 * 100) + '%';
        spot.style.top = (y / 178 * 100) + '%';
        spot.style.animationDelay = -(phase + index * 3.6 / points.length) + 's';
        return spot;
      });
      target.append(...nodes);
      glowing.set(target,nodes);
    }
  },{threshold:.35,rootMargin:'-69px 0px 0px'});
  function clearLight(el){
    glowing.get(el)?.forEach(node=>node.remove());
    glowing.delete(el);
  }
  function clearAll(){
    pulses.disconnect();
    for (const el of glowing.keys()) clearLight(el);
  }
  function syncLights(){
    clearAll();
    if (phone.matches && !blocked()) {
      for (const el of cards) if (el.querySelector('img').naturalWidth) pulses.observe(el);
    }
  }
  for(const el of cards) el.querySelector('img').addEventListener('load',()=>{
    if (phone.matches && !blocked()) pulses.observe(el);
  },{once:true});
  const pulseState = new MutationObserver(syncLights);
  pulseState.observe(document.body,{attributes:true,attributeFilter:['class']});
  if(modal) pulseState.observe(modal,{attributes:true,attributeFilter:['open']});
  phone.addEventListener('change',syncLights);
  motion.addEventListener('change',syncLights);
  document.addEventListener('visibilitychange',syncLights);
  window.addEventListener('pagehide',clearAll);
  window.addEventListener('pageshow',syncLights);
  syncLights();
  // Web capabilities: one local construction per illustration. Base images never fade.
  const web=[...document.querySelectorAll('[data-cap="web"] .spr-cap-art')];
  const narrow=matchMedia('(max-width:860px)');
  const head=document.querySelector('.spr-head');
  const panel=document.getElementById('thiet-ke-web');
  const finished=new WeakSet(),jobs=new Map();
  const details={
    booking:[
      ['M141 66V134 M149 73l16 -3v10l-16 3z M215 62l16 -3v10l-16 3z M193 85l16 -3v10l-16 3z M171 106l16 -3v10l-16 3z',720,620],
      ['M172 92l5 4 8 -10',1190,410],
      ['M200 98l51 8v37l-51 -7z M200 98l26 26 25 -18 M200 135l18 -15 M250 141l-16 -20',1410,630]
    ],
    shop:[
      ['M114 82l9 -2 7 30 27 -5 M125 89l38 -7 -5 16 -29 5 M134 112a4 4 0 1 1 -.01 0 M153 109a4 4 0 1 1 -.01 0',770,665],
      ['M176 112l22 -9 21 9v24l-21 12 -22 -10z M176 112l22 11 21 -11 M198 123v25',1120,590],
      ['M220 107l16 -7 17 7v18l-17 8 -16 -8z M220 107l16 7 17 -7 M236 114v19',1450,560]
    ],
    console:[
      ['M129 63v71 M138 124l58 -11 M204 65l6 -1 M204 80l6 -1 M204 95l6 -1',720,480],
      ['M139 105l17 -19 13 4 20 -26',1080,620],
      ['M219 112l35 6 M219 123l35 6 M219 133l35 6',1530,430]
    ]
  };
  function construct(el){
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 340 178');
    svg.setAttribute('aria-hidden','true');
    svg.classList.add('spr-web-build');
    const key=el.dataset.icon;
    const effects=[];
    const shape=(tag,attrs)=>{
      const node=document.createElementNS(svg.namespaceURI,tag);
      for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);
      svg.append(node);return node;
    };
    const animate=(node,frames,delay,duration)=>{
      effects.push(node.animate(frames,{duration,delay,easing:'ease-in-out',fill:'both'}));
    };
    el.append(svg);
    const edge='M98 146V56Q98 49 105 48L243 24V'+({booking:102,shop:102,console:106})[key]+' M98 146L'+({booking:'200 129',shop:'176 133',console:'210 127'})[key]+' M99 68L242 44';
    const trace=(d,t,ms,w=2)=>{
      const node=shape('path',{d,pathLength:1,'stroke-dasharray':'1 1','stroke-width':w});
      animate(node,[{strokeDashoffset:1,opacity:0},{strokeDashoffset:.94,opacity:1,offset:.14},{strokeDashoffset:0,opacity:1,offset:.76},{strokeDashoffset:0,opacity:0}],t,ms*1.26);
    };
    const pulse=(x,y,t,r)=>{
      const node=shape('circle',{cx:x,cy:y,r,fill:'var(--spr-gold)',stroke:'none'});
      animate(node,{transform:['scale(.12)','scale(1)','scale(.32)'],opacity:[0,.86,0]},t,680);
    };
    pulse(98,146,0,9);pulse(243,24,95,8);
    trace(edge,235,1030,2.4);
    trace('M109 57l18 -3 M155 49l52 -9',420,645,3);
    for(const args of details[key])trace(...args);
    if(key==='console'){
      [[142,106,16],[154,91,28],[167,96,21],[179,77,38]].forEach(([x,y,h],i)=>{
        const bar=shape('rect',{x,y,width:8,height:h,rx:1,fill:'var(--spr-gold)',stroke:'none'});
        animate(bar,{transform:['scaleY(.03)','scaleY(1)','scaleY(1)'],opacity:[0,.95,0]},820+i*138,810);
      });
    }
    for(const [i,[x,y]] of lights[key].slice(0,2).entries())pulse(x,y,1160+i*550,8);
    const final=shape('circle',{cx:lights[key][1][0],cy:lights[key][1][1],r:5});
    animate(final,{transform:['scale(.4)','scale(2.1)'],opacity:[1,0]},1870,530);
    const job={svg,effects};jobs.set(el,job);
    effects.at(-1).onfinish=()=>{if(jobs.get(el)===job)release(el,true)};
  }
  function release(el,rest){
    const job=jobs.get(el);
    if(!job)return;
    jobs.delete(el);job.effects.forEach(a=>a.cancel());job.svg.remove();
    if(rest&&phone.matches&&!blocked()&&!panel.hidden)pulses.observe(el);
  }
  let timer=0,frame=0,near=false,oldY=scrollY,reverse=false,lastStart=-Infinity;
  const wait=()=>narrow.matches?230:180;
  function visible(el){
    const b=el.getBoundingClientRect();
    const cut=Math.max(0,head?.getBoundingClientRect().bottom||0);
    return b.height>0&&b.width>0?Math.max(0,Math.min(innerHeight,b.bottom)-Math.max(cut,b.top))/b.height:0;
  }
  function check(){
    if(blocked()||panel.hidden)return;
    for(const el of web){
      if(finished.has(el)||reverse)continue;
      const image=el.querySelector('img');
      if(!image.complete||!image.naturalWidth||visible(el)<(narrow.matches ? .9 : .8))continue;
      const gap=narrow.matches?0:300;
      const left=lastStart+gap-performance.now();
      if(left>0){timer=setTimeout(check,Math.ceil(left));return}
      finished.add(el);lastStart=performance.now();construct(el);
    }
  }
  function schedule(){
    clearTimeout(timer);
    if(!near||panel.hidden||blocked())return;
    timer=setTimeout(check,wait());
  }
  function scroll(){
    if(oldY!==scrollY)reverse=scrollY<oldY;
    oldY=scrollY;
    if(!near)return;
    schedule();
    if(jobs.size&&!frame)frame=requestAnimationFrame(()=>{
      frame=0;
      for(const el of jobs.keys())if(visible(el)<.1)release(el,true);
    });
  }
  function state(){
    clearTimeout(timer);
    const disabled=motion.matches||document.body.classList.contains('spr-reduced');
    for(const [el,job] of jobs){
      if(panel.hidden||disabled||visible(el)<.1)release(el,false);
      else for(const a of job.effects){
        if(blocked())a.pause();
        else if(a.playState==='paused')a.play();
      }
    }
    for(const el of web){
      if(panel.hidden||blocked()){pulses.unobserve(el);clearLight(el)}
      else if(finished.has(el)&&phone.matches&&!jobs.has(el))pulses.observe(el);
    }
    schedule();
  }
  const vicinity=new IntersectionObserver(entries=>{
    near=entries.at(-1).isIntersecting;
    if(!near)for(const el of jobs.keys())release(el,true);
    schedule();
  });
  vicinity.observe(panel.querySelector('.spr-cap-grid'));
  for(const el of web)el.querySelector('img').addEventListener('load',schedule,{once:true});
  const stateWatch=new MutationObserver(state);
  stateWatch.observe(panel,{attributes:true,attributeFilter:['hidden']});
  stateWatch.observe(document.body,{attributes:true,attributeFilter:['class']});
  if(modal)stateWatch.observe(modal,{attributes:true,attributeFilter:['open']});
  motion.addEventListener('change',state);
  document.addEventListener('visibilitychange',state);
  window.addEventListener('scroll',scroll,{passive:true});
  window.addEventListener('resize',state);
  window.addEventListener('pagehide',()=>{clearTimeout(timer);for(const el of jobs.keys())release(el,false)});
  window.addEventListener('pageshow',state);
})();
