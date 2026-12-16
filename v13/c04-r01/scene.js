(()=>{
 const stage=document.querySelector('main'),bar=document.querySelector('header');
 const field=document.querySelector('#photons'),rest=document.querySelector('#footer-rest');
 const stateBtns=[...document.querySelectorAll('[data-state]')];
 const legendBtn=document.querySelector('#legend'),legendPanel=document.querySelector('#legend-panel'),legendClose=document.querySelector('#legend-close');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const qs=new URLSearchParams(location.search);
 if(qs.get('clean')==='1')document.body.classList.add('clean');

 let choice='live',saved=false;
 try{saved=localStorage.getItem('sphoton.reduceMotion')==='1'}catch{}
 if(saved||qs.get('state')==='still')choice='still';

 // Approved C01-r01 Full CSS/SVG photon field (14 desktop: 8 far / 4 mid / 2 near; 13 mobile / 1 moving)
 const dots=[
  [8,36,2,44,7],[26,74,2,50,34],[46,24,1.8,38,17],[63,88,2,55,14],
  [93,59,1.8,46,31],[39,91,2,53,40],[16,54,1.6,48,22],[81,32,2,42,32],
  [35,51,3,26,8],[85,78,2.8,31,20],[56,62,2.5,23,16],[12,93,3,29,4],
  [23,81,4,18,6],[75,66,4,18,15]
 ];
 dots.forEach(([x,y,d,duration,phase],i)=>{
  const type=i<8?'far':i<12?'mid':'near';
  const node=document.createElement('div');
  node.className=type;
  node.style.left=x+'%';node.style.top=y+'%';
  node.style.animationDuration=duration+'s';node.style.animationDelay=-phase+'s';
  const r=d/2;
  node.innerHTML='<svg viewBox="-8 -8 16 16">'+(i>=12?'<circle r="5" fill="#e8bd51" opacity=".15"/><path d="M0 1L1 8" stroke="#e8bd51" opacity=".55"/>':'')+'<circle r="'+r+'" fill="#e8bd51" stroke="#855806" stroke-width=".65"/>'+(i>=12?'<circle r=".9" fill="#faf7f0"/>':'')+'</svg>';
  field.append(node);
 });

 function activeWidth(){
  return [320,375,640,768,1024,1280,1440].filter(n=>(n<=700)===(innerWidth<=700)).sort((a,b)=>Math.abs(innerWidth-a)-Math.abs(innerWidth-b))[0];
 }

 // Place quiet Footer rest mask below dragon tail (P[8].y + 28 -> bottom) using shared A04/B04 coordinates
 function syncRestZone(){
  if(!rest||!stage||typeof axes==='undefined')return;
  const w=activeWidth(),a=axes[w],scale=stage.clientWidth/w;
  const startY=stage.offsetTop+Math.max(0,(a.points[8][1]+28)*scale-48);
  const bottomY=stage.offsetTop+stage.offsetHeight;
  rest.style.top=startY.toFixed(1)+'px';
  rest.style.height=Math.max(0,bottomY-startY).toFixed(1)+'px';
 }

 function setLegend(open){
  if(!legendBtn||!legendPanel)return;
  legendPanel.hidden=!open;
  legendBtn.setAttribute('aria-expanded',String(open));
  legendBtn.setAttribute('aria-pressed',String(open));
 }

 function update(){
  const value=reduce.matches?'still':choice;
  field.className=value;
  field.classList.toggle('pause',document.hidden);
  stateBtns.forEach(b=>{
   b.disabled=reduce.matches&&b.dataset.state!=='still';
   b.setAttribute('aria-pressed',String(value===b.dataset.state));
  });
  syncRestZone();
 }

 stateBtns.forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();choice=b.dataset.state;update()}));
 if(legendBtn)legendBtn.addEventListener('click',e=>{
  e.stopPropagation();
  const next=legendPanel.hidden;
  setLegend(next);
  if(next&&legendClose)legendClose.focus();
 });
 if(legendClose)legendClose.addEventListener('click',e=>{e.stopPropagation();setLegend(false);legendBtn.focus()});
 addEventListener('keydown',e=>{if(e.key==='Escape'&&legendPanel&&!legendPanel.hidden){setLegend(false);legendBtn.focus()}});
 if(bar)bar.addEventListener('click',()=>queueMicrotask(syncRestZone));
 reduce.addEventListener('change',update);
 document.addEventListener('visibilitychange',update);
 addEventListener('pageshow',update);
 addEventListener('resize',()=>requestAnimationFrame(syncRestZone));

 function scrollToHash(){
  const h=location.hash;
  if(h!=='#join-1'&&h!=='#join-2')return;
  const w=activeWidth(),a=axes[w],y=h==='#join-1'?a.seam:a.points[6][1];
  const barH=document.body.classList.contains('clean')?0:bar.offsetHeight;
  scrollTo(0,Math.max(0,y*stage.clientWidth/w-(innerHeight-barH)/2));
 }
 addEventListener('hashchange',scrollToHash);
 update();
 if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>{syncRestZone();scrollToHash()});
 else scrollToHash();
})();
