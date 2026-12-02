# Загін

Mobile party autobattler: five heroes run M+-style dungeon keys; you lead the raid
(interrupts, ults, positioning); Diablo-style loot decides the build.

## Classes and specs
A class owns gear and looks; a spec sets role, stats, basic attack, two skills and an ult.
The party is 5 of 6 classes with exactly one tank and one healer.

| Class | Spec 1 | Spec 2 |
|---|---|---|
| Страж | Оборона (tank) | Лють (melee) |
| Жриця | Світло (heal) | Кара (ranged) |
| Відун | Камінь (tank, totems) | Джерело (heal, chain heal, totems) |
| Тінь | Отрута (melee) | Клинки (melee) |
| Лучниця | Стрілець (ranged) | Звіролов (ranged, wolf pet) |
| Маг | Вогонь (ranged) | Лід (ranged, control) |

Bots: `PARTY=seer,heal,tank,hunt,mage SPECS=seer.stone,tank.fury npm run sim -- 6 0 5,9 b`

## Stack
- TypeScript + Vite (single-file build via `vite-plugin-singlefile`)
- Spine 4.3 runtime (`@esotericsoftware/spine-canvas`); characters are generated in code
  (`src/art`) and assembled from skins: `body/<class>` + `armor/<class>/tN` + `weapon/<class>/tN`
- Canvas 2D renderer for now (the render layer is isolated so it can move to PixiJS later)

## Layout
```
src/
  data/       heroes, skills, enemies, rooms, affixes, loot tables
  art/        paint helpers, procedural parts, Spine rig + animations, actors/drawing
  audio.ts    synthesised SFX + generative music (WebAudio)
  game.ts     items, save, camp UI, combat simulation, VFX, rendering, input, tutorial
  main.ts     entry
tests/
  smoke.cjs     headless: 12 runs + camp actions (equip, upgrade, reroll, salvage)
  tutorial.cjs  headless: full first-run tutorial, compare, equip best, codex, imprint
  sim.cjs       bot balance sims: node tests/sim.cjs <runs> <offset> <levels> <gearRarity>
  e2e.py        Chrome at phone size: camp -> room -> boss, screenshots in .test/shots
```

## Commands
```
npm run dev        # local dev server
npm run build      # dist/index.html (self-contained)
npm test           # headless smoke + tutorial
npm run sim -- 8 0 1,5,9 b
```

## Данжі

| Данж | Бос | Механіки |
|---|---|---|
| Кришталеві копальні | Кристалоріг | мітки (розійтись), уламок (збір), рев (перерив), злам рогу й спини |
| Затоплений храм | Нага-королева | бульбашка на герої (тапнути й розбити), приплив (тапнути й ухилитись), пісня (перерив), сітки, панцир |
| Склеп Забутих | Кістяний Владика | кістяні шипи (тапнути й зійти), нова смерті (перерив), підняття мертвих, ритуал філактерій на 50% |

Дані данжів — `DUNGEONS` у `src/data/index.ts`; арт ворогів храму й склепу — `src/art/foes.ts`.
Перевірка балансу по данжу: `DUN=temple node tests/sim.cjs 6 0 1,5,9,12`.

## Табір і тижнева мета

- **Табір** (`src/art/camp.ts`) — нічна галявина: загін біля вогнища (Spine), будівлі ведуть у панелі:
  Брама данжів, Намети героїв, Кузня, Дошка завдань, Скарбниця, Обеліск слави.
- **Ротація афіксів** — щотижня (понеділок) три афікси з пулу (Корозія, Лють, Підсилення, Вибухові) на рівнях 3/5/7
  і Тиранія або Фортеця на 9+. Вибухові: сфери, які треба тапнути до вибуху.
- **Скарбниця** — пройдені за тиждень данжі відкривають до 3 комірок (1/4/8 забігів); після скидання обираєш одну річ.
- **Щоденні завдання** — 3 на день із пулу `DAILY`, скриня дня за всі три.
- **Обеліск слави** — спільний рейтинг у `db` (`board/<id>`): сума найкращих результатів по данжах (рівень × 10, +15 вчасно)
  і вкладка тижня. Назву загону гравець задає сам.
- У налаштуваннях є інструменти для тесту: зсув календаря на день/тиждень.

Тест мети: `node tests/meta.cjs` (входить у `npm test`), скріншоти табору: `python3 tests/e2e_camp.py`.

## Таланти

У кожного з 12 спеків — три ряди по три таланти (`src/data/talents.ts`). Ряди відкриваються на рівнях ключа 3, 5 і 8,
вибір безкоштовний і міняється будь-коли в картці героя. Ряд 1 — посилення скілу або живучість, ряд 2 — нова механіка,
ряд 3 — зміна ульти. `fx` — загальні модифікатори (сила/перезарядка скілів, здоров'я, крит тощо), `flag` — унікальний хук у бою.
Перевірка всіх талантів у бою: `npm run test:talents`; баланс із талантами: `TAL=0|1|2|r node tests/sim.cjs …`.

## Полірування демки

- **Іконки предметів** (`src/art/icons.ts`) малюються з тих самих частин, що й герої: зброя (з варіантом спеку),
  броня (торс + рукави + спідниця для мантій), прикраси — перстень, амулет, підвіска, оберіг. Рамка й сяйво — за рідкістю.
- **Звук**: свій удар у кожного класу (меч, дворучник, кинджали, камінь, світло, вода), звук на кожен скіл і кожну ульту,
  окремі сигнали для бульбашок, припливу, шипів, ритуалу й сфер. Музика має свій колорит у кожному данжі, а в таборі
  грає тиха тема біля вогнища.
- **Прогрес**: рівень речей із данжів обмежений (звичайний лут — 10, скриня — 11, скарбниця — 12), далі сила росте від
  рідкості, покращень, перековування, аспектів і талантів. Вчасно → +1 рівень ключа, за 2:00 → +2, не встиг → рівень не росте.
  Симуляція гравця з нуля: `node tests/progress.cjs 60`.

## Випадкові забіги

Кожен ключ — новий забіг (`genRun` у `src/game.ts`, сід на забіг; навчання лишається фіксованим):
- **Пачки з бюджету загрози** (`THREAT`): кімнати 4.5 / 6 / 8 одиниць, правила складу (фронт, до двох кастерів, один «великий»),
  формації клин / лінія / дві групи / розкидано. Мінібос у 2-й або 3-й кімнаті, назви кімнат з пулу данжу.
- **Еліти** (`ELITE`): Швидкий, Вогняний, Вампір, Захисник, Морозний, Вибуховий; ×2 HP, 2 афікси з 10 рівня, гарантований лут.
- **Об'єкти** (`OBJS`), які тапаєш: бочка з порохом (б'є й своїх), цілющий фонтан, свята жаровня, святилище сили/швидкості/захисту.
- **Події** (`EVENTS`): засідка другою хвилею з боку, скарбовий гоблін (тапни — загін женеться; тікає за 12 с або коли пачка мертва),
  обвал / падіння уламків. До двох подій за забіг.
