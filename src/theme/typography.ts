import type { TextStyle } from 'react-native';

import { colors } from './colors';

// Weight comes from the font file, so never set fontWeight with these.
export const fonts = {
  hand: 'ShantellSans_500Medium',
  handLight: 'ShantellSans_400Regular',
  handBold: 'ShantellSans_700Bold',
  plain: 'AlegreyaSans_400Regular',
  plainMedium: 'AlegreyaSans_500Medium',
  plainBold: 'AlegreyaSans_700Bold',
} as const;

export const type = {
  date: { fontFamily: fonts.handBold, fontSize: 28, lineHeight: 36, color: colors.talong },
  heading: { fontFamily: fonts.handBold, fontSize: 21, lineHeight: 27, color: colors.talong },
  entry: { fontFamily: fonts.hand, fontSize: 18, lineHeight: 24, color: colors.talong },
  empty: { fontFamily: fonts.handLight, fontSize: 17, lineHeight: 24, color: colors.hint },
  body: { fontFamily: fonts.plain, fontSize: 17, lineHeight: 23, color: colors.talong },
  bodyBold: { fontFamily: fonts.plainBold, fontSize: 17, lineHeight: 23, color: colors.talong },
  control: { fontFamily: fonts.plainMedium, fontSize: 17, lineHeight: 22, color: colors.talong },
  note: { fontFamily: fonts.plain, fontSize: 15, lineHeight: 20, color: colors.hint },
} as const satisfies Record<string, TextStyle>;
