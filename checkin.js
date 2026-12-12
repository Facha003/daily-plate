'use strict';
function checkSummary(entry={}){
 return [entry.weight&&entry.weight+' kg',entry.waist&&entry.waist+' cm waist'].filter(Boolean).join(' · ')
}
function waistDay(k){
 return stats(monday(k)).days.find(d=>d.waist)?.k
}
function checkin(k){
 const summary=checkSummary(state.entries[k]);
 const hint=waistDay(k)?'Morning weight':'Morning weight · Weekly waist';
 return `<button class="panel dailycheck" data-a="entry:${k}"><span class="diaryIcon">${svg('Scale',21)}</span><span class="grow"><b>${summary?'Your measurements':'Quick check-in'} · ${fmt(k)}</b><span class="small">${summary||hint}</span></span>${svg('ChevronRight',18)}</button>`
}
function openEntry(k){
 const entry=state.entries[k]||{},saved=checkSummary(entry),measured=waistDay(k);
 const showWaist=!measured||entry.waist;
 const field=(n,t,u)=>`<label>${t}<span class="control"><input name="${n}" inputmode="decimal" autocomplete="off" placeholder="—" value="${esc(entry[n]??'')}" maxlength="6" aria-label="${t} in ${u}">${u}</span></label>`;
 modal('Check-in · '+fmt(k,{weekday:'short',day:'numeric',month:'short'}),`<form id="diary" class="checkForm" data-date="${k}">
 <p class="small">Weigh yourself after the bathroom, before breakfast.</p>
 <div class="measure">${field('weight','Morning weight','kg')}${showWaist?field('waist','Weekly waist','cm'):''}</div>
 <p class="small">${showWaist?'Measure your waist at the same spot once a week.':svg('CircleCheck',16)+' Waist recorded on '+fmt(measured)+'. Edit it in Progress.'}</p>
 <div class="warn" role="alert"></div></form>
 ${saved?textbtn('Remove measurements for '+fmt(k),'delete:'+k):''}`,
 `<button class="btn" type="submit" form="diary">${svg('Check',18)} ${saved?'Update':'Save'} check-in</button>`)
}
function saveEntry(f,data){
 const k=f.dataset.date,entry={...state.entries[k]},fail=msg=>f.querySelector('.warn').textContent=msg;
 for(const t of ['weight','waist']){
  if(!data.has(t))continue;
  const val=data.get(t).trim().replace(',','.');
  if(!val){delete entry[t];continue}
  if(!/^\d{1,3}(\.\d{1,2})?$/.test(val)||Number(val)<=0)return fail('Enter a positive number in '+(t==='weight'?'kg.':'cm.'));
  entry[t]=Number(val)
 }
 if(!checkSummary(entry))return fail(data.has('waist')?'Enter your weight or waist measurement.':'Enter your weight.');
 state.entries[k]=entry;save();closeSheet();render();
 if(persistent)notify('Check-in saved')
}
function removeMeasurements(k){
 // Keep any information saved by earlier app versions outside the current form.
 const old=state.entries[k],remaining={...old};
 delete remaining.weight;delete remaining.waist;
 if(Object.keys(remaining).length)state.entries[k]=remaining;else delete state.entries[k];
 save();closeSheet();render();
 notify('Measurements removed',()=>{state.entries[k]=old;save();render()})
}
function historyDay({k,...entry}){
 const saved=checkSummary(entry);
 return `<div class="historyDay"><button class="item" data-a="entry:${k}"><span class="grow"><b>${dayName(k).slice(0,3)} ${fmt(k)}</b>${saved?`<span class="meta">${saved}</span>`:''}</span>${svg(saved?'ChevronRight':'Plus',18)}</button></div>`
}
function reviewAdvice(){
 return `<section class="panel rules"><h2>Review your progress</h2>
 <p>Compare 2–3 typical weeks. Check for meals out or missing logs before changing portions.</p>
 <p><b>Waist shrinking and energy okay?</b> Keep your portions steady even if weight barely moves.</p>
 <p><b>Weight and waist flat?</b> Check what you actually ate against the plan. A scale trend alone can’t tell you how many calories you need.</p>
 <p><b>Low energy or rapid weight loss?</b> Review food and sleep before cutting further. If fatigue lasts weeks or disrupts daily life, contact your GP.</p></section>`
}
