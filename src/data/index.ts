// @ts-nocheck
import {RUNE_CLASS,RUNE_SPECS,RUNE_SKILLS,RUNE_SKILL_D,RUNE_ULTS} from './runesmith';
// Game data: heroes, skills, enemies, rooms, affixes, loot tables.
/* ================= heroes & enemies ================= */
export const HDEF={
 tank:{n:'Страж',l:'С',c:'#6f8fd8',hp:600,dmg:12,cd:1.0,range:30,speed:120,kick:'melee',kcd:15},
 heal:{n:'Жриця',l:'Ж',c:'#f2dc8a',hp:320,dmg:6,cd:1.5,range:230,speed:115,heal:55},
 rogue:{n:'Тінь',l:'Т',c:'#b36cf0',hp:340,dmg:16,cd:0.6,range:26,speed:140,kick:'melee',kcd:12},
 hunt:{n:'Лучниця',l:'Л',c:'#6fd48a',hp:300,dmg:18,cd:0.9,range:250,speed:120,kick:'ranged',kcd:24},
 mage:{n:'Маг',l:'М',c:'#ff8a4a',hp:280,dmg:30,cd:1.6,range:260,speed:110}};
export const ORDER=['tank','heal','rogue','hunt','mage'];
export const HOFF={tank:[270,188],heal:[270,58],rogue:[215,148],hunt:[165,83],mage:[375,83]};
export const ULT_N={tank:'Стіна щитів',heal:'Гімн',rogue:'Шквал',hunt:'Залп',mage:'Метеор'};
export const SK={tank:[{id:'bash',n:'Удар щитом',s:'Удар щитом',cd:9},{id:'wrath',n:'Гнів захисника',s:'Гнів',cd:12}],
 heal:[{id:'pws',n:'Щит віри',s:'Щит віри',cd:8},{id:'renew',n:'Оновлення',s:'Оновлення',cd:10}],
 rogue:[{id:'blade',n:'Отруйний клинок',s:'Клинок',cd:6},{id:'fan',n:'Віяло кинджалів',s:'Віяло',cd:9}],
 hunt:[{id:'aimed',n:'Прицільний постріл',s:'Прицільний',cd:7},{id:'multi',n:'Мультипостріл',s:'Мульти',cd:10}],
 mage:[{id:'frost',n:'Крижана стріла',s:'Крига',cd:6},{id:'blast',n:'Полум\'яний вибух',s:'Вибух',cd:11}]};
export const EDEF={
 // Кришталеві копальні
 brute:{n:'Гірник',c:'#c4524f',hp:300,dmg:14,cd:1.2,range:12,speed:90,r:15,drop:0.3},
 caster:{n:'Шаман',c:'#8a5cd6',hp:210,r:14,caster:true,big:'shadow',drop:0.35},
 stalker:{n:'Нишпорка',c:'#e0913a',hp:240,dmg:20,cd:1.0,range:12,speed:135,r:13,stalker:true,drop:0.35},
 big:{n:'Громило',c:'#a8403c',hp:860,dmg:24,cd:1.6,range:14,speed:70,r:24,cleave:true,drop:0.8},
 crys:{n:'Уламок',c:'#3fb8c4',hp:260,dmg:10,cd:1.0,range:12,speed:85,r:13,drop:0.2},
 fore:{n:'Бригадир',c:'#b8563a',hp:1900,dmg:26,cd:1.5,range:14,speed:70,r:28,cleave:true,fore:true,call:'brute',drop:0},
 boss:{n:'Кристалоріг',c:'#3e4a66',hp:5000,dmg:30,cd:1.5,range:14,speed:60,r:42,boss:true,parts:true,abil:['cone','marks','soak','shout'],cone:{n:'Удар рогом',r:195,w:0.6},split:'crys',drop:0},
 // Затоплений храм
 deep:{n:'Глибинник',c:'#3fa7a0',hp:300,dmg:14,cd:1.2,range:12,speed:90,r:15,drop:0.3},
 siren:{n:'Сирена',c:'#7fd6ff',hp:210,r:14,caster:true,big:'song',bolt:{n:'Водяна стріла',c:'#bfe9ff'},drop:0.35},
 netter:{n:'Сіткар',c:'#5f9fb0',hp:240,dmg:18,cd:1.0,range:12,speed:130,r:13,stalker:true,net:true,drop:0.35},
 turtle:{n:'Панцерник',c:'#5f9a5a',hp:880,dmg:23,cd:1.6,range:14,speed:65,r:24,cleave:true,shell:true,drop:0.8},
 priest:{n:'Жриця глибин',c:'#4fc3d6',hp:1800,dmg:22,cd:1.4,range:14,speed:70,r:26,fore:true,mend:true,bubbles:true,drop:0},
 naga:{n:'Нага-королева',c:'#2f8f9a',hp:4400,dmg:30,cd:1.5,range:14,speed:60,r:42,boss:true,abil:['cone','bubble','wave','song'],cone:{n:'Удар хвостом',r:185,w:0.75},split:'deep',drop:0},
 bubble:{n:'Бульбашка',c:'#9fe8ff',hp:170,r:26,static:true,bubble:true,tapOnly:true,drop:0},
 // Склеп Забутих
 skel:{n:'Кістяк',c:'#d8d0bd',hp:290,dmg:14,cd:1.2,range:12,speed:90,r:15,drop:0.3},
 necro:{n:'Некромант',c:'#9a7bd6',hp:220,r:14,caster:true,big:'raise',drop:0.35},
 ghost:{n:'Привид',c:'#a8e6ff',hp:220,dmg:19,cd:1.0,range:12,speed:120,r:13,stalker:true,blink:true,drop:0.35},
 ghoul:{n:'Гуль',c:'#7d8a62',hp:880,dmg:22,cd:1.5,range:14,speed:75,r:24,cleave:true,frenzy:true,drop:0.8},
 exec:{n:'Кат',c:'#8a2f2f',hp:1900,dmg:26,cd:1.5,range:14,speed:70,r:28,cleave:true,fore:true,exec:true,drop:0},
 lord:{n:'Кістяний Владика',c:'#6b5aa8',hp:4300,dmg:30,cd:1.5,range:14,speed:60,r:42,boss:true,abil:['cone','raise','nova','spikes'],cone:{n:'Мертвий розтин',r:180,w:0.65},ritual:0.5,drop:0},
 phyl:{n:'Філактерія',c:'#b48cff',hp:300,r:20,static:true,phyl:true,drop:0},
 goblin:{n:'Скарбовий гоблін',c:'#ffcf4a',hp:320,dmg:0,cd:9,range:0,speed:125,r:14,goblin:true,tapOnly:true,drop:0},
 orb:{n:'Вибухова сфера',c:'#ffb35a',hp:55,r:16,static:true,orb:true,tapOnly:true,drop:0}};
export const DUNGEONS=[
 {id:'mines',n:'Кришталеві копальні',s:'Гірники, шамани й Кристалоріг',c:'#5fe0e0',boss:'boss',
  gen:{melee:'brute',caster:'caster',stalker:'stalker',big:'big',mini:'fore'},obj:'keg',cave:'Обвал',bossRoom:'Серце копалень',
  names:['Вхід до копалень','Тунель нишпорок','Рудний склад','Обвалений хідник','Вагонеткова колія','Кристальна печера','Покинута штольня','Глибока жила'],
  tip:'Мітки — розійтись, уламок — зібратись, рев — перервати.',rooms:[
  {n:'Вхід до копалень',mobs:[['brute',200,300],['brute',300,290],['brute',250,240],['caster',265,215]]},
  {n:'Тунель нишпорок',mobs:[['stalker',170,280],['stalker',370,280],['brute',230,300],['brute',310,300],['caster',270,215]]},
  {n:'Бригадир',mobs:[['fore',270,290],['caster',160,215]]},
  {n:'Рудний склад',mobs:[['big',270,300],['brute',185,285],['stalker',380,260],['caster',150,220],['caster',390,220]]},
  {n:'Серце копалень',mobs:[['boss',270,260]]}]},
 {id:'temple',n:'Затоплений храм',s:'Сирени, сіткарі й Нага-королева',c:'#4fb8ff',boss:'naga',
  gen:{melee:'deep',caster:'siren',stalker:'netter',big:'turtle',mini:'priest'},obj:'fountain',cave:'Падіння уламків',bossRoom:'Трон глибин',
  names:['Притвор','Галерея ловців','Затоплена зала','Залитий двір','Зала колон','Коралова крипта','Храм приливу','Затонулий вівтар'],
  tip:'Бульбашку — тапнути й розбити, хвилю — тапнути й ухилитись, пісню — перервати.',rooms:[
  {n:'Притвор',mobs:[['deep',200,300],['deep',300,290],['deep',250,240],['siren',265,215]]},
  {n:'Галерея ловців',mobs:[['netter',170,280],['netter',370,280],['deep',230,300],['deep',310,300],['siren',270,215]]},
  {n:'Жриця глибин',mobs:[['priest',270,290],['siren',160,215]]},
  {n:'Затоплена зала',mobs:[['turtle',270,300],['deep',185,285],['netter',380,260],['siren',150,220],['siren',390,220]]},
  {n:'Трон глибин',mobs:[['naga',270,260]]}]},
 {id:'crypt',n:'Склеп Забутих',s:'Некроманти, привиди й Кістяний Владика',c:'#b48cff',boss:'lord',
  gen:{melee:'skel',caster:'necro',stalker:'ghost',big:'ghoul',mini:'exec'},obj:'brazier',cave:'Обвал склепіння',bossRoom:'Престол Владики',
  names:['Брама склепу','Коридор привидів','Костниця','Зала саркофагів','Склеп жерців','Галерея черепів','Катакомби','Поховальня'],
  tip:'Шипи — тапнути й зійти, нову — перервати, філактерії — розбити по черзі.',rooms:[
  {n:'Брама склепу',mobs:[['skel',200,300],['skel',300,290],['skel',250,240],['necro',265,215]]},
  {n:'Коридор привидів',mobs:[['ghost',170,280],['ghost',370,280],['skel',230,300],['skel',310,300],['necro',270,215]]},
  {n:'Кат',mobs:[['exec',270,290],['necro',160,215]]},
  {n:'Костниця',mobs:[['ghoul',270,300],['skel',185,285],['ghost',380,260],['necro',150,220],['necro',390,220]]},
  {n:'Престол Владики',mobs:[['lord',270,260]]}]}];
export const ROOMS=DUNGEONS[0].rooms;
// threat cost of each enemy role for the pack generator
export const THREAT={melee:1,stalker:1.2,caster:1.5,big:3};
// elite affixes (Diablo-style champions)
export const ELITE=[
 {id:'fast',n:'Швидкий',c:'#9dffb5',d:'рухається й б\'є швидше'},
 {id:'fire',n:'Вогняний',c:'#ff8a3a',d:'лишає вогняний слід'},
 {id:'vamp',n:'Вампір',c:'#ff5a7a',d:'лікується від ударів'},
 {id:'ward',n:'Захисник',c:'#8fb0ff',d:'союзники поруч отримують удвічі менше урону'},
 {id:'frost',n:'Морозний',c:'#bfe9ff',d:'морозна нова сповільнює героїв'},
 {id:'bomb',n:'Вибуховий',c:'#ffcf4a',d:'вибухає після смерті'}];
// tap-to-use room objects
export const OBJS={
 keg:{n:'Бочка з порохом',d:'вибух: урон і оглушення всім поруч, героям теж'},
 fountain:{n:'Цілющий фонтан',d:'лікує загін і знімає страх'},
 brazier:{n:'Свята жаровня',d:'святий спалах: урон і сповільнення ворогам, нежить оглушена'},
 shrine:{n:'Святилище',d:'посилення загону на 12 с'},
 chest:{n:'Загублена скриня',d:'боєць іде її відкривати 2.5 с — річ і руда'}};
export const EVENTS={ambush:{n:'Засідка',c:'#ff8a96'},goblin:{n:'Скарбовий гоблін',c:'#ffcf4a'},cave:{n:'Обвал',c:'#c9a46a'},
 runner:{n:'Гонець',c:'#ff6b6b'},chest:{n:'Загублена скриня',c:'#7dffa0'}};
// threats cost you if ignored, opportunities pay if you spend attention on them
export const EV_THREAT=['ambush','cave','runner'],EV_OPP=['goblin','chest'];
export const AFX=[{lv:3,id:'corr',n:'Корозія',c:'#ef6ac4',d:'атаки лишають калюжі'},{lv:5,id:'rage',n:'Лють',c:'#ff9b4a',d:'вороги на 30% HP б\'ють на 40% сильніше'},{lv:7,id:'bolster',n:'Підсилення',c:'#ffd166',d:'смерть ворога посилює інших'},
 {lv:7,id:'expl',n:'Вибухові',c:'#ffb35a',d:'з\'являються сфери, тапни сферу, щоб розбити до вибуху'},
 {lv:9,id:'tyr',n:'Тиранія',c:'#ff5a6a',d:'бос +30% HP'},{lv:9,id:'fort',n:'Фортеця',c:'#9fb6ff',d:'звичайні вороги +20% HP і урону'}];
// weekly rotation: three slots from the pool (levels 3/5/7) and one boss-or-trash slot (level 9) that alternates
export const AFX_SLOTS=[3,5,7],AFX_POOL=['corr','rage','bolster','expl'],AFX_TOP=['tyr','fort'];
export const VAULT_T=[1,4,8];
export const DAILY=[
 {k:'run',n:'Пройди 2 данжі',need:2,rw:{ore:20}},
 {k:'timed',n:'Пройди данж вчасно',need:1,rw:{ore:15,cry:2}},
 {k:'kicks',n:'Перерви 15 кастів',need:15,rw:{ore:15,cry:1}},
 {k:'boss',n:'Переможи 2 фінальних босів',need:2,rw:{cry:3}},
 {k:'clean',n:'Пройди данж без жодної смерті',need:1,rw:{ore:10,cry:2}},
 {k:'mech',n:'Відпрацюй 12 механік: розбий бульбашку чи сферу, ухились, розійдись',need:12,rw:{ore:20,cry:1}},
 {k:'dun:mines',n:'Пройди Кришталеві копальні',need:1,rw:{ore:25}},
 {k:'dun:temple',n:'Пройди Затоплений храм',need:1,rw:{ore:25}},
 {k:'dun:crypt',n:'Пройди Склеп Забутих',need:1,rw:{ore:25}},
 {k:'epic',n:'Здобудь 2 епічні або кращі речі',need:2,rw:{ore:10,cry:2}},
 {k:'salv',n:'Розбери 4 речі',need:4,rw:{ore:15}},
 {k:'up',n:'Покращ 2 речі',need:2,rw:{cry:2}}];
// gear from dungeons caps at item level 10-12, so the recommendation plateaus: higher keys are about upgrades, talents and play
export const recPow=L=>Math.round(100*Math.pow(1.1,Math.min(L,12)-1));

/* ================= loot ================= */
export const RAR=[{id:'w',n:'Звичайна',c:'#b9b4c9'},{id:'g',n:'Незвичайна',c:'#62d26f'},{id:'b',n:'Рідкісна',c:'#4ea6ff'},{id:'p',n:'Епічна',c:'#b97cff'},{id:'l',n:'Легендарна',c:'#ff9b2e'},{id:'m',n:'Міфічна',c:'#ff4f8b'}];
export const RX=id=>RAR.findIndex(r=>r.id===id),RC=id=>RAR[RX(id)].c;
export const SLOTS=['weapon','armor','trinket'],SLOT_N={weapon:'Зброя',armor:'Броня',trinket:'Прикраса'};
export const NOUN={weapon:{tank:['Меч','m'],heal:['Посох','m'],rogue:['Кинджали','p'],hunt:['Лук','m'],mage:['Жезл','m'],seer:['Булава','f'],rune:['Різець','m']},
  armor:{tank:['Нагрудник','m'],heal:['Ряса','f'],rogue:['Куртка','f'],hunt:['Кольчуга','f'],mage:['Мантія','f'],seer:['Кожух','m'],rune:['Куртка','f']}};
export const TRK=[['Амулет','m'],['Перстень','m'],['Оберіг','m'],['Підвіска','f']];
export const ADJ=[['Міцний','Міцна','Міцні'],['Гострий','Гостра','Гострі'],['Кришталевий','Кришталева','Кришталеві'],['Гірський','Гірська','Гірські'],['Тіньовий','Тіньова','Тіньові'],['Древній','Древня','Древні'],['Рунічний','Рунічна','Рунічні'],['Загартований','Загартована','Загартовані']];
export const GI={m:0,f:1,p:2};
export const AFF=[
 {k:'dmg',t:'+{v}% урону',a:5,b:12},{k:'aspd',t:'+{v}% швидкості атаки',a:4,b:10},{k:'crit',t:'+{v}% шансу криту',a:3,b:7},
 {k:'critd',t:'+{v}% урону криту',a:10,b:25},{k:'hp',t:'+{v}% здоров\'я',a:5,b:12},{k:'dr',t:'−{v}% вхідного урону',a:3,b:7},
 {k:'heal',t:'+{v}% лікування',a:6,b:14,only:['heal','seer','rune']},{k:'ult',t:'+{v}% швидкості ульти',a:8,b:18},
 {k:'kick',t:'−{v}% кулдауну перериву',a:8,b:18,only:['tank','rogue','hunt','seer','rune']},{k:'boss',t:'+{v}% урону по босах',a:6,b:15},
 {k:'exec',t:'+{v}% урону по ослабленим (<35% HP)',a:8,b:18},{k:'leech',t:'{v}% урону лікує',a:1,b:3}];
export const ASP=[
 {id:'bedrock',h:'seer',g:'Скелі-основи',d:'Кам\'яна шкіра дає на 50% більший щит'},
 {id:'rain',h:'seer',g:'Дощу',d:'Тотем джерела лікує на 50% більше'},
 {id:'stone',h:'tank',g:'Скелі',d:'Страж отримує на 20% менше урону'},
 {id:'retal',h:'tank',g:'Відплати',d:'15% шанс відповісти ударом на кожен отриманий удар'},
 {id:'chalice',h:'heal',g:'Надлишку',d:'Зайве лікування стає щитом (до 25% HP)'},
 {id:'dawn',h:'heal',g:'Світанку',d:'Кожне 4-те лікування зцілює весь загін на 40%'},
 {id:'silence',h:'rogue',g:'Тиші',d:'Перерив удвічі частіше, наступний удар після нього ×3'},
 {id:'venom',h:'rogue',g:'Отрути',d:'Удари отруюють: +40% урону за 4 с'},
 {id:'ricochet',h:'hunt',g:'Рикошету',d:'Стріли б\'ють ще одну ціль на 70%'},
 {id:'sniper',h:'hunt',g:'Снайпера',d:'Перерив з відстані до 420 і на 30% частіше'},
 {id:'ember',h:'mage',g:'Жару',d:'Фаєрбол підпалює: +60% урону за 3 с'},
 {id:'core',h:'mage',g:'Ядра',d:'Ульта заряджається вдвічі швидше'},
 {id:'bashA',h:'tank',g:'Луни',d:'Удар щитом б\'є всіх поруч і оглушує на 2 с'},
 {id:'bulwark',h:'tank',g:'Твердині',d:'Гнів захисника дає всьому загону −20% урону на 4 с'},
 {id:'aegis',h:'heal',g:'Егіди',d:'Щит віри накладається на двох союзників'},
 {id:'spring',h:'heal',g:'Весни',d:'Оновлення лікує вдвічі сильніше героїв нижче 50% HP'},
 {id:'fanA',h:'rogue',g:'Віяла',d:'Віяло кинджалів отруює і заряджається вдвічі швидше'},
 {id:'pierce',h:'hunt',g:'Пронизування',d:'Прицільний постріл пробиває всіх ворогів на лінії'},
 {id:'frostA',h:'mage',g:'Морозу',d:'Крижана стріла заморожує ціль на 1.5 с'},
 {id:'flame',h:'mage',g:'Полум\'я',d:'Полум\'яний вибух лишає вогонь, що палить ворогів 4 с'},
 {id:'echo',h:'all',g:'Відлуння',d:'Кожен 3-й удар завдає +100%'},
 {id:'vamp',h:'all',g:'Кровопивці',d:'4% урону лікує героя'},
 {id:'giant',h:'all',g:'Велетня',d:'+25% здоров\'я, але −10% швидкості атаки'}];
export const MYTH=[
 {id:'heart',h:'tank',slot:'armor',n:'Серце гори',d:'Раз за кімнату Страж не помирає: 4 с невразливості'},
 {id:'tear',h:'heal',slot:'trinket',n:'Сльоза світанку',d:'Лікування б\'є ворога, що атакує ціль, на 50% вилікуваного'},
 {id:'nameless',h:'rogue',slot:'weapon',n:'Безіменна тінь',d:'Крит миттєво відновлює перерив'},
 {id:'storm',h:'hunt',slot:'weapon',n:'Буревісник',d:'Кожна 5-та стріла — блискавка по 4 цілях'},
 {id:'eye',h:'mage',slot:'weapon',n:'Око бурі',d:'Фаєрбол перескакує ще на 2 цілі (60%)'},
 {id:'crown',h:'all',slot:'trinket',n:'Корона Кристалорога',d:'Ульта спрацьовує двічі'}];

/* ---------- classes & specs ---------- */
// A class owns gear and look; a spec sets the role (tank/heal/mdps/rdps), stats, basic attack, skills and ult.
export const CLASS_IDS=['tank','heal','rogue','hunt','mage','seer','rune'];
export const CLS={tank:{n:'Страж',l:'С',c:'#6f8fd8'},heal:{n:'Жриця',l:'Ж',c:'#f2dc8a'},rogue:{n:'Тінь',l:'Т',c:'#b36cf0'},hunt:{n:'Лучниця',l:'Л',c:'#6fd48a'},mage:{n:'Маг',l:'М',c:'#ff8a4a'},seer:{n:'Відун',l:'В',c:'#5fd0b4'},rune:RUNE_CLASS};
export const ROLE_N={tank:'Танк',heal:'Хіл',mdps:'Ближній',rdps:'Дальній'};
export const ROLE_RANK={tank:0,heal:1,mdps:2,rdps:3};
export const SKILLS={};for(const r in SK)for(const s of SK[r])SKILLS[s.id]=s;
Object.assign(SKILLS,RUNE_SKILLS,{
 cleave:{id:'cleave',n:'Розлам',s:'Розлам',cd:7},thirst:{id:'thirst',n:'Кровожерність',s:'Кровожер.',cd:9},
 smite:{id:'smite',n:'Кара',s:'Кара',cd:6},penance:{id:'penance',n:'Покаяння',s:'Покаяння',cd:10},
 twin:{id:'twin',n:'Подвійний удар',s:'Подвійний',cd:6},step:{id:'step',n:'Тіньовий крок',s:'Крок',cd:10},
 sic:{id:'sic',n:'Фас!',s:'Фас',cd:8},bestial:{id:'bestial',n:'Лють звіра',s:'Лють звіра',cd:12},
 ignite:{id:'ignite',n:'Займання',s:'Займання',cd:7},blizzard:{id:'blizzard',n:'Буран',s:'Буран',cd:12},
 stoneskin:{id:'stoneskin',n:'Кам\'яна шкіра',s:'Кам. шкіра',cd:10},earthtotem:{id:'earthtotem',n:'Тотем землі',s:'Тотем землі',cd:14},
 tide:{id:'tide',n:'Приплив',s:'Приплив',cd:8},springtotem:{id:'springtotem',n:'Тотем джерела',s:'Тотем джерела',cd:14}});
export const SKILL_D={...RUNE_SKILL_D,bash:'Удар щитом ×2, оглушує',wrath:'Провокує ворогів поруч, Страж отримує −20% урону',pws:'Щит на 25% здоров\'я найслабшому',renew:'Лікування з часом усьому загону',
 blade:'Отруйний удар ×2.5',fan:'Кинджали по всіх поруч ×1.2',aimed:'Прицільний постріл ×3',multi:'Стріли до 4 цілей',frost:'Крижана стріла ×1.8 і сповільнення',blast:'Вогняний вибух ×2 по зоні',
 cleave:'Удар по цілі й усіх поруч ×1.6',thirst:'Удар ×2.6, лікує на 35% завданого',smite:'Святий удар ×2.8',penance:'Удар ×1.8 і лікування загону на 6%',
 twin:'Два швидкі удари ×1.5',step:'Стрибок за спину цілі, гарантований крит ×2.5',sic:'Вовк кидається на ціль: ×3 і оглушення',bestial:'Вовк атакує вдвічі швидше 6 с',
 ignite:'Підпал цілі: ×2.4 за 6 с',blizzard:'Зона криги 4 с: урон і сповільнення',
 stoneskin:'Щит на 30% здоров\'я собі й провокація ворогів поруч',earthtotem:'Тотем 8 с: провокує ворогів, загін отримує −20% урону',
 tide:'Сильне лікування найслабшому (45% здоров\'я)',springtotem:'Тотем 8 с лікує весь загін'};
export const ULTS={...RUNE_ULTS,wall:{n:'Стіна щитів',d:'−50% урону загону 6 с'},hymn:{n:'Гімн',d:'Лікує весь загін 3 с'},flurry:{n:'Шквал',d:'Б\'є вдвічі швидше 5 с'},volley:{n:'Залп',d:'Дощ із 7 стріл'},meteor:{n:'Метеор',d:'Вибух по скупченню ворогів'},
 berserk:{n:'Берсерк',d:'+60% урону й швидкості атаки 8 с'},sunflare:{n:'Сонячний спалах',d:'Урон по ворогах біля цілі й лікування загону'},deathmark:{n:'Мітка смерті',d:'Ціль отримує +50% урону 6 с'},
 pack:{n:'Зграя',d:'Ще два вовки на 8 с'},freeze:{n:'Заморожування',d:'Вороги заморожені 3 с, бос сповільнений'},
 mountain:{n:'Гора',d:'Відун кам\'яніє: −70% урону 6 с і провокує всіх'},downpour:{n:'Злива',d:'Лікує загін на 35% і знімає страх'}};
const st=k=>{const{n,l,c,...rest}=HDEF[k];return rest};
export const SPECS={
 ...RUNE_SPECS,
 'tank.def':{cls:'tank',n:'Оборона',R:'tank',atk:'melee',sk:['bash','wrath'],ult:'wall',...st('tank')},
 'heal.light':{cls:'heal',n:'Світло',R:'heal',atk:'holy',sk:['pws','renew'],ult:'hymn',...st('heal')},
 'rogue.poison':{cls:'rogue',n:'Отрута',R:'mdps',atk:'melee',sk:['blade','fan'],ult:'flurry',...st('rogue')},
 'hunt.marks':{cls:'hunt',n:'Стрілець',R:'rdps',atk:'arrow',sk:['aimed','multi'],ult:'volley',...st('hunt')},
 'mage.fire':{cls:'mage',n:'Вогонь',R:'rdps',atk:'fire',sk:['blast','ignite'],ult:'meteor',...st('mage')},
 'tank.fury':{cls:'tank',n:'Лють',R:'mdps',atk:'melee',sk:['cleave','thirst'],ult:'berserk',wv:'fury',hp:420,dmg:21,cd:0.9,range:30,speed:130,kick:'melee',kcd:15},
 'heal.smite':{cls:'heal',n:'Кара',R:'rdps',atk:'holy',sk:['smite','penance'],ult:'sunflare',wv:'smite',hp:300,dmg:21,cd:1.25,range:250,speed:115,heal:30},
 'rogue.blades':{cls:'rogue',n:'Клинки',R:'mdps',atk:'melee',sk:['twin','step'],ult:'deathmark',hp:340,dmg:17,cd:0.62,range:26,speed:140,kick:'melee',kcd:12},
 'hunt.beast':{cls:'hunt',n:'Звіролов',R:'rdps',atk:'arrow',sk:['sic','bestial'],ult:'pack',pet:true,hp:320,dmg:13,cd:0.95,range:240,speed:120,kick:'ranged',kcd:24},
 'seer.stone':{cls:'seer',n:'Камінь',R:'tank',atk:'melee',sk:['stoneskin','earthtotem'],ult:'mountain',hp:570,dmg:11,cd:1.05,range:30,speed:115,kick:'ranged',kcd:18},
 'seer.spring':{cls:'seer',n:'Джерело',R:'heal',atk:'holy',sk:['tide','springtotem'],ult:'downpour',wv:'spring',hp:330,dmg:6,cd:1.45,range:220,speed:115,heal:44,chain:true},
 'mage.frost':{cls:'mage',n:'Лід',R:'rdps',atk:'frost',sk:['frost','blizzard'],ult:'freeze',wv:'frost',hp:290,dmg:25,cd:1.45,range:260,speed:110},
};
export const DEF_SPEC={tank:'tank.def',heal:'heal.light',rogue:'rogue.poison',hunt:'hunt.marks',mage:'mage.fire',seer:'seer.stone',rune:'rune.sigil'};
export const ROLE_POS={tank:[[270,188]],heal:[[270,58]],mdps:[[215,148],[325,152],[150,176]],rdps:[[165,83],[375,83],[100,122],[440,122]]};
export const CLASS_SPECS={};for(const k in SPECS)(CLASS_SPECS[SPECS[k].cls]=CLASS_SPECS[SPECS[k].cls]||[]).push(k);
