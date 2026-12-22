(() => {
  const panels = document.querySelectorAll('.spr-capabilities');
  function loadActive(){
    for (const panel of panels) if (!panel.hidden) {
      for (const img of panel.querySelectorAll('.spr-cap-art img[data-src]')){
        img.src = img.dataset.src;
        img.removeAttribute('data-src');
        img.hidden = false;
      }
    }
  }
  const changes = new MutationObserver(loadActive);
  for (const panel of panels) changes.observe(panel,{attributes:true,attributeFilter:['hidden']});
  loadActive();
  if (!window.IntersectionObserver || !Element.prototype.animate) return;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const modal = document.querySelector('#spr-advice');
  const allCards = [...document.querySelectorAll('.spr-cap-art')];
  const blocked = () => motion.matches || document.hidden || modal?.open ||
    document.body.classList.contains('spr-reduced');
  const phone = matchMedia('(max-width:579px)');
  const lights = {
    booking:[[185,86.2],[226,123.8],[184,44.4]],
    shop:[[163,81.9],[197.6,122.4],[236.3,114.1]],
    console:[[189.3,64.5],[246,126.9],[190,43.4]],
    phone:[[177.6,58.3],[168.8,125.6],[215.5,115.1]],
    network:[[191,77],[171,150],[231.6,109.2]],
    team:[[104,46],[165,65],[228,47],[245,140]],
    blocks:[[117,86.9],[170,77.9],[223,86.9],[170,151]],
    data:[[95,98.8],[165,50.8],[235,98.8],[170,151]],
    chip:[[170,77],[207,95],[133,95]],
    chat:[[184,105.8],[202,103],[220,100.1]],
    book:[[209,95],[243,133],[132,56]],
    scan:[[98,89],[219,89],[242,89]],
    plot:[[137,82.8],[164,92],[237,22.8]],
    eye:[[166,86],[200.6,99.5],[128,66]],
    sensor:[[170,65],[120.6,52.2],[219.4,52.2],[170,134]]
  };
  const glowing = new Map();
  const pulses = new IntersectionObserver(entries => {
    for (const {target,intersectionRatio} of entries) {
      if (intersectionRatio < .35) { clearLight(target); continue; }
      const img = target.querySelector('img');
      if (!finished.has(target)||jobs.has(target)||hidden(target)||!img.naturalWidth || glowing.has(target) || !phone.matches || blocked() || !target.offsetWidth) continue;
      const points = lights[target.dataset.icon];
      if (!points) continue;
      const phase = allCards.indexOf(target) * .73;
      const nodes = points.map(([x,y],index) => {
        const spot = document.createElement('span');
        spot.className = 'spr-cap-pulse';
        spot.style.left = (x / 340 * 100) + '%';
        spot.style.top = (y / 178 * 100) + '%';
        spot.style.animationDelay = -(phase + index * 3.6 / points.length) + 's';
        return spot;
      });
      target.append(...nodes);
      glowing.set(target,nodes);
    }
  },{threshold:.35,rootMargin:'-69px 0px 0px'});
  function clearLight(el){
    glowing.get(el)?.forEach(node=>node.remove());
    glowing.delete(el);
  }

  const narrow=matchMedia('(max-width:860px)');
  const head=document.querySelector('.spr-head');
  const hidden=el=>el.closest('.spr-capabilities').hidden;
  const finished=new WeakSet(),jobs=new Map();
  const details={
    booking:[
      ['M141 66V134 M149 73l16 -3v10l-16 3z M215 62l16 -3v10l-16 3z M193 85l16 -3v10l-16 3z M171 106l16 -3v10l-16 3z',720,620],
      ['M172 92l5 4 8 -10',1190,410],
      ['M200 98l51 8v37l-51 -7z M200 98l26 26 25 -18 M200 135l18 -15 M250 141l-16 -20',1410,630]
    ],
    shop:[
      ['M114 82l9 -2 7 30 27 -5 M125 89l38 -7 -5 16 -29 5 M134 112a4 4 0 1 1 -.01 0 M153 109a4 4 0 1 1 -.01 0',770,665],
      ['M176 112l22 -9 21 9v24l-21 12 -22 -10z M176 112l22 11 21 -11 M198 123v25',1120,590],
      ['M220 107l16 -7 17 7v18l-17 8 -16 -8z M220 107l16 7 17 -7 M236 114v19',1450,560]
    ],
    console:[
      ['M129 63v71 M138 124l58 -11 M204 65l6 -1 M204 80l6 -1 M204 95l6 -1',720,480],
      ['M139 105l17 -19 13 4 20 -26',1080,620],
      ['M219 112l35 6 M219 123l35 6 M219 133l35 6',1530,430]
    ]
  };
  // Coordinates use the same 340 x 178 canvas as the approved illustrations.
  const cube=(x,y)=>'M'+x+' '+y+'l-21 -10 21 -10 21 10 -21 10v21l21 -10v-21m-42 0v21l21 10';
  const ring=(x,y,r,h=r)=>'M'+(x-r)+' '+y+'a'+r+' '+h+' 0 1 1 '+2*r+' 0a'+r+' '+h+' 0 1 1 '+(-2*r)+' 0';
  const motifs={
    phone:[
      'M128 147V46Q128 38 137 36L185 26Q193 25 193 34V133Q193 143 184 145L137 155Q128 156 128 147',
      'M137 97V54L183 45V90Z M144 59l5 -1 6 20 18 -4 M151 64l26 -5 -3 10 -20 4',
      'M139 127l39 -8M141 134l36 -7',
      'M193 103l22 -10 26 11 -25 12Z M216 116v29l25 -13v-28'],
    network:[
      'M81 121V53L176 39V109Z M207 131V47L256 38V124L207 134Z',
      'M92 72l6 -1 6 21 19 -4 M100 77l27 -5 -3 11 -21 4 M215 64h5l5 17 16 -3 M222 69l24 -4 -3 9 -19 3',
      'M176 77h15V65h16 M126 117v15l45 18 57 -13',
      'M136 72l27 -5 M136 80l27 -5 M217 112l32 -6'],
    team:[
      'M127 135V81L212 68V122Z M127 135l31 20 87 -15 -33 -18',
      'M104 47l53 -18M174 29l54 18 M165 49v16',
      'M158 93l-15 12 15 10 M178 87l-12 32 M183 88l15 10 -15 14',
      ring(104,67,8,10)+ring(165,29,8,10)+ring(228,67,8,10)],
    blocks:[
      cube(170,123)+cube(170,77),cube(117,87)+cube(222,87),
      'M117 108v20l53 23 52 -23v-20',cube(170,32)],
    data:[
      ring(100,77,26,8)+ring(240,77,26,8),
      'M100 125v8l70 18 70 -18v-8 M170 151V74',
      ring(170,28,26,8)+ring(170,47,26,8)+ring(170,66,26,8),
      ring(100,96,26,8)+ring(240,96,26,8)],
    chip:[
      'M100 109l70 35 70 -35 -70 -34Z','M100 94l70 35 70 -35 -70 -34Z',
      'M100 78l70 35 70 -35 -70 -35Z','M130 78l40 20 40 -20 -40 -20Z'],
    chat:[
      'M92 110V63Q92 55 101 54L184 39Q193 38 193 48V78 M92 110v9l63 -10',
      'M107 69l74 -13 M107 81l61 -10 M107 93l48 -8',
      'M158 135V96Q158 88 167 86L239 73Q248 72 248 80V119L158 135',
      'M184 106l36 -6'],
    book:[
      'M102 136V37L162 27V41L179 38V50 M117 147V48l60 -10',
      'M131 157V57L192 47L211 64V71 M211 119v25l-80 13',
      'M144 72l32 -5 M144 87l28 -5 M144 108l28 -5 M144 128l41 -8',
      ring(197,95,24)+' M214 113l30 21'],
    scan:[
      'M128 146V44L190 34L210 51V131Z',
      'M106 51V37h16 M218 37h15v14 M106 123v14h16 M218 137h15v-14',
      'M142 59l43 -7 M142 74l53 -8 M142 84l48 -7 M142 104l32 -5 M142 123l42 -7',
      'M190 34v20l20 -3'],
    plot:[
      'M100 49v99l141 -20','M106 110l31 -27 27 7 29 -29 44 -38',
      'M199 134V69l13 -2v65 M221 130V53l13 -2v77','M222 23h15v15'],
    eye:[
      'M111 65Q111 51 123 51H221Q232 51 232 63V119Q232 129 222 129H120Q111 129 111 119Z',
      ring(170,90,33)+ring(170,90,26),
      'M96 55V40h21 M223 40h21v15 M96 126v14h21 M223 140h21v-14',
      ring(170,90,12)],
    sensor:[
      ring(170,137,41,11)+' M163 137l7 -72 8 72',ring(170,65,9),
      'M154 49q-14 16 0 32 M186 49q14 16 0 32 M144 40q-22 25 0 50 M196 40q22 25 0 50',
      'M133 30q-28 35 0 70 M207 30q28 35 0 70']
  };
  function construct(el){
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 340 178');
    svg.setAttribute('aria-hidden','true');
    svg.classList.add('spr-cap-build');
    const key=el.dataset.icon;
    const effects=[];
    const shape=(tag,attrs)=>{
      const node=document.createElementNS(svg.namespaceURI,tag);
      for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);
      svg.append(node);return node;
    };
    const animate=(node,frames,delay,duration)=>{
      effects.push(node.animate(frames,{duration,delay,easing:'ease-in-out',fill:'both'}));
    };
    el.append(svg);
    const trace=(d,t,ms,w=2)=>{
      const node=shape('path',{d,pathLength:1,'stroke-dasharray':'1 1','stroke-width':w});
      animate(node,[{strokeDashoffset:1,opacity:0},{strokeDashoffset:.94,opacity:1,offset:.14},{strokeDashoffset:0,opacity:1,offset:.76},{strokeDashoffset:0,opacity:0}],t,ms*1.26);
    };
    const pulse=(x,y,t,r)=>{
      const node=shape('circle',{cx:x,cy:y,r,fill:'var(--spr-gold)',stroke:'none'});
      animate(node,{transform:['scale(.12)','scale(1)','scale(.32)'],opacity:[0,.86,0]},t,680);
    };
    if(motifs[key]){
      const [a,b,c,d]=motifs[key];
      const [x,y]=lights[key][0];
      pulse(x,y,0,9);
      trace(a,175,930,2.5);
      trace(b,550,805,2.2);
      trace(c,895,789,2.25);
      trace(d,1340,666,2.5);
      if(key==='scan'){
        const beam=shape('path',{d:'M102 89h137',stroke:'var(--spr-gold)','stroke-width':4});
        animate(beam,{transform:['translateY(-42px)','translateY(42px)'],opacity:[0,1,1,0]},750,1220);
      }
      if(key==='plot'){
        for(const [i,[bx,by,h]] of [[111,125,20],[133,103,41],[155,108,32],[177,85,51]].entries()){
          const bar=shape('rect',{x:bx,y:by,width:12,height:h,rx:1,fill:'var(--spr-gold)',stroke:'none'});
          animate(bar,{transform:['scaleY(.04)','scaleY(1)','scaleY(1)'],opacity:[0,.95,0]},465+i*155,810);
        }
      }
      if(key==='eye'||key==='chip'||key==='sensor'){
        const iris=shape('circle',{cx:key==="eye"?170:x,cy:key==="eye"?90:y,r:key==='eye'?23:12,'stroke-width':3});
        animate(iris,{transform:['scale(1.55)','scale(.45)','scale(1)'],opacity:[0,1,0]},810,1160);
      }
      if(key==='chat')pulse(202,103,1310,7);
    }else{
    const edge='M98 146V56Q98 49 105 48L243 24V'+({booking:102,shop:102,console:106})[key]+' M98 146L'+({booking:'200 129',shop:'176 133',console:'210 127'})[key]+' M99 68L242 44';
    pulse(98,146,0,9);pulse(243,24,95,8);
    trace(edge,235,1030,2.4);
    trace('M109 57l18 -3 M155 49l52 -9',420,645,3);
    for(const args of details[key])trace(...args);
    if(key==='console'){
      [[142,106,16],[154,91,28],[167,96,21],[179,77,38]].forEach(([x,y,h],i)=>{
        const bar=shape('rect',{x,y,width:8,height:h,rx:1,fill:'var(--spr-gold)',stroke:'none'});
        animate(bar,{transform:['scaleY(.03)','scaleY(1)','scaleY(1)'],opacity:[0,.95,0]},820+i*138,810);
      });
    }
    }
    for(const [i,[x,y]] of lights[key].slice(0,2).entries())pulse(x,y,1160+i*550,8);
    const final=shape('circle',{cx:lights[key][1][0],cy:lights[key][1][1],r:5});
    animate(final,{transform:['scale(.4)','scale(2.1)'],opacity:[1,0]},1870,530);
    const job={svg,effects};jobs.set(el,job);
    effects.at(-1).onfinish=()=>{if(jobs.get(el)===job){release(el,true);check()}};
  }
  function release(el,rest){
    const job=jobs.get(el);
    if(!job)return;
    jobs.delete(el);job.effects.forEach(a=>a.cancel());job.svg.remove();
    if(rest&&phone.matches&&!blocked()&&!hidden(el))pulses.observe(el);
  }
  let timer=0,frame=0,near=false,oldY=scrollY,reverse=false,lastStart=-Infinity;
  const wait=()=>narrow.matches?230:180;
  function visible(el){
    const b=el.getBoundingClientRect();
    const cut=Math.max(0,head?.getBoundingClientRect().bottom||0);
    return b.height>0&&b.width>0?Math.max(0,Math.min(innerHeight,b.bottom)-Math.max(cut,b.top))/b.height:0;
  }
  function check(){
    clearTimeout(timer);
    if(!near||blocked())return;
    const remain=wait()-(performance.now()-lastScroll);
    if(remain>1){timer=setTimeout(check,Math.ceil(remain));return}
    for(const el of allCards){
      if(jobs.size>=3)return;
      if(hidden(el)||finished.has(el)||reverse)continue;
      const image=el.querySelector('img');
      if(!image.complete||!image.naturalWidth||visible(el)<(narrow.matches ? .9 : .8))continue;
      const gap=narrow.matches?0:300;
      const left=lastStart+gap-performance.now();
      if(left>0){timer=setTimeout(check,Math.ceil(left));return}
      finished.add(el);lastStart=performance.now();construct(el);
    }
  }
  function schedule(){
    clearTimeout(timer);
    if(!near||blocked())return;
    timer=setTimeout(check,wait());
  }
  let lastScroll=-Infinity;
  function scroll(){
    lastScroll=performance.now();
    if(oldY!==scrollY)reverse=scrollY<oldY;
    oldY=scrollY;
    if(!near)return;
    schedule();
    if(jobs.size&&!frame)frame=requestAnimationFrame(()=>{
      frame=0;
      for(const el of jobs.keys())if(visible(el)<.1)release(el,true);
    });
  }
  function state(){
    clearTimeout(timer);
    const disabled=motion.matches||document.body.classList.contains('spr-reduced');
    for(const [el,job] of jobs){
      if(hidden(el)||disabled||visible(el)<.1)release(el,false);
      else for(const a of job.effects){
        if(blocked())a.pause();
        else if(a.playState==='paused')a.play();
      }
    }
    for(const el of allCards){
      if(hidden(el)||blocked()){pulses.unobserve(el);clearLight(el)}
      else if(finished.has(el)&&phone.matches&&!jobs.has(el))pulses.observe(el);
    }
    schedule();
  }
  const vicinity=new IntersectionObserver(entries=>{
    for(const e of entries){if(e.isIntersecting)inView.add(e.target);else inView.delete(e.target)}
    near=inView.size>0;
    if(!near)for(const el of jobs.keys())release(el,true);
    schedule();
  });
  const inView=new Set();
  for(const panel of panels)vicinity.observe(panel.querySelector('.spr-cap-grid'));
  for(const el of allCards)el.querySelector('img').addEventListener('load',schedule,{once:true});
  const stateWatch=new MutationObserver(entries=>{if(entries.some(e=>e.attributeName==="hidden")){reverse=false;lastStart=-Infinity}state()});
  for(const panel of panels)stateWatch.observe(panel,{attributes:true,attributeFilter:['hidden']});
  stateWatch.observe(document.body,{attributes:true,attributeFilter:['class']});
  if(modal)stateWatch.observe(modal,{attributes:true,attributeFilter:['open']});
  motion.addEventListener('change',state);
  document.addEventListener('visibilitychange',state);
  window.addEventListener('scroll',scroll,{passive:true});
  window.addEventListener('resize',state);
  window.addEventListener('pagehide',()=>{clearTimeout(timer);for(const el of jobs.keys())release(el,false)});
  window.addEventListener('pageshow',state);
})();
