(function(root){
'use strict';
const n=Number;
function garage(s,rows) {
 const d=s.distance, y=s.years, mix=s.home/100, rate=s.homeRate*mix+s.publicRate*(1-mix);
 const result=rows.map(r=>{
  if(r.resale>r.price) throw Error('resale');
  const electric=r.type==='ev', annualEnergy=d/100*r.consumption;
  const energyCost=annualEnergy*(electric?rate/(r.efficiency/100):s.fuelRate);
  const fixed=r.insurance+r.maintenance+r.tax;
  const upfront=r.price+r.setup+r.finance;
  const total=upfront-r.resale+(energyCost+fixed)*y;
  const low=upfront-r.resale+(energyCost*.75+fixed)*y, high=upfront-r.resale+(energyCost*1.25+fixed)*y;
  const breakage=upfront-r.resale+fixed*y;
  return {...r,electric,annualEnergy,energyCost,fixed,total,low,high,breakage,monthly:total/(12*y),perKm:d?total/(d*y):null};
 });
 const sorted=[...result].sort((a,b)=>a.total-b.total);return {result,sorted,rate};
}
function route(s,rows){
 if(s.start<s.reserve) throw Error('startReserve');
 let energy=s.battery*s.start/100, distance=0, energyUsed=0, charged=0, cost=0, drive=0, minutes=0, stopped=false, alerts=[];
 const result=rows.map((r,i)=>{
  const departure=energy/s.battery*100;
  distance+=r.distance;
  if(stopped)return {...r,blocked:true};
  const used=r.distance*r.consumption/100;energyUsed+=used;drive+=r.distance/r.speed*60;
  const arrival=(energy-used)/s.battery*100;
  if(arrival < -1e-8){stopped=true;alerts.push({i,kind:'cannotReach'});return {...r,departure,arrival,failed:true};}
  energy=Math.max(0,energy-used);
  if(arrival<s.reserve-1e-8)alerts.push({i,kind:'belowReserve'});
  const stored=Math.max(0,s.battery*r.target/100-energy);
  const input=stored/(s.efficiency/100);
  if(stored>1e-8 && r.power<=0){alerts.push({i,kind:'noCharger'});}
  const delivered=r.power>0?stored:0, grid=r.power>0?input:0, time=r.power>0&&stored>1e-8?input/r.power*60+r.overhead:0, price=grid*r.rate;
  energy+=delivered;charged+=grid;cost+=price;minutes+=time;
  return {...r,departure,arrival,after:energy/s.battery*100,grid,time,price};
 });return {result,distance,energyUsed,charged,cost,drive,minutes,stopped,alerts,final:stopped?null:energy/s.battery*100};
}
function charge(s,rows){
 if(s.target<s.start)throw Error('target');
 const power=Math.min(s.carPower,s.chargerPower,s.available), required=s.battery*(s.target-s.start)/100/(s.efficiency/100);
 let remaining=required, elapsed=0;
 const result=rows.map((r,i)=>{const a={...r,i,from:elapsed,allocation:0};elapsed+=r.hours;return a});
 if(elapsed>24+1e-8)throw Error('hours');
 const priority=[...result].sort((a,b)=>a.rate-b.rate||a.i-b.i);
 for(const r of priority){r.allocation=Math.min(remaining,r.hours*power);remaining=Math.max(0,remaining-r.allocation)}
 let cost=0, time=0, baseline=0, immediate=required;
 for(const r of result){r.duration=r.allocation/power;r.cost=r.allocation*r.rate;cost+=r.cost;time+=r.duration;let a=Math.min(immediate,r.hours*power);baseline+=a*r.rate;immediate-=a}
 const delivered=required-remaining, final=s.start+delivered*(s.efficiency/100)/s.battery*100;
 return {result,power,required,delivered,remaining,cost,time,baseline,final,elapsed}
}
const api={garage,route,charge};if(typeof module!=='undefined')module.exports=api;else root.EVEngine=api
})(typeof window!=='undefined'?window:globalThis);
