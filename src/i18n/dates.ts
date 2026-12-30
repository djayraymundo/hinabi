import { toLocalDate, type PlannerDate } from '../domain/dates.ts';

// Always written in full. Never abbreviate these.
const DAYS = ['Linggo', 'Lunes', 'Martes', 'Miyerkules', 'Huwebes', 'Biyernes', 'Sabado'];
const MONTHS = [
  'Enero', 'Pebrero', 'Marso', 'Abril', 'Mayo', 'Hunyo',
  'Hulyo', 'Agosto', 'Setyembre', 'Oktubre', 'Nobyembre', 'Disyembre',
];

/** "Miyerkules" */
export const dayName = (date: PlannerDate) => DAYS[toLocalDate(date).getDay()];

/** "Enero 13, 2027" */
export function fullDate(date: PlannerDate) {
  const d = toLocalDate(date);
  return `${MONTHS[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()}`;
}
