import { addDays, toLocalDate, type PlannerDate } from '../domain/dates.ts';

// Always written in full. Never abbreviate these.
const DAYS = ['Linggo', 'Lunes', 'Martes', 'Miyerkules', 'Huwebes', 'Biyernes', 'Sabado'];
const MONTHS = [
  'Enero', 'Pebrero', 'Marso', 'Abril', 'Mayo', 'Hunyo',
  'Hulyo', 'Agosto', 'Setyembre', 'Oktubre', 'Nobyembre', 'Disyembre',
];

/** "Miyerkules" */
export const dayName = (date: PlannerDate) => DAYS[toLocalDate(date).getDay()];

/** "M", in English for the Month column headers only. Give screen readers `dayName`. */
export const columnLetter = (date: PlannerDate) => 'SMTWTFS'[toLocalDate(date).getDay()];

/** "Enero 2027", from `YYYY-MM` */
export const monthName = (period: string) => `${MONTHS[Number(period.slice(5)) - 1]} ${period.slice(0, 4)}`;

/** "Enero 13" */
export const monthDay = (date: PlannerDate) => `${MONTHS[toLocalDate(date).getMonth()]} ${toLocalDate(date).getDate()}`;

/** "Enero 13, 2027" */
export const fullDate = (date: PlannerDate) => `${monthDay(date)}, ${toLocalDate(date).getFullYear()}`;

/** "Enero 11 - 17, 2027". Names the month and year twice only when they change. */
export function weekRange(start: PlannerDate): string {
  const end = addDays(start, 6);
  if (start.slice(0, 4) !== end.slice(0, 4)) return `${fullDate(start)} - ${fullDate(end)}`;
  if (start.slice(0, 7) !== end.slice(0, 7)) return `${monthDay(start)} - ${fullDate(end)}`;
  return `${monthDay(start)} - ${toLocalDate(end).getDate()}, ${start.slice(0, 4)}`;
}

/** Shown while pulling to the day after (`by` above 0) or before `date`. */
export function pullMore(date: PlannerDate, by: number, today: PlannerDate): string {
  const next = by > 0;
  const day = date === today ? (next ? 'bukas' : 'kahapon') : dayName(addDays(date, next ? 1 : -1));
  return `Hilahin pa para sa ${day}`;
}

/** For screen readers: "Enero 11 hanggang 17, 2027" */
export const weekRangeSpoken = (start: PlannerDate) => weekRange(start).replace(' - ', ' hanggang ');
