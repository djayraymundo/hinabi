import type { BillSummary } from '@/domain/bills';
import type { PlannerDate } from '@/domain/dates';
import type { Big3Item, Meal } from '@/domain/day';
import type { Holiday } from '@/domain/holidays';
import { formatPeso } from '@/domain/money';
import type { DueBill } from '@/domain/week';

import app from '../../app.json';
import { dayName, fullDate, monthDay, monthName, pullMore, weekRange, weekRangeSpoken } from './dates';

export const t = {
  tabs: { today: 'Today', week: 'Week', month: 'Month', lists: 'Lists' },
  settings: 'Settings',
  close: 'Isara',
  cancel: 'Kanselahin',
  save: 'I-save',
  remove: 'Burahin',
  edit: (text: string) => `I-edit: ${text}`,

  openFailed: 'Hindi mabuksan ang planner',
  openFailedBody: 'Walang binura sa mga naka-save mo. Subukan ulit, o isara at buksan muli ang app.',
  tryAgain: 'Subukan ulit',
  saveFailed: 'Hindi na-save',
  saveFailedBody: 'Hindi na-save ang huling pagbabago. Ligtas pa ang mga dati mong naka-save. Tingnan kung may bakanteng storage ang phone, tapos subukan ulit.',

  dayName,
  /** Lunes to Linggo, in English for the Month column headers only. Give screen readers `dayName`. */
  columnLetters: ['M', 'T', 'W', 'T', 'F', 'S', 'S'],
  fullDate,
  monthDay,
  monthName,
  /** For screen readers: "Miyerkules, Enero 13, 2027" */
  date: (date: PlannerDate) => `${dayName(date)}, ${fullDate(date)}`,
  pickDate: 'Pumili ng petsa',
  pickDateConfirm: 'Piliin',
  nextDay: 'Susunod na araw',
  previousDay: 'Nakaraang araw',
  pullMore,
  pullRelease: 'Bitawan',
  now: 'Ngayon',
  nowLabel: 'Bumalik sa araw na ito',

  weekRange,
  weekRangeSpoken,
  nextWeek: 'Susunod na linggo',
  previousWeek: 'Nakaraang linggo',
  thisWeek: 'Bumalik sa linggong ito',
  openDay: 'Buksan sa Today',
  weekEmpty: 'Wala pang plano. Pumili ng araw para magsimula.',
  paydayMark: { sahod: 'Sahod', peligro: 'Petsa de Peligro' },
  holiday: ({ name, type }: Holiday) => (type === 'special_working' ? `${name} (may pasok)` : name),
  moreItems: (n: number) => `+${n} pa`,
  // The status comes first, so a long name never hides it.
  weekBill: ({ name, amountCentavos, paid }: DueBill, past: boolean) =>
    `${paid ? 'Bayad na' : past ? 'Lampas na' : 'Bayaran'}: ${name}${amountCentavos === null ? '' : `, ${formatPeso(amountCentavos)}`}`,
  big3Spoken: ({ text, done }: Big3Item) => `Big 3: ${text}, ${done ? 'tapos na' : 'hindi pa tapos'}`,
  weekSummary: 'Buod ng linggo',
  weekBills: ({ billCount, totalCentavos, withoutAmount }: BillSummary) => {
    if (billCount === 0) return 'Walang bayarin';
    return withoutAmount === billCount ? `${billCount} bayarin` : `${billCount} bayarin, ${formatPeso(totalCentavos)}`;
  },
  weekWithoutAmount: (n: number) => `${n} walang halaga`,
  weekBig3: (n: number) => (n === 0 ? 'Walang natitirang Big 3' : `${n} natitirang Big 3`),

  nextMonth: 'Susunod na buwan',
  previousMonth: 'Nakaraang buwan',
  thisMonth: 'Bumalik sa buwang ito',
  mark: { plan: 'May plano', unpaid: 'May babayaran', paid: 'Bayad na lahat', sahod: 'Sahod', holiday: 'Holiday' },
  hide: 'Itago',
  hideLegend: 'Itago ang kahulugan ng mga marka',
  showLegend: 'Ano ang mga marka?',
  showDay: 'Ipakita ang laman ng araw',
  dayEmpty: 'Wala pang plano. Okay lang.',
  openTheDay: 'Buksan ang araw',

  payday: (nights: number) => (nights === 0 ? 'Sahod na ngayon.' : `${nights} tulog na lang, sahod na.`),
  bills: ({ billCount, totalCentavos, withoutAmount }: BillSummary) => {
    if (billCount === 0) return 'Walang bayarin bago mag-sahod';
    // No total when no bill has an amount, since "₱0" would be wrong.
    if (withoutAmount === billCount) return `Itabi muna: wala pang halaga (${billCount} bayarin)`;
    return `Itabi muna: ${formatPeso(totalCentavos)} (${billCount} bayarin${withoutAmount ? `, ${withoutAmount} walang halaga` : ''})`;
  },
  openBills: 'Buksan ang Bayarin',
  setPayday: 'Ilagay ang araw ng sahod',

  bayarin: 'Bayarin',
  beforePayday: (payday: PlannerDate) => `Bayaran bago ang ${monthDay(payday)}`,
  afterPayday: 'Sa sahod na',
  paid: 'Bayad na',
  billsTotal: ({ billCount, totalCentavos, withoutAmount }: BillSummary) => {
    if (billCount === 0) return 'Walang kailangang itabi';
    return withoutAmount < billCount ? `Itabi muna: ${formatPeso(totalCentavos)}` : 'Itabi muna: wala pang halaga';
  },
  billsCount: ({ billCount }: BillSummary, payday: PlannerDate) =>
    `${billCount === 0 ? 'Walang' : `Para sa ${billCount}`} bayarin bago ang sahod sa ${monthDay(payday)}`,
  billsWithoutAmount: (n: number) => `${n} ang walang halaga`,
  noPayday: 'Nakaayos muna ayon sa buwan.',
  billsEmpty: 'Wala pang bayarin. Simulan natin sa isa.',
  addBill: 'Magdagdag ng bayarin',
  editBill: 'I-edit ang bayarin',
  billName: 'Pangalan ng bayarin',
  billNameHint: 'Halimbawa: Kuryente',
  dueDay: 'Araw ng bayaran (1 hanggang 31)',
  dueOn: (date: PlannerDate) => `Bayaran sa ${fullDate(date)}`,
  amount: 'Halaga (puwedeng blangko)',
  amountHint: 'Halimbawa: 1,499.50',
  amountWrong: 'Hindi mabasa ang halaga. Subukan ang ganito: 1,499.50',
  monthly: 'Ulitin buwan-buwan',
  noAmount: 'Walang halaga',
  overdue: 'Lampas na sa petsa',
  billPaid: (name: string) => `Bayad na: ${name}`,
  billRemoved: (name: string) => `Binura: ${name}`,

  palengke: 'Palengke',
  palengkeEmpty: 'Wala pang bibilhin. Ano ang kailangan?',
  item: 'Bibilhin',
  itemHint: 'Ano ang bibilhin?',
  quantity: 'Dami, puwedeng blangko',
  quantityHint: 'Dami',
  addItem: 'Idagdag sa palengke',
  editItem: 'I-edit ang bibilhin',
  itemRemoved: (name: string) => `Binura: ${name}`,
  copyToMessenger: 'Copy to Messenger',
  messengerTitle: 'Palengke:',
  copied: 'Nakopya na. I-paste sa Messenger.',
  copyFailed: 'Hindi nakopya. Subukan ulit.',
  clearBought: 'Alisin ang nabili',
  boughtCleared: (n: number) => `Inalis ang ${n} nabili`,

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
  showPeligro: 'Ipakita ang petsa de peligro',
  peligroDays: (n: number) => `${n} araw bago ang sahod`,
  peligroUnit: 'Araw',
  repeatWelcome: 'Ulitin ang welcome',
  repeatWelcomeNote: 'Pansamantala, para sa testing. Mabubura ang naka-save na pangalan at mga setting. Hindi mabubura ang laman ng planner.',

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

  mealChips: ['Sinigang', 'Tortang talong', 'Adobo'],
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
