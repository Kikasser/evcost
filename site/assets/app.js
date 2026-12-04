'use strict';
/* Portfolio usage events: only trusted actions and affirmative consent; no inputs or result values. */
const portfolioEvent = (() => {
  const sent = new Set();
  return (name) => {
    try {
      if (!['calculator_used','result_generated','download_requested','comparison_completed','file_processed'].includes(name) || sent.has(name) || location.hostname !== 'evcost-bak.pages.dev' || navigator.globalPrivacyControl === true  || !Array.isArray(window.dataLayer)) return;
      const fc = window.googlefc, statuses = fc?.ConsentModePurposeStatusEnum;
      if (!statuses || typeof statuses.CONSENT_MODE_PURPOSE_STATUS_GRANTED !== 'number' || fc.getGoogleConsentModeValues?.()?.analyticsStoragePurposeConsentStatus !== statuses.CONSENT_MODE_PURPOSE_STATUS_GRANTED) return;
      if (!window.google_tag_manager?.['GTM-K2ZHS7DB']) return;
      window.dataLayer.push({event:name}); sent.add(name);
    } catch (_) { /* Measurement must never interrupt a tool. */ }
  };
})();

/* Shared Google Tag Manager: load only on the production domain after affirmative analytics consent. */
(function () {
  if (location.hostname !== 'evcost-bak.pages.dev' || !window.gtag || !window.dataLayer ||
      !document.querySelector('script[src*="pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"]')) return;
  window.googlefc = window.googlefc || {};
  window.googlefc.callbackQueue = window.googlefc.callbackQueue || [];
  window.googlefc.callbackQueue.push({CONSENT_MODE_DATA_READY: function () {
    var fc = window.googlefc;
    var statuses = fc.ConsentModePurposeStatusEnum;
    var consent = fc.getGoogleConsentModeValues && fc.getGoogleConsentModeValues();
    if (!statuses || !consent || consent.analyticsStoragePurposeConsentStatus !== statuses.CONSENT_MODE_PURPOSE_STATUS_GRANTED) return;
    if (document.getElementById('google-tag-manager') || document.querySelector('script[src*="googletagmanager.com/gtm.js?id=GTM-K2ZHS7DB"]')) return;
    window.gtag('consent', 'update', {analytics_storage: 'granted'});
    window.dataLayer.push({'gtm.start': Date.now(), event: 'gtm.js'});
    var tag = document.createElement('script');
    tag.id = 'google-tag-manager'; tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-K2ZHS7DB';
    document.head.appendChild(tag);
  }});
})();

const lang=document.documentElement.lang==='es'?1:0, $=(s,p=document)=>p.querySelector(s), $$=(s,p=document)=>[...p.querySelectorAll(s)], tr=(en,es)=>lang?es:en;
const km=1.609344,gal=3.785411784;
const conversion={distance:1/km,energyRate:km,fuelRate:km/gal,fuelPrice:gal,fuelFactor:gal};
function solve(id,v){const e=v.eff/100,energy=v.bat*(v.end-v.start)/100,grid=v.dist*v.cons/100/e,home=v.home/100,ev=grid*(home*v.price+(1-home)*v.pub),ice=v.dist*v.fuel/100*v.gas;
 switch(id){
 case 'charging-cost':if(v.end<v.start)throw Error('soc');return [energy/e*v.price+v.fee,energy,energy/e,energy/e-energy];
 case 'charging-time':if(v.end<v.start)throw Error('soc');return [energy/e/v.power,energy,energy/e,v.power*e];
 case 'home-vs-public':return [ev,grid*home*v.price,grid*(1-home)*v.pub,ev/12];
 case 'ev-vs-gas':return [ice-ev,ev,ice,(ice-ev)/12];
 case 'ownership-cost':{const a=v.evBuy+v.charger+v.years*v.evRun-v.evRes,b=v.iceBuy+v.years*v.iceRun-v.iceRes;return [b-a,a,b,a/v.years];}
 case 'range':{if(v.soc<v.reserve)throw Error('reserve');const a=v.bat*(v.soc-v.reserve)/100,c=v.cons*(1+v.extra/100);return [a/c*100,a,c,v.bat*v.reserve/100];}
 case 'road-trip':{if(v.soc<v.reserve||v.target<=v.reserve)throw Error('reserve');const a=Math.max(0,v.dist*v.cons/100-v.bat*(v.soc-v.reserve)/100),b=v.bat*(v.target-v.reserve)/100;return [Math.ceil(a/b-1e-12)||0,a/e*v.pub,a/e,a/e/v.power];}
 case 'ev-tariff':{const a=grid*v.price,b=grid*(v.share/100*v.night+(1-v.share/100)*v.day)+v.extraFee;return [a-b,a,b,grid];}
 case 'charger-payback':{const a=grid*v.shift/100,b=a*(v.pub-v.price)-v.annualFee;return [b>0?v.investment/b:null,b,a,b*5-v.investment];}
 case 'battery-health':{if(v.soc<v.reserve)throw Error('reserve');const a=v.bat*v.health/100,b=v.bat*(v.soc-v.reserve)/v.cons;return [b*v.health/100,a,b,b*(1-v.health/100)];}
 case 'emissions':{const a=grid*v.grid,b=v.dist*v.fuel/100*v.factor;return [b-a,a,b,grid];}
 case 'fleet-cost':return [(ice-ev)*v.count,ev*v.count,ice*v.count,grid*v.count];
 case 'ev-payback':{const k=v.dist*v.cons/100/e*v.price,f=v.dist*v.fuel/100*v.gas,s=f-k+v.fixed;return [v.premium===0?0:s>0?v.premium/s:null,s,f-k,5*s-v.premium];}
 case 'charging-subscription':{const a=v.usage*v.standard,b=v.usage*v.member+v.monthly,d=v.standard-v.member;return [a-b,a,b,d>0?v.monthly/d:null];}
 case 'ev-loan':{if(v.down>v.vehicle||!Number.isInteger(v.months))throw Error('invalid');const p=v.vehicle-v.down,r=v.rate/1200,n=v.months,m=r===0?p/n:p*r/(-Math.expm1(-n*Math.log1p(r)));return [m,p,Math.max(0,m*n-p),v.down+v.fee+m*n];}
 default:throw Error('unknown');}}
if(typeof module!=='undefined')module.exports={solve};
const form=$('[data-tool]');
if(form){const id=form.dataset.tool,inputs=$$('input[data-key]',form),units=$('#units'),currency=$('#currency'),output=$('#output'),err=$('#error');let last=null,previous='metric';
 const suffix=(u)=>({distance:units.value==='metric'?'km':'mi',energyRate:units.value==='metric'?'kWh/100 km':'kWh/100 mi',fuelRate:units.value==='metric'?'L/100 km':'US gal/100 mi',fuelPrice:currency.value+(units.value==='metric'?'/L':'/US gal'),fuelFactor:units.value==='metric'?'kg/L':'kg/US gal',money:currency.value,'money/kWh':currency.value+'/kWh',years:tr('yr','años'),months:tr('months','meses'),count:'',h:'h'}[u]??u);
 const fmt=(n,u)=>n===null?(id==='charging-subscription'?tr('No break-even','Sin umbral rentable'):tr('No payback','Sin amortización')):new Intl.NumberFormat(lang?'es-ES':'en-US',{maximumFractionDigits:u==='count'?0:2,minimumFractionDigits:u==='money'?2:0}).format(Math.abs(n)<1e-10?0:n)+(suffix(u)?' '+suffix(u):'');
 function labels(){inputs.forEach(i=>i.parentElement.querySelector('.unit').textContent=suffix(i.dataset.unit));}
 function render(event){if(event?.isTrusted)portfolioEvent('calculator_used');labels();err.textContent='';last=null;const v={};try{for(const i of inputs){if(!i.value.trim()||!i.checkValidity()||!Number.isFinite(i.valueAsNumber))throw Error('invalid');v[i.dataset.key]=i.valueAsNumber;}const a=solve(id,v);if(a.some(n=>n!==null&&!Number.isFinite(n)))throw Error('invalid');last=a;$$('[data-result]',output).forEach((el,j)=>{el.textContent=fmt(a[j],el.dataset.result);});const bars=$$('.barfill',output);const items=$$('[data-result]',output);bars.forEach(b=>{const el=b.closest('.subresult').querySelector('[data-result]'),j=items.indexOf(el),max=Math.max(1,...a.filter((n,k)=>k>0&&items[k].dataset.result===el.dataset.result&&items[k].closest('.subresult')?.querySelector('.barfill')&&n!==null).map(Math.abs));b.style.width=Math.abs(a[j]||0)/max*100+'%';});$('#export').disabled=false;output.classList.remove('invalid');if(event?.isTrusted)portfolioEvent('result_generated');}catch(e){err.textContent=e.message==='soc'?tr('Target charge must be at least the starting charge.','La carga objetivo debe ser igual o superior a la inicial.'):e.message==='reserve'?tr('Check charge and reserve: departure must cover the reserve, and stop target must exceed it.','Revisa carga y reserva: la salida debe cubrir la reserva y el objetivo debe superarla.'):tr('Enter valid values within the indicated limits.','Introduce valores válidos dentro de los límites indicados.');$$('[data-result]',output).forEach(el=>el.textContent='—');$$('.barfill',output).forEach(b=>b.style.width='0%');$('#export').disabled=true;output.classList.add('invalid');}}
 units.addEventListener('change',()=>{if(units.value!==previous){for(const i of inputs){const f=conversion[i.dataset.unit]||1,ratio=units.value==='imperial'?f:1/f;for(const k of ['min','max','value'])if(i[k]!==''){i[k]=String(Number((Number(i[k])*ratio).toPrecision(12)));}}previous=units.value;}render();});currency.addEventListener('change',render);form.addEventListener('input',render);form.addEventListener('submit',e=>{e.preventDefault();render(e);});$('#reset').addEventListener('click',()=>{units.value='metric';previous='metric';currency.value='EUR';inputs.forEach(i=>{i.value=i.dataset.default;i.min=i.dataset.min;i.max=i.dataset.max;});render();});$('#export').addEventListener('click',()=>{if(!last)return;const esc=x=>'"'+String(x).replaceAll('"','""')+'"';const rows=[[tr('Field','Campo'),tr('Value','Valor'),tr('Unit','Unidad')],...inputs.map(i=>[i.dataset.label,i.value,suffix(i.dataset.unit)]),...$$('[data-result]',output).map((el,j)=>[el.dataset.label,last[j]??(id==='charging-subscription'?tr('No break-even','Sin umbral rentable'):tr('No payback','Sin amortización')),suffix(el.dataset.result)])];const url=URL.createObjectURL(new Blob(['\ufeff'+rows.map(r=>r.map(esc).join(',')).join('\n')],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='evcost-'+id+'.csv';a.click();portfolioEvent('download_requested');setTimeout(()=>URL.revokeObjectURL(url),1000);});render();}
const search=$('#search');if(search){let category='all';const filter=()=>{let n=0;$$('[data-card]').forEach(c=>{const show=(category==='all'||category===c.dataset.card)&&c.textContent.toLowerCase().includes(search.value.toLowerCase().trim());c.hidden=!show;if(show)n++;});$('#count').textContent=n+' '+tr('tools','herramientas');$('#empty').hidden=n!==0;};search.addEventListener('input',filter);$$('[data-filter]').forEach(b=>b.addEventListener('click',()=>{category=b.dataset.filter;$$('[data-filter]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));filter();}));filter();}
const quick=$('#quick');if(quick){const update=()=>{const p=Number(quick.value),nf=new Intl.NumberFormat(lang?'es-ES':'en-US',{style:'currency',currency:'EUR'});$('#qrate').textContent=nf.format(p);$('#qcost').textContent=nf.format(p*40);};quick.addEventListener('input',update);update();}
