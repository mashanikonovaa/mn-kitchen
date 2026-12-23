// Память приложения: проверка сохранённого, чья правка главнее и даты недели. Без экрана, поэтому проверяется отдельно (test/memory.test.js).
const MNMemory=(()=>{
 // Номер формата. Новое поле с запасным значением в clean() номер не меняет. Поменялся смысл поля — подними V и переведи старое в clean().
 const V=1;
 const list=x=>Array.isArray(x)?x:[],obj=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
 const num=(x,min,max,or)=>typeof x==='number'&&x>=min&&x<=max?x:or,int=(x,min,max,or)=>Number.isInteger(x)?num(x,min,max,or):or,one=(x,all,or)=>all.includes(x)?x:or;
 const uniq=(x,ok)=>[...new Set(list(x).filter(ok))],pick=(x,ok)=>Object.fromEntries(Object.entries(obj(x)).filter(([id,q])=>ok(id,q)));
 const isDay=x=>Number.isInteger(x)&&x>=0&&x<=6,isWeek=x=>typeof x==='string'&&/^\d{4}-\d\d-\d\d$/.test(x)&&!isNaN(Date.parse(x));
 const mealTypes=['Завтрак','Обед','Ужин','Перекус'];

 // Сохранённое могло устареть или испортиться: берём только то, что понимаем, остальное заменяем обычными значениями.
 // known: food(id) — продукт из рецептов, pantry(id) — продукт холодильника, recipe(id) — есть такое блюдо.
 function clean(raw,known){
  if(!raw||raw.v!==V)return null;
  const p=obj(raw.profile),amount=max=>(id,q)=>known.food(id)&&num(q,0,max,null)!==null,ids=new Set();
  const meals=uniq(p.meals,m=>mealTypes.includes(m)),cookDays=uniq(p.cookDays,isDay);
  const cooks=list(raw.cooks).slice(0,60).map(obj).filter(c=>typeof c.rid==='string'&&int(c.id,1,1e9,0)&&!ids.has(c.id)&&ids.add(c.id)).map(c=>{
   const out={id:c.id,rid:c.rid,portions:num(c.portions,1,100,2),day:isDay(c.day)?c.day:null,meal:one(c.meal,mealTypes,null)},eat=uniq(c.eat,isDay);
   if(mealTypes.includes(c.also))out.also=c.also;if(c.solo===true)out.solo=true;
   return eat.length&&out.meal&&out.day!==null?{...out,eat}:c.eat?null:out;}).filter(Boolean);
  return {
   profile:{portions:int(p.portions,1,4,2),dislikes:uniq(p.dislikes,known.pantry),dislikeOther:uniq(p.dislikeOther,x=>typeof x==='string'&&x.length<=60).slice(0,30),
    liked:uniq(p.liked,known.recipe),skipped:uniq(p.skipped,known.recipe),meals:meals.length?meals:['Обед','Ужин'],cookDays:cookDays.length?cookDays:[0,3],confirmed:p.confirmed===true},
   configured:raw.configured===true,week:isWeek(raw.week)?raw.week:null,ownAt:num(raw.ownAt,0,1e15,0),cooks,fav:uniq(raw.fav,known.recipe),
   basket:new Set(uniq(raw.basket,id=>cooks.some(c=>c.id===id))),bought:new Set(uniq(raw.bought,known.food)),needBase:new Set(uniq(raw.needBase,known.food)),
   have:pick(raw.have,amount(1e6)),pack:num(raw.pack,1,5000,200),extra:num(raw.extra,0,5000,0),packSizes:pick(raw.packSizes,(id,q)=>known.food(id)&&num(q,1,5000,null)!==null),
   pantry:pick(raw.pantry,(id,q)=>known.pantry(id)&&(q===null||num(q,0,1e6,null)!==null)),absent:uniq(raw.absent,known.pantry),
   theme:one(raw.theme,['light','dark'],'light'),remind:one(raw.remind,[4,5,6],null),plan:one(raw.plan,['month','quarter'],'month')};
 }
 // Аллергии и цели живут только на этом устройстве. at — какую версию ответов оно знает.
 const own=(raw,known)=>({at:num(obj(raw).at,0,1e15,0),allergies:uniq(obj(raw).allergies,x=>known.allergies.includes(x)),goals:uniq(obj(raw).goals,x=>known.goals.includes(x))});

 // Что делать, когда сервер ответил. local: rev — какую копию сервера видели, dirty — есть неотправленные правки, at — когда правили.
 // keep — ничего, take — взять с сервера, push — отправить своё, stop — там формат новее, не трогаем.
 function choose(local,remote){
  if(!remote||remote.data.v<V)return local.at?'push':'keep';
  if(remote.data.v>V)return 'stop';
  // На новом устройстве недели ещё нет: даже если успели сменить тему, собранная неделя важнее.
  if(!local.configured&&remote.data.configured)return 'take';
  if(remote.rev===local.rev)return local.dirty?'push':'keep';
  return local.dirty&&local.at>(remote.data.at||0)?'push':'take';
 }

 // Неделя — 7 дней, начиная с ближайшего дня готовки. Храним дату первого дня. Дни недели: 0 — понедельник.
 const utc=d=>Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()),today=(now=new Date())=>(now.getDay()+6)%7,weekday=week=>(new Date(Date.parse(week)).getUTCDay()+6)%7;
 const start=(cookDays,now=new Date())=>new Date(utc(now)+Math.min(...cookDays.map(d=>(d-today(now)+7)%7))*864e5).toISOString().slice(0,10);
 // Сколько дней прошло с начала недели: меньше нуля — ещё не началась, больше шести — закончилась.
 const passed=(week,now=new Date())=>Math.round((utc(now)-Date.parse(week))/864e5);
 function dates(week){const a=new Date(Date.parse(week)),b=new Date(Date.parse(week)+6*864e5),text=(d,month)=>d.toLocaleDateString('ru-RU',{day:'numeric',...(month?{month:'long'}:{}),timeZone:'UTC'}),same=a.getUTCMonth()===b.getUTCMonth();return text(a,!same)+(same?'–':' – ')+text(b,true);}
 return {V,clean,own,choose,today,weekday,start,passed,dates};
})();
