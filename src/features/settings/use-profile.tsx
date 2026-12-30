import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, use, useEffect, useState, type PropsWithChildren } from 'react';

import { firstUse, parseProfile, type Profile } from '@/domain/profile';

const KEY = 'profile';
// If the phone cannot write, the app still works. The welcome just shows again next time.
const ignore = () => {};

/** Null while loading, so nothing shows before the answers are known. */
export function useSavedProfile() {
  const [saved, setSaved] = useState<Profile | null>(null);
  useEffect(() => {
    AsyncStorage.getItem(KEY).then(parseProfile, () => firstUse).then(setSaved);
  }, []);
  return saved;
}

const ProfileContext = createContext<{ profile: Profile; save: (change: Partial<Profile>) => void; reset: () => void } | null>(null);

export function ProfileProvider({ saved, children }: PropsWithChildren<{ saved: Profile }>) {
  const [profile, setProfile] = useState(saved);
  const save = (change: Partial<Profile>) => {
    const next = { ...profile, ...change };
    setProfile(next);
    AsyncStorage.setItem(KEY, JSON.stringify(next)).catch(ignore);
  };
  const reset = () => {
    setProfile(firstUse);
    AsyncStorage.removeItem(KEY).catch(ignore);
  };
  return <ProfileContext value={{ profile, save, reset }}>{children}</ProfileContext>;
}

export function useProfile() {
  const value = use(ProfileContext);
  if (!value) throw new Error('useProfile needs ProfileProvider');
  return value;
}
