(()=>{
'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const join=$('.spr-join'), origin=join.querySelector('svg'), story=$('.spr-story'), products=$('.spr-products--home');
const ns='http://www.w3.org/2000/svg',svg=tag=>document.createElementNS(ns,tag);
const art=svg('svg');art.classList.add('r03-art');art.setAttribute('aria-hidden','true');join.append(art);
const lang=document.documentElement.lang.slice(0,2);
const words=({vi:['Bản cũ','Chính xác','Dòng sáng mở rộng','Uyển chuyển','Toàn cảnh','Đóng','Thu gọn','Mở bảng','Sơ đồ'],en:['Original','Precision','Light flow','Fluid','Overview','Close','Minimize','Expand','Outline'],zh:['原版','精准','光流','流动','全景','关闭','收起','展开','轮廓'],ja:['元の案','精密','光の流れ','流麗','全体図','閉じる','縮小','展開','輪郭'],ko:['기존','정밀','빛의 흐름','유연','전체 보기','닫기','접기','펼치기','윤곽']})[lang];
const names=['00','A','B','C'];
const bar=document.createElement('aside'),dlg=document.createElement('dialog');bar.id='r03';dlg.id='r03-map';
bar.setAttribute('aria-label','E04-r03');
bar.innerHTML='<small aria-live="polite"></small>'+names.map((n,i)=>'<button type="button" data-pick="'+i+'" aria-label="'+n+' · '+words[i]+'">'+n+'<span> · '+words[i]+'</span></button>').join('')+'<button type="button" class="map">'+words[4]+'</button><button type="button" class="fold">−</button>';
dlg.innerHTML='<div></div><form method="dialog"><strong></strong><button>'+words[5]+'</button></form>';
document.body.append(bar,dlg);
const q=new URL(location.href),key=q.searchParams.get('body')||'B';
let mode=Math.max(0,names.indexOf(key.toUpperCase())),frame=0;
const clamp=(v,min,max)=>Math.max(min,Math.min(v,max)),fmt=x=>Number(x.toFixed(2)),pt=(x,y)=>fmt(x)+' '+fmt(y);
const PI=Math.PI;
function draw(){
 frame=0;
 const W=join.clientWidth, seam=join.getBoundingClientRect().top,top=origin.getBoundingClientRect().top-seam;
 const box=e=>{let r=e.getBoundingClientRect(),dy=new DOMMatrixReadOnly(getComputedStyle(e).transform==='none'?'':getComputedStyle(e).transform).m42;return {x:r.left,X:r.right,y:r.top-seam-dy,Y:r.bottom-seam-dy}};
 const [intro,val,title,one,two,button,end]=[$('.spr-story__intro'),$('.spr-values'),$('#spr-products-title'),...$$('.spr-products--home article'),$('.spr-products__all'),products].map(box);
 const introText=box($('.spr-story__intro p:last-of-type')),introLink=box($('.spr-story__intro a'));
 const H=end.Y-top,wide=val.x>intro.X+16,pair=two.x>one.X+10;
 const old=origin.querySelector('g path:nth-child(3)').getAttribute('d');
 if(!old||top>=0||!W)return;
 const start=old.split(' L')[0],mid=Number(start.split(' ').at(-2)),gx=(intro.X+val.x)/2, gap=(one.X+two.x)/2;
 const m=Math.max(1,mode),t=m-1,small=W<701;
 const edge=Math.min(19,(W-val.X)*.5),right=W-edge;
 const first=wide?gx:right, amp=wide?Math.min([2,7,12][t],(val.x-intro.X)*.12):0;
 const firstY=wide?Math.min(81,val.y-4):intro.y-9;
 const turn=wide?Math.min(val.Y-20,Math.max(intro.Y+8,val.Y-90)):val.Y;
 const entry=pair?Math.max(title.X+28,Math.min(gap-44,W*.355)):Math.max(title.X+16,W*.77);
 const entryY=title.y-18;
 // One centreline in CSS pixels. Preserve the accepted start tangent and metric gutter.
 let d=start+' L'+pt(mid,-top-22);
 const C=(a,b,c,f,x,y)=>{d+=' C'+pt(a,b-top)+' '+pt(c,f-top)+' '+pt(x,y-top)};
 C(mid,31,first,firstY-58,first,firstY);
 if(wide){
  C(gx,firstY+74,gx-amp*1.7,intro.y+26,gx-amp,(firstY+turn)/2);
  C(gx-amp*.3,turn-64,gx+amp,turn-56,gx,turn);
 }else{
  const at=(intro.Y+val.y)/2;
  const pocket=Math.min(right-4,Math.max(introLink.X+26,W*.70));
  C(right,firstY+80,right-2,introText.Y-19,right,introText.Y);
  C(right,introText.Y+42,pocket+32,at-14,pocket,at-6);
  C(pocket-38,at+6,edge,at-15,edge,at+22);
  C(edge,at+85,edge,turn-35,edge,turn);
 }
 if(wide)C(first,turn+(entryY-turn)*.58,entry,entryY-(entryY-turn)*.41,entry,entryY);
 else C(edge,turn+58,entry,entryY-55,entry,entryY);
 const slot=pair?gap:right;
 C(entry,entryY+42,slot,one.y-64,slot,one.y);
 if(pair){
  C(slot,one.y+185,slot,two.Y-155,slot,two.Y);
 }else{
  const cy=(one.Y+two.y)/2;
  C(slot,one.y+140,slot,cy-85,slot,cy-21);
  C(slot,cy+14,edge,cy-14,edge,cy+21);
  C(edge,cy+108,edge,two.Y-72,edge,two.Y);
 }
 const exit=pair?Math.min(W-40,button.X+Math.max(70,W*.09)):W*.68;
 if(pair){
  C(slot,two.Y+17,exit,two.Y+4,exit,button.y+7);
  C(exit,button.Y+6,W*.73,end.Y-24,W*.70,end.Y);
 }else{
  C(edge,two.Y+26,edge,button.Y-2,edge,button.Y+6);
  C(edge,end.Y-10,exit-54,end.Y-26,exit,end.Y);
 }
 const path=svg('path');path.setAttribute('d',d);const len=path.getTotalLength();
 const steps=Math.ceil(len/3),points=[];
 for(let i=0;i<=steps;i++){let p=path.getPointAtLength(i*len/steps);points.push({x:p.x,y:p.y+top})}
 const fall=(distance,r)=>clamp(distance/r,0,1);
 const blocked=[{...intro,Y:introText.Y},introLink,val,title,one,two,button];
 const metrics=$$('.spr-metrics dt,.spr-metrics dd').flatMap(el=>{
  const r=document.createRange();r.selectNodeContents(el);
  return [...r.getClientRects()].map(b=>({x:b.left,X:b.right,y:b.top-seam,Y:b.bottom-seam}));
 });
 function radius(p){
  let r=small?[12,19,26][t]:[21,39,57][t];
  if(p.y<0)r=6+Math.max(0,1+p.y/41)*(r-6);
  let clearance=Math.min(p.x,W-p.x);
  for(const b of blocked)clearance=Math.min(clearance,Math.hypot(Math.max(b.x-p.x,0,p.x-b.X),Math.max(b.y-p.y,0,p.y-b.Y)));
  r=Math.min(r,Math.max(3.8,clearance*.81));
  return r*(.8+.17*Math.cos(p.y/62+t*.6)+.03*Math.sin(p.x/21));
 }
 for(let i=0;i<=steps;i++){
  const a=points[Math.max(0,i-2)],b=points[Math.min(steps,i+2)],p=points[i],l=Math.hypot(b.x-a.x,b.y-a.y)||1;
  Object.assign(p,{nx:(b.y-a.y)/l,ny:(a.x-b.x)/l,r:radius(p)});
 }
 const f=(i,n=0)=>{let p=points[clamp(Math.round(i),0,steps)];return pt(p.x+p.nx*n,p.y+p.ny*n)};
 const yAt=y=>{let i=points.findIndex(p=>p.y>=y);return i<0?steps:i};
 const pct=y=>100*(y-top)/H+'%';
 const rect=(b,pad,fill)=>'<rect x="'+(b.x-pad)+'" y="'+(b.y-pad)+'" width="'+(b.X-b.x+pad*2)+'" height="'+(b.Y-b.y+pad*2)+'" rx="3" fill="'+fill+'"/>';
 const paint=(d,w,o,ink='url(#r03-ink)')=>'<path d="'+d+'" stroke="'+ink+'" stroke-width="'+w+'" opacity="'+o+'"/>';
 let layers='',fins='',scales='',rings='';
 const count=[3,5,7][t];
 for(let j=-count;j<=count;j++){
  const u=j/count;
  let line='';
  for(let i=0;i<=steps;i++){
   const p=points[i],s=i/steps,z=fall(p.y-top,56),tight=fall(p.r-4,19);
   const phase=s*PI*(5+t)+u*1.9;
   let n=p.r*u*(1-tight*.28*(1+Math.cos(phase)))+tight*p.r*[.05,.18,.34][t]*Math.sin(phase*1.6)*(1-u*u);
   if(!j)n=0;
   if(p.r<12 && Math.abs(j)>1)n+=tight*.3*Math.sin(i/22);
   line+=(i?'L':'M')+f(i,n*z);
  }
  layers+=paint(line,!j?[1.9,2.1,2.3][t]:Math.abs(j)===1?1.05:.8,!j?.95:fmt(.63-Math.abs(u)*.35));
 }
 // Leaf-shaped vanes and angular scales start on the ribbon. Vary their sweep along its tangent.
 function fin(y,side,size,degree=1){
  let i=yAt(y),p=points[i],l=size*[.72,1,1.19][t]/3,w=side*size*[.21,.30,.38][t]*degree;
  let start=f(i,side*p.r*.22),tip=f(i+l,w);
  for(let k=0;k<=[2,3,5][t];k++){
   const v=k/[2,3,5][t];
   const a=f(i+l*.23,side*p.r*.52+w*(.17+v*.68)),b=f(i+l*.61,w*(.56+v*.65));
   fins+=paint('M'+start+(m===1?' L'+a+' L'+b+' L':' C'+a+' '+b+' ')+tip,k===0?1.2:.74,k===0?.83:.46);
  }
 }
 const anchors=wide?[[6,1,87],[firstY+8,-1,Math.min(102,(intro.y-firstY)*.79)],[intro.y+64,1,59],[turn-95,-1,68],[turn+15,-1,107],[entryY-43,1,61]]:[[5,1,65],[intro.Y-14,1,52,.82],[val.Y+6,1,68]];
 for(const a of anchors)fin(...a);
 fin(one.y-59,1,small?48:76);
 if(!pair)fin(one.Y+9,-1,30,.65);
 fin(two.Y+5,pair?-1:1,pair?76:38);
 for(let i=yAt(-15);i<steps-8;){
  const p=points[i],r=p.r,side=Math.sin(i*.09)>0?1:-1;
  if(r>10&&!(pair&&p.y>one.y&&p.y<two.Y)){
   for(let j of [0,1.45]){
    const a=i+j;
    scales+=paint('M'+f(a,-r*.96)+' Q'+f(a+1,-r*.43)+' '+f(a+3.5,side*r*.08)+' Q'+f(a+1,r*.43)+' '+f(a,r*.96),.8,.55);
   }
  }
  i+=Math.round(14+r*.32);
 }
 function drum(x,y,r,angle){
  let piece='';
  const arc=(a,rad)=>pt(x+Math.cos(a+angle)*rad,y+Math.sin(a+angle)*rad);
  for(const [rad,a,b,w] of [[1,-2.2,2.46,1],[.94,-2.36,2.47,.6],[.75,-2.1,1.9,.9],[.70,-2.6,2.25,.6],[.42,-1.9,.97,.8]]){
   piece+=paint('M'+arc(a,r*rad)+' A'+pt(r*rad,r*rad)+' 0 '+(b-a>PI?1:0)+' 1 '+arc(b,r*rad),w,.48);
  }
  for(let k=-13;k<=13;k++){
   let a=k*.145;
   piece+=paint('M'+arc(a-.062,r*.91)+'L'+arc(a,r*.77)+'L'+arc(a+.062,r*.91),.9,.65);
   if(k%3===0)piece+=paint('M'+arc(a,r*.98)+'L'+arc(a,r*1.09),.9,.7);
  }
  rings+='<g opacity=".72">'+piece+'</g>';
 }
 drum(wide?(mid+gx)*.5:W*.72,wide?34:32,wide?Math.min(82,W*.055):38,wide?Math.PI:2.4);
 drum(wide?entry+71:entry-68,entryY-25,wide?56:32,-1.36);
 art.style.top=top+'px';art.style.height=H+'px';art.setAttribute('viewBox','0 '+top+' '+W+' '+H);
 art.innerHTML='<defs><linearGradient id="r03-ink" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="'+top+'" y2="'+end.Y+'">'+
 [[top,'#f5cf74',0],[top+48,'#f3cb66',.72],[-1,'#ffda7a',.94],[0,'#95600c',1],[end.Y-56,'#986313',.92],[end.Y,'#986313',0]].map(([y,c,o])=>'<stop offset="'+pct(y)+'" stop-color="'+c+'" stop-opacity="'+o+'"/>').join('')+
 '</linearGradient><mask id="r03-safe" maskUnits="userSpaceOnUse" x="0" y="'+top+'" width="'+W+'" height="'+H+'"><rect y="'+top+'" width="'+W+'" height="'+H+'" fill="white"/>'+[...blocked,...metrics].map(b=>rect(b,2,'black')).join('')+'</mask></defs>'+
 '<g fill="none" stroke-linecap="round" stroke-linejoin="round" mask="url(#r03-safe)">'+rings+'<g class="threads">'+layers+'</g><g class="fins">'+fins+'</g>'+scales+'</g>';
 art.style.visibility=mode?'visible':'hidden';
 if(mode)document.body.dataset.r03=names[mode];else delete document.body.dataset.r03;
 // Diagram uses the same centreline and measured content bounds at the current viewport.
 const map=dlg.querySelector('div');
 const outline=mode?art.innerHTML.replaceAll('r03-','map-'):[origin,$('.spr-story__spine'),$('.spr-products__spine')].map(e=>'<g transform="translate(0 '+(e.getBoundingClientRect().top-seam)+')" fill="none">'+e.innerHTML.replaceAll('spr-','mini-')+'</g>').join('');
 map.innerHTML='<svg viewBox="0 '+top+' '+W+' '+H+'"><rect width="'+W+'" height="'+end.Y+'" fill="#faf7f0"/><rect y="'+top+'" width="'+W+'" height="'+(-top)+'" fill="#101010"/>'+outline+blocked.map((b,i)=>rect(b,0,[0,1,3,6].includes(i)?'#ded6c6':'#1c1916')).join('')+'</svg>';
}
function schedule(){if(!frame)frame=requestAnimationFrame(draw)}
function fold(folded){
 bar.classList.toggle('fold',folded);
 bar.lastElementChild.textContent=folded?names[mode]+' +':'−';
 bar.lastElementChild.setAttribute('aria-label',words[folded?7:6]);
}
document.addEventListener('focusin',e=>{if(!bar.contains(e.target)&&!dlg.contains(e.target)&&e.target.matches('a:focus-visible,button:focus-visible,input:focus-visible'))fold(true)});
function apply(){
 const name=names[mode];
 bar.querySelector('small').textContent='E04-r03 · '+words[mode];
 dlg.querySelector('strong').textContent=words[8]+' · '+name;
 bar.querySelectorAll('[data-pick]').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===mode)));
 const u=new URL(location.href);u.searchParams.set('body',name);history.replaceState(history.state,'',u);
 $$('a[href^="/v13/e04-r03"]').forEach(a=>{let l=new URL(a.href);l.searchParams.set('body',name);a.href=l.href});
 schedule()
}
bar.addEventListener('click',e=>{
 const el=e.target.closest('button');if(!el)return;
 if(el.hasAttribute('data-pick')){mode=+el.dataset.pick;apply()}
 else if(el.classList.contains('map'))dlg.showModal();
 else fold(!bar.classList.contains('fold'));
});
bar.lastElementChild.setAttribute('aria-label',words[6]);
const ro=new ResizeObserver(schedule);
[story,products,origin,$('.spr-metrics')].forEach(e=>ro.observe(e));
window.addEventListener('resize',schedule);
window.addEventListener('pageshow',schedule);
document.fonts.ready.then(schedule);
apply();
})();
