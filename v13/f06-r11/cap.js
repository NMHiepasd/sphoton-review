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
  const cards = [...document.querySelectorAll('.spr-cap-art')];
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
})();
