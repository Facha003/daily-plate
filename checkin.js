'use strict';
function checkSummary(entry={}){
 return [entry.weight&&entry.weight+' kg',entry.waist&&entry.waist+' cm',entry.sleep!=null&&entry.sleep+' h sleep',entry.energy&&entry.energy+'/5 energy'].filter(Boolean).join(' · ')
}
function checkin(k){
 const entry=state.entries[k]||{},summary=checkSummary(entry);
 return `<button class="panel dailycheck" data-a="entry:${k}"><span class="diaryIcon">${svg('NotebookPen',21)}</span><span class="grow"><b>${summary||entry.note?'Your check-in':'Quick check-in'} · ${fmt(k)}</b><span class="small">${summary||(entry.note?'Edit your note':'Sleep, energy, measurements & notes')}</span></span>${svg('ChevronRight',18)}</button>`
}
function openEntry(k){
 const entry=state.entries[k]||{},saved=checkSummary(entry)||entry.note;
 const field=(n,t,u)=>`<label>${t}<span class="control"><input name="${n}" inputmode="decimal" autocomplete="off" placeholder="—" value="${esc(entry[n]??'')}" maxlength="6" aria-label="${t} in ${u}">${u}</span></label>`;
 modal('Check-in · '+fmt(k,{weekday:'short',day:'numeric',month:'short'}),`<form id="diary" class="checkForm" data-date="${k}">
 <p class="small">Fill in whatever you want to remember.</p>
 <div class="measure night">${field('sleep','Last night’s sleep','h')}<div class="small">Use hours, for example 7.5 for 7½ hours.</div></div>
 <div class="row"><b>Energy today</b><button class="textbtn" type="button" data-a="clearEnergy">Clear</button></div>
 <div class="energyRate" role="radiogroup" aria-label="Energy today">${[1,2,3,4,5].map((n,i)=>`<label><input type="radio" name="energy" value="${n}" aria-label="${n} out of 5" ${entry.energy===n?'checked':''}><span>${n}</span></label>`).join('')}</div>
 <div class="row meta"><span>Drained</span><span>Full of energy</span></div>
 <div class="measure">${field('weight','Weight','kg')}${field('waist','Waist','cm')}</div>
 <p class="small">Weigh before breakfast, after the bathroom. Measure waist at the same spot once a week.</p>
 <label class="field">Notes<textarea name="note" rows="3" maxlength="600" placeholder="Ate out, felt hungry after lunch…">${esc(entry.note)}</textarea></label>
 <p class="small">Notes don’t add nutrients to your log. Leave a meal unchecked if you ate something else.</p>
 <div class="warn" role="alert"></div></form>
 ${saved?textbtn('Remove this check-in','delete:'+k):''}`,
 `<button class="btn" type="submit" form="diary">${svg('Check',18)} ${saved?'Update':'Save'} check-in</button>`)
}
function saveEntry(f,data){
 const k=f.dataset.date,entry={...state.entries[k]},fail=msg=>f.querySelector('.warn').textContent=msg;
 for(const t of ['weight','waist','sleep']){
  const val=data.get(t).trim().replace(',','.');
  if(!val){delete entry[t];continue}
  if(!/^\d{1,3}(\.\d{1,2})?$/.test(val)||(t==='sleep'?Number(val)>24:Number(val)<=0))return fail(t==='sleep'?'Enter sleep from 0 to 24 hours.':'Enter a positive number in kg or cm.');
  entry[t]=Number(val)
 }
 if(data.has('energy'))entry.energy=Number(data.get('energy'));else delete entry.energy;
 const note=data.get('note').trim();
 if(note)entry.note=note;else delete entry.note;
 if(!checkSummary(entry)&&!note)return fail('Enter one value or a note to save.');
 state.entries[k]=entry;save();closeSheet();render();
 if(persistent)notify('Check-in saved')
}
function weekDiary(st){
 const mean=(k,unit,ic,title)=>{
  const values=st.days.map(d=>d[k]).filter(Number.isFinite),n=values.length;
  return `<div><span>${svg(ic,16)} ${title}</span><strong>${n?(values.reduce((a,b)=>a+b,0)/n).toFixed(1)+unit:'—'}</strong><span>${n} ${n===1?'entry':'entries'}</span></div>`
 };
 const logs=st.days.flatMap(({k})=>day(k).filter(m=>m.done));
 return `<section class="panel wellbeing"><div class="row"><h2>Sleep & energy</h2><span class="small">Weekly averages</span></div>
 <div class="weekMean">${mean('sleep',' h','Moon','Sleep')}${mean('energy',' / 5','Sun','Energy')}</div>
 <p class="small">${logs.length} of 28 planned meals logged. A blank means unknown. Only days with an entry count towards each average.</p></section>`
}
function historyDay({k,...entry}){
 const feelings=day(k).filter(m=>m.done&&feelingText(state.dates[k]?.[m.i]));
 const saved=checkSummary(entry);
 return `<div class="historyDay"><button class="item" data-a="entry:${k}"><span class="grow"><b>${dayName(k).slice(0,3)} ${fmt(k)}</b>${saved?`<span class="meta">${saved}</span>`:''}${entry.note?`<span class="dayNote">${esc(entry.note)}</span>`:''}</span>${svg(saved||entry.note?'ChevronRight':'Plus',18)}</button>
 ${feelings.map(m=>`<button class="historyMeal" data-a="reviewMeal:${k}:${m.i}">${im(m.id,'thumb')}<span class="grow">${m.name}<span class="meta">${feelingText(state.dates[k][m.i])}</span></span>${svg('ChevronRight',15)}</button>`).join('')}</div>`
}
function reviewAdvice(){
 return `<section class="panel rules"><h2>Review your progress</h2>
 <p>Compare 2–3 typical weeks. Check for meals out, missing logs or unusual sleep before changing portions.</p>
 <p><b>Waist shrinking and energy okay?</b> Keep your portions steady even if weight barely moves.</p>
 <p><b>Weight and waist flat?</b> Check what you actually ate against the plan. A scale trend alone can’t tell you how many calories you need.</p>
 <p><b>Low energy or rapid weight loss?</b> Review food and sleep before cutting further. If fatigue lasts weeks or disrupts daily life, contact your GP.</p></section>`
}
