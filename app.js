'use strict';
const $=selector=>document.querySelector(selector), page=$('#page'),sheet=$('#sheet');
const ns='dailyplate.v1', defaults=()=>({dates:{},basket:{},lifts:{},routines:{},singleWeeks:{},prices:{},budget:{},likes:[],entries:{},times:['08:00','12:30','16:00','19:00'],dairy:'yog',lowSun:false});
let state=defaults(),persistent=true;
try {Object.assign(state,JSON.parse(localStorage.getItem(ns)||'{}'));localStorage.setItem(ns,JSON.stringify(state))}catch{persistent=false}
const save=()=>{try{localStorage.setItem(ns,JSON.stringify(state)); persistent=true}catch{persistent=false;notify("Storage is blocked. Changes only last while this tab is open.")}};
const pad=n=>String(n).padStart(2,'0'), key=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const date=k=>new Date(k+'T12:00:00'), shift=(k,n)=>{let d=date(k);d.setDate(d.getDate()+n);return key(d)},dow=k=>(date(k).getDay()+6)%7, monday=k=>shift(k,-dow(k));
const clock=()=>new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',hour12:false}), now=()=>key(new Date());
const fmt=(k,params={day:'numeric',month:'short'})=>date(k).toLocaleDateString('en-GB',params),dayName=k=>fmt(k,{weekday:'long'}),weekName=k=>fmt(k)+' – '+fmt(shift(k,6));
let today=now(),sel=today,shoppingWeek=monday(sel), progressWeek=monday(sel),view='home',category='All',search='',hideBought=false,selecting=null,recipeCtx=null,timer,undoAction;
const num=x=>Math.round(x).toLocaleString('en-GB'), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const svg=(n,w=20)=>`<svg class="ico" aria-hidden="true" width="${w}" height="${w}" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" fill="none" viewBox="0 0 24 24">${VECTORS[n]||''}</svg>`;
const icon=(n,a,label,add='')=>`<button class="icon ${add}" data-a="${a}" aria-label="${esc(label)}" title="${esc(label)}">${svg(n)}</button>`;
const btn=(txt,a,n='',cls='')=>`<button type="button" data-a="${a}" class="btn ${cls}">${n?svg(n,18):''}${txt}</button>`;
const textbtn=(txt,a,n='')=>`<button data-a="${a}" class="textbtn">${n?svg(n,17):''}${txt}</button>`;
const tick=done=>`<span class="tick ${done?'marked':''}">${svg('Check',16)}</span>`;
const im=(id,cls='',lazy=false)=>`<img class="${cls}" src="./images/${id==='s3'?'s2':id}.webp" alt="" ${lazy?'loading="lazy"':''}>`;
const ids=Object.keys(DATA.r), slots=['Breakfast','Lunch','Snack','Dinner'];
const types=id=>({b:'Breakfast',s:'Snack',l:'Lunch',d:'Dinner',q:'No cook'})[id[0]];
const title=id=>DATA.meals[id][0], names={...DATA.names,thigh:'Chicken thighs, skinless',bean:'Black beans, drained',pepper:'Red bell pepper',yog:'Lactose-free Greek yoghurt',skyr:'Q Skyr Naturell',egg:'Eggs',cream:'Lactose-free cream, 18%',milk:'Lactose-free milk, 0.5%',bun:'Burger buns',oil:'Rapeseed oil',choc:'Dairy-free dark chocolate',wrap:'Wholewheat tortillas',beef:'Lean beef mince, 4.5%',steak:'Sirloin steak',shrimp:'Prawns, cooked & peeled',rice:'Brown rice, dry',pasta:'Wholewheat pasta, dry',berry:'Raspberries',nut:'Almonds'};

function grams(k,g){if(k==='egg')return `${g/55} ${g===55?'egg':'eggs'}`;if(k==='milk'||k==='milk1')return g>=1000?`${g/1000} L`:`${g} ml`;if(k==='kiwi')return `${g/80} (${g} g)`;if(k==='wrap'||k==='bun')return `${g/(k==='wrap'?40:70)} × ${k==='wrap'?40:70} g`;return g>=1000?`${g/1000} kg`:`${g} g`}
const label=k=>names[k][0].toUpperCase()+names[k].slice(1);
const norsk={
 thigh:'Lårfilet av kylling, uten skinn',beef:'Karbonadedeig av storfe',steak:'Ytrefilet av storfe',salmon:'Laksefilet',cod:'Torskefilet',shrimp:'Pillede reker, kokte',egg:'Egg',
 yog:'Laktosefri yoghurt, gresk type naturell',skyr:'Q Skyr Naturell',milk:'Laktosefri lettmelk 0,5 % med D-vitamin',cream:'Laktosefri matfløte 18 %',
 rice:'Fullkornsris (naturris)',oats:'Havregryn',pasta:'Fullkornspasta',wrap:'Fullkornstortilla',bun:'Hamburgerbrød',corn:'Cornflakes',
 nut:'Mandler',choc:'Melkefri mørk sjokolade 70 %',berry:'Bringebær',banana:'Bananer',kiwi:'Kiwi',potato:'Poteter',broccoli:'Brokkoli',cucumber:'Agurk',carrot:'Gulrøtter',pepper:'Rød paprika',cabbage:'Hodekål',onion:'Vårløk',garlic:'Hvitløk',bean:'Svarte bønner, avrent',
 lemon:'Sitronsaft',oil:'Rapsolje',soy:'Soyasaus',salsa:'Salsa',ketchup:'Ketchup',honey:'Honning',
 extra0:'Røkt paprikapulver',extra1:'Sort pepper',extra2:'Kajennepepper',extra3:'Chiliflak',extra4:'Kanel',extra5:'Salt med jod',extra6:'Espresso (valgfritt)'
};
const ingredientName=(k,en,shop=false)=>{
 const nb=norsk[k];
 if(!nb||en.toLowerCase()===nb.toLowerCase())return esc(en);
 const local='<span lang="nb">'+esc(nb)+'</span>';
 return (shop?local:esc(en))+'<span class="meta translation">'+(shop?esc(en):local)+'</span>';
};
const searchKey=s=>s.toLowerCase().trim().replaceAll('ø','o').replaceAll('æ','ae').normalize('NFD').replace(/[\u0300-\u036f]/g,'');

// One ingredient row retains its recipe role even when two swaps use the same food.
Object.assign(norsk,{breast:'Kyllingfilet uten skinn',spinach:'Fryst spinat',bread:'Grovt brød',white:'Jasminris',blue:'Blåbær',olive:'Olivenolje',milk1:'Laktosefri lettmelk 1 %'});
const short={thigh:'chicken thigh',breast:'chicken breast',beef:'lean minced beef',steak:'sirloin steak',salmon:'salmon',yog:'yoghurt',skyr:'Skyr',oil:'rapeseed oil',olive:'olive oil',milk:'milk',milk1:'1% milk',carrot:'carrot',cabbage:'cabbage',rice:'brown rice',white:'jasmine rice',pasta:'wholewheat pasta',blue:'blueberries',bread:'wholegrain bread',spinach:'spinach',wrap:'tortillas',bun:'burger bun',pepper:'red pepper',nut:'almonds',egg:'eggs'};
const word=k=>short[k]||DATA.names[k]||label(k);
const choices={
 thigh:['breast'],rice:['white','pasta'],pasta:['rice','white'],yog:['skyr'],milk:['milk1'],spinach:['cabbage','carrot'],
 carrot:['cabbage','pepper'],cucumber:['carrot','pepper'],cabbage:['carrot','cucumber'],pepper:['carrot','cabbage'],
 berry:['blue','banana'],kiwi:['banana','blue'],nut:['oats','choc'],choc:['nut','honey'],banana:['kiwi','berry'],
 oats:['corn'],corn:['oats'],wrap:['bun','bread'],bun:['wrap','bread'],potato:['rice','pasta'],
 oil:['olive'],honey:['none'],onion:['garlic','none'],garlic:['onion','none'],lemon:['none'],soy:['lemon','none'],ketchup:['salsa','none'],salsa:['ketchup','none'],
 salmon:['thigh','breast'],beef:['breast'],egg:['yog']
};
function options(id,k){
 if(k==='beef'&&id==='d6')return ['steak','thigh','breast'];
 if(k==='egg'&&id==='l7')return ['none'];
 if(k==='egg'&&id==='b3')return ['yog'];
 if(k==='oats'&&id==='b3')return ['bread'];
 if(k==='banana'&&id==='b3')return ['yog'];
 if(k==='banana'&&(id==='b2'||id==='quick'))return ['berry','blue'];
 if(k==='cabbage'&&id==='d6')return ['carrot','pepper'];
 if(k==='rice'&&id==='l7')return ['white'];
 return choices[k]||[];
}
function portion(from,to,g){
 if(to===from)return g;
 if(to==='none')return 0;
 if(to==='kiwi')return 80;
 if(to==='bun')return 70;
 if(to==='wrap')return 80;
 if(to==='bread')return from==='oats'?90:80;
 if(from==='potato')return Math.round(g*.22/5)*5;
 if(from==='garlic'&&to==='onion')return 20;
 if(from==='onion'&&to==='garlic')return 5;
 if(from==='beef'&&to==='steak')return 175;
 if(from==='egg'&&to==='yog')return 150;
 if(from==='choc'&&to==='honey')return 10;
 if(from==='nut'&&to==='oats')return 25;
 return g
}
const validTime=t=>typeof t==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(t);
const validDate=k=>typeof k==='string'&&/^\d{4}-\d\d-\d\d$/.test(k)&&key(date(k))===k;
const baseRates=DATA.prices, rateUnit=k=>k==='kiwi'||k==='egg'?'each':k.startsWith('milk')?'L':'kg';
const unitCost=(k,g)=>(state.prices?.[k]??baseRates[k]??0)*g/(k==='egg'?55:k==='kiwi'?80:1000);
const cost=q=>Object.entries(q).reduce((p,[k,g])=>p+unitCost(k,g),0);
const money=n=>Math.round(n).toLocaleString('en-GB')+' kr';
const signed=(x,d='')=>(Math.round(x)>0?'+':'')+Math.round(x)+d;
const addQty=(out,q)=>{for(const [k,g]of Object.entries(q))out[k]=(out[k]||0)+g;return out};
function calculate(q){const v=[0,0,0,0,0];for(let [k,g]of Object.entries(q))DATA.db[k].forEach((a,j)=>v[j]+=a*g/100);return v}
function choiceMap(id,dairy,custom={},fixed=false,budget=state.budget||{}){
 let map={};
 for(let k of Object.keys(DATA.r[id])){
  let to=k;
  if(!fixed&&k==='yog'&&dairy==='skyr')to='skyr';
  if(!fixed&&budget[k]&&options(id,k).includes(budget[k]))to=budget[k];
  if(custom[k]===k||options(id,k).includes(custom[k]))to=custom[k];
  map[k]=to;
 }
 return map
}
function buildMeal(id,dairy=state.dairy,swaps={},locked=false,old=false,budget){
 const map=choiceMap(id,dairy,swaps,locked,budget),q={};
 if(old){Object.assign(q,DATA.legacy[id]);if(dairy==='skyr'&&q.yog){q.skyr=q.yog;delete q.yog}}
 else for(let [k,g]of Object.entries(DATA.r[id]))if(map[k]!=='none')addQty(q,{[map[k]]:portion(k,map[k],g)});
 let name=old?DATA.origMethods[id][0]:title(id);
 if(!old){
  if(map.salmon&&map.salmon!=='salmon')name=name.replace(/salmon/i,'chicken');
  if(map.beef==='steak')name='Garlic steak and fries';
  if(map.beef==='thigh'||map.beef==='breast')name=id==='d6'?'Garlic chicken and fries':'Chicken burger and fries';
  if(map.kiwi&&map.kiwi!=='kiwi')name=name.replace(/kiwi/i,m=>m==='Kiwi'?(map.kiwi==='banana'?'Banana':'Blueberry'):map.kiwi);
  if(id==='b1'&&map.berry!=='berry')name=name.replace('Raspberry',map.berry==='blue'?'Blueberry':'Banana');
  if(id==='s1'&&map.egg!=='egg')name=name.replace('eggs','yoghurt');
  if(id==='l7'&&map.egg==='none')name='Chicken fried rice';
  if(map.oats==='corn')name=id==='b2'?'Chocolate fruit cereal':'Fruit crunch bowl';
  if(id==='b3'&&map.oats==='bread')name='Fruit toast and yoghurt';
  if(id==='b3'&&map.banana!=='banana'&&map.oats!=='bread')name='Yoghurt oat pancakes';
  if(id==='b2'&&map.banana!=='banana')name='Berry breakfast bowl';
  if(map.nut&&map.nut!=='nut')name=name.replace('almond',map.nut==='oats'?'oat':'chocolate');
  if(id==='l6'&&map.corn==='oats')name='Crispy oat chicken burger';
  if(map.choc&&map.choc!=='choc')name=name.replace('Chocolate',map.choc==='honey'?'Honey':'Almond');
  if(map.pasta&&map.pasta!=='pasta')name=name.replace('pasta','rice');
  if(map.rice==='pasta')name=name.replace('rice','pasta');
  if(map.potato&&map.potato!=='potato')name=id==='d7'?'Loaded chicken bowl':name.replace(/fries|wedges|potatoes/,map.potato==='rice'?'rice':'pasta');
  if(map.bun&&map.bun!=='bun')name=name.replace('burger',map.bun==='wrap'?'wrap':'sandwich');
  if(map.wrap&&map.wrap!=='wrap')name='Toasted chicken sandwich';
  if(id==='d5'&&map.honey==='none')name=name.replace('Honey chilli','Chilli');
  if(id==='d1'&&(map.soy!=='soy'||map.honey==='none'))name=name.replace('Teriyaki','Roasted');
  if(id==='quick'&&map.banana!=='banana')name=name.replace('Banana','Berry');
  if(map.garlic==='none'||map.garlic==='onion')name=name.replace(/garlic /i,'');
  if(map.lemon==='none')name=name.replace('Lemon ','');
  name=name[0].toUpperCase()+name.slice(1);
 }
 return {id,dairy,map,q,old,name,v:calculate(q),price:cost(q)}
}
function amounts(id,dairy){return buildMeal(id,dairy).q}
function metrics(id,dairy){return buildMeal(id,dairy).v}
function day(k,budget){return DATA.week[dow(k)].map((base,i)=>{
 let item=state.dates[k]?.[i]||{},id=item.id||base;
 let old=!!(item.done&&!item.swaps);
 return {...buildMeal(id,item.dairy||state.dairy,item.swaps,!!item.done,old,budget),base,i,done:!!item.done,custom:item.swaps||{}}
})}
// Repeat three weekly sessions. A saved date can override its week without changing the template.
const firstMonday='2026-12-14',defaultSplit=[0,2,4],splitSets={A:14,B:18,C:16};
const isSplit=x=>Array.isArray(x)&&x.length===3&&new Set(x).size===3&&x.every(d=>Number.isInteger(d)&&d>=0&&d<7);
const shortDay=k=>fmt(k,{weekday:'short'});
function splitRule(k){
 const w=monday(k),once=state.singleWeeks?.[w];
 if(isSplit(once))return once;
 const latest=Object.keys(state.routines||{}).filter(d=>d<=k).sort().pop();
 if(latest)return state.routines[latest];
 // Respect a start date explicitly set in earlier versions.
 if(validDate(state.start))return state.start;
 return k>=firstMonday?defaultSplit:null
}
function splitSession(k){
 const rule=splitRule(k);
 if(isSplit(rule))return 'ABC'[rule.indexOf(dow(k))]||'';
 if(!validDate(rule)||k<rule)return '';
 const elapsed=Math.round((date(k)-date(rule))/86400000);
 return elapsed%2?'':'ABC'[(elapsed/2)%3]
}
function training(k){
 const entry=state.lifts?.[k]||{},slot=splitSession(k);
 const lift=entry.done|| (entry.lift??!!slot);
 const session=lift?(entry.session||slot):'';
 const mode=entry.mode||'toast',q=!lift||mode==='meal'?{}:mode==='fruit'?{banana:100}:mode==='plain'?{banana:100,bread:50}:DATA.fuel;
 return {lift,session,mode,time:entry.time||'',done:!!entry.done,q,v:calculate(q),price:cost(q)}
}
const sessionLabel=t=>t.session?'Full body '+t.session:'Training';
function nextSession(k){
 for(let j=1;j<=14;j++){
  const d=shift(k,j),t=training(d);
  if(t.lift)return 'Next · '+shortDay(d)+(t.session?' '+t.session:'')
 }
 return 'Training instead?'
}
function scheduleWeek(){
 const k=view==='shop'?shoppingWeek:view==='progress'?progressWeek:sel;
 return monday(k<firstMonday&&!splitRule(k)?firstMonday:k)
}
function weekTemplate(w){
 const rule=splitRule(w);
 if(isSplit(rule))return rule;
 const days=Array.from({length:7},(_,i)=>splitSession(shift(w,i)));
 const picks=['A','B','C'].map(letter=>days.indexOf(letter));
 return isSplit(picks)?picks:defaultSplit
}
function protectEditedWeeks(w,singleWeeks){
 // Keep other weeks with explicit time or food choices on the template those choices came from.
 for(const k of Object.keys(state.lifts)){
  const future=monday(k);
  if(future<=w||singleWeeks[future]||state.routines?.[future])continue;
  const previous=splitRule(future);
  if(isSplit(previous))singleWeeks[future]=[...previous]
 }
}
function trainingEditor(){
 const w=scheduleWeek(),week=weekTemplate(w),alt=validDate(splitRule(w));
 modal('Training days',`<form id="trainingWeek">
  <div class="splitIntro"><span class="tag">${weekName(w)}</span><h2>Full body · 3 days</h2><p class="small">48 sets per week · 3 min rest between sets</p></div>
  ${alt?'<p class="small">Saving a weekly plan replaces the every-other-day pattern for the weeks you choose.</p>':''}
  ${week.map((d,i)=>{
    const letter='ABC'[i];
    return `<label class="splitSelect"><span class="sessionBadge">${letter}</span><span><b>Day ${letter}</b><small>${splitSets[letter]} sets</small></span><select name="slot${i}" aria-label="Day ${letter} weekday">${Array.from({length:7},(_,j)=>`<option value="${j}" ${j===d?'selected':''}>${dayName(shift(w,j))}</option>`).join('')}</select></label>`
  }).join('')}
  <label class="field">Apply to<select name="scope"><option value="once">This week only</option><option value="repeat">Every week from ${fmt(w)}</option></select></label>
  <p class="small">Snacks and groceries follow training days. Saved food logs stay on their dates. Other weeks you edited separately keep their own schedule.</p>
  <div class="warn" role="alert"></div>
  <button type="submit" class="btn full">Save training days</button></form>`)
}
function setTrainingWeek(f,data){
 const w=scheduleWeek(),days=[0,1,2].map(i=>Number(data.get('slot'+i))),repeat=data.get('scope')==='repeat';
 const fail=message=>{f.querySelector('.warn').textContent=message;return true};
 if(!isSplit(days))return fail('Choose a different weekday for A, B and C.');
 const old=weekTemplate(w),keys=Array.from({length:7},(_,j)=>shift(w,j));
 const before={routines:state.routines,singleWeeks:state.singleWeeks,lifts:state.lifts};
 const routines={...state.routines},singleWeeks={...state.singleWeeks},lifts={...state.lifts};
 // Move a saved time and snack with a rescheduled session, but never move a logged snack.
 const moving=[];
 for(let i=0;i<3;i++){
  if(old[i]===days[i])continue;
  const src=keys[old[i]],dest=keys[days[i]],entry=state.lifts[src];
  if(entry?.done||state.lifts[dest]?.done)return fail('Keep logged snacks on their dates. To change that session, edit its food log first.');
  if(!old.includes(days[i])&&state.lifts[dest]?.lift)return fail('There’s a separate workout on '+dayName(dest)+'. Pick another day or set that date to Rest first.');
  if(entry?.lift)moving.push([dest,{...entry,session:'ABC'[i]}]);
  delete lifts[src];delete lifts[dest]
 }
 for(const [k,t] of moving)lifts[k]=t;
 if(repeat){protectEditedWeeks(w,singleWeeks);routines[w]=days;delete singleWeeks[w]}else singleWeeks[w]=days;
 // Any alternate rule anchored mid-week must not split a newly chosen recurring week.
 if(repeat)for(const k of keys.slice(1))delete routines[k];
 Object.assign(state,{routines,singleWeeks,lifts});save();closeSheet();render();
 notify(repeat?'Weekly training days saved':'Training days saved for '+weekName(w),()=>{Object.assign(state,before);save();render()});
 return true
}
function restoreSchedule(a,v){
 for(const [k,rule] of Object.entries(v.routines||{})){
  if(!validDate(k))continue;
  if((dow(k)===0&&isSplit(rule))||rule===k)a.routines[k]=rule
 }
 for(const [k,days] of Object.entries(v.singleWeeks||{}))if(validDate(k)&&dow(k)===0&&isSplit(days))a.singleWeeks[k]=days
}


function planned(k,budget){return [...day(k,budget),training(k)]}
function weekTotals(w,budget){
 let qty={},costs=0,days=[];
 for(let j=0;j<7;j++){const d=planned(shift(w,j),budget);days.push(d);d.forEach(m=>{addQty(qty,m.q);costs+=m.price})}
 return {qty,costs,days}
}
function saveLift(k,updates){
 state.lifts??={};state.lifts[k]={...state.lifts[k],...updates};save();closeSheet();render()
}
function fuelTime(t){if(!t)return 'Set time';const h=Number(t.slice(0,2));return pad((h+23)%24)+t.slice(2)+(h===0?' · day before':'')}
const mealCueTime=t=>pad((Number(t.slice(0,2))+22)%24)+t.slice(2)+(Number(t.slice(0,2))<2?' · day before':'');
const fuelName=t=>({toast:'Banana & honey toast',plain:'Banana & toast',fruit:'Banana',meal:'Use a planned meal'})[t.mode];
function trainingRow(k){
 const t=training(k);
 if(!t.lift)return `<button class="liftCard rest" data-a="lift">${svg('Moon',19)}<span class="grow">Rest day</span><span class="muted">${nextSession(k)}</span>${svg('ChevronRight',17)}</button>`;
 return `<div class="liftCard"><button class="grow line" data-a="lift">${t.mode==='meal'?svg('Dumbbell',25):im('fuel','fuelPic')}<span class="grow"><span class="tag">${sessionLabel(t)}${t.time?' '+t.time:''} · ${t.time?(t.mode==='meal'?'Meal '+mealCueTime(t.time):'Eat '+fuelTime(t.time)):'Set time'}</span><b>${fuelName(t)}</b><span class="meta">${t.mode==='meal'?'Eat 2–3 hours before lifting':num(t.v[2])+' g carbs · '+num(t.v[0])+' kcal · '+money(t.price)}</span></span>${svg('ChevronRight',17)}</button>${t.mode!=='meal'?`<button aria-pressed="${t.done}" aria-label="${t.done?'Uncheck':'Log'} pre-workout food" class="check" data-a="logfuel">${tick(t.done)}</button>`:''}</div>`
}
function liftSheet(lift=training(sel).lift){
 const t=training(sel),mode=t.mode,session=t.session||splitSession(sel);
 modal('Workout · '+fmt(sel),`<div class="sessionTop"><div><h2>${lift?(session?'Full body '+session:'Training day'):'Rest day'}</h2><span class="small">${lift&&session?splitSets[session]+' sets · 3 min rest':dayName(sel)}</span></div>${textbtn('Edit training days','trainingDays','CalendarDays')}</div><form id="workout">
 <div class="line">${btn('Lift','lift:yes','Dumbbell',lift?'':'ghost')}${btn('Rest','lift:no','Moon',lift?'ghost':'')}</div>
 <input type="hidden" name="lift" value="${lift?'yes':'no'}">
 ${lift?`<label class="field">When will you lift? <input type="time" name="clock" value="${t.time}"></label>
 <p class="hint" id="eatAt">${cue(t.time,mode)}</p>
 <label class="field">Pre-workout food<select name="mode">${['toast','plain','fruit','meal'].map(v=>`<option value="${v}" ${v===mode?'selected':''}>${fuelName({mode:v})}</option>`).join('')}</select></label>
 <div id="fuelDetail">${fuelDetail(mode)}</div><p class="small space">${session?"Your time and food apply to this date only.":"This adds a single session. Use Edit training days to move a workout."}</p><details class="alternateRule"><summary>Other schedules</summary><label class="repeat"><input type="checkbox" name="repeat"> Start every other day from ${fmt(sel)}</label><p class="small">This replaces the weekly pattern from this date. Later schedule changes and food logs are kept.</p></details>`:`<p class="hint space">Keep the four meals. No extra workout snack on ${fmt(sel)}. Use Edit training days to move a session.</p>`}
 <button class="btn full space" type="submit">Save day</button>
 </form><h3>For an hour of lifting</h3><p>Choose a regular meal with carbs and protein 2–3 hours beforehand, or a smaller snack about an hour before. If you have just eaten, choose the planned meal. Drink water and have your next meal after lifting.</p><p class="small">${t.done?'Changing the food or switching to rest clears the snack log. ':''}<a href="${DATA.refs.lift}" target="_blank" rel="noopener">Olympiatoppen · Before training</a></p>`)
}
function cue(t,mode){
 if(mode==='meal')return t?'Aim for a planned meal around <b>'+mealCueTime(t)+'</b>, about two hours before lifting.':'Choose a meal with carbs and protein 2–3 hours before lifting.';
 return t?'Eat around <b>'+fuelTime(t)+'</b> for your '+t+' session.':'Have this about an hour before you lift. You can leave the time open.'
}
function fuelDetail(mode){
 const q=mode==='toast'?DATA.fuel:mode==='plain'?{banana:100,bread:50}:mode==='fruit'?{banana:100}:null;
 return q?`<p>${Object.entries(q).map(([k,g])=>grams(k,g)+' '+word(k)).join(' · ')}</p><p class="small">${num(calculate(q)[2])} g carbs · ${summary(calculate(q))} · ${money(cost(q))}</p><p class="small">Already included in the day’s total and groceries. Try the banana alone if the full snack feels heavy.</p>`:'<p class="small">No extra calories or groceries. Log the meal as usual.</p>'
}


const sum=ms=>[0,1,2,3,4].map(j=>ms.reduce((n,m)=>n+m.v[j],0));
const summary=v=>`${num(v[0])} kcal · ${num(v[1])} g protein`;
const fav=id=>icon('Heart','like:'+id,state.likes.includes(id)?'Remove from favourites':'Save to favourites','heart '+(state.likes.includes(id)?'liked':''));
function focusIndex(ms){let undone=ms.filter(m=>!m.done);if(!undone.length)return -1;if(sel!==today)return undone[0].i;let i=state.times.reduce((n,t,j)=>clock()>=t?j:n,0);return (undone.find(m=>m.i>=i)||undone.at(-1)).i}
function notify(msg,undo){clearTimeout(timer);undoAction=undo;let t=$('#toast');t.innerHTML=esc(msg)+(undo?'<button data-a="undo">Undo</button>':'');t.classList.add('show');timer=setTimeout(()=>{t.classList.remove('show');undoAction=null},4500)}
function changeMeal(k,i,update,msg){let prev=state.dates[k]?.[i];state.dates[k]??={};state.dates[k][i]=update;save();closeSheet();render();notify(msg,()=>{state.dates[k][i]=prev||{};save();render()})}
function toggle(i){
 const m=day(sel)[i];
 changeMeal(sel,i,{id:m.id,done:!m.done,dairy:m.done?null:m.dairy,swaps:m.done?(m.old?{}:m.custom):m.map},m.done?'Meal unchecked':slots[i]+' logged')
}
const pageInfo={home:['Today','CalendarDays'],recipes:['Recipes','BookOpen'],nutrition:['Nutrition','Leaf'],shop:['Shopping','ShoppingBasket'],progress:['Progress','ChartNoAxesCombined']};
function render(){
 $('nav').innerHTML=Object.entries(pageInfo).map(([k,[t,n]])=>`<button data-a="${k}" ${k===view?'class="on" aria-current="page"':''}><span class="navicon">${svg(n)}</span>${t}</button>`).join('');$('.settings').innerHTML=svg('Settings');
 page.innerHTML=(!persistent?'<p class="warn">Local storage is blocked. Changes may be lost on close.</p>':'')+({home:homePage,recipes:recipesPage,nutrition:dailyNutrition,shop:shopPage,progress:progressPage})[view]();
 document.title=pageInfo[view][0]+' · Daily Plate'
}
function goto(v){closeSheet();if(v==='nutrition'){nutWeek=false;microPlan=false;gapsOnly=false;if(view==='shop'&&monday(sel)!==shoppingWeek)sel=shoppingWeek;if(view==='progress'&&monday(sel)!==progressWeek)sel=progressWeek}view=v;if(v==='home')sel=today;if(v==='progress')progressWeek=monday(sel);if(v==='recipes'){category='All';search='';selecting=null}if(v==='shop'){shoppingWeek=monday(sel);hideBought=false}render();window.scrollTo(0,0)}
function calendar(){return `<div class="calendar">${icon('ChevronLeft','dayweek:-7','Previous week','flat')}<div class="days">${Array.from({length:7},(_,i)=>{let k=shift(monday(sel),i);return `<button class="${k===sel?'on ':''}${k===today?'now ':''}${day(k).every(m=>m.done)?'dot':''}" data-a="date:${k}" aria-label="${dayName(k)} ${fmt(k)}" aria-pressed="${k===sel}"><span>${dayName(k).slice(0,3)}</span><b>${date(k).getDate()}</b></button>`}).join('')}</div>${icon('ChevronRight','dayweek:7','Next week','flat')}</div>`}
function hero(m){
 if(!m)return `<section class="complete row"><div><h2>All four meals logged</h2><p>You can still adjust any meal below.</p></div>${svg('CircleCheck',46)}</section>`;
 const {id,v,i}=m;
 return `<section class="hero"><div class="desc"><div class="tag">${sel===today?'Up next · '+slots[i]:slots[i]} · ${state.times[i]}</div><h2><button data-a="meal:${i}">${m.name}</button></h2><div class="meta">${summary(v)}</div><div class="line">${btn('View recipe','meal:'+i,'CookingPot')}${icon('Check','log:'+i,'Log '+slots[i])}</div></div><div class="picture"><button aria-label="View ${esc(m.name)}" data-a="meal:${i}">${im(id)}</button>${fav(id)}</div></section>`
}
function rowMeal(m){let {id,i,v,done}=m;return `<div class="meal ${done?'done':''}"><button data-a="meal:${i}" class="open">${im(id,'thumb')}<div class="grow"><div class="when">${slots[i]} <span>${state.times[i]}</span></div><h3>${m.name}</h3><div class="meta">${summary(v)}</div></div></button><button aria-label="${done?'Uncheck':'Log'} ${slots[i]}" aria-pressed="${done}" class="check" data-a="log:${i}">${tick(done)}</button></div>`}

function nutrition(ms){
 const target=sum([...ms,training(sel)]),done=ms.filter(m=>m.done),ate=sum(training(sel).done?[...done,training(sel)]:done),ratio=j=>Math.min(1,ate[j]/target[j]);
 return `<section class="panel nutrition"><div class="row"><h2>Daily nutrition</h2><span>${done.length} of 4 logged</span></div><div class="summary"><div class="ring"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="43" fill="none" stroke="#ffffff30" stroke-width="9"/><circle cx="50" cy="50" r="43" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${100*(1-ratio(0))}"/></svg>${svg('Flame',33)}</div><div class="energy"><strong>${num(ate[0])}</strong><span class="sub"> / ${num(target[0])} kcal</span><p>Logged</p></div></div><div class="macros">${['Protein','Carbs','Fat'].map((t,i)=>`<div class="macro"><b>${t}</b><div class="track"><i style="width:${ratio(i+1)*100}%"></i></div><span>${num(ate[i+1])} / ${num(target[i+1])} g</span></div>`).join('')}</div><button class="nutJump" data-a="nutrition">View nutrition · ${goalCount(nutritionStats(sel))}/19 goals met ${svg('ChevronRight',16)}</button></section>`
}
function checkin(k){let entry=state.entries[k]||{};return `<section class="panel dailycheck"><div class="row"><h2>${entry.weight?'Check-in saved':'Quick check-in'}</h2>${svg('Scale',22)}</div><p class="statushint">${fmt(k,{weekday:'short',day:'numeric',month:'short'})} · Before breakfast, after the bathroom</p><form class="checkForm" data-date="${k}"><div class="measure">${[['weight','Weight','kg'],['waist','Waist','cm']].map(([n,t,u])=>`<label>${t}<span class="control"><input name="${n}" inputmode="decimal" autocomplete="off" placeholder="—" value="${esc(entry[n]||'')}" maxlength="6" aria-label="${t} in ${u}">${u}</span></label>`).join('')}</div><div class="warn" role="alert"></div><button class="btn full ${entry.weight?'ghost':''}" type="submit">${entry.weight?'Update':'Save'} check-in</button><p class="meta">Weight most mornings. Waist once a week at the same spot.</p></form></section>`}
function plain(a,n,t){return `<button class="plainrow" data-a="${a}">${svg(n)}${t}${svg('ChevronRight',17)}</button>`}
function homePage(){
 let ms=day(sel),idx=focusIndex(ms),dateLabel=sel===today?'Today':sel===shift(today,1)?'Tomorrow':sel===shift(today,-1)?'Yesterday':dayName(sel);
 return `<div class="heading"><div><div class="line"><h1>${dateLabel}</h1>${sel!==today?textbtn('Back to today','home'):''}</div><p class="dim">${fmt(sel,{weekday:'long',day:'numeric',month:'long'})}</p></div>${calendar()}</div><div class="columns dashboard"><div class="col">${hero(ms[idx])}${trainingRow(sel)}<section class="others"><div class="row sectiontitle listtitle"><h2>${idx<0?'Meals':'Other meals'}</h2><span class="counter">${ms.filter(m=>m.done).length} of 4 logged</span></div><div class="meals">${ms.filter(m=>m.i!==idx).map(rowMeal).join('')}</div>${day(shift(sel,1))[0].id==='b2'&&day(shift(sel,1))[0].map.oats==='oats'&&!day(shift(sel,1))[0].done?`<button data-a="overnight" class="quick"><span class="icon">${svg('CookingPot',22)}</span><span class="grow"><b>Prep tonight</b><span class="meta">${day(shift(sel,1))[0].name} · tomorrow</span></span>${svg('ChevronRight')}</button>`:''}<button data-a="fast" class="quick"><span class="icon">${svg('Timer',22)}</span><span class="grow"><b>No time to cook?</b><span class="meta">Swap in a 2-minute fruit bowl</span></span>${svg('ChevronRight')}</button></section></div><div class="col">${nutrition(ms)}${checkin(sel)}<div class="panel shortcuts">${plain("micro","Leaf","Weekly nutrition")}${plain('prep','CookingPot','Prep for the week')}${plain('shop','ShoppingBasket','Weekly shopping list')}${plain('prefs','SlidersHorizontal','Meal times & preferences')}</div></div></div>`
}

const tags=['All','Breakfast','Lunch','Dinner','Snack','No cook','Saved'];
function filtered(){
 let list=ids.filter(id=>(category==='All'||(category==='Saved'?state.likes.includes(id):types(id)===category))&&(!search||searchKey([buildMeal(id).name,...Object.keys(amounts(id)).flatMap(k=>[label(k),norsk[k]])].join(' ')).includes(searchKey(search))));
 return list.map(id=>`<article class="food"><button data-a="recipe:${id}" class="main">${im(id,'',true)}<div class="copy"><span class="tag">${types(id)}</span><h3>${buildMeal(id).name}</h3><span class="meta">${summary(metrics(id))} · ~${money(cost(amounts(id)))}</span></div></button>${fav(id)}</article>`).join('')||`<div class="empty">${category==='Saved'&&!search?'Tap the heart on a recipe to save it.':'No matches. Try a different ingredient.'}</div>`
}
function recipesPage(){return `<div class="heading"><div><h1>${selecting===null?'Recipes':'Swap '+slots[selecting].toLowerCase()}</h1>${selecting!==null?textbtn('Cancel swap','cancel'):''}</div><div class="search">${svg('Search')}<input id="search" type="search" placeholder="Search in English or Norwegian" aria-label="Search meals or ingredients" value="${esc(search)}"></div></div><div class="tabs">${tags.map(t=>`<button class="pill ${category===t?'on':''}" data-a="category:${t}">${t==='Saved'?svg('Heart',16):''}${t}</button>`).join('')}</div><div class="catalog">${filtered()}</div>`}
const groups=[['Meat, seafood & eggs','thigh breast beef steak salmon cod shrimp egg'],['Dairy','yog skyr milk milk1 cream'],['Grains & bread','rice white oats pasta wrap bun bread corn'],['Nuts & chocolate','nut choc'],['Fruit & vegetables','berry blue banana kiwi potato spinach broccoli cucumber carrot pepper cabbage onion garlic bean'],['Sauces & oil','lemon oil soy salsa ketchup honey'],['Seasonings & extras','extras']];
const extras=['Smoked paprika','Black pepper','Cayenne','Chilli flakes','Cinnamon','Iodised salt','Espresso (optional)'];
function groceries(w){
 const list=weekTotals(w).qty;
 return groups.map(([g,v])=>[g,v==='extras'?extras.map((s,i)=>['extra'+i,s,'']):v.split(' ').filter(k=>list[k]).map(k=>[k,label(k),grams(k,list[k])])])
}
function weeks(w){return `<div class="navweeks">${icon('ChevronLeft','week:-7','Previous week')}<b>${weekName(w)}</b>${icon('ChevronRight','week:7','Next week')}</div>`}
function shopPage(){
 let w=shoppingWeek,gs=groceries(w),checked=state.basket[w]||{},all=gs.flatMap(g=>g[1]),ct=all.filter(([k])=>checked[k]).length;
 return `<div class="heading"><div><h1>Shopping list</h1><p class="dim">One week · Norwegian grocery names</p></div>${weeks(w)}</div>${costsCard(w)}<div class="row"><button class="pill ${hideBought?'on':''}" data-a="hide">${hideBought?'Show all':'Hide checked'}</button>${w!==monday(today)?textbtn('This week','thisweek'):''}${textbtn('Reset list','reset','RotateCcw')}</div><div class="row shophead"><div class="grow"><div class="track"><i style="width:${ct/all.length*100}%"></i></div></div><b>${ct} / ${all.length}</b></div>${hideBought&&ct===all.length?'<p class="hint">All items checked for this week.</p>':''}<p class="small shopnote">Look for halal labels on chicken and beef. Check dairy packaging for <b lang="nb">laktosefri</b>. Stock varies by store.</p><div class="shopping">${gs.map(([g,items])=>{let shown=items.filter(([k])=>!hideBought||!checked[k]);return shown.length?`<section class="panel"><h3>${g}</h3>${shown.map(([k,t,amount])=>`<button data-a="bought:${k}" aria-pressed="${!!checked[k]}" class="item ${checked[k]?'done':''}">${tick(checked[k])}<span class="grow">${ingredientName(k,t,true)}</span><strong>${amount}</strong></button>`).join('')}</section>`:''}).join('')}</div><p class="small">Net weights for the selected week. Swaps update the quantities. Allow extra for trimming. Pantry items are a checklist.</p>${textbtn('Prep for the week','prep','ChefHat')}`
}
function stats(w){let days=Array.from({length:7},(_,i)=>({k:shift(w,i),...state.entries[shift(w,i)]})),v=days.map(x=>x.weight).filter(x=>x>0);return {days,count:v.length,avg:v.length>=3?v.reduce((a,b)=>a+b,0)/v.length:null,waist:days.find(x=>x.waist)?.waist||null}}
const diff=(a,b,u)=>a&&b?`${a>b?'+':''}${(a-b).toFixed(2)} ${u}`:'—';
function chart(w){let points=Array.from({length:28},(_,i)=>[i,state.entries[shift(w,i-21)]?.weight]).filter(x=>x[1]);if(points.length<2)return '<p class="small">Your four-week weight trend will appear after two check-ins.</p>';let min=Math.min(...points.map(x=>x[1])),max=Math.max(...points.map(x=>x[1])),coords=points.map(([i,v])=>[12+i*(376/27),90-70*((v-min)/(max-min||1))]);
 return `<svg viewBox="0 0 400 128" role="img" aria-label="Four weeks of logged weight, ${min} to ${max} kilograms">${[20,55,90].map(y=>`<path d="M10 ${y}H390" stroke="#dde6dc"/>`).join('')}<polyline points="${coords.map(p=>p.join(',')).join(' ')}" fill="none" stroke="#458257" stroke-width="2.6"/>${coords.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4.5" fill="#1a5137"/>`).join('')}<g font-size="14" fill="#536757"><text x="9" y="118">${fmt(shift(w,-21))}</text><text x="390" y="118" text-anchor="end">${fmt(shift(w,6))}</text></g></svg>`}
function progressPage(){
 let w=progressWeek,st=stats(w),prev=stats(shift(w,-7)),chosen=monday(sel)===w?sel:w;
 return `<div class="heading"><div><h1>Progress</h1><p class="dim">Compare complete weeks.</p></div>${weeks(w)}</div><div class="columns"><div class="col"><section class="panel"><div class="row"><h2>Weekly average</h2><span class="small">${st.count} of 7 weigh-ins</span></div><div class="weights"><div><span>Weight</span><b>${st.avg?st.avg.toFixed(2)+' kg':'—'}</b></div><div><span>vs last week</span><b>${diff(st.avg,prev.avg,'kg')}</b></div><div><span>Waist change</span><b>${diff(st.waist,prev.waist,'cm')}</b></div></div><div class="chart">${chart(w)}</div><p class="small">Average from 3 or more mornings. Waist uses the first reading each week.</p></section><section class="panel weekly"><h2>Check-in history</h2>${st.days.map(({k,weight,waist})=>`<button class="item" data-a="entry:${k}"><span class="grow">${dayName(k).slice(0,3)} ${fmt(k)}</span><b>${weight?weight+' kg':''}</b><span class="small">${waist?' · '+waist+' cm':''}</span>${svg(weight||waist?'ChevronRight':'Plus',18)}</button>`).join('')}</section></div><div class="col"><div class="panel">${plain("micro","Leaf","Weekly nutrition")}</div>${checkin(chosen)}<section class="panel"><h3>How was your strength?</h3><label class="field block space"><select id="strength" aria-label="Training strength this week">${['','Improving','Steady','Down','Rest week'].map(x=>`<option value="${x}" ${state.entries[w]?.strength===x?'selected':''}>${x||'Choose for this week'}</option>`).join('')}</select></label></section><section class="panel rules"><h2>Energy and recovery</h2><p>Look at several weeks of weight, waist, strength, sleep and energy together. Meal totals are estimates.</p><p>When workouts feel unusually hard, check how much you’ve eaten, when you last ate and how you slept. Avoid cutting portions further while exhausted.</p><p>If tiredness persists or limits daily life, ask your GP for an assessment.</p>
</section></div></div>`
}
function modal(t,body,actions='',head=''){
 sheet.innerHTML=`<div class="modalhead"><h3 class="grow">${t}</h3>${head}${icon('X','close','Close')}</div><div class="modalbody">${body}</div>${actions?`<div class="modalfoot">${actions}</div>`:''}`;
 if(!sheet.open)sheet.showModal();document.body.classList.add('open');sheet.scrollTop=0
}
function closeSheet(){draft=null;sheet.close();document.body.classList.remove('open');recipeCtx=null}

const factbar=v=>`<div class="facts">${['kcal','Protein','Carbs','Fat','Fibre'].map((t,j)=>`<div><b>${num(v[j])}${j?' g':''}</b><span>${t}</span></div>`).join('')}</div>`;

let draft=null;
function method(m){
 if(m.old)return DATA.origMethods[m.id][1].replaceAll('yoghurt',m.dairy==='skyr'?'Skyr':'yoghurt').split(/(?<=\.) /);
 const id=m.id,a=m.map;
 let s=DATA.meals[id][1],head=[],tail=[];
 if(id==='b2'&&a.oats==='corn')s='Cut up the {banana}. Spoon the {yog} over the {oats}, add the fruit and {choc}, then pour on {milk} just before eating.';
 else if(id==='b2'&&a.banana!=='banana')s=s.replace('Mash half the','Crush half the');
 if(id==='b3'&&a.oats==='bread')s=(a.egg==='egg'?'Cook the eggs until set and serve on the side. ':'')+'Toast the {oats}. Top with the {yog}, {berry} and '+(a.banana==='banana'?'sliced banana':'extra yoghurt')+'. '+(a.egg==='egg'?'Use the {oil} to fry the eggs.':'Brush a little {oil} on the bread before toasting.');
 else if(id==='b3'&&(a.egg!=='egg'||a.banana!=='banana'))s='Grind the {oats} into flour. Mix with '+(a.egg==='egg'?'the eggs':'a few spoons of extra yoghurt')+(a.banana==='banana'?' and mashed banana':' and a spoonful of yoghurt')+'. Add water a spoon at a time for thick batter. Rest for 5 minutes. Fry small pancakes in {oil} over medium heat until fully set. Serve with {berry} and all the remaining yoghurt.';
 if(id==='s1'&&a.egg!=='egg')s=s.replace('Boil the eggs until firm.','Spoon the yoghurt into a bowl.');
 if(a.kiwi==='blue')s=s.replace('Slice the {kiwi} and serve alongside','Serve the {kiwi} alongside').replace('chopped {kiwi}','{kiwi}');
 if(id==='quick'&&a.banana!=='banana')s=s.replace('Slice the {banana}. ','').replace('Top with fruit','Top with the {banana}');
 if(id==='quick'&&a.oats==='corn')s=s.replace('Stir the {oats} into the {yog} with a splash of water','Spoon {yog} over {oats} just before eating');
 if(id==='b1'&&a.oats==='corn')s='Top {yog} with the {berry}, {oats} and {nut} just before serving.';
 if(id==='l7'&&a.egg==='none')s=s.replace('Scramble the eggs in a little {oil} and set aside. ','').replace('remaining oil','{oil}').replace(', eggs and',' and');
 if(id==='d2'&&a.beef==='breast')s=s.replace(/Smash.*?finish cooking\./,'Butterfly the {beef} to an even thickness and pan-sear until cooked through.');
 if(id==='d6'&&a.beef!=='beef')s=s.replace('Form two thin patties from the {beef} and brown both sides in the remaining oil.',a.beef==='steak'?'Pat the steak dry and sear both sides in the remaining oil.':'Sear thin slices of {beef} in the remaining oil.');
 if(a.potato&&a.potato!=='potato'){
  s=s.replace(/^(.*?)(until crisp, checking at 15 minutes\.|Check wedges at 20 minutes and roast until golden\.|until tender, checking after 20 minutes\.) /,'Cook the {potato} according to the pack. '+(id==='d1'?'Pan-fry {carrot} sticks and sliced {pepper} in {oil} until tender. ':id==='d3'?'Pan-fry diced {carrot} in {oil} until tender. ':id==='d6'?'Toss the cooked side with half the {oil}. ':'')).replace('over the fries','over the {potato}').replace('in a nonstick pan with smoked','in {oil} in a nonstick pan with smoked').replace('the roast vegetables','the side and carrots');
 }
 if(a.honey==='none')s=s.replace('{honey}, ','');
 if(a.garlic==='none')s=s.replace(' and add {garlic} near the end','').replace(' and {garlic}','').replace('{garlic}, ','').replace(' with {garlic}','').replace(', adding {garlic} near the end','').replace('Add {garlic} for the final minute and cook through','Cook through');
 if(a.onion==='none')s=s.replace(' and {onion}','').replace(', {onion}','').replace(' and finish with {onion}','');
 if(a.lemon==='none')s=s.replace('Combine {lemon} and {yog}','Stir the {yog} with a splash of water').replace('Stir {lemon} into the {yog}','Stir the {yog} with a splash of water').replace(' and {lemon}','').replace('{lemon} and ','').replaceAll(' with {lemon}','');
 if(a.soy==='none')s=s.replace('{soy}, ','').replace('{soy} and ','').replace(' and {soy}','').replace('brushing with {soy} towards the end','until cooked through').replace('brushing with  towards the end','until cooked through').replaceAll('{soy}','a splash of water');
 if(a.ketchup==='none')s=s.replace('Mix {ketchup} and {yog}','Whisk {yog}').replace(' with {ketchup}','');
 if(a.salsa==='none')s=s.replace(', {salsa}','').replace('{salsa} and ','');
 if(a.wrap&&a.wrap!=='wrap')s=s.replace('Fold and toast until crisp','Close the sandwich and toast until crisp').replace('Fill the warm','Toast and fill the');
 if(a.bun==='wrap')tail.push('Fold the tortilla around the filling and toast seam-side down.');
 if(a.spinach&&a.spinach!=='spinach')s=s.replaceAll('according to the pack, letting excess liquid evaporate','until tender').replace('and cook according to the pack','and cook until tender');
 if(a.nut==='choc'&&id==='b1')s='Toast the {oats} in a dry pan and let them cool. Top with {berry}, {yog} and chopped {nut}.';
 if(a.nut==='oats'&&id==='b1'&&a.oats==='oats')s='Toast both portions of oats together in a dry pan. Cool, then top with {berry}, {yog} and cinnamon.';
 if(a.nut==='oats')s=s.replace('crushed {nut}','extra {nut}').replace('chopped {nut}','extra {nut}');
 if(a.lemon==='none'&&id==='d5')s=s.replace('Toss {cucumber} and {carrot} ribbons in {lemon}','Make ribbons from the {cucumber} and {carrot}');
 if(a.pasta==='rice'||a.pasta==='white')s=s.replace('reserving some cooking water','following the directions on the pack').replace('a splash of cooking water','a splash of warm water');
 if(a.corn==='oats')head.push('Pulse the extra oats into coarse crumbs before coating the chicken.');
 if(m.q.berry||m.q.blue)head.push('If using imported frozen berries, boil for at least 1 minute and cool before serving.');
 if(a.salmon&&a.salmon!=='salmon')head.push('Use even, thin chicken pieces. Cook through before glazing. Keep any sauce for serving away from raw chicken.');
 if(m.q.breast)head.push('Flatten the breast to an even thickness. Check it earlier than thigh and take it off the heat once the centre reaches 74°C.');
 if(m.q.steak)tail.push('Cook steak to 63°C and rest for at least 3 minutes before slicing.');
 if(m.q.thigh)head.push('When cooking the chicken, check that the thickest part reaches 74°C.');
 if(m.q.salmon)head.push('Cook the fish to 63°C in the centre.');
 if(m.q.beef)head.push('Cook the patties to 71°C in the centre.');
 if(id==='l7')head.push('Reheat leftover rice only once, to 74°C.');
 s=s.replace(/\{(\w+)\}/g,(_,k)=>a[k]==='none'?'a splash of water':word(a[k]||k));
 s=s.replaceAll('potatoes fries','potato fries');
 for(const key of ['pepper','cabbage','carrot','cucumber','onion','garlic']){
  const w=word(key);s=s.replaceAll(w+', '+w+' and ','extra '+w+' and ').replaceAll(w+' and '+w,'extra '+w).replaceAll(w+', '+w+',','extra '+w+',')
 }
 return [...head,...s.split(/(?<=\.) /),...tail]
}
function ingredientRows(m,locked){
 const q=m.old?m.q:DATA.r[m.id];
 return Object.entries(q).map(([role,g])=>{
  const k=m.old?role:m.map[role],skip=k==='none',title=skip?label(role)+' omitted':label(k),amount=skip?'':grams(k,portion(role,k,g));
  return `<div class="ingLine"><button class="item ingredient" data-a="mark" aria-pressed="false">${tick(false)}<span class="grow">${skip?title:ingredientName(k,title)}</span><strong>${amount}</strong></button>${locked?'':icon('ArrowLeftRight','alt:'+role,'Swap '+title,'miniSwap')}</div>`
 }).join('')
}
function recipe(id,i=null,preview=false){
 const m=preview?day(shift(sel,1))[0]:i===null?buildMeal(id):day(sel)[i];
 draft={id,i,preview,custom:m.custom||{},original:m};
 showMeal()
}
function currentMeal(){
 const r=draft;return r.original.done?r.original:buildMeal(r.id,r.original.dairy,r.custom)
}
function showMeal(){
 const {id,i,preview,original}=draft,m=currentMeal(),inDay=i!==null,locked=preview||original.done;
 recipeCtx={id,i};
 let acts=inDay?`${icon('ArrowLeftRight','swap:'+i,'Swap meal')}${btn(original.done?'Undo log':'Log '+slots[i].toLowerCase(),'log:'+i,original.done?'RotateCcw':'Check')}`:selecting===null?btn('Use on my plan','assign:'+id,'Plus'):btn('Use for '+slots[selecting].toLowerCase(),'choose:'+selecting+':'+id,'Check');
 if(preview)acts=btn('Close recipe','close');
 const info=locked?(preview?'For tomorrow’s breakfast.':original.old?'Saved with the original ingredients.':'Undo the log to change ingredients.'):inDay?'Tap the arrows to swap an ingredient for this meal.':'Try swaps, then add the recipe to your plan.';
 modal(preview?'Prep for '+fmt(shift(sel,1)):inDay?slots[i]+' · '+fmt(sel):types(id),`<div class="recipehead">${im(id)}<div><h2>${m.name}</h2><p class="small">1 serving · ${m.old?'Original recipe':'~'+money(m.price)}${inDay?' · '+state.times[i]:''}</p></div></div>${factbar(m.v)}${expandRecipeNutrition(m)}<div class="row ingHead"><h3>Ingredients</h3>${!locked&&Object.keys(draft.custom).length?textbtn('Reset swaps','clearSwaps','RotateCcw'):''}</div><p class="small">${info}</p>${m.q.thigh||m.q.beef||m.q.breast||m.q.steak||m.q.salmon||m.q.potato||m.q.rice||m.q.pasta?'<p class="small">Raw meat, fish and potatoes. Dry grains and pasta.</p>':''}${ingredientRows(m,locked)}<h3>Method</h3>${method(m).map((st,j)=>`<button class="step" data-a="mark" aria-pressed="false"><span class="tick">${j+1}</span><span class="grow">${st}</span></button>`).join('')}${inDay&&id!==original.base?textbtn('Restore '+title(original.base),'choose:'+i+':'+original.base,'RotateCcw'):''}`,acts,fav(id))
}
function swapView(k){
 const {id,custom,i}=draft,m=currentMeal(),g=DATA.r[id][k],active=m.map[k];
 let list=[k,...options(id,k)].filter(alt=>alt!==active);
 const caption=active==='none'?'Omitted':label(active)+' · '+grams(active,portion(k,active,g));
 modal('Change ingredient',`<p class="small">${caption} · ${i===null?'Recipe preview':slots[i]+' on '+fmt(sel)}</p><h3>Choose a replacement</h3>${list.map(alt=>{
  const next=buildMeal(id,m.dairy,{...custom,[k]:alt}),v=next.v;
  let note=({breast:'Flatten to an even thickness and check earlier. Cook to 74°C.',thigh:'Cook to 74°C in the thickest part.',steak:'Use halal steak. Sear, cook to 63°C and rest for 3 minutes.',skyr:'Lactose-reduced. Use only if tolerated.',white:'Follow the pack for water and cooking time.',milk1:'This milk has less vitamin D.',none:'Leave it out for this serving.'})[alt]||'';
  if(k==='salmon'&&alt!=='salmon')note+=' This removes a source of omega-3 and vitamin D.';
  if(k==='egg'&&alt==='yog')note='Use lactose-free Greek yoghurt. This changes the egg-based method.';
  return `<button class="altOption" data-a="pick:${k}:${alt}"><span class="row"><b class="grow">${alt==='none'?'Leave out '+label(k).toLowerCase():ingredientName(alt,label(alt))}</b><b>${alt==='none'?'':grams(alt,portion(k,alt,g))}</b></span><span class="impact">${signed(v[0]-m.v[0],' kcal')} · ${signed(v[1]-m.v[1],' g protein')} · ${signed(next.price-m.price,' kr')}</span><span class="meta">New meal · ${summary(v)} · ~${money(next.price)}</span>${note?`<span class="meta">${note}</span>`:''}</button>`
 }).join('')}<p class="small">${i===null?'This is a preview until you add the recipe.':'Changes only this serving and updates the shopping list.'} Prices are estimates.</p>`,btn('Back to recipe','backMeal','ChevronLeft','ghost'))
}
function editMeal(k,to){
 let {id,i,original}=draft;
 if(original.done||draft.preview)return;
 if(k&&![k,...options(id,k)].includes(to))return;
 draft.custom=k?{...draft.custom,[k]:to}:{};
 if(i!==null){state.dates[sel]??={};state.dates[sel][i]={id,done:false,swaps:draft.custom};save();render()}
 showMeal()
}


function assign(id){
 modal('Use this meal',`<p>Choose a meal to replace on <b>${dayName(sel)}, ${fmt(sel)}</b> with ${currentMeal().name}. The shopping list will update too.</p><div class="space">${day(sel).map(m=>`<button class="cardbutton" data-a="choose:${m.i}:${id}">${im(m.id,'thumb')}<span class="grow"><b>${slots[m.i]}${m.done?' · Logged':''}</b><span class="small">${m.name}</span></span>${svg('ArrowLeftRight',17)}</button>`).join('')}</div>`)
}
function choose(i,id,confirmed){
 let m=day(sel)[i];if(m.done&&!confirmed){modal('Replace logged meal?',`<p>Replacing ${title(m.id)} will remove its logged nutrients and put ${title(id)} on the plan.</p>`,btn('Cancel','close','','ghost')+btn('Replace meal',`confirm:${i}:${id}`));return}
 selecting=null;view='home';const changes=draft?.id===id?draft.custom:{};changeMeal(sel,i,{id,done:false,swaps:changes},'Meal replaced');window.scrollTo(0,0)
}


const savings={berry:'blue',kiwi:'banana',thigh:'breast',pepper:'carrot'};
function costsCard(w){
 const {costs}=weekTotals(w);
 return `<section class="costPanel"><div class="row"><div><span class="tag">Estimated food used</span><h2>~${money(costs)} <span class="meta">· ${money(costs/7)} / day</span></h2></div>${icon('SlidersHorizontal','prices','Edit food prices')}</div><p class="meta">Portions only. Whole packs, pantry extras and local halal prices can change the bill.</p><div class="line">${textbtn('Compare cheaper swaps','deals','ArrowLeftRight')}${textbtn('Prices','prices')}</div></section>`
}
function comparison(){
 const w=shoppingWeek,total=weekTotals(w),choices=Object.entries(savings);
 modal('Spend less',`<form id="economy"><p>Choose swaps for unlogged meals across the plan. Individual recipe changes take priority.</p>
 ${choices.map(([from,to])=>{
 const off={...state.budget,[from]:null},on={...off,[from]:to},diff=weekTotals(w,on).costs-weekTotals(w,off).costs;
 return `<label class="deal"><input type="checkbox" name="${from}" ${state.budget?.[from]?'checked':''}><span class="grow"><b>${label(to)}</b><span class="meta">Instead of ${word(from)}</span></span><span class="delta">${signed(diff,' kr')}</span></label>`
 }).join('')}
 <div class="hint space" id="savingsTotal">${previewSavings(state.budget)}</div>
 <p class="small">Based on ${weekName(w)}. Breast is leaner. If you feel underfuelled, keep the thighs or add a side. Swapping all peppers or kiwis reduces variety.</p>
 <button type="submit" class="btn full space">Apply choices</button></form>`)
}
function chosenBudget(f){let result={};for(let [k,v] of Object.entries(savings))if(f.get(k))result[k]=v;return result}
function previewSavings(b){
 const w=shoppingWeek,tot=weekTotals(w,b),base=weekTotals(w,{}),avg=tot.days.map(d=>sum(d)).reduce((a,v)=>a+v[0]/7,0);
 return `<b>~${money(tot.costs)} / week</b> · ${signed(tot.costs-base.costs,' kr')} vs original choices<br>${num(avg)} kcal / day including planned training snacks`
}
function editPrices(){
 const actual=weekTotals(shoppingWeek).qty,items=Object.keys(baseRates).sort((a,b)=>Number(b in actual)-Number(a in actual)||label(a).localeCompare(label(b)));
 modal('Prices in NOK',`<form id="rates"><p>Enter the shelf price per kg or litre, or per egg or kiwi. Leave a field blank for its estimate. Your changes stay on this device.</p><details><summary>Where prices come from</summary><p class="small">Illustrative Norwegian prices with selected MENY examples. No live stock or halal price feed. Check the label at REMA 1000, KIWI or MENY and edit as needed. Costs exclude seasonings and coffee.</p>${Object.entries(DATA.rates).map(([k,u])=>`<a class="item" href="${u}" target="_blank" rel="noopener">${label(k)}</a>`).join('')}</details>
 ${items.map(k=>`<label class="rate"><span class="grow">${ingredientName(k,label(k),true)}</span><span>kr / ${rateUnit(k)}</span><input aria-label="Price for ${label(k)}" name="${k}" inputmode="decimal" placeholder="${baseRates[k]}" value="${state.prices?.[k]??''}"></label>`).join('')}
 <p class="warn" role="alert"></p><button type="submit" class="btn full savePrices">Save prices</button></form>`)
}

// The order matches the nutrient columns in menu.js. Values per 100 g, copper in µg.
const microLabels=['Iodine','Vitamin D','Calcium','Iron','Folate (B9)','Vitamin B12','Magnesium','Selenium','Vitamin C','Potassium','Zinc','Vitamin A','Vitamin E','Thiamin (B1)','Riboflavin (B2)','Niacin (B3)','Vitamin B6','Phosphorus','Copper','Sodium'];
const sodiumIndex=19;
const nutUnit=i=>[0,1,4,5,7,11,18].includes(i)?'µg':'mg';
const adequate=new Set([0,5,6,7,9,12,17]);
const upper={0:600,1:100,2:2500,3:60,7:255,10:25,12:300,16:12,17:3000,18:5000};
const foodIdeas=[
 [['egg',110],['milk',250],['yog',150]],
 [['milk',250],['egg',110],['salmon',150]],
 [['milk',250],['yog',150],['nut',25]],
 [['oats',60],['egg',110],['beef',100]],
 [['pepper',100],['egg',110],['spinach',100]],
 [['milk',250],['egg',110],['salmon',100]],
 [['oats',60],['nut',25],['rice',75]],
 [['egg',110],['thigh',150],['salmon',150]],
 [['pepper',100],['kiwi',80],['potato',200]],
 [['potato',200],['banana',120],['milk',250]],
 [['oats',60],['egg',110],['beef',100]],
 [['carrot',80],['spinach',100],['egg',110]],
 [['nut',25],['egg',110],['oil',10]],
 [['oats',60],['bread',80],['rice',75]],
 [['egg',110],['yog',150],['nut',25]],
 [['thigh',150],['breast',150],['salmon',100]],
 [['potato',200],['banana',120],['salmon',100]],
 [['oats',60],['egg',110],['milk',250]],
 [['oats',60],['nut',25],['potato',200]]
];
let microPlan=false,gapsOnly=false;
const dailyRefs=kcal=>{
 const mj=kcal*.004184;
 return [150,state.lowSun?20:10,1000,9,330,4,350,90,110,3500,12.7,800,11,Number((.1*mj).toFixed(2)),1.6,Number((1.6*mj).toFixed(2)),1.8,550,900,2300]
};
const precise=n=>Number(n.toFixed(2)).toLocaleString('en-GB');
function measureMicro(n,i){
 const value=n>0&&n<.005?'&lt;0.01':n<20?precise(n):num(n);
 return value+' '+nutUnit(i)
}
const pctText=ratio=>ratio>0&&ratio<.01?'&lt;1%':(ratio<1?Math.min(99,Math.round(ratio*100)):Math.round(ratio*100))+'%';
function goalRows(info,plan){
 return dailyRefs(info.plan[0]).map((goal,i)=>{
  const whole=microData(info.p,i,info.div),value=plan?whole:microData(info.l,i,info.div);
  const fraction=value.total/goal,limit=i===sodiumIndex,high=limit?value.total>goal:(upper[i]&&value.total>upper[i]);
  return {i,goal,whole,value,fraction,limit,high:!!high,met:!limit&&!value.empty&&fraction>=1-1e-10}
 })
}
function goalCount(info,plan=false){
 return goalRows(info,plan).filter(r=>r.met&&!r.high).length
}
function foodLine(k,g,v,i,div=1,price=false){
 const portion=div===1?grams(k,g):precise(g/div)+(k.startsWith('milk')?' ml':' g')+'/day';
 return `<div class="sourceLine"><span>${label(k)}<small>${portion}${price?' · '+money(unitCost(k,g))+' est. · '+num(DATA.db[k][0]*g/100)+' kcal':''}</small></span><b>${measureMicro(v,i)}</b></div>`
}
function rankedFoods(d,q,i,div=1){
 const rows=d.entries.map(([k,v])=>foodLine(k,q[k],v,i,div));
 const rest=rows.length>3?`<details class="otherFoods"><summary>${rows.length-3} more sources</summary>${rows.slice(3).join('')}</details>`:'';
 return rows.slice(0,3).join('')+rest+(d.missing.length?`<p class="small">* Missing values for ${d.missing.map(label).join(', ')}. The estimate may be low.</p>`:'')
}
function nextMeals(info,i){
 const list=info.items.filter(m=>!m.done).map(m=>({m,v:microData(m.q,i).total})).filter(o=>o.v>0).sort((a,b)=>b.v-a.v);
 if(!list.length)return '';
 return `<div class="foodCaption">Still on the menu</div>${list.slice(0,2).map(({m,v})=>{
  const isMeal=m.i!==undefined;
  return `<button class="sourceLine" data-a="mealNut:${isMeal?m.i:4}"><span>${isMeal?slots[m.i]:'Workout snack'}<small>${isMeal?m.name:fuelName(m)}</small></span><b>+${measureMicro(v,i)} ${svg('ChevronRight',15)}</b></button>`
 }).join('')}`
}
function sourceDetail(row,info,plan){
 const {i,goal,value,whole,limit,high,met}=row,week=info.div===7;
 const plannedTotal=whole.empty?'unknown':measureMicro(whole.total,i)+(whole.missing.length?'*':'');
 const remaining=Math.max(0,goal-value.total);
 let note=value.empty?'No values available for these foods.':limit?`${measureMicro(value.total,i)} sodium is about ${precise(value.total*.0025)} g salt. Added salt is excluded.`:high?`Above the adult upper level of ${measureMicro(upper[i],i)} a day. Check your usual intake and any supplements with a clinician if this repeats.`:met?'Reference reached. Going above 100% alone is no reason to cut a food.':`${measureMicro(remaining,i)} below the reference${value.missing.length?' in the available data':''}.`;
 if(!plan&&!whole.empty)note+=` Full plan · ${plannedTotal}${week?' per day':''}.`;
 const sources=value.entries.length?`<div class="foodCaption">${plan?'In the plan':'From your log'}${week?' · daily average':''}</div>`:'';
 const more=!plan&&!week&&(!met||limit)&&!high?nextMeals(info,i):'';
 let advice='';
 if(limit){
  const [k,g]=['soy','ketchup','salsa'].map(k=>[k,(plan?info.p:info.l)[k]||0]).find(([,g])=>g>=5)||[];
  advice=k?`<p class="small">Using 5 g less ${label(k).toLowerCase()} per serving cuts about ${measureMicro(DATA.micros[k][i]*.05,i)} of sodium.</p>`:'<p class="small">Compare salt per 100 g on sauce, wrap and bread labels. Choose a lower-salt option if you often go over.</p>'
 }else if(!whole.empty&&whole.total<goal-1e-8&&!met&&foodIdeas[i]){
  const choices=foodIdeas[i].map(([k,g])=>[k,g,DATA.micros[k][i]*g/100]).filter(([,g,v])=>v>0);
  advice=`<div class="foodCaption">Food ideas · one portion</div>${choices.map(([k,g,v])=>foodLine(k,g,v,i,1,true)).join('')}<p class="small">Options for a future meal. These portions are outside the totals.</p>`
 }
 let ref=limit?'Daily maximum · 5.75 g of salt':(adequate.has(i)?'Adequate intake (AI)':'Recommended intake (RI)')+' · '+measureMicro(goal,i)+'/day';
 if(i===1)ref+=state.lowSun?' for little or no sun exposure.':' with usual sun exposure. For little or no sun, choose 20 µg in Preferences.';
 if(i===13||i===15)ref+=` · ${i===13?'0.1 mg':'1.6 mg NE'} per MJ of planned energy.`;
 if(i===11)ref+=' · Retinol equivalents (RE).';
 if(i===12)ref+=' · Alpha-tocopherol equivalents.';
 if(upper[i]&&!high)ref+=` Adult upper level · ${measureMicro(upper[i],i)}/day over time.`;
 return `<div class="nutSources goalDetail"><p>${note}</p>${sources}${rankedFoods(value,plan?info.p:info.l,i,info.div)}${more}${advice}<p class="small goalRef">${ref}</p></div>`
}
function progressRow(row,info,plan){
 const {i,goal,value,fraction,met,high,limit}=row,name=microLabels[i];
 const pct=value.empty?'—':pctText(met?Math.max(1,fraction):fraction);
 const amount=value.empty?'—':measureMicro(value.total,i)+(value.missing.length?'*':'');
 const flag=high?(limit?'Over limit':'Review'):met?'Met':limit?'of limit':'';
 const fill=Math.max(0,Math.min(fraction*100,100));
 return `<details class="goalRow${limit?' ceiling':''}${high?' caution':''}"><summary>
 <span class="goalName">${name} ${svg('ChevronDown',15)}</span><span class="goalPct">${met&&!high?svg('Check',17):''}${flag?'<span>'+flag+'</span> ':''}${pct}</span>
 <span class="goalTrack" aria-hidden="true"><span style="width:${fill.toFixed(3)}%"></span></span>
 <span class="goalStats"><span>${amount} / ${measureMicro(goal,i)}</span><span>${value.empty?'No data':limit?'Maximum':high?'Above upper level':met?'Goal reached':measureMicro(goal-value.total,i)+' to goal'}</span></span>
 </summary>${sourceDetail(row,info,plan)}</details>`
}
function goalNotes(){
 return `<details class="nutAbout"><summary>How to read these goals</summary>
 <p>Norwegian daily references for men aged 18–24. Use them to review patterns across weeks. A shortfall in the log cannot diagnose a deficiency or explain tiredness.</p>
 <p>RI means recommended intake. AI is an estimate used when a recommendation is less certain. Going above either does not automatically mean too much. “Review” flags selected adult upper levels for regular intake. Sodium has a separate maximum.</p>
 <p>Food only. Supplements, added salt, cooking losses and food outside your logged meals are excluded. Estimates use Matvaretabellen and package labels. * marks a partial value. Brands, cooking and rounding can change totals.</p>
 <p>Vitamin D uses ${state.lowSun?20:10} µg/day. You can change sun exposure in Preferences. B1 and B3 use the energy in the full plan.</p>
 <p><a href="${DATA.refs.nordic}" target="_blank" rel="noopener">Norwegian reference values</a> · <a href="${DATA.refs.upper}" target="_blank" rel="noopener">Upper levels</a></p>
 <p>Similar foods used for some values include <a href="${DATA.refs.wrap}" target="_blank" rel="noopener">wheat wraps</a>, <a href="${DATA.refs.yog}" target="_blank" rel="noopener">Greek yoghurt</a> and lactose-free milk (<a href="${DATA.refs.milk}" target="_blank" rel="noopener">0.5%</a> or <a href="${DATA.refs.milk1}" target="_blank" rel="noopener">1%</a>).</p>
 ${textbtn('Preferences and food labels','prefs','Info')}</details>
 <details class="nutAbout"><summary>7 more nutrients without food data</summary>
 <p>We don’t have enough food values to track these reliably. These are daily adequate intakes for the same group.</p>
 ${[['Vitamin K','75 µg'],['Pantothenic acid (B5)','5 mg'],['Biotin (B7)','40 µg'],['Choline','400 mg'],['Fluoride','3.8 mg'],['Manganese','3 mg'],['Molybdenum','65 µg']].map(([k,v])=>`<div class="sourceLine"><span>${k}</span><b>${v}</b></div>`).join('')}</details>`
}
function mineralPanel(info,staticPlan=false){
 const plan=staticPlan||microPlan,filter=!staticPlan&&gapsOnly,week=info.div===7;
 const rows=goalRows(info,plan),sodium=rows.pop(),met=rows.filter(r=>r.met&&!r.high).length;
 const shown=rows.filter(r=>!filter||!r.met||r.high).sort((a,b)=>Number(b.high)-Number(a.high)||(a.whole.total/a.goal-b.whole.total/b.goal));
 const empty=!plan&&!info.eaten.length;
 const tabs=staticPlan?'':`<div class="timeTabs microTabs" role="group" aria-label="Micronutrient totals">${['Logged','Planned'].map((t,j)=>`<button data-a="microMode:${j}" aria-pressed="${plan===!!j}">${t}</button>`).join('')}</div>`;
 const count=`<div class="goalSummary"><b aria-live="polite">${met} of ${rows.length} goals met</b>${staticPlan?'':`<button class="focusGaps" data-a="microFilter" aria-pressed="${filter}">${filter?'Show all':'Show gaps'}</button>`}</div>`;
 const hint=empty?`Log meals to fill the bars. The full plan covers ${goalCount(info,true)} of ${rows.length} goals.`:plan?'All planned portions, including logged meals.':'Only meals marked as eaten count.';
 return `<h2>Vitamins & minerals</h2>${tabs}${count}
 <p class="small goalHint">${week?'Daily average across all 7 days. ':''}${hint} Tap a bar for food sources.</p>
 ${rows.some(r=>r.value.missing.length)?'<p class="small goalPartial">* Some food data is missing.</p>':''}
 <div class="barList">${shown.map(row=>progressRow(row,info,plan)).join('')||'<p class="allMet">All 19 references reached.</p>'}</div>
 <div class="limitTitle">Daily limit</div><p class="small">Keep below this amount. Added salt is excluded.</p>${progressRow(sodium,info,plan)}
 <p class="small goalEnd">Men 18–24 · Norwegian references. Look at your usual intake over time. A low bar alone doesn’t mean you have a deficiency.</p>${goalNotes()}`
}
function mineralTable(q){
 const refs=dailyRefs(nutritionStats(sel).plan[0]);
 return `<p class="small">Per serving · share of the daily reference. Tap for sources.</p><div class="nutTable">${microLabels.map((name,i)=>{
  const d=microData(q,i),amount=d.empty?'—':measureMicro(d.total,i)+(d.missing.length?'*':'');
  return `<details class="nutMineral"><summary><span class="nutDataLine single"><span>${svg('ChevronDown',15)}${name}</span><b>${amount}${d.empty?'':`<small>${pctText(d.total/refs[i])} of ${i===sodiumIndex?'limit':'goal'}</small>`}</b></span></summary><div class="nutSources">${rankedFoods(d,q,i)||'No contribution from these foods.'}</div></details>`
 }).join('')}</div><p class="small nutNote">* Partial estimate. A dash means no data. Food only, before cooking losses.</p>`
}
function weeklyNutrition(w){
 const info=nutritionStats(w,true);
 modal('Nutrition · '+weekName(w),`<h3>Daily average for this week</h3>${factbar(info.plan)}<div class="weekGoals">${mineralPanel(info,true)}</div>`)
}


let showMacroTable=false;
let nutWeek=false;
const macros=['Calories','Protein','Carbs','Fat','Fibre'];
const roundedAmount=(n,s='')=>num(Math.max(0,n))+s;

function microData(q,i,div=1){
 let entries=[],missing=[],total=0;
 for(const [k,g] of Object.entries(q)){
  const n=DATA.micros[k]?.[i];
  if(n==null){missing.push(k);continue}
  const amount=g*n/(100*div);total+=amount;
  if(amount>0)entries.push([k,amount])
 }
 return {total,missing,entries:entries.sort((a,b)=>b[1]-a[1]),empty:missing.length>0&&Object.keys(q).length===missing.length}
}
function showValue(n,i){
 if(n===0)return '0';
 if(n<.05)return '<0.1';
 return n<20?Number(n.toFixed(1)).toLocaleString('en-GB'):num(n)
}
function foodMicros(k,g){
 const known=DATA.micros[k]||[];
 const rows=known.map((v,i)=>({i,n:v==null?null:v*g/100})).filter(d=>d.n>0).map(({i,n})=>`<span class="sourceLine"><span>${microLabels[i]}</span><b>${measureMicro(n,i)}</b></span>`);
 return '<div class="microContrib"><span class="meta">Vitamins & minerals in this portion</span>'+rows.join('')+(!rows.length?'<span class="small">No contributions recorded.</span>':'')+(known.includes(null)?'<span class="small">Some values are unavailable.</span>':'')+'</div>'
}
function perIngredient(m){
 return `<div class="nutIngredients">${Object.entries(m.q).map(([k,g])=>{
  let v=calculate({[k]:g});
  return `<details class="nutFood"><summary><span class="row"><span class="grow">${label(k)}<span class="meta">${grams(k,g)}</span></span><b>${num(v[0])} kcal</b>${svg('ChevronDown',16)}</span></summary><div class="nutContrib">${macros.slice(1).map((t,j)=>`<span>${t}<b>${showValue(v[j+1])} g</b></span>`).join('')}</div>${foodMicros(k,g)}</details>`
 }).join('')}</div>`
}
function expandRecipeNutrition(m){
 return `<details class="recipeNut"><summary>${svg('Leaf',18)} Nutrition by ingredient ${svg('ChevronDown',18)}</summary>${perIngredient(m)}<h3>Vitamins & minerals</h3>${mineralTable(m.q)}<p class="small nutNote">Estimates for one serving. Product labels and preparation can change these values.</p></details>`
}
function nutritionStats(k,week=false){
 const div=week?7:1,start=week?monday(k):k,days=Array.from({length:div},(_,j)=>({key:shift(start,j),items:planned(shift(start,j)).filter(m=>Object.keys(m.q).length)}));
 const items=days.flatMap(d=>d.items),eaten=items.filter(m=>m.done);
 const scale=list=>sum(list).map(n=>n/div);
 const qty=list=>list.reduce((q,m)=>addQty(q,m.q),{});
 return {div,days,items,eaten,plan:scale(items),logged:scale(eaten),left:scale(items.filter(m=>!m.done)),p:qty(items),l:qty(eaten)}
}
function dailyNutrition(){
 const info=nutritionStats(sel,nutWeek),{items,eaten,plan,logged,left,days}=info;
 const frac=i=>plan[i]?Math.min(1,logged[i]/plan[i]):0;
 const when=nutWeek?weekName(monday(sel)):fmt(sel,{weekday:'long',day:'numeric',month:'long'});
 const nav=nutWeek?`<div class="nutWeekNav">${icon('ChevronLeft','dayweek:-7','Previous week')}<b>${when}</b>${icon('ChevronRight','dayweek:7','Next week')}</div>`:calendar();
 const total=`<section class="nutTotal"><div class="row"><div><div class="tag">${nutWeek?'Daily average':'Calories logged'}</div><div class="nutBig">${num(logged[0])}<span> / ${num(plan[0])} kcal</span></div><div class="nutRest">${roundedAmount(left[0])} kcal left${nutWeek?' per day':''}</div></div><div class="nutGauge"><svg viewBox="0 0 90 90" aria-hidden="true"><circle cx="45" cy="45" r="39" stroke="#ffffff30"/><circle cx="45" cy="45" r="39" stroke="var(--lime)" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${100-frac(0)*100}"/></svg><b>${Math.floor(frac(0)*100)}%</b></div></div></section>
 <div class="nutActions"><button data-a="expandMacros" aria-expanded="${showMacroTable}" aria-controls="macroRows">Macros & fibre ${svg("ChevronDown",16)}</button><button data-a="jumpMeals">${nutWeek?"Days":"Meals"} ${svg("ChevronDown",16)}</button></div><section class="panel macroTable" id="macroRows"><div class="macroLine nutLegend"><span>${nutWeek?'Per day':'Grams'}</span><span>Logged</span><span>Left</span><span>Planned</span></div>${macros.slice(1).map((t,j)=>`<div class="macroLine"><span>${t}</span><b>${num(logged[j+1])} g</b><span>${roundedAmount(left[j+1])} g</span><b>${num(plan[j+1])} g</b><span class="nutRail"><i style="width:${frac(j+1)*100}%"></i></span></div>`).join('')}<p class="small nutNote">${nutWeek?'Daily averages over all seven days. Meals you haven’t logged are excluded from the total.':'Left is the food still on your plan. Totals include any workout snack.'}</p></section>`;
 const list=nutWeek?days.map(({key:k,items:ms})=>{
   let v=sum(ms),a=sum(ms.filter(m=>m.done));
   return `<button class="nutDish" data-a="nutDate:${k}"><span class="grow"><b>${dayName(k)} · ${fmt(k)}${training(k).lift?' · '+sessionLabel(training(k)):''}</b><span class="meta">${num(a[0])} of ${num(v[0])} kcal logged · ${num(v[1])} g protein planned</span></span>${svg('ChevronRight',18)}</button>`
 }).join(''):items.map(m=>{
   const meal=m.i!==undefined,n=meal?m.name:fuelName(m);
   return `<button class="nutDish" data-a="mealNut:${meal?m.i:'4'}">${im(meal?m.id:'fuel','thumb')}<span class="grow"><span class="tag">${meal?slots[m.i]:'Pre-workout'+(m.session?' · '+m.session:'')}${m.done?' · Logged':''}</span><b>${n}</b><span class="meta">${summary(m.v)}</span></span>${svg('ChevronRight',17)}</button>`
 }).join('');
 return `<div class="heading nutHead"><div><div class="line"><h1>Nutrition</h1>${(nutWeek?monday(sel)!==monday(today):sel!==today)?textbtn(nutWeek?'This week':'Today','nutNow'):''}</div><p class="dim">${nutWeek?'Plan and food log':when}</p></div>${nav}</div>
 <div class="row nutSwitch"><div class="timeTabs">${['Day','Week'].map((t,i)=>`<button aria-pressed="${nutWeek===!!i}" data-a="nutSpan:${i}">${t}</button>`).join('')}</div><span class="meta">${eaten.length} of ${items.length} logged</span></div>
 <div class="nutLayout"><div class="nutMain">${total}</div><section class="panel nutMinerals">${mineralPanel(info)}</section>
 <section class="panel nutMeals"><h2>${nutWeek?'Daily breakdown':'Meal breakdown'}</h2>${list}</section></div>`
}
function mealNutrition(i){
 const m=planned(sel)[i],isFuel=i===4;
 modal(isFuel?'Pre-workout'+(m.session?' · '+sessionLabel(m):''):slots[i]+' · '+fmt(sel),`<div class="recipehead">${im(isFuel?'fuel':m.id)}<div><h2>${isFuel?fuelName(m):m.name}</h2><p class="small">${m.done?'Logged':'Planned'} · 1 serving</p></div></div>${factbar(m.v)}<h3>Nutrition by ingredient</h3><p class="small">Tap an ingredient for macros, vitamins and minerals.</p>${perIngredient(m)}<h3>Vitamins & minerals</h3>${mineralTable(m.q)}`,btn(isFuel?'Workout':'Recipe',isFuel?'lift':'meal:'+i,'','ghost')+btn(m.done?'Undo log':'Log food',isFuel?'logfuel':'log:'+i,m.done?'RotateCcw':'Check'))
}


function prep(){
 const w=view==='shop'?shoppingWeek:monday(sel),tot=weekTotals(w);
 const keys=['thigh','breast','beef','steak','salmon','rice','white','pasta'];
 modal('Prep · '+weekName(w),`<p>Amounts include your swaps. Separate the following portions before cooking.</p>
 ${keys.filter(k=>tot.qty[k]).map(k=>`<div class="prepRow"><div class="row"><b>${label(k)}</b><strong>${grams(k,tot.qty[k])}</strong></div><p class="small">${tot.days.flatMap((d,i)=>d.filter(m=>m.q[k]).map(m=>dayName(shift(w,i)).slice(0,3)+' '+grams(k,m.q[k]))).join(' · ')}</p></div>`).join('')}
 <h3>Shop once, waste less</h3><p>Compare price per kg. Buy halal chicken and beef, separate portions and freeze extras. Thaw in the fridge. Frozen salmon portions, berries and spinach can be used straight from the freezer when the pack allows. Freeze bread in slices.</p>
 <h3>Rice and pasta</h3><p>Weigh dry. Cool cooked portions promptly in shallow containers, ideally within an hour. Keep only the next day’s rice refrigerated and freeze the rest promptly. Reheat once to 74°C.</p>
 <h3>Cooking</h3><p>Use separate tools for raw meat. Check the centre with a thermometer. Cook poultry to 74°C, mince to 71°C, fish and whole steak to 63°C. Rest steak for 3 minutes. Boil imported frozen berries for 1 minute before using cold.</p>
 <p class="small"><a target="_blank" rel="noopener" href="${DATA.urls.berries}">Mattilsynet · Berries</a> · <a href="${DATA.urls.ricesafe}" target="_blank" rel="noopener">Rice and pasta</a> · <a target="_blank" rel="noopener" href="https://www.foodsafety.gov/food-safety-charts/safe-minimum-internal-temperatures">Cooking temperatures</a></p>`,view==='shop'?btn('Back to shopping','close'):btn('Shopping list','shop','ShoppingBasket'))
}
function extraForm(f,data){
 if(f.id==='trainingWeek')return setTrainingWeek(f,data);
 if(f.id==='workout'){
  const lift=data.get('lift')==='yes',mode=data.get('mode')||'toast',t=training(sel);
  if(lift&&data.get('repeat')){state.routines[sel]=sel;delete state.singleWeeks[monday(sel)]}
  saveLift(sel,{lift,time:data.get('clock')||'',mode,session:lift?(splitSession(sel)||t.session):'',done:lift&&mode===t.mode&&t.done});
  notify('Workout day updated');return true
 }
 if(f.id==='economy'){state.budget=chosenBudget(data);save();closeSheet();render();notify('Ingredient choices saved');return true}
 if(f.id==='rates'){
  let prices={};
  for(let k of Object.keys(baseRates)){
   let s=(data.get(k)||'').trim().replace(',','.');
   if(!s)continue;
   if(!/^\d{1,5}(\.\d{1,2})?$/.test(s)){f.querySelector('.warn').textContent='Check the price for '+label(k);return true}prices[k]=Number(s)
  }
  state.prices=prices;save();closeSheet();render();notify('Prices saved');return true
 }
 return false
}
function loadExtras(a,v){
 a.lowSun=v.lowSun===true;
 if(validDate(v.start))a.start=v.start;
 restoreSchedule(a,v);
 for(let [k,t] of Object.entries(v.lifts||{}))if(validDate(k)&&typeof t.lift==='boolean'&&['toast','plain','fruit','meal'].includes(t.mode))a.lifts[k]={lift:t.lift,session:['A','B','C'].includes(t.session)?t.session:'',mode:t.mode,done:t.lift&&t.mode!=='meal'&&!!t.done,time:validTime(t.time)?t.time:''};
 for(let [k,r]of Object.entries(savings))if(v.budget?.[k]===r)a.budget[k]=r;
 for(let k of Object.keys(baseRates))if(Number.isFinite(v.prices?.[k])&&v.prices[k]>=0&&v.prices[k]<100000)a.prices[k]=v.prices[k];
 for(let [k,items]of Object.entries(a.dates))for(let [i,m]of Object.entries(items)){
  const x=v.dates[k][i];if(!x.swaps)continue;
  m.swaps={};for(let role of Object.keys(DATA.r[m.id])){
    let alt=x.swaps[role];if([role,...options(m.id,role)].includes(alt))m.swaps[role]=alt
  }
 }
}


function prefs(){
 modal('Preferences',`${plain("trainingDays","CalendarDays","Edit training days")}<form id="settings"><h3>Meal times</h3><p class="small">Your phone’s local time determines the featured meal. These times do not send notifications.</p><div class="measure">${slots.map((t,i)=>`<label class="field">${t}<input required type="time" name="time${i}" value="${state.times[i]}"></label>`).join('')}</div><label class="field">Dairy for unlogged meals<select name="dairy"><option value="yog">Lactose-free Greek yoghurt</option><option value="skyr" ${state.dairy==='skyr'?'selected':''}>Q Skyr Naturell</option></select></label><p class="small">Skyr is lactose-reduced. Use it if you tolerate it. The switch keeps portion weights and updates your nutrition and groceries.</p><label class="field">Vitamin D reference<select name="sun"><option value="usual">Usual sun exposure · 10 µg/day</option><option value="low" ${state.lowSun?'selected':''}>Little or no sun · 20 µg/day</option></select></label><p class="small">Changes the food reference for all dates. Supplements are excluded from the bars.</p><div class="warn" role="alert"></div><button class="btn full" type="submit">Save preferences</button></form>
 <div class="sectionsep"></div><h3>On your iPhone</h3><p>Open in Safari, tap Share and choose Add to Home Screen. Turn on Open as Web App, then tap Add. Open from that icon before you start logging.</p>
 <h3>Your data</h3><p class="small">Saved on this device in this browser only. A new browser or Home Screen installation may have separate storage. Clearing site data removes your entries.</p>${plain('backup','Download','Back up progress')}${plain('import','Upload','Restore a backup')}<input hidden type="file" accept="application/json,.json" id="restore">
 <details><summary>Nutrition and ingredients</summary><p class="small">Estimates per serving include sauces, breading and cooking oil. Dry spices and coffee are excluded. Use halal chicken and beef and check packaged ingredients. Values can vary by brand. Photos illustrate the dishes.</p>${Object.keys(baseRates).sort().map(k=>`<a class="item" href="${DATA.urls[k]}" rel="noopener" target="_blank">${label(k)}</a>`).join('')}</details>`)
}
function backup(){
 const a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify({version:1,data:state})],{type:'application/json'}));a.download='Daily-Plate-'+today+'.json';a.href=url;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000)
}
let pending;
async function restore(file){
 try{
 if(file.size>5000000)throw Error();const result=JSON.parse(await file.text());if(result.version!==1)throw Error();
 let v=result.data,a=defaults(),validKey=k=>/^\d{4}-\d\d-\d\d$/.test(k)&&key(date(k))===k;
 if(!['skyr','yog'].includes(v.dairy)||!Array.isArray(v.times)||v.times.length!==4||v.times.some((t,i)=>!/^([01]\d|2[0-3]):[0-5]\d$/.test(t)||(i&&t<=v.times[i-1])))throw Error();
 a.times=v.times;a.dairy=v.dairy;a.likes=v.likes.filter(id=>ids.includes(id));
 for(const [k,o] of Object.entries(v.entries)){if(!validKey(k))throw Error();a.entries[k]={};for(let f of ['weight','waist'])if(typeof o[f]==='number'&&o[f]>0&&o[f]<1000)a.entries[k][f]=o[f];if(['Improving','Steady','Down','Rest week'].includes(o.strength))a.entries[k].strength=o.strength}
 for(const [k,o] of Object.entries(v.dates)){if(!validKey(k))throw Error();a.dates[k]={};for(let i=0;i<4;i++){let m=o[i];if(m&&ids.includes(m.id))a.dates[k][i]={id:m.id,done:!!m.done,dairy:['skyr','yog'].includes(m.dairy)?m.dairy:null}}}
 for(const [k,o] of Object.entries(v.basket)){if(!validKey(k))throw Error();a.basket[k]={};for(let name of [...Object.keys(DATA.db),...extras.map((_,i)=>'extra'+i)])if(o[name])a.basket[k][name]=o[name]}
 loadExtras(a,v);pending=a;modal('Restore progress?',`<p>This replaces the entries on this device with the selected backup, including ${Object.keys(a.entries).length} check-in dates.</p>`,btn('Cancel','close','','ghost')+btn('Restore','applyrestore'))
 }catch{modal('Unable to restore','<p>Choose a JSON backup saved by Daily Plate. Your current data is unchanged.</p>',btn('Try again','prefs'))}
}
document.addEventListener('submit',e=>{
 const f=e.target;e.preventDefault();const data=new FormData(f);if(extraForm(f,data))return;
 if(f.id==='settings'){const times=slots.map((_,i)=>data.get('time'+i));if(times.some((t,i)=>i&&t<=times[i-1])){f.querySelector('.warn').textContent='Choose increasing times from breakfast to dinner.';return}
 state.times=times;state.dairy=data.get('dairy');state.lowSun=data.get('sun')==='low';save();closeSheet();render();notify('Preferences saved');return}
 if(f.matches('.checkForm')){let k=f.dataset.date,entry={...state.entries[k]},fail=msg=>f.querySelector('.warn').textContent=msg;
 for(const t of ['weight','waist']){let val=data.get(t).trim().replace(',','.');if(val&&(!/^\d{1,3}(\.\d{1,2})?$/.test(val)||Number(val)<=0))return fail('Enter a positive number in kg or cm.');if(val)entry[t]=Number(val);else delete entry[t]}
 if(!entry.weight&&!entry.waist)return fail('Enter weight or waist to save.');state.entries[k]=entry;save();closeSheet();render();notify('Check-in saved')}
})
document.addEventListener('input',e=>{if(e.target.id==='search'){search=e.target.value;$('.catalog').innerHTML=filtered()}})
document.addEventListener('change',e=>{
 let f=e.target.form;
 if(f?.id==='economy')$('#savingsTotal').innerHTML=previewSavings(chosenBudget(new FormData(f)));
 if(f?.id==='workout'&&$('#eatAt')){const data=new FormData(f);$('#eatAt').innerHTML=cue(data.get('clock'),data.get('mode'));$('#fuelDetail').innerHTML=fuelDetail(data.get('mode'))}
 if(e.target.id==='strength'){state.entries[progressWeek]??={};state.entries[progressWeek].strength=e.target.value;save();notify('Weekly note saved')}if(e.target.id==='restore'&&e.target.files.length)restore(e.target.files[0])})
sheet.addEventListener('cancel',e=>{e.preventDefault();closeSheet()});sheet.addEventListener('click',e=>{if(e.target===sheet&&e.clientY<sheet.getBoundingClientRect().top)closeSheet()});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-a]');if(!b)return;
 const [a,p,x]=b.dataset.a.split(':'),i=Number(p);
 if(a==='undo'){undoAction?.();$('#toast').classList.remove('show');undoAction=null;return}
 if(!['mark','bought'].includes(a))$('#toast').classList.remove('show');
 if(pageInfo[a]){goto(a);return}
 switch(a){
 case 'microMode':microPlan=!!i;render();document.querySelector('[data-a="microMode:'+i+'"]')?.focus?.({preventScroll:true});break;
 case 'microFilter':gapsOnly=!gapsOnly;render();document.querySelector('[data-a="microFilter"]')?.focus?.({preventScroll:true});break;
 case 'expandMacros':showMacroTable=!showMacroTable;b.setAttribute?.('aria-expanded',String(showMacroTable));break;
 case 'jumpMeals':$('.nutMeals')?.scrollIntoView?.({block:'start'});break;
 case 'nutSpan':nutWeek=!!i;render();break;
 case 'nutNow':sel=today;render();break;
 case 'nutDate':sel=p;nutWeek=false;render();window.scrollTo(0,0);break;
 case 'mealNut':mealNutrition(i);break;
 case 'trainingDays':trainingEditor();break;
 case 'lift':liftSheet(p?p==='yes':training(sel).lift);break;
 case 'logfuel':{const t=training(sel);if(!t.lift||t.mode==='meal')break;saveLift(sel,{lift:t.lift,session:t.session,mode:t.mode,time:t.time,done:!t.done});notify(t.done?'Snack unchecked':'Pre-workout snack logged');break}
 case 'micro':weeklyNutrition(view==='progress'?progressWeek:monday(sel));break;
 case 'deals':comparison();break;
 case 'prices':editPrices();break;
 case 'alt':swapView(p);break;
 case 'pick':editMeal(p,x);break;
 case 'clearSwaps':editMeal();break;
 case 'backMeal':showMeal();break;
 case 'date':sel=p;render();break;
 case 'dayweek':sel=shift(sel,i);render();break;
 case 'week':if(view==='shop')shoppingWeek=shift(shoppingWeek,i);else progressWeek=shift(progressWeek,i);render();break;
 case 'thisweek':shoppingWeek=monday(today);render();break;
 case 'meal':recipe(day(sel)[i].id,i);break;
 case 'recipe':recipe(p);break;
 case 'log':toggle(i);break;
 case 'overnight':recipe('b2',null,true);break;
 case 'fast':recipe('quick');break;
 case 'like':state.likes=state.likes.includes(p)?state.likes.filter(id=>id!==p):[...state.likes,p];save();if(sheet.open)b.outerHTML=fav(p);render();break;
 case 'mark':b.classList.toggle('done');b.setAttribute('aria-pressed',String(b.classList.contains('done')));break;
 case 'assign':assign(p);break;
 case 'choose':case 'confirm':choose(i,x,a==='confirm');break;
 case 'swap':goto('recipes');selecting=i;category='All';render();break;
 case 'cancel':selecting=null;view='home';render();break;
 case 'category':category=p;render();document.querySelector('.tabs button.on')?.scrollIntoView({block:'nearest',inline:'nearest'});break;
 case 'entry':modal('Check-in',checkin(p)+(state.entries[p]?.weight||state.entries[p]?.waist?textbtn('Remove measurement','delete:'+p):''));break;
 case 'delete':{const old=state.entries[p];state.entries[p]={strength:old.strength};save();closeSheet();render();notify('Measurement removed',()=>{state.entries[p]=old;save();render()});break}
 case 'hide':hideBought=!hideBought;render();break;
 case 'bought':{let bag=state.basket[shoppingWeek]??={};bag[p]=!bag[p];save();render();break}
 case 'reset':modal('Reset this week’s list?',`<p>Clear the checks for ${weekName(shoppingWeek)}. Your meals and other weeks will stay the same.</p>`,btn('Cancel','close','','ghost')+btn('Reset','resetyes'));break;
 case 'resetyes':state.basket[shoppingWeek]={};save();hideBought=false;closeSheet();render();break;
 case 'phone':modal('Open on phone',document.getElementById('phoneCode').innerHTML);break;
 case 'prefs':prefs();break;
 case 'prep':prep();break;
 case 'backup':backup();break;
 case 'import':$('#restore').click();break;
 case 'applyrestore':if(pending){state=pending;pending=null;save();goto('home');notify('Backup restored')}break;
 case 'close':closeSheet();break
 }
});
let lastTime=clock();
function refresh(){let n=now(),t=clock();if(sheet.open||document.activeElement?.matches('input,select'))return;
 if(n!==today){today=n;sel=n;shoppingWeek=progressWeek=monday(n);if(view==='home')window.scrollTo(0,0);render()}
 else if(view==='home'&&sel===today&&state.times.some(x=>lastTime<x&&t>=x))render();lastTime=t}
setInterval(refresh,20000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});window.addEventListener('pageshow',refresh);
window.addEventListener('storage',e=>{if(e.key===ns&&e.newValue&&!sheet.open){state=JSON.parse(e.newValue);render()}});
render();
if('serviceWorker' in navigator&&location.protocol==='https:')navigator.serviceWorker.register('./sw.js').catch(()=>{});
