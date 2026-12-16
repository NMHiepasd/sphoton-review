(()=>{
 const $=q=>document.querySelector(q),body=document.body,lab=$('#lab'),lead=$('.spr-hero__lead'),text=lead.firstElementChild,art=$('.spr-e01'),metrics=$('.spr-metrics'),origin=art.innerHTML;
 const desktop=matchMedia('(min-width:1100px)'),reduce=matchMedia('(prefers-reduced-motion:reduce)');
 const variants={A:[446,63,.621,.70,5],B:[478,46,.675,.57,3],C:[502,26,.756,.42,2]};
 const params=new URLSearchParams(location.search);
 let layout=['R','A','B','C'].includes(params.get('layout'))?params.get('layout'):'B',mode=['01','02','03'].includes(params.get('mode'))?params.get('mode'):'02';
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
 function measure(){
  const allowed=desktop.matches&&!reduce.matches&&!body.classList.contains('spr-reduced')&&!body.classList.contains('lab-static')&&layout!=='R';
  active=allowed?mode:'01';
  const gap=metrics.getBoundingClientRect().top-text.getBoundingClientRect().bottom+prev;
  limit=Math.min(innerWidth>=1440?64:52,Math.max(0,Math.floor(gap-64)));
  lab.querySelectorAll('[data-m]').forEach(b=>{b.disabled=!allowed;b.setAttribute('aria-pressed',b.dataset.m===active)});
  lab.querySelectorAll('[data-l]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.l===layout));
  move();
 }
 function sync(){
  if((body.dataset.layout||'R')!==layout)paint();measure();
  const q='?layout='+layout+'&mode='+mode;
  history.replaceState(null,'',location.pathname+q+location.hash);
  document.querySelectorAll('a[href^="/v13/e01-r02"]').forEach(a=>a.search=q);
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
  if(b.dataset.l)layout=b.dataset.l;
  if(b.dataset.m)mode=b.dataset.m;
  sync()
 });
 addEventListener('scroll',()=>{if(!frame&&active!=='01')frame=requestAnimationFrame(move)},{passive:true});
 new ResizeObserver(measure).observe(lead);
 new ResizeObserver(measure).observe(text);
 new MutationObserver(measure).observe(body,{attributes:true,attributeFilter:['class']});
 addEventListener('resize',measure);reduce.addEventListener('change',measure);
 sync();document.fonts.ready.then(measure)
})();


