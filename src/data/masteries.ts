/** One mastery per specialization. Talent requirements use IDs, not saved tier indices. */
export type MasteryEvent = 'interrupt' | 'ultimate' | 'skill' | 'room';
export type MasteryEffect =
  | { kind: 'teamWard' | 'selfWard' | 'fray'; amount: number; duration: number }
  | { kind: 'strike' | 'recharge' | 'healWeak'; amount: number }
  | { kind: 'skillReady'; skill: string };

export type Mastery = Readonly<{
  id: string;
  name: string;
  text: string;
  level: 3 | 5;
  requires: readonly string[];
  /** A skill trigger filters to this skill; ultimate uses the specialization's own ultimate. */
  event: MasteryEvent;
  skill?: string;
  effect: Readonly<MasteryEffect>;
  /** Seconds between activations; zero for events with a natural cadence. */
  cooldown: number;
}>;

// Wards and healing use recipients' max HP; recharge adds a fraction of a full ultimate;
// fray is bonus damage taken by the target; strike is a multiple of the caster's base hit.
const early = (id: string, name: string, text: string, talent: string, trigger: Pick<Mastery, 'event' | 'skill' | 'cooldown'>, effect: MasteryEffect): Mastery =>
  ({ id, name, text, level: 3, requires: [talent], ...trigger, effect });
const deep = (id: string, name: string, text: string, talents: readonly [string, string], trigger: Pick<Mastery, 'event' | 'skill' | 'cooldown'>, effect: MasteryEffect): Mastery =>
  ({ id, name, text, level: 5, requires: talents, ...trigger, effect });

export const MASTERIES: Readonly<Record<string, readonly Mastery[]>> = {
  'tank.def': [
    early('def_rampart', 'Спільний рубіж', 'Удар щитом накриває загін малими щитами. Раз на 16 с.', 'def_heavy',
      { event: 'skill', skill: 'bash', cooldown: 16 }, { kind: 'teamWard', amount: .055, duration: 5 }),
    deep('def_cordon', 'Зімкнути ряди', 'Перерив накриває весь загін щитами.', ['def_tough', 'def_kick'],
      { event: 'interrupt', cooldown: 0 }, { kind: 'teamWard', amount: .085, duration: 5 }),
  ],
  'tank.fury': [
    early('fury_brace', 'Гарт у бою', 'Кровожерність дає Стражу короткий щит. Раз на 16 с.', 'fury_hard',
      { event: 'skill', skill: 'thirst', cooldown: 16 }, { kind: 'selfWard', amount: .12, duration: 4 }),
    deep('fury_shock', 'Злам строю', 'Перерив спричиняє хвилю шкоди біля цілі.', ['fury_wide', 'fury_punish'],
      { event: 'interrupt', cooldown: 0 }, { kind: 'strike', amount: 1.3 }),
  ],
  'heal.light': [
    early('light_embrace', 'Під крилом', 'Щит віри додатково лікує найслабшого. Раз на 16 с.', 'light_two',
      { event: 'skill', skill: 'pws', cooldown: 16 }, { kind: 'healWeak', amount: .11 }),
    deep('light_liturgy', 'Світла літургія', 'Оновлення повертає Щит віри. Раз на 20 с.', ['light_renew', 'light_word'],
      { event: 'skill', skill: 'renew', cooldown: 20 }, { kind: 'skillReady', skill: 'pws' }),
  ],
  'heal.smite': [
    early('smite_censure', 'Печатка осуду', 'Кара робить ціль уразливою на 4 с. Раз на 14 с.', 'smite_fire',
      { event: 'skill', skill: 'smite', cooldown: 14 }, { kind: 'fray', amount: .12, duration: 4 }),
    deep('smite_mercy', 'Милість світанку', 'Сонячний спалах накриває загін щитами.', ['smite_pen', 'smite_atone'],
      { event: 'ultimate', cooldown: 0 }, { kind: 'teamWard', amount: .095, duration: 5 }),
  ],
  'rogue.poison': [
    early('poi_spores', 'Леткі спори', 'Віяло кинджалів викликає спалах біля цілі. Раз на 14 с.', 'poi_fan',
      { event: 'skill', skill: 'fan', cooldown: 14 }, { kind: 'strike', amount: 1 }),
    deep('poi_breach', 'Пробій панцира', 'Перерив робить ціль уразливою на 5 с.', ['poi_lethal', 'poi_kick'],
      { event: 'interrupt', cooldown: 0 }, { kind: 'fray', amount: .15, duration: 5 }),
  ],
  'rogue.blades': [
    early('bl_cruel', 'Гострий слід', 'Тіньовий крок робить ціль уразливою на 4 с. Раз на 16 с.', 'bl_back',
      { event: 'skill', skill: 'step', cooldown: 16 }, { kind: 'fray', amount: .12, duration: 4 }),
    deep('bl_depart', 'Шлях крізь тіні', 'Перерив додає 16% заряду до Мітки смерті.', ['bl_triple', 'bl_kick'],
      { event: 'interrupt', cooldown: 0 }, { kind: 'recharge', amount: .16 }),
  ],
  'hunt.marks': [
    early('mm_focus', 'Точка прицілу', 'Прицільний постріл робить ціль уразливою на 5 с. Раз на 16 с.', 'mm_sniper',
      { event: 'skill', skill: 'aimed', cooldown: 16 }, { kind: 'fray', amount: .10, duration: 5 }),
    deep('mm_break', 'Простріляний прохід', 'Перерив додає 20% заряду до Залпу.', ['mm_spread', 'mm_kick'],
      { event: 'interrupt', cooldown: 0 }, { kind: 'recharge', amount: .2 }),
  ],
  'hunt.beast': [
    early('bm_jaw', 'Слід ікла', 'Команда «Фас» робить ціль уразливою на 4 с. Раз на 14 с.', 'bm_grip',
      { event: 'skill', skill: 'sic', cooldown: 14 }, { kind: 'fray', amount: .12, duration: 4 }),
    deep('bm_whistle', 'Свисток вожака', 'Перерив повертає Лють звіра.', ['bm_leader', 'bm_hunt'],
      { event: 'interrupt', cooldown: 0 }, { kind: 'skillReady', skill: 'bestial' }),
  ],
  'mage.fire': [
    early('fire_ember', 'Іскра в ядрі', 'Після Займання Метеор отримує 11% заряду. Раз на 14 с.', 'fire_heat',
      { event: 'skill', skill: 'ignite', cooldown: 14 }, { kind: 'recharge', amount: .11 }),
    deep('fire_shockwave', 'Ковальня метеорів', 'Після Метеора одразу готовий Вогняний вибух.', ['fire_hell', 'fire_kindle'],
      { event: 'ultimate', cooldown: 0 }, { kind: 'skillReady', skill: 'blast' }),
  ],
  'mage.frost': [
    early('frost_exposure', 'Тріщина в кризі', 'Крижана стріла робить ціль уразливою на 5 с. Раз на 14 с.', 'frost_lance',
      { event: 'skill', skill: 'frost', cooldown: 14 }, { kind: 'fray', amount: .10, duration: 5 }),
    deep('frost_crack', 'Льодохід', 'Заморожування здіймає хвилю уламків біля цілі.', ['frost_storm', 'frost_deep'],
      { event: 'ultimate', cooldown: 0 }, { kind: 'strike', amount: 1.65 }),
  ],
  'seer.stone': [
    early('stone_threshold', 'Камінь порога', 'На вході в кімнату загін отримує короткі щити.', 'stone_granite',
      { event: 'room', cooldown: 0 }, { kind: 'teamWard', amount: .075, duration: 8 }),
    deep('stone_anchor', 'Живий оберіг', 'Перерив одразу повертає Тотем землі.', ['stone_totem', 'stone_kick'],
      { event: 'interrupt', cooldown: 0 }, { kind: 'skillReady', skill: 'earthtotem' }),
  ],
  'seer.spring': [
    early('spr_mist', 'Роса на порозі', 'На вході в кімнату Злива отримує 14% заряду.', 'spr_pure',
      { event: 'room', cooldown: 0 }, { kind: 'recharge', amount: .14 }),
    deep('spr_torrent', 'Друге русло', 'Злива одразу повертає Тотем джерела.', ['spr_flood', 'spr_fast'],
      { event: 'ultimate', cooldown: 0 }, { kind: 'skillReady', skill: 'springtotem' }),
  ],
  'rune.sigil': [
    early('sigil_current','Відбиток струму','Рунічна печатка заряджає Нову на 10%. Раз на 15 с.','sigil_echo',
      {event:'skill',skill:'runestamp',cooldown:15},{kind:'recharge',amount:.1}),
    deep('sigil_shatter','Відгомін тріщин','Перерив здіймає хвилю шкоди біля цілі.',['sigil_kick','sigil_spread'],
      {event:'interrupt',cooldown:0},{kind:'strike',amount:1.35}),
  ],
  'rune.vow': [
    early('vow_guard','Варта знаків','Руна захисту коротко прикриває загін малими щитами. Раз на 18 с.','vow_twin',
      {event:'skill',skill:'runeward',cooldown:18},{kind:'teamWard',amount:.05,duration:5}),
    deep('vow_miracle','Жива обітниця','Після Маяка одразу готова Руна відновлення.',['vow_mend','vow_link'],
      {event:'ultimate',cooldown:0},{kind:'skillReady',skill:'runemend'}),
  ],
};

export function masteryEligible(node: Mastery, key: number, activeTalentIds: Iterable<string>): boolean {
  if (key < node.level || !Number.isFinite(key)) return false;
  const active = new Set(activeTalentIds);
  return node.requires.every(id => active.has(id));
}

/** A stale, missing, or no longer eligible pick resolves to no active mastery. */
export function masteryFor(spec: string, id: unknown, key: number, activeTalentIds: Iterable<string>): Mastery | undefined {
  if (typeof id !== 'string' || !Object.hasOwn(MASTERIES, spec)) return undefined;
  const node = MASTERIES[spec].find(candidate => candidate.id === id);
  return node && masteryEligible(node, key, activeTalentIds) ? node : undefined;
}
