import type { PaydayDays } from './payday.ts';

export type Profile = {
  welcomed: boolean;
  name: string;
  payday: PaydayDays;
  /** Paydays on a weekend or holiday move to the working day before. */
  movePayday: boolean;
  showPeligro: boolean;
  /** Petsa de Peligro: how many days before the payday it starts, 1 to 7. */
  peligroDays: number;
  /** Whether the Month legend is open. */
  showLegend: boolean;
};

export const PELIGRO_MAX = 7;

export const firstUse: Profile = { welcomed: false, name: '', payday: [], movePayday: true, showPeligro: true, peligroDays: 3, showLegend: true };

const isPayday = (value: unknown): value is PaydayDays =>
  Array.isArray(value) && value.length <= 2 && new Set(value).size === value.length && value.every((d) => Number.isInteger(d) && d >= 1 && d <= 31);

const isPeligroDays = (value: unknown): value is number => Number.isInteger(value) && Number(value) >= 1 && Number(value) <= PELIGRO_MAX;

/**
 * Reads the saved profile. A missing or broken answer means starting over with the welcome.
 * The display settings came later, so those fall back to their defaults instead.
 */
export function parseProfile(saved: string | null): Profile {
  try {
    const { welcomed, name, payday, movePayday, showPeligro, peligroDays, showLegend } = JSON.parse(saved ?? '{}');
    if (welcomed === true && typeof name === 'string' && isPayday(payday) && typeof movePayday === 'boolean') {
      return {
        welcomed, name, payday, movePayday,
        showPeligro: typeof showPeligro === 'boolean' ? showPeligro : firstUse.showPeligro,
        peligroDays: isPeligroDays(peligroDays) ? peligroDays : firstUse.peligroDays,
        showLegend: typeof showLegend === 'boolean' ? showLegend : firstUse.showLegend,
      };
    }
  } catch {
    // Not readable, so treat it as the first use.
  }
  return firstUse;
}
