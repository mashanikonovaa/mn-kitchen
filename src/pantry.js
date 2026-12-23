// Подбор по холодильнику без ИИ: словарь продуктов, разбор фразы, сравнение с рецептами и простые основы.
// Чистая логика без экрана. Проверка: sh prototype-site/test/run.sh
globalThis.MNPantry=(()=>{
 // id | название | группы | аллерген | начала слов ; пары слов через +
 // «=» после слова — только целиком: «лук=» не поймает «лукошко». Буква ё везде заменена на е.
 // id совпадают с ingredients в приложении и с recipes/products.json.
 const table=`
egg|Яйца|protein quick|Яйца|яйц яиц яичк яйк
milk|Молоко|milk|Молоко|молок молочк
plantmilk|Растительное молоко|milk|Соя,Орехи,Глютен|;овсян+молок миндальн+молок соев+молок растительн+молок
coconut|Кокосовое молоко|||;кокосов+молок кокосов+сливк кокосов+сливок
condensed|Сгущёнка||Молоко|сгущен
cream|Сливки||Молоко|сливк сливок
sourcream|Сметана||Молоко|сметан
yogurt|Йогурт|yogurt|Молоко|йогурт
kefir|Кефир|yogurt|Молоко|кефир ряженк простокваш айран
curd|Мягкий творог|curd|Молоко|творожок творожк;мягк+творог
cottage|Творог|curd|Молоко|творог
creamcheese|Творожный сыр|cheese|Молоко|филадельф маскарпон рикотт;творожн+сыр сливочн+сыр плавлен+сыр крем+чиз
cheese|Сыр|cheese|Молоко|сыр= сыра= сыру= сыры= сырик гауд чеддер эдам маасдам голландск тильзитер сулугун эмментал эменталь;тверд+сыр
parmesan|Пармезан|cheese|Молоко|пармезан падано пекорино;сыр+пармезан
mozzarella|Моцарелла|cheese|Молоко|моцарел;сыр+моцарел
feta|Фета|cheese|Молоко|фета= фету= феты= фете= фетакс фетак;сыр+фет
brynza|Брынза|cheese|Молоко|брынз;адыгейск+сыр сыр+брынз
butter|Сливочное масло||Молоко|;сливочн+масл
chicken|Курица|protein meat roast||куриц курочк цыплен грудк бедрышк окорочк филе= кура= куру= куры=;курин+филе курин+грудк курин+бедр курин+голен курин+крыл
turkeyfillet|Индейка|protein meat roast||индейк;филе+индейк индюш+филе
turkey|Фарш индейки|mince protein||;фарш+индейк фарш+индюш
mince|Фарш|mince protein||фарш
beef|Говядина|protein meat||говядин телятин стейк
pork|Свинина|protein meat roast||свинин
meat|Мясо|protein meat||мясо= мяса= мяс=
liver|Печень|||печенк печень= печени=;курин+печен говяж+печен
cookies|Печенье||Глютен,Молоко,Яйца|печенье печенья печеньк савоярд
ham|Ветчина|ready||ветчин бекон буженин карбонад
sausage|Колбаса и сосиски|ready||колбас сосиск сосисок сардельк
redfish|Красная рыба|fish protein roast|Рыба|лосос семг форел горбуш кета= кету= кеты=;красн+рыб
whitefish|Белая рыба|fish protein roast|Рыба|треск минта хек пикш судак дорад сибас тилапи камбал;бел+рыб
fish|Рыба|fish protein roast|Рыба|рыб скумбри анчоус шпрот сардин
herring|Селёдка||Рыба|сельд селедк
tuna|Тунец в банке|protein canned|Рыба|тунец тунц
shrimp|Креветки|protein|Морепродукты|креветк креветок кальмар мидии мидий морепродукт краб осьмин гребешк
tofu|Тофу|protein|Соя|тофу
potato|Картофель|veg roast soup||картоф картош
carrot|Морковь|veg soup roast fry||морков
onion|Лук|aroma||лук= лука= луку= луком= луковиц лучок лучка;репчат+лук красн+лук
garlic|Чеснок|aroma||чеснок чесноч
tomato|Томаты|veg fresh roast||помидор томат= томата= томаты= томатов= черри
cannedtomato|Томаты в банке|tomato||пассат;томат+собственн томат+банк помидор+банк консервирован+томат консервирован+помидор
tomatopaste|Томатная паста|tomato||;томатн+паст
cucumber|Огурцы|fresh||огур
pickles|Солёные огурцы|||;солен+огур маринован+огур
zucchini|Кабачок|veg roast fry soup||кабач цукин цуккин
eggplant|Баклажан|veg roast||баклажан
pepper|Болгарский перец|veg fresh roast||перец= перца= перцы= перчик;болгарск+перец болгарск+перц сладк+перец сладк+перц красн+перец
broccoli|Брокколи|veg roast soup||брокк брокол
cauliflower|Цветная капуста|veg roast soup||;цветн+капуст
cabbage|Капуста|veg fresh fry soup||капуст;белокочан+капуст пекинск+капуст
sauerkraut|Квашеная капуста|||;квашен+капуст
brussels|Брюссельская капуста|veg roast||;брюссельск+капуст
pumpkin|Тыква|veg roast soup||тыкв
beet|Свёкла|roast||свекл свекол
spinach|Шпинат|veg green fresh||шпинат
lettuce|Листья салата|green fresh||салат айсберг романо латук;лист+салат
arugula|Руккола|green fresh||рукол руккол
herbs|Зелень|herb||укроп петрушк кинз базилик зелень= зелени= мята= мяту=;зелен+лук
mushroom|Грибы|veg fry soup||гриб шампиньон вешенк лисичк
celery|Сельдерей|soup||сельдер
radish|Редис|fresh||редис редьк дайкон
corn|Кукуруза|canned||кукуруз
peas|Зелёный горошек|canned veg||горошек горошк;зелен+горош
greenbeans|Стручковая фасоль|veg roast||спарж;стручков+фасол спаржев+фасол
avocado|Авокадо|fresh||авокад
olives|Оливки|||оливки= оливок= маслин
buckwheat|Гречка|grain||гречк гречн греча= гречи= гречу=
rice|Рис|grain||рис= риса= рису= рисом= басмат жасмин
bulgur|Булгур|grain|Глютен|булгур
couscous|Кускус|grain|Глютен|кускус
quinoa|Киноа|grain||киноа
millet|Пшено|||пшено= пшена= пшенк
barley|Перловка|grain|Глютен|перлов
pasta|Макароны|pasta|Глютен|макарон макарош спагет паста= пасты= пасту= пенне фузилл лапш вермишел
pelmeni|Пельмени||Глютен,Яйца|пельмен вареник хинкал
oats|Овсянка|oats|Глютен|овсянк геркулес хлопь;овсян+хлопь
bread|Хлеб|bread|Глютен|хлеб батон багет тост булк булочк чиабатт
lavash|Лаваш|wrap|Глютен|лаваш тортиль лепешк пита= питы= питу=
riceflour|Рисовая мука|||;рисов+мук
oatflour|Овсяная мука||Глютен|;овсян+мук
chickpea|Нут|legume protein||нут= нута= нутом=
hummus|Хумус||Кунжут|хумус
lentil|Чечевица|legume||чечевиц
beans|Фасоль|legume protein canned||фасол
drypeas|Горох|||горох
peanuts|Арахис|nuts|Арахис|арахис
peanutbutter|Арахисовая паста||Арахис|;арахисов+паст арахисов+масл
nuts|Орехи|nuts|Орехи|орех орешк миндал кешью фундук фисташ пекан макадами урбеч
sesame|Кунжут|nuts|Кунжут|кунжут тахин
seeds|Семечки|nuts||семечк семечек семян чиа= лен= льна=;тыквенн+семеч семен+льн
banana|Банан|fruit||банан
apple|Яблоки|fruit||яблок яблоч
pear|Груша|fruit||груш
citrus|Апельсин|fruit||апельсин мандарин грейпфрут
lemon|Лимон|||лимон лайм
berries|Ягоды|fruit||ягод малин клубник черник голубик ежевик смородин вишн черешн брусник клюкв
fruit|Фрукты|fruit||фрукт киви= персик нектарин абрикос манго виноград гранат хурм сливы= слив= ананас
dried|Сухофрукты|||изюм кураг чернослив финик сухофрукт
honey|Мёд|||мед= меда= меду= медом=
jam|Варенье|||варень джем
darkchoc|Шоколад|||шоколад
cocoa|Какао|||какао
mayo|Майонез||Яйца|майонез
ketchup|Кетчуп|||кетчуп
mustard|Горчица|||горчиц
soysauce|Соевый соус||Глютен,Соя|;соев+соус
vinegar|Уксус|||уксус
ginger|Имбирь|||имбир
broth|Бульон|||бульон
salt|Соль|base||соль= соли=
spices|Специи|base||специ приправ паприк куркум карри кориц тимьян орегано зира= ванил лавров;черн+перец черн+перц молот+перец молот+перц
sugar|Сахар|base||сахар подсластител стеви эритрит
oil|Оливковое масло|base||;оливков+масл
vegoil|Растительное масло|base||масло= масла= маслом=;растительн+масл подсолнечн+масл кокосов+масл
flour|Мука|base|Глютен|мука= муки= муку=;пшеничн+мук
powder|Разрыхлитель|base||разрыхлител сода= соды= соду=
starch|Крахмал|base||крахмал;кукурузн+крахмал картофельн+крахмал
water|Вода|base||вода= воды= воду=
heavycream|Сливки 33%||Молоко|
orangedressing|Апельсиновая заправка||Молоко|
orangecaramel|Апельсиновая карамель||Молоко|
basil|Базилик|||
balsamcream|Бальзамический крем|||
sweetpotato|Батат|||батат
whitewine|Белое вино|||
whitechoc|Белый шоколад||Молоко,Соя|
brioche|Бриошь||Глютен,Молоко,Яйца|
lingonberry|Брусника|||
brothcube|Бульонный кубик||Глютен|
turkeyham|Ветчина из индейки||Соя|
cherry|Вишня|||
puffedrice|Воздушный рис|||
worcester|Вустерский соус||Рыба,Глютен|
driedtomato|Вяленые томаты|||
sparkling|Газированная вода|||
beefmince|Говяжий фарш|||;говяж+фарш
blueberry|Голубика|||
cannedsalmon|Горбуша в банке||Рыба|
cookedchicken|Готовая курица|||
pomegranate|Гранат|||
walnuts|Грецкие орехи||Орехи|
gin|Джин|||
gelatin|Желатин|||желатин
vegmix|Замороженная овощная смесь|||
vinaigrette|Заправка винегрет|||
springonion|Зелёный лук|||
raisins|Изюм|||
figs|Инжир|||
cannelloni|Каннеллони||Глютен,Яйца|
capers|Каперсы|||каперс
cashew|Кешью||Орехи|
kiwi|Киви|||
cilantro|Кинза|||
maple|Кленовый сироп|||
strawberry|Клубника|||
cranberrydrink|Клюквенный морс|||
coconutflakes|Кокосовая стружка|||
coconutoil|Кокосовое масло|||
coconutcream|Кокосовые сливки|||
smokedchicken|Копчёная куриная грудка|||
smokedtuna|Копчёный тунец||Рыба|
brownsugar|Коричневый сахар|||
coffee|Кофе|||
crabsticks|Крабовые палочки||Рыба,Морепродукты,Яйца,Соя|
redwine|Красное вино|||
redonion|Красный лук|||
turkeywings|Крылья индейки|||
sesameoil|Кунжутное масло||Кунжут|
chickenliver|Куриная печень|||
chickenthigh|Куриное бедро|||
lime|Лайм|||
levain|Левен||Глютен|
ice|Лёд|||
lasagne|Листы лазаньи||Глютен,Яйца|
salmon|Лосось||Рыба|
leek|Лук-порей|||;лук+порей
onionjam|Луковый мармелад||Молоко|
poppy|Мак пищевой|||
raspberry|Малина|||
mango|Манго|||
pickledonion|Маринованный красный лук|||
matsoni|Мацони||Молоко|
almonds|Миндаль||Орехи|
miso|Мисо-паста||Соя,Глютен|мисо
olivebrine|Оливковый рассол|||
orzo|Орзо||Глютен|орзо
breadcrumbs|Панировочные сухари||Глютен|
passata|Пассата|||
romano|Перец романо|||
shortbread|Песочное печенье||Глютен,Молоко,Яйца|
pesto|Песто||Молоко,Орехи|песто
parsley|Петрушка|||
meltcheese|Плавленый сыр||Молоко|
protein|Протеин||Молоко,Соя|протеин
ricotta|Рикотта||Молоко|
rosemary|Розмарин|||
roti|Роти||Глютен|
ladyfingers|Савоярди||Глютен,Яйца,Молоко|
icingsugar|Сахарная пудра|||
lightbeer|Светлое пиво||Глютен|
darkbeer|Тёмное пиво||Глютен|
flax|Семена льна|||
chia|Семена чиа|||
saltedsalmon|Слабосолёный лосось||Рыба|
sweetchili|Сладкий чили|||
puffpastry|Слоёное тесто||Глютен,Молоко|;слоен+тест
soda|Сода|||
driedraspberry|Сублимированная малина|||
suluguni|Сулугуни||Молоко|
vermouth|Сухой вермут|||
driedcranberry|Сушёная клюква|||
atlanticsalmon|Сёмга||Рыба|
tahini|Тахини||Кунжут|
teriyaki|Терияки||Соя,Глютен|терияки
tonic|Тоник|||
tortilla|Тортилья||Глютен|
pumpkinseeds|Тыквенные семечки|||
dill|Укроп|||
pollock|Филе минтая||Рыба|
mackerel|Филе скумбрии||Рыба|
cod|Филе трески||Рыба|
tunafillet|Филе тунца||Рыба|
hake|Филе хека||Рыба|
pistachio|Фисташки||Орехи|
trout|Форель||Рыба|
hazelnut|Фундук||Орехи|
jalapeno|Халапеньо|||
wholeflour|Цельнозерновая мука||Глютен|
sriracha|Шрирача|||`;
 // Продукты рецептов без своих слов: фразу «укроп» холодильник понимает как зелень, а зелень подходит к укропу (список kind).
 const silent=[];
 const dict={},singles=[],pairs=[];
 table.trim().split('\n').forEach(line=>{
  const [id,name,groups,allergen,words]=line.split('|'),[one,two]=(words||'').split(';');
  if(!words)silent.push(id);
  dict[id]={name,groups:groups.split(' ').filter(Boolean),allergens:(allergen||'').split(',').filter(Boolean)};
  (one||'').split(' ').filter(Boolean).forEach(w=>singles.push(w.endsWith('=')?{w:w.slice(0,-1),full:true,id}:{w,id}));
  (two||'').split(' ').filter(Boolean).forEach(p=>pairs.push({p:p.split('+'),id}));
 });
 singles.sort((a,b)=>b.w.length-a.w.length);

 // Более точный продукт подходит туда, где нужен общий: пармезан — это сыр.
 const kind={heavycream:['cream'],basil:['herbs'],whitechoc:['darkchoc'],brioche:['bread'],lingonberry:['berries'],brothcube:['broth'],turkeyham:['ham'],cherry:['berries'],beefmince:['mince'],blueberry:['berries'],cannedsalmon:['redfish', 'fish'],cookedchicken:['chicken'],pomegranate:['fruit'],walnuts:['nuts'],springonion:['herbs'],raisins:['dried'],figs:['fruit'],cashew:['nuts'],kiwi:['fruit'],cilantro:['herbs'],strawberry:['berries'],coconutoil:['vegoil'],coconutcream:['coconut'],smokedchicken:['chicken'],smokedtuna:['tuna', 'fish'],brownsugar:['sugar'],redonion:['onion'],turkeywings:['turkeyfillet'],chickenliver:['liver'],chickenthigh:['chicken'],lime:['lemon'],salmon:['redfish', 'fish'],poppy:['seeds'],raspberry:['berries'],mango:['fruit'],matsoni:['yogurt'],almonds:['nuts'],orzo:['pasta'],passata:['cannedtomato'],romano:['pepper'],shortbread:['cookies'],parsley:['herbs'],meltcheese:['creamcheese'],ricotta:['creamcheese'],rosemary:['herbs'],roti:['lavash'],ladyfingers:['cookies'],icingsugar:['sugar'],flax:['seeds'],chia:['seeds'],saltedsalmon:['redfish', 'fish'],soda:['powder'],driedraspberry:['berries'],suluguni:['cheese'],driedcranberry:['dried'],atlanticsalmon:['redfish', 'fish'],tahini:['sesame'],tortilla:['lavash'],pumpkinseeds:['seeds'],dill:['herbs'],pollock:['whitefish', 'fish'],mackerel:['fish'],cod:['whitefish', 'fish'],tunafillet:['fish'],hake:['whitefish', 'fish'],pistachio:['nuts'],trout:['redfish', 'fish'],hazelnut:['nuts'],wholeflour:['flour'],sesame:['seeds'],parmesan:['cheese'],mozzarella:['cheese'],redfish:['fish'],whitefish:['fish'],turkey:['mince'],oil:['vegoil'],vegoil:['oil'],chicken:['meat'],turkeyfillet:['meat'],beef:['meat'],pork:['meat']};
 // Что портится быстрее, то предлагаем раньше: зелень, потом свежее мясо и рыба, потом молочное.
 const perish=id=>{const g=dict[id]?.groups||[];return g.includes('canned')?0:g.some(x=>['green','herb'].includes(x))||id==='berries'?4:g.some(x=>['meat','fish','mince'].includes(x))?3:g.some(x=>['yogurt','curd','milk','fresh'].includes(x))||id==='mushroom'?2:g.some(x=>['grain','pasta','oats','legume','nuts'].includes(x))?0:1;};
 // «Не люблю сыр» убирает и пармезан, «не люблю индейку» — и филе, и фарш.
 const covers=(general,id)=>general===id||!!kind[id]?.includes(general)&&general!=='oil'&&general!=='vegoil'||general==='turkey'&&id==='turkeyfillet';
 // Самые близкие замены, работают почти в любом блюде и берутся первыми: вместо феты сначала брынза, потом уже «сыр» из рецепта.
 const swaps={feta:['brynza'],brynza:['feta'],parmesan:['cheese'],mozzarella:['cheese'],yogurt:['sourcream'],sourcream:['yogurt'],cream:['sourcream','coconut'],milk:['plantmilk'],curd:['cottage'],cottage:['curd'],
  chicken:['turkeyfillet'],turkeyfillet:['chicken'],turkey:['mince'],arugula:['lettuce'],lettuce:['arugula'],broccoli:['cauliflower'],cauliflower:['broccoli'],flour:['riceflour','oatflour'],
  tomato:['cannedtomato'],cannedtomato:['tomato','tomatopaste'],redfish:['fish'],whitefish:['fish'],lavash:['bread'],bulgur:['couscous','rice'],couscous:['bulgur'],quinoa:['bulgur','rice']};
 // Вес одной штуки, чтобы понимать «3 помидора» и «200 граммов яиц».
 const piece={egg:50,tomato:120,onion:80,carrot:80,banana:125,zucchini:250,potato:120,apple:180,pear:170,cucumber:120,pepper:150,eggplant:250,avocado:150,chicken:200,lemon:100,citrus:180,beet:150};

 const norm=t=>String(t).toLowerCase().replace(/ё/g,'е').replace(/-/g,' ');
 const isNum=t=>/^\d/.test(t),stop=t=>/^[,;.\n]$/.test(t);
 const numbers={один:1,одна:1,одно:1,одну:1,два:2,две:2,пара:2,пару:2,три:3,четыре:4,пять:5,шесть:6,семь:7,восемь:8,девять:9,десять:10,десяток:10,полтора:1.5,пол:.5};
 const unitOf=t=>/^(г|гр|грам.*)$/.test(t)?['g',1]:/^(кг|кило|килограм.*)$/.test(t)?['g',1000]:/^(мл|миллилитр.*)$/.test(t)?['g',1]:/^(л|литр.*)$/.test(t)?['g',1000]:/^(шт|штук.*)$/.test(t)?['pc',1]:null;
 const glued={полкило:['g',500],поллитра:['g',500],полкилограмма:['g',500]};
 // Слова, которые люди говорят вокруг продуктов. Их молча пропускаем.
 const filler=/^(у|меня|нас|есть|еще|и|а|но|в|на|из|с|со|к|для|от|там|тут|вот|ну|как|что|чтото|то|какой|какая|какие|какое|какието|нибудь|немного|немножко|чуть|чуточку|парочк.*|остат.*|остал.*|кус.*|пач.*|полпач.*|упаков.*|бан.{1,2}|баноч.*|бутыл.*|пакет.*|полов.*|горст.*|пуч.*|голов.*|зубчик.*|ломтик.*|свеж.*|замороженн.*|варен(ый|ая|ое|ые|ого|ой|ых|ую)|отварн.*|жарен.*|консерв.*|готов.*|домашн.*|сыр(ой|ая|ое|ые|ого|ую)|красн.*|бел.*|зелен.*|черн.*|желт.*|сладк.*|тверд.*|мягк.*|терт.*|молод.*|больш.*|маленьк.*|цел.*|куринн?.*|говяж.*|свин(ой|ая|ое|ые|ого|ую)|греческ.*|натуральн.*|цельнозернов.*|холодильник.*|морозил.*|дома|лежит|лежат|купил.*|можно|хочу|приготовить|сделать|завтрак|обед|ужин|вчерашн.*|пожалуйста|также|тоже|только|просто|наверное|кажется|маленько|сок|дижонск.*|горьк.*|бальзамич.*|смотри.*|потом|значит|короче|сегодня|привет|собственн.*|соку|нарезк.*|листь.*|лист.*)$/;
 const no=/^(нет|нету|без|кроме|закончил.*|кончил.*)$/;
 const hit=(t,w)=>t.startsWith(w);
 function near(a,b){if(Math.abs(a.length-b.length)>1)return false;let i=0,j=0,miss=0;while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;continue;}if(++miss>1)return false;if(a.length>b.length)i++;else if(a.length<b.length)j++;else{i++;j++;}}return miss+(a.length-i)+(b.length-j)<=1;}
 function productAt(tokens,i){
  const t=tokens[i];let j=i+1;while(['из','с','в','для'].includes(tokens[j]))j++;
  const next=tokens[j];
  if(next&&!stop(next))for(const {p,id} of pairs)if((hit(t,p[0])&&hit(next,p[1]))||(hit(t,p[1])&&hit(next,p[0])))return {id,next:j+1};
  for(const {w,full,id} of singles)if(full?t===w:hit(t,w))return {id,next:i+1};
  return null;
 }
 // Опечатка в одну букву: только для длинных слов, которые больше ни на что не похожи.
 const typo=t=>t.length>=6?singles.find(({w,full})=>!full&&w.length>=5&&near(t.slice(0,w.length),w))?.id:undefined;

 // Фраза → что есть, чего точно нет и какие слова не узнали. Количество null означает «есть, сколько — не сказали».
 function read(text,unit=()=>'г'){
  const tokens=norm(text).match(/\d+(?:[.,]\d+)?|[a-zа-я]+|[,;.\n]/g)||[],found={},absent=[],unknown=[];
  let prev=null,pending=null,negative=false,wasNegative=false,numberFirst=null,lost=[];
  const amount=(id,{n,u})=>{const pcs=unit(id)==='шт',w=piece[id];if(u==='g')return pcs?(w?n/w:null):n;return pcs?n:w?n*w:null;};
  const give=(id,q)=>{found[id]=amount(id,q);};
  const flushLost=()=>{if(lost.length)unknown.push(lost.join(' '));lost=[];};
  const endPart=()=>{if(pending&&prev&&found[prev]===null)give(prev,pending);flushLost();prev=pending=numberFirst=null;negative=false;};
  for(let i=0;i<tokens.length;){
   const t=tokens[i];
   if(stop(t)){endPart();wasNegative=false;i++;continue;}
   if(t==='и'){endPart();negative=wasNegative;i++;continue;}
   if(t==='есть'||t==='но'){negative=wasNegative=false;}
   if(no.test(t)){flushLost();const n=tokens[i+1];if(prev&&(!n||stop(n))&&!/^(без|кроме)$/.test(t)){delete found[prev];absent.push(prev);}else negative=true;i++;continue;}
   const lone=t.length>1&&unitOf(t),count=isNum(t)?Number(t.replace(',','.')):lone?1:numbers[t];
   if(count!==undefined||glued[t]){
    flushLost();const u=lone||glued[t]?null:unitOf(tokens[i+1]||'');
    if(numberFirst===null)numberFirst=!prev;
    const q=glued[t]?{n:glued[t][1],u:'g'}:lone?{n:lone[1],u:lone[0]}:u?{n:count*u[1],u:u[0]}:{n:count,u:'pc'};
    if(!numberFirst&&prev&&found[prev]===null)give(prev,q);else pending=q;
    i+=u?2:1;continue;
   }
   const half=t.startsWith('пол')&&t.length>7?productAt([t.slice(3)],0):null;
   const p=productAt(tokens,i)||(half&&{id:half.id,next:i+1})||(filler.test(t)||unitOf(t)?null:typo(t)&&{id:typo(t),next:i+1});
   if(p){
    flushLost();
    if(negative){absent.push(p.id);negative=false;wasNegative=true;prev=null;}
    else{if(!(p.id in found))found[p.id]=null;if(pending){give(p.id,pending);pending=null;}prev=p.id;}
    i=p.next;continue;
   }
   if(!filler.test(t)&&!unitOf(t)&&t.length>2)lost.push(t);else flushLost();
   i++;
  }
  endPart();
  absent.forEach(id=>delete found[id]);
  return {found,absent:[...new Set(absent)],unknown:[...new Set(unknown)]};
 }

 const hasKind=(pantry,id)=>id in pantry?id:Object.keys(pantry).find(k=>kind[k]?.includes(id));
 const cache={};
 const altIds=text=>cache[text]??=Object.keys(read(text).found);

 // Что из рецепта есть дома, чем заменить, без чего обойтись и что докупить.
 // Без доступа граммовок нет (q не задано): продукт просто есть или его нет.
 function check(r,{pantry,absent=[],flex={},factor=1,isBase=()=>false,blocked=()=>false}){
  const out={r,have:[],own:{},swap:[],skip:[],missing:[],total:0},rule=flex[r.id]||{},base=r.base||2;
  // Кекс и лазанья готовятся только целиком, поэтому и продуктов нужно на целую форму
  const times=r.whole?(base===1?1:Math.ceil(factor*2/base)):factor*2/base;
  r.items.forEach(([id,q])=>{
   if(id==='water')return;
   const need=q*times,gone=absent.includes(id);
   if(isBase(id)&&!gone)return;
   out.total++;
   const own=gone?null:hasKind(pantry,id),left=own?pantry[own]:null;
   if(own)out.own[id]=own;
   if(own&&(left===null||!(left<need*.8))){out.have.push(id);return;}
   const by=[...(swaps[id]||[]),...altIds(rule[id]?.alt||'')].find(k=>k!==id&&!blocked(k)&&!absent.includes(k)&&(k in pantry||isBase(k)));
   if(by){out.swap.push({id,by});return;}
   if(rule[id]?.opt){out.skip.push(id);return;}
   out.missing.push({id,q:own?need-left:need,part:!!own});
   if(own)out.have.push(id);
  });
  return out;
 }
 // Сначала то, что готовится сразу, потом с заменой, потом с докупкой 1–2 продуктов.
 function match(recipes,opts){
  const perish=opts.perish||(()=>0),list=recipes.map(r=>check(r,opts)).filter(m=>m.have.length+m.swap.length>0);
  list.forEach(m=>{m.used=m.have.length+m.swap.length;m.save=m.have.reduce((n,id)=>n+perish(id),0);});
  list.sort((a,b)=>a.missing.length-b.missing.length||b.save-a.save||b.used-a.used||a.r.time-b.r.time);
  const ready=list.filter(m=>!m.missing.length&&!m.swap.length),swapped=list.filter(m=>!m.missing.length&&m.swap.length),
   buy=list.filter(m=>m.missing.length&&m.missing.length<=2&&m.used>=m.missing.length),shown=new Set([...ready,...swapped,...buy]);
  return {ready,swapped,buy,far:list.filter(m=>!shown.has(m)).sort((a,b)=>b.used/b.total-a.used/a.total),all:list};
 }

 // Простые основы: блюдо собирается из того, что есть, даже когда точного рецепта нет.
 // need — без чего блюда нет, opt — что ещё можно добавить; @ — группа из словаря. Черновик: тексты ещё проверяем на кухне.
 const bases=[
  {id:'omelet',name:'Омлет',time:15,need:[['egg'],['@veg','@cheese','@ready','@herb']],opt:['@cheese','@herb','milk'],steps:['Овощи нарежь и обжарь 3–5 минут, до мягкости.','Взбей яйца с солью, по 2 на порцию, и залей овощи.','Накрой крышкой и готовь на слабом огне 5–7 минут, пока яйца полностью не схватятся. Сыр и зелень добавь в конце.']},
  {id:'shakshuka',name:'Шакшука',time:25,need:[['egg'],['tomato','@tomato']],opt:['pepper','@aroma','feta','brynza','@herb'],steps:['Обжарь лук, перец и чеснок, если есть, 5 минут.','Добавь томаты и туши 7–10 минут, до густого соуса. Посоли, добавь паприку.','Сделай ямки, разбей в них яйца, накрой и готовь 5–8 минут, до плотного белка.']},
  {id:'pasta',name:'Паста с тем, что есть',time:20,need:[['@pasta'],['@veg','@cheese','@tomato','@meat','@mince','@fish','@ready','tuna','shrimp']],opt:['@aroma','@cheese','@herb','cream'],steps:['Свари макароны по времени на упаковке, оставь полстакана воды.','Пока варятся, обжарь остальное: мясо, рыбу или птицу — до полной готовности, овощи — до мягкости.','Смешай с макаронами, влей немного воды от варки и прогрей минуту. Сверху сыр.']},
  {id:'bowl',name:'Боул с крупой',time:30,need:[['@grain'],['@protein','@cheese','@legume'],['@veg','@fresh']],opt:['@fresh','avocado','yogurt','@herb'],steps:['Свари крупу по инструкции на упаковке.','Приготовь белковую часть: яйца свари, мясо, рыбу или птицу обжарь до полной готовности.','Разложи в миску крупу, белок и овощи. Заправь маслом с лимоном или йогуртом с солью.']},
  {id:'friedrice',name:'Жареный рис',time:20,need:[['rice'],['egg','@protein'],['@veg']],opt:['@aroma','soysauce','peas','corn'],steps:['Свари рис и дай ему остыть. Подойдёт и вчерашний, если он стоял в холодильнике.','Обжарь овощи 5 минут. Мясо или птицу — до полной готовности.','Добавь рис и яйцо, мешай на сильном огне 3–4 минуты. Приправь соевым соусом или солью.']},
  {id:'soup',name:'Суп из овощей',time:35,need:[['@soup'],['@soup']],opt:['@aroma','lentil','chicken','cream','@herb'],steps:['Обжарь лук и морковь, если есть, 5 минут.','Добавь остальные овощи и курицу кусочками, залей водой на 2–3 см выше.','Вари 20–25 минут, до мягкости. Курица должна быть полностью готова. Можно пробить блендером, но курицу перед этим достань.']},
  {id:'salad',name:'Сытный салат',time:15,need:[['@fresh'],['egg','@cheese','tuna','chickpea','beans','chicken','avocado','shrimp']],opt:['@fresh','@herb','@nuts','olives'],steps:['Овощи и листья промой и нарежь.','Добавь белковую часть: варёное яйцо, сыр, тунца, нут или готовую курицу.','Заправь маслом с лимонным соком, посоли и поперчи.']},
  {id:'tray',name:'Всё на одном противне',time:40,need:[['chicken','turkeyfillet','@fish'],['@roast']],opt:['@roast','@aroma','lemon'],steps:['Разогрей духовку до 200 °C. Овощи нарежь некрупно, смешай с маслом и солью.','Плотные овощи поставь на 15 минут раньше остального.','Добавь птицу или рыбу и запекай: рыбу 12–15 минут, птицу 20–25. Внутри должно быть 74 °C у птицы и 63 °C у рыбы.']},
  {id:'toast',name:'Горячие бутерброды',time:10,need:[['@bread'],['@cheese','egg','@ready','avocado']],opt:['tomato','@green','@herb'],steps:['Разложи начинку на хлебе, сыр сверху.','Прогрей в духовке при 200 °C или на сковороде под крышкой 5–8 минут, пока сыр не расплавится.']},
  {id:'quesadilla',name:'Кесадилья',time:10,need:[['@wrap'],['@cheese']],opt:['@veg','@ready','beans','corn'],steps:['Разложи сыр и начинку на половине лепёшки, накрой второй.','Обжарь на сухой сковороде по 2–3 минуты с каждой стороны, до корочки.']},
  {id:'fritters',name:'Овощные оладьи',time:25,need:[['zucchini','carrot','cabbage','potato'],['egg']],base:['flour'],opt:['@cheese','@herb'],steps:['Натри овощи, посоли и хорошо отожми.','Добавь яйцо и 2 ложки муки, перемешай.','Жарь по 3 минуты с каждой стороны, до золотистой корочки.']},
  {id:'syrniki',name:'Сырники',time:25,need:[['cottage'],['egg']],base:['flour'],opt:['banana','berries','sourcream'],steps:['Разомни творог с яйцом и 2 ложками муки.','Скатай шарики, приплюсни и обваляй в муке.','Жарь на слабом огне под крышкой по 4–5 минут с каждой стороны.']},
  {id:'pancakes',name:'Панкейки',time:20,need:[['egg'],['milk','kefir','plantmilk']],base:['flour'],opt:['banana','berries','honey','jam'],steps:['Смешай яйцо, стакан молока или кефира, стакан муки и щепотку разрыхлителя.','Жарь на среднем огне: переверни, когда на поверхности лопнут пузырьки.']},
  {id:'porridge',name:'Овсянка с добавками',time:10,need:[['@oats'],['@fruit','@nuts','dried','honey','peanutbutter']],opt:['@milk','@fruit','@nuts'],steps:['Свари хлопья в воде или молоке по времени на упаковке.','Добавь фрукты, орехи или ягоды.']},
  {id:'parfait',name:'Творог или йогурт с фруктами',time:5,need:[['@yogurt','@curd'],['@fruit','@nuts','honey','jam','dried']],opt:['@fruit','@nuts','oats','cocoa','peanutbutter'],steps:['Выложи творог или йогурт в миску.','Добавь фрукты, ягоды, орехи — что есть.']}
 ];
 function basics({pantry,absent=[],blocked=()=>false,perish=()=>0}){
  const ids=Object.keys(pantry).filter(id=>!blocked(id)&&dict[id]&&!dict[id].groups.includes('base')).sort((a,b)=>perish(b)-perish(a));
  const fits=(slot,id)=>slot.some(x=>x[0]==='@'?dict[id].groups.includes(x.slice(1)):x===id);
  return bases.map(t=>{
   if((t.base||[]).some(id=>blocked(id)||absent.includes(id)))return null;
   // Самую редкую часть занимаем первой, чтобы яйцо не ушло туда, где подойдёт и сыр.
   const slots=[...t.need].sort((a,b)=>ids.filter(id=>fits(a,id)).length-ids.filter(id=>fits(b,id)).length),picks=[];
   for(const slot of slots){const id=ids.find(id=>!picks.includes(id)&&fits(slot,id));if(!id)return null;picks.push(id);}
   const cheesy=id=>dict[id].groups.includes('cheese');
   ids.forEach(id=>{if(picks.length<5&&!picks.includes(id)&&!(cheesy(id)&&picks.some(cheesy))&&(fits(t.opt,id)||t.need.slice(1).some(slot=>fits(slot,id)&&['@veg','@fresh','@soup','@roast'].some(g=>slot.includes(g)))))picks.push(id);});
   return {...t,picks};
  }).filter(Boolean).sort((a,b)=>b.picks.length-a.picks.length||a.time-b.time);
 }
 return {dict,silent,read,check,match,basics,name:id=>dict[id]?.name||id,allergens:id=>dict[id]?.allergens||[],covers,perish};
})();
