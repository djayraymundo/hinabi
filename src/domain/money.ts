/** Formats integer centavos: 367900 is "₱3,679", 367950 is "₱3,679.50". */
export function formatPeso(centavos: number): string {
  const pesos = String(Math.floor(centavos / 100)).replace(/\B(?=(\d{3})+$)/g, ',');
  const rest = centavos % 100;
  return `₱${pesos}${rest ? `.${String(rest).padStart(2, '0')}` : ''}`;
}

/** Reads typed pesos as centavos. Blank is null (no amount), and undefined means it is not a valid amount. */
export function parsePeso(text: string): number | null | undefined {
  const typed = text.replace(/[₱\s]/g, '');
  if (typed === '') return null;
  // Commas count only as thousands, so "1499,50" is refused instead of read as 149,950.
  if (!/^(\d{1,9}|\d{1,3}(,\d{3}){1,2})(\.\d{0,2})?$/.test(typed)) return undefined;
  const [pesos, rest = ''] = typed.replaceAll(',', '').split('.');
  return Number(pesos) * 100 + Number(rest.padEnd(2, '0'));
}
