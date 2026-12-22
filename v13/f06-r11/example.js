(()=>{
 if(!window.IntersectionObserver || !Element.prototype.animate) return;
 const stack=matchMedia('(max-width:860px)'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const modal=document.querySelector('#spr-advice'),rays=[...document.querySelectorAll('.spr-caseray')];
 const jobs=new Map(),seen=new WeakSet();
 const blocked=()=>reduce.matches||document.hidden||modal?.open||document.body.classList.contains('spr-reduced');
 function stop(el){
   const job=jobs.get(el);
   if(!job)return;
   clearTimeout(job.timer);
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
   function play(target,frames,duration,delay=0,easing='ease-in-out'){
     if(target)job.effects.push(target.animate(frames,{duration,delay,easing}));
   }
   function add(parent,tag,attrs){
     const node=tag==='i'?document.createElement(tag):document.createElementNS(core.namespaceURI,tag);
     for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);
     parent.append(node);job.nodes.push(node);return node;
   }
   const shine=(target,offset=0)=>play(target,{opacity:[.22,1,1],stroke:['#ffbd38','#fff9ce','#ffda83'],strokeWidth:[1.4,3.4,1.5]},610,offset);
   function spark(parent,x,y,dx,dy,duration,delay=0){
     const orb=add(parent,'circle',{cx:x,cy:y,r:4,fill:'#fff6c0',stroke:'#ffc043','stroke-width':1.7,opacity:0});
     play(orb,{transform:['translate(0,0)','translate('+dx+'px,'+dy+'px)'],opacity:[0,1,1,0]},duration,delay);
   }
   const reveal=(group,t)=>{for(const n of group.children)play(n,{opacity:[.08,1],transform:['translateY(8px)','translateY(0)']},480,t)};
   switch(service+step){
     case 'thiet-ke-web0':
       [...core.querySelectorAll('circle[cy="5"][r="1.4"]')].forEach((day,j)=>play(day,{transform:['scale(1)','scale(3.2)','scale(1)'],opacity:[.45,1,1]},540,j*148));
       break;
     case 'thiet-ke-web1':
       groups.forEach((g,j)=>{
         const dx=[28,-34,30][j];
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
       play(groups[1].lastElementChild,{transform:['rotate(0deg)','rotate(22deg)','rotate(-16deg)','rotate(0deg)']},550,600);break;
     case 'ung-dung-di-dong2':
       play(groups[0],{opacity:[.05,1,1],transform:['translate(14px,-34px) scale(.7)','translate(14px,-7px) scale(1.03)','translate(14px,-9px)']},940);break;
     case 'chuyen-doi-so0':
       groups.forEach((g,j)=>shine(g.lastElementChild,360*j));break;
     case 'chuyen-doi-so1':
       for(const sign of [-1,1]){spark(core,-90,22*sign,24,0,300);spark(core,-66,22*sign,18,-16*sign,300,260)}
       groups.forEach((g,j)=>shine(g.firstElementChild,320+j*130));break;
     case 'chuyen-doi-so2':
       [...core.querySelectorAll('rect[width="8"]')].forEach((bar,j)=>play(bar,{transform:['scaleY(.1)','scaleY(1)'],fill:['#ffcb59','#483015']},640,j*110));
       break;
     case 'nghien-cuu0':
       for(const [j,y] of [-37,-28,-21,-14,11,18].entries()){
         const line=add(groups[1],'rect',{x:-26,y:y-1,width:[26,51,36,48,50,28][j],height:2.6,fill:'#fff2a3',opacity:0});
         play(line,{opacity:[0,1,0]},420,j*135)
       }break;
     case 'nghien-cuu1':
       for(const n of core.querySelectorAll(':scope > path[d^="M-77 "],:scope > circle[cy="0"]'))play(n,{transform:['translateY(0)','translateY(-43px)','translateY(43px)','translateY(0)'],offset:[0,.18,.84,1]},1180);
       break;
     case 'nghien-cuu2':groups.forEach((g,j)=>reveal(g,290*j));break;
   }
   if(stack.matches){
     const copy=el.nextElementSibling;
     play(add(copy,'i',{class:'spr-incoming','aria-hidden':'true'}),{transform:['translateY(0)','translateY(40px)','translateY(40px) scale(1.35)'],opacity:[0,1,1,0],offset:[0,.68,1]},520,1120);
     play(add(copy,'i',{class:'spr-spread','aria-hidden':'true'}),{transform:['scaleX(0)','scaleX(1)'],opacity:[0,1,0]},520,1450);
   }else if(step<2){
     play(el.querySelector('i'),{transform:['translateX(21%)','translateX(53%)'],opacity:[0,1,1,1]},300,1110,'linear');
     play(el.parentElement.nextElementSibling.querySelector('.spr-caseray i'),{transform:['translateX(-53%)','translateX(-21%)'],opacity:[1,1,1,0]},300,1360,'linear');
   }
   job.timer=setTimeout(()=>stop(el),2050);
 }
 const observer=new IntersectionObserver(entries=>{
   for(const {target:el,intersectionRatio:r} of entries){
     if(r<.1){stop(el);continue}
     if(r<(stack.matches ? .90:.6)||blocked()||seen.has(el)||jobs.has(el)||!el.offsetWidth)continue;
     const row=el.parentElement.parentElement,now=performance.now();
     let due=now;
     for(const other of jobs.values())if(other.row===row)due=Math.max(due,other.due+1660);
     const job={row,due,effects:[],nodes:[]};jobs.set(el,job);
     job.timer=setTimeout(()=>start(el,job),due-now);
   }
 },{threshold:[0,.1,.6,.90],rootMargin:'-70px 0px 0px'});
 function sync(){
   observer.disconnect();
   for(const el of rays){stop(el);if(!blocked()&&!seen.has(el))observer.observe(el)}
 }
 const mo=new MutationObserver(sync);
 if(modal)mo.observe(modal,{attributes:true,attributeFilter:['open']});
 mo.observe(document.body,{attributes:true,attributeFilter:['class']});
 for(const media of [stack,reduce])media.addEventListener('change',sync);
 document.addEventListener('visibilitychange',sync);
 window.addEventListener('pageshow',sync);
 sync();
})();
