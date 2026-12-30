import { createContext, use, useState, type PropsWithChildren } from 'react';

import type { PaydayDays } from '@/domain/payday';

const firstUse = {
  welcomed: false,
  name: '',
  payday: [] as PaydayDays,
  /** Paydays on a weekend or holiday move to the working day before. */
  movePayday: true,
};
type Profile = typeof firstUse;

const ProfileContext = createContext<{ profile: Profile; save: (change: Partial<Profile>) => void; reset: () => void } | null>(null);

/** In memory only, so every fresh launch counts as the first use until storage is built. */
export function ProfileProvider({ children }: PropsWithChildren) {
  const [profile, setProfile] = useState(firstUse);
  const save = (change: Partial<Profile>) => setProfile((p) => ({ ...p, ...change }));
  return <ProfileContext value={{ profile, save, reset: () => setProfile(firstUse) }}>{children}</ProfileContext>;
}

export function useProfile() {
  const value = use(ProfileContext);
  if (!value) throw new Error('useProfile needs ProfileProvider');
  return value;
}
