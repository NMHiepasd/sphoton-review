(() => {
    'use strict';
    const selector = '.spr-road-ai[data-ai3]';
    const live = new Map();
    function mount(section) {
        if (live.has(section)) return;
        const fig = section.querySelector('figure');
        const items = Array.from(section.querySelectorAll('li'));
        if (!fig || items.length !== 3 || !window.IntersectionObserver ||
            !window.ResizeObserver || !Element.prototype.animate) return;
        const abort = new AbortController();
        const on = (target, name, fn) => target.addEventListener(name, fn, {signal:abort.signal});
        const reduce = matchMedia('(prefers-reduced-motion: reduce)');
        const small = matchMedia('(max-width: 1024px), (pointer: coarse)');
        const leads=section.querySelector('.spr-ai-leads');
        const main=leads.parentElement;
        function connect(){
            const base=main.getBoundingClientRect(),box=fig.getBoundingClientRect();
            const narrow=matchMedia('(max-width:959px)').matches;
            const rects=items.map(li=>li.querySelector('span').getBoundingClientRect());
            const right=items[0].getBoundingClientRect().right-base.left;
            const pt=n=>Math.round(n*10)/10;
            [...leads.children].forEach((group,i)=>{
                const row=rects[i];
                let x=right+14,y=pt(row.top-base.top+row.height/2);
                const xx=pt(box.left-base.left+box.width*[55/660,28/660,55/660][i]), yy=pt(box.top-base.top+box.height*[171,240,309][i]/480);
                let path;
                if(narrow){
                    x=pt(row.left-base.left+row.width/2);
                    y=pt(row.bottom-base.top);
                    const end=pt(box.top-base.top+box.height*69/480);
                    const tx=pt(box.left-base.left+box.width*.5);
                    path=i<2?'M'+x+' '+y+'V'+pt(rects[i+1].top-base.top):
                        'M'+x+' '+y+'V'+(end-34)+'l16 16H'+(tx-18)+'l18 18';
                }else{
                    const bend=pt(Math.min(Math.abs(yy-y),(xx-x)*.86)),mid=pt(x+(xx-x-bend)*.45);
                    path='M'+x+' '+y+'H'+mid+'L'+(mid+bend)+' '+(y+Math.sign(yy-y)*bend)+'L'+xx+' '+yy;
                }
                group.firstElementChild.setAttribute('d',path);
                group.lastElementChild.setAttribute('cx',x);
                group.lastElementChild.setAttribute('cy',y);
            });
        }

        const layer = document.createElement('div');
        layer.className = 'spr-ai-light';
        layer.setAttribute('aria-hidden','true');
        const buttons = [], points = [];
        let io,ro,mo,manual=false,cycle=0,visible=false,auto=false,timer,level,step=3,width;
        function stop() {
            ++cycle;
            clearTimeout(timer);
            auto=false;
            for (const {dot} of points) dot.getAnimations().forEach(a=>a.cancel());
        }
        function destroy() {
            stop();
            abort.abort();
            io?.disconnect(); ro?.disconnect(); mo?.disconnect();
            layer.remove();
            buttons.forEach(b=>b.remove());
            delete section.dataset.level;
            delete section.dataset.phase;
            live.delete(section);
        }
        const hidden = () => document.hidden || document.body.classList.contains('spr-locked') ||
            !!document.querySelector('dialog[open],.spr-toggle[aria-expanded=true]');
        function mode() {
            return reduce.matches || document.body.matches('.spr-reduced,[data-spr-static]') ||
                navigator.connection?.saveData ? 'static' :
                small.matches || navigator.hardwareConcurrency<=2 ? 'light' : 'full';
        }
        function show(next, move=false) {
            const motions=[];
            step=next;
            section.dataset.phase=next;
            buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i+1===next)));
            let w=layer.clientWidth,h=layer.clientHeight;
            for (const {dot,route,extra} of points) {
                if (extra && level!=='full') continue;
                const pos=([x,y])=>'translate3d('+(x*w/660)+'px,'+(y*h/480)+'px,0)';
                const path=route.slice((next-1)*2,next*2+1).map(pos);
                dot.style.transform=path[2];
                if (move && visible && level!=='static' && !hidden()) {
                    const anim=dot.animate(path.map((transform,i)=>({transform,opacity:[.18,1,.95][i]})),
                        {duration:level==='light'?510:600,easing:'ease-in-out'});
                    if (auto && next===3) motions.push(anim.finished);
                    anim.onfinish=()=>anim.cancel();
                }
            }
            return motions;
        }
        function settle() {
            const end=auto;
            stop();
            level=mode();
            section.dataset.level=level;
            show(end?3:step);
        }
        function sync() {
            if (level!==mode() || hidden() || !visible) settle();
            if (auto || manual || !visible || hidden()) return;
            if (level==='static') return;
            auto=true;
            const token=++cycle;
            function run(n) {
                if (!auto || hidden() || !visible || mode()!==level) return settle();
                try {
                    const motions=show(n,true);
                    if (n<3) timer=setTimeout(()=>run(n+1),720);
                    else {
                        // Start the pause only after the last point has arrived.
                        Promise.all(motions).then(()=>{
                            if (token===cycle) timer=setTimeout(()=>run(1),2000);
                        },()=>{ if (token===cycle) settle(); });
                    }
                } catch { destroy(); }
            }
            run(1);
        }
        try {
            // Local coordinates from the 660 × 480 circuit. Each path is mirrored in four quadrants.
            for (const x of [-1,1]) for (const y of [-1,1]) {
                [
                    [[612,370],[585,344],[566,341],[508,309],[467,309],[416,281],[383,270]],
                    [[580,410],[563,386],[527,373],[454,333],[423,333],[372,305],[354,290]],
                    [[638,286],[625,293],[605,309],[562,285],[511,285],[460,257],[418,251]]
                ].forEach((path,i)=>{
                    const dot=document.createElement('i');
                    if (i===1) dot.className='spr-ai-extra';
                    layer.append(dot);
                    points.push({dot,extra:i===1,route:path.map(([u,v],n)=>[330+x*(u-330),n===6 && y<0 ? 136+(u-330)*.55 : 240+y*(v-240)])});
                });
            }
            items.forEach((li,i)=>{
                const button=document.createElement('button');
                button.type='button';
                button.className='spr-ai-pick';
                button.setAttribute('aria-label',(i+1)+'. '+li.querySelector('h3').textContent);
                button.setAttribute('aria-controls',fig.id);
                on(button,'click',()=>{
                    manual=true; stop();
                    try { show(i+1,true); } catch { destroy(); }
                });
                buttons.push(button);
                li.append(button);
            });
            fig.append(layer);
            settle();
            io=new IntersectionObserver(entries=>{
                const entry=entries[entries.length-1];
                if (!entry.isIntersecting) manual=false;
                visible=entry.isIntersecting && entry.intersectionRatio>=.25;
                sync();
            },{threshold:[0,.001,.25]});
            ro=new ResizeObserver(()=>{
                connect();
                if(width!==undefined && width!==layer.clientWidth) { settle(); sync(); }
                width=layer.clientWidth;
                if(!auto) show(step);
            });
            mo=new MutationObserver(sync);
            mo.observe(document.body,{attributes:true,attributeFilter:['class','data-spr-static']});
            document.querySelectorAll('.spr-toggle').forEach(el=>mo.observe(el,{attributes:true,attributeFilter:['aria-expanded']}));
            document.querySelectorAll('dialog').forEach(el=>mo.observe(el,{attributes:true,attributeFilter:['open']}));
            on(document,'visibilitychange',sync);
            on(reduce,'change',sync);
            on(small,'change',sync);
            on(document,'spr:motion-refresh',sync);
            if(navigator.connection) on(navigator.connection,'change',sync);
            ro.observe(main);items.forEach(li=>ro.observe(li));ro.observe(layer); io.observe(fig);
            live.set(section,destroy);
        } catch { destroy(); }
    }
    const init=()=>document.querySelectorAll(selector).forEach(mount);
    // A host can refresh a changed section or dispose it before removal.
    document.addEventListener('spr:ai-dispose', e=>{
        for (const [node,end] of live) if (e.target.contains(node)) end();
    });
    document.addEventListener('spr:ai-refresh', e=>{
        for (const [node,end] of live) {
            if (!node.isConnected || e.target.contains(node)) end();
        }
        init();
    });
    window.addEventListener('pagehide',()=>{for (const end of live.values()) end()});
    window.addEventListener('pageshow',init);
    init();
})();

(()=>{
 const registry=new WeakMap();
 function mount(root){
  if(registry.has(root))return registry.get(root);
  if(!window.IntersectionObserver||!window.MutationObserver||!Element.prototype.animate)return;
  const ctl=new AbortController(),on=(e,t,fn)=>e.addEventListener(t,fn,{signal:ctl.signal});
  const rows=[...root.querySelectorAll('.spr-core-row')],mobile=matchMedia('(max-width:800px)'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const figures=new Map(rows.map(r=>[r,r.querySelector('figure')]));
  const stage=document.createElement('div');stage.className='spr-core-stage';root.querySelector('.spr-core-body').append(stage);
  function layout(){for(const [r,f] of figures)(mobile.matches?r:stage).append(f)}
  layout();
  const fig=row=>figures.get(row),btn=row=>row.querySelector('h3 button');
  const controls=root.querySelector('[data-h18]');
  const toggle=controls.querySelector('button');
  const ai=document.querySelector('[data-ai3] figure');
  const menu=document.querySelector('.spr-toggle');
  let current=null,visible=false,aiVisible=false,playing=false,done=false,paused=false;
  let generation=0,timer=null,anims=[];
  const off=()=>reduced.matches||document.body.matches('.spr-reduced,[data-spr-static]')||navigator.connection?.saveData;
  const blocked=()=>document.hidden||document.querySelector('[data-svc-playing]')||document.body.matches('.spr-locked')||
   !!document.querySelector('dialog[open],.spr-toggle[aria-expanded=true]');
  
  function stop(){
   generation++;clearTimeout(timer);timer=null;playing=false;
   anims.forEach(a=>a.cancel());anims=[];
  }
  function allowed(){
   return current&&visible&&!paused&&!off()&&!blocked()&&!current.hasAttribute('data-failed')
    &&!aiVisible;
  }
  function sync(){
   toggle.disabled=!!off();
   if(!allowed()){stop();return}
   if(!playing&&timer===null)play();
  }
  function play(){
   if(!allowed())return;
   const f=fig(current),img=f.querySelector('img');
   if(img&&(!img.complete||!img.naturalWidth))return;
       const token=++generation,erp=!img;
    playing=true;
    function light(n,i,wire){
     const delay=erp?i*760+(wire?380:0):wire?1070:i===2?2790:0;
     const duration=4500-delay,width='7.5';
     const at=(ms,opacity)=>({offset:ms/duration,opacity,easing:'ease-in-out'});
     const keys=[at(0,0),at(erp?340:550,1),at(erp?630:850,.74),
       at(duration-800,.74),at(duration-530,1),at(duration,0)];
     if(n.getAttribute('stroke-width')!==width)n.setAttribute('stroke-width',width);
     anims.push(n.animate(keys,{duration,delay,easing:'linear'}));
    }
    f.querySelectorAll('.spr-erp-signal').forEach((n,i)=>light(n,i,false));
    f.querySelectorAll('.spr-erp-wire').forEach((n,i)=>light(n,i,true));
    Promise.all(anims.map(a=>a.finished)).then(()=>{
     if(generation!==token)return;
     playing=false;anims=[];
     if(allowed())timer=setTimeout(()=>{timer=null;sync()},3000);
    },()=>{if(token===generation)stop()});
  }
  function restart(){stop();done=false;sync()}
  function updateButton(){
   toggle.textContent=paused?toggle.dataset.start:toggle.dataset.pause;
  }
  function check(entries){
   for(const e of entries){
    if(ai&&e.target===ai)aiVisible=e.isIntersecting&&e.intersectionRatio>=.25;
    else if(current&&e.target===fig(current))visible=e.isIntersecting&&e.intersectionRatio>=.5;
   }
   sync();
  }
  const observer=new IntersectionObserver(check,{threshold:[0,.25,.35,.5]});
  function observe(){
   observer.disconnect();visible=false;aiVisible=false;
   if(ai)observer.observe(ai);
   if(current)observer.observe(fig(current));
  }
  const watch=new MutationObserver(sync);
  watch.observe(document.body,{attributes:true,attributeFilter:['class','data-spr-static']});
  if(menu)watch.observe(menu,{attributes:true,attributeFilter:['aria-expanded']});
  document.querySelectorAll('dialog').forEach(el=>watch.observe(el,{attributes:true,attributeFilter:['open']}));
  on(document,'spr:service-state',sync);
  on(toggle,'click',()=>{paused=!paused;updateButton();sync()});
  on(reduced,'change',sync);on(document,'visibilitychange',sync);
  on(document,'spr:motion-refresh',sync);on(window,'pagehide',stop);on(window,'pageshow',sync);
  if(navigator.connection)on(navigator.connection,'change',sync);
  on(mobile,'change',()=>{stop();layout();if(!mobile.matches&&!current)choose(rows[0]);else observe()});
  controls.hidden=false;updateButton();sync();

  function choose(row,keep=false){
   if(row&&row===current){restart();return}
   const anchor=keep&&row&&current&&mobile.matches&&rows.indexOf(current)<rows.indexOf(row)?btn(row):null;
   const top=anchor?.getBoundingClientRect().top;
   observer.disconnect();stop();current=row;visible=false;done=false;
   for(const r of rows){
    r.toggleAttribute('data-active',r===row);fig(r).hidden=r!==row;
    btn(r).setAttribute('aria-expanded',String(r===row))
   }
   ;
   if(row){
    const f=fig(row),image=f.querySelector('img');
    if(image&&!image.hasAttribute('src'))image.src=image.dataset.src;
    observe()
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
    const fail=()=>{row.setAttribute('data-failed','');image.hidden=true;fig(row).querySelector('svg').setAttribute('hidden','');fig(row).querySelector('small').hidden=false;if(current===row){stop();}};
    on(image,'error',fail);on(image,'load',()=>{if(current===row)sync()});
    if(image.hasAttribute('src')&&image.complete&&!image.naturalWidth)fail()
   }
  }
  for(const card of rows){
   on(card,'click',event=>{
    if(mobile.matches||event.target.closest('a,button')||window.getSelection()?.toString())return;
    choose(card);
   });
  }
  choose(rows.find(r=>'#'+r.id===location.hash)||rows[0]);
  const dispose=()=>{watch.disconnect();observer.disconnect();controls.hidden=true;stop();ctl.abort();registry.delete(root);for(const [r,f] of figures)r.append(f);stage.remove();rows.forEach((r,i)=>{btn(r).disabled=true;btn(r).removeAttribute('aria-expanded');r.toggleAttribute('data-active',!i);fig(r).hidden=!!i})};
  registry.set(root,dispose);return dispose
 }
 window.sprH13={mount};document.querySelectorAll('[data-core]').forEach(mount)
})();
(()=>{
 const instances=new WeakMap();
 function mount(root){
  if(instances.has(root))return instances.get(root);
  if(!window.IntersectionObserver||!window.MutationObserver||!Element.prototype.animate)return;
  const figs=[...root.querySelectorAll('.spr-service-overview__item > svg')];
  const mobile=matchMedia('(max-width:849px)'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
  const ctl=new AbortController(),on=(el,t,fn)=>el?.addEventListener(t,fn,{signal:ctl.signal});
  const seen=new Set(),visible=new Set(),active=new Map();
  let timer=null,observer,disposed=false;
  const blocked=()=>document.hidden||reduce.matches||navigator.connection?.saveData||
   document.body.matches('.spr-reduced,.spr-locked,[data-spr-static]')||
   document.querySelector('dialog[open],.spr-toggle[aria-expanded=true]');

   const layers=new Map();
   const duration=()=>1600;
   function node(name,attrs={}){
    const n=document.createElementNS('http://www.w3.org/2000/svg',name);
    for(const [key,v] of Object.entries(attrs))n.setAttribute(key,v);
    return n;
   }
   function finish(el){
    const l=layers.get(el);if(!l)return;
    l.parts.forEach(g=>g.replaceWith(...g.childNodes));
    l.cloud.remove();layers.delete(el);
   }
   function stage(el){
    if(layers.has(el)||blocked()||seen.has(el))return;
    const id=figs.indexOf(el),parts=[],cloud=node('g',{'data-photons':'',stroke:'none'});
    const stops=[[6,7,8],[5,7,8,9],[2,4,5,6]][id],children=[...el.children];
    if(!stops||children.length!==stops[stops.length-1]){seen.add(el);return}
    let start=0;
    for(const end of stops){
     const g=node('g',{opacity:0,'data-layer':parts.length});
     el.insertBefore(g,children[start]);g.append(...children.slice(start,end));parts.push(g);start=end;
    }
    
    for(let j=0;j<4;j++){
     const packet=node('g',{opacity:0,'data-packet':j});
     for(let q=0;q<(mobile.matches?6:10);q++){
      const t=q*2.4+j*1.57+id*.3,r=5+q*4.3;
      const x=Math.cos(t)*r,y=Math.sin(t)*r*.58;
      packet.append(node('circle',{cx:(160+x).toFixed(1),cy:(95+y-x*.29).toFixed(1),
       r:q===0?3.1:q%3===1?1.9:1.25,class:(q+j)%4?'sun':'ink',opacity:q>5 ? .7:1}));
     }
     cloud.append(packet);
    }
    el.append(cloud);layers.set(el,{parts,cloud});
   }
   function converge(el,jobs){
    const l=layers.get(el);if(!l)return;
    const id=figs.indexOf(el),ms=duration();
    const pose=(x,y,s,opacity,offset)=>({opacity,offset,transform:'translate('+(160+x-s*160)+'px,'+(95+y-s*95)+'px) scale('+s+')'});
    const animate=(n,keys)=>jobs.push(n.animate(keys,{duration:ms,easing:'linear',fill:'both'}));
    const corners=[[-106,-46],[103,-49],[106,43],[-102,45]];
    const targets=[[[-94,-60],[94,-60],[94,56],[-94,56]],[[-36,-63],[40,-58],[67,42],[-70,-14]],[[-108,0],[-42,-6],[64,44],[65,-40]]][id];
    [...l.cloud.children].forEach((g,j)=>{
     const [x,y]=corners[j],[tx,ty]=targets[j];
     animate(g,[pose(x,y,.78,0,0),
      pose(x*.86,y*.86,.89,1,.17),pose(x*.24,y*.24,.64,1,.37+j*.018),
      pose(tx*.67,ty*.67,.69,1,.57+j*.017),pose(tx,ty,.49,.85,.72+j*.02),
      pose(tx*1.06,ty*1.06,.4,0,.94+j*.015),pose(tx,ty,.4,0,1)]);
    });
    l.parts.forEach((g,j)=>{
     const at=[.34,.49,.61,.69][j],x=id===1&&j>=2?(j===2?22:-22):id===2?-15:0;
     animate(g,[pose(x,7,.91,0,0),pose(x,7,.91,0,at),pose(x*.2,2,.98,.87,at+.16),pose(0,0,1,1,at+.30),pose(0,0,1,1,1)]);
    });
   }
   let lastY=scrollY,lastT=performance.now();
   on(window,'scroll',()=>{
    const now=performance.now(),dy=Math.abs(scrollY-lastY),dt=now-lastT;
    lastY=scrollY;lastT=now;
    if(!visible.size||dy<54||(dy<innerHeight*.85&&dy/Math.max(dt,16)<2.5))return;
    for(const f of figs){seen.add(f);stop(f)}
    clearTimeout(timer);timer=null;notify();
   });
  function notify(){
   if(root.hasAttribute('data-svc-playing')===!!active.size)return;
   root.toggleAttribute('data-svc-playing',!!active.size);
   document.dispatchEvent(new Event('spr:service-state'));
  }
  function stop(el){
   const jobs=active.get(el);
   active.delete(el);jobs?.forEach(a=>a.cancel());finish(el);
  }
  function clear(){
   clearTimeout(timer);timer=null;figs.forEach(stop);notify();
  }
  function show(el){
   seen.add(el);
   const jobs=[];
   if(layers.has(el))converge(el,jobs);else return;
   active.set(el,jobs);notify();
   Promise.allSettled(jobs.map(a=>a.finished)).then(()=>{
    if(active.get(el)!==jobs)return;
    active.delete(el);finish(el);sync();
   });
  }
  function sync(){
   if(disposed)return;

   if(blocked()){clear();return}
   for(const f of visible)stage(f);
   const next=figs.find(el=>visible.has(el)&&!seen.has(el));
   if(next&&timer===null&&active.size<(mobile.matches?1:2)){
    show(next);
    if(!mobile.matches){
     // Anchor the hand-off to the first rendered frame, even on cold navigation.
     const jobs=active.get(next),clock=jobs[0];
     const release=()=>{timer=null;sync()};
     const gap=duration()*.67;
     timer=setTimeout(release,duration());
     clock.ready.then(()=>{
      if(active.get(next)!==jobs||disposed||mobile.matches)return;
      clearTimeout(timer);
      timer=setTimeout(release,Math.max(0,gap-(clock.currentTime||0)));
     },()=>{});
    }
   }
   notify();
  }
  function observe(){
   observer?.disconnect();visible.clear();clear();figs.forEach(stage);
   const threshold=mobile.matches ? .6:.45;
   observer=new IntersectionObserver((entries,source)=>{
    if(source!==observer||disposed)return;
    for(const {target,intersectionRatio,boundingClientRect} of entries){
     if(boundingClientRect.bottom<=0){seen.add(target);visible.delete(target);stop(target);continue}
     if(intersectionRatio>=threshold)visible.add(target);
     else if(visible.delete(target)){seen.add(target);stop(target)}
    }
    if(!visible.size){clearTimeout(timer);timer=null}
    sync();
   },{threshold:[0,threshold]});
   figs.forEach(el=>observer.observe(el));
  }
  const watch=new MutationObserver(sync);
  watch.observe(document.body,{attributes:true,attributeFilter:['class','data-spr-static']});
  document.querySelectorAll('dialog,.spr-toggle').forEach(el=>watch.observe(el,{attributes:true,attributeFilter:['open','aria-expanded']}));
  on(mobile,'change',observe);on(reduce,'change',sync);on(navigator.connection,'change',sync);
  on(document,'visibilitychange',sync);on(document,'spr:motion-refresh',sync);
  on(window,'pagehide',clear);on(window,'pageshow',sync);
  function destroy(){disposed=true;ctl.abort();watch.disconnect();observer.disconnect();clear();instances.delete(root)}
  instances.set(root,destroy);observe();return destroy;
 }
 window.sprServiceArt={mount,unmount:root=>instances.get(root)?.()};
 document.querySelectorAll('.spr-service-overview').forEach(mount);
})();

(() => {
    if (window.sprH16 && typeof window.sprH16.destroy === 'function') {
        window.sprH16.destroy();
    }
    const instances = new Map();
    const globalCtrl = new AbortController();
    const reducedMq = typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : { matches: false, addEventListener() {} };
    const narrowMq = typeof window.matchMedia === 'function'
        ? window.matchMedia('(max-width: 959px)')
        : { matches: false };

    function isStatic(sec) {
        const root = sec.closest('.spr-root') || document.body;
        return reducedMq.matches
            || root.classList.contains('spr-reduced')
            || root.hasAttribute('data-spr-static')
            || root.classList.contains('spr-drawer-open')
            || root.classList.contains('spr-locked')
            || document.hidden
            || Boolean(navigator.connection?.saveData);
    }

    function mount(sec) {
        if (!sec || !(sec instanceof Element)) return null;
        if (instances.has(sec)) dispose(sec);

        const ctrl = new AbortController();
        const sig = { signal: ctrl.signal };
        let timer = 0;
        let io = null;
        let played = sec.dataset.h16Played === '1';

        function indexSteps() {
            const items = sec.querySelectorAll('.spr-h16-steps > li');
            items.forEach((li, i) => li.style.setProperty('--spr-h16-i', String(i)));
            return items.length;
        }
        const count = indexSteps();

        function finish() {
            if (timer) { clearTimeout(timer); timer = 0; }
            played = true;
            sec.dataset.h16Played = '1';
            sec.dataset.h16Play = 'done';
            if (io) { io.disconnect(); io = null; }
        }

        function trigger() {
            if (played) return;
            if (isStatic(sec)) { finish(); return; }
            const n = indexSteps();
            played = true;
            sec.dataset.h16Played = '1';
            sec.dataset.h16Play = 'run';
            const stepMs = narrowMq.matches ? 580 : 720;
            timer = setTimeout(finish, Math.max(2200, n * stepMs + 260));
        }

        if (played || isStatic(sec) || typeof window.IntersectionObserver !== 'function') {
            finish();
        } else {
            sec.dataset.h16Play = 'armed';
            io = new IntersectionObserver(entries => {
                for (const e of entries) {
                    if (e.target !== sec) continue;
                    if (sec.dataset.h16Play === 'armed' && e.isIntersecting && e.intersectionRatio >= 0.25) {
                        trigger();
                    } else if (sec.dataset.h16Play === 'run' && !e.isIntersecting) {
                        finish();
                    }
                }
            }, { threshold: [0, 0.25] });
            io.observe(sec);
            document.addEventListener('visibilitychange', () => {
                if (document.hidden && sec.dataset.h16Play === 'run') finish();
            }, sig);
            reducedMq.addEventListener('change', () => {
                if (reducedMq.matches) finish();
            }, sig);
            const root = sec.closest('.spr-root');
            if (root) {
                root.addEventListener('change', ev => {
                    if (ev.target?.matches?.('[data-spr-reduce]') && ev.target.checked) finish();
                }, sig);
            }
        }

        const inst = {
            sec,
            count,
            dispose() {
                ctrl.abort();
                if (timer) { clearTimeout(timer); timer = 0; }
                if (io) { io.disconnect(); io = null; }
                instances.delete(sec);
            }
        };
        instances.set(sec, inst);
        return inst;
    }

    function dispose(sec) { instances.get(sec)?.dispose(); }
    function refresh() {
        const list = [...document.querySelectorAll('.spr-h16-coop')];
        for (const old of [...instances.keys()]) {
            if (!list.includes(old)) dispose(old);
        }
        list.forEach(mount);
        return instances.size;
    }
    function destroy() {
        globalCtrl.abort();
        for (const inst of [...instances.values()]) inst.dispose();
    }

    document.addEventListener('spr:motion-refresh', refresh, { signal: globalCtrl.signal });
    window.sprH16 = { version: 'v1.3-H16-r02', mount, dispose, refresh, destroy };
    refresh();
})();
(()=>{
 const items=new Map(),reduce=matchMedia('(prefers-reduced-motion:reduce)');
 function mount(root){
  if(items.has(root))return items.get(root);
  const picker=root.querySelector("[data-origin-layout]");
  const wave=root.querySelector('.spr-h21-wave'),select=root.querySelector('[data-wave-mode]'),btn=root.querySelector('[data-wave-pause]');
  if(!picker||!wave||!select||!btn||!window.IntersectionObserver||!window.MutationObserver||!wave.animate)return;
  const ctl=new AbortController(),on=(e,k,f)=>e?.addEventListener(k,f,{signal:ctl.signal});
  const steps=document.querySelector('.spr-h16-coop');
  let ready=false,paused=false,played=false,jobs=[],timer=0,disposed=false;
  const io=new IntersectionObserver(entries=>{
   ready=entries[entries.length-1].intersectionRatio>=.55;sync()
  },{threshold:[0,.55]});
  const watch=new MutationObserver(sync);
  function stop(){
   clearTimeout(timer);timer=0;
   jobs.forEach(a=>a.cancel());jobs=[]
  }
  function dispose(){
   disposed=true;stop();io.disconnect();watch.disconnect();ctl.abort();items.delete(root);picker.parentElement.parentElement.hidden=true;select.hidden=btn.hidden=true
  }
  function blocked(){
   return root.dataset.layout!=='r02'||document.hidden||reduce.matches||navigator.connection?.saveData||paused||!ready||
    root.closest('.spr-locked,.spr-reduced,[data-spr-static]')||
    document.querySelector('dialog[open],.spr-toggle[aria-expanded=true]')||steps?.dataset.h16Play==='run'
  }
  function start(){
   timer=0;
   if(disposed||blocked()||jobs.length)return;
   if(select.value==='r01'){
    if(played)return;
    played=true;
    jobs.push(wave.animate([{opacity:.55,transform:'translateX(-4%) scaleY(.72)'},{opacity:1,transform:'translateX(1%) scaleY(1.06)',offset:.64},{opacity:1,transform:'none'}],{duration:1750,easing:'cubic-bezier(.2,.65,.28,1)'}));
    return
   }
   const cycle=(el,keyframes,duration,delay)=>jobs.push(el.animate(keyframes,{duration,delay,iterations:Infinity,direction:'alternate',easing:'ease-in-out'}));
   cycle(wave.children[0],[{transform:'translate(-.6%,1.4%) scaleY(.978)',opacity:.84},{transform:'translate(.6%,-1.4%) scaleY(1.022)',opacity:1}],4750,-950);
   cycle(wave.children[1],[{transform:'translate(.5%,1.5%) rotate(180deg) scaleY(1.025)',opacity:.87},{transform:'translate(-.5%,-1.5%) rotate(180deg) scaleY(.975)',opacity:1}],5750,-5800);
   for(let j=0;j<2;j++){
    const sign=j?-1:1;
    cycle(wave.children[2+j],[{opacity:.43,transform:'translate(0,0)'},{opacity:1,transform:'translate('+sign*1.3+'%,'+sign*-1.7+'%)'},{opacity:.62,transform:'translate('+sign*2.1+'%,'+sign*.5+'%)'}],j?5650:4050,j?-2300:-400)
   }
  }
  function sync(){
   if(disposed)return;
   const base=select.value==='r01';
   wave.classList.toggle('spr-h21-energy',!base);
   btn.hidden=base;btn.disabled=!!(reduce.matches||navigator.connection?.saveData||root.closest('.spr-reduced,[data-spr-static]'));
   if(blocked()){stop();return}
   if(!jobs.length&&!timer&&(!base||!played))timer=setTimeout(start,base?0:160)
  }
  function update(){btn.textContent=paused?btn.dataset.resume:btn.dataset.pause;sync()}
  on(select,'change',()=>{stop();played=false;paused=false;update()});
  on(btn,'click',()=>{paused=!paused;update()});
  if(steps)watch.observe(steps,{attributes:true,attributeFilter:['data-h16-play']});
  watch.observe(document.body,{attributes:true,attributeFilter:['class','data-spr-static']});
  document.querySelectorAll('dialog,.spr-toggle').forEach(n=>watch.observe(n,{attributes:true,attributeFilter:['open','aria-expanded']}));
  on(root,'spr:wave-refresh',sync);on(document,'visibilitychange',sync);on(window,'pagehide',stop);on(reduce,'change',sync);
  on(navigator.connection,'change',sync);on(document,'spr:motion-refresh',sync);
  function choose(){
   stop();paused=false;played=false;
   root.dataset.layout=picker.value;
   select.value='b';update();
  }
  on(picker,'change',choose);
  items.set(root,dispose);picker.parentElement.parentElement.hidden=false;select.hidden=false;choose();io.observe(wave);return dispose
 }
 function refresh(){for(const [n,end] of items)if(!n.isConnected)end();document.querySelectorAll('.spr-h16-origin').forEach(n=>{mount(n);n.dispatchEvent(new Event('spr:wave-refresh'))})}
 window.sprH21={mount,unmount:root=>items.get(root)?.(),refresh};
 document.addEventListener('spr:motion-refresh',refresh);window.addEventListener('pageshow',refresh);refresh()
})();