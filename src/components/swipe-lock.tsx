import { createContext, use, useCallback, useEffect, useMemo, useState, type PropsWithChildren } from 'react';

// The default covers sheets opened outside the tabs, where there is nothing to swipe.
const SwipeLock = createContext({ locked: false, hold: () => () => {} });

/** Lets a sheet or a selected sticker pause tab swipes and day changes. */
export function SwipeLockProvider({ children }: PropsWithChildren) {
  const [holds, setHolds] = useState(0);
  const hold = useCallback(() => {
    setHolds((n) => n + 1);
    return () => setHolds((n) => n - 1);
  }, []);
  const locked = holds > 0;
  return <SwipeLock value={useMemo(() => ({ locked, hold }), [locked, hold])}>{children}</SwipeLock>;
}

export const useSwipeLocked = () => use(SwipeLock).locked;

export function useHoldSwipes(active: boolean) {
  const { hold } = use(SwipeLock);
  useEffect(() => (active ? hold() : undefined), [active, hold]);
}
