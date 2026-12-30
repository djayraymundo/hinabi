import { useState, type PropsWithChildren } from 'react';
import { View } from 'react-native';

import { useProfile } from '@/features/settings/use-profile';

import { Cover } from './cover';
import { Welcome } from './welcome';

/** Covers the app on a fresh launch. Stays open when the app returns from the background. */
export function PlannerCover({ children }: PropsWithChildren) {
  const { profile, save } = useProfile();
  const [opened, setOpened] = useState(false);
  const covered = !profile.welcomed || !opened;
  return (
    <>
      <View style={{ flex: 1 }} accessibilityElementsHidden={covered} importantForAccessibility={covered ? 'no-hide-descendants' : 'auto'}>
        {children}
      </View>
      {!profile.welcomed ? (
        <Welcome onDone={(answers) => { setOpened(false); save({ ...answers, welcomed: true }); }} />
      ) : (
        !opened && <Cover name={profile.name} onOpened={() => setOpened(true)} />
      )}
    </>
  );
}
