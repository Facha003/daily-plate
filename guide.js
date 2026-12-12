'use strict';
// The lesson follows the current ingredients, including saved portions and substitutions.
const foodText=k=>({white:'jasmine rice',milk1:'milk',wrap:'wholewheat tortillas',thigh:'chicken thigh',yog:'Greek yoghurt',egg:'eggs',skyr:'Skyr'}[k]||word(k));
const sentenceCase=t=>t[0].toUpperCase()+t.slice(1);
const verbFor=(k,v)=>v+(['oats','berry','nut','egg','wrap','potato','blue','corn','shrimp'].includes(k)?'':'s');
function leading(q,n){
 return Object.keys(q).filter(k=>q[k]*DATA.db[k][n]>0).sort((a,b)=>q[b]*DATA.db[b][n]-q[a]*DATA.db[a][n])
}
function foodPair(keys){
 return keys.slice(0,2).map(foodText).join(' and ')
}
function highlights(m){
 const q=m.q;
 const from=(k,i)=>measureMicro(DATA.micros[k][i]*q[k]/100,i);
 if(q.salmon)return 'Salmon adds omega-3 fats and about '+from('salmon',1)+' of vitamin D. Your body uses vitamin D to absorb calcium.';
 if(q.beef||q.steak)return 'The beef provides about '+from(q.beef?'beef':'steak',3)+' of iron. Iron helps your blood carry oxygen.';
 const plant=['spinach','pasta','oats','rice','wrap','bean','bread'].find(k=>q[k]);
 const vitC=['pepper','kiwi','berry','cabbage','broccoli'].find(k=>q[k]&&DATA.micros[k][8]*q[k]/100>=10);
 if(plant&&vitC)return sentenceCase(foodText(vitC))+' '+verbFor(vitC,'add')+' about '+from(vitC,8)+' of vitamin C. This helps your body absorb iron from '+foodText(plant)+'.';
 if(q.egg&&q.milk)return 'The fortified milk and eggs both provide vitamin D, which helps you absorb the calcium in the milk.';
 if(q.carrot)return 'Carrots add beta-carotene. Your body can turn it into vitamin A, which helps you see in dim light.';
 const dairy=['milk','milk1','skyr','yog'].find(k=>q[k]);
 if(dairy)return sentenceCase(foodText(dairy))+' supplies about '+from(dairy,2)+' of calcium for bones, teeth and muscle function.';
 if(q.pepper)return 'Red pepper adds about '+from('pepper',8)+' of vitamin C, which helps you absorb iron from plant foods.';
 if(q.spinach)return 'Spinach supplies plant iron. Try a little red pepper on the side for vitamin C to help you absorb it.';
 return 'Try mixing vegetables of different colours through the week to vary the vitamins you get.'
}
function technique(m){
 const q=m.q;
 if(m.old)return 'Keep the main ingredients you enjoyed. Next time change just one flavour or texture and see which version you prefer.';
 switch(m.id){
 case 'plate':return platePair(m.map);
 case 'b1':return q.oats&&m.map.oats==='oats'?'Toast the oats and let them cool before layering. The crunch makes a soft bowl more interesting without changing the ingredients.':'Keep the crunchy topping separate until you eat. The fruit brings sweetness and the dairy adds tang.';
 case 'b2':return m.map.oats==='corn'?'Add the cereal at the last minute so it stays crisp. Keep the same fruit and dairy when you change the base.':'Mash some fruit into the oats for sweetness. Leave the rest in pieces to change the texture of each spoonful.';
 case 'b3':return q.bread?'Toast makes a crisp base for a soft topping. You can use the same fruit and dairy on oats another day.':'Blending oats changes their texture while keeping their fibre. Try the same base as porridge with the fruit on top.';
 case 's1':return 'Pair something you can chew with a drink. Fruit adds a fresh contrast to the creamy milk. Espresso is optional.';
 case 's2':return 'Layer the soft and crunchy parts just before serving. Use another fruit you enjoy when it costs less.';
 case 's3':return 'A drink counts towards the meal too. If this feels like a lot at once, save part of the milk for later.';
 case 'l1':return 'Start with chicken and a grain. Add a crisp vegetable for bite and a tangy dressing to balance the smoky seasoning. You can reuse that combination in a wrap.';
 case 'l2':return 'Toast the outside for crunch. Keep wetter vegetables on the side so the filling holds together.';
 case 'l3':return 'Brown the chicken first, then stir-fry the vegetables briefly. A hot pan gives you browned edges and a crisp centre.';
 case 'l4':return 'Put crisp chicken next to cool slaw. Keep them apart until serving so the coating stays crunchy.';
 case 'l5':return 'A cool, tangy dressing ties the grain and crunchy vegetables together. Pack it separately for a firmer salad.';
 case 'l6':return 'Use a thin layer of dairy to help the crumbs stick. Add the sauce at the table so the crust stays crisp.';
 case 'l7':return 'Use small, evenly cut vegetables. A mix of textures makes each forkful interesting even with a simple grain base.';
 case 'd1':return q.honey?'Brush on the sweet glaze near the end so it browns without burning. Roasting the vegetables brings out their sweetness too.':'Roasting brings out the vegetables’ sweetness. Leave space between the pieces so they brown.';
 case 'd2':return 'Look at the bread and the side together when you choose portions. Both supply carbs. Cool slaw adds crunch next to a hot filling.';
 case 'd3':return 'Take the pan off the heat before stirring in the dairy. You can use this trick to make a creamy sauce for another vegetable.';
 case 'd4':return 'Stir a little warm water into the dairy off the heat. A thin sauce coats the whole dish without needing much more of it.';
 case 'd5':return 'Pair a warm, spicy topping with cool vegetable ribbons. Change the heat first and keep the other flavours the same.';
 case 'd6':return 'Cook the vegetables in the same pan after the meat is done. They pick up the browned bits, so you get more flavour from the same ingredients.';
 case 'd7':return 'Spread the toppings across the base and keep the crunchy salad on the side. Try turning these same ingredients into wraps.';
 case 'quick':return 'Use this as a full meal swap. Keep the dry ingredients in a jar and add the fruit and dairy when you eat.';
 default:return 'Mix soft and crunchy foods and taste before seasoning.'
 }
}
function feelHint(m){
 if(m.id==='quick')return 'This is a full meal. If it feels heavy, try eating the fruit earlier and the rest later. Count the bowl once.';
 if(m.id.startsWith('s'))return 'This snack may take the edge off hunger between meals. If you feel full but sleepy, record those separately.';
 if(['l1','l3','l7','plate'].includes(m.id)){
  const vegetables=Object.fromEntries(Object.entries(m.q).filter(([k])=>['cabbage','spinach','pepper','carrot','onion','cucumber','broccoli'].includes(k)));
  const weight=Object.values(vegetables).reduce((a,b)=>a+b,0);
  if(weight){
   const base=['rice','white','potato','wrap','pasta'].find(k=>m.q[k]);
   const protein=m.q.thigh||m.q.breast?'chicken':m.q.salmon?'salmon':'beef';
   return 'Beyond the '+protein+' and '+foodText(base)+', '+weight+' g of vegetables add '+showValue(calculate(vegetables)[4])+' g of fibre and extra volume. You may stay full longer. Check your alertness separately.'
  }
 }
 if(m.id==='d2')return 'Bread and a side make this a substantial meal. If it feels heavy, try saving part of the side for later and see how that feels.';
 if(m.id==='b2'&&m.q.oats)return 'Soaking plumps the oats up with liquid. It can feel like a big breakfast. Notice how hungry you are before lunch.';
 if(m.id==='l2'&&m.q.wrap)return 'Two wraps make it easy to split lunch. If you feel too full after both, save one for later and compare.';
 if(m.v[4]>=10)return 'There’s quite a bit of fibre here. You may feel full for longer. If you feel uncomfortably full, try splitting the portion.';
 if(m.v[3]>26)return 'This is a richer meal. It may sit heavily if you eat it just before moving around. Try allowing more time to digest.';
 if(m.v[4]<4)return 'This has relatively little fibre. If you get hungry soon, try a wholegrain base or add a vegetable next time.';
 return 'The protein and fibre may help you feel satisfied between meals. Notice how long that lasts and whether you feel alert or sleepy.'
}
function compareBase(m,editable){
 if(m.old||!m.map||m.id==='b3')return '';
 const role=['rice','potato','pasta','oats','wrap','nut','kiwi'].find(k=>m.map[k]&&options(m.id,k).length);
 if(!role)return '';
 const active=m.map[role],all=[role,...options(m.id,role)];
 const other=(active==='rice'&&all.includes('white'))?'white':all.find(k=>k!==active&&k!=='none');
 if(!other||active==='none')return '';
 const next=buildMeal(m.id,m.dairy,{...m.map,[role]:other}),g=serving(m.id,role,other,m.weights[role]);
 const fibre=Number((next.v[4]-m.v[4]).toFixed(1));
 return `<div class="guideSwap"><b>Change one ingredient</b><p>Replace ${foodText(active)} with ${g} g of ${foodText(other)}${['rice','white','pasta'].includes(other)?' (dry)':''}.</p>
 <span>${signed(next.v[0]-m.v[0],' kcal')} · ${fibre>0?'+':''}${fibre} g fibre · ${signed(next.price-m.price,' kr')}</span>${editable?textbtn('Compare swaps','alt:'+role,'ArrowLeftRight'):''}</div>`
}
function lastFeeling(m){
 if(!m.map)return '';
 for(const k of Object.keys(state.dates).filter(k=>k<sel).sort().reverse()){
  for(const [i,r] of Object.entries(state.dates[k])){
   if(r.id!==m.id||!r.done||!(r.hunger||r.alertness))continue;
   const past=day(k)[i];
   if(past&&JSON.stringify(past.q)===JSON.stringify(m.q))return `<p class="pastFeel">You marked this meal <b>${feelingText(r).toLowerCase()}</b> on ${fmt(k)}.</p>`
  }
 }
 return ''
}
function explainMeal(m,opened=false,editable=false){
 if(m.id==='fuel')return '';
 const p=leading(m.q,1),c=leading(m.q,2),f=leading(m.q,4);
 const protein=sentenceCase(foodText(p[0])),carbs=sentenceCase(foodText(c[0]));
 const fibre=f.length?' You get fibre from '+foodPair(f)+'.':'';
 const carbLine=(p[0]===c[0]?carbs+' also '+verbFor(c[0],'provide'):carbs+' '+verbFor(c[0],'provide'))+' carbs your muscles can use for energy.'+fibre;
 const rows=[['UtensilsCrossed','Fuel and recovery',protein+' '+verbFor(p[0],'provide')+' protein for muscle repair. '+carbLine],['Leaf','One nutrient to notice',highlights(m)],['Clock3','How it might feel',feelHint(m)],['ChefHat','Use this idea again',technique(m)]];
 return `<details class="why" ${opened?'open':''}><summary>${svg('BookOpen',19)}<span class="grow">Why this meal works</span>${svg('ChevronDown',18)}</summary>
 <div class="lesson">${rows.map(([ic,t,s])=>`<div class="learnRow">${svg(ic,18)}<div><b>${t}</b><p>${s}</p></div></div>`).join('')}
 ${lastFeeling(m)}${compareBase(m,editable)}
 <details class="timing"><summary>Eating before activity</summary><p>Try a main meal 2–3 hours before. With only an hour, try a smaller portion such as fruit and have the rest later. See what sits well for you.</p></details>
 <p class="meta">Food supplies energy even if you don’t feel a boost. Sleep, timing and portion size can also affect how you feel. Sources are in Preferences.</p></div></details>`
}
const feelings={hunger:['Hungry','Satisfied','Too full'],alertness:['Sleepy','Okay','Alert']};
function feelingText(r){return Object.keys(feelings).map(k=>feelings[k].includes(r?.[k])?r[k]:'').filter(Boolean).join(' · ')}
function feelingControls(i){
 const r=state.dates[sel]?.[i];
 if(!r?.done||i>=4)return '';
 return `<details class="feedback"><summary>${svg('Clock3',18)}<span class="grow">${feelingText(r)||'How did you feel 2 hours later?'}</span>${svg('ChevronDown',16)}</summary>
 <p class="small">Optional. Think back to roughly two hours after eating. Tap again to clear.</p>
 ${Object.entries(feelings).map(([k,list])=>`<div class="feelGroup" role="group" aria-label="${k}">${list.map((t,j)=>`<button data-a="feel:${i}:${k}" data-index="${j}" aria-pressed="${r[k]===t}">${t}</button>`).join('')}</div>`).join('')}</details>`
}
function setFeeling(i,k,b){
 const row=state.dates[sel]?.[i],value=feelings[k]?.[b.dataset.index];
 if(!row?.done||!value)return;
 if(row[k]===value)delete row[k];else row[k]=value;
 const root=b.closest('.feedback');
 root.querySelector('summary span').textContent=feelingText(row)||'How did you feel 2 hours later?';
 for(const el of b.parentNode.children)el.setAttribute('aria-pressed',String(el.textContent===row[k]));
 save();render()
}
function readingLinks(){
 return `<details><summary>How food works · sources</summary>${[
 ['Helsenorge · Building a plate','https://www.helsenorge.no/kosthold-og-ernaring/slik-setter-du-sammen-et-sunt-kosthold/'],
 ['Helsenorge · Dietary advice','https://www.helsenorge.no/kosthold-og-ernaring/kostradene'],
 ['NHS · Protein, fibre and fullness','https://www.nhs.uk/better-health/lose-weight/healthy-eating-when-trying-to-lose-weight/'],
 ['NIH · Vitamin C and iron','https://ods.od.nih.gov/factsheets/VitaminC-consumer/'],
 ['NHS · Vitamins and minerals','https://www.nhs.uk/conditions/vitamins-and-minerals/'],
 ['Olympiatoppen · Meal timing','https://olympiatoppen.no/fagomrader/idrettspsernaering/faktaark/fakta-om-mat-og-drikke-for-trening/'],
 ['Cleveland Clinic · Sleepiness after meals','https://my.clevelandclinic.org/health/diseases/food-coma'],
 ['NHS · Persistent tiredness','https://www.nhs.uk/symptoms/tiredness-and-fatigue/']
 ].map(([t,u])=>`<a class="item" href="${u}" target="_blank" rel="noopener">${t}</a>`).join('')}</details>`
}
