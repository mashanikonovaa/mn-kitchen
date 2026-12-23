let bad=0,n=0;const fails=[];
const ok=(name,got,want)=>{n++;const a=JSON.stringify(got),b=JSON.stringify(want);if(a!==b){bad++;fails.push(`${name}\n   вышло: ${a}\n   нужно: ${b}`);}};
const M=MNMemory,known={food:id=>['egg','feta','flour'].includes(id),pantry:id=>['egg','feta','flour','cheese'].includes(id),recipe:id=>['001-a','002-b'].includes(id),allergies:['Молоко','Яйца'],goals:['iron','gut']};
const plain=x=>x&&Object.fromEntries(Object.entries(x).map(([k,v])=>[k,v instanceof Set?[...v]:v]));
const clean=x=>plain(M.clean(x,known));

// Обычная неделя возвращается без потерь.
const week={v:1,profile:{portions:3,dislikes:['cheese'],dislikeOther:['грибы'],liked:['001-a'],skipped:[],meals:['Обед'],cookDays:[3,0],confirmed:true},configured:true,week:'2026-12-24',ownAt:5,
 cooks:[{id:1,rid:'001-a',portions:6,day:3,meal:'Обед',also:'Ужин',eat:[3,4]},{id:3,rid:'002-b',portions:2,day:4,meal:'Завтрак',solo:true,eat:[4]},{id:7,rid:'002-b',portions:2,day:null,meal:null}],fav:['002-b'],basket:[1,7],bought:['egg'],needBase:['flour'],have:{feta:200},pack:180,extra:50,packSizes:{feta:180},pantry:{egg:3,cheese:null},absent:['flour'],theme:'dark',remind:5,plan:'quarter'};
const {v,...same}=week;
ok('неделя сохраняется целиком',clean(JSON.parse(JSON.stringify(week))),same);

// Испорченное и чужое.
ok('нет данных',[clean(null),clean('x'),clean({}),clean({v:0}),clean({v:2}),clean([])],[null,null,null,null,null,null]);
const empty=clean({v:1});
ok('пустая запись',[empty.configured,empty.cooks,empty.profile.meals,empty.profile.cookDays,empty.pack,empty.theme],[false,[],['Обед','Ужин'],[0,3],200,'light']);
ok('мусор в полях',clean({v:1,profile:'x',cooks:{},basket:5,have:[1],pantry:null,packSizes:'x',week:'вчера',theme:'<b>',remind:9,extra:-1,pack:'200'}),empty);
const junk=clean({v:1,profile:{portions:99,cookDays:[0,9,'1',0],meals:['Обед','Полдник'],liked:['001-a','999-x'],dislikes:['egg','нет'],dislikeOther:[1,'я'.repeat(99),'лук']},
 cooks:[null,{id:1,rid:5},{id:2,rid:'999-x',day:1,meal:'Обед',eat:[1]},{id:2,rid:'001-a'},{id:3,rid:'001-a',day:1,meal:'Обед',eat:[]},{id:4,rid:'001-a',day:9,meal:'Обед',eat:[1]},{id:'5',rid:'001-a'}],basket:[2,3,77],bought:['egg','нет'],have:{egg:'2',feta:-1,flour:10,нет:5}});
ok('настройки по одной',[junk.profile.portions,junk.profile.cookDays,junk.profile.meals,junk.profile.liked,junk.profile.dislikes,junk.profile.dislikeOther],[2,[0],['Обед'],['001-a'],['egg'],['лук']]);
ok('блюдо, которого нет, остаётся: его заменит приложение',junk.cooks.map(c=>[c.id,c.rid]),[[2,'999-x']]);
ok('избранное: только известные, без повторов',[clean({v:1,fav:['001-a','999-x','001-a',5]}).fav,clean({v:1}).fav],[['001-a'],[]]);
ok('покупки только известные',[junk.basket,junk.bought,junk.have],[[2],['egg'],{flour:10}]);
ok('аллергии только с телефона',[clean({v:1,profile:{allergies:['Молоко'],goals:['iron']}}).profile.allergies,M.own({at:3,allergies:['Молоко','x'],goals:['gut']},known),M.own(null,known)],[undefined,{at:3,allergies:['Молоко'],goals:['gut']},{at:0,allergies:[],goals:[]}]);

// Два устройства.
const mine=(x={})=>({rev:3,at:100,dirty:false,configured:true,...x}),theirs=(rev,at,x={})=>({rev,data:{v:1,at,configured:true,...x}});
ok('ничего не меняли',M.choose(mine(),theirs(3,100)),'keep');
ok('поменяли здесь',M.choose(mine({dirty:true,at:200}),theirs(3,100)),'push');
ok('поменяли там',M.choose(mine(),theirs(4,200)),'take');
ok('поменяли и там и тут: здесь позже',M.choose(mine({dirty:true,at:300}),theirs(4,200)),'push');
ok('поменяли и там и тут: там позже',M.choose(mine({dirty:true,at:150}),theirs(4,200)),'take');
ok('ответ на сохранение потерялся, на сервере то же самое',M.choose(mine({dirty:true,at:200}),theirs(4,200)),'take');
ok('новое устройство',M.choose({rev:0,at:0,dirty:false,configured:false},theirs(4,200)),'take');
ok('на новом устройстве успели сменить тему',M.choose({rev:0,at:900,dirty:true,configured:false},theirs(4,200)),'take');
ok('на сервере пусто',[M.choose(mine(),null),M.choose({rev:0,at:0,dirty:false,configured:false},null)],['push','keep']);
ok('там формат новее',M.choose(mine({dirty:true,at:900}),{rev:9,data:{v:2}}),'stop');

// Даты. 23.12.2026 — среда.
const at=(d,h=12)=>new Date(2026,11,d,h,30);
ok('сегодня',[M.today(at(23)),M.today(at(27)),M.today(at(28,0))],[2,6,0]);
ok('начало — ближайшая готовка',[M.start([0,3],at(23)),M.start([0,3],at(24)),M.start([0,3],at(25)),M.start([0,3],at(28,23)),M.start([6],at(23))],['2026-12-24','2026-12-24','2026-12-28','2026-12-28','2026-12-27']);
ok('сколько прошло',[M.passed('2026-12-24',at(23)),M.passed('2026-12-24',at(24,0)),M.passed('2026-12-24',at(30,23)),M.passed('2026-12-24',at(31,0))],[-1,0,6,7]);
ok('день недели по дате',[M.weekday('2026-12-24'),M.weekday('2026-12-28')],[3,0]);
ok('подпись недели',[M.dates('2026-12-21'),M.dates('2026-12-28')],['21–27 декабря','28 декабря – 3 января']);
`${fails.join('\n')}${fails.length?'\n':''}${n-bad} из ${n} проверок памяти прошли`;
