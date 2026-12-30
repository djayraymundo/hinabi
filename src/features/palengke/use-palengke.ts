import { useState } from 'react';

import { deletePalengke, loadPalengke, savePalengke } from '@/data/palengke';
import { newId, trySave, useDb } from '@/data/planner-data';
import { checkedLast, type PalengkeItem } from '@/domain/palengke';

/** The saved grocery list. Every action returns false if it could not be saved. */
export function usePalengke() {
  const db = useDb();
  const [items, setItems] = useState(() => loadPalengke(db));
  const change = (write: () => void) =>
    trySave(() => {
      write();
      setItems(loadPalengke(db));
    });
  const save = (...changed: PalengkeItem[]) => change(() => savePalengke(db, changed));
  return {
    items: checkedLast(items),
    add: (name: string, quantity: string) => save({ id: newId(), name, quantity, checked: false }),
    edit: (item: PalengkeItem) => save(item),
    toggle: (item: PalengkeItem) => save({ ...item, checked: !item.checked }),
    remove: (gone: PalengkeItem[]) => change(() => deletePalengke(db, gone)),
    restore: (gone: PalengkeItem[]) => save(...gone),
  };
}
