"use strict";
(() => {
  const header = document.querySelector(".site-header");
  const toggle = document.querySelector(".menu-toggle");
  const menu = document.querySelector(".mobile-nav");
  const year = document.querySelector("#year");
  if (year) year.textContent = String(new Date().getFullYear());

  function setMenu(open) {
    if (!menu || !toggle) return;
    const expanded = Boolean(open);
    menu.classList.toggle("open", expanded);
    toggle.setAttribute("aria-expanded", String(expanded));
    toggle.setAttribute("aria-label", expanded ? "Close navigation" : "Open navigation");
    if (expanded) menu.removeAttribute("inert");
    else menu.setAttribute("inert", "");
  }

  // One native activation covers touch, mouse and keyboard. Keep the anchor as fallback.
  const homeLinks = [...document.querySelectorAll('a.wordmark')];
  const homeKey = 'portfolio:blink-on-arrival';
  const logoTemplate = document.createElement('template');
  logoTemplate.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1120 1120" width="40" height="40" class="bot-logo" aria-hidden="true" focusable="false">
<circle class="bot-disc" cx="560" cy="560" r="560" fill="#060608"/>
<g class="bot-head"><g transform="translate(-67 -73)">
<rect x="579" y="232" width="126" height="130" rx="34" fill="#0085ff"/>
<g class="bot-face" fill="#fff">
<path d="M538 890L534 969Q370 980 301 1112L625 1350 949 1115Q872 984 692 970L696 899Z"/>
<path d="M270 542Q216 520 207 586L198 632Q192 691 250 684ZM997 642Q1053 636 1039 705L1031 751Q1018 801 975 785Z"/>
<path d="M452 395C340 381 301 437 281 566C237 835 249 865 515 906C875 962 924 949 957 741C1003 452 1013 463 452 395Z"/>
</g>
<path class="bot-ink" d="M446 553L561 650 439 749M649 756L807 775" fill="none" stroke="#000" stroke-linecap="round" stroke-linejoin="round" stroke-width="66"/><g transform="rotate(7 615 650)">
<g class="bot-eyes" fill="#060608">
<rect x="447" y="619" width="82" height="157" rx="40"/>
<rect x="713" y="619" width="82" height="157" rx="40"/>
</g></g></g></g></svg>`;
  function blink(link) {
    if (!link || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    link.classList.remove('is-blinking');
    void link.offsetWidth;
    link.classList.add('is-blinking');
  }
  for (const link of homeLinks) {
    link.querySelector('img.bot-logo')?.replaceWith(logoTemplate.content.cloneNode(true));
    link.addEventListener('animationend', e => {
      if (e.animationName === 'botPress') link.classList.remove('is-blinking');
    });
    link.addEventListener('click', e => {
      if (e.defaultPrevented || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
      setMenu(false);
      blink(link);
      if (link.getAttribute('href') === '#top') {
        e.preventDefault();
        if (location.hash !== '#top') history.pushState(null, '', '#top');
        if (link !== homeLinks[0]) {
          homeLinks[0].focus({preventScroll:true});
          blink(homeLinks[0]);
        }
        window.scrollTo(0, 0);
      } else {
        // Replay after navigation without making visitors wait for the animation.
        try { sessionStorage.setItem(homeKey, String(Date.now())); } catch {}
      }
    });
  }
  if (homeLinks[0]?.getAttribute('href') === '#top') {
    try {
      const stamp = Number(sessionStorage.getItem(homeKey));
      sessionStorage.removeItem(homeKey);
      if (stamp && Date.now() - stamp < 10000) requestAnimationFrame(() => blink(homeLinks[0]));
    } catch {}
  }

  toggle?.addEventListener("click", () => setMenu(toggle.getAttribute("aria-expanded") !== "true"));
  menu?.querySelectorAll("a").forEach(link => link.addEventListener("click", () => setMenu(false)));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && toggle?.getAttribute("aria-expanded") === "true") {
      setMenu(false);
      toggle.focus();
    }
  });
  document.addEventListener("click", event => {
    if (menu && header && !header.contains(event.target)) setMenu(false);
  });
  window.addEventListener("resize", () => {
    if (window.innerWidth > 700) setMenu(false);
  }, { passive: true });
  if (header) {
    const style = document.createElement("style");
    style.textContent = `
      .site-header { transition: transform .56s cubic-bezier(.32,0,.16,1), box-shadow .2s !important }
      .site-header.away { transform: translate3d(0,calc(-100% - 2px),0); box-shadow: none; pointer-events: none }
      @media (prefers-reduced-motion: reduce) { .site-header { transition: none !important } }
    `;
    document.head.append(style);

    // Measure travel from the last direction change, ignoring elastic overscroll.
    let pivot = window.scrollY;
    function showHeader() {
      header.classList.remove("away");
      pivot = Math.max(0, window.scrollY);
    }
    function setHeaderScroll() {
      const y = Math.max(0, Math.min(window.scrollY, document.documentElement.scrollHeight - window.innerHeight));
      header.classList.toggle("scrolled", y > 8);
      if (y < 12 || toggle?.getAttribute("aria-expanded") === "true" || header.querySelector(":focus-visible")) {
        return showHeader();
      }
      if (header.classList.contains("away")) {
        pivot = Math.max(y, pivot);
        if (pivot - y >= 14) showHeader();
      } else {
        pivot = Math.min(y, pivot);
        if (y > header.offsetHeight + 10 && y - pivot >= 32) {
          header.classList.add("away");
          pivot = y;
        }
      }
    }
    header.addEventListener("focusin", showHeader);
    window.addEventListener("pageshow", showHeader);
    window.addEventListener("scroll", setHeaderScroll, { passive: true });
    setHeaderScroll();
  }

  const motionReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const reveals = document.querySelectorAll(".reveal");
  if (motionReduced || !("IntersectionObserver" in window)) {
    reveals.forEach(element => element.classList.add("visible"));
  } else {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.09, rootMargin: "0px 0px -24px 0px" });
    reveals.forEach(element => observer.observe(element));
  }

  if ("IntersectionObserver" in window) {
    const navLinks = document.querySelectorAll('.desktop-nav a[href^="#"]');
    const visible = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        navLinks.forEach(link => link.classList.toggle("current", link.getAttribute("href") === "#" + entry.target.id));
      });
    }, { rootMargin: "-18% 0px -72% 0px" });
    if (navLinks.length) document.querySelectorAll("main section[id]").forEach(section => visible.observe(section)); else visible.disconnect();
  }
})();

(() => {
  const root=document.documentElement,menu=document.querySelector('.menu-toggle');
  let dark=root.dataset.theme==='dark';
  // Carry the mode on internal links, including those generated by package controls.
  const siteRoot = new URL('./',document.baseURI);
  function themeLink(link){
    const raw=link.getAttribute('href');
    if(!raw || raw.startsWith('#'))return;
    const dest=new URL(raw,document.baseURI);
    if(dest.origin!==siteRoot.origin || !dest.pathname.startsWith(siteRoot.pathname) ||
       !dest.pathname.endsWith('.html'))return;
    const mode=dark?'dark':'light';
    if(dest.searchParams.get('pratikTheme')===mode)return;
    dest.searchParams.set('pratikTheme',mode);
    // Keep relative paths for service scripts that match inquiry.html links.
    link.setAttribute('href',raw.split(/[?#]/)[0]+dest.search+dest.hash);
  }
  function syncLinks(node){
    if(node.matches?.('a[href]'))themeLink(node);
    node.querySelectorAll?.('a[href]').forEach(themeLink);
  }
  new MutationObserver(records=>{
    for(const record of records){
      if(record.type==='attributes'){
        if(record.target.matches('a[href]'))themeLink(record.target);
      }else for(const node of record.addedNodes)if(node.nodeType===1)syncLinks(node);
    }
  }).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['href']});
  if(!menu)return;
  const button=document.createElement('button');
  button.className='glass-mode';button.type='button';
  button.setAttribute('role','switch');button.setAttribute('aria-label','Dark mode');
  const css=document.createElement('style');
  css.textContent=`
.nav-shell button.glass-mode{appearance:none;-webkit-appearance:none;width:94px;height:46px;display:grid;place-items:center;position:relative;flex:none;border:0;padding:0;color:inherit;background:none;cursor:grab;touch-action:pan-y;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;border-radius:28px}
.glass-mode:focus-visible{outline:2px solid #1686f7;outline-offset:2px}
.glass-mode *{pointer-events:none}
.glass-mode .well{position:relative;display:block;width:100%;height:38px;border-radius:30px;background:linear-gradient(#d6d6da,#e9e9ed 36%,#f4f4f6);box-shadow:inset 0 1px 3px #13172535,inset 0 -1px 1px #fff,0 1px 0 #fff8}
.glass-mode .well:before{content:'';position:absolute;inset:2px;border:1px solid #fff7;border-radius:inherit}
.glass-mode svg{position:absolute;top:50%;width:16px;height:16px;transform:translate(-50%,-50%);stroke:currentColor;fill:none;stroke-width:1.8;stroke-linejoin:round;stroke-linecap:round}
.glass-mode .well>svg{color:#77787e}
.glass-mode .well>.sun{left:28%}.glass-mode .well>.moon{left:72%}
.glass-mode .lens{position:absolute;left:4%;top:8%;width:48%;height:84%;border-radius:40px;transform:translateX(var(--offset,0%)) scale(var(--stretch,1),var(--rise,1));background:linear-gradient(160deg,#fff,#f7f7fa 68%,white);border:1px solid white;box-shadow:0 2px 4px #14192d30,0 0 1px #14192d33,inset 0 2px 3px white;transition:transform .43s cubic-bezier(.22,1.35,.32,1),background .28s}
.glass-mode .lens:after{content:'';position:absolute;inset:1px;border-radius:inherit;background:linear-gradient(168deg,#fff6,transparent 47%,transparent 78%,#fff2)}
.glass-mode .lens svg{left:50%;z-index:1;transition:opacity .22s}
.glass-mode .lens .sun{color:#f39400;opacity:var(--day,1)}.glass-mode .lens .moon{color:#fff;opacity:var(--night,0)}
html[data-theme=dark] .glass-mode .well{background:linear-gradient(#19191a,#242426);box-shadow:inset 0 1px 3px #000c,0 0 0 1px #ffffff18}
html[data-theme=dark] .glass-mode .well:before{border-color:#0003}
html[data-theme=dark] .glass-mode .lens{background:linear-gradient(#454548,#242427 55%,#2c2c2e);border-color:#ffffff30;box-shadow:0 2px 5px #0008,inset 0 1px 2px #ffffff40}
html[data-theme=dark] .glass-mode .lens:after{opacity:.34}
.glass-mode.flow .lens{background:linear-gradient(145deg,#fffe,#ffffffac);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);box-shadow:0 2px 6px #24314435,inset 0 0 4px white}
html[data-theme=dark] .glass-mode.flow .lens{background:#444448bd;border-color:#fffc;box-shadow:0 2px 5px #0007,inset 0 0 4px #fffa}
.nav-shell .glass-mode.dragging{cursor:grabbing}.glass-mode.dragging .lens,.glass-mode.dragging .lens svg{transition:none}
@media(min-width:851px){.nav-shell button.glass-mode{width:76px;margin-inline:9px}.glass-mode .well{height:32px}.glass-mode svg{width:14px;height:14px}}
@media(max-width:850px){.nav-shell button.glass-mode{width:76px;height:44px}.glass-mode .well{height:32px}.glass-mode svg{width:14px;height:14px}}
@media(max-width:700px){.nav-shell button.glass-mode{margin-left:auto;width:70px}.glass-mode .well{height:30px}.nav-shell .glass-mode+.menu-toggle{margin-left:0}}
@media(prefers-reduced-motion:reduce){.glass-mode .lens,.glass-mode .lens svg{transition:none!important}}
`;
  document.head.append(css);
  const icon=(name,shape)=>'<svg aria-hidden="true" class="'+name+'" viewBox="0 0 24 24">'+shape+'</svg>';
  const icons=icon('sun','<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>')+icon('moon','<path d="M20.5 13A8.5 8.5 0 0 1 11 3.5 8.5 8.5 0 1 0 20.5 13Z"/>');
  button.innerHTML='<span class="well">'+icons+'<span class="lens">'+icons+'</span></span>';
  const old=document.getElementById('theme-direct');
  if(old)old.replaceWith(button);else menu.before(button);
  let pointer=null,start=0,position=0,origin=0,moved=false,timer,ignoreClick=false;
  function draw(p,stretch=1){
    position=Math.min(1,Math.max(0,p));
    const style=button.style;
    style.setProperty('--offset',position*91.66667+'%');
    style.setProperty('--day',1-position);style.setProperty('--night',position);
    style.setProperty('--stretch',stretch);style.setProperty('--rise',1+(stretch-1)*.75);
  }
  function apply(value){
    dark=value;
    if(window.portfolioTheme) window.portfolioTheme.set(value);
    else root.dataset.theme=value?'dark':'light';
    syncLinks(document);
    button.setAttribute('aria-checked',String(value));
    draw(+value);
  }
  apply(dark);
  function finish(value){
    pointer=null;button.classList.remove('dragging');button.classList.add('flow');
    clearTimeout(timer);apply(value);timer=setTimeout(()=>button.classList.remove('flow'),350);
  }
  button.onpointerdown=e=>{
    if(!e.isPrimary||e.button!==0)return;
    pointer=e.pointerId;start=e.clientX;origin=+dark;moved=false;ignoreClick=false;
    button.setPointerCapture(pointer);clearTimeout(timer);button.classList.add('flow');draw(origin,1.07);
  };
  button.onpointermove=e=>{
    if(e.pointerId!==pointer)return;
    const dx=e.clientX-start;if(!moved&&Math.abs(dx)<3)return;
    moved=true;button.classList.add('dragging');
    const p=origin+dx/(button.offsetWidth*.44);
    draw(p,1.06+.13*Math.sin(Math.PI*Math.max(0,Math.min(1,p))));
  };
  button.onpointerup=e=>{
    if(e.pointerId!==pointer)return;
    ignoreClick=true;finish(moved?position>=.5:!dark);
  };
  button.onpointercancel=button.onlostpointercapture=e=>{if(e.pointerId===pointer)finish(dark)};
  button.onclick=e=>{if(!ignoreClick||!e.detail)finish(!dark);ignoreClick=false};
  button.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();finish(e.key==='ArrowRight')}};
  window.addEventListener('pageshow', event => { if (event.persisted) apply(window.portfolioTheme?.read() ?? dark); });
})();