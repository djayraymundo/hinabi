/** Formats integer centavos: 367900 is "₱3,679", 367950 is "₱3,679.50". */
export function formatPeso(centavos: number): string {
  const pesos = String(Math.floor(centavos / 100)).replace(/\B(?=(\d{3})+$)/g, ',');
  const rest = centavos % 100;
  return `₱${pesos}${rest ? `.${String(rest).padStart(2, '0')}` : ''}`;
}
