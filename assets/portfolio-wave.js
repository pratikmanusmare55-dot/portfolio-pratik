/* Decorative backgrounds only. Share the same motion across documents and demos. */
(()=>{
 const root=document.documentElement;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const gap=19,active=new Set(),layers=new Map();
 const hosts=document.querySelectorAll('.studio#project-demo,.detail-intro,.detail-visual,.detail-cta,#contact.contact-section,#approach.approach-section,#about.intro-section,.inquiry .intro,#work .stage,#stage[data-dot-grid],body[data-dot-grid],body[data-dot-grid] .canvas');
 if(!hosts.length || !window.IntersectionObserver || !window.ResizeObserver)return;
 let fastUntil=0,frame=0,last=0,t=0,point=null,target=null,taps=[],release;
 function wake(){
   if(!frame && active.size && !document.hidden)frame=requestAnimationFrame(draw);
 }
 const io=new IntersectionObserver(entries=>{
   for(const item of entries){
     const layer=layers.get(item.target);
     if(item.isIntersecting){active.add(layer);size(layer)}
     else {active.delete(layer);layer.canvas.width=layer.canvas.height=1;layer.w=0}
   }
   wake();
 });
 function size(l){
   if(!active.has(l))return;
   const w=l.canvas.clientWidth,h=l.canvas.clientHeight;
   if(!w||!h)return;
   const d=Math.min(2,devicePixelRatio||1,Math.sqrt(3500000/(w*h)));
   l.canvas.width=Math.round(w*d);l.canvas.height=Math.round(h*d);
   l.ctx.setTransform(l.canvas.width/w,0,0,l.canvas.height/h,0,0);
   l.w=w;l.h=h;wake();
 }
 const ro=new ResizeObserver(entries=>entries.forEach(e=>size(layers.get(e.target))));
 for(const host of hosts){
   const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
   if(!ctx)continue;
   if(getComputedStyle(host).position==='static')host.style.position='relative';
   host.style.isolation='isolate';
   host.classList.add('wave-grid');
   canvas.className='portfolio-wave';
   canvas.setAttribute('aria-hidden','true');
   canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:-1;border-radius:inherit';
   const stage=host.matches('#stage,.stage'),inner=host.matches('.canvas');
   if(host.matches('.detail-intro,.intro-section,.inquiry .intro')){
     const fade='radial-gradient(ellipse at center,rgba(0,0,0,.30) 12%,#000 66%,transparent 99%)';
     canvas.style.webkitMaskImage=fade;canvas.style.maskImage=fade;
   }
   if(host.matches('.studio')){
     host.style.backgroundImage='radial-gradient(ellipse at 48% 26%,#8bbcff36,transparent 68%)';
     host.style.backgroundSize='100% 100%';
   }
   host.prepend(canvas);
   layers.set(host,{canvas,ctx,inner,stage});
   ro.observe(host);io.observe(host);
 }
 function draw(now){
   frame=0;
   if(document.hidden||!active.size){last=0;return}
   const still=reduced.matches;
   if(!still&&last&&now-last<(now<fastUntil?15:30)){wake();return}
   t+=!still&&last?Math.min(.06,(now-last)/1000):0;last=now;
   taps=taps.filter(p=>t-p.time<3);
   if(point&&target){point.x+=(target.x-point.x)*.32;point.y+=(target.y-point.y)*.32}
   const dark=root.dataset.theme==='dark'||root.dataset.mode==='dark'||document.body.classList.contains('dark');
   for(const {canvas,ctx,w,h,inner,stage} of active){
     if(!w||!h)continue;
     const rect=canvas.getBoundingClientRect();
     const y0=still?0:Math.max(0,-rect.top-25),y1=still?h:Math.min(h,innerHeight-rect.top+25);
     ctx.clearRect(0,0,w,h);
     const base=stage?'#fff':dark?'#bad7ff':'#192a41';
     const accent=dark?'#85caff':'#175597';
     const mx=point?point.x-rect.left:-999,my=point?point.y-rect.top:-999;
     ctx.fillStyle=base;
     for(let x=(w%gap)/2-gap;x<w+gap;x+=gap){
       for(let y=11+gap*Math.floor(y0/gap);y<y1+gap;y+=gap){
         const wave=Math.sin(x*.017+y*.009-t*1.7);
         let dy=wave*3.6+Math.cos(y*.021-x*.007-t*1.1)*1.5;
         let dx=Math.cos(x*.013+y*.012-t*1.4)*1.7;
         let e=((wave+1)*.5)**4*.65;
         const a=x-mx,b=y-my,d=a*a+b*b;
         if(d<64000){
           const f=Math.exp(-d/11000);
           dx+=a*f*.46;dy+=b*f*.46;e+=f;
           if(f>.045)ctx.fillStyle=accent;
         }
         for(const p of taps){
           const u=x+rect.left-p.x,v=y+rect.top-p.y,r=Math.sqrt(u*u+v*v)||1,age=t-p.time;
           if(Math.abs(r-age*190)>80)continue;
           const f=Math.exp(-(((r-age*190)/25)**2))*(1-age/3);
           dx+=u/r*f*7;dy+=v/r*f*7;e+=f;
         }
         e=Math.min(1,e);
         ctx.globalAlpha=(.43+e*.32)*(inner ? .68:1)*(dark ? .78:1);
         ctx.beginPath();ctx.arc(x+dx*.65,y+dy*.65,(.80+e*.12)*(inner ? .85:1),0,Math.PI*2);ctx.fill();
         if(d<64000)ctx.fillStyle=base;
       }
     }
   }
   if(!still)wake();
 }
 function clear(){target=point=null;clearTimeout(release)}
 function track(e){
   if(reduced.matches||!e.isPrimary)return;
   clearTimeout(release);
   fastUntil=performance.now()+200;
   target={x:e.clientX,y:e.clientY};
   if(!point)point={...target};
   wake();
 }
 document.addEventListener('pointermove',track,{passive:true});
 document.addEventListener('pointerdown',e=>{
   if(reduced.matches||!e.isPrimary)return;
   track(e);taps.push({...target,time:t});taps=taps.slice(-3);
 },{passive:true});
 document.addEventListener('pointerup',e=>{if(e.pointerType==='touch')release=setTimeout(clear,650)},{passive:true});
 document.documentElement.addEventListener('pointerleave',clear);
 document.addEventListener('pointercancel',clear);
 document.addEventListener('visibilitychange',wake);
 window.addEventListener('pageshow',wake);
 new MutationObserver(wake).observe(root,{attributes:true,attributeFilter:['data-theme','data-mode']});
 new MutationObserver(wake).observe(document.body,{attributes:true,attributeFilter:['class']});
 const reset=()=>{clear();taps=[];wake()};
 if(reduced.addEventListener)reduced.addEventListener('change',reset);else reduced.addListener(reset);
})();
