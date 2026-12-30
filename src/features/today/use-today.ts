import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { fromLocalDate } from '@/domain/dates';

/** The phone's current date. Refreshes when the app comes back, in case midnight has passed. */
export function useToday() {
  const [today, setToday] = useState(() => fromLocalDate(new Date()));
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') setToday(fromLocalDate(new Date()));
    });
    return () => sub.remove();
  }, []);
  return today;
}
