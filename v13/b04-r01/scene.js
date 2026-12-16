'use strict';
const axes={"320":{"points":[[221.6,529.634375,-0.48],[70.4,717.234375,0],[76.8,953.75,0.35],[284.8,2003.25,0],[38.4,3202.5,0],[278.4,4443.046875,0],[268.8,4814.015625,-0.35],[41.6,5857.171875,0],[230.39999999999998,6187.109375,0.7]],"h":6980,"seam":953.75},"375":{"points":[[249.1,540.196875,-0.48],[82.5,727.796875,0],[90,941.265625,0.35],[333.75,1903.546875,0],[45,3149.109375,0],[326.25,4309.65625,0],[315,4695.28125,-0.35],[48.75,5638.6875,0],[270,5968.625,0.7]],"h":6716,"seam":941.265625},"640":{"points":[[381.584375,535.7125,-0.48],[140.8,723.3125,0],[153.6,936.78125,0.35],[569.6,1740.71875,0],[76.8,3210.1875,0],[556.8,4206.734375,0],[537.6,4627.34375,-0.35],[83.2,5445.40625,0],[460.79999999999995,5718.5625,0.7]],"h":6466,"seam":936.78125},"768":{"points":[[679.7371875,173.5284375,-0.26],[491.52,424.453125,-0.54],[430.08000000000004,653.921875,-0.54],[238.07999999999998,1435.140625,0],[537.5999999999999,2192.453125,0.55],[606.72,3133,0],[330.24,3553.609375,-0.65],[184.32,4321.796875,0],[606.72,4600.703125,1.1]],"h":5511,"seam":653.921875},"1024":{"points":[[898.0406250000001,193.975,-0.26],[655.36,535.25,-0.54],[573.44,676.328125,-0.54],[317.44,1256.9375,0],[716.8,2073.578125,0.55],[808.96,2544.15625,0],[440.32,2940.90625,-0.65],[245.76,3379.09375,0],[808.96,3598.65625,1.1]],"h":4449,"seam":676.328125},"1280":{"points":[[1122.5625,223.21875,-0.26],[819.2,639.8125,-0.54],[716.8000000000001,792.109375,-0.54],[396.8,1367.703125,0],[896,2289.859375,0.55],[1011.2,2787.453125,0],[550.4,3228.65625,-0.65],[307.2,3684.015625,0],[1011.2,3949.1875,1.1]],"h":4506,"seam":792.109375},"1440":{"points":[[1250.864375,226.12,-0.26],[921.6,653,-0.54],[806.4000000000001,812.296875,-0.54],[446.4,1410.234375,0],[1007.9999999999999,2399.640625,0.55],[1137.6000000000001,2932.90625,0],[619.2,3395.515625,-0.65],[345.59999999999997,3878.59375,0],[1137.6000000000001,4170.265625,1.1]],"h":4727,"seam":812.296875}};
function scene(variant,w,uid,overview,face){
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
 // B02 — arcs tangent to the existing scale tips or outer strand.
 const arcInfo=[];
 for(let [index,t,side] of [[0,mobile?.045:.111,mobile?1:-1],[1,.309,mobile?-1:1],[2,.956,mobile?1:-1]]){
  const factor=index===2?.94:.85;
  const edge=u=>pt(u,side*factor).split(' ').map(Number);
  const [ax,ay]=edge(t),[x0,y0]=edge(t-.0002),[x1,y1]=edge(t+.0002);
  const angle=Math.atan2(y1-y0,x1-x0);
  const tx=Math.cos(angle),ty=Math.sin(angle),nx=side*ty,ny=-side*tx;
  const R=(mobile?Math.min(108,w*.258):Math.min(196,w*.153))*(index===2?.72:1);
  const cx=ax+R*nx,cy=ay+R*ny;
  arcInfo.push([ax,ay,cx,cy,R]);
  if(!level)continue;
  art+='<g data-band="'+index+'">';
  const pos=(a,r=1)=>{let u=a*Math.PI/180;return [cx+R*r*(-nx*Math.cos(u)+tx*Math.sin(u)),cy+R*r*(-ny*Math.cos(u)+ty*Math.sin(u))]};
  const point=(a,r)=>xy(...pos(a,r));
  const pen=(d,z=1,o=.65)=>path(d,z*(mobile?.94:.72),o);
  const arc=(a,b,r,z=1,o=.65)=>pen('M'+point(a,r)+'A'+xy(R*r,R*r)+' 0 0 '+(side<0?1:0)+' '+point(b,r),z,o);
  const startA=[-82,-98,-70][index],stopA=[67,84,48][index];
  const dense=level===3,mid=level>=2;
  arc(startA,stopA,1,1.6,.78);arc(startA+9,stopA-6,.967,.8,.66);
  arc(startA-8,stopA+16,.765,1,.52);
  arc(startA+24,stopA+10,.733,.7,.42);
  arc(startA+18,stopA-18,1.113,.65,.42);
  path('M'+point(180,.25)+'L'+point(0,1.23)+'M'+point(-90,.54)+'L'+point(90,.55),.65,.46,ink,'stroke-dasharray="12 4 2 4"');
  pen('M'+xy(ax-tx*R*.59,ay-ty*R*.59)+'L'+xy(ax+tx*R*.59,ay+ty*R*.59),.86,.52);
  ring(cx,cy,R*.046,.65);ring(cx,cy,R*.014,.84);ring(ax,ay,R*.026,.95);
  for(let a=-90;a<=90;a+=3){
   if(a<startA||a>stopA||(!dense&&a%6))continue;
   pen('M'+point(a,1.025)+'L'+point(a,a%15===0?1.108:1.061),a%15===0?1.2:.75,.6)
  }
  for(let a=-90;a<=90;a+=7.5){
   if(a<startA+6||a>stopA-6)continue;
   if(mid||a%15===0){
    let [x,y]=pos(a,.86);ring(x,y,R*.042,.73);ring(x,y,R*.014,.66);
    if(mid&&a+7.5<=stopA-6)pen('M'+point(a,.818)+'L'+point(a+7.5,.902),.96,.75)
   }
  }
  if(mid){
   arc(startA+18,stopA-6,.59,.86,.62);
   for(let a=-75;a<75;a+=7.5){
    if(a<startA+18||a+7.5>stopA-6)continue;
    pen('M'+point(a,.62)+'L'+point(a+3.75,.709)+'L'+point(a+7.5,.62),1,.68)
   }
  }
  if(dense){
   arc(startA+10,stopA-16,.43,1,.56);
   for(let a=-75;a<=75;a+=3)if(a>=startA+12&&a<=stopA-16)pen('M'+point(a,.462)+'L'+point(a,a%15===0?.58:.535),1.2,.71)
   arc(startA,stopA,.925,1,.6);arc(startA+12,stopA-9,1.139,.85,.59)
  }
  art+='</g>'
 }
 windowsFor[uid]=arcInfo;




 // B03. The lake sits in the open space at the fourth bend.
 const scale=mobile?w/490:w/960,ox=w*(mobile?.295:.177),oy=P[4][1]-205*scale;
 crops[uid]=[ox,oy,scale];
 if(lake){
  art+='<g data-lake-art="">';
  const q=(x,y)=>xy(ox+x*scale,oy+y*scale);
  const t=(P[4][1]-start)/len;
  if(mobile)path('M'+pt(t-.024,.85)+' C'+q(-85,213)+' '+q(-14,316)+' '+q(80,320),1,.64);
  else path('M'+pt(t+.045,-.85)+' C'+q(398,212)+' '+q(305,52)+' '+q(201,48),.94,.67);
  art+='<g transform="translate('+xy(ox,oy)+') scale('+scale+')">';
  // Broken street edges, kept well clear of the water.
  path('M32 144l18-44 33-18 17-40 80-15 M121 38l-6-24 M49 119l-28-11 M240 59l32 25-6 46 M239 199l-24 37-6 52-35 44 M28 241l-9 34 20 47 48 22 49-5 M45 325l-9 19',.95,.31);
  path('M75 145C80 113 107 111 114 83Q122 45 201 48C242 49 255 83 240 126C231 153 199 164 193 198C188 225 198 245 180 277Q146 335 80 320C38 318 28 272 55 224Q72 193 75 145Z',1.55,.84);
  path('M65 177Q66 132 86 113 M133 78Q146 57 183 58 M249 132Q237 156 216 173 M179 257Q171 305 112 311 M52 252Q36 292 73 307',.9,.5);
  path('M154 123l17 3 13-6 9 5 27-10 M144 137h29 M104 169h24 M129 159h24',1,.47);
  // Turtle Tower. Three stepped cornices, five bays, raised roof tips.
  const tier=(x,y,width,height,n)=>{
   path('M'+xy(x-4,y-4)+'q4 4 9 4h'+(width-10)+'q6 0 9 -4M'+xy(x,y)+'v'+height+'h'+width+'v-'+height+'M'+xy(x-2,y+3)+'h'+(width+4),1.55);
   for(let i=0;i<n;i++){
    let step=width/n,a=step*.29;
    path('M'+xy(x+step*(i+.5)-a,y+height)+'V'+(y+9)+'a'+a+' '+a+' 0 0 1 '+2*a+' 0V'+(y+height),1.35);
   }
  };
  tier(82,233,74,19,5);tier(90,215,58,18,3);tier(103,199,32,16,1);
  path('M98 196Q108 197 113 187H125Q130 197 140 196M112 184h14M119 183v-5 M76 253h86 M68 257h101',2);
  path('M82 263h28m5 0h34M95 269h38m5 0h8M111 276h22M104 282h13',1.35,.51);
  art+='</g></g><!--lake-end-->';
  const mark=art.lastIndexOf('<g transform=');art=art.slice(0,mark)+art.slice(mark).replaceAll(ink,uid==='panel0'?'#e8bd51':'#855806');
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
 art+=(face==='B'?portrait('B',uid):study(face,uid))+'</g></g></svg>';return art
}
const names={B:['Phong vân','Đối chứng · r02'],B1:['Tinh chỉnh','75° · Góc cạnh 30%'],B2:['Chính xác','75° · Góc cạnh 45%'],B3:['Sắc cạnh','75° · Góc cạnh 60%']};
function portrait(v,id){
const A=v==='A',B=v==='B',C=v==='C',gold='#e8bd51',white='#faf7f0',bronze='#855806';
let s='<defs><radialGradient id="'+id+'halo"><stop stop-color="#faf7f0"/><stop offset=".18" stop-color="#e8bd51" stop-opacity=".78"/><stop offset="1" stop-color="#e8bd51" stop-opacity="0"/></radialGradient></defs><g stroke-linecap="round" stroke-linejoin="round" fill="none">';
const path=(d,width=1,opacity=1,c=gold,fill='none',attr='')=>s+='<path d="'+d+'" stroke="'+c+'" stroke-width="'+width+'" opacity="'+opacity+'" fill="'+fill+'" '+attr+'/>';
const dot=(x,y,r,c=gold,o=1,stroke='none')=>s+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" opacity="'+o+'" fill="'+c+'" stroke="'+stroke+'"/>';
const glow=(x,y,r)=>{dot(x,y,r,'url(#'+id+'halo)',.78);dot(x,y,r*.12,white)};
const guides=(x,y,r)=>{dot(x,y,r,'none',A?.34:.2,gold);path('M'+(x-r-16)+' '+y+'h'+(2*r+32)+'M'+x+' '+(y-r-16)+'v'+(2*r+32),.7,.46,gold,'none','stroke-dasharray="9 4 1 4"');dot(x,y,2)};
guides(-19,-16,A?95:81);guides(-104,8,B?115:76);guides(87,-65,34);
path('M-284 119L119 -101 M-230 -117L67 66 M-161 151L6 -163',.7,.38,gold,'none','stroke-dasharray="22 5 2 5"');
if(A){guides(-19,-16,126);path('M-142 -72H46V77H-142Z M-142 77L46 -72',.85,.31);path('M-144 -16A125 125 0 0 1 -19 -141',5,.58,gold,'none','stroke-dasharray="1 6"')}
if(C)path('M-184 68A172 172 0 0 1 80 -128 M-195 72A184 184 0 0 1 90 -139',1,.5);
const horn=A?'M-55 -53 Q-87 -79 -122 -95 Q-155 -110 -202 -108 Q-167 -125 -130 -113 Q-164 -137 -174 -166 Q-148 -133 -108 -123 L-116 -156 Q-96 -108 -66 -103 Q-39 -95 -22 -60 M-17 -60 Q-43 -117 -76 -149 Q-47 -139 -28 -111 L-21 -171 Q-7 -145 -12 -113 L15 -144 Q7 -111 -4 -93 L2 -65':
B?'M-45 -53 C-76 -143 -170 -72 -257 -148 Q-213 -126 -165 -126 Q-183 -134 -192 -157 Q-150 -124 -98 -125 L-116 -156 Q-35 -114 -21 -63 M-19 -60 C-36 -109 -47 -143 -104 -169 Q-48 -163 -28 -137 L-22 -174 Q-6 -149 -8 -118 L16 -151 Q5 -118 -4 -100 L0 -78':
'M-63 -51 Q-87 -96 -143 -113 L-119 -115 L-167 -165 Q-129 -148 -102 -131 L-117 -184 Q-92 -151 -79 -119 L-56 -143 Q-62 -94 -23 -65 M-18 -76 Q-41 -115 -47 -165 L-21 -139 L-1 -192 L3 -143 L39 -170 Q27 -129 6 -112 L10 -74';
path(horn,2.2,.97);
path(A?'M-43 -66 Q-60 -99 -116 -111 M-12 -77L-23 -122':B?'M-31 -62Q-65 -124 -167 -119 M-12 -80Q-25 -144 -69 -155':'M-47 -67L-105 -135 M-6 -80L-5 -138',1.3,.8,white);
for(let i=0;i<(B?14:8);i++){
let a=i*4;
path('M-28 '+(-43+a)+' C-98 '+(-122+a*2)+' -170 '+(B?24-a: -55+a*2)+' -'+(B?295-i*3:249-i*4)+' '+(B?-48+a:-78+a*2),i%5===0?1.9:.75,.72);
path('M-40 '+(-16+a)+' C-103 '+(-61+a)+' -166 '+(114-a)+' -'+(B?303-i:249-i*2)+' '+(90+a)+' Q-183 '+(112+a)+' -112 '+(40+a),.88,.64);
}
for(let j=0;j<3;j++){
s+='<g transform="translate('+(-j*14)+' '+(j*34)+')">';
path(B?'M-45 -40 C-145 -80 -131 44 -266 36 Q-182 66 -124 14 Q-159 62 -200 73':'M-45 -47 Q-102 -63 -129 -24 Q-153 9 -219 3 Q-159 31 -122 7 L-141 33 Q-104 2 -74 5',1.8,.94);
s+='</g>'}

const skull=A?'M-116 41 Q-93 -5 -87 -44 Q-56 -85 -24 -83 Q8 -86 28 -59 L49 -63 L82 -90 Q105 -98 119 -79 L113 -57 L99 -51 L105 -43 Q77 -24 54 -15 L31 22 Q7 48 -39 48 L-69 77':
B?'M-119 52 Q-89 -18 -78 -56 Q-39 -91 1 -77 Q23 -76 30 -66 Q58 -72 72 -107 Q99 -116 115 -100 L113 -77 L101 -69 L107 -60 Q57 -25 47 3 Q28 46 -17 47 Q-38 77 -86 101':
'M-126 36 Q-98 -23 -88 -63 Q-70 -92 -35 -96 Q-4 -104 16 -77 L30 -56 L57 -61 L78 -83 L110 -84 L126 -67 L120 -44 L108 -38 L116 -24 L68 1 L54 29 Q31 60 -28 62 L-67 92';
path(skull,2.7,1,gold,'#080808');
path(A?'M-82 -41 Q-28 -101 22 -52 L50 -56 L85 -81':B?'M-75 -52 Q-30 -93 25 -58 Q65 -61 79 -99':'M-84 -59 Q-41 -114 9 -70 L24 -47 L64 -54',2.1,.95,white);
path('M-85 -23 Q-47 -71 -14 -61 L8 -52 Q-20 -53 -42 -26 L-80 8 M-70 -9 Q-54 -18 -38 -19 M-59 -51 Q-29 -75 -5 -65',1.35,.8);
let tilt=B?-12:C?9:0;
s+='<g transform="rotate('+tilt+' 15 -30)">';
path('M28 -30 Q57 -37 76 -59 Q91 -73 108 -69 L99 -60 L85 -61 L73 -50 M50 -36 Q65 -41 71 -47 M-6 20 Q12 -9 49 -16 L100 -50',1.65);
path('M84 -65 Q92 -76 103 -69 Q98 -70 91 -64',1.7,.85,gold);
path('M-34 30 Q-15 4 12 -1 Q52 -6 103 -46 M-26 37 Q19 39 44 -7 L95 -33',2.45,1);
path('M-17 29 Q15 26 28 10 L41 -3 M56 -24 L80 -36',1.3,.96,white);
path('M-3 48 Q20 61 58 19 Q51 47 29 58 Q53 60 64 45 Q41 81 -9 74 Q14 86 22 83 Q-9 94 -31 69',1.6,.9);
path('M-64 25 Q-57 -18 -27 -23 L-5 -23 L-30 -6 L-37 22 Q-64 56 -102 69 L-75 40 Q-116 60 -136 59',1.65);
path('M-76 -17 Q-43 -56 -4 -44 L26 -40 L43 -52 Q34 -28 13 -29 L-21 -33 Q-51 -37 -76 -17Z',C?3:2,1,gold,bronze);
path('M-57 -33 Q-39 -48 -9 -43 L22 -39',1.8,1,white);
path('M-33 -26 Q-12 -31 23 -25 Q0 -8 -15 -15Z',1.8,1,gold,bronze);
path('M-14 -26 Q-1 -19 16 -25 M-36 -27 L-51 -17',1.2,1,white);
glow(1,-22,14);dot(1,-22,3,white);
for(let i=0;i<3;i++)path('M'+(-52-i*8)+' '+(42+i*4)+' Q'+(-24-i*5)+' '+(18+i*5)+' '+(-30-i*6)+' '+(-4+i*4),1,.76);
s+='</g>';
path(B?'M88 -76 C166 -122 123 5 93 43 S-52 118 28 172 M78 -73 C149 -95 120 49 22 81':'M91 -55 C162 -47 128 16 69 62 S-8 143 52 155 M96 -48 Q151 -12 62 74 T10 159',1.28,.95);
for(let j=0;j<(B?11:6);j++)path('M-47 '+(16+3*j)+' Q-104 '+(71+j*3)+' -138 '+(116+j*4)+' T-256 '+(212+j*3),j===2?2.3:.87,.67,j===2?white:gold);
glow(-86,-39,5);glow(-142,77,5);
return s+'</g>'
}
function study(key,id){
const n=Number(key[1])-1, ang=75*Math.PI/180;
const gold='#e8bd51',white='#faf7f0',dark='#080808',bronze='#855806';
let s='<defs><radialGradient id="'+id+'eye"><stop stop-color="'+white+'"/><stop offset=".2" stop-color="'+gold+'" stop-opacity=".8"/><stop offset="1" stop-color="'+gold+'" stop-opacity="0"/></radialGradient></defs><g stroke-linecap="round" stroke-linejoin="round" fill="none">';
function path(d,width=1,a=1,c=gold,f='none',attr=''){s+='<path d="'+d+'" stroke="'+c+'" fill="'+f+'" stroke-width="'+width+'" opacity="'+a+'" '+attr+'/>'}
function circle(x,y,r,a=1,c=gold,f='none'){s+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" opacity="'+a+'" stroke="'+c+'" fill="'+f+'"/>'}
const F=x=>Number(x.toFixed(2));
// Profile coordinates u, vertical v, lateral depth z. Project at 75 degrees to front.
const project=([u,v,z=0])=>[F(u*Math.sin(ang)-z*Math.cos(ang)),v];
const pt=p=>project(p).join(' ');
function contour(points,width=1,a=1,c=gold,fill='none',round=[.46,.155,.035][n]){
const b=points.map(project);let d='M'+b[0].join(' ');
for(let i=1;i<b.length-1;i++){
let at=j=>b[i].map((e,k)=>F(e+round*(b[j][k]-e))).join(' ');
d+=' L'+at(i-1)+' Q'+b[i].join(' ')+' '+at(i+1)
}
path(d+' L'+b.at(-1).join(' '),width,a,c,fill)
}
for(let [x,y,r] of [[-30,-20,95],[-105,24,98],[78,-90,33]]){
 circle(x,y,r,.24);path('M'+(x-r-12)+' '+y+'h'+(2*r+24)+'M'+x+' '+(y-r-12)+'v'+(2*r+24),.7,.38,gold,'none','stroke-dasharray="12 4 1 4"')}
path('M-246 120L118 -112 M-187 -83L65 48',.8,.41,gold,'none','stroke-dasharray="18 6 2 6"');
for(let i=0;i<12;i++){
 path('M-47 '+(-47+i*3)+' C-98 '+(-94-i*2)+' -175 '+(-12+i*7)+' -281 '+(-62+i*6),i%6===0?1.65:.75,.68);
 path('M-42 '+(23+i*2)+' C-107 '+(47-i*5)+' -159 '+(153-i*6)+' -310 '+(88+i*3),i%5===0?1.6:.83,.63,i===6?white:gold);
 path('M-31 '+(44+i)+' Q-123 '+(68+i*5)+' -142 '+(135+i*3)+' T-278 '+(204+i*4),i===5?1.95:.8,.62,i===5?white:gold)}
for(let j=0;j<3;j++)path('M-39 '+(-47+j*32)+' C-140 '+(-97+j*29)+' -156 '+(34+j*22)+' -267 '+(9+j*31)+' Q-170 '+(41+j*29)+' -120 '+(3+j*26),1.65,.9);
s+='<g transform="rotate(-26)">';
const rise=n*13;
// Far horn, brow and cheek are foreshortened and partially occluded.
contour([[-32,-55,-40],[-34,-110,-54],[-81,-185,-49],[-44,-150,-54],[-40,-191,-55],[-23,-133,-47],[7,-168,-38],[-12,-113,-43],[5,-62,-40]],1.8,.76,gold,dark);
contour([[-46,-80,-35],[-2,-87,-35],[30,-65,-35],[54,-68,-28],[47,-44,-25],[58,-4,-25]],1.6,.79,gold,dark);
contour([[14,-64,-36],[38,-57,-36],[52,-65,-34],[33,-44,-40]],1.1,.92,gold,bronze);
contour([[-49,-56,42],[-97,-109,39],[-164,-139+rise,34],[-198,-189+rise,34],[-146,-154+rise,32],[-122,-151+rise,28],[-149,-209+rise,26],[-86,-137,29],[-74,-163,28],[-70,-119,30],[-24,-61,42]],2.15,.97,gold,dark);
contour([[-34,-63,42],[-85,-119,34],[-139,-144+rise,30],[-180,-173+rise,32]],.95,.95,white);
const top=-69-7*n,chin=36+11*n,t=111+7*n;
contour([[-120,53,23],[-104,-6,38],[-81,top+9,32],[-47,top,24],[-5,top,10],[28,-46,0],[61,-39,0],[89,-54,0],[t,-52,0],[t+9,-37,0],[t+7,-20,0],[t-2,-14,0],[t+1,1,0],[92,10,4],[62+5*n,14,11],[28+10*n,chin,25],[-22,chin+5,33],[-74,chin+22,30]],2.7,1,gold,dark);
contour([[-89,-35,31],[-65,top+8,36],[-17,top+6,31],[22,-34,29],[65,-32,18],[95,-47,17],[t-4,-44,19],[t+2,-25,23]],1.75,1,white);
contour([[t-4,-44,19],[t,-52,0],[t+9,-37,0],[t+2,-25,23],[t-2,-14,0]],1.15,.9);
contour([[83,-32,18],[96,-40,20],[109,-37,20],[102,-31,23]],1.6);
contour([[14,8,36],[46,-6,25],[91,-12,18],[t-2,-14,0]],2.25);
contour([[-17,chin-4,37],[24,chin-9,38],[52,7,27],[95,-1,17],[t-6,-9,3]],1.55,.96,white);
contour([[26,chin,22],[55,36,23],[36,57,24],[8,65,30],[16,74,30],[-33,71,32],[-70,91,36]],1.5,.88);

contour([[-108,-9,42],[-69,-38,43],[-40,-47,41],[-16,-42,43],[18,-27,40],[37,-29,37],[18,-17,39],[-23,-29,40],[-52,-32,41],[-108,-9,42]],2.1,1,gold,bronze);
contour([[-72,-39,40],[-43,-53,37],[-13,-47,33],[20,-31,31]],1.45,.95,white);
contour([[-36,-23,40],[20,-14,40],[3,-7,41],[-16,-9,41],[-36,-23,40]],1.75,1,gold,bronze,.14);
const [ex,ey]=project([0,-14,41]);circle(ex,ey,10,.93,'none','url(#'+id+'eye)');circle(ex,ey,2.2,1,white,white);
contour([[-93,25,38],[-57,-11,41],[-39,-14,42],[-51,6,43],[-77,31,40],[-126,50,36]],1.6);
contour([[-89,49,34],[-50,28,42],[-28,2,40],[7,-4,36]],1.2,.93);
for(let i=0;i<4;i++)contour([[-86,65+i*7,29],[-40,36+i*4,38],[-22,15+i*4,39]],.75,.68);
contour([[-69,-55,35],[-39,top+12,32],[-14,top+13,24],[5,-45,27]],.88,.67);
path('M99 -25 C187 -12 106 61 65 80 S-36 136 27 191 M97 -21 Q152 4 72 64 T-4 158',1.3,.92);
path('M117 -28 C163 -57 163 2 146 27',1,.64);
s+='</g></g>';return s
}


const windowsFor={},crops={},level=2,lake=1;
const stage=document.querySelector('main'),bar=document.querySelector('header'),all=document.querySelector('#all');
let width,fit=false,last=0;
function draw(){
 const w=[320,375,640,768,1024,1280,1440].filter(n=>(n<=700)===(innerWidth<=700)).sort((a,b)=>Math.abs(innerWidth-a)-Math.abs(innerWidth-b))[0];
 if(width===w)return;
 width=w;
 const {h,seam,points:P}=axes[w],end=P[6][1];
 let svg=scene('B',w,'whole',false,'B2');
 // Retain every geometry primitive. Only remap the two paints across the second join.
 svg=svg.replace(/(<linearGradient[^>]+>)(<stop [^>]+>)(<stop [^>]+>)/g,(_,def,dark,light)=>def+dark+light+[light,dark].map(s=>s.replace(/offset="[^"]+"/,'offset="'+100*end/h+'%"')).join(''));
 const rect=(a,b,paint,extra='')=>'<rect x="0" width="'+w+'" y="'+a+'" height="'+(b-a)+'" fill="'+paint+'" '+extra+'/>';
 const grad=(id,stops)=>'<linearGradient id="'+id+'">'+stops.map(([x,c,o])=>'<stop offset="'+x+'%" stop-color="'+c+'" stop-opacity="'+o+'"/>').join('')+'</linearGradient>';
 const paper='#faf7f0',metal='#855806',gold='#e8bd51';
 let base='<defs>'+grad('tint',[[0,metal,.08],[19,gold,.08],[52,gold,0],[83,gold,.09],[100,metal,.07]])+grad('veil',[[0,paper,.7],[22,paper,.89],[43,paper,1],[58,paper,1],[78,paper,.88],[100,paper,.72]])+grad('rim',[[0,gold,0],[32,gold,.52],[64,gold,.76],[100,gold,0]])+'</defs>';
 base+=rect(0,h,'url(#wholebg)','class="paper"')+rect(seam,end,'url(#tint)','class="paper"');
 base+='<g class="glass">'+rect(0,seam,'#080808')+rect(seam,end,'url(#veil)')+rect(end,h,'#080808')+'</g>';
 const rim=[seam,end].map(y=>rect(y-.6,y+.6,'url(#rim)')).join('');
 stage.innerHTML=svg.replace(/<rect width=.*?<g fill="none"/,base+'<g fill="none"').replace('</svg>',rim+'</svg>');
}
function overview(on){
 fit=on;stage.classList.toggle('fit',on);all.setAttribute('aria-pressed',on);
 all.textContent=on?'Trở lại':'Toàn cảnh';
}
bar.addEventListener('click',e=>{
 let b=e.target.closest('button');if(!b)return;
 if(b.dataset.mode){
 stage.classList.toggle('b',b.dataset.mode==='B');
 bar.querySelectorAll('[data-mode]').forEach(el=>el.setAttribute('aria-pressed',el===b));return
 }
 if(b===all){if(!fit)last=scrollY;overview(!fit);scrollTo(0,fit?0:last);return}
 overview(false);
 const a=axes[width],y=b.dataset.jump==='1'?a.seam:a.points[6][1];
 scrollTo(0,y*stage.clientWidth/width-(innerHeight-bar.offsetHeight)/2);
});
addEventListener('resize',draw);draw();

