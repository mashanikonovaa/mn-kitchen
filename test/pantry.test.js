// Фраза → продукты. «-id» значит «точно нет», «?слово» — не узнали.
const phrases=[
 ['яйца, шпинат, немного феты','egg spinach feta'],
 ['яйца помидоры сыр немного феты и курица','egg tomato cheese feta chicken'],
 ['У меня есть три яйца, полкило фарша и пачка гречки','egg:3 mince:500 buckwheat'],
 ['фарш из индейки, макароны, томатная паста','turkey pasta tomatopaste'],
 ['200 грамм феты и 3 помидора','feta:200 tomato:360'],
 ['помидоры 3 штуки, огурцы 2','tomato:360 cucumber:240'],
 ['курица 500 г яйца 5 штук','chicken:500 egg:5'],
 ['греческий йогурт, гречка, грецкие орехи','yogurt buckwheat nuts'],
 ['оливковое масло и оливки, маслины','oil olives'],
 ['сливочное масло, сливки, сливы','butter cream fruit'],
 ['творожный сыр, творог, сыр','creamcheese cottage cheese'],
 ['арахисовая паста, арахис','peanutbutter peanuts'],
 ['рис, рисовая мука, мука','rice riceflour flour'],
 ['цветная капуста, капуста, квашеная капуста','cauliflower cabbage sauerkraut'],
 ['черный перец, болгарский перец','spices pepper'],
 ['зелёный лук, лук, зелень','herbs onion'],
 ['стручковая фасоль и банка фасоли','greenbeans beans'],
 ['печень куриная, печенье','liver cookies'],
 ['овсяное молоко, овсяные хлопья, кокосовое молоко','plantmilk oats coconut'],
 ['филе индейки, куриное филе','turkeyfillet chicken'],
 ['мёд, лаваш, нут, нутелла','honey lavash chickpea ?нутелла'],
 ['яйца, молока нет','egg -milk'],
 ['есть сыр и хлеб, нет яиц, закончилась мука','cheese bread -egg -flour'],
 ['Полкурицы и какой-то сыр','chicken cheese'],
 ['замороженные ягоды, банан','berries banana'],
 ['памидоры, марковь','tomato carrot'],
 ['томаты в собственном соку, тунец','cannedtomato tuna'],
 ['литр молока и десяток яиц','milk:1000 egg:10'],
 ['лукошко, рисунок','?лукошко ?рисунок'],
 ['йогурт без сахара, хлеб без глютена','yogurt bread -sugar ?глютена'],
 ['картошка морковка лук','potato carrot onion'],
 ['нет яиц и молока, есть кефир','-egg -milk kefir'],
 ['полкило картошки, пол-литра кефира, кило яблок','potato:500 kefir:500 apple:1000'],
 ['ну смотри у меня есть макароны потом сосиски ещё сыр и кетчуп','pasta sausage cheese ketchup'],
 ['в холодильнике лежит кусок красной рыбы, лимон и пара огурчиков','redfish lemon cucumber:240'],
 ['остатки гречки, варёная курица, половина кабачка','buckwheat chicken zucchini'],
 ['свёкла, мандарины, квашеная капуста и селёдка','beet citrus sauerkraut herring'],
 ['сыр фета, сыр пармезан и творожный сыр','feta parmesan creamcheese'],
 ['молоко 1 литр, кефир 500 мл','milk:1000 kefir:500'],
 ['пельмени, сметана','pelmeni sourcream'],
 ['апельсиновый сок, дижонская горчица, семена льна, савоярди, горький шоколад','citrus mustard seeds cookies darkchoc'],
 ['перчик, луковица, морковочка','pepper onion carrot'],
 ['',''],
];
const show=r=>[...Object.entries(r.found).map(([k,v])=>v===null?k:k+':'+Math.round(v)),...r.absent.map(x=>'-'+x),...r.unknown.map(x=>'?'+x)].sort().join(' ');
let bad=0,n=0;const fails=[];
const ok=(name,got,want)=>{n++;if(got!==want){bad++;fails.push(`${name}\n   вышло: ${got}\n   нужно: ${want}`);}};
phrases.forEach(([t,want])=>ok(t,show(MNPantry.read(t,id=>id==='egg'?'шт':'г')),want.split(' ').filter(Boolean).sort().join(' ')));

// Подбор. У рецепта семь продуктов, дома пять.
const R=[
 {id:'seven',time:30,items:[['pasta',200],['chicken',300],['mushroom',200],['onion',80],['garlic',5],['cream',150],['parmesan',30],['oil',15],['water',100]]},
 {id:'long',time:60,items:[['chicken',1],['onion',1],['garlic',1],['mushroom',1],['beef',1],['rice',1],['beet',1],['celery',1]]},
 {id:'short',time:10,items:[['egg',4],['feta',50],['flour',20]]}
];
const base={isBase:id=>['oil','flour','vegoil'].includes(id)};
const run=(text,flex={},extra={})=>{const p=MNPantry.read(text);return MNPantry.match(R,{pantry:p.found,absent:p.absent,flex,...base,...extra});};
const line=m=>`${m.r.id} ${m.have.length+m.swap.length}/${m.total} купить:${m.missing.map(x=>x.id)} замена:${m.swap.map(x=>x.id+'<'+x.by)} без:${m.skip}`;
const five='макароны, курица, грибы, лук, чеснок';
ok('5 из 7: докупить 2',run(five).buy.map(line).join('|'),'seven 5/7 купить:cream,parmesan замена: без:');
ok('5 из 7: пармезан по желанию',run(five,{seven:{parmesan:{opt:true}}}).buy.map(line).join('|'),'seven 5/7 купить:cream замена: без:parmesan');
ok('сметана вместо сливок, сыр вместо пармезана',run(five+', сметана, сыр').swapped.map(line).join('|'),'seven 7/7 купить: замена:cream<sourcream,parmesan<cheese без:');
ok('короткий рецепт готов сразу',run('яйца, фета, курица, лук').ready.map(line).join('|'),'short 2/2 купить: замена: без:');
ok('брынза вместо феты',run('яйца, брынза').swapped.map(line).join('|'),'short 2/2 купить: замена:feta<brynza без:');
ok('брынза ближе к фете, чем сыр из рецепта',run('яйца, брынза, сыр',{short:{feta:{alt:'любой сыр'}}}).swapped[0].swap[0].by,'brynza');
ok('замена с аллергеном не предлагается',run('яйца, брынза',{},{blocked:id=>MNPantry.allergens(id).includes('Молоко')}).swapped.length+'','0');
ok('муки нет — её надо купить',run('яйца, фета, муки нет').buy.map(line).join('|'),'short 2/3 купить:flour замена: без:');
ok('замена из рецепта текстом',run('яйца, тофу',{short:{feta:{alt:'тофу или творожный сыр'}}}).swapped.map(line).join('|'),'short 2/2 купить: замена:feta<tofu без:');
ok('длинный рецепт не лезет вперёд',run(five).buy.concat(run(five).ready).some(m=>m.r.id==='long')+'','false');
const few=MNPantry.match(R,{pantry:{egg:null,feta:20},flex:{},...base});
ok('феты мало — докупить остаток',few.buy.map(m=>m.missing.map(x=>x.id+':'+x.q+':'+x.part)).join(),'feta:30:true');
const open=MNPantry.match(R.map(r=>({...r,items:r.items.map(([id])=>[id])})),{pantry:{egg:2,feta:20},flex:{},...base});
ok('без граммовок: есть дома — значит есть',open.ready.map(line).join('|'),'short 2/2 купить: замена: без:');
ok('без граммовок: количество не показываем',open.far.concat(open.buy).flatMap(m=>m.missing).every(x=>!x.q)+'','true');
const b=(t,o={})=>{const p=MNPantry.read(t);return MNPantry.basics({pantry:p.found,absent:p.absent,...o}).map(x=>x.id+'('+x.picks.join('+')+')').join(' ');};
ok('основы: яйца и шпинат',b('яйца, шпинат, сыр').includes('omelet(')+'','true');
ok('основы: один сыр, а не два',MNPantry.basics({pantry:{egg:null,feta:null,cheese:null,spinach:null}}).find(x=>x.id==='omelet').picks.filter(x=>['feta','cheese'].includes(x)).length+'','1');
ok('не люблю сыр — и пармезан тоже',[MNPantry.covers('cheese','parmesan'),MNPantry.covers('parmesan','cheese'),MNPantry.covers('oil','vegoil')].join(),'true,false,false');
ok('основы: яйца не жарим в пасту',/pasta\([^)]*egg/.test(b('яйца, помидоры, сыр, макароны'))+'','false');
ok('основы: из лука ничего',b('лук'),'');
ok('основы: без яиц при аллергии',/omelet|shakshuka|syrniki|pancakes|fritters/.test(b('яйца, помидоры, творог, молоко, кабачок',{blocked:id=>MNPantry.allergens(id).includes('Яйца')}))+'','false');
ok('основы: без муки при глютене',/syrniki|pancakes|fritters/.test(b('яйца, творог, молоко, кабачок',{blocked:id=>MNPantry.allergens(id).includes('Глютен')}))+'','false');
ok('аллергены: орехи, рыба, морепродукты, соя, кунжут',['nuts','tuna','shrimp','soysauce','hummus','sesame','plantmilk'].map(id=>MNPantry.allergens(id).join('+')).join(),'Орехи,Рыба,Морепродукты,Глютен+Соя,Кунжут,Кунжут,Соя+Орехи+Глютен');
ok('урбеч — это орехи, тахини — кунжут',Object.keys(MNPantry.read('урбеч, тахини').found).join(),'nuts,sesame');
const cake=o=>MNPantry.check({id:'cake',base:8,items:[['egg',4]],...o},{pantry:{egg:1},factor:2}).missing[0].q+'';
ok('рецепт на 8 порций, готовим 4: продуктов вдвое меньше',cake({}),'1');
ok('кекс готовится целиком: продуктов на всю форму',cake({whole:'8 порций'}),'3');
// Замены в рецептах пишем названиями из словаря: каждое должно узнавать само себя.
ok('названия словаря понятны холодильнику',Object.entries(MNPantry.dict).filter(([id,p])=>id==='water'||!MNPantry.silent.includes(id)).filter(([id,p])=>!(id in MNPantry.read(p.name).found)).map(([id])=>id).join(),'');
`${fails.join('\n')}${fails.length?'\n':''}${n-bad} из ${n} проверок прошли`;
