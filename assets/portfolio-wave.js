/* Dotted backgrounds, independent of the hero and embedded dashboard controls. */
(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const hosts=[...document.querySelectorAll('#project-demo, .detail-intro, .detail-visual, .detail-cta, #contact.contact-section, #approach.approach-section, #about.intro-section, .inquiry .intro')];
 const active=new Set(), layers=[];
 let frame=0,last=0,t=0,point=null,taps=[];
 const io=new IntersectionObserver(entries=>{
   for(const item of entries){
     const layer=layers.find(l=>l.host===item.target);
     if(item.isIntersecting)active.add(layer);else active.delete(layer);
   }
   wake();
 });
 function wake(){
   if(!frame&&active.size&&!document.hidden&&!reduced.matches)frame=requestAnimationFrame(draw);
 }
 function attach(host,embedded=false){
   if(!host||host.closest('.hero, #dashboard-preview, #automation-studio'))return;
   const canvas=host.ownerDocument.createElement('canvas'),ctx=canvas.getContext('2d');
   if(!ctx)return;
   const studio=host.id==='project-demo';
   const oldImage=host.style.backgroundImage,oldSize=host.style.backgroundSize;
   const view=host.ownerDocument.defaultView;
   if(view.getComputedStyle(host).position==='static')host.style.position='relative';
   host.style.isolation='isolate';
   canvas.className='portfolio-wave';
   canvas.setAttribute('aria-hidden','true');
   canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:-1;border-radius:inherit';
   if(host.matches('.detail-intro,.intro-section,.inquiry .intro')){
     const fade='radial-gradient(ellipse at center,rgba(0,0,0,.30) 12%,#000 66%,transparent 99%)';
     canvas.style.webkitMaskImage=fade;canvas.style.maskImage=fade;
   }
   host.prepend(canvas);
   const layer={host,canvas,ctx,studio,embedded};layers.push(layer);
   function size(){
     const w=canvas.clientWidth,h=canvas.clientHeight;
     if(!w||!h)return;
     const d=Math.min(2,devicePixelRatio||1,Math.sqrt(3500000/(w*h)));
     canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);
     ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0);
     layer.w=w;layer.h=h;wake();
   }
   function motion(){
     canvas.hidden=reduced.matches;
     if(studio||embedded)host.style.backgroundSize=reduced.matches?oldSize:'100% 100%';
     if(studio||embedded)host.style.backgroundImage=reduced.matches?oldImage:studio?
       'radial-gradient(ellipse at 48% 26%,#8bbcff36,transparent 68%)':
       'linear-gradient(#faffff,#eef5fb 40%,#fff)';
     if(!reduced.matches)size();
   }
   motion();reduced.addEventListener('change',motion);
   new ResizeObserver(size).observe(host);io.observe(host);
 }
 function draw(now){
   frame=0;
   if(document.hidden||reduced.matches||!active.size){last=0;return}
   if(last&&now-last<30){wake();return}
   t+=last?Math.min(.06,(now-last)/1000):0;last=now;
   taps=taps.filter(p=>t-p.time<3);
   for(const {canvas,ctx,w,h,studio,embedded} of active){
     if(!w||!h)continue;
     const dark=!embedded&&document.documentElement.dataset.theme==='dark';
     const rect=canvas.getBoundingClientRect();
     const y0=embedded?0:Math.max(0,-rect.top-25);
     const y1=embedded?h:Math.min(h,innerHeight-rect.top+25);
     ctx.clearRect(0,0,w,h);
     ctx.fillStyle=dark?'#bad7ff':'#192a41';
     const mx=point&&!embedded?point.x-rect.left:-500,my=point&&!embedded?point.y-rect.top:-500;
     for(let x=(w%22)/2-22;x<w+22;x+=22){
       for(let y=11+22*Math.floor(y0/22);y<y1+12;y+=22){
         const wave=Math.sin(x*.017+y*.009-t*1.7);
         let dy=wave*3.6+Math.cos(y*.021-x*.007-t*1.1)*1.5;
         let dx=Math.cos(x*.013+y*.012-t*1.4)*1.7;
         let e=((wave+1)*.5)**4*.65;
         const a=x-mx,b=y-my;
         if(a*a+b*b<40000){
           const f=Math.exp(-(a*a+b*b)/7000);
           dx+=a*f*.22;dy+=b*f*.22;e+=f;
         }
         if(!embedded)for(const p of taps){
           const u=x+rect.left-p.x,v=y+rect.top-p.y,r=Math.sqrt(u*u+v*v)||1,age=t-p.time;
           const f=Math.exp(-(((r-age*190)/25)**2))*(1-age/3);
           dx+=u/r*f*7;dy+=v/r*f*7;e+=f;
         }
         e=Math.min(1,e);
         ctx.globalAlpha=(.22+e*.43)*(studio?1:.74)*(dark ? .8:1);
         ctx.beginPath();ctx.arc(x+dx,y+dy,.88+e*1.05,0,2*Math.PI);ctx.fill();
       }
     }
   }
   wake();
 }
 hosts.forEach(host=>attach(host));
 const excel=document.querySelector('#project-demo iframe[title="Sales Dashboard.xlsx"]');
 if(excel){
   const init=()=>{
     const body=excel.contentDocument?.body;
     if(body?.querySelector('#book')&&!body.querySelector('.portfolio-wave'))attach(body,true);
   };
   excel.addEventListener('load',init);init();
 }
 document.addEventListener('visibilitychange',wake);
 document.addEventListener('pointermove',e=>{if(e.pointerType!=='touch')point={x:e.clientX,y:e.clientY}},{passive:true});
 document.documentElement.addEventListener('pointerleave',()=>point=null);
 document.addEventListener('pointerdown',e=>{
   if(!reduced.matches&&e.target.closest('section')?.querySelector('.portfolio-wave')){
     taps.push({x:e.clientX,y:e.clientY,time:t});taps=taps.slice(-3);
   }
 },{passive:true});
})();