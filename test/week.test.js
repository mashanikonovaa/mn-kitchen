let bad=0,n=0;const fails=[];
const ok=(name,got,want)=>{n++;const a=JSON.stringify(got),b=JSON.stringify(want);if(a!==b){bad++;fails.push(`${name}\n   вышло: ${a}\n   нужно: ${b}`);}};
const W=MNWeek,dish=(id,days,types=['Обед','Ужин'],freeze=false)=>({id,days,types,tags:freeze?['freeze']:[]});
const run=(recipes,more={})=>W.session({span:4,meals:['Ужин'],people:2,fit:(r,n)=>n,recipes,...more});
const view=x=>[x.cooks.map(c=>[c.r.id,c.eat.join(''),c.portions,c.also||'']),x.gaps.map(g=>g.meal+g.day)];
const fish=dish('рыба',2),stew=dish('рагу',4),soup=dish('суп',2,['Обед','Ужин'],true),toast=dish('тост',0);

ok('рыба на третий день не попадает',view(run([fish,stew])),[[['рыба','01',4,''],['рагу','23',4,'']],[]]);
ok('рыба не растягивается, когда больше ничего нет',view(run([fish])),[[['рыба','012',6,'']],['Ужин3']]);
ok('долгое блюдо готовим с запасом',view(run([stew])),[[['рагу','0123',8,'']],[]]);
ok('одна готовка в неделю: дальше четвёртого дня только заморозка',view(run([stew,soup],{span:7})),[[['рагу','01',4,''],['суп','23456',10,'']],[]]);
ok('заморозить нельзя — честный пропуск',view(run([stew],{span:7})),[[['рагу','01234',10,'']],['Ужин5','Ужин6']]);
ok('меньше суток — только в день готовки',view(run([toast],{span:2})),[[['тост','0',2,'']],['Ужин1']]);
ok('одно блюдо на обед и ужин',view(run([stew],{meals:['Обед','Ужин'],span:2})),[[['рагу','01',8,'Ужин']],[]]);
ok('срок не указан — два дня',[W.holds({tags:[]},2),W.holds({tags:[]},3)],[true,false]);
ok('отклонённое в квизе — только если больше нечего',[view(run([fish,stew],{span:2,skipped:r=>r===fish}))[0][0][0],view(run([fish],{span:2,skipped:()=>true}))[0][0][0]],['рагу','рыба']);
ok('чужой приём пищи не подставляем',view(run([dish('каша',4,['Завтрак'])],{span:2})),[[],['Ужин0','Ужин1']]);
`${fails.join('\n')}${fails.length?'\n':''}${n-bad} из ${n} проверок недели прошли`;
