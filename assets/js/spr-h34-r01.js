(()=>{
// Coordinated scroll state. A single anchor jump must not count as a fling.
const sprPace=(()=>{
 let y=scrollY,t=performance.now(),last=0,fast=false,timer=0;
 function settle(){fast=false;last=0;document.dispatchEvent(new Event('spr:pace'))}
 function scroll(){
  const now=performance.now(),delta=Math.abs(scrollY-y),dt=Math.max(20,now-t);
  y=scrollY;t=now;
  if(delta>=14&&delta/dt>=1.18){
   if(!fast&&last&&now-last<85){fast=true;document.dispatchEvent(new Event('spr:pace'))}
   last=now
  }
  if(fast){clearTimeout(timer);timer=setTimeout(settle,125)}
 }
 window.addEventListener('scroll',scroll,{passive:true});
 window.addEventListener('pageshow',()=>{y=scrollY;t=performance.now();last=0});
 return ()=>fast
})();
function sprLoadService(el){
 for(const img of el.querySelectorAll('image[data-asset]')){
  img.setAttribute('href',img.dataset.asset);img.removeAttribute('data-asset')
 }
}
function sprWarmServices(root){
 if(!window.IntersectionObserver){sprLoadService(root);return null}
 const io=new IntersectionObserver(items=>{
  if(items.some(e=>e.isIntersecting)){sprLoadService(root);io.disconnect()}
 },{rootMargin:'1100px 0px'});
 io.observe(root);return io
}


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
        const hidden = () => sprPace() || document.hidden || !!document.querySelector("[data-svc-playing]") || document.body.classList.contains('spr-locked') ||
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
            if (!visible && !auto && level===mode()) return;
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
            on(document,'visibilitychange',sync);on(document,'spr:service-state',sync);on(document,'spr:pace',sync);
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
  if(!window.IntersectionObserver||!window.MutationObserver||!Element.prototype.animate){sprLoadService(root);return}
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
   return current&&visible&&!sprPace()&&!paused&&!off()&&!blocked()&&!current.hasAttribute('data-failed')
    &&!aiVisible;
  }
  function sync(){
   toggle.disabled=!!off();controls.hidden=toggle.disabled;
   if(!allowed()){stop();return}
   if(!playing&&timer===null)play();
  }
  // Local coordinates follow the four existing 840 x 640 illustrations.
  const scenes=new Map();
  function energyScene(f,key){
   if(scenes.has(f))return scenes.get(f);
   const svg=f.querySelector('.spr-core-art svg');
   const el=(parent,tag,attrs)=>{
    const n=document.createElementNS('http://www.w3.org/2000/svg',tag);
    for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);
    parent.append(n);return n;
   };
   // Small HTML layers let opacity and transforms run without repainting the diagram.
   const group=document.createElement('span');
   group.dataset.energy=key;
   group.setAttribute('aria-hidden','true');
   Object.assign(group.style,{position:'absolute',inset:'0',pointerEvents:'none'});
   svg.before(group);
   const id='spr-flow-'+Math.random().toString(36).slice(2);
   function tile(w,h,y,index){
    const layer=document.createElement('span');
    Object.assign(layer.style,{position:'absolute',opacity:'0',left:(420-w/2)/8.4+'%',top:(y-h/2)/6.4+'%',width:w/8.4+'%',height:h/6.4+'%'});
    group.append(layer);
    const g=el(layer,'svg',{viewBox:[-w/2,-h/2,w,h].join(' ')});
    const gid=id+'-'+index,grad=el(el(g,'defs',{}),'radialGradient',{id:gid});
    for(const [offset,color,alpha] of [[0,'#fff2ae',.48],[.42,'#ffc238',.28],[1,'#ffac10',0]])
     el(grad,'stop',{offset,'stop-color':color,'stop-opacity':alpha});
    return {layer,g,glow:'url(#'+gid+')'};
   }
   const erp=key==='workdone',up=key==='chat',dir=up?-1:1;
   const ys=erp?[126,223,320,417,514]:up?[494,320,146]:[146,320,494];
   const x=erp?204:211,h=erp?74:83;
   const layers=ys.map(y=>{
    const {layer,g,glow}=tile(470,172,y,y);
    el(g,'ellipse',{rx:x,ry:h,fill:glow,opacity:.68});
    for(const side of [-1,1]){
     const wing=el(g,'g',{transform:'scale('+side+' 1)'});
     el(wing,'path',{d:'M0 -'+(h-4)+' L'+x+' 0 0 '+(h-4)+' Z',fill:'#ffbe38','fill-opacity':.09,stroke:'none'});
     el(wing,'path',{d:'M12 -'+h+' L'+x+' 0 12 '+h,fill:'none',stroke:'#ffcf50','stroke-width':2.6});
     el(wing,'path',{d:'M'+(x-65)+' -'+(erp?25:27)+' L'+x+' 0 '+(x-65)+' '+(erp?25:27),fill:'none',stroke:'#fff2b6','stroke-width':4});
     el(wing,'circle',{cx:x,r:21,fill:glow});
     el(wing,'circle',{cx:x,r:5,fill:'#fff5be'});
    }
    return layer;
   });
   const beams=[-1,1].map(side=>{
    const {layer,g,glow}=tile(60,60,ys[0],'rail'+side);
    el(g,'circle',{r:29,fill:glow});
    el(g,'circle',{r:10,fill:'#ffbc24',opacity:.48});
    el(g,'circle',{r:5.5,fill:'#fffada'});
    return {g:layer,side};
   });
   const scene={group,layers,beams,ys,x,erp,dir};
   scenes.set(f,scene);return scene;
  }
  function play(){
   if(!allowed())return;
   const f=fig(current),img=f.querySelector('img');
   if(!img.complete||!img.naturalWidth)return;
   const token=++generation,{layers,beams,ys,x,erp,dir}=energyScene(f,current.dataset.key);
   playing=true;
   const span=erp?780:1500,arrival=i=>180+i*span;
   const run=(node,keys)=>anims.push(node.animate(keys,{duration:4500,easing:'linear'}));
   layers.forEach((node,i)=>{
    const t=arrival(i);
    run(node,[[0,0],[t-160,0],[t+80,1],[t+260,.9],[Math.min(3990,t+(erp?660:980)),.18],[4040,.18],[4210,.59],[4500,0]]
     .sort((a,b)=>a[0]-b[0]).map(([ms,opacity])=>({offset:ms/4500,opacity,easing:'ease-in-out'})));
   });
   for(const {g,side} of beams){
    const keys=[];
    const point=(ms,dx,y,opacity=1)=>keys.push({offset:ms/4500,opacity,transform:'translate('+(side*dx/60*100)+'%,'+((y-ys[0])/60*100)+'%)'});
    point(0,x,ys[0],0);
    ys.forEach((y,i)=>{
     const t=arrival(i);
     point(t,x,y);point(t+165,x,y);
     if(i===ys.length-1)return;
     const path=erp?[[.34,155,17],[.48,155,39],[.56,138,48],[.64,155,58],[.77,155,80]]:
      [[.32,173,16],[.43,173,47],[.5,141,68],[.62,141,106],[.7,173,127],[.82,173,158]];
     for(const [p,dx,dy] of path)point(t+p*span,dx,y+dir*dy);
    });
    point(3890,x,ys[ys.length-1],0);point(4500,x,ys[ys.length-1],0);run(g,keys);
   }


   Promise.all(anims.map(a=>a.finished)).then(()=>{
    if(generation!==token)return;
    playing=false;anims=[];
    if(allowed())timer=setTimeout(()=>{timer=null;sync()},2000);
   },()=>{if(token===generation)stop()});
  }
  // Only on explicit selection. No scroll listener or autoscroll while reading.
  function reveal(row){
   if(!row||row!==current)return;
   const r=fig(row).getBoundingClientRect(),h=innerHeight;
   const top=(document.querySelector('header')?.offsetHeight||76)+10, bottom=h-12;
   const delta=r.height>bottom-top?r.top-top:r.top<top?r.top-top:r.bottom>bottom?r.bottom-bottom:0;
   if(Math.abs(delta)>1)window.scrollBy({top:delta,behavior:'instant'});
  }

  function restart(){stop();done=false;sync()}
  function updateButton(){
   toggle.textContent=paused?toggle.dataset.start:toggle.dataset.pause;
  }
  function check(entries){
   for(const e of entries){
    if(ai&&e.target===ai)aiVisible=e.isIntersecting&&e.intersectionRatio>=.25;
    else if(current&&e.target===fig(current))visible=e.isIntersecting&&e.intersectionRatio>=.8;
   }
   sync();
  }
  const observer=new IntersectionObserver(check,{threshold:[0,.25,.35,.5,.8]});
  function observe(){
   observer.disconnect();visible=false;aiVisible=false;
   if(ai)observer.observe(ai);
   if(current)observer.observe(fig(current));
  }
  const watch=new MutationObserver(sync);
  watch.observe(document.body,{attributes:true,attributeFilter:['class','data-spr-static']});
  if(menu)watch.observe(menu,{attributes:true,attributeFilter:['aria-expanded']});
  document.querySelectorAll('dialog').forEach(el=>watch.observe(el,{attributes:true,attributeFilter:['open']}));
  on(document,'spr:service-state',sync);on(document,'spr:pace',sync);
  on(toggle,'click',()=>{paused=!paused;updateButton();sync()});
  on(reduced,'change',sync);on(document,'visibilitychange',sync);
  on(document,'spr:motion-refresh',sync);on(window,'pagehide',stop);on(window,'pageshow',sync);
  if(navigator.connection)on(navigator.connection,'change',sync);
  on(mobile,'change',()=>{stop();layout();if(!mobile.matches&&!current)choose(rows[0]);else observe()});
  controls.hidden=false;updateButton();sync();

  function choose(row,keep=false){
   if(row&&row===current){restart();if(keep)reveal(row);return}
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
   if(keep)reveal(row)
  }
  for(const row of rows){
   const b=btn(row),image=fig(row).querySelector('img');
   const logo=b.querySelector('img'),fallback=()=>{if(logo.parentNode)logo.replaceWith(document.createTextNode(logo.alt))};
   if(logo){on(logo,'error',fallback);if(logo.complete&&!logo.naturalWidth)fallback()}
   b.disabled=false;
   on(b,'click',()=>choose(mobile.matches&&row===current?null:row,true));
   if(image){
    const fail=()=>{row.setAttribute('data-failed','');image.hidden=true;fig(row).querySelector('.spr-core-art > svg').setAttribute('hidden','');fig(row).querySelector('small').hidden=false;if(current===row){stop();}};
    on(image,'error',fail);on(image,'load',()=>{if(current===row)sync()});
    if(image.hasAttribute('src')&&image.complete&&!image.naturalWidth)fail()
   }
  }
  for(const card of rows){
   on(card,'click',event=>{
    if(mobile.matches||event.target.closest('a,button')||window.getSelection()?.toString())return;
    choose(card,true);
   });
  }
  choose(rows.find(r=>'#'+r.id===location.hash)||rows[0]);
  const dispose=()=>{watch.disconnect();observer.disconnect();controls.hidden=true;stop();ctl.abort();for(const scene of scenes.values())scene.group.remove();scenes.clear();registry.delete(root);for(const [r,f] of figures)r.append(f);stage.remove();rows.forEach((r,i)=>{btn(r).disabled=true;btn(r).removeAttribute('aria-expanded');r.toggleAttribute('data-active',!i);fig(r).hidden=!!i})};
  registry.set(root,dispose);return dispose
 }
 window.sprH13={mount};document.querySelectorAll('[data-core]').forEach(mount)
})();
(()=>{
 const instances=new WeakMap();
 function mount(root){
  if(instances.has(root))return instances.get(root);
  if(!window.IntersectionObserver||!window.MutationObserver||!Element.prototype.animate){sprLoadService(root);return}
  const warm=sprWarmServices(root);
  const figs=[...root.querySelectorAll('.spr-service-overview__item > svg')];
  const mobile=matchMedia('(max-width:849px)'),reduce=matchMedia('(prefers-reduced-motion:reduce)');
  const ctl=new AbortController(),on=(el,t,fn)=>el?.addEventListener(t,fn,{signal:ctl.signal});
  const compactHeight=matchMedia('(max-height:360px)');
  const pending=new Set(),visible=new Set(),active=new Map();
  let timer=null,observer,disposed=false;
  const staticMode=()=>compactHeight.matches||reduce.matches||navigator.connection?.saveData||root.closest('.spr-reduced,[data-spr-static]');
  const blocked=()=>document.hidden||
    root.closest('.spr-locked')||document.querySelector('dialog[open],.spr-toggle[aria-expanded=true]');
  function notify(){
   if(root.hasAttribute('data-svc-playing')===!!active.size)return;
   root.toggleAttribute('data-svc-playing',!!active.size);document.dispatchEvent(new Event('spr:service-state'));
  }
  function stop(el){
   const jobs=active.get(el);active.delete(el);jobs?.forEach(a=>a.cancel());
   el.querySelector('[data-photons]')?.remove();el.removeAttribute('opacity');el.dataset.svcState='done'
  }
  function cancelStart(){clearTimeout(timer);timer=null}
  function suspend(){
   cancelStart();
   for(const el of active.keys())stop(el);
   notify()
  }
  function finishAll(){
   suspend();
   pending.clear();
   for(const el of figs){el.removeAttribute('opacity');el.dataset.svcState='done'}
   observer?.disconnect()
  }
  function node(name,attrs){const n=document.createElementNS('http://www.w3.org/2000/svg',name);for(const k in attrs)n.setAttribute(k,attrs[k]);return n}
  function start(el){
   try{show(el)}catch{finishAll()}
  }
  function show(el){
   pending.delete(el);el.dataset.svcState='running';
   const id=figs.indexOf(el),jobs=[],cloud=node('g',{'data-photons':'',stroke:'none'});active.set(el,jobs);
   const pose=(x,y,s,opacity,offset)=>({opacity,offset,transform:'translate('+(160+x-s*160)+'px,'+(95+y-s*95)+'px) scale('+s+')'});
   const play=(n,keys)=>jobs.push(n.animate(keys,{duration:1600,easing:'linear',fill:'both'}));
   const corners=[[-106,-46],[103,-49],[106,43],[-102,45]];
   const targets=[[[ -92,-26],[79,-63],[91,54],[-80,63]],[[-60,-60],[38,-68],[62,14],[-55,56]],[[0,-65],[-95,10],[95,10],[0,38]]][id];
   const packets=corners.map((_,j)=>{
    const packet=node('g',{'data-packet':j});cloud.append(packet);
    for(let q=0;q<(mobile.matches?6:10);q++){
     const t=q*2.4+j*1.57+id*.3,r=5+q*4.3,u=Math.cos(t)*r,v=Math.sin(t)*r*.58;
     packet.append(node('circle',{cx:(160+u).toFixed(1),cy:(95+v-u*.29).toFixed(1),r:q===0?3.1:q%3===1?1.9:1.25,fill:(q+j)%4?'#eba407':'#36546a',opacity:q>5?.7:1}))
    }
    return packet;
   });
   el.append(cloud);
   corners.forEach(([x,y],j)=>{
    const packet=packets[j],[tx,ty]=targets[j];
    play(packet,[pose(x,y,.78,0,0),pose(x*.86,y*.86,.89,1,.17),pose(x*.24,y*.24,.64,1,.37+j*.018),pose(tx*.67,ty*.67,.69,1,.57+j*.017),pose(tx,ty,.49,.85,.72+j*.02),pose(tx*1.06,ty*1.06,.4,0,.94+j*.015),pose(tx,ty,.4,0,1)])
   });
   el.querySelectorAll('[data-plane]').forEach((g,j)=>{
    const at=[.34,.49,.61][j],x=id===1?j*8:id===2?-9:0;
    play(g,[pose(x,7,.91,0,0),pose(x,7,.91,0,at),pose(x*.2,2,.98,.87,at+.16),pose(0,0,1,1,at+.30),pose(0,0,1,1,1)])
   });
   el.removeAttribute('opacity');notify();
   Promise.allSettled(jobs.map(a=>a.finished)).then(()=>{if(active.get(el)===jobs){stop(el);sync()}});
   if(!mobile.matches){
    const release=()=>{timer=null;sync()};timer=setTimeout(release,1600);
    jobs[0].ready.then(()=>{if(active.get(el)!==jobs||disposed||mobile.matches)return;
     clearTimeout(timer);timer=setTimeout(release,Math.max(0,1072-(jobs[0].currentTime||0)))},()=>{})
   }
  }
  function sync(){
   if(disposed)return;
   if(staticMode()){finishAll();return}
   // A fling can cancel a pending start, never reveal an unplayed icon.
   if(blocked()){suspend();return}
   if(sprPace()){cancelStart();notify();return}
   notify();
   if(timer!==null||active.size>=(mobile.matches?1:2))return;
   const next=figs.find(el=>pending.has(el)&&visible.has(el));
   if(!next)return;
   if(active.size){start(next);return}
   timer=setTimeout(()=>{
    timer=null;
    if(disposed)return;
    if(!staticMode()&&!blocked()&&!sprPace()&&pending.has(next)&&visible.has(next))start(next);
    else sync()
   },180)
  }
  function observe(){
   observer?.disconnect();visible.clear();cancelStart();
   if(disposed||!pending.size&&!active.size)return;
   const threshold=.9,inset=mobile.matches?0:Math.min(104,Math.floor(innerHeight*.12));
   observer=new IntersectionObserver((entries,source)=>{
    if(source!==observer||disposed)return;
    for(const {target,intersectionRatio,isIntersecting} of entries){
     if(intersectionRatio>=threshold){sprLoadService(target);visible.add(target)}
     else visible.delete(target);
     if(!isIntersecting&&active.has(target))stop(target)
    }
    if(!visible.size)cancelStart();
    sync()
   },{threshold:[0,threshold],rootMargin:'0px 0px -'+inset+'px 0px'});
   figs.forEach(el=>observer.observe(el));sync()
  }
  on(document,'spr:pace',sync);
  const watch=new MutationObserver(sync);
  watch.observe(document.body,{attributes:true,attributeFilter:['class','data-spr-static']});
  document.querySelectorAll('dialog,.spr-toggle').forEach(el=>watch.observe(el,{attributes:true,attributeFilter:['open','aria-expanded']}));
  on(compactHeight,'change',sync);on(mobile,'change',observe);on(reduce,'change',sync);on(navigator.connection,'change',sync);
  on(document,'visibilitychange',sync);on(document,'spr:motion-refresh',sync);on(window,'pagehide',suspend);on(window,'pageshow',sync);
  on(window,'beforeprint',finishAll);
  function destroy(){disposed=true;warm?.disconnect();ctl.abort();watch.disconnect();finishAll();instances.delete(root)}
  instances.set(root,destroy);
  try{
   if(staticMode())finishAll();
   else{
    // Arm once, after setup. Preserve already painted icons on late load/remount.
    const below=figs.map(el=>el.getBoundingClientRect().top>=innerHeight);
    figs.forEach((el,i)=>{
     if(below[i]&&!el.dataset.svcState){
      pending.add(el);el.dataset.svcState='waiting';el.setAttribute('opacity','0')
     }else el.dataset.svcState='done'
    });
    observe()
   }
  }catch{finishAll()}
  return destroy
 }
 window.sprServiceArt={mount,unmount:root=>instances.get(root)?.()};
 document.querySelectorAll('.spr-service-overview').forEach(mount)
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

        const count = sec.querySelectorAll('.spr-h16-steps > li').length;
        let nearby=false;
        function pace(){
            if(played && sprPace() && sec.dataset.h16Play==='run') finish();
            else if(nearby && !played && !sprPace()) trigger();
        }
        document.addEventListener('spr:pace',pace,sig);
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
            const n = count;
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
                    nearby=e.isIntersecting&&e.intersectionRatio>=.25;
                    if (sec.dataset.h16Play === 'armed' && nearby && !sprPace()) {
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
const items=new Map(),reduce=matchMedia('(prefers-reduced-motion: reduce)');
function mount(root){
 if(items.has(root))return items.get(root);
 if(!window.IntersectionObserver||!window.MutationObserver||!Element.prototype.animate){sprLoadService(root);return}
 const controller=new AbortController(),on=(el,type,fn)=>el?.addEventListener(type,fn,{signal:controller.signal});
 const scene=root.querySelector('.spr-h21-scene'),steps=document.querySelector('.spr-h16-coop');
 if(!scene)return;
 const tracks=new Map(),visible=new Set(),active=new Map();
 const tau=Math.PI;
 for(const box of scene.querySelectorAll('.spr-flux')){
  const kind=box.parentElement.dataset.valueId,list=[];
  function add(fn,start,span,core=false){
   const node=document.createElement('i');node.className='spr-spark6'+(core?' spr-core6':'');box.append(node);
   const frames=[];
   for(let j=0;j<=24;j++){
    const t=j/24,[x,y]=fn(t),q=Math.min(1,t*5,(1-t)*5);
    frames.push({transform:'translate('+(x-24)/48*100+'%,'+(y-12.5)*4+'%) scale('+(core?.46+t*.88:.68+.36*q)+')',opacity:q*(core?.8:.94),offset:start+t*span})
   }
   if(start)frames.unshift({...frames[0],offset:0});
   frames.push({...frames[frames.length-1],offset:1});
   list.push([node,frames]);
  }
  if(kind==='creative'){
   add(t=>[19+t*141,106+6*Math.sin(t*tau*1.4)],0,.32);
   for(const j of [-1,0,1])add(t=>[160+t*(204-21*Math.abs(j)),100+j*(62*t+17*Math.sin(t*tau))+12*Math.sin(t*tau*1.65)],.26,.49)
  }else if(kind==='passion'){
   for(const j of [0,2,4])add(t=>{const q=j*tau/3+1.07*t;return [192+164*(1-t)*Math.cos(q),100+85*(1-t)*Math.sin(q)]},.04+j*.015,.55);
   add(()=>[192,100],.54,.3,true)
  }else{
   add(t=>[43+275*t,30+142*Math.sin(t*2.63)],0,.63);
   add(t=>[103+241*t,103+38*Math.sin(t*3.79)-75*t*t],.12,.62);
   add(t=>[199,85-3*Math.sin(t*tau)],.35,.52,true)
  }
  tracks.set(box,list)
 }
 function stop(box){active.get(box)?.forEach(a=>a.cancel());active.delete(box)}
 function sync(){
  const blocked=sprPace()||document.hidden||reduce.matches||navigator.connection?.saveData||root.closest('.spr-reduced,[data-spr-static]')||document.querySelector('dialog[open],.spr-toggle[aria-expanded="true"]')||steps?.dataset.h16Play==='run';
  let index=0;
  for(const [box,list] of tracks){
   if(blocked||!visible.has(box))stop(box);
   else if(!active.has(box))active.set(box,list.map(([el,keys])=>el.animate(keys,{duration:4900,delay:index*490,iterations:Infinity})));
   index++
  }
 }
 const io=new IntersectionObserver(entries=>{for(const e of entries)e.intersectionRatio>=.75?visible.add(e.target):visible.delete(e.target);sync()},{threshold:[0,.75]});
 tracks.forEach((_,el)=>io.observe(el));
 const watch=new MutationObserver(sync);
 for(const el of new Set([document.body,root.closest('.spr-root'),steps,...document.querySelectorAll('dialog,.spr-toggle')]))if(el)watch.observe(el,{attributes:true,attributeFilter:['class','data-spr-static','open','aria-expanded','data-h16-play']});
 function choose(){sync()}
 on(document,'visibilitychange',sync);on(reduce,'change',sync);on(navigator.connection,'change',sync);
 on(document,'spr:pace',sync);on(window,'pagehide',()=>tracks.forEach((_,el)=>stop(el)));on(window,'pageshow',choose);
 function end(){controller.abort();io.disconnect();watch.disconnect();for(const [box,list] of tracks){stop(box);list.forEach(([el])=>el.remove())}items.delete(root)}
 items.set(root,end);choose();return end
}
function refresh(){for(const [r,end] of items)if(!r.isConnected)end();document.querySelectorAll('.spr-h16-origin').forEach(mount)}
window.sprH21={mount,refresh,unmount:r=>items.get(r)?.()};document.addEventListener('spr:motion-refresh',refresh);refresh()
})();

})();
