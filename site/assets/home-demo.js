(()=>{'use strict';
 const home=document.getElementById('quick'),pub=document.getElementById('public-quick');if(!home||!pub)return;
 const es=document.documentElement.lang==='es',fmt=new Intl.NumberFormat(es?'es-ES':'en-GB',{style:'currency',currency:'EUR'}).format;
 const update=()=>{const a=40*Number(home.value),b=40*Number(pub.value),max=Math.max(a,b,1);document.getElementById('public-value').textContent=fmt(Number(pub.value))+'/kWh';document.getElementById('demo-home').textContent=fmt(a);document.getElementById('demo-public').textContent=fmt(b);document.getElementById('demo-home-bar').style.width=a/max*100+'%';document.getElementById('demo-public-bar').style.width=b/max*100+'%';document.getElementById('demo-gap').textContent=fmt(Math.abs(b-a));document.getElementById('demo-gap-label').textContent=b>a?(es?'Ahorro en casa':'Home saving'):a>b?(es?'Ahorro recarga pública':'Public saving'):(es?'Mismo coste':'Equal cost')};
 home.addEventListener('input',update);pub.addEventListener('input',update);update()
})();
