/* Silver, Crystal and Aurora: decorative only, prices remain native text. */
(()=>{
 const root=document.querySelector('#plans, #service-pricing');
 if(!root)return;
 const style=document.createElement('style');
 style.textContent=`
 :is(#packages #pricing,#service-pricing) [data-finish]{
 position:relative;isolation:isolate;overflow:hidden;border-radius:16px;
 padding:clamp(15px,1.55vw,22px);color:#171921;container-type:inline-size;
 background:linear-gradient(115deg,#f9fafb,#e1e5eb)}
 :is(#packages #pricing,#service-pricing) [data-finish=standard]{background:linear-gradient(125deg,#eef5ff 5%,#c4ddff 60%,#a2c8f8)}
 :is(#packages #pricing,#service-pricing) [data-finish=premium]{background:linear-gradient(140deg,#553abe,#122052 58%,#117cad);color:white}
 [data-finish]>canvas{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:-1}
 :is(#packages #pricing,#service-pricing) [data-finish]>span{display:inline-block;color:#18191e;background:#ffffffdf;border:1px solid #ffffffed;border-radius:9px;padding:7px 12px;font:650 14px/1.25 var(--font);letter-spacing:-.4px;box-shadow:0 2px 7px #0b234806}
 :is(#packages #pricing,#service-pricing) [data-finish=premium]>span{background:#ffffff21;color:white;border-color:#ffffff65;box-shadow:inset 0 1px 0 #ffffff35}
 :is(#packages #pricing,#service-pricing) [data-finish]>div{margin:clamp(20px,2vw,32px) 0 0;display:flex;align-items:baseline;gap:2px 7px;flex-wrap:wrap;line-height:1.15;font-size:14px}
 :is(#packages #pricing,#service-pricing) [data-finish]>div b{margin:0;font-size:35px;font-size:clamp(26px,13cqw,45px);letter-spacing:-.055em;line-height:1.12;overflow-wrap:anywhere}
 #packages #pricing [data-finish]>div b[data-long]{font-size:clamp(18px,8.5cqw,29px)}
 #packages #pricing [data-finish] small{color:inherit;opacity:.88}
 @media(max-width:600px){:is(#packages #pricing,#service-pricing) [data-finish]{padding:16px 19px}}
 `;
 document.head.append(style);
 const reduced=matchMedia('(prefers-reduced-motion: reduce)'),layers=new Map();
 let frame=0,last=0,time=0;
 function orb(g,x,y,r,colors){
   const grad=g.createRadialGradient(x-r*.34,y-r*.4,r*.04,x,y,r);
   colors.forEach(([p,c])=>grad.addColorStop(p,c));
   g.fillStyle=grad;g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fill();
 }
 function silver(g,w,h){
   g.save();g.translate(w*.89,h*.45);g.rotate(-.23);
   for(let j=0;j<8;j++){
     const r=h*(.94-j*.092),bg=g.createLinearGradient(-r,-r,r,r);
     bg.addColorStop(0,'#fff');bg.addColorStop(.34,'#f1f3f6');bg.addColorStop(.68,'#dce1e8');bg.addColorStop(1,'#f8f9fb');
     g.beginPath();g.arc(0,0,r,0,Math.PI*2);
     g.shadowColor='#44536a22';g.shadowBlur=10;g.shadowOffsetX=-3;g.shadowOffsetY=4;
     g.fillStyle=bg;g.fill();g.shadowColor='transparent';g.strokeStyle='#ffffffbe';g.stroke();
   }
   g.restore();
   const fade=g.createLinearGradient(0,0,w,0);
   fade.addColorStop(0,'#f6f7f9');fade.addColorStop(.25,'#f6f7f9ed');fade.addColorStop(.65,'#f6f7f930');fade.addColorStop(1,'#ffffff00');
   g.fillStyle=fade;g.fillRect(0,0,w,h);
 }
 function glass(g,x,y,r){
   g.save();g.translate(x,y);
   orb(g,0,0,r,[[0,'#ffffff85'],[.45,'#ddecff38'],[.76,'#88bbff45'],[.92,'#ffffff75'],[1,'#568fe84d']]);
   const edge=g.createLinearGradient(-r,-r,r,r);
   edge.addColorStop(0,'#fff');edge.addColorStop(.35,'#ffffff30');edge.addColorStop(.7,'#ffffff15');edge.addColorStop(1,'#fff');
   g.strokeStyle=edge;g.lineWidth=1.3;g.stroke();
   g.beginPath();g.ellipse(-r*.3,-r*.55,r*.35,r*.09,-.48,0,Math.PI*2);
   g.filter='blur(4px)';g.fillStyle='#ffffff98';g.fill();g.restore();
 }
 function crystal(g,w,h,t){
   orb(g,w*.82+Math.sin(t)*24,h*.42,h*1.12,[[0,'#75b2fa'],[.55,'#a6d2ff88'],[1,'#cfe7ff00']]);
   glass(g,w*.9+Math.cos(t*.9)*14,h*.43+Math.sin(t)*13,h*.65);
   glass(g,w*.69+Math.sin(t*.8)*14,h*.95+Math.cos(t)*13,h*.32);
   glass(g,w*.63+Math.sin(t)*10,h*.17+Math.cos(t)*9,h*.12);
   const fade=g.createLinearGradient(0,0,w,0);
   fade.addColorStop(0,'#edf5ffed');fade.addColorStop(.3,'#edf5ffbc');fade.addColorStop(.8,'#edf5ff00');
   g.fillStyle=fade;g.fillRect(0,0,w,h);
 }
 function aurora(g,w,h,t){
   g.fillStyle='#10143e';g.fillRect(0,0,w,h);
   orb(g,w*.17+Math.sin(t*.7)*42,-10,h*1.5,[[0,'#7447ee'],[.5,'#4b37bd'],[1,'#38229500']]);
   orb(g,w*.85+Math.cos(t*.8)*35,h*.08,h*1.45,[[0,'#00a8b9'],[.5,'#1463aa'],[1,'#005eaa00']]);
   orb(g,w*.73,h*.96+Math.sin(t)*20,h*1.1,[[0,'#5437eeaa'],[1,'#23038500']]);
   g.save();g.globalCompositeOperation='screen';
   for(let j=0;j<4;j++){
     g.beginPath();
     for(let x=0;x<=w+3;x+=2)g.lineTo(x,h*(1.05-.73*x/w)+Math.sin(x*.015+t+j*.43)*h*.19+Math.cos(x*.009-t*.7)*12+j*14);
     g.lineTo(w,h+60);g.lineTo(0,h+60);g.closePath();
     const grad=g.createLinearGradient(0,h,w,0);
     grad.addColorStop(0,'#5b3eff00');grad.addColorStop(.42,'#8b79ff0a');grad.addColorStop(.8,j===0?'#68ddff5a':'#7259ff26');grad.addColorStop(1,'#9bebff16');
     g.fillStyle=grad;g.fill();g.strokeStyle=j===0?'#b8f5ff83':'#c3d3ff28';g.stroke();
   }
   g.restore();
   orb(g,w*(.72+.18*Math.sin(t*.8)),h*(.42+.23*Math.cos(t*.8)),48,[[0,'#c0fcff40'],[1,'#ffffff00']]);
   for(let j=0;j<23;j++){
     g.fillStyle='rgba(255,255,255,'+(.14+.38*(.5+.5*Math.sin(t*1.6+j*3)))+')';
     g.beginPath();g.arc(w*(.48+.52*(.5+.5*Math.sin(j*89.3))),h*(.5+.5*Math.cos(j*29.2+t*.16)),.45+(j%4)*.17,0,Math.PI*2);g.fill();
   }
 }
 function draw(l){
   const {g,w,h,paint}=l;if(!w||!h)return;
   g.clearRect(0,0,w,h);paint(g,w,h,time);
 }
 function size(host){
   const l=layers.get(host);if(!l)return;
   const w=host.clientWidth,h=host.clientHeight,d=Math.min(2,devicePixelRatio||1);
   if(!w||!h)return;
   l.w=w;l.h=h;l.canvas.width=Math.round(w*d);l.canvas.height=Math.round(h*d);
   l.g.setTransform(l.canvas.width/w,0,0,l.canvas.height/h,0,0);draw(l);
 }
 function wake(){
   if(frame||document.hidden||reduced.matches)return;
   for(const l of layers.values())if(l.visible&&l.paint!==silver){frame=requestAnimationFrame(tick);return}
 }
 function tick(now){
   frame=0;if(document.hidden||reduced.matches)return;
   if(now-last>=30){
     time+=Math.min(60,now-last)*.00068;last=now;
     for(const l of layers.values())if(l.visible&&l.paint!==silver)draw(l);
   }
   wake();
 }
 const resize=new ResizeObserver(entries=>entries.forEach(e=>size(e.target)));
 const view=new IntersectionObserver(entries=>{
   for(const e of entries){const l=layers.get(e.target);if(l)l.visible=e.isIntersecting}
   wake();
 });
 function sync(){
   for(const host of layers.keys())if(!root.contains(host)){resize.unobserve(host);view.unobserve(host);layers.delete(host)}
   root.querySelectorAll('.cost,.sp-cost').forEach(host=>{
     if(layers.has(host))return;
     const tier=host.querySelector('span')?.textContent.trim().toLowerCase();
     const paint={basic:silver,standard:crystal,premium:aurora}[tier];if(!paint)return;
     const canvas=document.createElement('canvas'),g=canvas.getContext('2d');if(!g)return;
     canvas.setAttribute('aria-hidden','true');host.dataset.finish=tier;host.prepend(canvas);
     layers.set(host,{canvas,g,paint,visible:false});size(host);resize.observe(host);view.observe(host);
   });
 }
 sync();new MutationObserver(sync).observe(root,{childList:true,subtree:true});
 document.addEventListener('visibilitychange',wake);reduced.addEventListener('change',wake);
})();