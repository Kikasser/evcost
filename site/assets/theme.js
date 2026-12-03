(()=>{'use strict';
 const root=document.documentElement,btn=document.querySelector('.ev-theme-toggle'),meta=document.querySelector('meta[name="theme-color"]');
 if(!btn)return;
 const es=root.lang==='es', label=(dark)=>dark?(es?'Activar modo claro':'Switch to light mode'):(es?'Activar modo oscuro':'Switch to dark mode');
 function apply(theme,persist){
  root.dataset.theme=theme;const dark=theme==='dark';btn.setAttribute('aria-label',label(dark));btn.setAttribute('title',label(dark));btn.setAttribute('aria-pressed',String(dark));
  if(meta)meta.content=dark?'#090f1b':'#f3f6ef';
  if(persist)try{localStorage.setItem('evcost:theme',theme)}catch{}
 }
 apply(root.dataset.theme==='light'?'light':'dark',false);
 btn.addEventListener('click',()=>apply(root.dataset.theme==='dark'?'light':'dark',true));
})();
