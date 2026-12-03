(()=>{'use strict';
const C=window.LAB, es=document.documentElement.lang==='es', ix=es?1:0, tr=(en,esp)=>es?esp:en,L=v=>Array.isArray(v)?v[ix]:v, el=id=>document.getElementById(id);
const e=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=(v,d=1)=>Number.isFinite(v)?v.toLocaleString(es?'es-ES':'en-GB',{maximumFractionDigits:d}):'—';
const money=v=>Number.isFinite(v)?v.toLocaleString(es?'es-ES':'en-GB',{style:'currency',currency:state.currency,maximumFractionDigits:2}):'—';
const defaults=()=>Object.fromEntries(C.fields.map(f=>[f.k,f.val]));
const newRow=()=>Object.fromEntries(C.rowFields.map(f=>[f.k,f.val]));
const initialRows=()=>C.rows.map(r=>Object.fromEntries(Object.entries(r).map(([k,v])=>[k,L(v)])));
let state=defaults(), rows=initialRows(), last=null;
const key='evcost:lab:'+C.mode+':v1';
function field(f,v,i){
 let id=(i===undefined?'f':'r'+i)+'-'+f.k, attrs=' id="'+id+'" data-field="'+f.k+'" '+(i===undefined?'':'data-row="'+i+'"');
 let input=f.t==='select'?'<select'+attrs+'>'+f.options.map(([k,l])=>'<option value="'+e(k)+'" '+(v===k?'selected':'')+'>'+e(l)+'</option>').join('')+'</select>':'<input'+attrs+' type="'+f.t+'" value="'+e(v??'')+'" '+(f.t==='number'?' inputmode="decimal" required min="'+f.min+'" max="'+f.max+'" step="'+f.step+'"':' maxlength="70"')+'>';
 return '<label for="'+id+'"><span>'+e(L(f.label))+'</span>'+input+'</label>';
}
function render(){
 el('fields').innerHTML=C.fields.map(f=>field(f,state[f.k])).join('');
 el('rows').innerHTML=rows.map((r,i)=>'<div class="row-card"><div class="row-top"><strong>'+e(L(C.row))+' '+(i+1)+'</strong><button class="btn danger" type="button" data-remove="'+i+'" '+(rows.length<=C.minRows?'disabled':'')+'>'+tr('Remove','Eliminar')+'</button></div><div class="fields">'+C.rowFields.map(f=>field(f,r[f.k],i)).join('')+'</div>'+(C.mode!=='garage'?'<div class="actions"><button type="button" class="btn secondary" data-move="'+i+'" data-dir="-1" '+(!i?'disabled':'')+'>↑ '+tr('Earlier','Antes')+'</button><button type="button" class="btn secondary" data-move="'+i+'" data-dir="1" '+(i===rows.length-1?'disabled':'')+'>↓ '+tr('Later','Después')+'</button></div>':'')+'</div>').join('');
 el('add').disabled=rows.length>=C.maxRows;calc();
}
function getValues(){
 for(const input of document.querySelectorAll('[data-field]')){
  const target=input.dataset.row===undefined?state:rows[Number(input.dataset.row)];
  if(input.type==='number'){
   if(!input.validity.valid||input.value===''||!Number.isFinite(input.valueAsNumber))throw Error('invalid');
   target[input.dataset.field]=input.valueAsNumber;
  }else target[input.dataset.field]=input.value;
 }
}
const errMap={invalid:tr('Enter valid numbers in every field within the allowed range.','Introduce números válidos dentro del rango permitido en todos los campos.'),resale:tr('Resale must not exceed purchase price in this model.','En este modelo la reventa no puede superar el precio de compra.'),startReserve:tr('The starting charge must be at least the chosen reserve.','La carga inicial debe ser igual o superior a la reserva.'),target:tr('Target charge cannot be lower than starting charge.','El objetivo no puede ser inferior a la carga inicial.'),hours:tr('Total tariff window duration must not exceed 24 hours.','La duración total de las franjas no debe superar 24 horas.')};
function kpis(items){el('kpis').innerHTML=items.map(([label,val,sub])=>'<div class="kpi"><small>'+e(label)+'</small><b>'+e(val)+'</b><small>'+e(sub||'')+'</small></div>').join('')}
function note(msg,kind=''){el('note').className='note '+kind;el('note').textContent=msg}
function bars(items){el('bars').innerHTML=items.map(([name,val,max,label,warn])=>'<div class="bar-row"><div class="bar-title"><strong>'+e(name)+'</strong><span>'+e(label)+'</span></div><div class="track" aria-hidden="true"><div class="fill '+(warn?'warn':'')+'" style="width:'+Math.min(100,Math.max(0,max>0?val/max*100:0))+'%"></div></div></div>').join('')}
function table(headers, data){last={headers,data};el('table').innerHTML='<table><thead><tr>'+headers.map(h=>'<th scope="col">'+e(h)+'</th>').join('')+'</tr></thead><tbody>'+data.map(row=>'<tr>'+row.map(v=>'<td>'+e(v)+'</td>').join('')+'</tr>').join('')+'</tbody></table>'}
const name=(r,i)=>r.name.trim()||L(C.row)+' '+(i+1);
function garage(r){
 const a=r.sorted[0],b=r.sorted[1],max=Math.max(...r.result.map(x=>x.total),1);
 kpis([[tr('Lowest modeled cost','Menor coste estimado'),money(a.total),name(a,0)],[tr('Cost / month','Coste / mes'),money(a.monthly),tr('All costs incl. resale','Todos los costes incl. reventa')],[tr('Gap to second','Diferencia con segundo'),money(b.total-a.total),tr('Over ownership period','Durante la propiedad')],[tr('Blended EV tariff','Tarifa VE combinada'),money(r.rate)+'/kWh',tr('Weighted by home share','Ponderada por carga doméstica')]]);
 note(tr('Lowest modeled cost: ','Menor coste estimado: ')+name(a,0)+tr('. Ranking is based on your assumptions, not a recommendation.','. La clasificación se basa en tus hipótesis, no es una recomendación.'));
 bars(r.sorted.map((x,i)=>[name(x,i),x.total,max,money(x.total),false]));
 table([tr('Vehicle','Vehículo'),tr('Energy/year','Energía/año'),tr('Fixed/year','Fijos/año'),tr('Total cost','Coste total'),tr('Per month','Al mes'),tr('Per km','Por km'),tr('Energy −25%','Energía −25%'),tr('Energy +25%','Energía +25%')],r.sorted.map((x,i)=>[name(x,i),money(x.energyCost),money(x.fixed),money(x.total),money(x.monthly),money(x.perKm),money(x.low),money(x.high)]));
}
function route(r){
 kpis([[tr('Planned distance','Distancia prevista'),fmt(r.distance,0)+' km',''],[tr('Final battery','Batería final'),r.final===null?'—':fmt(r.final)+'%',tr('After final stop','Tras última parada')],[tr('En-route charging','Recarga en ruta'),r.stopped?'—':money(r.cost),r.stopped?tr('Incomplete itinerary','Itinerario incompleto'):fmt(r.charged)+' kWh'],[tr('Drive + charge','Conducción + recarga'),r.stopped?'—':fmt((r.drive+r.minutes)/60,2)+' h',tr('Estimated, excludes other delays','Estimado, sin otros retrasos')]]);
 const issues=r.alerts.map(a=>name(rows[a.i],a.i)+': '+({cannotReach:tr('unreachable with remaining energy','inalcanzable con energía restante'),belowReserve:tr('below reserve','por debajo de la reserva'),noCharger:tr('target requested but no charging power','objetivo sin potencia de recarga')}[a.kind]));
 note(issues.length?issues.join(' · '):tr('All modeled legs meet your chosen reserve. Verify actual conditions and stations before travel.','Todas las etapas modeladas cumplen la reserva. Verifica condiciones y estaciones antes de viajar.'),issues.length?'warning':'');
 bars(r.result.filter(x=>!x.blocked).map((x,i)=>[name(x,i),Math.max(0,x.arrival),100,x.failed?tr('Unreachable','Inalcanzable'):fmt(x.arrival)+'%',x.arrival<state.reserve]));
 table([tr('Stop','Parada'),tr('Departure SOC','Carga salida'),tr('Arrival SOC','Carga llegada'),tr('After charge','Tras recarga'),tr('Grid kWh','kWh red'),tr('Stop minutes','Min. parada'),tr('Cost','Coste')],r.result.map((x,i)=>[name(x,i),x.blocked?'—':fmt(x.departure)+'%',x.failed?tr('Unreachable','Inalcanzable'):x.blocked?'—':fmt(x.arrival)+'%',x.after===undefined?'—':fmt(x.after)+'%',fmt(x.grid),fmt(x.time),money(x.price)]));
}
function clock(h){let m=Math.round(h*60);let day=Math.floor(m/1440);m=((m%1440)+1440)%1440;return String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')+(day?' +'+day+'d':'')}
function charge(r){
 kpis([[tr('Optimized cost','Coste optimizado'),money(r.cost),fmt(r.delivered)+' kWh'],[tr('Savings vs immediate','Ahorro vs carga inmediata'),money(Math.max(0,r.baseline-r.cost)),tr('Same available energy','Misma energía disponible')],[tr('Charge at departure','Carga al salir'),fmt(r.final)+'%',clock(state.startHour+r.elapsed)],[tr('Charging time','Tiempo de recarga'),fmt(r.time,2)+' h',fmt(r.power)+' kW']]);
 note(r.remaining>1e-7?tr('Target cannot be reached: ','No se alcanza el objetivo: ')+fmt(r.remaining)+' kWh '+tr('of grid energy missing. Extend availability or adjust your target.','de red pendientes. Amplía disponibilidad o ajusta el objetivo.'):tr('Target achievable within your time windows. Program the suggested intervals in your charger or car.','Objetivo alcanzable en las franjas disponibles. Programa los intervalos sugeridos en el cargador o coche.'),r.remaining>1e-7?'warning':'');
 bars(r.result.map((x,i)=>[name(x,i),x.allocation,x.hours*r.power,fmt(x.allocation)+' / '+fmt(x.hours*r.power)+' kWh',false]));
 table([tr('Window','Franja'),tr('Available','Disponibilidad'),tr('Charge from–to','Recargar de–a'),tr('Rate/kWh','Tarifa/kWh'),tr('Grid kWh','kWh red'),tr('Cost','Coste')],r.result.map((x,i)=>[name(x,i),clock(state.startHour+x.from)+'–'+clock(state.startHour+x.from+x.hours),x.duration>1e-8?clock(state.startHour+x.from)+'–'+clock(state.startHour+x.from+x.duration):tr('Skip','Saltar'),money(x.rate),fmt(x.allocation,2),money(x.cost)]));
}
function calc(){
 try{getValues();const r=EVEngine[C.mode](state,rows);({garage,route,charge}[C.mode])(r);el('csv').disabled=false;el('save').disabled=false;el('print').disabled=false;}
 catch(ex){last=null;kpis([]);bars([]);el('table').textContent='';note(errMap[ex.message]||tr('Check your inputs.','Comprueba las entradas.'),'error');el('csv').disabled=true;el('save').disabled=true;el('print').disabled=true;}
}
function status(msg){el('status').textContent=msg}
function safe(fn){try{fn()}catch{status(tr('Local storage is unavailable.','El almacenamiento local no está disponible.'))}}
function saved(){let x=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(x)?x:[]}
function refresh(){safe(()=>{el('saved').innerHTML='<option value="">'+tr('Choose a saved project','Selecciona un proyecto')+'</option>'+saved().map((r,i)=>'<option value="'+i+'">'+e(r.name)+'</option>').join('')})}
function load(i){safe(()=>{const r=saved()[i];if(!r)return; if(!Array.isArray(r.rows)||r.rows.length<C.minRows||r.rows.length>C.maxRows)throw Error();state={...defaults(),...r.state};rows=r.rows.map(x=>({...newRow(),...x}));el('project').value=r.name;render();status(tr('Project loaded','Proyecto recuperado'))})}
document.addEventListener('input',ev=>{if(ev.target.matches('[data-field]'))calc()});document.addEventListener('change',ev=>{if(ev.target.matches('[data-field]'))calc()});
el('rows').addEventListener('click',ev=>{let b=ev.target.closest('button');if(!b)return;try{getValues()}catch{return}if(b.dataset.remove!==undefined&&rows.length>C.minRows)rows.splice(+b.dataset.remove,1);if(b.dataset.move!==undefined){let i=+b.dataset.move,j=i+(+b.dataset.dir);if(j>=0&&j<rows.length)[rows[i],rows[j]]=[rows[j],rows[i]]}render()});
el('add').onclick=()=>{try{getValues()}catch{return}if(rows.length<C.maxRows){rows.push(newRow());render();el('rows').querySelector('.row-card:last-child input')?.focus()}};
el('reset').onclick=()=>{state=defaults();rows=initialRows();el('project').value='';render();status(tr('Example restored','Ejemplo restaurado'))};
el('save').onclick=()=>safe(()=>{getValues();let list=saved(),name=el('project').value.trim()||tr('Untitled','Sin título');let i=list.findIndex(x=>x.name===name),v={name,state,rows};if(i<0){if(list.length>=10){status(tr('Delete a saved project first (limit 10).','Elimina un proyecto guardado primero (límite 10).'));return}list.push(v)}else list[i]=v;localStorage.setItem(key,JSON.stringify(list));refresh();status(tr('Saved in this browser','Guardado en este navegador'))});
el('load').onclick=()=>{if(el('saved').value!=='')load(+el('saved').value)};
el('delete').onclick=()=>safe(()=>{if(el('saved').value==='')return;let list=saved();list.splice(+el('saved').value,1);localStorage.setItem(key,JSON.stringify(list));refresh();status(tr('Saved project removed','Proyecto guardado eliminado'))});
function csvCell(x){x=String(x);if(/^[=+\-@\t\r\n]/.test(x))x="'"+x;return '"'+x.replace(/"/g,'""')+'"'}
el('csv').onclick=()=>{if(!last)return;const blob=new Blob(['\ufeff'+[last.headers,...last.data].map(r=>r.map(csvCell).join(';')).join('\r\n')],{type:'text/csv;charset=utf-8'});const a=document.createElement('a');const url=URL.createObjectURL(blob);a.href=url;a.download='evcost-'+C.mode+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
el('print').onclick=()=>window.print();
render();refresh();
})();
