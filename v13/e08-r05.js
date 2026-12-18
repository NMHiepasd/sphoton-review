(() => {
    // Idempotent guard: safe if script is re-evaluated (e.g. Elementor preview refresh).
    if (window.sprMotion && typeof window.sprMotion.destroy === 'function') {
        window.sprMotion.destroy();
    }

    const STORAGE_KEY = 'sphoton.reduceMotion';
    const SECTION_SEL = '.spr-ai-summary, .spr-about__years, .spr-invite .spr-container, [data-spr-motion]';
    const REST_SEL = '.spr-space-rest, #quy-trinh-hop-tac, .spr-foot, .spr-inline';
    const motionQuery = typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-reduced-motion: no-preference)')
        : { matches: false, addEventListener() {} };

    let storedReduced = false;
    function readPreference() {
        try { storedReduced = localStorage.getItem(STORAGE_KEY) === '1'; }
        catch { /* Keep live state if storage is blocked. */ }
    }
    function writePreference(val) {
        storedReduced = Boolean(val);
        try { localStorage.setItem(STORAGE_KEY, storedReduced ? '1' : '0'); }
        catch { /* Document remains functional without storage. */ }
    }
    readPreference();

    // E06: B's continuous fade, with light separation of the peripheral strands.
    function applyFlow(svg,key,points,boxes,offset=0){
        const mask=svg.querySelector('#'+key+'-safe'),defs=svg.querySelector('defs');
        const rings=svg.querySelector('.spr-dragon-rings');
        const veil=mask.firstElementChild.cloneNode(false);
        // Evaluate along arc length, keeping a broad trough through adjacent text lines.
        // Project back to local SVG y only after merging nearby intersections.
        function envelope(){
            const samples=[];
            let d=0;
            for(let i=0;i<points.length;i++){
                const p=points[i];
                if(i)d+=Math.hypot(p.x-points[i-1].x,p.y-points[i-1].y);
                if(i!==points.length-1 && samples.length && d-samples.at(-1).d<6)continue;
                let amount=0;
                for(const b of boxes){
                    const dy=Math.max(0,b.y-p.y,p.y-b.Y);
                    if(dy>p.r+12)continue;
                    const dx=Math.max(0,b.x-p.x,p.x-b.X);
                    const dist=Math.hypot(dx,dy);
                    amount=Math.max(amount,Math.min(1,(p.r+10-dist)/12));
                }
                samples.push({d,y:p.y-offset,amount});
            }
            const reach=innerWidth<701?52:64;
            // Two distance passes suppress bright spikes in gaps shorter than a line.
            for(const direction of [1,-1]){
                for(let i=direction>0?1:samples.length-2;i>=0&&i<samples.length;i+=direction){
                    const u=samples[i],v=samples[i-direction];
                    u.amount=Math.max(u.amount,v.amount-Math.abs(u.d-v.d)/reach);
                }
            }
            const stops=[];
            for(const s of samples){
                const strength=s.amount*s.amount*(3-2*s.amount);
                const prev=stops.at(-1);
                if(prev&&s.y<=prev.y+0.2){prev.a=Math.max(strength,prev.a);continue}
                stops.push({y:s.y,a:strength});
            }
            // Collapse straight and flat stretches without splitting a single strand.
            const kept=[stops[0]];
            function simplify(l,r){
                let peak=.024,ix=-1;
                const u=stops[l],v=stops[r];
                for(let i=l+1;i<r;i++){
                    const p=stops[i],err=Math.abs(p.a-u.a-(v.a-u.a)*(p.y-u.y)/(v.y-u.y));
                    if(err>peak){peak=err;ix=i}
                }
                if(ix>=0){simplify(l,ix);kept.push(stops[ix]);simplify(ix,r)}
            }
            simplify(0,stops.length-1);kept.push(stops.at(-1));return kept;
        }
        const ns='http://www.w3.org/2000/svg';
        function add(tag,props,parent){
            const el=document.createElementNS(ns,tag);
            for(const [k,v] of Object.entries(props))el.setAttribute(k,v);
            parent.append(el);return el;
        }

        // Preserve the ring's original line masks independently.
        if(rings.childElementCount){
            const body=rings.parentNode,wrap=body.cloneNode(false);
            wrap.removeAttribute('class');
            wrap.append(rings);
            body.before(wrap);
            const next=mask.cloneNode(false);
            next.id=key+'-flow';
            defs.append(next);
            body.setAttribute('mask','url(#'+next.id+')');
        }
        const curve=envelope();
        const target=defs.querySelector('#'+key+'-flow')||mask;
        const y0=+target.getAttribute('y'),h=+target.getAttribute('height');
        const gradient=add('linearGradient',{id:key+'-fade',gradientUnits:'userSpaceOnUse',x1:0,x2:0,y1:y0,y2:y0+h},defs);
        for(const p of curve)add('stop',{offset:Math.min(1,Math.max(0,(p.y-y0)/h)).toFixed(5),'stop-color':'white','stop-opacity':(1-p.a*.72).toFixed(3)},gradient);
        veil.setAttribute('fill','url(#'+gradient.id+')');
        target.replaceChildren(veil);
        const cache=new Map();
        function depth(y){
            const i=curve.findIndex(s=>s.y>y);
            if(i<0)return curve.at(-1).a;
            if(!i)return curve[0].a;
            const a=curve[i-1],b=curve[i];return a.a+(b.a-a.a)*(y-a.y)/(b.y-a.y);
        }
        function dim(el,factor,name='stroke'){
            const base=el.getAttribute(name)?.match(/#([\w-]+)/)?.[1];
            if(!base)return;
            const gid=base+'-c'+factor;
            if(!cache.has(gid)){
                const g=defs.querySelector('#'+base);
                if(!g)return;
                const clone=g.cloneNode(false);clone.id=gid;
                const low=+g.getAttribute('y1'),range=+g.getAttribute('y2')-low;
                if(range<=0)return;
                const stops=[...g.children].map(s=>({t:s.offset.baseVal,o:+s.getAttribute('stop-opacity'),c:s.getAttribute('stop-color')}));
                function emit(t,o,c){add('stop',{offset:t,'stop-color':c,'stop-opacity':(o*(1-depth(low+t*range)*(1-factor/100))).toFixed(4)},clone)}
                for(let i=0;i<stops.length;i++){
                    const a=stops[i],b=stops[i+1];emit(a.t,a.o,a.c);
                    if(!b)break;
                    for(const p of curve){
                        const t=(p.y-low)/range;
                        if(t<=a.t||t>=b.t)continue;
                        const f=(t-a.t)/(b.t-a.t);
                        const color=a.c===b.c?a.c:'rgb('+[1,3,5].map(k=>Math.round(parseInt(a.c.slice(k,k+2),16)*(1-f)+parseInt(b.c.slice(k,k+2),16)*f)).join(',')+')';
                        emit(t,a.o+(b.o-a.o)*f,color);
                    }
                }
                defs.append(clone);cache.set(gid,true);
            }
            el.setAttribute(name,'url(#'+gid+')');
        }

        const threads=svg.querySelectorAll('.spr-dragon-threads path');
        threads.forEach((p,i)=>{
            if(Math.abs(i-(threads.length-1)/2)>=2)dim(p,80);
        });
        svg.querySelectorAll('.spr-dragon-fins>path,.spr-dragon-scales path').forEach(p=>dim(p,80));
        svg.querySelectorAll('.spr-dragon-fin-anchor').forEach(g=>{
            const y=g.transform.baseVal.getItem(0).matrix.f;
            g.setAttribute('opacity',1-.20*depth(y));
        });
    }

    // Measure only on resize / mount. The same curve drives both stroke and spark.
    function fitArc(svg) {
        if (!svg || !svg.parentElement) return;
        const { width: w, height: h } = svg.getBoundingClientRect();
        if (!w || !h) return;
        const panel = getComputedStyle(svg.parentElement);
        const gutter = parseFloat(panel.paddingRight) || 0;
        const gap = parseFloat(panel.paddingBottom) || 0;
        // D2 replaces this legacy arc. Keep its viewport in sync without redrawing hidden paths.
        if (svg.closest('.spr-tail-ready')) {
            const view = '0 0 ' + w + ' ' + h;
            if (svg.getAttribute('viewBox') !== view) svg.setAttribute('viewBox', view);
            return;
        }
        // E07: the closing panel follows the measured end of the cooperation spine.
        // Other templates retain their original arc.
        if (svg.closest('#tu-van') && svg.dataset.tailX) {
            const entry = Math.max(24, Math.min(w - 12, Number(svg.dataset.tailX) - svg.getBoundingClientRect().left));
            const left = Math.min(22, gutter * .43);
            const y = h - gap * .44, x = w - Math.max(48, Math.min(w * .22, 190));
            svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
            const trace = svg.querySelector('linearGradient');
            trace.setAttribute('gradientUnits', 'userSpaceOnUse');
            trace.setAttribute('x2', w);
            const stops = trace.querySelectorAll('stop');
            for (const [i, alpha] of [.78,.52,1,0].entries()) stops[i].setAttribute('stop-opacity', alpha);
            stops[2].setAttribute('offset', x / w);
            svg.querySelectorAll('path').forEach((path, i) => {
                const delta = [0, -1, 1][i] || 0;
                const edge = left + delta * Math.min(4, gutter * .14);
                const mid = h * .53, bottom = y + delta * 4;
                const neck = Math.min(26, (entry - edge) * .32);
                const turn = Math.min(28, gap * .37);
                const tilt = Math.min(18, neck * Number(svg.dataset.tailSlope));
                const shoulder = Math.min(48, h * .18);
                path.setAttribute('d', 'M' + (entry + delta * 2) + ' 0' +
                    ' C' + (entry - neck) + ' ' + tilt + ' ' + edge + ' 6 ' + edge + ' ' + shoulder +
                    ' C' + edge + ' ' + mid + ' ' + edge + ' ' + (bottom - turn - 12) + ' ' + (edge + 8) + ' ' + (bottom - turn) +
                    ' C' + (edge + 26) + ' ' + (bottom + 9) + ' ' + (x * .67) + ' ' + (bottom + 7) + ' ' + x + ' ' + y +
                    ' Q' + (w - 16) + ' ' + (y - 4) + ' ' + w + ' ' + (y - 30));
            });
            svg.querySelector('.spr-spark').setAttribute('transform', 'translate(' + x + ' ' + y + ')');
            return;
        }
        const x = w - gutter * 0.45;
        const y = h - gap * 0.46;
        const bend = Math.min(w * 0.24, gap * 3);
        svg.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
        svg.querySelectorAll('path').forEach((path, i) => {
            const delta = [0, -1, 1][i] ?? 0;
            const edge = x + delta * Math.min(5, gutter * 0.18);
            const curve = 'M0 ' + (y + delta * gap * 0.28) +
                ' Q' + (w * 0.45) + ' ' + (h - 2) + ' ' + (x - bend) + ' ' + y +
                ' C' + (edge - bend * 0.16) + ' ' + (y - gap * 0.12) + ' ' + edge + ' ' + (y - gap * 0.2) +
                ' ' + edge + ' ' + (y - gap * 0.68) +
                ' Q' + (edge) + ' ' + (h * 0.5) + ' ' + (w + delta * 6) + ' -32';
            path.setAttribute('d', curve);
            if (!i) {
                svg.style.setProperty('--spr-flight', 'path("' + curve + '")');
                const spark = svg.querySelector('.spr-spark');
                if (spark) spark.setAttribute('transform', 'translate(' + (x - bend) + ' ' + y + ')');
            }
        });
    }

    const instances = new Map();
    const globalEvents = new AbortController();

    // The artwork moves with the document. Only the copy receives the bounded E01 offset.
    function homeJoin(root, sig) {
        const svg = root.querySelector('.spr-join svg');
        if (!svg) return;
        const lead = root.querySelector('.spr-hero__lead'), copy = lead.firstElementChild;
        const metrics = root.querySelector('.spr-metrics'), story = root.querySelector('#cau-chuyen');
        const art = lead.querySelector('.spr-e01'), spine = art.querySelector('g').children[3];
        if (!story || !spine) return;
        const storySvg = story.querySelector('.spr-story__spine');
        const storyIntro = story.querySelector('.spr-story__intro');
        const storyValues = story.querySelector('.spr-values');
        const prodSec = root.querySelector('.spr-products--home');
        const prodSvg = prodSec?.querySelector('.spr-products__spine');
        const prodTitle = prodSec?.querySelector('#spr-products-title');
        const prodGrid = prodSec?.querySelector('.spr-products__grid');
        const prodAll = prodSec?.querySelector('.spr-products__all');
        const aiSec = root.querySelector('#dich-vu-cong-nghe');
        const aiMapEl = aiSec?.querySelector('.spr-ai-map');
        const coopSec = root.querySelector('#quy-trinh-hop-tac');
        // E07 D2: keep the C exit and bend through the gap only on a horizontal CTA.
        let tailLayout = '';
        function drawTail(){
         const section=root.querySelector('#tu-van'),arc=tailArc;
         if(!section||!arc||!arc.dataset.tailX||!root.querySelector('.spr-foot'))return;
         const existing = section.querySelector('.spr-tail-d2');
         section.classList.add('spr-tail-ready');

         const box=section.getBoundingClientRect(),card=section.firstElementChild.getBoundingClientRect();
         const w=box.width,h=card.bottom-box.top,y=root.querySelector('.spr-foot').getBoundingClientRect().top-box.top;
         const start=+arc.dataset.tailX-box.left;
         const layout=[w,h,y,start,card.left-box.left,card.width];
         for(const el of section.querySelectorAll('.spr-container > div,.spr-button')){
             const r=el.getBoundingClientRect();
             layout.push(r.left-box.left,r.top-box.top,r.width,r.height);
         }
         const key=layout.join(',');
         if(existing && tailLayout===key)return;
         tailLayout=key;
         existing?.remove();
         const paint=(name,end,stops)=>'<linearGradient id="'+name+'" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="'+end+'">'+stops.map(([at,c,o])=>'<stop offset="'+at+'" stop-color="'+c+'" stop-opacity="'+o+'"/>').join('')+'</linearGradient>';
         const holes=[...section.querySelectorAll('.spr-container > div,.spr-button')].map((el,i)=>{
         const r=el.getBoundingClientRect();
         const span=r.height+38;
         return paint('fade-area'+i,span,[[0,'black',0],[16/span,'black',1],[1-16/span,'black',1],[1,'black',0]])+
         '<rect transform="translate('+(r.left-box.left-9)+' '+(r.top-box.top-19)+')" width="'+(r.width+18)+'" height="'+span+'" fill="url(#fade-area'+i+')"/>';
         }).join('');
         const path=(d,weight,opacity=1)=>'<path d="'+d+'" stroke-width="'+weight+'" opacity="'+opacity+'" vector-effect="non-scaling-stroke" />';
        return dissolve({section,w,h,y,start,left:card.left-box.left,right:card.right-box.left,holes,paint,path});
        }
        function dissolve({section,w,h,y,start,left,right,holes,paint,path}){

         const small=w<640,gap=y-h,depth=small?28:29,side=small?1:-1;
         const l=left,r=right,span=r-l,m=Math.min(38,l*.64),outer=r+m;
         const base=h+gap*.42, tx=l+span*(small?.64:.42);
         const len=Math.min(small?152:170,w*.255),dy=y+depth-base;
         const route=[[start-35,h*.24,outer,h*.16,outer,h*.61],
         [outer,h*.89,r-span*.07,h+gap*.8,r-span*.24,h+gap*.72],
         [r-span*.40,h+gap*.65,tx+len*.63,base-len*.13,tx,base]];
         const box=section.getBoundingClientRect();
         const copy=section.querySelector('.spr-container > div').getBoundingClientRect();
         const btn=section.querySelector('.spr-button').getBoundingClientRect();
         const free=btn.left-copy.right,custom=free>0;
         if(small){
           // Roll over the shoulder, skim the outside of the button, then return under it.
           const inset=Math.min(56,span*.15), turn=l+span*.33;
           const under=(h+btn.bottom-box.top)*.5;
           route.splice(0,route.length,
             [start+18,16,r-12,19,r-9,58],
             [r-6,97,outer,h*.52,outer,h*.69],
             [outer,h*.91,r-inset,under,r-span*.35,under],
             [l+span*.46,under,turn,under-2,turn,h+2],
             [turn,h+gap*.75,tx-len*.42,base-len*.063,tx,base]);
         }else if(custom){
           const mid=(btn.left+copy.right)/2-box.left, bx=btn.left-box.left;
           const room=Math.min(1,free/210),above=btn.top-box.top;
           const crest=above*.47;
           const reach=Math.min(112,free*.31+14);
           const low=mid-free*.09, valley=above*.64+room*(h*.68-above*.64),peak=bx+34;
           // Join the saved C exit with a vertical tangent at the outside shoulder.
           route.splice(0,1,[start-31,h*.27,low-reach*2.8,above*.24,low-reach*1.6,valley*.66],
                [low-reach*.88,valley*.91,low-reach*.67,valley,low,valley],
                [low+reach*.86,valley,peak-105,crest,peak,crest],
                [peak+130,crest,outer,h*.32,outer,h*.61]);
         }
         const midPoint=(btn.left+copy.right)/2-box.left;
         const extra=route.length-3;

         const bronze='var(--spr-bronze)',gold='var(--spr-gold)';
         const rect='<rect width="'+w+'" height="'+(y+depth+4)+'" fill="white"/>';
         const card='<rect x="'+l+'" width="'+span+'" height="'+h+'" rx="16" fill="black"/>';
         // Feather the side edges as well as the top and bottom of the text masks.
         holes=holes.replace(/<rect transform="translate[(]([^ ]+) ([^)]+)[)]" width="([^"]+)" height="([^"]+)" fill="([^"]+)"\/>/g,(_,x,t,width,height,fill)=>
         [0,3,6,9,12,15].map((pad,i)=>'<rect transform="translate('+(+x-pad)+' '+t+')" width="'+(+width+2*pad-(small ? 5+pad*.5 : 0))+'" height="'+height+'" fill="'+fill+'" opacity="'+[1,.5,.34,.25,.2,.14][i]+'"/>').join(''));
         const defs=paint('drift',h,[[0,gold,.97],[.23,gold,custom?.58:.45],[.55,gold,custom?.53:.18],[.95,gold,.65],[1,gold,.92]])+
         '<mask id="d2-out">'+rect+card+'</mask><mask id="d2-in">'+rect+holes+'</mask>'+
         '<clipPath id="panel-cut"><rect x="'+l+'" width="'+span+'" height="'+h+'" rx="16"/></clipPath>'+
         paint('fall',dy,[[0,bronze,1],[(y-base)/dy-.002,bronze,.88],[(y-base)/dy,gold,.92],[.92,gold,.25],[1,gold,0]]);
         let lines='',tips='';
         for(let i=-2;i<=2;i++){
         const a=Math.abs(i),opacity=[.65,.34,.19][a],weight=[1.6,1,.85][a];
         let x=start,t=0,d='M'+(start+i*1.2)+' 0';
         // Offset each fibre along the local normal so the bundle turns as one.
         for(const [j,[u,v,b,c,e,f]] of route.entries()){
         for(let k=1;k<=36;k++){
         const z=k/36,q=1-z,X=q*q*q*x+3*q*q*z*u+3*q*z*z*b+z*z*z*e,Y=q*q*q*t+3*q*q*z*v+3*q*z*z*c+z*z*z*f;
         const dx=q*q*(u-x)+2*q*z*(b-u)+z*z*(e-b),dt=q*q*(v-t)+2*q*z*(c-v)+z*z*(f-c);
         const progress=j<=extra?(j+z)/(extra+1):(j-extra+z);
         const spread=custom?1.55*Math.exp(-Math.pow((X-midPoint)/Math.max(40,free*.38),2))*Math.min(1,free/120)*Math.min(1,(1-progress)*6):0;
         const offset=i*(1.2+.8*progress/3+1.1*Math.sin(Math.PI*progress/3)+Math.max(0,spread))/Math.max(.01,Math.hypot(dx,dt));
         d+='L'+(X-dt*offset).toFixed(2)+' '+(Y+dx*offset).toFixed(2);
         }
         x=e;t=f;
         }
         lines+=path(d,weight,opacity);
         const n=i*side;
         tips+=path('M0 '+(n*2)+' C'+len*.4+' '+(n*4+len*.06)+' '+len*.63+' '+(dy*.58+n*6)+' '+len*(1-a*.135)+' '+(dy*(1-a*.18)+n*4),weight,opacity);
         }
         tips+=path('M0 -4 Q'+len*.27+' -12 '+len*.56+' '+dy*.18,.92,.25)+
         path('M0 4 Q'+len*.16+' '+dy*.50+' '+len*.48+' '+dy*.78,.94,.23);
         for(const [x,t,r,o] of [[.65,.42,1.3,.62],[.8,.65,1,.48],[.94,.83,1.35,.43],[1.05,.99,.9,.26]]){
         tips+='<circle cx="'+x*len+'" cy="'+t*dy+'" r="'+r+'" fill="'+(t*dy>=y-base?gold:bronze)+'" stroke="none" opacity="'+o+'"/>';
         }
         section.insertAdjacentHTML('beforeend','<svg class="spr-tail-d2" aria-hidden="true" width="'+w+'" height="'+(y+depth+4)+'" fill="none"><defs>'+defs+'<g id="threads">'+lines+'</g></defs><use href="#threads" stroke="'+bronze+'" mask="url(#d2-out)"/><use href="#threads" stroke="url(#drift)" clip-path="url(#panel-cut)" mask="url(#d2-in)"/><g transform="translate('+tx+' '+base+') scale('+side+' 1)" stroke="url(#fall)">'+tips+'</g></svg>');
        }

        const tailArc = root.querySelector('#tu-van .spr-photon');
        let tailY = 0, tailBottom = 0, tailPath = '', tailPlayed = false, previousTailScroll = scrollY;
        // One small upward glint on the ivory tail after the footer has left the viewport.
        // The CTA spark remains fixed. Do not mount a continuous animation.
        function riseFromTail() {
            if (!tailPath) return;
            if (tailPlayed) {
                if (scrollY + innerHeight > tailBottom) coopArt.querySelector('.spr-tail-rise')?.remove();
                return;
            }
            const up = scrollY < previousTailScroll;
            previousTailScroll = scrollY;
            const bottom = scrollY + innerHeight;
            if (!up || bottom < tailY + 6 || bottom > tailBottom || scrollY > tailY ||
                document.hidden || storedReduced || !motionQuery.matches ||
                root.matches('.spr-locked,.spr-drawer-open,[data-spr-static]') || root.querySelector('dialog[open]') ||
                !CSS.supports('offset-path','path("M0 0 L1 1")') || !coopArt.animate) return;
            tailPlayed = true;
            const point = mkSvg('circle');
            point.setAttribute('class','spr-tail-rise');
            point.setAttribute('r','2.7');
            point.setAttribute('fill','#bf8017');
            point.style.offsetPath = 'path("' + tailPath + '")';
            point.style.offsetAnchor = '0 0';
            point.style.offsetRotate = '0deg';
            point.style.opacity = '0';
            coopArt.append(point);
            const anim = point.animate([
                { offsetDistance:'0%', opacity:0 },
                { offsetDistance:'14%', opacity:.86, offset:.14 },
                { offsetDistance:'62%', opacity:.58, offset:.62 },
                { offsetDistance:'100%', opacity:0 }
            ], { duration:1150, easing:'ease-out' });
            anim.onfinish = anim.oncancel = () => { point.remove(); tailPath = ""; };
        }
        let limit = 0, last = 0, pending = 0;
        function move() {
            pending = 0;
            const dy = root.classList.contains('spr-reduced') ? 0 : Math.min(limit, Math.max(0, scrollY * .2));
            if (dy !== last) copy.style.transform = dy ? 'translateY(' + dy + 'px)' : '';
            last = dy;
        }
        const rect = el => el.getBoundingClientRect();
        function fit() {
            if (sig.signal.aborted) return;
            const box = rect(art), numbers = rect(metrics), row = rect(lead);
            const seam = rect(svg.parentElement).top;
            const cells = [...metrics.children];
            const wide = cells[2].offsetTop === cells[0].offsetTop;
            const left = rect(cells[wide ? 2 : 0]), right = rect(cells[wide ? 3 : 1]);
            const center = (left.right + right.left) / 2;
            limit = innerWidth < 1100 ? 0 : Math.max(0, Math.min(innerWidth >= 1440 ? 64 : 52,
                Math.floor(numbers.top - rect(copy).bottom + last - 64)));
            move();
            if (!box.width || isV13Lab) return;
            // Sample the lower arc before it fades, then follow its tangent into the grid gutter.
            const length = spine.getTotalLength();
            let lo = 0, hi = length;
            for (let j = 0; j < 14; j++) {
                const mid = (lo + hi) / 2;
                if (spine.getPointAtLength(mid).y < 492) lo = mid;
                else hi = mid;
            }
            const p = spine.getPointAtLength(hi), q = spine.getPointAtLength(hi - 1);
            const x = box.left + p.x * box.width / 500, top = box.top + p.y * box.height / 500;
            const end = seam - top, start = numbers.top - top, pad = left.top - numbers.top;
            const reach = start + pad - 5;
            const tail = Math.min(78, parseFloat(getComputedStyle(story).paddingTop) - 5);
            const height = end + tail, curve = Math.min(44, reach * .32);
            const sr = rect(story), ir = storyIntro ? rect(storyIntro) : null, vr = storyValues ? rect(storyValues) : null;
            const twoCol = Boolean(storySvg && ir && vr && vr.left > ir.right + 16);
            const gx = twoCol ? (ir.right + vr.left) / 2 : 0;
            const run = twoCol ? Math.max(60, Math.min(row.width * .36, center - gx))
                : (storySvg ? Math.min(row.width * .26, 150) : Math.min(row.width * .32, 355));
            const joinEndX = twoCol ? gx : center - run;
            svg.style.top = -end + 'px';
            svg.style.height = height + 'px';
            const ink = svg.querySelector('linearGradient');
            ink.setAttribute('y2',height);
            const offsets = [0,reach*.45,reach,end-26,end,end,height];
            [...ink.children].forEach((s,i)=>s.setAttribute('offset',offsets[i]/height));
            if (ink.children[6]) ink.children[6].setAttribute('stop-opacity', storySvg ? (twoCol ? '.62' : '.38') : '0');
            const point = (a,b) => a.toFixed(2)+' '+b.toFixed(2);
            const spread = innerWidth <= 700 ? 1.7 : 3.3;
            [...svg.querySelectorAll('g:first-of-type path')].forEach((el,i)=>{
                const n = (i-2)*spread, c = center+n, ex = joinEndX+n;
                if (storySvg) {
                    el.setAttribute('d','M'+point(x+n,0)+' C'+point(x+n+(p.x-q.x)*curve,(p.y-q.y)*curve)
                        +' '+point(c,reach*.46)+' '+point(c,reach)+' L'+point(c,end-24)
                        +' C'+point(c,end+tail*.66)+' '+point(ex,end+tail*.26)
                        +' '+point(ex,end+tail));
                } else {
                    el.setAttribute('d','M'+point(x+n,0)+' C'+point(x+n+(p.x-q.x)*curve,(p.y-q.y)*curve)
                        +' '+point(c,reach*.46)+' '+point(c,reach)+' L'+point(c,end-24)
                        +' C'+point(c,end+tail*.76)+' '+point(center-run*.68,end+tail*.16+n)
                        +' '+point(center-run,end+tail));
                }
            });
            const [ring,dots,axis] = svg.lastElementChild.children;
            const r = tail*.32, cx = storySvg ? (center + joinEndX) * .5 : center-run*.34, cy = end+tail*.51;
            for (const el of [ring,dots]) {
                el.setAttribute('cx',cx); el.setAttribute('cy',cy); el.setAttribute('r',r*(el===ring?1:1.28));
            }
            axis.setAttribute('d','M'+point(cx-r*2,cy)+'h'+r*4+' M'+point(cx,end+3)+'v'+(tail-6));

            // E03 · Continue the 5-strand bronze body cleanly through Story/Values negative space (legacy /v13/ labs only).
            let storyExitViewportX = 0;
            if (!useLockedDragon && storySvg && sr.width > 0 && sr.height > 0 && ir && vr) {
                const sw = sr.width, sh = sr.height;
                storySvg.setAttribute('viewBox', '0 0 ' + sw.toFixed(1) + ' ' + sh.toFixed(1));
                const endOp = prodSvg ? '.54' : '0';
                const sInk = storySvg.querySelector('#spr-story-ink');
                if (sInk) {
                    sInk.setAttribute('y1', tail.toFixed(1));
                    sInk.setAttribute('y2', sh.toFixed(1));
                    const stops = [...sInk.children];
                    if (twoCol) {
                        const vals = [[0, '.62'], [.24, '.54'], [.58, '.66'], [.86, '.54'], [1, endOp]];
                        vals.forEach(([o, op], idx) => { if (stops[idx]) { stops[idx].setAttribute('offset', o); stops[idx].setAttribute('stop-opacity', op); } });
                    } else {
                        const span = Math.max(1, sh - tail);
                        const t1 = Math.max(.02, Math.min(.22, ((ir.top - sr.top - 16) - tail) / span));
                        const t2 = Math.max(t1 + .08, Math.min(.72, ((ir.bottom - sr.top + 4) - tail) / span));
                        const t3 = Math.max(t2 + .05, Math.min(.92, ((vr.top - sr.top + 8) - tail) / span));
                        const vals = [[0, '.38'], [t1, '.04'], [t2, '.04'], [t3, '.52'], [1, endOp]];
                        vals.forEach(([o, op], idx) => { if (stops[idx]) { stops[idx].setAttribute('offset', o.toFixed(3)); stops[idx].setAttribute('stop-opacity', op); } });
                    }
                }
                const strands = [...storySvg.querySelectorAll('.spr-story__strands path')];
                const [sRing, sDots, sAxis] = storySvg.querySelector('.spr-story__draft')?.children || [];
                const scales = [...storySvg.querySelectorAll('.spr-story__scales path')];
                const x0 = joinEndX - sr.left;
                if (twoCol) {
                    const introBot = ir.bottom - sr.top;
                    const roomBelow = sh - introBot;
                    const midY = Math.min(sh - 44, Math.max(tail + 96, introBot + 22));
                    const exitX = roomBelow >= 58
                        ? Math.max(ir.left - sr.left + 32, Math.min(x0 - 40, sw * 0.31))
                        : Math.max(ir.right - sr.left + 12, x0 - 28);
                    storyExitViewportX = sr.left + exitX;
                    strands.forEach((el, i) => {
                        const n = (i - 2) * spread;
                        const sx = x0 + n, ex = exitX + n;
                        el.setAttribute('d',
                            'M' + point(sx, tail)
                            + ' C' + point(sx, tail + (midY - tail) * .42)
                            + ' ' + point(sx, tail + (midY - tail) * .78)
                            + ' ' + point(sx, midY)
                            + ' C' + point(sx, midY + (sh - midY) * .56)
                            + ' ' + point(ex, midY + (sh - midY) * .42)
                            + ' ' + point(ex, sh));
                    });
                    // Subtle Đông Sơn drafting ring + scale arcs in the lower open pocket beneath intro.
                    if (sRing && sDots && sAxis) {
                        const rx = roomBelow >= 58 ? (x0 + exitX) * .5 : x0;
                        const ry = roomBelow >= 58 ? Math.min(sh - 34, introBot + roomBelow * .46) : sh * .54;
                        const rr = Math.min(24, Math.max(15, (vr.left - ir.right) * .28));
                        sRing.setAttribute('cx', rx.toFixed(1)); sRing.setAttribute('cy', ry.toFixed(1)); sRing.setAttribute('r', rr.toFixed(1));
                        sDots.setAttribute('cx', rx.toFixed(1)); sDots.setAttribute('cy', ry.toFixed(1)); sDots.setAttribute('r', (rr * 1.32).toFixed(1));
                        sAxis.setAttribute('d', 'M' + point(rx - rr * 1.9, ry) + 'h' + (rr * 3.8).toFixed(1) + ' M' + point(rx, ry - rr * 1.55) + 'v' + (rr * 3.1).toFixed(1));
                    }
                    scales.forEach((el, idx) => {
                        const sy = tail + (midY - tail) * (.32 + idx * .18);
                        const srR = 9 + idx * 1.5;
                        el.setAttribute('d', 'M' + point(x0 - srR, sy - 6) + ' Q' + point(x0 - srR * 1.65, sy) + ' ' + point(x0 - srR * .75, sy + 7));
                    });
                } else {
                    const gapY = Math.min(vr.top - sr.top - 10, (ir.bottom - sr.top + vr.top - sr.top) * .5);
                    const marginX = sw - 16;
                    const exitX = Math.min(sw - 24, sw * .86);
                    storyExitViewportX = sr.left + exitX;
                    strands.forEach((el, i) => {
                        const n = (i - 2) * spread;
                        el.setAttribute('d',
                            'M' + point(x0 + n, tail)
                            + ' C' + point(x0 + n, tail + 88)
                            + ' ' + point(marginX + n, Math.max(tail + 76, gapY - 96))
                            + ' ' + point(marginX + n, gapY)
                            + ' C' + point(marginX + n, gapY + (sh - gapY) * .45)
                            + ' ' + point(exitX + n, sh - 60)
                            + ' ' + point(exitX + n, sh));
                    });
                    if (sRing && sDots && sAxis) {
                        const rx = Math.max(sw - 42, sw * .82), ry = gapY;
                        const rr = 14;
                        sRing.setAttribute('cx', rx.toFixed(1)); sRing.setAttribute('cy', ry.toFixed(1)); sRing.setAttribute('r', rr);
                        sDots.setAttribute('cx', rx.toFixed(1)); sDots.setAttribute('cy', ry.toFixed(1)); sDots.setAttribute('r', (rr * 1.32).toFixed(1));
                        sAxis.setAttribute('d', 'M' + point(rx - rr * 1.7, ry) + 'h' + (rr * 3.4).toFixed(1) + ' M' + point(rx, ry - rr * 1.45) + 'v' + (rr * 2.9).toFixed(1));
                    }
                    scales.forEach(el => el.setAttribute('d', ''));
                }
            }

            // E04 · Continue the 5-strand bronze body cleanly through the Products card gutter toward Services (legacy /v13/ labs only).
            if (!useLockedDragon && prodSvg && prodSec && prodGrid && storyExitViewportX > 0) {
                const pr = rect(prodSec), gr = rect(prodGrid);
                const cards = [...prodGrid.querySelectorAll('.spr-offer')];
                if (pr.width > 0 && pr.height > 0 && cards.length >= 2) {
                    const pw = pr.width, ph = pr.height;
                    prodSvg.setAttribute('viewBox', '0 0 ' + pw.toFixed(1) + ' ' + ph.toFixed(1));
                    const pInk = prodSvg.querySelector('#spr-products-ink');
                    if (pInk) {
                        pInk.setAttribute('y1', '0');
                        pInk.setAttribute('y2', ph.toFixed(1));
                    }
                    const pStrands = [...prodSvg.querySelectorAll('.spr-products__strands path')];
                    const [pRing, pDots, pAxis] = prodSvg.querySelector('.spr-products__draft')?.children || [];
                    const pScales = [...prodSvg.querySelectorAll('.spr-products__scales path')];
                    const c1 = rect(cards[0]), c2 = rect(cards[1]);
                    const tr = prodTitle ? rect(prodTitle) : null;
                    const ar = prodAll ? rect(prodAll) : null;
                    const entryX = storyExitViewportX - pr.left;
                    const sideBySide = c2.left > c1.right + 10;

                    if (sideBySide) {
                        const gutterX = (c1.right + c2.left) / 2 - pr.left;
                        const gridTop = gr.top - pr.top;
                        const gridBot = gr.bottom - pr.top;
                        const titleRight = tr ? (tr.right - pr.left) : 0;
                        // Stay safely clear of #spr-products-title before settling dead-center in the 32px card gutter.
                        const bendY = Math.max(24, Math.min(gridTop - 10, tr ? Math.max(26, tr.top - pr.top - 10) : gridTop * .45));
                        const clearX = Math.max(gutterX, Math.min(gutterX, titleRight + 32));
                        const exitX = Math.min(pw - 48, Math.max(gutterX + 110, pw * 0.70));
                        const exitAnchorY = ar ? Math.min(ph - 16, ar.bottom - pr.top + 14) : ph - 24;
                        pStrands.forEach((el, i) => {
                            const n = (i - 2) * spread;
                            const ex0 = entryX + n, gx = clearX + n, ex1 = exitX + n;
                            el.setAttribute('d',
                                'M' + point(ex0, 0)
                                + ' C' + point(ex0, bendY * .65)
                                + ' ' + point(gx, Math.max(12, gridTop * .22))
                                + ' ' + point(gx, gridTop)
                                + ' L' + point(gx, gridBot)
                                + ' C' + point(gx, gridBot + (ph - gridBot) * .62)
                                + ' ' + point(ex1 - 42, Math.min(ph - 6, exitAnchorY))
                                + ' ' + point(ex1, ph));
                        });
                        // Đông Sơn drafting ring resting cleanly in the open ivory pocket right of "Tất cả sản phẩm".
                        if (pRing && pDots && pAxis) {
                            const btnRight = ar ? (ar.right - pr.left) : pw * .56;
                            const rx = Math.min(pw - 64, Math.max(btnRight + 74, (gutterX + exitX) * .54));
                            const ry = Math.min(ph - 28, gridBot + (ph - gridBot) * .56);
                            const rr = Math.min(22, Math.max(14, (ph - gridBot) * .22));
                            pRing.setAttribute('cx', rx.toFixed(1)); pRing.setAttribute('cy', ry.toFixed(1)); pRing.setAttribute('r', rr.toFixed(1));
                            pDots.setAttribute('cx', rx.toFixed(1)); pDots.setAttribute('cy', ry.toFixed(1)); pDots.setAttribute('r', (rr * 1.32).toFixed(1));
                            pAxis.setAttribute('d', 'M' + point(rx - rr * 1.85, ry) + 'h' + (rr * 3.7).toFixed(1) + ' M' + point(rx, ry - rr * 1.5) + 'v' + (rr * 3).toFixed(1));
                        }
                        // 3 restrained scale arcs tucked cleanly in the upper open approach above the gutter
                        pScales.forEach((el, idx) => {
                            const t = .34 + idx * .18;
                            const sy = gridTop * t;
                            const sx = entryX + (gutterX - entryX) * t;
                            const srR = 8 + idx * 1.2;
                            el.setAttribute('d', 'M' + point(sx + srR, sy - 5) + ' Q' + point(sx + srR * 1.6, sy + 1) + ' ' + point(sx + srR * .65, sy + 6));
                        });
                    } else {
                        // Single-column mobile: curve cleanly down right edge behind Card 1, across 28px gap, exit bottom-left toward Anchor 5.
                        const gapY = (c1.bottom + c2.top) / 2 - pr.top;
                        const exitX = Math.max(24, pw * 0.14);
                        const rEdge = Math.min(pw - 18, pw * 0.86);
                        pStrands.forEach((el, i) => {
                            const n = (i - 2) * spread;
                            el.setAttribute('d',
                                'M' + point(entryX + n, 0)
                                + ' C' + point(entryX + n, Math.max(48, gapY * .32))
                                + ' ' + point(rEdge + n, Math.max(64, gapY - 72))
                                + ' ' + point(rEdge * .74 + n, gapY)
                                + ' C' + point(pw * .32 + n, gapY + 26)
                                + ' ' + point(exitX + n, ph - 96)
                                + ' ' + point(exitX + n, ph));
                        });
                        if (pRing && pDots && pAxis) {
                            const rx = pw * .74, ry = gapY, rr = 12;
                            pRing.setAttribute('cx', rx.toFixed(1)); pRing.setAttribute('cy', ry.toFixed(1)); pRing.setAttribute('r', rr);
                            pDots.setAttribute('cx', rx.toFixed(1)); pDots.setAttribute('cy', ry.toFixed(1)); pDots.setAttribute('r', (rr * 1.32).toFixed(1));
                            pAxis.setAttribute('d', 'M' + point(rx - rr * 1.6, ry) + 'h' + (rr * 3.2).toFixed(1) + ' M' + point(rx, ry - rr * 1.4) + 'v' + (rr * 2.8).toFixed(1));
                        }
                        pScales.forEach(el => el.setAttribute('d', ''));
                    }
                }
            }
        }
        const isV13Lab = root.dataset.trial !== 'r04';
        // Keep the scroll variable on the six small animated groups, not the SVG root.
        const movingFins = new Set();
        let detailObserver;
        const lightMotion = matchMedia('(max-width: 900px), (hover: none), (pointer: coarse)');
        const joinEl = svg.parentElement;
        const dragonNs = 'http://www.w3.org/2000/svg';
        const mkSvg = tag => document.createElementNS(dragonNs, tag);
        let dragonArt = null, servicesArt = null, aiXray = null, coopArt = null, cardTargets = [], dragonFrame = 0, dragonScrollRaf = 0, dragonSettleTimer = 0, dragonIo = null;
        let lastDragonY = scrollY, lastDragonT = performance.now();
        const useLockedDragon = Boolean(!isV13Lab && story && prodSec && storyValues && prodGrid && joinEl);
        // Keep all common layout, motion gates and viewport culling on both variants.
        if (isV13Lab) {
            root.dataset.sprDragon = 'e04';
            if ('IntersectionObserver' in window) {
                const sparks = story.querySelectorAll('.spr-story__photons .spr-sp');
                const watch = new IntersectionObserver(entries=>{
                    for (const e of entries) e.target.toggleAttribute('data-spr-offscreen', !e.isIntersecting);
                }, {rootMargin:'32px 0px'});
                sparks.forEach(e=>watch.observe(e));
                sig.signal.addEventListener('abort',()=>{
                    watch.disconnect();
                    sparks.forEach(e=>e.removeAttribute('data-spr-offscreen'));
                },{once:true});
            }
        }
        if (useLockedDragon) {
            dragonArt = mkSvg('svg');
            dragonArt.classList.add('spr-dragon-body');
            dragonArt.setAttribute('aria-hidden', 'true');
            dragonArt.dataset.sprDragonInview = 'IntersectionObserver' in window ? '0' : '1';
            joinEl.append(dragonArt);
            if (aiSec) {
                servicesArt = mkSvg('svg');
                servicesArt.classList.add('spr-dragon-services');
                servicesArt.setAttribute('aria-hidden', 'true');
                aiSec.prepend(servicesArt);
                if (aiMapEl) {
                    aiXray = mkSvg('svg');
                    aiXray.classList.add('spr-ai-xray');
                    aiXray.setAttribute('aria-hidden', 'true');
                    aiMapEl.prepend(aiXray);
                }
            }
            if (coopSec) {
                coopArt = mkSvg('svg');
                coopArt.classList.add('spr-dragon-coop');
                coopArt.setAttribute('aria-hidden', 'true');
                coopSec.prepend(coopArt);
            }
            cardTargets = [
                { key: 'val', el: storyValues },
                ...[...prodSec.querySelectorAll('.spr-offer__surface')].map((el, i) => ({ key: 'c' + i, el })),
            ].filter(t => t.el);
            for (const t of cardTargets) {
                const xray = mkSvg('svg');
                xray.classList.add('spr-card-xray');
                xray.setAttribute('aria-hidden', 'true');
                t.el.prepend(xray);
                t.xray = xray;
            }
            root.dataset.sprDragon = 'e04';
        }

        // The join and the body emit only absolute M/L/C commands. Flatten each cubic
        // once, then walk its length table in order instead of rewalking the whole
        // SVG for each sample. Bound linear interpolation error by max|B″| / (8*n²).
        function sampleDragon(d, steps, top) {
            const tokens = d.match(/[MLC]|-?\d+(?:\.\d+)?/g);
            const table = [];
            let x = +tokens[1], y = +tokens[2], total = 0;
            table.push({ x, y, at: 0 });
            function add(px, py) {
                total += Math.hypot(px - x, py - y);
                table.push({ x: px, y: py, at: total });
                x = px; y = py;
            }
            for (let k = 3; k < tokens.length;) {
                const command = tokens[k++], ax = +tokens[k++], ay = +tokens[k++];
                if (command === 'L') { add(ax, ay); continue; }
                const x0 = x, y0 = y, bx = +tokens[k++], by = +tokens[k++];
                const ex = +tokens[k++], ey = +tokens[k++];
                const bound = 6 * Math.max(Math.hypot(x0 - 2*ax + bx, y0 - 2*ay + by),
                    Math.hypot(ax - 2*bx + ex, ay - 2*by + ey));
                const segments = Math.max(1, Math.ceil(Math.sqrt(bound / (8 * 0.002))));
                for (let j = 1; j <= segments; j++) {
                    const t = j / segments, u = 1 - t;
                    const a = u*u*u, b = 3*u*u*t, c = 3*u*t*t, e = t*t*t;
                    add(a*x0 + b*ax + c*bx + e*ex, a*y0 + b*ay + c*by + e*ey);
                }
            }
            const samples = [];
            for (let i = 0, k = 1; i <= steps; i++) {
                const target = total * i / steps;
                while (k < table.length - 1 && table[k].at < target) k++;
                const a = table[k-1], b = table[k], t = (target - a.at) / (b.at - a.at || 1);
                const ly = a.y + (b.y - a.y) * t;
                samples.push({ x: a.x + (b.x - a.x) * t, y: ly + top, ly });
            }
            return samples;
        }

        let previousLayout = '', pieceFrame = 0, pieceTimer = 0;
        function cancelPiece() {
            cancelAnimationFrame(pieceFrame);
            clearTimeout(pieceTimer);
            pieceFrame = pieceTimer = 0;
        }
        // Yield a paint between offscreen SVG builds. Never wait for idle or for scrolling.
        function nextPiece(build) {
            pieceFrame = requestAnimationFrame(() => {
                pieceFrame = 0;
                pieceTimer = setTimeout(() => {
                    pieceTimer = 0;
                    if (!sig.signal.aborted) build();
                }, 0);
            });
        }
        function drawLockedDragon() {
            dragonFrame = 0;
            if (!useLockedDragon || sig.signal.aborted || !dragonArt) return;
            const W = joinEl.clientWidth;
            const seam = joinEl.getBoundingClientRect().top;
            const top = svg.getBoundingClientRect().top - seam;
            const unshiftBox = e => {
                const r = e.getBoundingClientRect();
                let dy = 0;
                for (let cur = e; cur && cur !== document.body; cur = cur.parentElement) {
                    const tr = getComputedStyle(cur).transform;
                    if (tr && tr !== 'none') dy += new DOMMatrixReadOnly(tr).m42;
                }
                return { x: r.left, X: r.right, y: r.top - seam - dy, Y: r.bottom - seam - dy };
            };
            const cardsEls = [...prodSec.querySelectorAll('article')];
            if (cardsEls.length < 2 || !storyIntro || !prodTitle || !prodAll) return;
            const introLastP = storyIntro.querySelector('p:last-of-type');
            const introA = storyIntro.querySelector('a');
            const oldPath = svg.querySelector('g path:nth-child(3)')?.getAttribute('d');
            if (!introLastP || !introA || !oldPath || top >= 0 || !W) return;

            const [intro, val, title, one, two, button, end] = [
                storyIntro, storyValues, prodTitle, cardsEls[0], cardsEls[1], prodAll, prodSec
            ].map(unshiftBox);
            const introText = unshiftBox(introLastP);
            const introLink = unshiftBox(introA);
            const H = end.Y - top;
            if (H <= 0) return;

            const lineRects = (sel, scope = root) => [...scope.querySelectorAll(sel)].flatMap(el => {
                let dy = 0;
                for (let cur = el; cur && cur !== document.body; cur = cur.parentElement) {
                    const tr = getComputedStyle(cur).transform;
                    if (tr && tr !== 'none') dy += new DOMMatrixReadOnly(tr).m42;
                }
                const rng = document.createRange();
                rng.selectNodeContents(el);
                return [...rng.getClientRects()].filter(b => b.width > 1 && b.height > 1).map(b => ({ x: b.left, X: b.right, y: b.top - seam - dy, Y: b.bottom - seam - dy }));
            });
            const textLines = lineRects('.spr-story__intro p,.spr-story__intro h2,.spr-story__intro a,#spr-products-title');
            const metricLines = lineRects('.spr-metrics dt,.spr-metrics dd');

            const cards = cardTargets.map(t => ({
                target: t, bounds: unshiftBox(t.el),
                text: lineRects('h2,h3,dt,dd,p,.spr-offer__name,.spr-offer__cta', t.el)
            }));
            const hasServices = Boolean(servicesArt && aiSec);
            const aiH2El = hasServices ? aiSec.querySelector('#spr-summary-title') : null;
            const aiListEl = hasServices ? aiSec.querySelector('.spr-service-overview__list') : null;
            const aiItemEls = hasServices ? [...aiSec.querySelectorAll('.spr-service-overview__item')] : [];
            const aiLinkEls = hasServices ? aiItemEls.map(it => it.querySelector('a.spr-pillar__link')).filter(Boolean) : [];
            const aiIconEls = hasServices ? aiItemEls.map(it => it.querySelector('svg')).filter(Boolean) : [];
            const aiFeatureEl = hasServices ? aiSec.querySelector('.spr-service-feature') : null;
            const aiActionsEl = hasServices ? aiSec.querySelector('.spr-ai-summary__actions') : null;
            const aiBox = hasServices ? unshiftBox(aiSec) : null;
            const aiH2Box = aiH2El ? unshiftBox(aiH2El) : null;
            const aiListBox = aiListEl ? unshiftBox(aiListEl) : null;
            const aiItemBoxes = aiItemEls.map(unshiftBox);
            const aiLinkBoxes = aiLinkEls.map(unshiftBox);
            const aiIconBoxes = aiIconEls.map(unshiftBox);
            const aiFeatureBox = aiFeatureEl ? unshiftBox(aiFeatureEl) : null;
            const aiActionsBox = aiActionsEl ? unshiftBox(aiActionsEl) : null;
            const aiMapBox = aiMapEl ? unshiftBox(aiMapEl) : null;
            const aiTextLines = hasServices ? lineRects('h2,h3,p,a,.spr-button', aiSec) : [];
            const aiMapShields = aiMapEl ? [...aiMapEl.querySelectorAll('figcaption,.spr-ai-map__node,.spr-ai-map__circuit')].map(unshiftBox) : [];
            const hasCoop = Boolean(coopArt && coopSec);
            const coopIntroEl = hasCoop ? coopSec.querySelector('.spr-cooperation__intro > div') : null;
            const coopLinkEl = hasCoop ? coopSec.querySelector('.spr-cooperation__intro a') : null;
            const coopOlEl = hasCoop ? coopSec.querySelector('ol') : null;
            const coopItemEls = hasCoop ? [...coopSec.querySelectorAll('ol > li')] : [];
            const coopBox = hasCoop ? unshiftBox(coopSec) : null;
            const coopIntroBox = coopIntroEl ? unshiftBox(coopIntroEl) : null;
            const coopLinkBox = coopLinkEl ? unshiftBox(coopLinkEl) : null;
            const coopOlBox = coopOlEl ? unshiftBox(coopOlEl) : null;
            const coopItemBoxes = coopItemEls.map(unshiftBox);
            const coopTextLines = hasCoop ? lineRects('h2,h3,p,a,ol > li > div', coopSec) : [];
            const isLight = lightMotion.matches;
            // Compare document-relative layout, independent of scroll and reveal transforms.
            const layout = JSON.stringify([W, top, H, isLight, oldPath, intro, val, title, one, two,
                button, introText, introLink, textLines, metricLines,
                cards.map(c => [c.bounds, c.text]),
                aiBox, aiH2Box, aiListBox, aiItemBoxes, aiLinkBoxes, aiIconBoxes,
                aiFeatureBox, aiActionsBox, aiMapBox, aiTextLines, aiMapShields,
                coopBox, coopIntroBox, coopLinkBox, coopOlBox, coopItemBoxes, coopTextLines], (_, v) =>
                    typeof v === 'number' ? Math.round(v * 16) : v);
            if (layout === previousLayout) return;
            cancelPiece();
            const stage = !previousLayout && aiBox && aiBox.y + seam > innerHeight + 240
                && !location.hash && !window.matchMedia('print').matches;
            previousLayout = layout;
            const introLines = coopIntroEl ? lineRects('h2,p', coopIntroEl) : [];

            const wide = val.x > intro.X + 16;
            const pair = two.x > one.X + 10;
            const small = W < 701;
            const start = oldPath.split(' L')[0];
            const mid = Number(start.split(' ').at(-2));
            const clamp = (v, min, max) => Math.max(min, Math.min(v, max));
            const fmt = v => Number(v.toFixed(2));
            const pt = (a, b) => fmt(a) + ' ' + fmt(b);
            const PI = Math.PI;
            const inBox = (a, b, box, inset = 0) => a >= box.x + inset && a <= box.X - inset && b >= box.y + inset && b <= box.Y - inset;
            const distBox = (a, b, box) => Math.hypot(Math.max(box.x - a, 0, a - box.X), Math.max(box.y - b, 0, b - box.Y));

            // Locked E04-r04 trajectory: Desktop/Tablet Q2 (Đan xen) + Mobile Q1 (Lướt góc)
            let d = start + ' L' + pt(mid, -top - 22);
            const C = (a, b, c, f, ax, ay) => { d += ' C' + pt(a, b - top) + ' ' + pt(c, f - top) + ' ' + pt(ax, ay - top); };
            const gx = (intro.X + val.x) / 2;
            const gap = (one.X + two.x) / 2;
            const edgeL = Math.max(8, Math.min(18, val.x * 0.58));
            const edgeR = W - edgeL;
            const valH = val.Y - val.y, oneH = one.Y - one.y, twoH = two.Y - two.y;
            const exitDesktopX = Math.min(W - 44, Math.max(button.X + 78, W * 0.70));
            let finSpecs, ringSpecs;

            if (wide && pair) {
                const minPkX = Math.max(title.X + 42, introLink.X + 80);
                const maxPkX = Math.max(minPkX + 10, gap - 110);
                const pkX = clamp(W * 0.32, minPkX, maxPkX);
                const pkY = clamp((Math.max(intro.Y + 68, val.Y + 18) + (title.y - 52)) * 0.5, intro.Y + 52, title.y - 42) + 8;
                const vX = val.x + clamp((val.X - val.x) * 0.098, 34, 58), vY = val.y + 32;
                const midGX = Math.max(intro.X + 22, gx - 12), midGY = val.y + valH * 0.60;
                const c1X = one.X - clamp((one.X - one.x) * 0.08, 28, 48), c1Y = one.y + 28;
                const gX = gap - 6, gY = one.y + oneH * 0.375;
                const c2X = two.x + clamp((two.X - two.x) * 0.056, 22, 34), c2Y = one.y + oneH * 0.815;
                C(mid, 44, (mid + vX) * 0.55, vY - 72, vX, vY);
                C(vX - 54, vY + 50, midGX + 28, midGY - 116, midGX, midGY);
                C(midGX - 28, midGY + 116, pkX + 18, pkY - 82, pkX, pkY);
                C(pkX - 14, pkY + 66, c1X - 68, c1Y - 88, c1X, c1Y);
                C(c1X + 38, c1Y + 50, gX - 10, gY - 92, gX, gY);
                C(gX + 10, gY + 92, c2X - 38, c2Y - 94, c2X, c2Y);
                C(c2X + 42, c2Y + 94, exitDesktopX - 106, end.Y - 108, exitDesktopX, end.Y);
                finSpecs = [[34, 1, 96], [midGY + 24, -1, 90], [pkY - 56, -1, 120], [one.y - 54, 1, 100], [gY + 34, -1, 66], [two.Y + 46, 1, 98]];
                ringSpecs = [[(mid + vX) * 0.52, 42, Math.min(82, W * 0.056), PI], [pkX + 46, pkY + 44, 56, -1.28], [exitDesktopX - 58, button.y + 34, 48, 0.78]];
            } else {
                const safeRight = Math.max(edgeR, introText.X + 4);
                const safeLeft = Math.min(edgeL, val.x - 4);
                const titleRoomRight = W - title.X;
                const openProdX = titleRoomRight >= 74
                    ? clamp(Math.max(title.X + 40, W * 0.84), title.X + 34, edgeR - 8)
                    : clamp(W * 0.66, safeLeft + 44, edgeR - 14);
                const openProdY = titleRoomRight >= 74
                    ? clamp(title.y - 2, val.Y + 34, one.y - 36)
                    : clamp((val.Y + title.y) * 0.54, val.Y + 24, title.y - 18);
                const p1Y = Math.min(intro.y + 8, 78);
                const p2Y = Math.max(introText.Y + 2, p1Y + 80);
                const linkPocketX = clamp(Math.max(introLink.X + 38, W * 0.52), introLink.X + 24, safeRight - 36);
                const linkPocketY = (introText.Y + val.y) * 0.5 + 14;
                const vTopX = val.x + clamp(W * 0.055, 16, 26), vTopY = val.y + Math.min(92, valH * 0.17);
                const vMidY = val.y + valH * 0.56;
                const vBotX = val.x + clamp(W * 0.065, 18, 28), vBotY = val.Y + 14;
                C(mid, 28, safeRight - 20, p1Y - 52, safeRight, p1Y);
                C(safeRight + 5, p1Y + 22, safeRight + 5, p2Y - 66, safeRight - 2, p2Y);
                C(safeRight - 10, p2Y + 64, linkPocketX + 78, linkPocketY - 18, linkPocketX, linkPocketY);
                C(linkPocketX - 80, linkPocketY + 18, vTopX + 18, vTopY - 58, vTopX, vTopY);
                C(vTopX - 22, vTopY + 70, safeLeft - 3, vMidY - 96, safeLeft + 1, vMidY);
                C(safeLeft + 5, vMidY + 84, vBotX - 40, vBotY - 36, vBotX + 38, vBotY);
                if (pair) {
                    const c1X = one.X - 42, c1Y = one.y + 28;
                    const gX = gap - 6, gY = one.y + oneH * 0.38;
                    const c2X = two.x + 30, c2Y = one.y + oneH * 0.81;
                    C(vBotX + 94, vBotY + 46, c1X - 70, one.y - 68, c1X, c1Y);
                    C(c1X + 36, c1Y + 50, gX - 10, gY - 90, gX, gY);
                    C(gX + 10, gY + 90, c2X - 36, c2Y - 90, c2X, c2Y);
                    C(c2X + 40, c2Y + 90, exitDesktopX - 96, end.Y - 98, exitDesktopX, end.Y);
                    finSpecs = [[28, 1, 68], [linkPocketY - 16, 1, 64], [val.Y + 34, 1, 76], [gY + 30, -1, 56], [two.Y + 36, 1, 74]];
                    ringSpecs = [[W * 0.76, 32, 42, 2.3], [W * 0.56, val.Y + 48, 38, -1.2]];
                } else {
                    const c1TopX = one.X - clamp(W * 0.048, 14, 24), c1TopY = one.y + Math.min(88, oneH * 0.19);
                    const c1MidY = one.y + oneH * 0.56;
                    const c1BotX = one.X - clamp(W * 0.105, 28, 44), c1BotY = one.Y - 24;
                    const cy = (one.Y + two.y) * 0.5;
                    const c2TopX = two.x + clamp(W * 0.115, 30, 48), c2TopY = two.y + 18;
                    const c2MidY = two.y + twoH * 0.35;
                    const c2BotX = two.x + clamp(W * 0.042, 12, 22), c2BotY = two.Y - 68;
                    const btnMidX = W * 0.53, btnMidY = (button.y + button.Y) * 0.5;
                    const exitMobX = W * 0.66;
                    C(vBotX + 94, vBotY + 42, openProdX - 56, openProdY - 62, openProdX, openProdY);
                    C(openProdX + 28, openProdY + 34, c1TopX - 6, c1TopY - 56, c1TopX, c1TopY);
                    C(c1TopX + 8, c1TopY + 72, safeRight + 2, c1MidY - 64, safeRight, c1MidY);
                    C(safeRight - 2, c1MidY + 68, c1BotX + 30, c1BotY - 46, c1BotX, c1BotY);
                    C(c1BotX - 34, cy + 16, c2TopX + 58, cy - 14, c2TopX, c2TopY);
                    C(c2TopX - 36, c2TopY + 28, safeLeft + 5, c2MidY - 78, safeLeft, c2MidY);
                    C(safeLeft - 5, c2MidY + 82, c2BotX - 18, c2BotY - 90, c2BotX, c2BotY);
                    C(c2BotX + 18, c2BotY + 82, btnMidX - 70, btnMidY - 40, btnMidX, btnMidY);
                    C(btnMidX + 36, btnMidY + 20, exitMobX + 2, end.Y - 20, exitMobX, end.Y);
                    finSpecs = [[32, 1, 62], [linkPocketY - 14, 1, 60], [openProdY - 38, 1, 68], [cy - 2, -1, 44], [button.Y + 8, 1, 44]];
                    ringSpecs = [[W * 0.75, 34, 34, 2.35], [clamp(openProdX - 48, 56, W - 56), Math.max(val.Y + 46, openProdY - 26), 34, -1.25], [W * 0.50, cy, 22, 0.5]];
                }
            }

            const pathEl = mkSvg('path');
            pathEl.setAttribute('d', d);
            const len = pathEl.getTotalLength();
            const step = 3, steps = Math.ceil(len / step);
            const points = sampleDragon(d, steps, top);
            const textGuards = [{ ...intro, Y: introText.Y }, introLink, title];
            const cardOccluders = [val, one, two, button];

            for (let i = 0; i <= steps; i++) {
                const a = points[Math.max(0, i - 2)], b = points[Math.min(steps, i + 2)], p = points[i];
                const l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
                p.nx = (b.y - a.y) / l;
                p.ny = (a.x - b.x) / l;
                let rad = small ? 21 : 40;
                if (p.y < 0) rad = 6.5 + Math.max(0, 1 + p.y / 44) * (rad - 6.5);
                let cl = 999;
                for (const bx of textGuards) cl = Math.min(cl, distBox(p.x, p.y, bx));
                rad = Math.min(rad, Math.max(small ? 11 : 18, cl * 0.78));
                p.r = rad * (0.82 + 0.15 * Math.cos(p.y / 68 + 0.6) + 0.03 * Math.sin(p.x / 23));
                p.inCard = cardOccluders.some(c => inBox(p.x, p.y, c, 1.5));
            }

            const fXY = (i, n = 0) => {
                const p = points[clamp(Math.round(i), 0, steps)];
                return [p.x + p.nx * n, p.ly + p.ny * n];
            };
            const f = (i, n = 0) => { const [ax, ay] = fXY(i, n); return pt(ax, ay); };
            const yAt = y => { const i = points.findIndex(p => p.y >= y); return i < 0 ? steps : i; };
            const fall = (dist, r) => clamp(dist / r, 0, 1);
            const pct = y => ((100 * (y - top)) / H).toFixed(2) + '%';
            const mkRect = (b, pad, fill, rx = 4, op = 1) =>
                '<rect x="' + fmt(b.x - pad) + '" y="' + fmt(b.y - top - pad) + '" width="' + fmt(b.X - b.x + pad * 2) + '" height="' + fmt(b.Y - b.y + pad * 2) + '" rx="' + rx + '" fill="' + fill + '"' + (op < 1 ? ' opacity="' + op + '"' : '') + '/>';
            const paint = (dp, w, o, cls = '', ink = 'url(#spr-d-ink)') =>
                '<path' + (cls ? ' class="' + cls + '"' : '') + ' d="' + dp + '" stroke="' + ink + '" stroke-width="' + w + '" opacity="' + o + '"/>';

            const leftEnv = [], rightEnv = [];
            for (let i = 0; i <= steps; i += 2) {
                const p = points[i], z = fall(p.ly, 56);
                leftEnv.push(pt(p.x - p.nx * p.r * 0.92 * z, p.ly - p.ny * p.r * 0.92 * z));
                rightEnv.unshift(pt(p.x + p.nx * p.r * 0.92 * z, p.ly + p.ny * p.r * 0.92 * z));
            }
            const bodyGlow = '<path class="spr-dragon-glow" d="M' + leftEnv.join(' L') + ' L' + rightEnv.join(' L') + ' Z" fill="url(#spr-d-fill)" stroke="none"/>';

            // Locked B+ morphology: 11 refined harmonic strands + bottom->top upward conduit
            // Bound each card copy to a padded run of the unchanged B+ samples.
            // Retain adjacent segments and all intermediate bends on re-entry.
            for (const card of cards) {
                const b = card.bounds;
                card.first = steps + 1;
                card.last = -1;
                card.strands = card.fins = card.core = '';
                points.forEach((p, i) => {
                    if (!inBox(p.x, p.y, b, -2 * p.r - 32)) return;
                    card.first = Math.min(card.first, Math.max(0, i - 1));
                    card.last = Math.min(steps, i + 1);
                });
            }
            let layers = '', upCoreD = '';
            const count = 5;
            for (let j = -count; j <= count; j++) {
                const u = j / count, coords = [];
                for (let i = 0; i <= steps; i++) {
                    const p = points[i], s = i / steps, z = fall(p.ly, 56), tight = fall(p.r - 4, 19);
                    const phase = s * PI * 6.2 + u * 1.9;
                    let n = p.r * u * (1 - tight * 0.26 * (1 + Math.cos(phase))) + tight * p.r * 0.21 * Math.sin(phase * 1.55) * (1 - u * u);
                    if (!j) n = 0;
                    if (p.r < 12 && Math.abs(j) > 1) n += tight * 0.3 * Math.sin(i / 22);
                    coords.push(f(i, n * z));
                }
                const line = 'M' + coords.join('L');
                if (!j && !isLight) {
                    upCoreD = 'M' + [...coords].reverse().join('L');
                }
                const sw = !j ? 1.68 : Math.abs(j) === 1 ? 1.15 : 0.84;
                const op = !j ? 0.53 : fmt(0.68 - Math.abs(u) * 0.36);
                layers += paint(line, sw, op, !j ? 'core' : '');
                const xsw = !j ? 1.76 : Math.abs(j) === 1 ? 1.18 : 0.86;
                const xop = !j ? 0.55 : fmt(0.76 - Math.abs(u) * 0.40);
                for (const card of cards) {
                    if (card.last < card.first) continue;
                    const segment = 'M' + coords.slice(card.first, card.last + 1).join('L');
                    if (!j) card.core = segment;
                    card.strands += '<path d="' + segment + '" stroke="' + (!j ? '#ffdf86' : '#e8bd51') + '" stroke-width="' + xsw + '" opacity="' + xop + '"/>';
                }
            }

            // Locked B+ hybrid fins anchored strictly at root (0,0) inside translate(stX, stY)
            let fins = '', scales = '', rings = '';
            const finMeta = [];
            for (const [fy, side, size] of finSpecs) {
                const i = yAt(fy), p = points[i], l = (size * 1.14) / step, w = side * size * 0.34;
                const [stX, stY] = fXY(i, side * p.r * 0.24);
                const [tipX, tipY] = fXY(i + l, w);
                let localRays = '';
                for (let k = 0; k <= 4; k++) {
                    const v = k / 4;
                    const [ax, ay] = fXY(i + l * 0.24, side * p.r * 0.54 + w * (0.18 + v * 0.68));
                    const [bx, by] = fXY(i + l * 0.62, w * (0.56 + v * 0.64));
                    localRays += paint('M0 0 C' + pt(ax - stX, ay - stY) + ' ' + pt(bx - stX, by - stY) + ' ' + pt(tipX - stX, tipY - stY), k === 0 ? 1.25 : 0.76, k === 0 ? 0.86 : 0.46);
                    // Cubic curves stay within their control point bounds.
                    for (const card of cards) {
                        const b = card.bounds;
                        if (Math.max(stX, ax, bx, tipX) < b.x - 2 || Math.min(stX, ax, bx, tipX) > b.X + 2 ||
                            Math.max(stY, ay, by, tipY) < b.y - top - 2 || Math.min(stY, ay, by, tipY) > b.Y - top + 2) continue;
                        card.fins += '<path d="M' + pt(stX, stY) + ' C' + pt(ax, ay) + ' ' + pt(bx, by) + ' ' + pt(tipX, tipY) + '" stroke="#f4cd6d" stroke-width="' + (k === 0 ? 1.2 : 0.75) + '" opacity="' + (k === 0 ? 0.82 : 0.42) + '"/>';
                    }
                }
                const idx = finMeta.length;
                finMeta.push({ side, fdur: fmt(9.4 + (idx % 3) * 1.45) + 's', fdel: fmt(-(idx * 1.9)) + 's' });
                fins += '<g class="spr-dragon-fin-anchor" transform="translate(' + pt(stX, stY) + ')"><g class="spr-dragon-fin-drag"><g class="spr-dragon-fin-breath">' + localRays + '</g></g></g>';
            }

            for (let i = yAt(-15); i < steps - 8;) {
                const p = points[i], r = p.r, side = Math.sin(i * 0.09) > 0 ? 1 : -1;
                if (r > 12 && !p.inCard) {
                    for (const j of [0, 1.45]) {
                        const a = i + j;
                        scales += paint('M' + f(a, -r * 0.94) + ' Q' + f(a + 1, -r * 0.42) + ' ' + f(a + 3.6, side * r * 0.08) + ' Q' + f(a + 1, r * 0.42) + ' ' + f(a, r * 0.94), 0.82, 0.54);
                    }
                }
                i += Math.round(15 + r * 0.34);
            }

            for (const [rx, ry, rr, angle] of ringSpecs) {
                const ly = ry - top;
                let piece = '';
                const arc = (a, rad) => pt(rx + Math.cos(a + angle) * rad, ly + Math.sin(a + angle) * rad);
                for (const [rad, a, b, w] of [[1, -2.2, 2.46, 1], [0.94, -2.36, 2.47, 0.6], [0.75, -2.1, 1.9, 0.9], [0.70, -2.6, 2.25, 0.6], [0.42, -1.9, 0.97, 0.8]]) {
                    piece += paint('M' + arc(a, rr * rad) + ' A' + pt(rr * rad, rr * rad) + ' 0 ' + (b - a > PI ? 1 : 0) + ' 1 ' + arc(b, rr * rad), w, 0.46);
                }
                for (let k = -13; k <= 13; k++) {
                    const a = k * 0.145;
                    piece += paint('M' + arc(a - 0.062, rr * 0.91) + 'L' + arc(a, rr * 0.77) + 'L' + arc(a + 0.062, rr * 0.91), 0.9, 0.62);
                    if (k % 3 === 0) piece += paint('M' + arc(a, rr * 0.98) + 'L' + arc(a, rr * 1.09), 0.9, 0.66);
                }
                rings += '<g opacity=".68">' + piece + '</g>';
            }

            const nearSpine = (b, pts) => {
                for (let i = 0; i < pts.length; i += 4) {
                    const p = pts[i];
                    if (distBox(p.x, p.y, b) <= p.r + 18) return true;
                }
                const lastP = pts[pts.length - 1];
                return Boolean(lastP && distBox(lastP.x, lastP.y, b) <= lastP.r + 18);
            };
            // Soft 3-step feathered halo (zero blur): 100% -> 72% -> 40.3% -> 14.1% translucent dragon whisper behind text.
            const softHalo = (mkFn, b) =>
                mkFn(b, 16, 'black', 16, 0.28)
                + mkFn(b, 9, 'black', 11, 0.44)
                + mkFn(b, 3, 'black', 6, 0.65);

            const maskRects = [
                ...textLines.filter(b => nearSpine(b, points)).map(b => softHalo(mkRect, b)),
                ...metricLines.filter(b => nearSpine(b, points)).map(b => softHalo(mkRect, b)),
            ].join('');

            const seamPad = hasServices ? 36 : 0;
            const artH = H + seamPad;
            const pctArt = y => clamp((100 * (y - top)) / artH, 0, 100).toFixed(2) + '%';
            dragonArt.style.top = top + 'px';
            dragonArt.style.height = artH + 'px';
            dragonArt.setAttribute('viewBox', '0 0 ' + W + ' ' + artH);
            for (const fin of movingFins) detailObserver?.unobserve(fin.parentElement);
            movingFins.clear();
            dragonArt.innerHTML =
                '<defs>'
                + '<linearGradient id="spr-d-ink" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="' + fmt(artH) + '">'
                + [[top, '#f5cf74', 0], [top + 48, '#f3cb66', 0.76], [-1, '#ffda7a', 0.96], [0, '#8d5807', 1], [end.Y - 64, '#986313', 0.94], [end.Y, '#986313', hasServices ? 0.90 : 0], ...(hasServices ? [[end.Y + seamPad, '#986313', 0.90]] : [])]
                    .map(([y, c, o]) => '<stop offset="' + pctArt(y) + '" stop-color="' + c + '" stop-opacity="' + o + '"/>').join('')
                + '</linearGradient>'
                + '<linearGradient id="spr-d-pulse" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="' + fmt(artH) + '">'
                + [[top, '#fff0b8', 0], [top + 44, '#ffe28d', 0.92], [-1, '#ffdf86', 1], [0, '#c98818', 0.96], [end.Y - 64, '#b87612', 0.88], [end.Y, '#b87612', 0]]
                    .map(([y, c, o]) => '<stop offset="' + pctArt(y) + '" stop-color="' + c + '" stop-opacity="' + o + '"/>').join('')
                + '</linearGradient>'
                + '<linearGradient id="spr-d-fill" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="' + fmt(artH) + '">'
                + [[top, '#f5cf74', 0], [-1, '#f5cf74', 0.06], [0, '#9a6510', 0.065], [end.Y - 64, '#9a6510', 0.05], [end.Y, '#9a6510', hasServices ? 0.045 : 0], ...(hasServices ? [[end.Y + seamPad, '#9a6510', 0.045]] : [])]
                    .map(([y, c, o]) => '<stop offset="' + pctArt(y) + '" stop-color="' + c + '" stop-opacity="' + o + '"/>').join('')
                + '</linearGradient>'

                + '<mask id="spr-d-safe" maskUnits="userSpaceOnUse" x="0" y="0" width="' + W + '" height="' + fmt(artH) + '"><rect width="' + W + '" height="' + fmt(artH) + '" fill="white"/>' + maskRects + '</mask>'
                + '</defs>'
                + '<g fill="none" stroke-linecap="round" stroke-linejoin="round" mask="url(#spr-d-safe)">'
                + '<g class="spr-dragon-rings">' + rings + '</g>'
                + bodyGlow
                + '<g class="spr-dragon-threads">' + layers + '</g>'
                + '<g class="spr-dragon-fins">' + fins + '</g>'
                + '<g class="spr-dragon-scales">' + scales + '</g>'
                + (isLight ? '' : '<path class="spr-dragon-pulse spr-dragon-pulse--core" pathLength="100" d="' + upCoreD + '" stroke="url(#spr-d-pulse)" stroke-width="' + (small ? 3.0 : 3.4) + '"/>')
                + '</g>';

            applyFlow(dragonArt,"spr-d",points,[...textLines,...metricLines],top);
            // CSP-safe CSSOM custom properties (skip unused motion properties on static mobile/touch devices)
            if (!isLight) {

                dragonArt.querySelectorAll('.spr-dragon-fin-drag').forEach((el, idx) => {
                    const fm = finMeta[idx];
                    if (!fm) return;
                    el.style.setProperty('--spr-dragon-side', String(fm.side));
                    movingFins.add(el);
                    detailObserver?.observe(el.parentElement);
                    el.style.setProperty('--spr-dragon-fdur', fm.fdur);
                    el.style.setProperty('--spr-dragon-fdel', fm.fdel);
                });

            }

            // Locked T1 (Thấm mép) localized edge translucency inside the 3 dark cards (0px on <figure>, zero backdrop-filter)
            const rim = small ? 34 : 46;
            for (const {target: t, bounds: cb, text: cardText, core, strands, fins: cardFins} of cards) {
                const cw = Math.max(1, cb.X - cb.x), ch = Math.max(1, cb.Y - cb.y), lby = cb.y - top;
                t.xray.setAttribute('viewBox', fmt(cb.x) + ' ' + fmt(lby) + ' ' + fmt(cw) + ' ' + fmt(ch));
                t.xray.setAttribute('preserveAspectRatio', 'none');
                // Static T1 feather (8 stepped rects verified visually equivalent to 16 with half mask overdraw).
                let fade = '';
                for (let i = 0; i < 8; i++) {
                    const inset = rim * (0.4 + i * 0.16);
                    if (2 * inset >= Math.min(cw, ch)) break;
                    fade += mkRect(cb, -inset, 'black', 16, fmt(1 / (8 - i)));
                }
                const textShields = cardText.map(b => mkRect(b, 10, 'black', 8, 0.32) + mkRect(b, 5, 'black', 5, 0.88)).join('');
                const mId = 'spr-dm-' + t.key;
                t.xray.innerHTML =
                    '<defs>'
                    + '<mask id="' + mId + '" maskUnits="userSpaceOnUse" x="' + fmt(cb.x) + '" y="' + fmt(lby) + '" width="' + fmt(cw) + '" height="' + fmt(ch) + '">'
                    + '<rect x="' + fmt(cb.x) + '" y="' + fmt(lby) + '" width="' + fmt(cw) + '" height="' + fmt(ch) + '" fill="white"/>'
                    + fade + textShields
                    + '</mask>'
                    + '</defs>'
                    + '<g fill="none" stroke-linecap="round" stroke-linejoin="round" mask="url(#' + mId + ')">'
                    + (core ? '<path d="' + core + '" stroke="#e8bd51" stroke-width="22" opacity="0.045"/>' : '')
                    + '<g opacity="0.34">' + strands + cardFins + '</g>'
                    + '</g>';
            }

            // E05 · Piece 2 tangent-joined dragon spine (11 -> 7 lithe strands) + sparse Services->AI signal bus.
            if (!(hasServices && aiBox && aiH2Box && aiListBox && aiFeatureBox && aiMapBox)) return;
            if (stage) nextPiece(buildServices);
            else buildServices();
            function buildServices() {
                const aiW = Math.max(1, aiBox.X - aiBox.x);
                const aiH = Math.max(1, aiBox.Y - aiBox.y);
                const L = b => ({ x: b.x - aiBox.x, X: b.X - aiBox.x, y: b.y - aiBox.y, Y: b.Y - aiBox.y });
                const h2L = L(aiH2Box), listL = L(aiListBox), featL = L(aiFeatureBox), mapL = L(aiMapBox);
                const actL = aiActionsBox ? L(aiActionsBox) : null;
                const itemLs = aiItemBoxes.map(L), linkLs = aiLinkBoxes.map(L), iconLs = aiIconBoxes.map(L);
                const wideSvc = itemLs.length >= 3 && itemLs[1].x > itemLs[0].X - 4;
                const h2Lines = aiH2El ? lineRects('#spr-summary-title', aiSec).map(L) : [];
                const h2TextRight = h2Lines.length ? Math.max(...h2Lines.map(b => b.X)) : h2L.x + (h2L.X - h2L.x) * 0.42;

                const pEnd = points[steps], pPrev = points[Math.max(0, steps - 2)];
                const tLen = Math.hypot(pEnd.x - pPrev.x, pEnd.y - pPrev.y) || 1;
                const tx0 = (pEnd.x - pPrev.x) / tLen, ty0 = (pEnd.y - pPrev.y) / tLen;
                const startX = pEnd.x - aiBox.x, startY = pEnd.y - aiBox.y;
                const r0 = pEnd.r;

                let d2 = 'M' + pt(startX, startY);
                const C2 = (a, b, c, f, ax, ay) => { d2 += ' C' + pt(a, b) + ' ' + pt(c, f) + ' ' + pt(ax, ay); };
                let fin2Specs = [], ring2Specs = [];

                if (wideSvc) {
                    // Preserve Piece 1's ~45-deg rightward momentum into a long-radius arc across the open right flank -> .spr-ai-map corner -> inward exit.
                    const c1Len = clamp((listL.y - startY) * 0.85, 68, 126);
                    const p1X = clamp(Math.max(startX + 128, listL.X - 24), h2TextRight + 140, aiW - 32);
                    const p1Y = clamp(listL.y + (listL.Y - listL.y) * 0.34, startY + 150, listL.Y - 40);
                    const p2X = clamp(Math.min(aiW - 28, listL.X + Math.min(20, (aiW - listL.X) * 0.42)), mapL.X - 18, aiW - 22);
                    const p2Y = clamp(featL.y + 36, listL.Y + 20, mapL.y + 44);
                    const mSkimX = mapL.X - clamp((mapL.X - mapL.x) * 0.065, 20, 38);
                    const mSkimY = mapL.y + (mapL.Y - mapL.y) * 0.72;
                    const exit2X = clamp(Math.min(mapL.x + (mapL.X - mapL.x) * 0.36, aiW * 0.58), featL.x + 140, aiW - 140);
                    C2(startX + tx0 * c1Len, startY + ty0 * c1Len, p1X - 12, p1Y - 92, p1X, p1Y);
                    C2(p1X + 12, p1Y + 92, p2X + 14, p2Y - 102, p2X, p2Y);
                    C2(p2X - 12, p2Y + 96, mSkimX + 38, mSkimY - 88, mSkimX, mSkimY);
                    C2(mSkimX - 36, mSkimY + 82, exit2X + 98, aiH - 48, exit2X, aiH);
                    fin2Specs = [[Math.min(aiH - 22, mapL.Y + 12), -1, 82]];
                    const rPocket = startX - h2TextRight;
                    if (rPocket >= 120) {
                        const rr = clamp((listL.y - h2L.y) * 0.42, 30, 46);
                        const rx = clamp(startX - rr - 34, h2TextRight + rr + 36, startX + 30);
                        const ry = h2L.y + (h2L.Y - h2L.y) * 0.62;
                        ring2Specs = [[rx, ry, rr, 0.88]];
                    }
                } else {
                    // Organic gentle wave along mobile right open pockets (clears heading & card text naturally, never a stiff straight line).
                    const c1Len = clamp((h2L.y - startY) * 0.72, 26, 48);
                    const edgeR2 = aiW - clamp(aiW * 0.04, 12, 18);
                    const p1X = edgeR2, p1Y = Math.max(startY + 68, h2L.Y + 22);
                    const midSvcY = itemLs.length >= 2 ? (itemLs[0].Y + itemLs[1].y) * 0.5 : listL.y + (listL.Y - listL.y) * 0.38;
                    const midSvcX = clamp(edgeR2 - 22, aiW * 0.78, edgeR2 - 14);
                    const p2X = edgeR2 + 2, p2Y = itemLs.length >= 3 ? itemLs[2].y + 26 : listL.Y - 40;
                    const divGapY = featL.y + 4;
                    const divGapX = clamp(edgeR2 - 20, aiW * 0.80, edgeR2 - 12);
                    const aiParaMidY = (featL.y + mapL.y) * 0.52;
                    const aiParaX = edgeR2 + 2;
                    const mSkimX = mapL.X - clamp(aiW * 0.055, 14, 24);
                    const mSkimY = mapL.y + (mapL.Y - mapL.y) * 0.68;
                    const exit2X = aiW * 0.58;
                    C2(startX + tx0 * c1Len, startY + ty0 * c1Len, p1X - 18, Math.max(startY + 18, h2L.y - 16), p1X, p1Y);
                    C2(p1X + 4, p1Y + 56, midSvcX + 16, midSvcY - 46, midSvcX, midSvcY);
                    C2(midSvcX - 14, midSvcY + 48, p2X + 6, p2Y - 58, p2X, p2Y);
                    C2(p2X - 4, p2Y + 56, divGapX + 18, divGapY - 48, divGapX, divGapY);
                    C2(divGapX - 10, divGapY + 46, aiParaX + 4, aiParaMidY - 56, aiParaX, aiParaMidY);
                    C2(aiParaX - 2, aiParaMidY + 56, mSkimX + 30, mSkimY - 68, mSkimX, mSkimY);
                    C2(mSkimX - 28, mSkimY + 66, exit2X + 64, aiH - 36, exit2X, aiH);
                    fin2Specs = [[Math.min(aiH - 18, mapL.Y + 10), -1, 46]];
                    if (aiW - h2TextRight >= 78) {
                        ring2Specs = [[clamp(aiW - 36, h2TextRight + 36, aiW - 26), h2L.y + (h2L.Y - h2L.y) * 0.48, 20, 2.25]];
                    }
                }

                const p2El = mkSvg('path');
                p2El.setAttribute('d', d2);
                const len2 = p2El.getTotalLength();
                const step2 = 3, steps2 = Math.max(8, Math.ceil(len2 / step2));
                const pts2 = sampleDragon(d2, steps2, 0);
                const rTarget = small ? 13 : 24;
                const textGuards2 = [h2L, ...itemLs.slice(0, 2)];

                for (let i = 0; i <= steps2; i++) {
                    const p = pts2[i];
                    if (i === 0) {
                        p.nx = pEnd.nx;
                        p.ny = pEnd.ny;
                    } else {
                        const a = pts2[Math.max(0, i - 2)], b = pts2[Math.min(steps2, i + 2)];
                        const l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
                        p.nx = (b.y - a.y) / l;
                        p.ny = (a.x - b.x) / l;
                    }
                    const sDist = i * step2;
                    const blend = clamp(sDist / 160, 0, 1);
                    let rad = r0 * (1 - blend) + rTarget * blend;
                    if (blend > 0) {
                        let cl = 999;
                        for (const bx of textGuards2) cl = Math.min(cl, distBox(p.x, p.y, bx));
                        rad = Math.min(rad, Math.max(small ? 10 : 15, cl * 0.72));
                        rad = r0 * (1 - blend) + rad * (0.86 + 0.12 * Math.cos(p.y / 78 + 0.4)) * blend;
                    }
                    p.r = rad;
                    p.inMap = inBox(p.x, p.y, mapL, 1.5);
                }

                const f2XY = (i, n = 0) => {
                    const p = pts2[clamp(Math.round(i), 0, steps2)];
                    return [p.x + p.nx * n, p.y + p.ny * n];
                };
                const f2 = (i, n = 0) => { const [ax, ay] = f2XY(i, n); return pt(ax, ay); };
                const y2At = y => { const i = pts2.findIndex(p => p.y >= y); return i < 0 ? steps2 : i; };
                const paint2 = (dp, w, o, ink = 'url(#spr-d2-ink)') =>
                    '<path d="' + dp + '" stroke="' + ink + '" stroke-width="' + w + '" opacity="' + o + '"/>';
                const mkLocalRect = (b, pad, fill, rx = 4, op = 1) =>
                    '<rect x="' + fmt(b.x - pad) + '" y="' + fmt(b.y - pad) + '" width="' + fmt(b.X - b.x + pad * 2) + '" height="' + fmt(b.Y - b.y + pad * 2) + '" rx="' + rx + '" fill="' + fill + '"' + (op < 1 ? ' opacity="' + op + '"' : '') + '/>';

                const env2L = [], env2R = [];
                for (let i = 0; i <= steps2; i += 2) {
                    const p = pts2[i];
                    env2L.push(pt(p.x - p.nx * p.r * 0.88, p.y - p.ny * p.r * 0.88));
                    env2R.unshift(pt(p.x + p.nx * p.r * 0.88, p.y + p.ny * p.r * 0.88));
                }
                const bodyGlow2 = '<path class="spr-dragon-glow" d="M' + env2L.join(' L') + ' L' + env2R.join(' L') + ' Z" fill="url(#spr-d2-fill)" stroke="none"/>';

                // Bounded overlap indices for T1 Thấm mép inside dark .spr-ai-map
                let mapFirst = steps2 + 1, mapLast = -1;
                pts2.forEach((p, i) => {
                    if (!inBox(p.x, p.y, mapL, -2 * p.r - 24)) return;
                    mapFirst = Math.min(mapFirst, Math.max(0, i - 1));
                    mapLast = Math.min(steps2, i + 1);
                });

                const iTaper = Math.min(steps2, Math.max(8, Math.round(132 / step2)));
                let layers2 = '', mapStrands = '', mapCore = '';
                for (let j = -count; j <= count; j++) {
                    const u = j / count;
                    const outerFade = Math.abs(j) > 3;
                    const stopAt = outerFade ? iTaper : steps2;
                    const coords2 = [];
                    for (let i = 0; i <= stopAt; i++) {
                        const p = pts2[i], s2 = i / steps2, tight = fall(p.r - 4, 19);
                        const phase = PI * 6.2 + s2 * PI * 3.8 + u * 1.9;
                        let n = p.r * u * (1 - tight * 0.26 * (1 + Math.cos(phase))) + tight * p.r * 0.21 * Math.sin(phase * 1.55) * (1 - u * u);
                        if (!j) n = 0;
                        if (p.r < 12 && Math.abs(j) > 1) n += tight * 0.3 * Math.sin((steps + i) / 22);
                        coords2.push(f2(i, n));
                    }
                    const line2 = 'M' + coords2.join('L');
                    const sw = !j ? 1.56 : Math.abs(j) === 1 ? 1.08 : 0.82;
                    const op = !j ? 0.50 : fmt(0.64 - Math.abs(u) * 0.34);
                    layers2 += paint2(line2, sw, op, outerFade ? 'url(#spr-d2-taper)' : 'url(#spr-d2-ink)');
                    if (!outerFade && mapLast >= mapFirst) {
                        const seg = 'M' + coords2.slice(mapFirst, mapLast + 1).join('L');
                        if (!j) mapCore = seg;
                        const xsw = !j ? 1.64 : Math.abs(j) === 1 ? 1.12 : 0.84;
                        const xop = !j ? 0.52 : fmt(0.72 - Math.abs(u) * 0.38);
                        mapStrands += '<path d="' + seg + '" stroke="' + (!j ? '#ffdf86' : '#e8bd51') + '" stroke-width="' + xsw + '" opacity="' + xop + '"/>';
                    }
                }

                let fins2 = '', scales2 = '', rings2 = '';
                for (const [fy, side, size] of fin2Specs) {
                    const i = y2At(fy), p = pts2[i], l = (size * 1.05) / step2, w = side * size * 0.32;
                    const [stX, stY] = f2XY(i, side * p.r * 0.22);
                    const [tipX, tipY] = f2XY(i + l, w);
                    for (let k = 0; k <= 3; k++) {
                        const v = k / 3;
                        const [ax, ay] = f2XY(i + l * 0.24, side * p.r * 0.50 + w * (0.18 + v * 0.66));
                        const [bx, by] = f2XY(i + l * 0.62, w * (0.54 + v * 0.62));
                        fins2 += paint2('M' + pt(stX, stY) + ' C' + pt(ax, ay) + ' ' + pt(bx, by) + ' ' + pt(tipX, tipY), k === 0 ? 1.12 : 0.72, k === 0 ? 0.76 : 0.42);
                    }
                }
                for (let i = 10; i < steps2 - 12;) {
                    const p = pts2[i], r = p.r, side = Math.sin((steps + i) * 0.09) > 0 ? 1 : -1;
                    if (r > (small ? 14 : 12) && !p.inMap) {
                        scales2 += paint2('M' + f2(i, -r * 0.88) + ' Q' + f2(i + 1, -r * 0.38) + ' ' + f2(i + 3.2, side * r * 0.08) + ' Q' + f2(i + 1, r * 0.38) + ' ' + f2(i, r * 0.88), 0.76, 0.44);
                    }
                    i += Math.round(22 + r * 0.48);
                }
                for (const [rx, ry, rr, angle] of ring2Specs) {
                    let piece = '';
                    const arc = (a, rad) => pt(rx + Math.cos(a + angle) * rad, ry + Math.sin(a + angle) * rad);
                    for (const [rad, a, b, w] of [[1, -2.1, 2.3, 0.95], [0.94, -2.25, 2.35, 0.55], [0.74, -1.95, 1.8, 0.82], [0.42, -1.7, 0.9, 0.72]]) {
                        piece += paint2('M' + arc(a, rr * rad) + ' A' + pt(rr * rad, rr * rad) + ' 0 ' + (b - a > PI ? 1 : 0) + ' 1 ' + arc(b, rr * rad), w, 0.42);
                    }
                    for (let k = -11; k <= 11; k++) {
                        const a = k * 0.155;
                        piece += paint2('M' + arc(a - 0.058, rr * 0.90) + 'L' + arc(a, rr * 0.78) + 'L' + arc(a + 0.058, rr * 0.90), 0.82, 0.54);
                        if (k % 3 === 0) piece += paint2('M' + arc(a, rr * 0.98) + 'L' + arc(a, rr * 1.08), 0.82, 0.58);
                    }
                    rings2 += '<g opacity=".62">' + piece + '</g>';
                }

                // Sparse architectural Services -> AI signal bus (1 unified static collector rail for uniform optical weight + 3 desktop pulses).
                let busStatic = '', busPulses = '', busNodes = '';
                const portX = Math.round((mapL.x + mapL.X) * 0.5) + 0.5;
                const portY = Math.round(mapL.y) + 0.5;
                if (wideSvc && linkLs.length >= 3) {
                    const dividerY = featL.y;
                    const busY = Math.round(dividerY - 15) + 0.5;
                    const ch2 = clamp((portY - busY) * 0.25, 4, 9);
                    let minBusX = portX, maxBusX = portX;
                    for (let k = 0; k < 3; k++) {
                        const lnk = linkLs[k];
                        const tx = Math.round(lnk.x + 10) + 0.5;
                        const ty = Math.min(Math.round(lnk.Y + 8) + 0.5, busY - 10);
                        const dir = portX >= tx ? 1 : -1;
                        const ch = Math.abs(portX - tx) > 22 ? clamp((busY - ty) * 0.65, 4, 9) : 0;
                        const joinX = tx + dir * ch;
                        minBusX = Math.min(minBusX, joinX);
                        maxBusX = Math.max(maxBusX, joinX);
                        // Static drop stem from each service link onto the shared collector rail
                        busStatic += '<path d="M' + pt(tx, ty) + ' L' + pt(tx, busY - ch) + (ch ? ' L' + pt(joinX, busY) : '') + '" stroke="#8d5807" stroke-width="1.05" opacity="0.32"/>';
                        busNodes += '<circle cx="' + fmt(tx) + '" cy="' + fmt(ty) + '" r="2.6" fill="#faf7f0" stroke="#8d5807" stroke-width="1" opacity="0.72"/>'
                            + '<circle cx="' + fmt(tx) + '" cy="' + fmt(ty) + '" r="1.15" fill="#986313" opacity="0.78"/>';
                        if (!isLight) {
                            const tapD = ch
                                ? 'M' + pt(tx, ty) + ' L' + pt(tx, busY - ch) + ' L' + pt(joinX, busY)
                                    + ' L' + pt(portX - dir * ch2, busY) + ' L' + pt(portX, busY + ch2) + ' L' + pt(portX, portY)
                                : 'M' + pt(tx, ty) + ' L' + pt(tx, busY) + ' L' + pt(portX, portY);
                            busPulses += '<path class="spr-svc-pulse spr-svc-pulse--' + k + '" pathLength="100" d="' + tapD + '" stroke="#c98818" stroke-width="2.1"/>';
                        }
                    }
                    // Single non-overlapping horizontal rail + chamfered drop into AI port
                    const mainDir = minBusX < portX ? 1 : -1;
                    busStatic += '<path d="M' + pt(minBusX, busY) + ' L' + pt(portX - mainDir * ch2, busY) + ' L' + pt(portX, busY + ch2) + ' L' + pt(portX, portY) + '" stroke="#8d5807" stroke-width="1.05" opacity="0.32"/>';
                    if (maxBusX > portX + ch2) {
                        busStatic += '<path d="M' + pt(maxBusX, busY) + ' L' + pt(portX + ch2, busY) + ' L' + pt(portX, busY + ch2) + '" stroke="#8d5807" stroke-width="1.05" opacity="0.32"/>';
                    }
                    busNodes += '<path d="M' + pt(portX - 8, portY) + ' h16" stroke="#c98818" stroke-width="1.2" opacity="0.52"/>'
                        + '<circle cx="' + fmt(portX) + '" cy="' + fmt(portY) + '" r="3" fill="#faf7f0" stroke="#986313" stroke-width="1.25" opacity="0.88"/>'
                        + '<circle cx="' + fmt(portX) + '" cy="' + fmt(portY) + '" r="1.2" fill="#c98818"/>';
                } else if (iconLs.length >= 3) {
                    const railX = Math.round((iconLs[0].x + iconLs[0].X) * 0.5) + 0.5;
                    for (let k = 0; k < 2; k++) {
                        const yA = Math.round(iconLs[k].Y + 7) + 0.5;
                        const yB = Math.round(iconLs[k + 1].y - 7) + 0.5;
                        if (yB - yA > 8) {
                            busStatic += '<path d="M' + pt(railX, yA) + ' L' + pt(railX, yB) + '" stroke="#8d5807" stroke-width="1.05" opacity="0.34"/>';
                            busNodes += '<circle cx="' + fmt(railX) + '" cy="' + fmt(yA) + '" r="1.8" fill="#986313" opacity="0.68"/>'
                                + '<circle cx="' + fmt(railX) + '" cy="' + fmt(yB) + '" r="1.8" fill="#986313" opacity="0.68"/>';
                        }
                    }
                    const yLastStart = Math.round(iconLs[2].Y + 7) + 0.5;
                    const yDiv = Math.round(featL.y - 24) + 0.5;
                    if (yDiv - yLastStart > 10) {
                        busStatic += '<path d="M' + pt(railX, yLastStart) + ' L' + pt(railX, yDiv) + '" stroke="#8d5807" stroke-width="1.05" opacity="0.34"/>';
                        busNodes += '<circle cx="' + fmt(railX) + '" cy="' + fmt(yLastStart) + '" r="1.8" fill="#986313" opacity="0.68"/>'
                            + '<circle cx="' + fmt(railX) + '" cy="' + fmt(yDiv) + '" r="1.8" fill="#986313" opacity="0.68"/>';
                    }
                    const feedTop = actL ? Math.max(Math.round(actL.Y + 6) + 0.5, portY - 22) : portY - 20;
                    if (portY - feedTop >= 8) {
                        busStatic += '<path d="M' + pt(portX, feedTop) + ' L' + pt(portX, portY) + '" stroke="#8d5807" stroke-width="1.05" opacity="0.36"/>';
                        busNodes += '<circle cx="' + fmt(portX) + '" cy="' + fmt(feedTop) + '" r="1.8" fill="#986313" opacity="0.68"/>'
                            + '<path d="M' + pt(portX - 7, portY) + ' h14" stroke="#c98818" stroke-width="1.15" opacity="0.52"/>'
                            + '<circle cx="' + fmt(portX) + '" cy="' + fmt(portY) + '" r="2.8" fill="#faf7f0" stroke="#986313" stroke-width="1.2" opacity="0.88"/>'
                            + '<circle cx="' + fmt(portX) + '" cy="' + fmt(portY) + '" r="1.1" fill="#c98818"/>';
                    }
                }

                const aiTextLocal = aiTextLines.map(L);
                const mask2Rects = [
                    ...aiTextLocal.filter(b => nearSpine(b, pts2)).map(b => softHalo(mkLocalRect, b)),
                    ...iconLs.filter(b => nearSpine(b, pts2)).map(b => softHalo(mkLocalRect, b)),
                ].join('');
                const aiTop = -36;
                const coopConnected = Boolean(hasCoop && coopBox && coopOlBox);
                const aiBotPad = coopConnected ? 36 : 0;
                const aiFullH = aiH - aiTop + aiBotPad;
                const pct2 = y => clamp((100 * (y - aiTop)) / aiFullH, 0, 100).toFixed(2) + '%';
                const taperEndY = pts2[iTaper]?.y ?? 126;

                if (coopConnected) servicesArt.dataset.sprSeamBot = '1';
                else delete servicesArt.dataset.sprSeamBot;
                servicesArt.setAttribute('viewBox', '0 ' + aiTop + ' ' + fmt(aiW) + ' ' + fmt(aiFullH));
                servicesArt.innerHTML =
                    '<defs>'
                    + '<linearGradient id="spr-d2-ink" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="' + aiTop + '" y2="' + fmt(aiH + aiBotPad) + '">'
                    + [[aiTop, '#986313', 0.90], [0, '#986313', 0.90], [aiH * 0.45, '#986313', 0.78], [Math.max(0, aiH - 56), '#986313', 0.76], [aiH, '#986313', coopConnected ? 0.76 : 0], ...(coopConnected ? [[aiH + aiBotPad, '#986313', 0.76]] : [])]
                        .map(([y, c, o]) => '<stop offset="' + pct2(y) + '" stop-color="' + c + '" stop-opacity="' + o + '"/>').join('')
                    + '</linearGradient>'
                    + '<linearGradient id="spr-d2-taper" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="' + aiTop + '" y2="' + fmt(Math.max(24, taperEndY)) + '">'
                    + '<stop offset="0%" stop-color="#986313" stop-opacity="0.90"/><stop offset="' + clamp((100 * (0 - aiTop)) / (Math.max(24, taperEndY) - aiTop), 0, 45).toFixed(1) + '%" stop-color="#986313" stop-opacity="0.90"/><stop offset="100%" stop-color="#986313" stop-opacity="0"/>'
                    + '</linearGradient>'
                    + '<linearGradient id="spr-d2-fill" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="' + aiTop + '" y2="' + fmt(aiH + aiBotPad) + '">'
                    + [[aiTop, '#9a6510', 0.045], [0, '#9a6510', 0.045], [aiH * 0.5, '#9a6510', 0.036], [Math.max(0, aiH - 56), '#9a6510', 0.032], [aiH, '#9a6510', coopConnected ? 0.032 : 0], ...(coopConnected ? [[aiH + aiBotPad, '#9a6510', 0.032]] : [])]
                        .map(([y, c, o]) => '<stop offset="' + pct2(y) + '" stop-color="' + c + '" stop-opacity="' + o + '"/>').join('')
                    + '</linearGradient>'
                    + '<mask id="spr-d2-safe" maskUnits="userSpaceOnUse" x="0" y="' + aiTop + '" width="' + fmt(aiW) + '" height="' + fmt(aiFullH) + '"><rect y="' + aiTop + '" width="' + fmt(aiW) + '" height="' + fmt(aiFullH) + '" fill="white"/>' + mask2Rects + '</mask>'
                    + '</defs>'
                    + '<g class="spr-dragon-services__body" fill="none" stroke-linecap="round" stroke-linejoin="round" mask="url(#spr-d2-safe)">'
                    + '<g class="spr-dragon-rings">' + rings2 + '</g>'
                    + bodyGlow2
                    + '<g class="spr-dragon-threads">' + layers2 + '</g>'
                    + '<g class="spr-dragon-fins">' + fins2 + '</g>'
                    + '<g class="spr-dragon-scales">' + scales2 + '</g>'
                    + '</g>'
                    + '<g class="spr-svc-bus" fill="none" stroke-linecap="round" stroke-linejoin="round">'
                    + busStatic + busPulses + busNodes
                    + '</g>';

                applyFlow(servicesArt,"spr-d2",pts2,[...aiTextLocal,...iconLs]);
                const p2End = pts2[steps2], p2Prev = pts2[Math.max(0, steps2 - 2)];
                const t2Len = Math.hypot(p2End.x - p2Prev.x, p2End.y - p2Prev.y) || 1;
                const tx2 = (p2End.x - p2Prev.x) / t2Len, ty2 = (p2End.y - p2Prev.y) / t2Len;
                servicesArt.dataset.sprSeam = JSON.stringify({ x: fmt(startX), y: fmt(startY), tx: fmt(tx0), ty: fmt(ty0), r: fmt(r0) });
                servicesArt.dataset.sprExit = JSON.stringify({ x: fmt(p2End.x), y: fmt(p2End.y), tx: fmt(tx2), ty: fmt(ty2), r: fmt(p2End.r) });

                if (aiXray) {
                    const mw = Math.max(1, mapL.X - mapL.x), mh = Math.max(1, mapL.Y - mapL.y);
                    const aiRim = small ? 30 : 42;
                    aiXray.setAttribute('viewBox', fmt(mapL.x) + ' ' + fmt(mapL.y) + ' ' + fmt(mw) + ' ' + fmt(mh));
                    aiXray.setAttribute('preserveAspectRatio', 'none');
                    let fade2 = '';
                    for (let i = 0; i < 8; i++) {
                        const inset = aiRim * (0.4 + i * 0.16);
                        if (2 * inset >= Math.min(mw, mh)) break;
                        fade2 += mkLocalRect(mapL, -inset, 'black', 14, fmt(1 / (8 - i)));
                    }
                    const mapShieldRects = aiMapShields.map(b => {
                        const bl = L(b);
                        return mkLocalRect(bl, 10, 'black', 8, 0.36) + mkLocalRect(bl, 5, 'black', 5, 0.92);
                    }).join('');
                    aiXray.innerHTML =
                        '<defs>'
                        + '<mask id="spr-dm-ai" maskUnits="userSpaceOnUse" x="' + fmt(mapL.x) + '" y="' + fmt(mapL.y) + '" width="' + fmt(mw) + '" height="' + fmt(mh) + '">'
                        + '<rect x="' + fmt(mapL.x) + '" y="' + fmt(mapL.y) + '" width="' + fmt(mw) + '" height="' + fmt(mh) + '" fill="white"/>'
                        + fade2 + mapShieldRects
                        + '</mask>'
                        + '</defs>'
                        + '<g fill="none" stroke-linecap="round" stroke-linejoin="round" mask="url(#spr-dm-ai)">'
                        + (mapCore ? '<path d="' + mapCore + '" stroke="#e8bd51" stroke-width="20" opacity="0.042"/>' : '')
                        + '<g opacity="0.30">' + mapStrands + '</g>'
                        + '</g>';
                }

                // E06 · Piece 3 tangent-joined calm dragon spine (7 -> 5 lithe tail-approach strands, static reading-zone pass).
                if (!coopConnected) return;
                if (stage) nextPiece(buildCooperation);
                else buildCooperation();
                function buildCooperation() {
                    const coopW = Math.max(1, coopBox.X - coopBox.x);
                    const coopH = Math.max(1, coopBox.Y - coopBox.y);
                    const L3 = b => ({ x: b.x - coopBox.x, X: b.X - coopBox.x, y: b.y - coopBox.y, Y: b.Y - coopBox.y });
                    const introL3 = coopIntroBox ? L3(coopIntroBox) : { x: 20, X: coopW * 0.6, y: 36, Y: 120 };
                    const linkL3 = coopLinkBox ? L3(coopLinkBox) : { x: coopW - 180, X: coopW - 20, y: 48, Y: 92 };
                    const olL3 = L3(coopOlBox);
                    const itemL3s = coopItemBoxes.map(L3);
                    const wideCoop = itemL3s.length >= 5 && itemL3s[1].x > itemL3s[0].X - 4;
                    const introLines3 = introLines.map(L3);
                    const introTextRight = introLines3.length ? Math.max(...introLines3.map(b => b.X)) : introL3.X;

                    const startX3 = p2End.x + aiBox.x - coopBox.x;
                    const startY3 = p2End.y + aiBox.y - coopBox.y;
                    const r2End = p2End.r;

                    let d3 = 'M' + pt(startX3, startY3);
                    const C3 = (a, b, c, f, ax, ay) => { d3 += ' C' + pt(a, b) + ' ' + pt(c, f) + ' ' + pt(ax, ay); };
                    let fin3Specs = [], ring3Specs = [];

                    if (wideCoop) {
                        // Follow the actual gutter, including translated headings and subgrid rows.
                        const gapX = (itemL3s[1].X + itemL3s[2].x) / 2;
                        const bendY = (introL3.Y + olL3.y) / 2;
                        const shoulder = Math.max(24, (startX3 - gapX) * 0.43);
                        const c1Len = clamp((bendY - startY3) * 0.34, 22, 58);
                        const exit3X = clamp(olL3.x + (olL3.X - olL3.x) * 0.22, 72, coopW * 0.28);
                        C3(startX3 + tx2 * c1Len, startY3 + ty2 * c1Len,
                            startX3 - shoulder * 0.45, bendY - 12, gapX + shoulder, bendY);
                        C3(gapX + shoulder * 0.4, bendY + 10, gapX - 8, olL3.y, gapX - 4, olL3.y + 42);
                        C3(gapX, olL3.y + 84, gapX + 12, olL3.Y - 62, gapX, olL3.Y - 16);
                        C3(gapX - 14, olL3.Y + 38, exit3X + 46, coopH - 40, exit3X, coopH);
                        fin3Specs = [[olL3.Y + 6, 1, 42]];
                        const pocketW = linkL3.x - introTextRight;
                        if (pocketW >= 150) {
                            const rr = clamp((olL3.y - introL3.y) * 0.28, 24, 36);
                            const rx = clamp(introTextRight + pocketW * 0.54, introTextRight + rr + 24, linkL3.x - rr - 24);
                            const ry = introL3.y + (introL3.Y - introL3.y) * 0.52;
                            ring3Specs = [[rx, ry, rr, -0.78]];
                        }
                    } else {
                        // Mobile / single-column vertical timeline: wide calligraphic S-inflection from Piece 2's leftward exit into the calm right flank, then sweeping inward toward A04 Anchor 8.
                        const edgeR3 = coopW - clamp(coopW * 0.04, 12, 18);
                        const infX = clamp(startX3 - 10, coopW * 0.44, startX3);
                        const infY = Math.max(startY3 + 46, introL3.y + 12);
                        const c1Len = clamp((infY - startY3) * 0.56, 18, 30);
                        const s1Y = Math.max(infY + 112, linkL3.Y + 26);
                        const s1X = edgeR3;
                        const w1Y = itemL3s.length >= 2 ? (itemL3s[0].Y + itemL3s[1].y) * 0.5 + 16 : olL3.y + (olL3.Y - olL3.y) * 0.30;
                        const w1X = clamp(edgeR3 - 18, coopW * 0.80, edgeR3 - 10);
                        const w2Y = itemL3s.length >= 4 ? itemL3s[3].y + 12 : olL3.y + (olL3.Y - olL3.y) * 0.68;
                        const w2X = edgeR3 + 1;
                        const botY = Math.min(coopH - 18, olL3.Y + 6);
                        const botX = clamp(coopW * 0.62, coopW * 0.50, edgeR3 - 48);
                        const mobileShoulder = coopW < 640;
                        const exit3X = mobileShoulder ? coopW * .78 : clamp(coopW * 0.26, 48, 124);
                        C3(startX3 + tx2 * c1Len, startY3 + ty2 * c1Len, infX - 10, infY - 14, infX, infY);
                        C3(infX + 18, infY + 34, s1X - 12, s1Y - 68, s1X, s1Y);
                        C3(s1X + 4, s1Y + 58, w1X + 14, w1Y - 52, w1X, w1Y);
                        C3(w1X - 12, w1Y + 58, w2X + 5, w2Y - 64, w2X, w2Y);
                        if (mobileShoulder) {
                            const dip = coopW * .68;
                            C3(w2X - 4, w2Y + 62, dip, botY - 50, dip, botY);
                            C3(dip, botY + (coopH - botY) * .46, exit3X - 18, coopH - 16, exit3X, coopH);
                        } else {
                            C3(w2X - 4, w2Y + 62, botX + 64, botY - 34, botX, botY);
                            C3(botX - 54, botY + 18, exit3X + 44, coopH - 22, exit3X, coopH);
                        }
                        fin3Specs = [[Math.min(coopH - 16, olL3.Y + 2), 1, 38]];
                    }

                    const p3El = mkSvg('path');
                    p3El.setAttribute('d', d3);
                    const len3 = p3El.getTotalLength();
                    const step3 = small ? 5 : 3, steps3 = Math.max(8, Math.ceil(len3 / step3));
                    const pts3 = sampleDragon(d3, steps3, 0);
                    const rTarget3 = small ? 9.5 : 16;

                    for (let i = 0; i <= steps3; i++) {
                        const p = pts3[i];
                        if (i === 0) {
                            p.nx = p2End.nx;
                            p.ny = p2End.ny;
                        } else {
                            const a = pts3[Math.max(0, i - 2)], b = pts3[Math.min(steps3, i + 2)];
                            const l = Math.hypot(b.x - a.x, b.y - a.y) || 1;
                            p.nx = (b.y - a.y) / l;
                            p.ny = (a.x - b.x) / l;
                        }
                        const sDist = i * step3;
                        const blend = clamp(sDist / 180, 0, 1);
                        let rad = r2End * (1 - blend) + rTarget3 * blend;
                        if (blend > 0) {
                            rad = r2End * (1 - blend) + rad * (0.88 + 0.10 * Math.cos(p.y / 84 + 0.3)) * blend;
                        }
                        if (wideCoop) {
                            const gutter = (itemL3s[2].x - itemL3s[1].X) / 2;
                            const outside = Math.max(0, olL3.y - p.y, p.y - olL3.Y);
                            rad = Math.min(rad, Math.max(6, gutter - 3) + outside * 0.26);
                        }
                        // Narrow five strands towards the single light source.
                        const remaining = (steps3 - i) * step3;
                        const taper = Math.min(1, remaining / 104);
                        p.r = 2.4 + (rad - 2.4) * taper * taper * (3 - 2 * taper);
                    }

                    const f3XY = (i, n = 0) => {
                        const p = pts3[clamp(Math.round(i), 0, steps3)];
                        return [p.x + p.nx * n, p.y + p.ny * n];
                    };
                    const f3 = (i, n = 0) => { const [ax, ay] = f3XY(i, n); return pt(ax, ay); };
                    const y3At = y => { const i = pts3.findIndex(p => p.y >= y); return i < 0 ? steps3 : i; };
                    const paint3 = (dp, w, o, ink = 'url(#spr-d3-ink)') =>
                        '<path d="' + dp + '" stroke="' + ink + '" stroke-width="' + w + '" opacity="' + o + '"/>';

                    const env3L = [], env3R = [];
                    for (let i = 0; i <= steps3; i += 2) {
                        const p = pts3[i];
                        env3L.push(pt(p.x - p.nx * p.r * 0.84, p.y - p.ny * p.r * 0.84));
                        env3R.unshift(pt(p.x + p.nx * p.r * 0.84, p.y + p.ny * p.r * 0.84));
                    }
                    const bodyGlow3 = '<path class="spr-dragon-glow" d="M' + env3L.join(' L') + ' L' + env3R.join(' L') + ' Z" fill="url(#spr-d3-fill)" stroke="none"/>';

                    const iTaper3 = Math.min(steps3, Math.max(8, Math.round(140 / step3)));
                    let layers3 = '';
                    for (let j = -3; j <= 3; j++) {
                        const u = j / count;
                        const outerFade3 = Math.abs(j) > 2;
                        const stopAt3 = outerFade3 ? iTaper3 : steps3;
                        const coords3 = [];
                        for (let i = 0; i <= stopAt3; i++) {
                            const p = pts3[i], s3 = i / steps3, tight = fall(p.r - 4, 19);
                            const phase = PI * 10.0 + s3 * PI * 3.2 + u * 1.9;
                            let n = p.r * u * (1 - tight * 0.26 * (1 + Math.cos(phase))) + tight * p.r * 0.21 * Math.sin(phase * 1.55) * (1 - u * u);
                            if (!j) n = 0;
                            if (p.r < 12 && Math.abs(j) > 1) n += tight * 0.3 * Math.sin((steps + steps2 + i) / 22);
                            coords3.push(f3(i, n));
                        }
                        const line3 = 'M' + coords3.join('L');
                        const sw = !j ? 1.56 : Math.abs(j) === 1 ? 1.08 : 0.82;
                        const op = !j ? 0.50 : fmt(0.64 - Math.abs(u) * 0.34);
                        layers3 += paint3(line3, sw, op, outerFade3 ? 'url(#spr-d3-taper)' : 'url(#spr-d3-ink)');
                    }

                    let fins3 = '', scales3 = '', rings3 = '';
                    for (const [fy, side, size] of fin3Specs) {
                        const i = y3At(fy), p = pts3[i], l = (size * 1.02) / step3, w = side * size * 0.30;
                        const [stX, stY] = f3XY(i, side * p.r * 0.22);
                        const [tipX, tipY] = f3XY(i + l, w);
                        for (let k = 0; k <= 2; k++) {
                            const v = k / 2;
                            const [ax, ay] = f3XY(i + l * 0.24, side * p.r * 0.48 + w * (0.20 + v * 0.62));
                            const [bx, by] = f3XY(i + l * 0.62, w * (0.54 + v * 0.58));
                            fins3 += paint3('M' + pt(stX, stY) + ' C' + pt(ax, ay) + ' ' + pt(bx, by) + ' ' + pt(tipX, tipY), k === 0 ? 1.04 : 0.68, k === 0 ? 0.68 : 0.38);
                        }
                    }
                    for (let i = 12; i < steps3 - 14;) {
                        const p = pts3[i], r = p.r, side = Math.sin((steps + steps2 + i) * 0.09) > 0 ? 1 : -1;
                        if (r > (small ? 11 : 11.5)) {
                            scales3 += paint3('M' + f3(i, -r * 0.84) + ' Q' + f3(i + 1, -r * 0.36) + ' ' + f3(i + 2.8, side * r * 0.08) + ' Q' + f3(i + 1, r * 0.36) + ' ' + f3(i, r * 0.84), 0.72, 0.36);
                        }
                        i += Math.round(28 + r * 0.62);
                    }
                    for (const [rx, ry, rr, angle] of ring3Specs) {
                        let piece = '';
                        const arc = (a, rad) => pt(rx + Math.cos(a + angle) * rad, ry + Math.sin(a + angle) * rad);
                        for (const [rad, a, b, w] of [[1, -1.9, 2.05, 0.9], [0.74, -1.75, 1.65, 0.76]]) {
                            piece += paint3('M' + arc(a, rr * rad) + ' A' + pt(rr * rad, rr * rad) + ' 0 ' + (b - a > PI ? 1 : 0) + ' 1 ' + arc(b, rr * rad), w, 0.38);
                        }
                        for (let k = -9; k <= 9; k++) {
                            const a = k * 0.165;
                            piece += paint3('M' + arc(a - 0.055, rr * 0.90) + 'L' + arc(a, rr * 0.79) + 'L' + arc(a + 0.055, rr * 0.90), 0.76, 0.46);
                            if (k % 3 === 0) piece += paint3('M' + arc(a, rr * 0.98) + 'L' + arc(a, rr * 1.07), 0.76, 0.50);
                        }
                        rings3 += '<g opacity=".52">' + piece + '</g>';
                    }

                    const coopTextLocal = coopTextLines.map(L3);
                    const mask3Rects = coopTextLocal.filter(b => nearSpine(b, pts3)).map(b => softHalo(mkLocalRect, b)).join('');
                    const coopTop = -36;
                    const coopFullH = coopH - coopTop;
                    const pct3 = y => clamp((100 * (y - coopTop)) / coopFullH, 0, 100).toFixed(2) + '%';
                    const taper3EndY = pts3[iTaper3]?.y ?? 128;

                    coopArt.setAttribute('viewBox', '0 ' + coopTop + ' ' + fmt(coopW) + ' ' + fmt(coopFullH));
                    coopArt.innerHTML =
                        '<defs>'
                        + '<linearGradient id="spr-d3-ink" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="' + coopTop + '" y2="' + fmt(coopH) + '">'
                        + [[coopTop, '#986313', 0.76], [0, '#986313', 0.76], [coopH * 0.48, '#986313', 0.66], [Math.max(0, coopH - 48), '#986313', 0.62], [coopH, '#986313', 0.75]]
                            .map(([y, c, o]) => '<stop offset="' + pct3(y) + '" stop-color="' + c + '" stop-opacity="' + o + '"/>').join('')
                        + '</linearGradient>'
                        + '<linearGradient id="spr-d3-taper" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="' + coopTop + '" y2="' + fmt(Math.max(24, taper3EndY)) + '">'
                        + '<stop offset="0%" stop-color="#986313" stop-opacity="0.76"/><stop offset="' + clamp((100 * (0 - coopTop)) / (Math.max(24, taper3EndY) - coopTop), 0, 45).toFixed(1) + '%" stop-color="#986313" stop-opacity="0.76"/><stop offset="100%" stop-color="#986313" stop-opacity="0"/>'
                        + '</linearGradient>'
                        + '<linearGradient id="spr-d3-fill" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="' + coopTop + '" y2="' + fmt(coopH) + '">'
                        + [[coopTop, '#9a6510', 0.032], [0, '#9a6510', 0.032], [coopH * 0.5, '#9a6510', 0.025], [Math.max(0, coopH - 48), '#9a6510', 0.022], [coopH, '#9a6510', 0]]
                            .map(([y, c, o]) => '<stop offset="' + pct3(y) + '" stop-color="' + c + '" stop-opacity="' + o + '"/>').join('')
                        + '</linearGradient>'
                        + '<mask id="spr-d3-safe" maskUnits="userSpaceOnUse" x="0" y="' + coopTop + '" width="' + fmt(coopW) + '" height="' + fmt(coopFullH) + '"><rect y="' + coopTop + '" width="' + fmt(coopW) + '" height="' + fmt(coopFullH) + '" fill="white"/>' + mask3Rects + '</mask>'
                        + '</defs>'
                        + '<g class="spr-dragon-coop__body" fill="none" stroke-linecap="round" stroke-linejoin="round" mask="url(#spr-d3-safe)">'
                        + '<g class="spr-dragon-rings">' + rings3 + '</g>'
                        + bodyGlow3
                        + '<g class="spr-dragon-threads">' + layers3 + '</g>'
                        + '<g class="spr-dragon-fins">' + fins3 + '</g>'
                        + '<g class="spr-dragon-scales">' + scales3 + '</g>'
                        + '</g>';

                    applyFlow(coopArt,"spr-d3",pts3,coopTextLocal);
                    const p3End = pts3[steps3], p3Prev = pts3[Math.max(0, steps3 - 2)];
                    const t3Len = Math.hypot(p3End.x - p3Prev.x, p3End.y - p3Prev.y) || 1;
                    coopArt.dataset.sprSeam = JSON.stringify({ x: fmt(startX3), y: fmt(startY3), tx: fmt(tx2), ty: fmt(ty2), r: fmt(r2End) });
                    coopArt.dataset.sprExit = JSON.stringify({ x: fmt(p3End.x), y: fmt(p3End.y), tx: fmt((p3End.x - p3Prev.x) / t3Len), ty: fmt((p3End.y - p3Prev.y) / t3Len), r: fmt(p3End.r) });
                    if (tailArc) {
                        tailArc.dataset.tailX = String(coopBox.x + p3End.x);
                        tailArc.dataset.tailSlope = String(Math.abs((p3End.y - p3Prev.y) / (p3End.x - p3Prev.x || 1)));
                        drawTail();
                        const arcBounds = tailArc.getBoundingClientRect();
                        tailY = arcBounds.top + scrollY;
                        tailBottom = arcBounds.bottom + scrollY;
                        const length = Math.max(24, Math.min(150, (coopH - olL3.Y) * 2.15));
                        tailPath = 'M' + pts3.slice(-Math.ceil(length / step3)).reverse()
                            .map(p => pt(p.x, p.y)).join(' L');
                    }
                }
            }
        }

        // Coalesce pageshow, font readiness and ResizeObserver notifications.
        // A changing mobile address bar alone does not affect the measured layout.
        let previousWidth = 0, fontTimer = 0, fontsWaited = false;
        function afterFonts() {
            clearTimeout(fontTimer);
            fontTimer = 0;
            fitAll();
        }
        function fitAll() {
            if (dragonFrame || sig.signal.aborted) return;
            dragonFrame = requestAnimationFrame(() => {
                dragonFrame = 0;
                if (sig.signal.aborted) return;
                previousWidth = innerWidth;
                fit();
                if (!useLockedDragon || fontTimer) return;
                // Delay only the first expensive build while text metrics are settling.
                if (!previousLayout && document.fonts?.status === 'loading' && !fontsWaited) {
                    fontsWaited = true;
                    fontTimer = setTimeout(afterFonts, 450);
                    document.fonts.ready.then(afterFonts);
                    return;
                }
                drawLockedDragon();
            });
        }

        if (useLockedDragon) {
            let lastDragVal = '0';
            const setDrag = val => {
                if (val === lastDragVal) return;
                lastDragVal = val;
                for (const fin of movingFins) {
                    if (fin.parentElement.hasAttribute('data-spr-offscreen')) continue;
                    fin.style.setProperty('--spr-dragon-drag', val);
                }
            };
            const resetDrag = () => {
                setDrag('0');
                dragonArt.removeAttribute('data-spr-fast');
            };
            window.addEventListener('scroll', () => {
                if (lightMotion.matches) return;
                riseFromTail();
                if (root.classList.contains('spr-reduced') || root.hasAttribute('data-spr-static') || document.hidden || dragonArt.dataset.sprDragonInview === '0') {
                    resetDrag();
                    return;
                }
                if (!dragonScrollRaf) {
                    dragonScrollRaf = requestAnimationFrame(() => {
                        dragonScrollRaf = 0;
                        const now = performance.now();
                        const dt = Math.max(16, Math.min(75, now - lastDragonT));
                        const dy = scrollY - lastDragonY;
                        lastDragonY = scrollY;
                        lastDragonT = now;
                        const vel = dy / dt;
                        if (Math.abs(vel) > 1.7 && !dragonArt.hasAttribute('data-spr-fast')) dragonArt.setAttribute('data-spr-fast', '');
                        const drag = dy >= 0 ? Math.max(0, Math.min(1, vel * 0.42)) : Math.max(0, Math.min(0.18, Math.abs(vel) * 0.08));
                        setDrag(String(Number(drag.toFixed(2))));
                        clearTimeout(dragonSettleTimer);
                        dragonSettleTimer = setTimeout(resetDrag, 140);
                    });
                }
            }, { ...sig, passive: true });

            if ('IntersectionObserver' in window) {
                let storyVis = false, prodVis = false;
                const syncVis = () => {
                    const active = (storyVis || prodVis) && !document.hidden && !lightMotion.matches;
                    const v = active ? '1' : '0';
                    if (dragonArt.dataset.sprDragonInview === v) return;
                    dragonArt.dataset.sprDragonInview = v;
                    if (!active) resetDrag();
                    lastDragonY = scrollY;
                    lastDragonT = performance.now();
                };
                // Observe each stable anchor rather than the animated child transform.
                detailObserver = new IntersectionObserver(entries => {
                    for (const {target, isIntersecting} of entries) {
                        if (!target.isConnected) continue;
                        target.toggleAttribute('data-spr-offscreen', !isIntersecting);
                        if (!isIntersecting && target.classList.contains('spr-dragon-fin-anchor')) {
                            target.firstElementChild?.style.removeProperty('--spr-dragon-drag');
                        }
                    }
                }, {rootMargin:'32px 0px'});
                const sparks = story.querySelectorAll('.spr-story__photons .spr-sp');
                for (const spark of sparks) detailObserver.observe(spark);
                sig.signal.addEventListener('abort', () => {
                    detailObserver.disconnect();
                    movingFins.clear();
                    for (const spark of sparks) spark.removeAttribute('data-spr-offscreen');
                }, {once:true});
                dragonIo = new IntersectionObserver(entries => {
                    for (const e of entries) {
                        if (e.target === story) storyVis = e.isIntersecting;
                        if (e.target === prodSec) prodVis = e.isIntersecting;
                    }
                    syncVis();
                }, {rootMargin:'-144px 0px'});
                dragonIo.observe(story);
                dragonIo.observe(prodSec);
                lightMotion.addEventListener('change', () => { syncVis(); fitAll(); }, sig);
                document.addEventListener('visibilitychange', syncVis, sig);
            }
        }

        const ro = window.ResizeObserver ? new ResizeObserver(fitAll) : null;
        const tailObserver = useLockedDragon && tailArc && window.ResizeObserver ? new ResizeObserver(drawTail) : null;
        tailObserver?.observe(tailArc.parentElement);
        [lead,copy,metrics,story,prodSec,aiSec,coopSec,root.querySelector('.spr-hero')].filter(Boolean).forEach(el=>ro?.observe(el));
        window.addEventListener('scroll',()=>{if(limit && !pending && (last < limit || scrollY * .2 < limit)) pending=requestAnimationFrame(move)}, {...sig,passive:true});
        window.addEventListener('resize', () => { if (!ro || innerWidth !== previousWidth) fitAll(); }, sig);
        window.addEventListener('pageshow',fitAll,sig);
        document.fonts?.ready.then(fitAll);
        sig.signal.addEventListener('abort',()=>{
            ro?.disconnect();
            dragonIo?.disconnect();
            cancelAnimationFrame(pending);
            clearTimeout(fontTimer);
            cancelPiece();
            cancelAnimationFrame(dragonFrame);
            cancelAnimationFrame(dragonScrollRaf);
            clearTimeout(dragonSettleTimer);
            dragonArt?.remove();
            servicesArt?.remove();
            aiXray?.remove();
            coopArt?.remove();
            tailObserver?.disconnect();
            root.querySelector('.spr-tail-d2')?.remove();
            root.querySelector('.spr-tail-ready')?.classList.remove('spr-tail-ready');
            for (const t of cardTargets) t.xray?.remove();
            delete root.dataset.sprDragon;
            copy.style.transform='';
        },{once:true});
        fitAll();
        return move;
    }


    function mount(root) {
        if (!root || !(root instanceof Element)) return null;
        if (instances.has(root)) dispose(root);

        const events = new AbortController();
        const sig = { signal: events.signal };
        const panel=document.querySelector('#trial');
        const choices=panel.querySelectorAll('[data-mode]');
        let syncCopy, trialController;
        function compare(mode) {
            if (mode===root.dataset.trial) return;
            trialController?.abort();
            trialController=new AbortController();
            root.dataset.trial=mode;
            syncCopy=homeJoin(root,{signal:trialController.signal});
            for (const e of choices) e.setAttribute('aria-pressed',String(e.dataset.mode===mode));
            for (const a of root.querySelectorAll('a[hreflang]')) {
                const u=new URL(a.href);
                u.searchParams.set('mode',mode);
                a.href=u.href;
            }
        }
        compare(new URL(location.href).searchParams.get('mode')==='r04'?'r04':'r05');
        sig.signal.addEventListener('abort',()=>trialController.abort(),{once:true});
        panel.addEventListener('click',event=>{
            const button=event.target.closest('button');
            if (!button) return;
            if (button.dataset.mode) {
                compare(button.dataset.mode);
                const u=new URL(location.href);
                u.searchParams.set('mode',button.dataset.mode);
                history.replaceState(history.state,'',u);
            } else {
                const small=panel.classList.toggle('small');
                button.setAttribute('aria-expanded',String(!small));
                button.textContent=small?'⇄':'−';
            }
        },sig);
        const visible = new Set();
        const restCovered = new Set();
        const metricMap = new Map();
        const pendingReveals = new Set();
        const revealTimers = new Set();
        let sections = [];
        let allowedZones = [];
        let restZones = [];
        let reveals = [];
        let observed = new Set();
        let activeArc = null;
        let activeImage = null;
        let imageCtrl = null;
        let mobileAiMap = null;
        let mobileAiDeep = false;
        let mobileAiTimer = 0;
        let coopSection = null;
        let rescanScheduled = false;
        let disposed = false;
        let activeRafCount = 0;
        let prevOverlayOpen = false;
        let prevToggleKey = '';
        const lightDeviceQuery = typeof window.matchMedia === 'function'
            ? window.matchMedia('(max-width: 900px), (hover: none), (pointer: coarse)')
            : { matches: false };

        function cancelMetricRaf(block) {
            if (block.raf) {
                cancelAnimationFrame(block.raf);
                block.raf = 0;
                activeRafCount = Math.max(0, activeRafCount - 1);
            }
        }
        function restoreMetrics(block) {
            cancelMetricRaf(block);
            for (const item of block.items) {
                if (item.dd.textContent !== item.original) item.dd.textContent = item.original;
            }
        }
        function runMetrics(block) {
            if (block.raf || disposed) return;
            const duration = 850;
            const start = performance.now();
            activeRafCount++;
            function tick(now) {
                if (disposed) {
                    block.raf = 0;
                    activeRafCount = Math.max(0, activeRafCount - 1);
                    return;
                }
                let done = true;
                for (const item of block.items) {
                    if (item.target <= 1) continue;
                    const elapsed = now - start - item.delay;
                    if (elapsed <= 0) {
                        item.dd.textContent = item.prefix + '0' + item.suffix;
                        done = false;
                        continue;
                    }
                    const progress = Math.min(1, elapsed / duration);
                    if (progress < 1) {
                        const eased = 1 - Math.pow(1 - progress, 3);
                        item.dd.textContent = item.prefix + Math.round(item.target * eased) + item.suffix;
                        done = false;
                    } else {
                        item.dd.textContent = item.original;
                    }
                }
                if (done) {
                    block.raf = 0;
                    activeRafCount = Math.max(0, activeRafCount - 1);
                } else {
                    block.raf = requestAnimationFrame(tick);
                }
            }
            block.raf = requestAnimationFrame(tick);
        }

        function createMetricBlock(el) {
            return {
                el,
                started: false,
                raf: 0,
                items: [...el.querySelectorAll('dd')].map((dd, i) => {
                    const original = dd.dataset.sprOrig ?? dd.textContent;
                    dd.dataset.sprOrig = original;
                    const match = original.match(/^([^\d]*)(\d+)(.*)$/);
                    return {
                        dd,
                        original,
                        prefix: match ? match[1] : '',
                        target: match ? parseInt(match[2], 10) : 0,
                        suffix: match ? match[3] : '',
                        delay: i * 70,
                    };
                }),
            };
        }

        function finishReveal(el) {
            if (!el) return;
            el.dataset.sprRevealed = '1';
            el.dataset.sprRevealState = 'done';
            pendingReveals.delete(el);
        }

        function triggerReveal(el, instant) {
            if (!el || el.dataset.sprRevealed === '1') return;
            el.dataset.sprRevealed = '1';
            pendingReveals.delete(el);
            if (instant || computeState().reduced) {
                el.dataset.sprRevealState = 'done';
                return;
            }
            el.dataset.sprRevealState = 'in';
            const onEnd = () => {
                if (!disposed && el.dataset.sprRevealState === 'in') {
                    el.dataset.sprRevealState = 'done';
                }
            };
            el.addEventListener('animationend', onEnd, { once: true, signal: events.signal });
            const tid = setTimeout(() => {
                revealTimers.delete(tid);
                onEnd();
            }, 1250);
            revealTimers.add(tid);
        }

        const hasIO = typeof window.IntersectionObserver === 'function';
        const io = hasIO ? new IntersectionObserver(entries => {
            if (disposed) return;
            const vh = window.innerHeight || 1;
            let stateDirty = false;
            for (const entry of entries) {
                const target = entry.target;
                if (pendingReveals.has(target)) {
                    if (entry.isIntersecting && entry.intersectionRatio >= 0.05) {
                        triggerReveal(target, false);
                        if (!sections.includes(target) && !metricMap.has(target) && !allowedZones.includes(target) && !restZones.includes(target)) {
                            io.unobserve(target);
                            observed.delete(target);
                        }
                    } else if (entry.boundingClientRect && entry.boundingClientRect.bottom <= 0) {
                        triggerReveal(target, true);
                        if (!sections.includes(target) && !metricMap.has(target) && !allowedZones.includes(target) && !restZones.includes(target)) {
                            io.unobserve(target);
                            observed.delete(target);
                        }
                    }
                }
                if (entry.intersectionRatio >= (target.classList.contains('spr-hero__art') ? 0.5 : 0.05)) { visible.add(target); stateDirty = true; }
                else { visible.delete(target); stateDirty = true; }

                if (target === coopSection && coopSection.dataset.sprCoopRelay === 'armed') {
                    if (entry.isIntersecting && entry.intersectionRatio >= 0.05) {
                        coopSection.dataset.sprCoopPlayed = '1';
                        if (computeState().reduced || lightDeviceQuery.matches) {
                            coopSection.dataset.sprCoopRelay = 'done';
                        } else {
                            coopSection.dataset.sprCoopRelay = 'in';
                            const tid = setTimeout(() => {
                                revealTimers.delete(tid);
                                if (!disposed && coopSection?.dataset.sprCoopRelay === 'in') {
                                    coopSection.dataset.sprCoopRelay = 'done';
                                }
                            }, 1250);
                            revealTimers.add(tid);
                        }
                    } else if (entry.boundingClientRect && entry.boundingClientRect.bottom <= 0) {
                        coopSection.dataset.sprCoopPlayed = '1';
                        coopSection.dataset.sprCoopRelay = 'done';
                    }
                }

                if (restZones.includes(target)) {
                    const ratioOfViewport = (entry.intersectionRect?.height || 0) / vh;
                    const coopCalm = !lightDeviceQuery.matches
                        && target.id === 'quy-trinh-hop-tac'
                        && entry.intersectionRatio >= 0.85
                        && entry.boundingClientRect.top <= vh * 0.36
                        && entry.boundingClientRect.bottom >= vh * 0.45;
                    if (entry.isIntersecting && (ratioOfViewport >= 0.85 || coopCalm)) restCovered.add(target);
                    else restCovered.delete(target);
                    stateDirty = true;
                }
            }
            if (pendingReveals.size) {
                for (const el of [...pendingReveals]) {
                    if (el.getBoundingClientRect().bottom <= 0) {
                        triggerReveal(el, true);
                        if (!sections.includes(el) && !metricMap.has(el) && !allowedZones.includes(el) && !restZones.includes(el)) {
                            io.unobserve(el);
                            observed.delete(el);
                        }
                    }
                }
            }
            if (stateDirty) update();
        }, { threshold: [0, 0.05, 0.5, 0.85] }) : null;

        const ro = typeof window.ResizeObserver === 'function'
            ? new ResizeObserver(() => { if (!disposed && activeArc) fitArc(activeArc); })
            : null;

        function disarmMobileAi(dropMoving = false) {
            if (mobileAiTimer) {
                clearTimeout(mobileAiTimer);
                mobileAiTimer = 0;
            }
            if (!mobileAiMap) return;
            mobileAiMap.classList.remove('spr-running');
            if (dropMoving) mobileAiMap.classList.remove('spr-moving');
        }
        function syncMobileAi() {
            if (disposed || !mobileAiMap || !lightDeviceQuery.matches) return;
            const st = computeState();
            if (!mobileAiDeep || st.reduced || st.hidden || st.modalOpen) {
                disarmMobileAi(st.reduced);
                return;
            }
            if (mobileAiTimer) clearTimeout(mobileAiTimer);
            mobileAiTimer = setTimeout(() => {
                mobileAiTimer = 0;
                if (disposed || !mobileAiMap || !mobileAiDeep || !lightDeviceQuery.matches) return;
                const cur = computeState();
                if (cur.reduced || cur.hidden || cur.modalOpen) return;
                mobileAiMap.classList.add('spr-moving', 'spr-running');
            }, 220);
        }
        const mobileAiIo = hasIO ? new IntersectionObserver(entries => {
            if (disposed) return;
            for (const entry of entries) {
                if (entry.target === mobileAiMap) {
                    mobileAiDeep = entry.isIntersecting && entry.intersectionRatio >= 0.35;
                    syncMobileAi();
                }
            }
        }, { threshold: [0, 0.35] }) : null;
        window.addEventListener('scroll', () => {
            if (!mobileAiDeep || !mobileAiMap || !lightDeviceQuery.matches) return;
            if (mobileAiMap.classList.contains('spr-running')) {
                mobileAiMap.classList.remove('spr-running');
            }
            syncMobileAi();
        }, { ...sig, passive: true });

        function bindImage(img) {
            if (activeImage === img) return;
            imageCtrl?.abort();
            imageCtrl = null;
            activeImage = img || null;
            if (activeImage) {
                imageCtrl = new AbortController();
                activeImage.addEventListener('load', update, { signal: imageCtrl.signal });
            }
        }

        function syncTargets() {
            if (disposed) return;
            prevToggleKey = '';
            // Home invitation keeps its responsive arc and resting spark, without a motion observer.
            // E05 keeps Services->AI pulses and AI chip static on touch/mobile devices (Priority 5 budget).
            sections = [...root.querySelectorAll(SECTION_SEL)].filter(el => {
                if (root.dataset.sprDragon === 'e04' && el.closest('#tu-van')) return false;
                if (root.dataset.sprDragon === 'e04' && lightDeviceQuery.matches && el.matches('.spr-ai-summary')) return false;
                return true;
            });
            const explicitZones = [...root.querySelectorAll('[data-spr-space-zone]')];
            const mainEl = root.querySelector('main');
            allowedZones = explicitZones.length ? explicitZones : (mainEl ? [mainEl] : [root]);
            restZones = [...root.querySelectorAll(REST_SEL)];

            // Reconcile metrics blocks: cancel & drop detached, add new
            const currentMetrics = new Set(root.querySelectorAll('.spr-metrics'));
            for (const [el, block] of metricMap.entries()) {
                if (!currentMetrics.has(el)) {
                    restoreMetrics(block);
                    metricMap.delete(el);
                }
            }
            for (const el of currentMetrics) {
                if (!metricMap.has(el)) metricMap.set(el, createMetricBlock(el));
            }

            // Reconcile invite SVG ResizeObserver
            const nextArc = root.querySelector('.spr-invite .spr-photon');
            if (nextArc !== activeArc) {
                if (ro && activeArc) ro.unobserve(activeArc);
                activeArc = nextArc;
                if (activeArc) {
                    fitArc(activeArc);
                    if (ro) ro.observe(activeArc);
                }
            }

            // Reconcile hero art image load listener (without leaking)
            const art = root.querySelector('[data-spr-motion]');
            bindImage(art?.querySelector('img') || null);

            // Reconcile mobile settle-activated AI chip observer (zero cost during fast fling)
            const nextMobileAi = (root.dataset.sprDragon === 'e04' && lightDeviceQuery.matches)
                ? root.querySelector('.spr-ai-map')
                : null;
            if (nextMobileAi !== mobileAiMap) {
                if (mobileAiIo && mobileAiMap) mobileAiIo.unobserve(mobileAiMap);
                disarmMobileAi(true);
                mobileAiDeep = false;
                mobileAiMap = nextMobileAi;
                if (mobileAiMap && mobileAiIo) mobileAiIo.observe(mobileAiMap);
            }

            // Reconcile one-shot desktop Cooperation connector relay (never hides steps, runs once, never replays on scroll back)
            coopSection = root.dataset.sprDragon === 'e04' ? root.querySelector('#quy-trinh-hop-tac') : null;
            const vh = window.innerHeight || 1;
            const stNow = computeState();
            if (coopSection) {
                if (coopSection.dataset.sprCoopPlayed === '1' || stNow.reduced || !io || lightDeviceQuery.matches) {
                    coopSection.dataset.sprCoopRelay = 'done';
                    coopSection.dataset.sprCoopPlayed = '1';
                } else if (coopSection.dataset.sprCoopRelay !== 'in' && coopSection.dataset.sprCoopRelay !== 'done') {
                    const cr = coopSection.getBoundingClientRect();
                    if (cr.bottom <= 0) {
                        coopSection.dataset.sprCoopPlayed = '1';
                        coopSection.dataset.sprCoopRelay = 'done';
                    } else {
                        coopSection.dataset.sprCoopRelay = 'armed';
                    }
                }
            }

            // Reconcile one-shot reveal elements (never hide above-the-fold or under reduced motion)
            reveals = [...root.querySelectorAll('[data-spr-reveal]')];
            const revealSet = new Set(reveals);
            for (const el of [...pendingReveals]) {
                if (!revealSet.has(el)) pendingReveals.delete(el);
            }
            const siblingCount = new Map();
            for (const el of reveals) {
                const kind = el.dataset.sprReveal;
                if ((kind === 'card' || kind === 'process') && el.parentElement) {
                    const idx = siblingCount.get(el.parentElement) || 0;
                    siblingCount.set(el.parentElement, idx + 1);
                    if (idx > 0 && !el.style.getPropertyValue('--spr-reveal-delay')) {
                        el.style.setProperty('--spr-reveal-delay', 'calc(' + Math.min(idx, 4) + ' * var(--spr-stagger, 70ms))');
                    }
                }
                if (el.dataset.sprRevealed === '1') continue;
                if (stNow.reduced || !io || (root.dataset.sprDragon === 'e04' && lightDeviceQuery.matches)) {
                    finishReveal(el);
                    continue;
                }
                if (el.dataset.sprRevealState === 'armed' || el.dataset.sprRevealState === 'in') {
                    if (el.dataset.sprRevealState === 'armed') pendingReveals.add(el);
                    continue;
                }
                const rect = el.getBoundingClientRect();
                if (rect.top < vh * 0.96) {
                    finishReveal(el);
                } else {
                    el.dataset.sprRevealState = 'armed';
                    pendingReveals.add(el);
                }
            }

            // Reconcile IntersectionObserver targets
            const nextObserved = new Set([...sections, ...currentMetrics, ...allowedZones, ...restZones, ...pendingReveals]);
            if (io) {
                for (const el of observed) {
                    if (!nextObserved.has(el)) {
                        io.unobserve(el);
                        visible.delete(el);
                        restCovered.delete(el);
                    }
                }
                for (const el of nextObserved) {
                    if (!observed.has(el)) io.observe(el);
                }
            } else {
                visible.clear();
                for (const el of nextObserved) visible.add(el);
            }
            observed = nextObserved;
        }

        function computeState() {
            const osLocked = !motionQuery.matches;
            const attrStatic = root.hasAttribute('data-spr-static');
            const locked = osLocked || attrStatic;
            const stop = locked || storedReduced;
            const modalOpen = root.classList.contains('spr-drawer-open') ||
                root.classList.contains('spr-locked') ||
                Boolean(root.querySelector('dialog[open]'));
            const templateAllowsFar = root.dataset.sprSpaceDensity !== 'none' &&
                !root.hasAttribute('data-spr-space-static');
            const zoneVisible = !hasIO || allowedZones.some(z => visible.has(z));
            const fullyInRest = restCovered.size > 0;
            const farAllowed = templateAllowsFar && zoneVisible && !fullyInRest;
            const farRunning = !stop && !document.hidden && !modalOpen && farAllowed;
            return { osLocked, attrStatic, locked, reduced: stop, hidden: document.hidden, modalOpen, templateAllowsFar, zoneVisible, fullyInRest, farAllowed, farRunning };
        }

        function update() {
            if (disposed) return;
            const st = computeState();
            if (st.reduced || st.hidden || st.modalOpen || lightDeviceQuery.matches) {
                root.querySelector('.spr-tail-rise')?.getAnimations().forEach(anim => anim.cancel());
            }
            root.classList.toggle('spr-reduced', st.reduced);
            syncCopy?.();
            const nextSpaceState = st.farRunning ? 'running' : 'paused';
            if (root.dataset.sprSpaceState !== nextSpaceState) {
                root.dataset.sprSpaceState = nextSpaceState;
            }

            const photons = root.querySelector('.spr-space__photons');
            if (photons) photons.classList.toggle('spr-running', st.farRunning);

            // Sync footer motion toggles only when reduced/locked state changes (avoids DOM churn on scroll)
            const toggleKey = (st.reduced ? '1' : '0') + (st.locked ? '1' : '0');
            if (toggleKey !== prevToggleKey) {
                prevToggleKey = toggleKey;
                root.querySelectorAll('[data-spr-reduce]').forEach(toggle => {
                    toggle.checked = st.reduced;
                    toggle.disabled = st.locked;
                    toggle.setAttribute('aria-disabled', String(st.locked));
                    if (toggle.parentElement) {
                        toggle.parentElement.title = st.locked ? (toggle.dataset.sprLocked || '') : '';
                        toggle.parentElement.hidden = false;
                    }
                });
            }

            const art = root.querySelector('[data-spr-motion]');
            const img = activeImage;
            for (const section of sections) {
                const imgReady = section !== art || !img || img.naturalWidth > 0;
                const enabled = !st.reduced && imgReady;
                const isVis = visible.has(section);
                section.classList.toggle('spr-moving', enabled && (isVis || section.classList.contains('spr-moving')));
                section.classList.toggle('spr-running', enabled && isVis && !st.hidden && !st.modalOpen);
            }
            syncMobileAi();

            if (st.reduced) {
                if (coopSection && coopSection.dataset.sprCoopRelay !== 'done') {
                    coopSection.dataset.sprCoopPlayed = '1';
                    coopSection.dataset.sprCoopRelay = 'done';
                }
                for (const el of reveals) {
                    if (el.dataset.sprRevealState === 'armed' || el.dataset.sprRevealState === 'in') {
                        finishReveal(el);
                    }
                }
            }

            for (const block of metricMap.values()) {
                if (st.reduced) {
                    restoreMetrics(block);
                    block.el.classList.remove('spr-moving');
                } else if (st.hidden || st.modalOpen) {
                    cancelMetricRaf(block);
                } else if (!block.started && visible.has(block.el)) {
                    block.started = true;
                    block.el.classList.add('spr-moving');
                    runMetrics(block);
                }
            }
        }

        function scheduleRescan() {
            if (disposed || rescanScheduled) return;
            rescanScheduled = true;
            queueMicrotask(() => {
                rescanScheduled = false;
                if (disposed) return;
                syncTargets();
                update();
            });
        }

        // Observe DOM replacements (product switches, Elementor re-renders, modal/overlay state)
        const mo = typeof window.MutationObserver === 'function' ? new MutationObserver(records => {
            if (disposed) return;
            for (const rec of records) {
                if (rec.type === 'childList') {
                    let hasEl = false;
                    for (const n of rec.addedNodes) { if (n.nodeType === 1) { hasEl = true; break; } }
                    if (!hasEl) for (const n of rec.removedNodes) { if (n.nodeType === 1) { hasEl = true; break; } }
                    if (hasEl) {
                        scheduleRescan();
                        return;
                    }
                    continue;
                }
                if (rec.type === 'attributes') {
                    if (rec.attributeName === 'open' && rec.target?.tagName === 'DIALOG') {
                        scheduleRescan();
                        return;
                    }
                    if (rec.target === root) {
                        if (rec.attributeName === 'class') {
                            const overlayNow = root.classList.contains('spr-drawer-open') || root.classList.contains('spr-locked');
                            if (overlayNow !== prevOverlayOpen) {
                                prevOverlayOpen = overlayNow;
                                scheduleRescan();
                                return;
                            }
                            continue;
                        }
                        if (rec.attributeName !== 'data-spr-space-state') {
                            scheduleRescan();
                            return;
                        }
                    }
                }
            }
        }) : null;
        if (mo) {
            prevOverlayOpen = root.classList.contains('spr-drawer-open') || root.classList.contains('spr-locked');
            mo.observe(root, {
                childList: true,
                subtree: true,
                attributes: true,
                attributeFilter: ['class', 'open', 'data-spr-static', 'data-spr-space-density', 'data-spr-space-static']
            });
        }

        // ALL listeners bound with AbortController signal — zero leaks on dispose/refresh!
        root.addEventListener('change', event => {
            if (!event.target?.matches?.('[data-spr-reduce]')) return;
            writePreference(event.target.checked);
            for (const ctrl of instances.values()) ctrl.update();
        }, sig);
        root.addEventListener('spr:productchange', scheduleRescan, sig);
        window.addEventListener('storage', event => {
            if (event.key === STORAGE_KEY || event.key === null) {
                readPreference();
                update();
            }
        }, sig);
        window.addEventListener('pageshow', () => {
            readPreference();
            scheduleRescan();
        }, sig);
        if (!ro) {
            window.addEventListener('resize', () => { if (activeArc) fitArc(activeArc); }, sig);
        }
        motionQuery.addEventListener('change', update, sig);
        document.addEventListener('visibilitychange', update, sig);

        const controller = {
            root,
            update,
            rescan: () => { syncTargets(); update(); },
            replayReveals: () => {
                if (disposed || computeState().reduced) return 0;
                const targets = [...root.querySelectorAll('[data-spr-reveal]')];
                const vh = window.innerHeight || 1;
                let count = 0;
                for (const el of targets) {
                    delete el.dataset.sprRevealed;
                    el.dataset.sprRevealState = 'armed';
                    pendingReveals.add(el);
                    count++;
                }
                requestAnimationFrame(() => {
                    if (disposed) return;
                    for (const el of targets) {
                        const rect = el.getBoundingClientRect();
                        if (rect.bottom > 0 && rect.top < vh * 0.98) {
                            triggerReveal(el, false);
                        } else if (rect.bottom <= 0) {
                            triggerReveal(el, true);
                        } else if (io) {
                            io.observe(el);
                            observed.add(el);
                        }
                    }
                });
                return count;
            },
            state: () => ({
                mounted: !disposed,
                ...computeState(),
                activeRafCount,
                observedCount: observed.size,
                sectionCount: sections.length,
                metricCount: metricMap.size,
                revealPendingCount: pendingReveals.size,
                revealTotalCount: reveals.length,
            }),
            dispose: () => {
                if (disposed) return;
                disposed = true;
                events.abort();
                imageCtrl?.abort();
                io?.disconnect();
                mobileAiIo?.disconnect();
                disarmMobileAi(true);
                mobileAiMap = null;
                mobileAiDeep = false;
                ro?.disconnect();
                mo?.disconnect();
                for (const tid of revealTimers) clearTimeout(tid);
                revealTimers.clear();
                if (coopSection) coopSection.dataset.sprCoopRelay = 'done';
                coopSection = null;
                for (const el of reveals) {
                    el.dataset.sprRevealState = 'done';
                    el.dataset.sprRevealed = '1';
                }
                pendingReveals.clear();
                for (const section of sections) section.classList.remove('spr-moving', 'spr-running');
                for (const block of metricMap.values()) {
                    restoreMetrics(block);
                    block.el.classList.remove('spr-moving');
                }
                metricMap.clear();
                visible.clear();
                restCovered.clear();
                observed.clear();
                root.removeAttribute('data-spr-space-state');
                root.classList.remove('spr-reduced');
                instances.delete(root);
            }
        };

        instances.set(root, controller);
        syncTargets();
        update();
        return controller;
    }

    function dispose(root) {
        const ctrl = instances.get(root);
        if (ctrl) ctrl.dispose();
    }

    function refresh(target) {
        if (target instanceof Element) {
            return mount(target);
        }
        const roots = [...document.querySelectorAll('.spr-root')];
        for (const existing of [...instances.keys()]) {
            if (!roots.includes(existing)) dispose(existing);
        }
        for (const root of roots) mount(root);
        return instances.size;
    }

    function destroy() {
        globalEvents.abort();
        for (const ctrl of [...instances.values()]) ctrl.dispose();
    }

    document.addEventListener('spr:motion-refresh', () => refresh(), { signal: globalEvents.signal });

    window.sprMotion = {
        version: 'v1.3-D03',
        mount,
        dispose,
        refresh,
        destroy,
        replayReveals: root => {
            const target = root || document.querySelector('.spr-root');
            return instances.get(target)?.replayReveals() ?? 0;
        },
        count: () => instances.size,
        state: root => {
            const target = root || document.querySelector('.spr-root');
            return instances.get(target)?.state() || null;
        }
    };

    refresh();
})();
