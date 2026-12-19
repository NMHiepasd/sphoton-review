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
            ro.observe(layer); io.observe(fig);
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
