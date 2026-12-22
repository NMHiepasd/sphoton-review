(()=>{
 if(!window.IntersectionObserver || !Element.prototype.animate) return;
 const stack=matchMedia('(max-width:860px)'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const modal=document.querySelector('#spr-advice'),rays=[...document.querySelectorAll('.spr-caseray')];
 const jobs=new Map(),seen=new WeakSet();
 const blocked=()=>reduce.matches||document.hidden||modal?.open||document.body.classList.contains('spr-reduced');
 function stop(el){
   const job=jobs.get(el);
   if(!job)return;
   if(job.final)job.final.onfinish=null;
   job.effects.forEach(a=>a.cancel());
   job.nodes.forEach(n=>n.remove());
   jobs.delete(el);
 }
 function start(el,job){
   if(jobs.get(el)!==job)return;
   if(blocked()||!el.offsetWidth)return stop(el);
   const core=el.querySelector('svg > g[transform^="scale(1.34)"]');
   if(!core)return stop(el);
   const row=el.parentElement.parentElement,step=[...row.children].indexOf(el.parentElement);
   const service=el.closest('.spr-capabilities').id;
   seen.add(el);
   const groups=[...core.querySelectorAll(':scope > g')];
   let pace=1.62;
   function play(target,frames,duration,delay=0,easing='ease-in-out'){
     if(!target)return;
     const anim=target.animate(frames,{duration:duration*pace,delay:delay*pace,easing});
     job.effects.push(anim);
     if(!job.final||anim.effect.getComputedTiming().endTime>=job.final.effect.getComputedTiming().endTime)job.final=anim;
   }
   function add(parent,tag,attrs){
     const node=tag==='i'||tag==='span'?document.createElement(tag):document.createElementNS(core.namespaceURI,tag);
     for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);
     parent.append(node);job.nodes.push(node);return node;
   }
   const shine=(target,offset=0)=>play(target,{opacity:[.82,1,1],stroke:['#ffbd38','#fff9ce','#ffda83'],strokeWidth:[1.5,4.2,1.5]},610,offset);
   function spark(parent,x,y,dx,dy,duration,delay=0){
     const orb=add(parent,'circle',{cx:x,cy:y,r:5,fill:'#fff6c0',stroke:'#ffc043','stroke-width':1.7,opacity:0});
     play(orb,{transform:['translate(0,0)','translate('+dx+'px,'+dy+'px)'],opacity:[0,1,1,0]},duration,delay);
   }
   const reveal=(group,t)=>{for(const n of group.children)play(n,{opacity:[1,.62,1],transform:['translateY(0)','translateY(9px)','translateY(0)']},640,t)};
   switch(service+step){
     case 'thiet-ke-web0':
       [...core.querySelectorAll('circle[cy="5"][r="1.4"]')].forEach((day,j)=>play(day,{transform:['scale(1)','scale(3.8)','scale(1)'],opacity:[1,1,1]},540,j*148));
       break;
     case 'thiet-ke-web1':
       groups.forEach((g,j)=>{
         const dx=[33,-40,35][j];
         for(const n of g.querySelectorAll('rect,circle'))play(n,{transform:['translateX(0)','translateX('+dx+'px)','translateX(0)']},880,j*130);
         for(const n of [...g.querySelectorAll('path')].slice(1)){
           n.style.transformOrigin='left center';
           play(n,{transform:['scaleX(1)','scaleX('+(1+dx/[31,83,50][j])+')','scaleX(1)']},880,j*130);
         }
       });break;
     case 'thiet-ke-web2':groups.forEach((g,j)=>reveal(g,330*j));break;
     case 'ung-dung-di-dong0':
       for(const side of [-1,1])spark(core,side*76,-15,-side*76,0,760);
       spark(core,0,34,0,-49,750);shine(groups[0].firstElementChild,460);break;
     case 'ung-dung-di-dong1':
       shine(groups[0].lastElementChild);
       spark(core,-15,0,36,0,310,210);spark(core,21,0,13,-14,180,490);
       play(groups[1].lastElementChild,{transform:['rotate(0deg)','rotate(26deg)','rotate(-19deg)','rotate(0deg)']},550,600);break;
     case 'ung-dung-di-dong2':
       play(groups[0],{opacity:[1,.65,1,1],transform:['translate(14px,-9px)','translate(14px,-38px) scale(.8)','translate(14px,-6px) scale(1.04)','translate(14px,-9px)']},1100);break;
     case 'chuyen-doi-so0':
       groups.forEach((g,j)=>shine(g.lastElementChild,360*j));break;
     case 'chuyen-doi-so1':
       for(const sign of [-1,1]){spark(core,-90,22*sign,24,0,300);spark(core,-66,22*sign,18,-16*sign,300,260)}
       groups.forEach((g,j)=>shine(g.firstElementChild,320+j*130));break;
     case 'chuyen-doi-so2':
       [...core.querySelectorAll('rect[width="8"]')].forEach((bar,j)=>play(bar,{transform:['scaleY(1)','scaleY(.15)','scaleY(1)'],fill:['#483015','#ffda70','#483015']},680,j*110));
       break;
     case 'nghien-cuu0':
       for(const [j,y] of [-37,-28,-21,-14,11,18].entries()){
         const line=add(groups[1],'rect',{x:-26,y:y-1.65,width:[26,51,36,48,50,28][j],height:3.3,fill:'#fff2a3',opacity:0});
         play(line,{opacity:[0,1,0]},420,j*135)
       }break;
     case 'nghien-cuu1':{
       const scan=add(core,'rect',{x:-45,y:-7,width:90,height:14,fill:'#ffc934',opacity:0});
       play(scan,{transform:['translateY(0)','translateY(-49px)','translateY(49px)','translateY(0)'],opacity:[0,.17,.17,0],offset:[0,.18,.84,1]},1180);
       for(const n of core.querySelectorAll(':scope > path[d^="M-77 "],:scope > circle[cy="0"]'))play(n,{transform:['translateY(0)','translateY(-49px)','translateY(49px)','translateY(0)'],offset:[0,.18,.84,1]},1180);
       break;}
     case 'nghien-cuu2':groups.forEach((g,j)=>reveal(g,290*j));break;
   }
   pace=1;
   const light=add(el,'span',{class:'spr-case-light','aria-hidden':'true'});
   play(light,{opacity:[0,.9,1,0],offset:[0,.23,.78,1]},step===2?2130:1840);
   if(step===2)for(const g of groups){
     const line=g.querySelector('path');
     if(line)play(line,{stroke:['#ffda83','#fffad4','#fffad4','#ffda83'],strokeWidth:[1.45,2.6,2.6,1.45]},820,1290);
   }
   if(stack.matches){
     const copy=el.nextElementSibling;
     play(add(copy,'i',{class:'spr-incoming','aria-hidden':'true'}),{transform:['translateY(0)','translateY(40px)','translateY(40px) scale(1.35)'],opacity:[0,1,1,0],offset:[0,.68,1]},630,1800);
     play(add(copy,'i',{class:'spr-spread','aria-hidden':'true'}),{transform:['scaleX(0)','scaleX(1)'],opacity:[0,1,0]},610,2220);
   }else if(step<2){
     play(el.querySelector('i'),{transform:['translateX(21%)','translateX(53%)'],opacity:[0,1,1,1]},325,1760,'linear');
     play(el.parentElement.nextElementSibling.querySelector('.spr-caseray i'),{transform:['translateX(-53%)','translateX(-21%)'],opacity:[1,1,1,0]},325,2040,'linear');
   }
   job.final.onfinish=()=>{stop(el);schedule(false)};
 }
 const header=document.querySelector('.spr-head'),near=new Set();
 let timer=0,lastY=scrollY,up=false,lastChange=performance.now(),frame=0;
 const wait=()=>stack.matches?230:180;
 function ratio(el){
   const box=el.getBoundingClientRect();
   const top=Math.max(0,header?.getBoundingClientRect().bottom||0);
   return box.height?Math.max(0,Math.min(innerHeight,box.bottom)-Math.max(top,box.top))/box.height:0;
 }
 function check(){
   clearTimeout(timer);
   if(up||blocked()||!near.size)return;
   const remaining=wait()-(performance.now()-lastChange);
   if(remaining>1){timer=setTimeout(check,Math.ceil(remaining));return}
   for(const el of rays){
     if(!near.has(el)||seen.has(el)||ratio(el)<(stack.matches ? .90 : .8))continue;
     if(jobs.size)return;
     const job={effects:[],nodes:[],final:null};
     jobs.set(el,job);start(el,job);
   }
 }
 function schedule(reset=true){
   clearTimeout(timer);
   if(reset)lastChange=performance.now();
   if(!up&&near.size&&!blocked())timer=setTimeout(check,reset?wait():0);
 }
 function prune(){
   frame=0;
   for(const el of jobs.keys())if(ratio(el)<.10)stop(el);
 }
 const observer=new IntersectionObserver(entries=>{
   for(const {target,intersectionRatio,isIntersecting} of entries){
     if(isIntersecting&&intersectionRatio>0)near.add(target);
     else{near.delete(target);stop(target)}
   }
   schedule();
 },{threshold:[0,.1,.8,.9]});
 for(const ray of rays)observer.observe(ray);
 function scroll(){
   if(scrollY!==lastY)up=scrollY<lastY;
   lastY=scrollY;
   if(!near.size)return;
   schedule();
   if(jobs.size&&!frame)frame=requestAnimationFrame(prune);
 }
 function sync(){
   for(const [el,job] of jobs){
     if(reduce.matches||document.body.classList.contains('spr-reduced')||!el.offsetWidth||ratio(el)<.10){stop(el);continue}
     for(const a of job.effects){
       if(blocked()&&a.playState==='running')a.pause();
       else if(!blocked()&&a.playState==='paused')a.play();
     }
   }
   schedule();
 }
 const mo=new MutationObserver(changes=>{
   if(changes.some(e=>e.attributeName==='hidden'))up=false;
   sync();
 });
 mo.observe(document.body,{attributes:true,attributeFilter:['class']});
 if(modal)mo.observe(modal,{attributes:true,attributeFilter:['open']});
 for(const panel of document.querySelectorAll('.spr-capabilities'))mo.observe(panel,{attributes:true,attributeFilter:['hidden']});
 stack.addEventListener('change',()=>{for(const el of jobs.keys())stop(el);schedule()});
 reduce.addEventListener('change',sync);
 document.addEventListener('visibilitychange',sync);
 window.addEventListener('scroll',scroll,{passive:true});
 window.addEventListener('resize',sync);
 window.addEventListener('pageshow',sync);
 window.addEventListener('pagehide',()=>{clearTimeout(timer);for(const el of jobs.keys())stop(el)});
})();
