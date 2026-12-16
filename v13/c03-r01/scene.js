(()=>{
 const stage=document.querySelector('main'),bar=document.querySelector('header');
 const farBg=document.querySelector('#far-bg'),rails=document.querySelector('#near-rails'),field=document.querySelector('#photons');
 const scrollBtns=[...document.querySelectorAll('[data-scroll]')],stillBtn=document.querySelector('#still');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const qs=new URLSearchParams(location.search);
 let scrollMode=qs.get('scroll')==='sync'?'sync':'depth';
 let still=false;
 try{if(localStorage.getItem('sphoton.reduceMotion')==='1')still=true}catch{}

 // Build 3 depth tiers inside #photons preserving exact C01-r01 Full (14 dots) geometry & keyframes
 const tiers={
  far:Object.assign(document.createElement('div'),{className:'tier t-far'}),
  mid:Object.assign(document.createElement('div'),{className:'tier t-mid'}),
  near:Object.assign(document.createElement('div'),{className:'tier t-near'})
 };
 field.append(tiers.far,tiers.mid,tiers.near);
 const dots=[
  [8,36,2,44,7],[26,74,2,50,34],[46,24,1.8,38,17],[63,88,2,55,14],
  [93,59,1.8,46,31],[39,91,2,53,40],[16,54,1.6,48,22],[81,32,2,42,32],
  [35,51,3,26,8],[85,78,2.8,31,20],[56,62,2.5,23,16],[12,93,3,29,4],
  [23,81,4,18,6],[75,66,4,18,15]
 ];
 dots.forEach(([x,y,d,duration,phase],i)=>{
  const type=i<8?'far':i<12?'mid':'near';
  const node=document.createElement('div');
  node.className='dot '+type+(i===13?' last':'');
  node.style.left=x+'%';node.style.top=y+'%';
  node.style.animationDuration=duration+'s';node.style.animationDelay=-phase+'s';
  const r=d/2;
  node.innerHTML='<svg viewBox="-8 -8 16 16">'+(i>=12?'<circle r="5" fill="#e8bd51" opacity=".15"/><path d="M0 1L1 8" stroke="#e8bd51" opacity=".55"/>':'')+'<circle r="'+r+'" fill="#e8bd51" stroke="#855806" stroke-width=".65"/>'+(i>=12?'<circle r=".9" fill="#faf7f0"/>':'')+'</svg>';
  tiers[type].append(node);
 });

 // Shared coordinate system (reads exact A04/B04 axes exposed by b04-r01/scene.js)
 const marks=[
  {id:'anchor-head',label:'01 · ĐẦU · 1:1',pick:a=>a.points[0][1],cls:''},
  {id:'join-1',label:'NỐI 01 · ĐEN–NGÀ · 0 PX',pick:a=>a.seam,cls:'seam'},
  {id:'anchor-lake',label:'03 · THÂN · 1:1',pick:a=>a.points[4][1],cls:'on-ivory right'},
  {id:'join-2',label:'NỐI 02 · NGÀ–ĐEN · 0 PX',pick:a=>a.points[6][1],cls:'seam on-ivory'},
  {id:'anchor-tail',label:'05 · ĐUÔI · 1:1',pick:a=>a.points[8][1],cls:''}
 ];
 const markEls=marks.map(m=>{
  const el=document.createElement('div');
  el.id=m.id;el.className='mark'+(m.cls?' '+m.cls:'');
  const tag=document.createElement('span');tag.className='tag';tag.textContent=m.label;
  el.append(tag);rails.append(el);
  return {def:m,el};
 });

 const hasScrollTimeline=typeof ScrollTimeline==='function';
 let anims=[],fallbackOn=false,rafPending=false;
 let geom={w:1280,scale:1,maxScroll:1,p1:.15,p2:.75,mobile:false,ampTop:12,ampMid:34,ampBot:12,farShift:-56,tFar:-10,tMid:-22,tNear:-34};

 function activeWidth(){
  return [320,375,640,768,1024,1280,1440].filter(n=>(n<=700)===(innerWidth<=700)).sort((a,b)=>Math.abs(innerWidth-a)-Math.abs(innerWidth-b))[0];
 }
 function clamp(v,lo,hi){return v<lo?lo:v>hi?hi:v}

 // Piecewise bounded sinusoidal depth curve: exact 0.00px at Top (0), Join 01 (p1), Join 02 (p2), Bottom (1)
 function midOffsetAt(p){
  const {p1,p2,ampTop,ampMid,ampBot}=geom;
  if(p<=0||p>=1)return 0;
  if(p1>0&&p<p1)return ampTop*Math.sin(Math.PI*(p/p1));
  if(p2>p1&&p<p2)return ampMid*Math.sin(Math.PI*((p-p1)/(p2-p1)));
  if(p>p2&&p2<1)return ampBot*Math.sin(Math.PI*((p-p2)/(1-p2)));
  return 0;
 }

 function buildMidKeyframes(){
  const pts=[0];
  const addSeg=(a,b,steps)=>{
   if(b<=a+1e-4)return;
   for(let k=1;k<=steps;k++)pts.push(a+(b-a)*k/steps);
  };
  addSeg(0,geom.p1,4);
  addSeg(geom.p1,geom.p2,8);
  addSeg(geom.p2,1,4);
  return pts.map(p=>{
   const y=midOffsetAt(p);
   return {offset:clamp(p,0,1),transform:'translate3d(0,'+y.toFixed(2)+'px,0)',easing:'linear'};
  });
 }

 function clearDepthAnims(){
  anims.forEach(a=>a.cancel());
  anims=[];
  const svg=stage.querySelector('svg');
  if(svg)svg.style.transform='';
  farBg.style.transform='';
  tiers.far.style.transform='';
  tiers.mid.style.transform='';
  tiers.near.style.transform='';
  if(fallbackOn){removeEventListener('scroll',onFallbackScroll);fallbackOn=false}
 }

 function applyFallback(){
  rafPending=false;
  const p=clamp(scrollY/geom.maxScroll,0,1);
  const svg=stage.querySelector('svg');
  if(svg)svg.style.transform='translate3d(0,'+midOffsetAt(p).toFixed(2)+'px,0)';
  farBg.style.transform='translate3d(0,'+(geom.farShift*p).toFixed(2)+'px,0)';
  tiers.far.style.transform='translate3d(0,'+(geom.tFar*p).toFixed(2)+'px,0)';
  tiers.mid.style.transform='translate3d(0,'+(geom.tMid*p).toFixed(2)+'px,0)';
  tiers.near.style.transform='translate3d(0,'+(geom.tNear*p).toFixed(2)+'px,0)';
 }
 function onFallbackScroll(){if(!rafPending){rafPending=true;requestAnimationFrame(applyFallback)}}

 function syncGeometry(){
  const w=activeWidth(),a=axes[w];
  const scale=stage.clientWidth/w;
  const topOffset=stage.offsetTop;
  const stageH=stage.offsetHeight;
  rails.style.top=topOffset+'px';
  rails.style.height=stageH+'px';
  markEls.forEach(({def,el})=>{
   el.style.top=(def.pick(a)*scale).toFixed(2)+'px';
  });
  const barH=bar.offsetHeight;
  const maxScroll=Math.max(1,document.documentElement.scrollHeight-innerHeight);
  const s1=clamp(a.seam*scale-(innerHeight-barH)/2,0,maxScroll);
  const s2=clamp(a.points[6][1]*scale-(innerHeight-barH)/2,0,maxScroll);
  const mobile=innerWidth<=700;
  geom={
   w,scale,maxScroll,
   p1:clamp(s1/maxScroll,0.02,0.45),
   p2:clamp(s2/maxScroll,0.55,0.98),
   mobile,
   ampTop:mobile?6:12,
   ampMid:mobile?18:34,
   ampBot:mobile?6:12,
   farShift:mobile?-28:-56,
   tFar:mobile?0:-10,
   tMid:mobile?-6:-22,
   tNear:mobile?-14:-34
  };
 }

 function update(){
  const reduced=reduce.matches;
  const isStill=reduced||still;
  const effectiveScroll=(isStill||stage.classList.contains('fit'))?'sync':scrollMode;

  field.className=isStill?'still':'live';
  field.classList.toggle('pause',document.hidden);

  scrollBtns.forEach(b=>{
   b.disabled=isStill&&b.dataset.scroll==='depth';
   b.setAttribute('aria-pressed',effectiveScroll===b.dataset.scroll);
  });
  stillBtn.disabled=reduced;
  stillBtn.setAttribute('aria-pressed',isStill);

  clearDepthAnims();
  syncGeometry();

  if(effectiveScroll==='depth'&&!stage.classList.contains('fit')){
   const svg=stage.querySelector('svg');
   if(hasScrollTimeline&&svg){
    const timeline=new ScrollTimeline({source:document.documentElement,axis:'block'});
    const opts={timeline,fill:'both'};
    anims.push(svg.animate(buildMidKeyframes(),opts));
    anims.push(farBg.animate([{transform:'translate3d(0,0,0)'},{transform:'translate3d(0,'+geom.farShift+'px,0)'}],opts));
    anims.push(tiers.far.animate([{transform:'translate3d(0,0,0)'},{transform:'translate3d(0,'+geom.tFar+'px,0)'}],opts));
    anims.push(tiers.mid.animate([{transform:'translate3d(0,0,0)'},{transform:'translate3d(0,'+geom.tMid+'px,0)'}],opts));
    anims.push(tiers.near.animate([{transform:'translate3d(0,0,0)'},{transform:'translate3d(0,'+geom.tNear+'px,0)'}],opts));
   }else{
    addEventListener('scroll',onFallbackScroll,{passive:true});
    fallbackOn=true;
    applyFallback();
   }
  }
 }

 scrollBtns.forEach(b=>b.addEventListener('click',e=>{
  e.stopPropagation();
  scrollMode=b.dataset.scroll;
  update();
 }));
 stillBtn.addEventListener('click',e=>{
  e.stopPropagation();
  still=!still;
  update();
 });
 bar.addEventListener('click',()=>queueMicrotask(update));
 reduce.addEventListener('change',update);
 document.addEventListener('visibilitychange',update);
 addEventListener('pageshow',update);
 addEventListener('resize',()=>requestAnimationFrame(update));

 update();
 // Support deep-link URL anchors (#join-1, #join-2, #anchor-lake, etc.) after layout & fonts settle
 function scrollToHash(){
  if(!location.hash)return;
  const target=document.getElementById(location.hash.slice(1));
  if(!target)return;
  const y=rails.offsetTop+target.offsetTop-(innerHeight+bar.offsetHeight)/2;
  scrollTo(0,Math.max(0,y));
 }
 addEventListener('hashchange',scrollToHash);
 if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{update();scrollToHash()});
 else scrollToHash();
})();
