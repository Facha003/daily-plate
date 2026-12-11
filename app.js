'use strict';
const $=selector=>document.querySelector(selector), page=$('#page'),sheet=$('#sheet');
const ns='dailyplate.v1', defaults=()=>({dates:{},basket:{},likes:[],entries:{},times:['08:00','12:30','16:00','19:00'],dairy:'yog'});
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
const btn=(txt,a,n='',cls='')=>`<button data-a="${a}" class="btn ${cls}">${n?svg(n,18):''}${txt}</button>`;
const textbtn=(txt,a,n='')=>`<button data-a="${a}" class="textbtn">${n?svg(n,17):''}${txt}</button>`;
const tick=done=>`<span class="tick ${done?'marked':''}">${svg('Check',16)}</span>`;
const im=(id,cls='',lazy=false)=>`<img class="${cls}" src="./images/${id==='s3'?'s2':id}.webp" alt="" ${lazy?'loading="lazy"':''}>`;
const ids=Object.keys(DATA.r), slots=['Breakfast','Lunch','Snack','Dinner'];
const types=id=>({b:'Breakfast',s:'Snack',l:'Lunch',d:'Dinner',q:'No cook'})[id[0]];
const title=id=>DATA.meals[id][0], names={...DATA.names,thigh:'Chicken thighs, skinless',bean:'Black beans, drained',pepper:'Red bell pepper',yog:'Lactose-free Greek yoghurt',skyr:'Q Skyr Naturell',egg:'Eggs',cream:'Lactose-free cream, 18%',milk:'Lactose-free milk, 0.5%',bun:'Burger buns',oil:'Rapeseed oil',choc:'Dairy-free dark chocolate',wrap:'Wholewheat tortillas',beef:'Lean beef mince, 4.5%',steak:'Sirloin steak',shrimp:'Prawns, cooked & peeled',rice:'Brown rice, dry',pasta:'Wholewheat pasta, dry',berry:'Raspberries',nut:'Almonds'};
function amounts(id,dairy=state.dairy){const q={...DATA.r[id]};if(q.yog&&dairy==='skyr'){q.skyr=q.yog;delete q.yog}return q}
function metrics(id,dairy){let v=[0,0,0,0,0];for(const [k,g] of Object.entries(amounts(id,dairy)))DATA.db[k].forEach((x,i)=>v[i]+=x*g/100);return v}
function grams(k,g){if(k==='egg')return `${g/55} ${g===55?'egg':'eggs'}`;if(k==='milk')return g>=1000?`${g/1000} L`:`${g} ml`;if(k==='kiwi')return `${g/80} (${g} g)`;if(k==='wrap'||k==='bun')return `${g/(k==='wrap'?40:70)} × ${k==='wrap'?40:70} g`;return g>=1000?`${g/1000} kg`:`${g} g`}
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
function day(k){return DATA.week[dow(k)].map((base,i)=>{const item=state.dates[k]?.[i]||{},id=item.id||base,dairy=item.dairy||state.dairy;return {base,id,dairy,done:!!item.done,i,v:metrics(id,dairy)}})}
const sum=ms=>[0,1,2,3,4].map(j=>ms.reduce((n,m)=>n+m.v[j],0));
const summary=v=>`${num(v[0])} kcal · ${num(v[1])} g protein`;
const fav=id=>icon('Heart','like:'+id,state.likes.includes(id)?'Remove from favourites':'Save to favourites','heart '+(state.likes.includes(id)?'liked':''));
function focusIndex(ms){let undone=ms.filter(m=>!m.done);if(!undone.length)return -1;if(sel!==today)return undone[0].i;let i=state.times.reduce((n,t,j)=>clock()>=t?j:n,0);return (undone.find(m=>m.i>=i)||undone.at(-1)).i}
function notify(msg,undo){clearTimeout(timer);undoAction=undo;let t=$('#toast');t.innerHTML=esc(msg)+(undo?'<button data-a="undo">Undo</button>':'');t.classList.add('show');timer=setTimeout(()=>{t.classList.remove('show');undoAction=null},4500)}
function changeMeal(k,i,update,msg){let prev=state.dates[k]?.[i];state.dates[k]??={};state.dates[k][i]=update;save();closeSheet();render();notify(msg,()=>{state.dates[k][i]=prev||{};save();render()})}
function toggle(i){const m=day(sel)[i];changeMeal(sel,i,{id:m.id,done:!m.done,dairy:m.done?null:m.dairy},m.done?'Meal unchecked':slots[i]+' logged')}
const pageInfo={home:['Today','CalendarDays'],recipes:['Recipes','BookOpen'],shop:['Shopping','ShoppingBasket'],progress:['Progress','ChartNoAxesCombined']};
function render(){
 $('nav').innerHTML=Object.entries(pageInfo).map(([k,[t,n]])=>`<button data-a="${k}" ${k===view?'class="on" aria-current="page"':''}><span class="navicon">${svg(n)}</span>${t}</button>`).join('');$('.settings').innerHTML=svg('Settings');
 page.innerHTML=(!persistent?'<p class="warn">Local storage is blocked. Changes may be lost on close.</p>':'')+({home:homePage,recipes:recipesPage,shop:shopPage,progress:progressPage})[view]();
 document.title=pageInfo[view][0]+' · Daily Plate'
}
function goto(v){closeSheet();view=v;if(v==='home')sel=today;if(v==='progress')progressWeek=monday(sel);if(v==='recipes'){category='All';search='';selecting=null}if(v==='shop'){shoppingWeek=monday(sel);hideBought=false}render();window.scrollTo(0,0)}
function calendar(){return `<div class="calendar">${icon('ChevronLeft','dayweek:-7','Previous week','flat')}<div class="days">${Array.from({length:7},(_,i)=>{let k=shift(monday(sel),i);return `<button class="${k===sel?'on ':''}${k===today?'now ':''}${day(k).every(m=>m.done)?'dot':''}" data-a="date:${k}" aria-label="${dayName(k)} ${fmt(k)}" aria-pressed="${k===sel}"><span>${dayName(k).slice(0,3)}</span><b>${date(k).getDate()}</b></button>`}).join('')}</div>${icon('ChevronRight','dayweek:7','Next week','flat')}</div>`}
function hero(m){
 if(!m)return `<section class="complete row"><div><h2>All four meals logged</h2><p>You can still adjust any meal below.</p></div>${svg('CircleCheck',46)}</section>`;
 const {id,v,i}=m;
 return `<section class="hero"><div class="desc"><div class="tag">${sel===today?'Up next · '+slots[i]:slots[i]} · ${state.times[i]}</div><h2><button data-a="meal:${i}">${title(id)}</button></h2><div class="meta">${summary(v)}</div><div class="line">${btn('View recipe','meal:'+i,'CookingPot')}${icon('Check','log:'+i,'Log '+slots[i])}</div></div><div class="picture"><button aria-label="View ${esc(title(id))}" data-a="meal:${i}">${im(id)}</button>${fav(id)}</div></section>`
}
function rowMeal(m){let {id,i,v,done}=m;return `<div class="meal ${done?'done':''}"><button data-a="meal:${i}" class="open">${im(id,'thumb')}<div class="grow"><div class="when">${slots[i]} <span>${state.times[i]}</span></div><h3>${title(id)}</h3><div class="meta">${summary(v)}</div></div></button><button aria-label="${done?'Uncheck':'Log'} ${slots[i]}" aria-pressed="${done}" class="check" data-a="log:${i}">${tick(done)}</button></div>`}
function nutrition(ms){
 const target=sum(ms),done=ms.filter(m=>m.done),ate=sum(done),ratio=j=>Math.min(1,ate[j]/target[j]);
 return `<section class="panel nutrition"><div class="row"><h2>Daily nutrition</h2><span>${done.length} of 4 logged</span></div><div class="summary"><div class="ring"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="43" fill="none" stroke="#ffffff30" stroke-width="9"/><circle cx="50" cy="50" r="43" fill="none" stroke="currentColor" stroke-width="9" stroke-linecap="round" pathLength="100" stroke-dasharray="100" stroke-dashoffset="${100*(1-ratio(0))}"/></svg>${svg('Flame',33)}</div><div class="energy"><strong>${num(ate[0])}</strong><span class="sub"> / ${num(target[0])} kcal</span><p>Logged</p></div></div><div class="macros">${['Protein','Carbs','Fat'].map((t,i)=>`<div class="macro"><b>${t}</b><div class="track"><i style="width:${ratio(i+1)*100}%"></i></div><span>${num(ate[i+1])} / ${num(target[i+1])} g</span></div>`).join('')}</div></section>`
}
function checkin(k){let entry=state.entries[k]||{};return `<section class="panel dailycheck"><div class="row"><h2>${entry.weight?'Check-in saved':'Quick check-in'}</h2>${svg('Scale',22)}</div><p class="statushint">${fmt(k,{weekday:'short',day:'numeric',month:'short'})} · Before breakfast, after the bathroom</p><form class="checkForm" data-date="${k}"><div class="measure">${[['weight','Weight','kg'],['waist','Waist','cm']].map(([n,t,u])=>`<label>${t}<span class="control"><input name="${n}" inputmode="decimal" autocomplete="off" placeholder="—" value="${esc(entry[n]||'')}" maxlength="6" aria-label="${t} in ${u}">${u}</span></label>`).join('')}</div><div class="warn" role="alert"></div><button class="btn full ${entry.weight?'ghost':''}" type="submit">${entry.weight?'Update':'Save'} check-in</button><p class="meta">Weight most mornings. Waist once a week at the same spot.</p></form></section>`}
function plain(a,n,t){return `<button class="plainrow" data-a="${a}">${svg(n)}${t}${svg('ChevronRight',17)}</button>`}
function homePage(){
 let ms=day(sel),idx=focusIndex(ms),dateLabel=sel===today?'Today':sel===shift(today,1)?'Tomorrow':sel===shift(today,-1)?'Yesterday':dayName(sel);
 return `<div class="heading"><div><div class="line"><h1>${dateLabel}</h1>${sel!==today?textbtn('Back to today','home'):''}</div><p class="dim">${fmt(sel,{weekday:'long',day:'numeric',month:'long'})}</p></div>${calendar()}</div><div class="columns dashboard"><div class="col">${hero(ms[idx])}<section class="others"><div class="row sectiontitle listtitle"><h2>${idx<0?'Meals':'Other meals'}</h2><span class="counter">${ms.filter(m=>m.done).length} of 4 logged</span></div><div class="meals">${ms.filter(m=>m.i!==idx).map(rowMeal).join('')}</div>${day(shift(sel,1))[0].id==='b2'&&!day(shift(sel,1))[0].done?`<button data-a="overnight" class="quick"><span class="icon">${svg('CookingPot',22)}</span><span class="grow"><b>Prep tonight</b><span class="meta">Tomorrow’s chocolate banana overnight oats</span></span>${svg('ChevronRight')}</button>`:''}<button data-a="fast" class="quick"><span class="icon">${svg('Timer',22)}</span><span class="grow"><b>No time to cook?</b><span class="meta">Swap in a 2-minute banana almond bowl</span></span>${svg('ChevronRight')}</button></section></div><div class="col">${nutrition(ms)}${checkin(sel)}<div class="panel shortcuts">${plain('prep','CookingPot','Prep for the week')}${plain('shop','ShoppingBasket','Weekly shopping list')}${plain('prefs','SlidersHorizontal','Meal times & preferences')}</div></div></div>`
}

const tags=['All','Breakfast','Lunch','Dinner','Snack','No cook','Saved'];
function filtered(){
 let list=ids.filter(id=>(category==='All'||(category==='Saved'?state.likes.includes(id):types(id)===category))&&(!search||searchKey([title(id),...Object.keys(amounts(id)).flatMap(k=>[label(k),norsk[k]])].join(' ')).includes(searchKey(search))));
 return list.map(id=>`<article class="food"><button data-a="recipe:${id}" class="main">${im(id,'',true)}<div class="copy"><span class="tag">${types(id)}</span><h3>${title(id)}</h3><span class="meta">${summary(metrics(id))}</span></div></button>${fav(id)}</article>`).join('')||`<div class="empty">${category==='Saved'&&!search?'Tap the heart on a recipe to save it.':'No matches. Try a different ingredient.'}</div>`
}
function recipesPage(){return `<div class="heading"><div><h1>${selecting===null?'Recipes':'Swap '+slots[selecting].toLowerCase()}</h1>${selecting!==null?textbtn('Cancel swap','cancel'):''}</div><div class="search">${svg('Search')}<input id="search" type="search" placeholder="Search in English or Norwegian" aria-label="Search meals or ingredients" value="${esc(search)}"></div></div><div class="tabs">${tags.map(t=>`<button class="pill ${category===t?'on':''}" data-a="category:${t}">${t==='Saved'?svg('Heart',16):''}${t}</button>`).join('')}</div><div class="catalog">${filtered()}</div>`}
const groups=[['Meat, seafood & eggs','thigh beef steak salmon cod shrimp egg'],['Dairy','yog skyr milk cream'],['Grains & bread','rice oats pasta wrap bun corn'],['Nuts & chocolate','nut choc'],['Fruit & vegetables','berry banana kiwi potato broccoli cucumber carrot pepper cabbage onion garlic bean'],['Sauces & oil','lemon oil soy salsa ketchup honey'],['Seasonings & extras','extras']];
const extras=['Smoked paprika','Black pepper','Cayenne','Chilli flakes','Cinnamon','Iodised salt','Espresso (optional)'];
function groceries(w){
 let list={};for(let i=0;i<7;i++)for(let m of day(shift(w,i)))for(let [k,g] of Object.entries(amounts(m.id,m.dairy)))list[k]=(list[k]||0)+g;
 return groups.map(([g,v])=>[g,v==='extras'?extras.map((s,i)=>['extra'+i,s,'']):v.split(' ').filter(k=>list[k]).map(k=>[k,label(k),grams(k,list[k])])])
}
function weeks(w){return `<div class="navweeks">${icon('ChevronLeft','week:-7','Previous week')}<b>${weekName(w)}</b>${icon('ChevronRight','week:7','Next week')}</div>`}
function shopPage(){
 let w=shoppingWeek,gs=groceries(w),checked=state.basket[w]||{},all=gs.flatMap(g=>g[1]),ct=all.filter(([k])=>checked[k]).length;
 return `<div class="heading"><div><h1>Shopping list</h1><p class="dim">One week · Norwegian grocery names</p></div>${weeks(w)}</div><div class="row"><button class="pill ${hideBought?'on':''}" data-a="hide">${hideBought?'Show all':'Hide checked'}</button>${w!==monday(today)?textbtn('This week','thisweek'):''}${textbtn('Reset list','reset','RotateCcw')}</div><div class="row shophead"><div class="grow"><div class="track"><i style="width:${ct/all.length*100}%"></i></div></div><b>${ct} / ${all.length}</b></div>${hideBought&&ct===all.length?'<p class="hint">All items checked for this week.</p>':''}<p class="small shopnote">Look for halal labels on chicken and beef. Check dairy packaging for <b lang="nb">laktosefri</b>. Stock varies by store.</p><div class="shopping">${gs.map(([g,items])=>{let shown=items.filter(([k])=>!hideBought||!checked[k]);return shown.length?`<section class="panel"><h3>${g}</h3>${shown.map(([k,t,amount])=>`<button data-a="bought:${k}" aria-pressed="${!!checked[k]}" class="item ${checked[k]?'done':''}">${tick(checked[k])}<span class="grow">${ingredientName(k,t,true)}</span><strong>${amount}</strong></button>`).join('')}</section>`:''}).join('')}</div><p class="small">Net weights for the selected week. Swaps update the quantities. Allow extra for trimming. Pantry items are a checklist.</p>${textbtn('Prep for the week','prep','ChefHat')}`
}
function stats(w){let days=Array.from({length:7},(_,i)=>({k:shift(w,i),...state.entries[shift(w,i)]})),v=days.map(x=>x.weight).filter(x=>x>0);return {days,count:v.length,avg:v.length>=3?v.reduce((a,b)=>a+b,0)/v.length:null,waist:days.find(x=>x.waist)?.waist||null}}
const diff=(a,b,u)=>a&&b?`${a>b?'+':''}${(a-b).toFixed(2)} ${u}`:'—';
function chart(w){let points=Array.from({length:28},(_,i)=>[i,state.entries[shift(w,i-21)]?.weight]).filter(x=>x[1]);if(points.length<2)return '<p class="small">Your four-week weight trend will appear after two check-ins.</p>';let min=Math.min(...points.map(x=>x[1])),max=Math.max(...points.map(x=>x[1])),coords=points.map(([i,v])=>[12+i*(376/27),90-70*((v-min)/(max-min||1))]);
 return `<svg viewBox="0 0 400 128" role="img" aria-label="Four weeks of logged weight, ${min} to ${max} kilograms">${[20,55,90].map(y=>`<path d="M10 ${y}H390" stroke="#dde6dc"/>`).join('')}<polyline points="${coords.map(p=>p.join(',')).join(' ')}" fill="none" stroke="#458257" stroke-width="2.6"/>${coords.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4.5" fill="#1a5137"/>`).join('')}<g font-size="14" fill="#536757"><text x="9" y="118">${fmt(shift(w,-21))}</text><text x="390" y="118" text-anchor="end">${fmt(shift(w,6))}</text></g></svg>`}
function progressPage(){
 let w=progressWeek,st=stats(w),prev=stats(shift(w,-7)),chosen=monday(sel)===w?sel:w;
 return `<div class="heading"><div><h1>Progress</h1><p class="dim">Compare complete weeks.</p></div>${weeks(w)}</div><div class="columns"><div class="col"><section class="panel"><div class="row"><h2>Weekly average</h2><span class="small">${st.count} of 7 weigh-ins</span></div><div class="weights"><div><span>Weight</span><b>${st.avg?st.avg.toFixed(2)+' kg':'—'}</b></div><div><span>vs last week</span><b>${diff(st.avg,prev.avg,'kg')}</b></div><div><span>Waist change</span><b>${diff(st.waist,prev.waist,'cm')}</b></div></div><div class="chart">${chart(w)}</div><p class="small">Average from 3 or more mornings. Waist uses the first reading each week.</p></section><section class="panel weekly"><h2>Check-in history</h2>${st.days.map(({k,weight,waist})=>`<button class="item" data-a="entry:${k}"><span class="grow">${dayName(k).slice(0,3)} ${fmt(k)}</span><b>${weight?weight+' kg':''}</b><span class="small">${waist?' · '+waist+' cm':''}</span>${svg(weight||waist?'ChevronRight':'Plus',18)}</button>`).join('')}</section></div><div class="col">${checkin(chosen)}<section class="panel"><h3>How was your strength?</h3><label class="field block space"><select id="strength" aria-label="Training strength this week">${['','Improving','Steady','Down','Rest week'].map(x=>`<option value="${x}" ${state.entries[w]?.strength===x?'selected':''}>${x||'Choose for this week'}</option>`).join('')}</select></label></section><section class="panel rules"><h2>When to adjust</h2><p>Keep your intake steady for the first two weeks if you feel well. Use typical weeks and compare similar lifts.</p><p><b>Stay the course</b> if you lose about 0.2–0.5 kg a week or your waist shrinks while strength holds.</p><p><b>Consider adding 100–150 kcal</b> if loss stays above 0.5 kg per week or recovery suffers.</p><p><b>Check portions</b> if both weight and waist are flat for three consistent weeks. If fat loss is still the goal, consider 100 kcal less.</p></section></div></div>`
}
function modal(t,body,actions='',head=''){
 sheet.innerHTML=`<div class="modalhead"><h3 class="grow">${t}</h3>${head}${icon('X','close','Close')}</div><div class="modalbody">${body}</div>${actions?`<div class="modalfoot">${actions}</div>`:''}`;
 if(!sheet.open)sheet.showModal();document.body.classList.add('open');sheet.scrollTop=0
}
function closeSheet(){sheet.close();document.body.classList.remove('open');recipeCtx=null}
const hacks={s1:'Use lactose-free milk. Coffee is optional.',d2:'Cook both beef patties to 71°C in the centre.',d6:'Cook steak to 63°C inside, then let it rest for 3 minutes.',l7:'Use freshly cooked rice or promptly chilled rice. Reheat leftovers only once, to 74°C.'};
const factbar=v=>`<div class="facts">${['kcal','Protein','Carbs','Fat','Fibre'].map((t,j)=>`<div><b>${num(v[j])}${j?' g':''}</b><span>${t}</span></div>`).join('')}</div>`;
function recipe(id,i=null,preview=false){
 recipeCtx={id,i};let m=i===null?null:day(sel)[i],dairy=m?.dairy||state.dairy,q=amounts(id,dairy),steps=DATA.meals[id][1].replace(/yoghurt/gi,dairy==='skyr'?'Skyr':'yoghurt').split(/(?<=\.) /),info=hacks[id]||(q.thigh?'Cook chicken to 74°C in the thickest part.':q.cod||q.salmon?'Cook fish to 63°C in the thickest part.':'');
 let acts=m?`${icon('ArrowLeftRight','swap:'+i,'Swap meal')}${btn(m.done?'Undo log':'Log '+slots[i].toLowerCase(),'log:'+i,m.done?'RotateCcw':'Check')}`:selecting===null?btn('Use on my plan','assign:'+id,'Plus'):btn('Use for '+slots[selecting].toLowerCase(),'choose:'+selecting+':'+id,'Check');
 if(preview)acts=btn('Close recipe','close');
 modal(preview?'Prep for '+fmt(shift(sel,1)):m?`${slots[i]} · ${fmt(sel)}`:types(id),`<div class="recipehead">${im(id)}<div><h2>${title(id)}</h2><p class="small">1 serving${m?' · '+state.times[i]:''}</p></div></div>${factbar(metrics(id,dairy))}<h3>Ingredients</h3>${(q.thigh||q.beef||q.steak||q.salmon||q.cod||q.potato||q.rice||q.pasta)?'<p class="small">Weigh meat, fish and potatoes raw. Weigh rice and pasta dry.</p>':''}${Object.entries(q).map(([k,g])=>`<button class="item ingredient" data-a="mark" aria-pressed="false">${tick(false)}<span class="grow">${ingredientName(k,label(k))}</span><strong>${grams(k,g)}</strong></button>`).join('')}<h3>Method</h3>${steps.map((st,j)=>`<button class="step" data-a="mark" aria-pressed="false"><span class="tick">${j+1}</span><span class="grow">${st}</span></button>`).join('')}${info?`<p class="hint space">${info}</p>`:''}${m&&id!==m.base?textbtn('Restore '+title(m.base),'choose:'+i+':'+m.base,'RotateCcw'):''}`,acts,fav(id))
}
function assign(id){
 modal('Use this meal',`<p>Choose a meal to replace on <b>${dayName(sel)}, ${fmt(sel)}</b> with ${title(id)}. The shopping list will update too.</p><div class="space">${day(sel).map(m=>`<button class="cardbutton" data-a="choose:${m.i}:${id}">${im(m.id,'thumb')}<span class="grow"><b>${slots[m.i]}${m.done?' · Logged':''}</b><span class="small">${title(m.id)}</span></span>${svg('ArrowLeftRight',17)}</button>`).join('')}</div>`)
}
function choose(i,id,confirmed){
 let m=day(sel)[i];if(m.done&&!confirmed){modal('Replace logged meal?',`<p>Replacing ${title(m.id)} will remove its logged nutrients and put ${title(id)} on the plan.</p>`,btn('Cancel','close','','ghost')+btn('Replace meal',`confirm:${i}:${id}`));return}
 selecting=null;view='home';changeMeal(sel,i,{id,done:false},'Meal replaced');window.scrollTo(0,0)
}

function prep(){
 modal('Prep for the week',`<p>For the original seven-day menu. If you swapped meals, use the quantities on your shopping list.</p>
 <h3>Portion the chicken</h3><p>Use halal boneless, skinless thighs. Portion 4 × 175 g, 3 × 150 g and 1 × 200 g. Freeze portions for later in the week and thaw in the fridge.</p>
 <h3>Four rice portions</h3><p>Cook 300 g dry brown rice and split the cooked weight into four. Cool quickly in shallow containers, ideally within an hour. Refrigerate only what you will eat within 24 hours and freeze the rest promptly. Reheat once to 74°C.</p>
 <h3>Beans and pasta</h3><p>Drain 240 g black beans. Use 80 g on Monday and Tuesday and freeze the last 80 g for Sunday. On Thursday cook 160 g dry pasta, divide in half, and cool and refrigerate Friday’s portion promptly.</p>
 <h3>For crispy fries</h3><p>Pat dry, use the measured oil and spread in a single layer. Check fries after 15 minutes and wedges after 20 at 200°C.</p>
 <h3>Food safety</h3><p>Keep raw meat separate from sauce and vegetables. Check the centre with a thermometer. Cook poultry to 74°C, mince to 71°C, and fish and steak to 63°C. Rest steak for 3 minutes. Boil imported frozen berries for 1 minute before using cold.</p>
 <div class="sectionsep"></div><p class="small"><a target="_blank" rel="noopener" href="${DATA.urls.berries}">Mattilsynet · Berries</a> · <a href="${DATA.urls.ricesafe}" target="_blank" rel="noopener">Rice and pasta</a> · <a target="_blank" rel="noopener" href="https://www.foodsafety.gov/food-safety-charts/safe-minimum-internal-temperatures">Cooking temperatures</a></p>`,btn('Shopping list','shop','ShoppingBasket'))
}
function prefs(){
 modal('Preferences',`<form id="settings"><h3>Meal times</h3><p class="small">Your phone’s local time determines the featured meal. These times do not send notifications.</p><div class="measure">${slots.map((t,i)=>`<label class="field">${t}<input required type="time" name="time${i}" value="${state.times[i]}"></label>`).join('')}</div><label class="field">Dairy for unlogged meals<select name="dairy"><option value="yog">Lactose-free Greek yoghurt</option><option value="skyr" ${state.dairy==='skyr'?'selected':''}>Q Skyr Naturell</option></select></label><p class="small">Skyr is lactose-reduced. Use it if you tolerate it. The switch keeps portion weights and updates your nutrition and groceries.</p><div class="warn" role="alert"></div><button class="btn full" type="submit">Save preferences</button></form>
 <div class="sectionsep"></div><h3>On your iPhone</h3><p>Open in Safari, tap Share and choose Add to Home Screen. Turn on Open as Web App, then tap Add. Open from that icon before you start logging.</p>
 <h3>Your data</h3><p class="small">Saved on this device in this browser only. A new browser or Home Screen installation may have separate storage. Clearing site data removes your entries.</p>${plain('backup','Download','Back up progress')}${plain('import','Upload','Restore a backup')}<input hidden type="file" accept="application/json,.json" id="restore">
 <details><summary>Nutrition and ingredients</summary><p class="small">Estimates per serving include sauces, breading and cooking oil. Dry spices and coffee are excluded. Use halal chicken and beef and check packaged ingredients. Values can vary by brand. Photos illustrate the dishes.</p>${Object.keys(DATA.db).sort().map(k=>`<a class="item" href="${DATA.urls[k]}" rel="noopener" target="_blank">${label(k)}</a>`).join('')}</details>`)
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
 pending=a;modal('Restore progress?',`<p>This replaces the entries on this device with the selected backup, including ${Object.keys(a.entries).length} check-in dates.</p>`,btn('Cancel','close','','ghost')+btn('Restore','applyrestore'))
 }catch{modal('Unable to restore','<p>Choose a JSON backup saved by Daily Plate. Your current data is unchanged.</p>',btn('Try again','prefs'))}
}
document.addEventListener('submit',e=>{
 const f=e.target;e.preventDefault();const data=new FormData(f);
 if(f.id==='settings'){const times=slots.map((_,i)=>data.get('time'+i));if(times.some((t,i)=>i&&t<=times[i-1])){f.querySelector('.warn').textContent='Choose increasing times from breakfast to dinner.';return}
 state.times=times;state.dairy=data.get('dairy');save();closeSheet();render();notify('Preferences saved');return}
 if(f.matches('.checkForm')){let k=f.dataset.date,entry={...state.entries[k]},fail=msg=>f.querySelector('.warn').textContent=msg;
 for(const t of ['weight','waist']){let val=data.get(t).trim().replace(',','.');if(val&&(!/^\d{1,3}(\.\d{1,2})?$/.test(val)||Number(val)<=0))return fail('Enter a positive number in kg or cm.');if(val)entry[t]=Number(val);else delete entry[t]}
 if(!entry.weight&&!entry.waist)return fail('Enter weight or waist to save.');state.entries[k]=entry;save();closeSheet();render();notify('Check-in saved')}
})
document.addEventListener('input',e=>{if(e.target.id==='search'){search=e.target.value;$('.catalog').innerHTML=filtered()}})
document.addEventListener('change',e=>{if(e.target.id==='strength'){state.entries[progressWeek]??={};state.entries[progressWeek].strength=e.target.value;save();notify('Weekly note saved')}if(e.target.id==='restore'&&e.target.files.length)restore(e.target.files[0])})
sheet.addEventListener('cancel',e=>{e.preventDefault();closeSheet()});sheet.addEventListener('click',e=>{if(e.target===sheet&&e.clientY<sheet.getBoundingClientRect().top)closeSheet()});
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-a]');if(!b)return;
 const [a,p,x]=b.dataset.a.split(':'),i=Number(p);
 if(a==='undo'){undoAction?.();$('#toast').classList.remove('show');undoAction=null;return}
 if(!['mark','bought'].includes(a))$('#toast').classList.remove('show');
 if(pageInfo[a]){goto(a);return}
 switch(a){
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
