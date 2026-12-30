import { toLocalDate, type PlannerDate } from '@/domain/dates';
import type { Meal } from '@/domain/day';
import { formatPeso } from '@/domain/money';

import app from '../../app.json';

const DAYS = ['Lin', 'Lun', 'Mar', 'Miy', 'Huw', 'Biy', 'Sab'];
const MONTHS = [
  'Enero', 'Pebrero', 'Marso', 'Abril', 'Mayo', 'Hunyo',
  'Hulyo', 'Agosto', 'Setyembre', 'Oktubre', 'Nobyembre', 'Disyembre',
];

export type BillSummary = {
  billCount: number;
  totalCentavos: number;
  /** How many of `billCount` have no amount yet. */
  withoutAmount: number;
};

export const t = {
  tabs: { today: 'Today', week: 'Week', month: 'Month', lists: 'Lists' },
  settings: 'Settings',
  close: 'Isara',
  cancel: 'Kanselahin',
  save: 'I-save',
  remove: 'Burahin',
  edit: (text: string) => `I-edit: ${text}`,
  notBuilt: (name: string) => `Ginagawa pa ang ${name}. Susunod na ito.`,
  sampleNote: 'Sample data lang ito. Mawawala ang mga pagbabago kapag isinara ang app.',

  /** "Miy, Enero 13" */
  date: (date: PlannerDate) => {
    const d = toLocalDate(date);
    return `${DAYS[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}`;
  },
  pickDate: 'Pumili ng petsa',
  pickDateConfirm: 'Piliin',
  nextDay: 'Susunod na araw',
  previousDay: 'Nakaraang araw',
  now: 'Ngayon',
  nowLabel: 'Bumalik sa araw na ito',

  payday: (nights: number) => (nights === 0 ? 'Sahod na ngayon.' : `${nights} tulog na lang, sahod na.`),
  bills: ({ billCount, totalCentavos, withoutAmount }: BillSummary) => {
    if (billCount === 0) return 'Walang bayarin bago mag-sahod';
    const missing = withoutAmount ? ` (${withoutAmount} walang halaga)` : '';
    // No total when no bill has an amount, since "₱0" would be wrong.
    const total = withoutAmount < billCount ? `: ${formatPeso(totalCentavos)}` : '';
    return `${billCount} bayarin${total}${missing}`;
  },
  openBills: 'Buksan ang Bayarin',
  setPayday: 'Ilagay ang araw ng sahod',

  appName: app.expo.name,
  plannerOf: (name: string) => `Planner ni ${name}`,
  openPlanner: 'Buksan ang planner',
  back: 'Bumalik',
  next: 'Susunod',
  start: 'Simulan',
  welcomeLine: 'Habiin natin ang araw mo.',
  askName: "Anong itatawag namin sa'yo?",
  askNameNote: 'Puwedeng iwanang blangko.',
  name: 'Pangalan',
  noName: 'Wala pang pangalan',
  askPayday: 'Kailan ang sahod mo?',
  paydayDays: 'Araw ng sahod',
  paydayPreset: (days: number[]) => days.join(' at '),
  paydayOther: 'Iba pa',
  paydayOtherNote: 'Pumili ng isa o dalawang araw. Kung wala ang araw na iyon sa buwan, ang huling araw ng buwan ang gagamitin.',
  paydayDay: (day: number) => `Ika-${day} ng buwan`,
  skip: 'Laktawan muna',
  movePayday: 'Agahan ang sahod kapag weekend o holiday',
  repeatWelcome: 'Ulitin ang welcome',
  repeatWelcomeNote: 'Pansamantala, para sa testing. Mabubura ang pangalan at araw ng sahod.',

  big3: 'Big 3',
  big3Empty: 'Wala pang plano. Simulan natin sa isa.',
  big3Add: 'Magdagdag',
  big3AddLabel: 'Magdagdag sa Big 3',
  big3Hint: 'Ano ang mahalaga ngayon?',
  tomorrow: 'Bukas na lang',
  tomorrowLabel: (text: string) => `Bukas na lang: ${text}`,
  movedToTomorrow: 'Nailipat na sa bukas. Okay lang.',
  tomorrowFull: 'Puno na ang Big 3 bukas',
  tomorrowFullBody: 'Alin ang ipapalit? Lilipat dito ang pipiliin mo.',
  swapLabel: (text: string) => `Ipalit ang ${text}`,

  hours: 'Oras',
  hour: (h: number) => `${h % 12 || 12} ${h < 12 ? 'AM' : 'PM'}`,
  hourEmpty: 'Wala pang plano',
  hourHint: 'Ano ang plano?',

  meals: 'Ulam',
  meal: { almusal: 'Almusal', tanghalian: 'Tanghalian', merienda: 'Merienda', hapunan: 'Hapunan' } satisfies Record<Meal, string>,
  mealEmpty: { almusal: 'Ano ang almusal?', tanghalian: 'Ano ang tanghalian?', merienda: 'May merienda ba?', hapunan: 'Ano kaya mamaya?' } satisfies Record<Meal, string>,

  fillMeal: (name: string, meal: string) => `Ilagay ang ${name} sa ${meal.toLowerCase()}`,
  mealsFull: 'May laman na ang lahat ng ulam',

  drinks: 'Tubig at kape',
  tubig: 'Tubig',
  kape: 'Kape',
  less: (name: string) => `Bawasan ang ${name.toLowerCase()}`,
  more: (name: string) => `Dagdagan ang ${name.toLowerCase()}`,
  drinkCount: (name: string, n: number) => `${name}: ${n}`,

  sticker: 'Sticker',
  stickerTray: 'Pumili ng sticker',
  addSticker: (name: string) => `Idagdag ang ${name}`,
  stickerOnPage: (name: string) => `Sticker: ${name}`,
  stickerRemoved: (name: string) => `Tinanggal ang ${name}`,
  removeSticker: (name: string) => `Tanggalin ang ${name}`,
  undo: 'Ibalik',
  stickerActions: {
    up: 'Itaas', down: 'Ibaba', left: 'Pakaliwa', right: 'Pakanan',
    bigger: 'Palakihin', smaller: 'Paliitin', turnRight: 'Iikot pakanan', turnLeft: 'Iikot pakaliwa',
  },
  stickerAdded: (name: string) => `Naidagdag ang ${name}`,
};
