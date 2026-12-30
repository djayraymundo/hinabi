import Svg, { Path } from 'react-native-svg';

import { colors } from '@/theme';

const paths = {
  today: 'M6 3h9l4 4v14H6zM9 11h7M9 15h5',
  week: 'M3 5h18v14H3zM9 5v14M15 5v14',
  month: 'M3 5h18v15H3zM3 10h18M3 15h18M9 10v10M15 10v10',
  lists: 'M10 6h10M10 12h10M10 18h10M4 6h1M4 12h1M4 18h1',
  settings: 'M4 7h9M19 7h1M4 17h1M11 17h9M13 7a3 3 0 1 0 6 0a3 3 0 1 0-6 0M5 17a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
  right: 'm9 5 7 7-7 7',
  down: 'm6 9 6 6 6-6',
  up: 'm6 15 6-6 6 6',
  check: 'm4 13 5 5L20 6',
  minus: 'M6 12h12',
  plus: 'M6 12h12M12 6v12',
  trash: 'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13',
  sticker: 'M20 13V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h7zM20 13h-5a2 2 0 0 0-2 2v5',
} as const;

export type IconName = keyof typeof paths;

/** Decorative. The control around it carries the label. */
export function Icon({ name, size = 24, color = colors.talong, strokeWidth = 1.8 }: { name: IconName; size?: number; color?: string; strokeWidth?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-hidden>
      <Path d={paths[name]} stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}
