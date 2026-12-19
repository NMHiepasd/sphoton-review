(()=>{
 const registry=new WeakMap();
 function mount(root){
  if(registry.has(root))return registry.get(root);
  const ctl=new AbortController(),on=(e,t,fn)=>e.addEventListener(t,fn,{signal:ctl.signal});
  const rows=[...root.querySelectorAll('.spr-core-row')],tools=root.querySelector('.spr-core-tools'),level=tools.querySelector('select'),replay=tools.querySelector('[data-replay]'),mobile=matchMedia('(max-width:800px)'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const figures=new Map(rows.map(r=>[r,r.querySelector('figure')]));
  const stage=document.createElement('div');stage.className='spr-core-stage';root.querySelector('.spr-core-body').append(stage);
  function layout(){for(const [r,f] of figures)(mobile.matches?r:stage).append(f)}
  layout();
  const fig=row=>figures.get(row),btn=row=>row.querySelector('h3 button');
  let current=null,visible=false,pending=true,anims=[];
  const stop=()=>{anims.forEach(a=>a.cancel());anims=[]};
  const sync=()=>{level.disabled=reduced.matches;replay.disabled=!current||level.value==='static'||reduced.matches||!!current?.hasAttribute('data-failed')};
  function play(){
   stop();if(!current||!visible||document.hidden||replay.disabled)return;
   const f=fig(current),img=f.querySelector('img');
   if(img&&(!img.complete||!img.naturalWidth))return;
   pending=false;
   const flash=(n,delay,duration)=>anims.push(n.animate([{opacity:0},{opacity:1,offset:.4},{opacity:0}],{duration,delay}));
   const erp=!img;
   f.querySelectorAll('.spr-erp-signal').forEach((n,i)=>flash(n,erp?i*200:[0,0,660][i],erp?200:340));
   if(level.value==='full')f.querySelectorAll('.spr-erp-wire').forEach((n,i)=>flash(n,erp?i*200+120:300,erp?160:400));
  }
  const observer=new IntersectionObserver(entries=>{for(const e of entries){
   if(!current||e.target!==fig(current))continue;
   visible=e.isIntersecting&&e.intersectionRatio>=.35;if(!visible)stop();else if(pending)play()
  }},{threshold:[0,.35]});
  function choose(row,keep=false){
   if(row&&row===current){pending=true;play();return}
   const anchor=keep&&row&&current&&mobile.matches&&rows.indexOf(current)<rows.indexOf(row)?btn(row):null;
   const top=anchor?.getBoundingClientRect().top;
   observer.disconnect();stop();current=row;visible=false;pending=true;
   for(const r of rows){
    r.toggleAttribute('data-active',r===row);fig(r).hidden=r!==row;
    btn(r).setAttribute('aria-expanded',String(r===row))
   }
   sync();
   if(row){
    const f=fig(row),image=f.querySelector('img');
    if(image&&!image.hasAttribute('src'))image.src=image.dataset.src;
    observer.observe(f)
   }
   if(anchor){const dy=anchor.getBoundingClientRect().top-top;if(Math.abs(dy)>1)window.scrollBy({top:dy,behavior:'instant'})}
  }
  for(const row of rows){
   const b=btn(row),image=fig(row).querySelector('img');
   const logo=b.querySelector('img'),fallback=()=>{if(logo.parentNode)logo.replaceWith(document.createTextNode(logo.alt))};
   if(logo){on(logo,'error',fallback);if(logo.complete&&!logo.naturalWidth)fallback()}
   b.disabled=false;
   on(b,'click',()=>choose(mobile.matches&&row===current?null:row,true));
   if(image){
    const fail=()=>{row.setAttribute('data-failed','');image.hidden=true;fig(row).querySelector('svg').setAttribute('hidden','');fig(row).querySelector('small').hidden=false;if(current===row){stop();sync()}};
    on(image,'error',fail);on(image,'load',()=>{if(current===row&&pending)play()});
    if(image.hasAttribute('src')&&image.complete&&!image.naturalWidth)fail()
   }
  }
  on(tools.querySelector('[data-first]'),'click',()=>choose(rows[0]));
  on(tools.querySelector('[data-close]'),'click',()=>choose(null));
  on(replay,'click',()=>{pending=true;play()});
  on(level,'change',()=>{sync();pending=true;play()});
  on(reduced,'change',()=>{stop();sync()});
  on(document,'visibilitychange',()=>{if(document.hidden)stop()});
  on(mobile,'change',()=>{layout();if(!mobile.matches&&!current)choose(rows[0])});
  const original=tools.querySelector('[data-original]');
  for(const card of rows){
   on(card,'click',event=>{
    if(mobile.matches||original.checked||event.target.closest('a,button')||window.getSelection()?.toString())return;
    choose(card);
   });
  }
  tools.hidden=false;choose(rows.find(r=>'#'+r.id===location.hash)||rows[0]);
  const dispose=()=>{observer.disconnect();stop();ctl.abort();registry.delete(root);for(const [r,f] of figures)r.append(f);stage.remove();tools.hidden=true;rows.forEach((r,i)=>{btn(r).disabled=true;btn(r).removeAttribute('aria-expanded');r.toggleAttribute('data-active',!i);fig(r).hidden=!!i})};
  registry.set(root,dispose);return dispose
 }
 window.sprH13={mount};document.querySelectorAll('[data-core]').forEach(mount)
})();