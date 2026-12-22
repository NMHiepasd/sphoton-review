(()=>{
 if (!window.IntersectionObserver || !Element.prototype.animate) return;
 const reduce=matchMedia('(prefers-reduced-motion: reduce)'),stack=matchMedia('(max-width:860px)'),dialog=document.querySelector('#spr-advice');
 const rays=document.querySelectorAll('.spr-caseray'),running=new Map(),seen=new WeakSet();
 const blocked=()=>document.hidden||reduce.matches||dialog?.open||document.body.classList.contains('spr-reduced');
 function stop(el){el.nextElementSibling.classList.remove('spr-case-arrive');running.get(el)?.cancel();running.delete(el)}
 const observer=new IntersectionObserver(entries=>{
   let order=0;for(const {target:el,intersectionRatio:r} of entries){
     if(r<.1){stop(el);continue}
     if(r<(stack.matches ? .95:.6)||blocked()||seen.has(el)||!el.offsetWidth)continue;
     seen.add(el);
     const index=Array.from(el.parentElement.parentElement.children).indexOf(el.parentElement);
     const delay=stack.matches?order++*1350:index*1200;
     if(stack.matches){
       const copy=el.nextElementSibling;
       copy.style.setProperty('--spr-transfer-start',(delay+1100)+'ms');
       copy.classList.add('spr-case-arrive');
     }
     const anim=el.querySelector('i').animate([{transform:'translateX(-50%)',opacity:0},{transform:'translateX(-42%)',opacity:1,offset:.08},{transform:'translateX(42%)',opacity:1,offset:.92},{transform:'translateX(50%)',opacity:0}],{duration:1300,delay});
     running.set(el,anim);
     anim.onfinish=()=>running.delete(el);
   }
 },{threshold:[0,.1,.6,.95],rootMargin:'-70px 0px 0px'});
 function sync(){observer.disconnect();for(const el of rays){stop(el);if(!blocked()&&!seen.has(el))observer.observe(el)}}
 const mo=new MutationObserver(sync);
 if(dialog)mo.observe(dialog,{attributes:true,attributeFilter:['open']});
 mo.observe(document.body,{attributes:true,attributeFilter:['class']});
 stack.addEventListener("change",sync);
 reduce.addEventListener('change',sync);
 document.addEventListener('visibilitychange',sync);
 window.addEventListener('pageshow',sync);
 sync();
})();
