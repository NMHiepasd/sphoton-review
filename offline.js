(() => {
 const params = new URLSearchParams(location.search);
 const lang = document.documentElement.lang;
 const path = location.pathname.split('/').pop();
 function retain(selector, keys) {
   for (const a of document.querySelectorAll(selector)){
     const u=new URL(a.href);
     for (const key of keys) if(params.has(key)) u.searchParams.set(key,params.get(key));
     a.href=u.href;
   }
 }
 if (path.includes('-jobs-') && document.getElementById('ung-tuyen-ngay')){
   const back=document.querySelector('main a[href$="#spr-openings"]');
   if(back){
     const suffix=['dept','mode'].map(k=>params.get(k)).filter(x=>['office','hybrid','design','business','tech'].includes(x)).join('-');
     if(suffix) back.href=lang+'-jobs-'+suffix+'#spr-openings';
   }
   retain('.spr-lang a[hreflang],main a[href*="?job"]',['dept','mode']);
 }
 if(!path.includes('-blog'))return;
 retain('.spr-lang a[hreflang],main .spr-blog__jump[href$="-blog"],main a[href*="-blog-"]',['q','category','page']);
 const form=document.querySelector('form.spr-blog__filters');
 if(!form)return;
 const [posts,labels]=window.sprFeed;
 const feed=document.querySelector('.spr-blog__feed');
 const term=(params.get('q')||'').trim().slice(0,100);
 const buttons=[...form.querySelectorAll('[aria-pressed]')];
 const cat=buttons.some(b=>b.value===params.get('category'))?params.get('category'):'all';
 const create=(tag,cls,text)=>{const el=document.createElement(tag);if(cls)el.className=cls;if(text)el.textContent=text;return el};
 const url=(q,c,page)=>{
   const args=new URLSearchParams();
   if(q)args.set('q',q);
   if(c!=='all')args.set('category',c);
   if(page>1)args.set('page',page);
   return path+(args.size?'?'+args:'');
 };
 form.elements.q.value=term;
 buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.value===cat)));
 form.addEventListener('submit',event=>{
   event.preventDefault();
   location.href=url(form.elements.q.value.trim(),event.submitter?.hasAttribute('aria-pressed')?event.submitter.value:cat,1);
 });
 if(!term&&cat==='all'&&!params.has('page'))return;
 const found=posts.filter(([c,text])=>(cat==='all'||cat===c)&&text.toLowerCase().includes(term.toLowerCase()));
 const pages=Math.max(1,Math.ceil(found.length/5)),page=Math.min(pages,Math.max(1,parseInt(params.get('page'),10)||1));
 feed.replaceChildren();
 if(term||cat!=='all'){
   const box=create('div','spr-blog__count'), reset=create('a','',labels.reset);
   reset.href=path;box.append(create('span','',labels.results+' · '+found.length),reset);feed.append(box);
 }
 if(!found.length){feed.append(create('h2','',labels.empty));return}
 const items=found.slice((page-1)*5,page*5);
 const grid=create('div','spr-blog__grid'+(items.length%2?' spr-blog__grid--lead':''));
 for(const item of items)grid.insertAdjacentHTML('beforeend',item[2]);
 feed.append(grid);retain('.spr-blog__grid a',['q','category','page']);
 if(pages>1){
   const nav=create('nav','spr-blog__pages');nav.setAttribute('aria-label',labels.pagination);
   for(let i=0;i<=pages+1;i++){
     const target=i===0?page-1:i>pages?page+1:i;
     if(target<1||target>pages)continue;
     const a=create('a','',i===0?'←':i>pages?'→':String(i));
     a.href=url(term,cat,target);a.setAttribute('aria-label',labels.page+' '+target);
     if(i===page)a.setAttribute('aria-current','page');nav.append(a);
   }
   feed.append(nav);
 }
})();