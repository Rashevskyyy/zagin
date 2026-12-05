/** Zagin's runesmith: mark-and-break damage or proactive ward healing. */
export const RUNE_CLASS = { n: 'Рунар', l: 'Р', c: '#81d7cb' };
export const RUNE_SPECS = {
  'rune.sigil': {
    cls: 'rune', n: 'Печатка', R: 'rdps', atk: 'frost', sk: ['runestamp', 'runebreak'], ult: 'runenova',
    hp: 310, dmg: 23, cd: 1.28, range: 245, speed: 116, kick: 'ranged', kcd: 22,
  },
  'rune.vow': {
    cls: 'rune', n: 'Обітниця', R: 'heal', atk: 'holy', sk: ['runeward', 'runemend'], ult: 'runebeacon',
    hp: 335, dmg: 6, cd: 1.48, range: 220, speed: 116, heal: 42,
  },
};
export const RUNE_SKILLS = {
  runestamp: { id: 'runestamp', n: 'Рунічна печатка', s: 'Печатка', cd: 6 },
  runebreak: { id: 'runebreak', n: 'Розбита печатка', s: 'Розбити', cd: 10 },
  runeward: { id: 'runeward', n: 'Руна захисту', s: 'Оберіг', cd: 8 },
  runemend: { id: 'runemend', n: 'Руна відновлення', s: 'Зцілення', cd: 10 },
};
export const RUNE_SKILL_D = {
  runestamp: 'Позначає ворога. Перший удар союзника по мітці викликає спалах.',
  runebreak: 'Удар по ворогу. Завдає додаткової шкоди, якщо на цілі є печатка.',
  runeward: 'Найпораненіший союзник отримує щит.',
  runemend: 'Лікує найпораненішого. Якщо той під щитом, частина лікування переходить до іншого союзника.',
};
export const RUNE_ULTS = {
  runenova: { n: 'Рунічна нова', d: 'Підриває печатки на ворогах. Якщо міток немає, вражає поточну ціль.' },
  runebeacon: { n: 'Маяк обітниці', d: 'Одразу лікує весь загін і дає кожному щит.' },
};

const talent = (id: string, n: string, d: string, flag: string, icon: string) => ({ id, n, d, fx: {}, flag, icon });
const unison = (id: string) => talent(id, 'Унісон', 'Ульта союзника дає Рунару 25% заряду. Раз за кімнату.', 'unison', 'spark');
export const RUNE_TALENTS = {
  'rune.sigil': [
    [
      talent('sigil_echo', 'Подвійний відбиток', 'Другий удар союзника по печатці теж викликає спалах.', 'stampEcho', 'wave'),
      talent('sigil_refund', 'Чорнило переможця', 'Якщо Розбита печатка добиває позначеного ворога, Рунічна печатка знову готова.', 'breakRefund', 'blade'),
      talent('sigil_kick', 'Знак мовчання', 'Успішне переривання залишає печатку на ворогові.', 'sigilKick', 'spark'),
    ],
    [
      talent('sigil_spread', 'Відбиток навскіс', 'Рунічна печатка додатково позначає найближчого до цілі ворога.', 'stampSpread', 'wave'),
      talent('sigil_silence', 'Завмерлий знак', 'Розбита печатка оглушує позначеного звичайного ворога на 1 с.', 'breakSilence', 'spark'),
      talent('sigil_ink', 'Власноруч', 'Від ударів самого Рунара печатка теж спалахує.', 'sharedInk', 'flame'),
    ],
    [
      talent('sigil_restamp', 'Знак на попелі', 'Нова знову позначає ворогів, що вижили після вибуху.', 'novaRestamp', 'flame'),
      talent('sigil_recall', 'Чистий аркуш', 'Після Нови обидві звичайні здібності одразу готові.', 'novaRecall', 'spark'),
      unison('sigil_ult'),
    ],
  ],
  'rune.vow': [
    [
      talent('vow_twin', 'Парний оберіг', 'Руна захисту накладає на другого найпораненішого союзника щит удвічі меншої сили.', 'wardTwin', 'shield'),
      talent('vow_mend', 'Свіжа печать', 'Руна відновлення залишає щит, якщо на цілі ще не було щита.', 'mendWard', 'heart'),
      talent('vow_rescue', 'Уберегти', 'Перший союзник, чиє здоров’я впаде нижче 35%, отримує щит. Раз за кімнату.', 'wardRescue', 'shield'),
    ],
    [
      talent('vow_cleanse', 'Чиста руна', 'Руна захисту знімає страх і чари зі своєї цілі.', 'wardCleanse', 'shield'),
      talent('vow_link', 'Живий ланцюг', 'Якщо основна ціль під щитом, Руна відновлення лікує ще двох союзників замість одного.', 'mendLink', 'heart'),
      talent('vow_refresh', 'Зберегти обітницю', 'Якщо Руна відновлення лікує ціль під щитом, Руна захисту одразу готова.', 'wardRefresh', 'spark'),
    ],
    [
      talent('vow_reset', 'Вогонь маяка', 'Після Маяка обітниці обидві звичайні здібності одразу готові.', 'beaconReset', 'spark'),
      talent('vow_pulse', 'Останній спалах', 'Коли під дією Маяка щит розбивають, він зцілює того, кого захищав.', 'beaconPulse', 'heart'),
      unison('vow_ult'),
    ],
  ],
};
