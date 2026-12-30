import type { PalengkeItem } from './palengke.ts';

/** Plain text for a chat: a title, then one line for each item still to buy. */
export const messengerList = (title: string, items: PalengkeItem[]) =>
  [title, ...items.filter((i) => !i.checked).map(({ name, quantity }) => `- ${name}${quantity && ` (${quantity})`}`)].join('\n');
