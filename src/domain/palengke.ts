export type PalengkeItem = { id: string; name: string; /** Free text, like "2 kilo". Can be empty. */ quantity: string; checked: boolean };

/** Checked items go to the bottom. Each part keeps its order. */
export const checkedLast = (items: PalengkeItem[]) => [...items.filter((i) => !i.checked), ...items.filter((i) => i.checked)];
