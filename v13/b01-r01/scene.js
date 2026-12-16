'use strict';
const axes={"320":{"points":[[221.6,529.634375,-0.48],[70.4,717.234375,0],[76.8,953.75,0.35],[284.8,2003.25,0],[38.4,3202.5,0],[278.4,4443.046875,0],[268.8,4814.015625,-0.35],[41.6,5857.171875,0],[230.39999999999998,6187.109375,0.7]],"h":6980,"seam":953.75},"375":{"points":[[249.1,540.196875,-0.48],[82.5,727.796875,0],[90,941.265625,0.35],[333.75,1903.546875,0],[45,3149.109375,0],[326.25,4309.65625,0],[315,4695.28125,-0.35],[48.75,5638.6875,0],[270,5968.625,0.7]],"h":6716,"seam":941.265625},"640":{"points":[[381.584375,535.7125,-0.48],[140.8,723.3125,0],[153.6,936.78125,0.35],[569.6,1740.71875,0],[76.8,3210.1875,0],[556.8,4206.734375,0],[537.6,4627.34375,-0.35],[83.2,5445.40625,0],[460.79999999999995,5718.5625,0.7]],"h":6466,"seam":936.78125},"768":{"points":[[679.7371875,173.5284375,-0.26],[491.52,424.453125,-0.54],[430.08000000000004,653.921875,-0.54],[238.07999999999998,1435.140625,0],[537.5999999999999,2192.453125,0.55],[606.72,3133,0],[330.24,3553.609375,-0.65],[184.32,4321.796875,0],[606.72,4600.703125,1.1]],"h":5511,"seam":653.921875},"1024":{"points":[[898.0406250000001,193.975,-0.26],[655.36,535.25,-0.54],[573.44,676.328125,-0.54],[317.44,1256.9375,0],[716.8,2073.578125,0.55],[808.96,2544.15625,0],[440.32,2940.90625,-0.65],[245.76,3379.09375,0],[808.96,3598.65625,1.1]],"h":4449,"seam":676.328125},"1280":{"points":[[1122.5625,223.21875,-0.26],[819.2,639.8125,-0.54],[716.8000000000001,792.109375,-0.54],[396.8,1367.703125,0],[896,2289.859375,0.55],[1011.2,2787.453125,0],[550.4,3228.65625,-0.65],[307.2,3684.015625,0],[1011.2,3949.1875,1.1]],"h":4506,"seam":792.109375},"1440":{"points":[[1250.864375,226.12,-0.26],[921.6,653,-0.54],[806.4000000000001,812.296875,-0.54],[446.4,1410.234375,0],[1007.9999999999999,2399.640625,0.55],[1137.6000000000001,2932.90625,0],[619.2,3395.515625,-0.65],[345.59999999999997,3878.59375,0],[1137.6000000000001,4170.265625,1.1]],"h":4727,"seam":812.296875}};
function scene(variant,w,uid,overview){
 const light=variant==='B', mobile=w<=700;
 const {points:P,h,seam}=axes[w], size=mobile?w/375:w/1280;
 const unit=overview?3:mobile?.88:1.32;
 const fmt=n=>+n.toFixed(2), xy=(x,y)=>fmt(x)+' '+fmt(y);
 const ink='url(#'+uid+'ink)',shine='url(#'+uid+'shine)';
 const split=100*seam/h;
 const colors=(dark,paper)=>'<stop stop-color="'+dark+'" offset="'+split+'%"/><stop stop-color="'+paper+'" offset="'+split+'%"/>';
 let art='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'" role="img" aria-label="Dáng rồng '+variant+'"><defs>';
 for(const [id,c1,c2] of [['ink','#e8bd51','#855806'],['shine','#faf7f0','#e8bd51'],['bg','#080808','#faf7f0']])art+='<linearGradient gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="'+h+'" id="'+uid+id+'">'+colors(c1,c2)+'</linearGradient>';
 art+='</defs><rect width="'+w+'" height="'+h+'" fill="url(#'+uid+'bg)"/><rect y="'+(P[8][1]+28)+'" width="'+w+'" height="'+h+'" fill="#080808"/><g fill="none" stroke-linecap="round" stroke-linejoin="round">';
 function path(d,width=1,alpha=1,color=ink,extra=''){art+='<path d="'+d+'" opacity="'+alpha+'" stroke="'+color+'" stroke-width="'+width*unit+'" '+extra+'/>'}
 function ring(x,y,r,alpha,dash=false){art+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" stroke="'+ink+'" opacity="'+alpha+'" stroke-width="'+unit+'" '+(dash?'stroke-dasharray="2 7"':'')+'/>'}
 // Cubic Hermite interpolation of the A04 knots. Offsets follow the local normal.
 let end=P[8][1],start=P[0][1],len=end-start;
 function frame(t){
 let y=start+t*len,i=1;while(i<8&&y>P[i][1])i++;
 let [a,b,c]=P[i-1],[x,z,r]=P[i],dy=z-b,u=(y-b)/dy,v=1-u;
 let X=a*v*v*(1+2*u)+x*u*u*(1+2*v)+dy*u*v*(v*c-u*r);
 let slope=6*u*v*(x-a)/dy+c*v*(1-3*u)+r*u*(3*u-2);
 let R=w*(mobile?.091:.079)*Math.pow(1-t,.64)*(.36+.64*Math.min(1,t*12))*(1+.15*Math.sin(17*t));
 return [X,y,slope,R/Math.hypot(1,slope)]}
 function pt(t,k=0){let [x,y,s,r]=frame(t);return xy(x+r*k,y-s*r*k)}
 function line(fn,a=0,b=1,n=300){let d='M'+pt(a,fn(a));for(let j=1;j<=n;j++){let t=a+(b-a)*j/n;d+='L'+pt(t,fn(t))}return d}
 for(let i of [0,2,3,5,7]){
 let [x,y,s]=P[i],R=w*(i===0?.115:.145);
 ring(x,y,R,light?.13:.34);ring(x,y,R*1.1,light?.12:.32,true);
 path('M'+xy(x-R*1.5,y)+'h'+3*R+'M'+xy(x-s*R*1.3,y-R*1.3)+'l'+xy(s*R*2.6,R*2.6),.8,light?.12:.3,ink,'stroke-dasharray="16 5 2 5"');
 ring(x,y,4*unit,.72)
 }
 // Backbone, tapered contour, strands of light and spaced scales.
 for(let j=-5;j<=5;j++){
 let f=j/5;
 path(line(t=>f*(.84+.16*Math.cos(24*t))+.14*Math.sin(t*28+f*2)),(j===0||Math.abs(j)===5?1.65:.72),light?.34:Math.abs(j)===5?.9:.52)}
 for(let j=0;j<(light?17:6);j++){
 let f=j/(light?16:5)-.5;
 path(line(t=>.64*Math.sin(21*t+f*1.3)+f*.5+.18*Math.cos(41*t+f)),light?1.28:.86,light?.59:.32,j%3===0?shine:ink)}
 for(let t=.045;t<.947;t+=mobile?.022:.033){
 let d=mobile?.007:.011;
 for(let side of [-1,1]){
 path('M'+pt(t,side*.85)+'Q'+pt(t+d*.28,side*.24)+' '+pt(t+d,0),1.2,light?.42:.82);
 path('M'+pt(t+d*.22,side*.84)+'Q'+pt(t+d*.5,side*.26)+' '+pt(t+d*1.2,0),.66,.42)
 }}

 for(let i=0;i<13;i++){
 let t=.025+i*.063,side=i%2?1:-1;
 for(let j=0;j<4;j++){
 let k=side*(1.44+j*.18),tip=t+.054+.022*Math.sin(i*2)*.6;
 path('M'+pt(t,side*.68)+'C'+pt(t+.018,k)+' '+pt(t+.031,k*.46)+' '+pt(tip,side*1.84)+'C'+pt(tip-.014,side*1.25)+' '+pt(t+.03,side*1.02)+' '+pt(t+.012,side*.81),.9,light?.32:.55)
 }}
 for(let j=0;j<9;j++){
 let t=.046+.105*j;
 let F=t=>.64*Math.sin(21*t)+.18*Math.cos(41*t);
 let d=line(F,t,t+.087,42);
 if(light)for(let [width,opacity] of [[14,.06],[7,.14],[3,.37]])path(d,width,opacity,shine);
 path(d,light?1.75:1,1,light?shine:ink)
 }
 let [x,y]=P[0],k=mobile?.57*size:size;
 art+='<g class="crown" transform="translate('+x+' '+y+') scale('+k+')" stroke="#e8bd51">';
 const horn='M-50 9 Q-76 -38 -152 -59 Q-99 -59 -73 -46 L-106 -100 Q-59 -51 -32 -51 L-50 -100 Q-19 -58 -12 -35 M-6 -27 Q4 -67 -14 -114 L15 -76 L28 -129 Q35 -86 16 -34';
 const jaw='M-86 67 Q-55 -10 -8 -24 Q24 -34 50 -34 Q68 -37 75 -54 Q83 -70 99 -64 Q111 -57 100 -45 L88 -36 Q101 -29 84 -24 Q51 -20 37 5 Q18 37 -7 45 Q-24 52 -40 92 M-12 -16 Q18 -7 42 -25 Q32 -6 13 -4 L0 5 M85 -48 Q92 -57 97 -52';
 const hair='M-30 -15 C-140 -80 -188 43 -297 26 Q-233 48 -183 29 M-48 2 Q-128 -17 -171 58 Q-138 31 -86 29 M-63 36 Q-116 39 -168 124 Q-135 93 -96 93 M32 9 Q11 60 -17 87 L-10 62 Q-17 90 -61 135 M88 -52 C160 -114 146 21 70 46 S-9 199 97 130 M80 -46 C152 -77 116 14 72 33';
 for(let [d,width] of [[horn,1.3],[jaw,2],[hair,1.2]])path(d,width,.92,'#e8bd51');
 for(let i=0;i<8;i++)path('M-22 3 Q-86 '+(-34+i*7)+' -173 '+(36+i*9)+' T-365 '+(66+i*5),.85,.62,'#e8bd51');
 art+='</g></g></svg>';return art
}
const detail=document.querySelector('#detail'),both=document.querySelector('section'),buttons=[...document.querySelectorAll('[data-view]')],head=document.querySelector('#head');
let view='both';
function draw(v){
 let swap=view!=='both'&&v!=='both',y=swap?scrollY:0;
 view=v;both.hidden=v!=='both';detail.hidden=v==='both';
 buttons.forEach(b=>b.setAttribute('aria-pressed',String(v===b.dataset.view)));
 if(v!=='both'){
 let width=detail.clientWidth;
 let w=[320,375,640,768,1024,1280,1440].filter(n=>(n<=700)===(width<=700)).sort((a,b)=>Math.abs(width-a)-Math.abs(width-b))[0];
 detail.innerHTML=scene(v,w,'large',false);
 }
 window.scrollTo(0,y)
}
for(let b of document.querySelectorAll('[data-open]')){
 let v=b.dataset.open;b.insertAdjacentHTML('beforeend',scene(v,1280,v,true));b.onclick=()=>{draw(v);buttons.find(e=>e.dataset.view===v).focus({preventScroll:true})}
}
buttons.forEach(b=>b.onclick=()=>draw(b.dataset.view));
head.onclick=()=>{let off=document.body.classList.toggle('nohead');head.textContent=off?'Hiện đầu rồng':'Ẩn đầu rồng';head.setAttribute('aria-pressed',String(off))};
let last=innerWidth;addEventListener('resize',()=>{if(last!==innerWidth&&view!=='both')draw(view);last=innerWidth});


