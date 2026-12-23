// Подбор блюд на одну готовку с учётом срока хранения. Дни здесь — номера от дня готовки: 0 — сегодня, 3 — через три дня.
const MNWeek=(()=>{
 // days — сколько дней блюдо стоит в холодильнике. Не указано — считаем осторожно, 2 дня. freeze — можно заморозить, тогда срок не мешает.
 const days=r=>r.days??2,freeze=r=>r.tags.includes('freeze'),holds=(r,day)=>day<=days(r)||freeze(r);
 // recipes — подходящие человеку блюда, лучшие первыми; skipped(r) — от него отказались в квизе; fit(r,n) — сколько порций выйдет.
 // score(r,cooks) — насколько блюдо подходит сейчас, с учётом уже выбранных. roomy(r) — целую форму можно растянуть до 4 дней: пирог на двоих за два дня не съесть.
 // → {cooks:[{r,portions,meal,also,eat}],gaps:[{meal,day}]}: gaps — приёмы пищи, на которые ни одно блюдо не долежит.
 function session({span,meals,people,recipes,skipped=()=>false,score=()=>0,roomy=()=>false,fit}){const cooks=[],gaps=[];
  const suits=(r,meal,eat)=>r.types.includes(meal)&&holds(r,eat.at(-1))&&fit(r,people*eat.length)<=people*eat.length,longer=(r,eat)=>[eat,...(roomy(r)&&eat.length>1?[3,4]:[]).map(n=>Array.from({length:n},(_,k)=>eat[0]+k)).filter(e=>e.at(-1)<span)];
  // → сколько дней закрыли, 0 — нечем
  const place=(meal,eat)=>{const need=people*eat.length,last=eat.at(-1),pool=recipes.filter(r=>suits(r,meal,eat)),rank=new Map(recipes.map(r=>[r,score(r,cooks)])),free=recipes.filter(r=>!cooks.some(c=>c.r===r)&&longer(r,eat).some(e=>suits(r,meal,e))).sort((a,b)=>rank.get(b)-rank.get(a)),wanted=free.filter(r=>!skipped(r)),covers=c=>eat.every(d=>c.eat.includes(d));
   // Новых блюд нет — готовим больше того, что уже есть: этот же приём пищи дольше или другой в те же дни.
   const prev=cooks.filter(c=>c.meal===meal||c.also===meal).filter(c=>holds(c.r,last)&&(covers(c)||!c.also)).pop();
   const r=wanted[0]||!prev&&free[0];
   if(r){const e=longer(r,eat).find(e=>suits(r,meal,e));cooks.push({r,portions:fit(r,people*e.length),meal,eat:[...e]});return e.length;}
   const host=prev||cooks.find(c=>c.meal!==meal&&!c.also&&covers(c)&&pool.includes(c.r));if(!host)return 0;
   if(host!==prev)host.also=meal;host.eat.push(...eat.filter(d=>!host.eat.includes(d)));host.portions=fit(host.r,host.portions+need);return eat.length;};
  // Едим по два дня. На пару ничего не долежит — пробуем по одному дню.
  meals.forEach(meal=>{for(let i=0;i<span;){const eat=[i,i+1].filter(d=>d<span),n=place(meal,eat);if(!n)eat.forEach(d=>{if(eat.length<2||!place(meal,[d]))gaps.push({meal,day:d});});i+=n||eat.length;}});
  return {cooks,gaps};}
 return {days,freeze,holds,session};
})();
