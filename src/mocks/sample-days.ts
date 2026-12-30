// SAMPLE DATA, UI/UX phase only. Days are relative to the phone's current date.
import type { Big3Item, Day } from '@/domain/day';
import type { PaydaySummary } from '@/i18n';

const big3 = (day: string, ...items: [text: string, done?: boolean][]): Big3Item[] =>
  items.map(([text, done = false], i) => ({ id: `${day}-${i}`, text, done }));

const emptyDay: Day = {
  big3: [],
  blocks: [],
  meals: { almusal: '', tanghalian: '', merienda: '', hapunan: '' },
  tubig: 0,
  kape: 0,
  stickers: [],
};

const days: Record<number, Day> = {
  [-1]: {
    ...emptyDay,
    big3: big3('kahapon', ['Maglaba ng uniform', true], ['Magpa-load', true], ['Ayusin ang aparador']),
    blocks: [{ hour: 8, text: 'Laba' }, { hour: 14, text: 'Siesta' }],
    meals: { almusal: 'Pandesal at itlog', tanghalian: 'Tinolang manok', merienda: '', hapunan: 'Tortang talong' },
    tubig: 7,
    kape: 1,
  },
  0: {
    big3: big3('ngayon', ["Ipasa ang report kay Ma'am Liza", true], ['Bayaran ang internet, ₱1,499'], ['Bumili ng notebook ni Niño']),
    blocks: [
      { hour: 7, text: 'Hatid si Niño' },
      { hour: 9, text: 'Meeting sa team' },
      { hour: 12, text: 'Lunch kasama si Tin' },
      { hour: 15, text: 'Tawagan si Nanay' },
      { hour: 17, text: 'Daan sa palengke' },
      { hour: 20, text: 'Tupi ng labada' },
    ],
    meals: { almusal: 'Tapsilog', tanghalian: 'Adobong manok', merienda: 'Turon', hapunan: '' },
    tubig: 5,
    kape: 2,
    stickers: [
      { id: 'sample-jeep', art: 'jeepney', xRatio: 0.76, yRatio: 0.345, scale: 1, rotation: -4, zIndex: 0 },
      { id: 'sample-taho', art: 'taho', xRatio: 0.79, yRatio: 0.425, scale: 1, rotation: 9, zIndex: 1 },
    ],
  },
  // Two items, so the first "Bukas na lang" fits and the second one has to ask.
  1: {
    ...emptyDay,
    big3: big3('bukas', ['Mag-grocery para sa buong linggo'], ['Pa-check up si Lola Ñora sa health center bago magtanghali']),
    blocks: [{ hour: 8, text: 'Health center kasama si Lola, dalhin ang lumang reseta at senior ID' }],
    meals: { ...emptyDay.meals, almusal: 'Champorado' },
  },
};

export const sampleDay = (offsetFromToday: number): Day => days[offsetFromToday] ?? emptyDay;

const DAYS_TO_PAYDAY = 2;
const billAmounts = [218_000, 149_900, null]; // centavos

/** Fixed sample numbers. The real payday and bill rules come later. */
export const samplePayday = (offsetFromToday: number): PaydaySummary => ({
  nightsLeft: (((DAYS_TO_PAYDAY - offsetFromToday) % 15) + 15) % 15,
  billCount: billAmounts.length,
  totalCentavos: billAmounts.reduce<number>((sum, a) => sum + (a ?? 0), 0),
  withoutAmount: billAmounts.filter((a) => a === null).length,
});

export const sampleMealChips = ['Sinigang', 'Tortang talong', 'Tirang adobo'];
