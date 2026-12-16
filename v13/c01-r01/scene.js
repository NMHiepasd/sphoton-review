(()=>{
 const field=document.querySelector('#photons'),buttons=[...document.querySelectorAll('[data-state]')];
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let choice='live',saved=false;
 try{saved=localStorage.getItem('sphoton.reduceMotion')==='1'}catch{}
 if(saved)choice='still';
 // Position, diameter, seconds, phase. The rising pair uses opposite bends.
 const dots=[
 [8,36,2,44,7],[26,74,2,50,34],[46,24,1.8,38,17],[63,88,2,55,14],
 [93,59,1.8,46,31],[39,91,2,53,40],[16,54,1.6,48,22],[81,32,2,42,32],
 [35,51,3,26,8],[85,78,2.8,31,20],[56,62,2.5,23,16],[12,93,3,29,4],
 [23,81,4,18,6],[75,66,4,18,15]];
 dots.forEach(([x,y,d,duration,phase],i)=>{
  const type=i<8?'far':i<12?'mid':'near';
  const node=document.createElement('div');
  node.className=type+([4,5,6,7,10,11,13].includes(i)?' extra':'');
  node.style.left=x+'%';node.style.top=y+'%';
  node.style.animationDuration=duration+'s';node.style.animationDelay=-phase+'s';
  const r=d/2;
  node.innerHTML='<svg viewBox="-8 -8 16 16">'+(i>=12?'<circle r="5" fill="#e8bd51" opacity=".15"/><path d="M0 1L1 8" stroke="#e8bd51" opacity=".55"/>':'')+'<circle r="'+r+'" fill="#e8bd51" stroke="#855806" stroke-width=".65"/>'+(i>=12?'<circle r=".9" fill="#faf7f0"/>':'')+'</svg>';
  field.append(node);
 });
 function update(){
  const value=reduce.matches?'still':choice;
  field.className=value;
  field.classList.toggle('pause',document.hidden);
  buttons.forEach(b=>{
   b.disabled=reduce.matches&&b.dataset.state!=='still';
   b.setAttribute('aria-pressed',value===b.dataset.state);
  });
 }
 buttons.forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();choice=b.dataset.state;update()}));
 reduce.addEventListener('change',update);
 document.addEventListener('visibilitychange',update);
 addEventListener('pageshow',update);update();
})();
