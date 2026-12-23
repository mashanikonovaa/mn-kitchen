// Подбор блюд на одну готовку с учётом срока хранения. Дни здесь — номера от дня готовки: 0 — сегодня, 3 — через три дня.
const MNWeek=(()=>{
 // days — сколько дней блюдо стоит в холодильнике. Не указано — считаем осторожно, 2 дня. freeze — можно заморозить, тогда срок не мешает.
 const days=r=>r.days??2,freeze=r=>r.tags.includes('freeze'),holds=(r,day)=>day<=days(r)||freeze(r);
 // recipes — подходящие человеку блюда, лучшие первыми; skipped(r) — от него отказались в квизе; fit(r,n) — сколько порций выйдет.
 // → {cooks:[{r,portions,meal,also,eat}],gaps:[{meal,day}]}: gaps — приёмы пищи, на которые ни одно блюдо не долежит.
 function session({span,meals,people,recipes,skipped=()=>false,fit}){const cooks=[],gaps=[];
  const place=(meal,eat)=>{const need=people*eat.length,last=eat.at(-1),pool=recipes.filter(r=>r.types.includes(meal)&&holds(r,last)&&fit(r,need)<=need),free=pool.filter(r=>!cooks.some(c=>c.r===r)),wanted=free.filter(r=>!skipped(r)),covers=c=>eat.every(d=>c.eat.includes(d));
   // Новых блюд нет — готовим больше того, что уже есть: этот же приём пищи дольше или другой в те же дни.
   const prev=cooks.filter(c=>c.meal===meal||c.also===meal).filter(c=>holds(c.r,last)&&(covers(c)||!c.also)).pop();
   const r=wanted[0]||!prev&&free[0];
   if(r){cooks.push({r,portions:fit(r,need),meal,eat:[...eat]});return true;}
   const host=prev||cooks.find(c=>c.meal!==meal&&!c.also&&covers(c)&&pool.includes(c.r));if(!host)return false;
   if(host!==prev)host.also=meal;host.eat.push(...eat.filter(d=>!host.eat.includes(d)));host.portions=fit(host.r,host.portions+need);return true;};
  // Едим по два дня. На пару ничего не долежит — пробуем по одному дню.
  meals.forEach(meal=>{for(let i=0;i<span;i+=2){const eat=[i,i+1].filter(d=>d<span);if(!place(meal,eat))eat.forEach(d=>{if(eat.length<2||!place(meal,[d]))gaps.push({meal,day:d});});}});
  return {cooks,gaps};}
 return {days,freeze,holds,session};
})();
