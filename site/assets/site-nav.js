(()=>{'use strict';
 const header=document.querySelector('.evnav');if(!header)return;
 const groups=header.querySelector('.evnav-groups'),toggle=header.querySelector('.evnav-toggle'),details=[...header.querySelectorAll('.evnav-group')];
 const mobile=window.matchMedia('(max-width:980px)');
 const closeAll=(except)=>details.forEach(d=>{if(d!==except)d.open=false});
 const setMobile=(open)=>{groups.dataset.open=String(open);toggle.setAttribute('aria-expanded',String(open));if(!open)closeAll()};
 header.dataset.js='true';setMobile(false);
 toggle.addEventListener('click',()=>setMobile(groups.dataset.open!=='true'));
 details.forEach(d=>d.addEventListener('toggle',()=>{if(d.open)closeAll(d)}));
 document.addEventListener('click',ev=>{if(!header.contains(ev.target)){closeAll();if(mobile.matches)setMobile(false)}});
 document.addEventListener('keydown',ev=>{if(ev.key==='Escape'){let active=details.find(d=>d.open);if(active){active.open=false;active.querySelector('summary').focus()}else if(mobile.matches&&groups.dataset.open==='true'){setMobile(false);toggle.focus()}}});
 groups.addEventListener('click',ev=>{if(ev.target.closest('a')){closeAll();if(mobile.matches)setMobile(false)}});
 const resize=()=>{closeAll();setMobile(false)};
 if(mobile.addEventListener)mobile.addEventListener('change',resize);else mobile.addListener(resize);
})();

/* Shared Google Tag Manager: load only on the production domain after affirmative analytics consent. */
(function () {
  if (!/^\/(?:es\/)?guides\//.test(location.pathname) || location.hostname !== 'evcost-bak.pages.dev' || !window.gtag || !window.dataLayer ||
      !document.querySelector('script[src*="pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"]')) return;
  window.googlefc = window.googlefc || {};
  window.googlefc.callbackQueue = window.googlefc.callbackQueue || [];
  window.googlefc.callbackQueue.push({CONSENT_MODE_DATA_READY: function () {
    var fc = window.googlefc;
    var statuses = fc.ConsentModePurposeStatusEnum;
    var consent = fc.getGoogleConsentModeValues && fc.getGoogleConsentModeValues();
    if (navigator.globalPrivacyControl === true || !statuses || !consent || consent.analyticsStoragePurposeConsentStatus !== statuses.CONSENT_MODE_PURPOSE_STATUS_GRANTED) return;
    if (document.getElementById('google-tag-manager') || document.querySelector('script[src*="googletagmanager.com/gtm.js?id=GTM-K2ZHS7DB"]')) return;
    window.gtag('consent', 'update', {analytics_storage: 'granted'});
    window.dataLayer.push({'gtm.start': Date.now(), event: 'gtm.js'});
    var tag = document.createElement('script');
    tag.id = 'google-tag-manager'; tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-K2ZHS7DB';
    document.head.appendChild(tag);
  }});
})();

/* Author/contact navigation: direct links to a first-party page; no automatic mail client. */
;(()=>{const labels={"es": "Sobre mí y contacto", "en": "About me and contact", "fr": "À propos de moi et contact", "de": "Über mich und Kontakt", "pt": "Sobre mim e contacto", "it": "Chi sono e contatti"};const fix=()=>{const lang=document.documentElement.lang.split('-')[0],label=labels[lang]||labels.en,target=(lang==="en"?"/":"/"+lang+"/")+"contact/";if(location.pathname.replace(/\/$/,"")===target.replace(/\/$/,""))return;
const navs=[...document.querySelectorAll('header a,footer a,nav a,.nova-contact a')];for(const a of navs){const href=a.getAttribute('href')||"",txt=a.textContent.trim(),low=txt.toLowerCase();if((href.startsWith("mailto:franvidalmartinezz@gmail.com")&&!low.includes("@"))||(/\/(legal|aviso-legal)(?:\/|\.html)?$/.test(href)&&/contact|kontakt|contatt|corr[eé]o/i.test(low))||/\/contact\/$/.test(href)){a.setAttribute("href",target);a.textContent=label}}
const footer=document.querySelector("footer");if(footer&&!footer.querySelector('a[href="'+target+'"]')){const a=document.createElement("a");a.href=target;a.textContent=label;(footer.querySelector("nav:not(.locale-links):not(.language-links),.footlinks")||footer).append(a)}};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",fix);else fix();window.addEventListener("load",fix);})();
