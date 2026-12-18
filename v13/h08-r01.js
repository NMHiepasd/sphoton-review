(() => {
    'use strict';
    const hero=document.querySelector('[data-spr-capacity]');
    const lead=hero?.querySelector('.spr-hero__lead');
    const art=lead?.querySelector('.spr-orbit');
    const copy=lead?.querySelector('[data-spr-hero-copy]');
    const metrics=hero?.querySelector('[data-spr-metrics]');
    const targets=Array.from(metrics?.children||[]);
    if(!lead||!art||!copy||targets.length!==4||!window.IntersectionObserver||!Element.prototype.animate) return;
    const desktop=matchMedia('(min-width:1025px) and (hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
    const labels={vi:'Thử chuyển cảnh',en:'Preview transition',ja:'切り替えを試す',ko:'전환 미리보기',zh:'预览过渡'};
    const toggle=document.createElement('button');
    toggle.className='spr-flow-switch';
    toggle.type='button';
    toggle.setAttribute('role','switch');
    toggle.textContent=labels[document.documentElement.lang.slice(0,2)]||labels.en;
    toggle.append(document.createElement('i'));
    let enabled=new URLSearchParams(location.search).get('flow')==='1';
    let watching=false,field=null,played=false,active=false;
    const blocked=()=>document.hidden||document.body.matches('.spr-locked')||document.querySelector('dialog[open]');
    const allowed=()=>desktop.matches&&!document.body.matches('.spr-reduced,[data-spr-static]')&&!navigator.connection?.saveData;
    function clear(){
        if(!field)return;
        field.getAnimations({subtree:true}).forEach(a=>a.cancel());
        field.remove();
        field=null;
    }
    function launch(){
        if(!active||!allowed()||blocked()||!targets.every(t=>t.isConnected)||!art.isConnected||!copy.isConnected)return;
        const rect=el=>el.getBoundingClientRect();
        const area=rect(lead),orb=rect(art),base=rect(metrics),text=rect(copy),pins=targets.map(rect);
        const y=Math.max(text.bottom+18,orb.bottom-5,base.top-46);
        const end=Math.min(...pins.map(p=>p.top));
        if(!orb.width||!area.width||end-y<26||end-y>220||end>innerHeight-12||end<120||
            base.top<area.top||pins.some(p=>!p.width||p.top-end>2||p.left<area.left-1||p.right>area.right+1))return;
        const start=orb.left+orb.width*.48-area.left;
        const h=end-y;
        const box=document.createElement('div');
        box.className='spr-flow-field';
        box.setAttribute('aria-hidden','true');
        box.style.top=(y-area.top-10)+'px';
        box.style.height=(h+20)+'px';
        lead.append(box);
        field=box;
        const jobs=[];
        try {
            pins.forEach((pin,j)=>{
                const dest=pin.left-area.left+3;
                const dot=document.createElement('i');
                box.append(dot);
                const translate=(x,y)=>'translate3d('+x+'px,'+y+'px,0)';
                const x=dest-start;
                jobs.push(dot.animate([
                    {transform:translate(start,10),opacity:0},
                    {transform:translate(start+x*.12,10+h*(.15+j*.09)),opacity:.95,offset:.18},
                    {transform:translate(start+x*.68,10+h*(.44+j*.1)),opacity:1,offset:.59},
                    {transform:translate(dest,10+h),opacity:.9,offset:.88},
                    {transform:translate(dest,10+h),opacity:0}
                ],{duration:740+(3-j)*67,delay:j*36,easing:'ease-in-out'}).finished);
            });
            played=true;
            Promise.allSettled(jobs).then(()=>{if(field===box)clear()});
        }catch{clear()}
    }
    function scroll(){
        if(scrollY<12){played=false;clear();return}
        if(!played&&scrollY>36)launch();
    }
    function sync(){
        if(!allowed()||!active||blocked()||!enabled)clear();
        if(allowed()&&!toggle.isConnected)lead.append(toggle);
        if(!allowed())toggle.remove();
        toggle.setAttribute('aria-checked',String(enabled));
        const next=!!(allowed()&&active&&!blocked()&&enabled);
        if(next===watching)return;
        watching=next;
        if(next)window.addEventListener('scroll',scroll,{passive:true});
        else window.removeEventListener('scroll',scroll);
    }
    const io=new IntersectionObserver(entries=>{active=entries[entries.length-1].isIntersecting;sync();if(watching&&scrollY<innerHeight)scroll()},{rootMargin:'-90px 0px 0px'});
    const mo=new MutationObserver(sync);
    function mount(){
        io.observe(hero);
        mo.observe(document.body,{attributes:true,attributeFilter:['class','data-spr-static']});
        document.querySelectorAll('dialog').forEach(el=>mo.observe(el,{attributes:true,attributeFilter:['open']}));
        document.addEventListener('visibilitychange',sync);
        desktop.addEventListener('change',sync);
        window.addEventListener('resize',clear);
        sync();
    }
    toggle.onclick=()=>{enabled=!enabled;played=false;sync()};
    window.addEventListener('pagehide',()=>{
        clear();io.disconnect();mo.disconnect();toggle.remove();
        window.removeEventListener('scroll',scroll);
        window.removeEventListener('resize',clear);
        document.removeEventListener('visibilitychange',sync);
        desktop.removeEventListener('change',sync);
        watching=active=false;
    });
    window.addEventListener('pageshow',e=>{if(e.persisted)mount()});
    mount();
})();
