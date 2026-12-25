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
  function setHeaderScroll() { header?.classList.toggle("scrolled", window.scrollY > 8); }
  setHeaderScroll();
  window.addEventListener("scroll", setHeaderScroll, { passive: true });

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

(()=>{const root=document.documentElement;let saved;try{saved=localStorage.getItem("pratik-theme")}catch{}if(document.getElementById("theme-direct"))return;const button=document.createElement("button");button.type="button";button.className="theme-toggle";const menu=document.querySelector(".menu-toggle");if(menu)menu.before(button);function apply(dark){root.dataset.theme=dark?"dark":"light";button.textContent=dark?"☀":"☾";button.setAttribute("aria-label",dark?"Switch to light mode":"Switch to dark mode");button.title=button.getAttribute("aria-label");button.setAttribute("aria-pressed",String(dark))}apply(saved==="dark");button.addEventListener("click",()=>{const dark=root.dataset.theme!=="dark";saved=dark?"dark":"light";try{localStorage.setItem("pratik-theme",saved)}catch{}apply(dark)});})();

/* Apple-inspired action arrows; preserve decorative dashboard symbols */
(function(){function arrows(){document.querySelectorAll('a, .service-arrow, .text-link').forEach(function(el){Array.from(el.childNodes).forEach(function(n){if(n.nodeType===3&&/[↗→]/.test(n.nodeValue)){var parts=n.nodeValue.split(/([↗→])/);var frag=document.createDocumentFragment();parts.forEach(function(p){if(p==='↗'||p==='→'){var a=document.createElement('span');a.className='apple-action-arrow';a.setAttribute('aria-hidden','true');frag.appendChild(a)}else frag.appendChild(document.createTextNode(p))});n.replaceWith(frag)}else if(n.nodeType===1&&n.tagName==='SPAN'&&/^[↗→]$/.test(n.textContent.trim())&&!n.classList.contains('service-arrow')){n.textContent='';n.classList.add('apple-action-arrow')}})});document.querySelectorAll('.service-arrow').forEach(function(el){el.textContent='';el.classList.add('apple-action-arrow')})}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',arrows);else arrows()})();
