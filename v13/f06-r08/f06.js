(() => {
    const picker = document.querySelector('.spr-switch');
    const target = document.querySelector('.spr-inline');
    const form = target?.querySelector('form');
    if (!picker || !form) return;
    const links = [...picker.querySelectorAll('[data-service]')];
    const need = form.elements.namedItem('need');
    const action = document.querySelector('.spr-service-action');
    const cta = action.querySelector('a');
    const defaultLabel = cta.textContent;
    const byHash = hash => links.find(link => link.hash === hash);
    const byId = id => links.find(link => link.dataset.service === id);
    const mq=matchMedia('(max-width:560px),(min-width:801px) and (max-width:960px)'),reduce=matchMedia('(prefers-reduced-motion:reduce)');
const modal=document.querySelector('#spr-advice'),root=document.body;
let art,visible=false,pending,fx=[],dots=[],paused=false;
const can=()=>visible&&!document.hidden&&!reduce.matches&&!root.classList.contains('spr-reduced')&&!modal.open&&!paused;
function stop(){
 clearTimeout(pending);fx.forEach(a=>a.cancel());fx=[];dots.forEach(n=>n.remove());dots=[];
}
function run(){
 if(!can()||!art||!art.offsetWidth||fx.length)return;
 const small=mq.matches,k=art.parentNode.parentNode.parentNode.dataset.art;
 const w=art.clientWidth,h=art.clientHeight;
 function pulse(points,delay,duration){
 const dot=document.createElement('i');dot.setAttribute('aria-hidden','true');art.append(dot);dots.push(dot);
 const frames=points.map(([x,y],j)=>({transform:'translate3d('+x*w+'px,'+y*h+'px,0)',opacity:(!j||j===points.length-1)?0:1}));
 const a=dot.animate(frames,{duration,delay,easing:'ease-in-out'});fx.push(a);return a;
 }
 let end;
 if(k==='web'){
 for(let i=0;i<2;i++){let s=i?1:-1,dx=small?420:720,dy=small?456:510,xx=small?76:105,xx2=small?119:245,yy=small?201:225,yy2=(small?328:378)-(i?4:39)
 let path=Array.from({length:20},(_,j)=>{let t=(i?.2:.49)+(i?.8:.51)*j/19;return [.5+s*(xx+(xx2-xx)*t*t*(3-2*t))/dx,(yy+(yy2-yy)*t)/dy]});end=pulse(path,i*1050,1500)}
 }else if(k==='mobile'){
 for(let i=0;i<2;i++){const z=small?.91:1.065,x=.5+(i?1:-1)*171.49*z/(small?420:720),base=.5+(i?-1:1)*25.48*z/(small?456:510);end=pulse([94,70,36,0,-36,-70,-97].map(y=>[x,base+y*z/(small?456:510)]),i*430,2400)}
 }else if(k==='digital'){
 for(let x of [.28125,.71875])end=pulse([.775,.72,.6,.5,.4,.29,.235].map(y=>[x,y]),0,2500)
 }else{
 for(let j=-1;j<=1;j++)for(let side of [-1,1]){
 let x=small?51:79,y=small?23:34,dx=small?108:j?156:190,dy=small?136:161;
 let path=Array.from({length:22},(_,n)=>{let t=n/21;return [.5+side*(x+(dx-x)*t+(j?10*Math.sin(6.28*t):0))/(small?420:720),((small?220:247)+j*y+(j*(dy-y)-9)*t*t*(3-2*t))/(small?456:510)]})
 end=pulse(path,(j+1)*1060,1240)}
 }
 end.onfinish=()=>{stop();if(can())pending=setTimeout(run,2500)};
}
function refresh(){stop();if(can())pending=setTimeout(run,160)}
const io='IntersectionObserver'in window?new IntersectionObserver(es=>{for(let e of es)if(e.target===art){visible=e.intersectionRatio>=.46;refresh()}},{threshold:[0,.46]}):null;
function activate(hero){
 let node=hero.querySelector('.spr-f7-art');if(art===node)return;
 stop();visible=false;io?.disconnect();art=node;
 const tpl=node.querySelector('template');if(tpl)tpl.replaceWith(tpl.content.cloneNode(true)); const img=node.querySelector('img');img.loading='eager';
 if(!io||!Element.prototype.animate)return;
 const start=()=>{if(node===art&&img.naturalWidth)io.observe(node)};
 if(img.complete)start();else img.addEventListener('load',start,{once:true});
}
window.addEventListener('pagehide',()=>draft.clear());
const watch=new MutationObserver(refresh);
watch.observe(root,{attributes:true,attributeFilter:['class']});watch.observe(modal,{attributes:true,attributeFilter:['open']});
window.addEventListener('resize',refresh);document.addEventListener('visibilitychange',refresh);
reduce.addEventListener?.('change',refresh);
window.addEventListener('pagehide',()=>{paused=true;stop()});window.addEventListener('pageshow',()=>{paused=false;refresh()});
const fields=modal.querySelector('form'),draft=new Map();
fields.addEventListener('input',e=>{let el=e.target;if(['name','contact','need','message','note'].includes(el.name))draft.set(el.name,el.value)});
document.addEventListener('click',e=>{let a=e.target.closest('.spr-head [data-spr-consult],.spr-f7 [data-spr-consult]');if(!a)return;
 if(draft.has('need'))a.dataset.sprNeed=draft.get('need');
 setTimeout(()=>{if(modal.open)for(let [key,value] of draft){let el=fields.elements.namedItem(key);if(el){el.value=value;el.dispatchEvent(new Event('input',{bubbles:true}))}}})
},true);

let active;
    const panels=links.map(a=>document.getElementById(a.hash.slice(1)));
    picker.setAttribute('role','tablist');
    links.forEach((a,i)=>{
      a.id='spr-tab-'+i;
      a.setAttribute('role','tab');a.setAttribute('aria-controls',panels[i].id);
      panels[i].setAttribute('role','tabpanel');panels[i].setAttribute('aria-labelledby',a.id);
      panels[i].tabIndex=0;
    });
    const more=document.querySelector('.spr-f8-other');
    const cards=[...more.querySelectorAll('a')];
    const align=()=>window.scrollTo({top:0,behavior:'instant'});
    more.addEventListener('click',event=>{
      const card=event.target.closest('a');
      if(!card||event.button||event.altKey||event.metaKey||event.ctrlKey||event.shiftKey)return;
      const next=byHash(card.hash);
      if(!next)return;
      event.preventDefault();
      choose(next,next.hash);
      next.focus({preventScroll:true});
      align();
    });
    picker.addEventListener('keydown',e=>{
      if(e.altKey||e.metaKey||e.ctrlKey)return;
      const i=links.indexOf(e.target);if(i<0)return;
      const idx={ArrowRight:(i+1)%4,ArrowLeft:(i+3)%4,Home:0,End:3,' ':i}[e.key];
      if(idx===undefined)return;
      e.preventDefault();links[idx].focus({preventScroll:true});choose(links[idx],links[idx].hash);align();
    });

    function render(link) {
        active=link;
        cards.forEach(card=>card.hidden=card.hash===link.hash);
        more.hidden=false;
        document.querySelectorAll('.spr-head [data-spr-consult]').forEach(a=>a.dataset.sprNeed=link.dataset.service);
        for (const item of links) {
            const selected = item === active;
            document.getElementById(item.hash.slice(1)).hidden = !selected;
            item.tabIndex=selected?0:-1;item.setAttribute('aria-selected',String(selected));if (selected) item.setAttribute('aria-current', 'location');
            else item.removeAttribute('aria-current');
        }
        for (const item of document.querySelectorAll('.spr-lang a[hreflang]')) {
            item.hash = active?.hash || '';
        }
        activate(document.getElementById(link.hash.slice(1)).querySelector(".spr-f7"));
        cta.textContent = active ? document.getElementById(active.hash.slice(1)).dataset.serviceCta : defaultLabel;
        action.classList.toggle('is-ready', Boolean(active));
        const id = active?.dataset.service || '';
        if (need.value !== id || form.elements.namedItem('type').value !== (id ? 'service' : '')) {
            need.value = id;
            need.dispatchEvent(new Event('input', {bubbles:true}));
        }
    }

    // The fragment controls navigation. Each history entry remembers only a public service ID.
    function restore() {
        const explicit = byHash(location.hash);
        const link = explicit || byId(history.state?.service) || active || links[0];
        render(link);
        const service = link?.dataset.service || '';
        if (history.state?.service !== service) {
            history.replaceState({...history.state, service}, '');
        }
    }
    function choose(link, hash) {
        if (active !== link || location.hash !== hash) {
            history.pushState({service:link.dataset.service}, '', hash);
        }
        render(link);
    }
    picker.addEventListener('click', event => {
        const link = event.target.closest('a');
        if (!link || event.button || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
        event.preventDefault();
        choose(link, link.hash);align();
    });
    cta.addEventListener('click', event => {
        if (!active || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
        event.preventDefault();
        choose(active, '#tu-van');
        target.focus({preventScroll:true});
        target.scrollIntoView({block:'start'});
    });
    need.addEventListener('change', () => {
        const link = byId(need.value);
        if (!link) return;
        const top = need.getBoundingClientRect().top;
        choose(link, '#tu-van');
        // Keep the field in place when the preceding panel changes height.
        window.scrollBy({top:need.getBoundingClientRect().top - top, behavior:'instant'});
    });
    window.addEventListener('popstate', restore);
    window.addEventListener('hashchange', restore);
    window.addEventListener('pageshow', restore);
    target.hidden = false;
    restore();
    picker.closest('.spr-options').classList.add('spr-f6-live');
})();
