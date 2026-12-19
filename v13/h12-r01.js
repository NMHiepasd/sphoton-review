(()=>{const instances=new WeakMap();
function mount(el){
 if(instances.has(el))return instances.get(el);
 const ctrl=new AbortController(),on=(e,t,f)=>e.addEventListener(t,f,{signal:ctrl.signal}),box=el.querySelector('.spr-erp-actions'),button=box.querySelector('button'),level=box.querySelector('select'),hint=box.querySelector('small'),reduce=matchMedia('(prefers-reduced-motion: reduce)'),fig=el.querySelector('figure');
 let active=false,played=false,animations=[];
 const stop=()=>{animations.forEach(a=>a.cancel());animations=[]};
 function play(){
 stop();if(button.disabled||document.hidden||!active)return;
 played=true;
 const flash=(node,delay,duration)=>animations.push(node.animate([{opacity:0},{opacity:1,offset:.4},{opacity:0}],{duration,delay}));
 el.querySelectorAll('.spr-erp-signal').forEach((n,i)=>flash(n,i*200,200));
 if(level.value==='full')el.querySelectorAll('.spr-erp-wire').forEach((n,i)=>flash(n,i*200+120,160));
 }
 function sync(){stop();hint.hidden=!reduce.matches;level.disabled=reduce.matches;button.disabled=reduce.matches||level.value==='static';}
 const io=new IntersectionObserver(([e])=>{active=e.isIntersecting&&e.intersectionRatio>=.35;if(!active)stop();else if(!played)play()},{threshold:[0,.35]});
 on(button,'click',()=>{if(!active){played=false;fig.scrollIntoView({block:'center',behavior:'instant'})}else play()});
 on(level,'change',()=>{sync();play()});on(reduce,'change',sync);on(document,'visibilitychange',()=>{if(document.hidden)stop()});
 sync();box.hidden=false;io.observe(fig);
 const dispose=()=>{io.disconnect();ctrl.abort();stop();box.hidden=true;instances.delete(el)};
 instances.set(el,dispose);return dispose
}
window.sprH12={mount};document.querySelectorAll('[data-erp]').forEach(mount)})();