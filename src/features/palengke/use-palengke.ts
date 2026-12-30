import { useState } from 'react';

import { checkedLast, type PalengkeItem } from '@/domain/palengke';
import { newId } from '@/mocks/new-id';
import { samplePalengke } from '@/mocks/sample-lists';

/** The grocery list. In memory only, over sample data. */
export function usePalengke() {
  const [items, setItems] = useState(samplePalengke);
  return {
    items: checkedLast(items),
    add: (name: string, quantity: string) => {
      const item = { id: newId(), name, quantity, checked: false };
      setItems((all) => [...all, item]);
    },
    toggle: (id: string) => setItems((all) => all.map((i) => (i.id === id ? { ...i, checked: !i.checked } : i))),
    edit: (item: PalengkeItem) => setItems((all) => all.map((i) => (i.id === item.id ? item : i))),
    remove: (gone: PalengkeItem[]) => setItems((all) => all.filter((i) => !gone.some((g) => g.id === i.id))),
    restore: (gone: PalengkeItem[]) => setItems((all) => [...all, ...gone]),
  };
}
