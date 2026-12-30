import type { PaydayDays } from './payday.ts';

export type Profile = {
  welcomed: boolean;
  name: string;
  payday: PaydayDays;
  /** Paydays on a weekend or holiday move to the working day before. */
  movePayday: boolean;
};

export const firstUse: Profile = { welcomed: false, name: '', payday: [], movePayday: true };

const isPayday = (value: unknown): value is PaydayDays =>
  Array.isArray(value) && value.length <= 2 && new Set(value).size === value.length && value.every((d) => Number.isInteger(d) && d >= 1 && d <= 31);

/** Reads the saved profile. Anything missing or broken means starting over with the welcome. */
export function parseProfile(saved: string | null): Profile {
  try {
    const { welcomed, name, payday, movePayday } = JSON.parse(saved ?? '{}');
    if (welcomed === true && typeof name === 'string' && isPayday(payday) && typeof movePayday === 'boolean') {
      return { welcomed, name, payday, movePayday };
    }
  } catch {
    // Not readable, so treat it as the first use.
  }
  return firstUse;
}
