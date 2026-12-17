'use strict'
// Matvaretabellen rows from foods-nb.json in the same column order. Rates in NOK/kg.
// Field six identifies a proxy when the precise product is absent.
const pantryFoods = [
  ["avocado","avokado-ra","avocado","Avokado",99,"",[191,1.8,0.4,19.6,3,0.6,0,19,0.5,31,0,27,0,1,583,0.6,8,2.2,0.09,0.09,2.4,0.3,57,250,7,0]],
  ["tomato","tomat-norsk-ra","tomato","Tomat",49,"",[12,0.4,2.1,0,1,0,0,9,0.2,14,0,7,0,15,245,0.1,44,0.7,0.02,0.02,0.4,0.07,23,30,1,0]],
  ["crushed","tomat-hermetisk","chopped tomatoes","Hakkede tomater",33,"",[21,0.8,3.3,0.2,1,2,0,11,0.7,26,0,12,0,13,290,0.1,56,1.4,0.04,0,0.9,0.12,22,120,24,0]],
  ["paste","tomatpure","tomato paste","Tomatpuré",85,"",[84,4.8,14.5,0.2,2,2,0,45,4.5,39,0,57,1,45,1257,0.6,291,5.2,0.98,0.12,4.4,0.28,94,410,400,0]],
  ["lettuce","isbergsalat-issalat-ra","iceberg lettuce","Isbergsalat",55,"",[12,1,1.8,0,0.6,0.4,0,20,0.4,47,0,9,0,1,245,0.2,18,0.2,0.04,0.02,0.3,0.04,21,30,14,0]],
  ["apple","eple-norsk-uspesifisert-ra","apple","Eple",34,"",[49,0,11,0.1,2,2,0,3,0.1,3,0,4,0,5,63,0,2,0.4,0.01,0.01,0.3,0.05,6,30,0,0]],
  ["pine","ananas-hermetisk-med-egen-saft","pineapple in juice, drained","Ananas i egen juice",57,"",[51,0.3,12.2,0,0.5,1,0,8,0.5,1,0,13,0,11,71,0.1,2,0.1,0.09,0.01,0.3,0.09,5,80,1,0]],
  ["red","lok-gul-norsk-ra","red onion","Rødløk",38,"onion",[30,1,4.4,0,4,0,0,19,0.2,30,0,10,0,3,185,0.2,0,0.1,0.03,0.11,0.2,0.13,30,40,1,0]],
  ["yellow","lok-gul-norsk-ra","yellow onion","Gul løk",24,"",[30,1,4.4,0,4,0,0,19,0.2,30,0,10,0,3,185,0.2,0,0.1,0.03,0.11,0.2,0.13,30,40,1,0]],
  ["pickles","agurker-syltede","pickles","Sylteagurk",49,"",[37,0.7,6.1,0.7,2,0.2,0,17,0.2,8,0,11,0,0,129,0.2,30,0.2,0.04,0.09,0.3,0.04,23,60,825,0]],
  ["parsley","persille-norsk-ra","parsley","Kruspersille",450,"",[32,3.1,1.6,0.4,5,5,0,163,2.5,78,0,35,0,108,841,0.9,933,2.6,0.07,0.11,1.3,0.11,98,100,30,0]],
  ["lime","lime-ra","lime juice","Limesaft",89,"whole lime",[17,0.7,1.7,0.2,3,1,0,33,0.6,8,0,6,0,29,102,0.1,5,0.2,0.03,0.02,0.3,0.04,18,70,2,0]],
  ["zest","lime-ra","lime zest","Limeskall",89,"whole lime",[17,0.7,1.7,0.2,3,1,0,33,0.6,8,0,6,0,29,102,0.1,5,0.2,0.03,0.02,0.3,0.04,18,70,2,0]],
  ["stock","kjottbuljong-tilberedt","prepared halal chicken stock","Halal kyllingbuljong, ferdig blandet",6,"prepared meat broth",[3,0.3,0.2,0.1,0,8,0,1,0,0,0,2,0,0,30,0,0,0,0,0.02,0,0,0,0,440,0]],
  ["butter","smor","lactose-free butter","Laktosefritt smør",145,"butter",[744,1,0.5,82,0,26,10,17,0.1,0,0.1,0,4,0,32,0,821,2.1,0,0.03,0.2,0.02,24,0,440,741]],
  ["parm","parmesan-parmigiano-reggiano-ost","halal lactose-free Parmesan-style cheese","Halal laktosefri parmesanlignende ost",360,"Parmesan",[414,31.1,0,32.2,0,50,0.2,840,0.1,12,1.3,35,23,0,87,4.4,280,0.6,0,0.27,7.3,0.76,590,840,510,276]],
  ["cheddar","cheddar-gulost","halal lactose-free cheddar","Halal laktosefri cheddar",195,"",[389,25,0.3,32,0,30,0.3,660,0.2,31,2.4,24,6,0,70,3.4,387,0.6,0.03,0.28,5.9,0.15,445,40,800,364]],
  ["penne","pasta-naturell-torr","penne, dry","Penne, tørr",34,"",[347,11.9,69.8,1.3,4,0.6,0,25,1,16,0,52,6,0,208,1.4,0,0.1,0.22,0.06,4.8,0.11,174,240,2,0]],
  ["starch","maisstivelse","cornstarch","Maisstivelse",71,"",[355,0,88.8,0,0,0,0,8,0.1,0,0,2,0,null,5,0,0,0,0,0,0,0,13,0,6,0]],
  ["spicy","chilisaus-sot","sriracha","Sriracha",99,"sweet chilli sauce",[205,0.8,43.3,2.9,1,2,0,13,0.7,13,0,10,0,1,130,0.1,39,1.2,0.02,0.03,0.6,0.14,14,null,1176,0]],
  ["vinegar","eddik-7","rice vinegar","Riseddik",98,"vinegar",[4,0.4,0.6,0,0,null,0,3,0.1,0,0,4,1,0,34,0.1,0,0,0,0,0.1,0,10,70,5,0]],
  ["mayo","majones-ekte","mayonnaise","Majones",90,"",[705,1,2,77,0,3,0.6,7,0.3,7,0.3,1,2,0,7,0.2,25,23.1,0.02,0.06,0.2,0.01,31,10,240,25]],
  ["ciabatta","rundstykke-fint-kjopt","ciabatta roll","Ciabatta",97,"white roll",[277,9.2,50.8,3.3,4,0.1,0,16,1,30,0,28,1,1,158,0.9,0,0.9,0.21,0.06,2.9,0.09,101,120,300,0]],
  ["mustard","sennep","mustard","Sennep",69,"",[158,5.7,18.5,6.4,2,1,0,95,1.8,0,0,117,6,0,165,0.7,0,1.8,0.1,0.2,1,0.01,170,90,760,0]],
  ["worc","worcestersaus","halal-compatible Worcestershire sauce","Halalvennlig worcestersaus",220,"",[120,1.4,28.3,0.1,0,1,0,190,10.1,1,0,73,1,0,600,0.4,1,null,0,0.01,0.6,null,31,210,1500,0]],
  ["lightK","ketchup-tomatketchup","reduced-sugar ketchup","Ketchup med mindre sukker",57,"regular ketchup",[110,1,23.6,0.4,4,1,0,13,0.4,27,0,13,0,1,265,0.2,53,1.5,0.05,0.03,1.4,0.1,22,150,678,0]],
  ["pita","pitabrod-fint-kjopt","pita","Pitabrød",62,"",[228,7.7,45.3,1,4,0.1,0,14,0.9,36,0,25,1,1,150,0.9,0,0.3,0.21,0.07,2.5,0.08,91,110,434,0]],
  ["basmati","ris-polert-basmatiris-torr","basmati rice, dry","Basmatiris, tørr",35,"",[354,9.2,76.8,1.1,0.5,2,0,18,0.4,9,0,26,14,0,76,1.5,0,0,0.15,0.05,2.8,0.42,101,270,0,0]],
  ["cookedRice","ris-jasmin-kokt","cooked jasmine rice","Kokt jasminris",12,"",[115,2.4,25.7,0.2,0,0.7,0,0,0,3,0,3,0,0,10,0.5,0,0,0.01,0.01,0.7,0.13,22,40,0,0]],
  ["cookedThigh","kylling-overlar-lar-uten-larklubbe-uten-skinn-ovnsstekt","cooked halal chicken thigh","Stekt halal kyllinglårfilet",224,"",[160,22.5,0,7.8,0,1,0,11,0.8,6,0.2,24,16,3,231,1.8,20,1.3,0.14,0.23,9.9,0.26,190,40,102,20]],
  ["cookedBreast","kylling-filet-stekt-uten-fett","cooked halal chicken breast","Stekt halal kyllingfilet",210,"",[134,29.1,0,2,0,0.6,0,5,0.4,7,0.2,31,13,3,346,0.8,7,0.7,0.18,0.15,17.5,0.57,253,30,59,7]],
  ["coconut","kokosmelk-mager-hermetisk","light coconut milk","Lett kokosmelk",52,"",[72,0.6,0.8,7.1,1,0.7,0,3,0.3,9,0,12,2,0,77,0.2,0,0,0,0,0.2,0.01,18,null,34,0]],
  ["paprika","paprikapulver","smoked paprika","Røkt paprikapulver",270,"",[316,14.1,18.3,12.9,35,null,0,229,21.1,49,0,178,6,1,2280,4.3,4360,29.1,0.33,1.23,12.5,2.14,314,710,68,0]],
  ["peppercorn","pepper-sort","black pepper","Sort pepper",390,"",[277,10.4,38.7,3.3,25,0.5,0,443,9.7,17,0,171,5,0,1329,1.2,51,1,0.11,0.18,2.8,0.29,158,1330,20,0]],
  ["salt","salt-bordsalt-jodert","iodised salt","Salt med jod",26,"",[0,0,0,0,0,2000,0,10,0.3,0,0,76,0,0,89,0.1,0,0,0,0,0,0,1,80,39300,0]],
  ["sesame","sesamfro-uten-skall","sesame seeds","Sesamfrø",140,"",[633,22.7,1.8,57.4,9,0,0,37,5.8,115,0,335,56,0,475,5.8,0,0,0.83,0.12,9.3,0.35,640,1600,26,0]],
  ["ginger","ingefaer-malt","ground ginger","Malt ingefær",380,"",[342,9,60,4.2,14,0.5,0,114,19.8,13,0,214,56,1,1320,3.6,3,0,0.05,0.17,11.1,0.63,168,480,27,0]],
  ["garlicDust","hvitlokspulver","garlic powder","Hvitløkspulver",260,"",[346,16.6,63.7,0.7,9,null,0,79,5.7,47,0,77,24,1,1193,3,0,0.7,0.44,0.14,3.6,1.65,414,530,60,0]],
  ["chilli","chilipulver","chilli powder","Chilipulver",395,"",[312,13.5,14.9,14.3,35,0.5,0,330,17.3,28,0,149,20,1,1950,4.3,2500,38.1,0.25,0.94,13.9,2.09,300,1000,2867,0]],
  ["cayenne","pepper-cayenne-rod","ground cayenne","Kajennepepper",1067,"",[375,12,29.4,17.3,27,0.5,0,148,7.8,106,0,152,9,76,2014,2.5,3640,29.8,0.33,0.92,10.7,2.45,293,370,30,0]],
  ["redChilli","chili-rod-ra","fresh red chilli","Rød chili, fersk",240,"",[35,1.9,5.3,0.4,2,0.5,0,14,1,23,0,23,1,144,322,0.3,89,0.7,0.07,0.08,1.5,0.5,43,130,9,0]],
  ["root","ingefaerrot-ra","fresh ginger","Ingefærrot",99,"",[50,1.8,8.1,0.8,2,0.5,0,16,0.6,11,0,43,1,5,415,0.3,0,0.3,0.02,0.03,1.1,0.16,34,230,13,0]],
  ["mint","mynte-ra","fresh mint","Frisk mynte",870,"",[58,3.5,5.3,0.8,7,0.7,0,221,8.5,110,0,72,1,23,514,1.1,123,5,0.08,0.22,1.9,0.14,67,280,31,0]],
  ["oregano","oregano-torket","dried oregano","Tørket oregano",1990,"",[246,9,21.6,4.3,43,6,0,1597,36.8,237,0,270,5,2,1260,2.7,167,18.3,0.18,0.53,6.1,1.04,148,630,25,0]],
  ["cardamom","kardemomme-malt","ground cardamom","Malt kardemomme",1300,"",[321,10.8,40.4,6.7,28,0.5,0,383,14,null,0,229,null,21,1119,7.5,0,null,0.2,0.18,2.9,0.23,178,380,18,0]],
  ["cinnamon","kanel-malt","ground cinnamon","Malt kanel",550,"",[246,4,28.1,1.2,53,0.5,0,1002,8.3,6,0,60,3,4,431,1.8,18,2.3,0.02,0.04,2,0.16,64,340,10,0]],
  ["cocoa","kakaopulver","unsweetened cocoa","Bakekakao",230,"",[379,22.5,11,21.9,24,3,0,105,11,38,0,523,1,0,3490,10.1,6,0.2,0.1,0.15,5.8,0.07,660,3600,35,0]],
]
const pantryKeys = new Set(pantryFoods.map(([key])=>key))
const pantryProxy = {}
for(const [key,slug,en,no,price,proxy,n] of pantryFoods){
 DATA.db[key]=n.slice(0,5)
 DATA.micros[key]=n.slice(5,25)
 DATA.retinol[key]=n[25]
 DATA.prices[key]=price
 DATA.names[key]=en
 DATA.urls[key]='https://www.matvaretabellen.no/'+slug+'/'
 if(proxy) pantryProxy[key]=proxy
}

// Keep the former sweet chilli proxy available to historical logs.
// Haugen-Gruppen, Go-Tan original sriracha, EPD 4063061. 9.7 g salt / 100 g.
DATA.db.hotSauce = [132,2.1,29,0.3,null]
DATA.micros.hotSauce = [...Array(19).fill(null),3880]
DATA.retinol.hotSauce = null
DATA.prices.hotSauce = 195
DATA.names.hotSauce = 'Sriracha, Go-Tan Original'
DATA.urls.hotSauce = 'https://www.haugen-gruppen.no/pdf/storkjokken/produkter/go-tan/sriracha-sauce_20841'
