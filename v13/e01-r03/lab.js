(()=>{
 const $=q=>document.querySelector(q),body=document.body,lab=$('#lab'),lead=$('.spr-hero__lead'),text=lead.firstElementChild,art=$('.spr-e01'),metrics=$('.spr-metrics'),origin=art.innerHTML;
 const desktop=matchMedia('(min-width:1100px)'),reduce=matchMedia('(prefers-reduced-motion:reduce)');
 const variants={A:[446,63,.621,.70,5],B:[478,46,.675,.57,3],C:[502,26,.756,.42,2]};
 const params=new URLSearchParams(location.search);
 const layout='C',mode='02';let variant=['R','C1','C2','C3'].includes(params.get('v'))?params.get('v'):'C2';
 let limit=0,active='',frame=0,prev=0;
 function paint(){
  art.innerHTML=origin;
  if(layout==='R'){delete body.dataset.layout;return}
  body.dataset.layout=layout;
  let [x,y,k,opacity,count]=variants[layout];
  const crown=art.lastElementChild;
  crown.setAttribute('transform','translate('+x+' '+y+') scale('+k+')');crown.setAttribute('opacity',opacity);
  const flow=art.querySelector('g');
  flow.replaceChildren();
  for(const el of [...art.children])if(el!==flow&&el!==crown&&el.tagName!=='defs')el.setAttribute('opacity',.095);
  let paths='';
  function draw(d,a,width=1){paths+='<path d="'+d+'" opacity="'+a+'" stroke-width="'+width+'"/>'}
  for(let j=-5;j<=5;j++){
   const n=j*5;
   draw('M'+[x-24,y+16+j*1.6]+' C'+[x-119,12+n,114+n,-41,91+n,126,63+n,283,417-n,209,413-n,366,410-n,491,205+n,471,96+n,605].join(' '),j===-2?.66:.19,j===-2?1.5:.82)
  }
  for(let i=0;i<count;i++){
   draw('M'+[x-25,y+12+i*4]+' Q'+[x-68,y+24+i*8,298+i*4,115+i*4].join(' '),.42-i*.05,.9);
   for(let j=1;j<=6;j++){
    let t=j/7;
    paths+='<circle cx="'+(x-23-(x-340)*t-i*3)+'" cy="'+(y+20+(97-y)*t+i*5)+'" r="'+(j%3===0?1.6:.8)+'" opacity="'+(.7-i*.1)+'" fill="#e8bd51" stroke="none"/>'
   }
  }
  draw('M'+[x-38,y+14]+' Q'+[258,-80,layout==='C'?-126:layout==='B'?-45:45,92].join(' '),.22,.85);
  paths+='<circle class="stream" cx="'+(x-92)+'" cy="'+(y+66)+'" r="2" fill="#faf7f0"/>';
  flow.innerHTML=paths;
 }
 function move(){
  frame=0;
  let y=Math.max(scrollY,0),dy=Math.min(limit,active==='02'?y*.2:active==='03'?Math.max(0,y-14):0);
  if(prev!==dy){text.style.transform=dy?'translateY('+dy+'px)':'';prev=dy}
 }
 let baseCrown;
 function finish(){
  const crown=baseCrown.cloneNode(true);
  art.lastElementChild.replaceWith(crown);
  art.querySelectorAll('[mask="url(#e3cut)"]').forEach(p=>p.removeAttribute('mask'));if(variant==='R')return;
  const i=Number(variant[1])-1;
  const group=crown.querySelector('g[transform="rotate(-26)"]'),mane=group.parentElement;
  const defs=crown.querySelector('defs');
  const paths=Array.from(group.querySelectorAll('path'));
  const attr=(el,name,v)=>el.setAttribute(name,String(v));
  const metal='#e8bd51',light='#faf7f0';
  function ramp(id,c,start,end,points){
   defs.insertAdjacentHTML('beforeend','<linearGradient id="'+id+'" gradientUnits="userSpaceOnUse" x1="'+start+'" x2="'+end+'" y1="0" y2="0">'+points.map(([x,a])=>'<stop offset="'+x+'%" stop-color="'+c+'" stop-opacity="'+a+'"/>').join('')+'</linearGradient>');
   return 'url(#'+id+')'
  }
  // Attenuate just the bundle where it enters the jaw, leaving the S and the moving particle untouched.
  const bundle=art.querySelector('g');
  const rampId=ramp('e3join','#faf7f0',338,482,[[0,1],[40,.63],[80,[.32,.19,.09][i]],[100,0]]);
  defs.insertAdjacentHTML('beforeend','<mask id="e3cut" maskUnits="userSpaceOnUse" x="-100" y="-150" width="800" height="900"><rect x="-100" y="-150" width="800" height="900" fill="'+rampId+'"/></mask>');
  for(const path of bundle.querySelectorAll('path')){
   if(/^M478[, ]/.test(path.getAttribute('d')))path.setAttribute('mask','url(#e3cut)');
  }
  const face=[.37,.33,.275][i],neck=[.246,.212,.13][i];
  const fade=[[0,.018],[25,neck*.53],[43,neck],[70,face],[100,face*.96]];
  const gold=ramp('e3gold',metal,-215,78,fade),white=ramp('e3ivory',light,-215,78,fade);
  const root=ramp('e3mane',metal,-312,-35,[[0,.02],[44,neck*.53],[86,neck],[100,neck]]);
  const horn=ramp('e3horn',metal,-245,-25,[[0,.03],[35,face*.55],[100,face]]);
  crown.removeAttribute('opacity');
  Array.from(mane.children).forEach((el,j)=>{
   if(el===group)return;
   if(j<7){attr(el,'opacity',.035);return}
   attr(el,'stroke',root);
   attr(el,'stroke-width',Math.min(1.55,+el.getAttribute('stroke-width')*.92));
   if(i>0&&j%3===0)attr(el,'opacity',i===1?.28:.14);
  });
  paths.forEach((el,j)=>{
   const major=[5,6,9,10,12,13,14].includes(j);
   attr(el,'stroke',j===0||j===3||j===4?horn:el.getAttribute('stroke')===light?white:gold);
   attr(el,'stroke-width',+el.getAttribute('stroke-width')*(major?[.93,.87,.82][i]:.82));
   if(el.getAttribute('fill')==='#080808')attr(el,'fill-opacity',[.23,.09,.025][i]);
   else if(el.getAttribute('fill')!=='none')attr(el,'fill-opacity',j===14?.46:[.28,.19,.12][i]);
   if(j>=17&&j<=20)attr(el,'opacity',[.35,.22,.08][i]);
   if(j>=22)attr(el,'opacity',[.72,.52,.32][i]);
  });
  // Open the rear edge while preserving the brow and the angular B2 jaw.
  const outline=paths[5],d=outline.getAttribute('d');
  const shade=outline.cloneNode(true);attr(shade,'stroke','none');outline.before(shade);
  attr(outline,'fill','none');
  attr(outline,'d',(i===0?'M-205 49 Q-134 20 -90.2 -57.55 ':i===1?'M-213 9 Q-142 3 -81.11 -68.39 ':'M-185 -21 Q-96 -68 -57.02 -74.61 ')+d.slice(d.indexOf(['Q-86.52','L-57.02','Q-51.61'][i]))+' Q-121 83 -180 76');
  group.querySelectorAll('circle').forEach((el,j)=>attr(el,'opacity',j?.55:.46));
  if(i>0){
   const inner=ramp('e3inside',light,-234,-12,[[0,0],[48,neck*.6],[90,face],[100,.46]]);
   group.insertAdjacentHTML('beforeend','<path d="M-232 -2 C-155 58 -105 39 -66 8 Q-38 -11 -12 -14" fill="none" stroke="'+inner+'" stroke-width="'+(i===1?1.55:1.05)+'"/>');
  }
 }



 function measure(){
  const allowed=desktop.matches&&!reduce.matches&&!body.classList.contains('spr-reduced')&&!body.classList.contains('lab-static')&&layout!=='R';
  active=allowed?mode:'01';
  const gap=metrics.getBoundingClientRect().top-text.getBoundingClientRect().bottom+prev;
  limit=Math.min(innerWidth>=1440?64:52,Math.max(0,Math.floor(gap-64)));
  lab.querySelectorAll('[data-m]').forEach(b=>{b.disabled=!allowed;b.setAttribute('aria-pressed',b.dataset.m===active)});
  lab.querySelectorAll('[data-l]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===variant));
  move();
 }
 function sync(){
  if(!baseCrown){paint();baseCrown=art.lastElementChild.cloneNode(true)} finish();measure();
  const q='?v='+variant;
  history.replaceState(null,'',location.pathname+q+location.hash);
  document.querySelectorAll('a[href^="/v13/e01-r03"]').forEach(a=>a.search=q);
 }
 lab.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.id==='fold'){
   const hide=lab.classList.toggle('closed');$('#options').hidden=hide;b.textContent=hide?'E01':'Ẩn';b.setAttribute('aria-expanded',!hide);return
  }
  if(b.id==='freeze'){
   const frozen=body.classList.toggle('lab-static');b.setAttribute('aria-pressed',frozen);
   body.toggleAttribute('data-spr-static',frozen);measure();return
  }
  if(b.dataset.l)variant=b.dataset.l;
  
  sync()
 });
 addEventListener('scroll',()=>{if(!frame&&active!=='01')frame=requestAnimationFrame(move)},{passive:true});
 new ResizeObserver(measure).observe(lead);
 new ResizeObserver(measure).observe(text);
 new MutationObserver(measure).observe(body,{attributes:true,attributeFilter:['class']});
 addEventListener('resize',measure);reduce.addEventListener('change',measure);
 sync();document.fonts.ready.then(measure)
})();


