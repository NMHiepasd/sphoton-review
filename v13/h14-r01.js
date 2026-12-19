(()=>{
 const instances=new WeakMap();
 function mount(root){
  if(instances.has(root))return instances.get(root);
  if(!window.IntersectionObserver||!Element.prototype.animate)return;
  const ctl=new AbortController(),on=(el,t,f)=>el.addEventListener(t,f,{signal:ctl.signal});
  const figs=[...root.querySelectorAll('svg')],mode=root.querySelector('select'),button=root.querySelector('button'),reduce=matchMedia('(prefers-reduced-motion:reduce)'),mobile=matchMedia('(max-width:849px)'),setting=document.querySelector('[data-spr-reduce]');
  const seen=new Set(),visible=new Set(),running=new Map();
  const restricted=()=>reduce.matches||setting?.checked||navigator.connection?.saveData;
  function stop(el){running.get(el)?.forEach(a=>a.cancel());running.delete(el)}
  function play(el){
   if(document.hidden||restricted()||mode.value==='static'||!visible.has(el))return;
   stop(el);seen.add(el);
   const jobs=[],light=mode.value==='light',delay=mobile.matches?0:figs.indexOf(el)*120;
   const move=(node,x,y,duration,offset)=>jobs.push(node.animate([{opacity:.18,transform:'translate('+x+'px,'+y+'px)'},{opacity:1,transform:'translate(0,0)'}],{duration,delay:delay+offset,easing:'ease-out',fill:'backwards'}));
   el.querySelectorAll('[data-dust]').forEach(n=>move(n,light?0:el===figs[0]?24:-26,0,light?360:640,0));
   if(!light)el.querySelectorAll('[data-build]').forEach((n,i)=>move(n,el===figs[1]?(i?-16:16):0,el===figs[1]?0:8,560,110+i*90));
   running.set(el,jobs);
   Promise.allSettled(jobs.map(a=>a.finished)).then(()=>{if(running.get(el)===jobs)running.delete(el)});
  }
  function sync(){figs.forEach(stop);mode.disabled=!!restricted();button.disabled=mode.disabled||mode.value==='static'}
  let io;
  function observe(){io?.disconnect();visible.clear();figs.forEach(stop);io=new IntersectionObserver(entries=>entries.forEach(({target,intersectionRatio})=>{
   if(intersectionRatio>=.45){visible.add(target);if(!seen.has(target))play(target)}
   else{visible.delete(target);stop(target)}
  }),{threshold:[0,.45],rootMargin:mobile.matches?`0px 0px -${Math.round(innerHeight*.34)}px 0px`:"0px"});figs.forEach(el=>io.observe(el))}
  on(mobile,"change",observe);on(window,"orientationchange",observe);
  function replay(){sync();visible.forEach(play)}
  on(button,'click',replay);on(mode,'change',replay);on(reduce,'change',sync);if(setting)on(setting,'change',sync);
  on(document,'visibilitychange',sync);on(window,'pagehide',sync);
  const destroy=()=>{sync();ctl.abort();io.disconnect();instances.delete(root)};
  mode.parentElement.hidden=button.hidden=false;instances.set(root,destroy);sync();observe();return destroy;
 }
 window.sprServiceArt={mount,unmount:root=>instances.get(root)?.()};
 document.querySelectorAll('.spr-service-overview').forEach(mount);
})();
