import type { PlannerDate } from './dates.ts';

export type HolidayType = 'regular' | 'special_non_working' | 'special_working';
export type Holiday = { date: PlannerDate; name: string; type: HolidayType; source: string; isTentative: boolean };

const list = (type: HolidayType, days: Record<PlannerDate, string>): Holiday[] =>
  Object.entries(days).map(([date, name]) => ({ date, name, type, source: 'Proclamation No. 1427, s. 2026', isTentative: false }));

// Taken from matching news lists, not yet checked against the official text. Do that before release.
// shortcut: 2027 only, add each year when it is proclaimed. Eid'l Fitr and Eid'l Adha have no proclaimed dates yet.
export const HOLIDAYS: Holiday[] = [
  ...list('regular', {
    '2027-01-01': "New Year's Day",
    '2027-03-25': 'Maundy Thursday',
    '2027-03-26': 'Good Friday',
    '2027-04-09': 'Araw ng Kagitingan',
    '2027-05-01': 'Labor Day',
    '2027-06-12': 'Independence Day',
    '2027-08-30': 'National Heroes Day',
    '2027-11-30': 'Bonifacio Day',
    '2027-12-25': 'Christmas Day',
    '2027-12-30': 'Rizal Day',
  }),
  ...list('special_non_working', {
    '2027-02-06': 'Chinese New Year',
    '2027-03-27': 'Black Saturday',
    '2027-08-21': 'Ninoy Aquino Day',
    '2027-11-01': "All Saints' Day",
    '2027-11-02': "All Souls' Day",
    '2027-12-08': 'Feast of the Immaculate Conception of Mary',
    '2027-12-24': 'Christmas Eve',
    '2027-12-31': 'Last Day of the Year',
  }),
  ...list('special_working', { '2027-02-25': 'EDSA People Power Revolution Anniversary' }),
];
