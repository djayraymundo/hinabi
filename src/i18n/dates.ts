import { addDays, toLocalDate, type PlannerDate } from '../domain/dates.ts';

// Always written in full. Never abbreviate these.
const DAYS = ['Linggo', 'Lunes', 'Martes', 'Miyerkules', 'Huwebes', 'Biyernes', 'Sabado'];
const MONTHS = [
  'Enero', 'Pebrero', 'Marso', 'Abril', 'Mayo', 'Hunyo',
  'Hulyo', 'Agosto', 'Setyembre', 'Oktubre', 'Nobyembre', 'Disyembre',
];

/** "Miyerkules" */
export const dayName = (date: PlannerDate) => DAYS[toLocalDate(date).getDay()];

/** "M", for the Month column headers only. Give screen readers the full name. */
export const dayLetter = (date: PlannerDate) => dayName(date)[0];

/** "Enero 2027", from `YYYY-MM` */
export const monthName = (period: string) => `${MONTHS[Number(period.slice(5)) - 1]} ${period.slice(0, 4)}`;

/** "Enero 13" */
export const monthDay = (date: PlannerDate) => `${MONTHS[toLocalDate(date).getMonth()]} ${toLocalDate(date).getDate()}`;

/** "Enero 13, 2027" */
export const fullDate = (date: PlannerDate) => `${monthDay(date)}, ${toLocalDate(date).getFullYear()}`;

/** "Enero 11 - 17, 2027". Names the month and year twice only when they change. */
export function weekRange(monday: PlannerDate): string {
  const sunday = addDays(monday, 6);
  if (monday.slice(0, 4) !== sunday.slice(0, 4)) return `${fullDate(monday)} - ${fullDate(sunday)}`;
  if (monday.slice(0, 7) !== sunday.slice(0, 7)) return `${monthDay(monday)} - ${fullDate(sunday)}`;
  return `${monthDay(monday)} - ${toLocalDate(sunday).getDate()}, ${monday.slice(0, 4)}`;
}

/** Shown while pulling to the day after (`by` above 0) or before `date`. */
export function pullMore(date: PlannerDate, by: number, today: PlannerDate): string {
  const next = by > 0;
  const day = date === today ? (next ? 'bukas' : 'kahapon') : dayName(addDays(date, next ? 1 : -1));
  return `Hilahin pa para sa ${day}`;
}

/** For screen readers: "Enero 11 hanggang 17, 2027" */
export const weekRangeSpoken = (monday: PlannerDate) => weekRange(monday).replace(' - ', ' hanggang ');
