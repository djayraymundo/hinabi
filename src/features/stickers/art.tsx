// Original placeholder stickers, drawn for Hinabi.
import type { ReactNode } from 'react';
import Svg, { Circle, G, Path, Text } from 'react-native-svg';

import { colors, fonts } from '@/theme';

type Art = { name: string; width: number; box: [x: number, y: number, w: number, h: number]; art: ReactNode };

const label = (text: string, x: number, y: number, size: number, fill: string) => (
  <Text x={x} y={y} fontSize={size} fontFamily={fonts.handBold} textAnchor="middle" fill={fill}>
    {text}
  </Text>
);

export const stickerArt: Record<string, Art> = {
  kape: {
    name: 'Kape',
    width: 84,
    box: [0, 0, 104, 96],
    art: (
      <>
        <Path d="M74 42h8q12 0 12 12t-12 12h-8v-7h7q5 0 5-5t-5-5h-7z" fill="#3E6B8C" />
        <Path d="M14 34h62v36q0 14-14 14H28q-14 0-14-14z" fill="#F4F0E2" />
        <Path d="M14 34h62v7H14z" fill="#3E6B8C" />
        <Path d="M20 34h50v4H20z" fill="#4A2A18" />
        <Circle cx={45} cy={61} r={9} fill={colors.dilaw} />
        <Path d="M34 24q-6-6 0-12M46 24q-6-6 0-12M58 24q-6-6 0-12" stroke="#8C7B6B" strokeWidth={3} strokeLinecap="round" fill="none" />
      </>
    ),
  },
  taho: {
    name: 'Taho',
    width: 66,
    box: [4, -2, 72, 98],
    art: (
      <>
        <Path d="M20 28h40l-6 56H26z" fill="#F7EAD2" />
        <Path d="M22 46h36l-1.5 14h-33z" fill="#A9571C" />
        <Path d="M24 60h32l-2.5 24h-27z" fill="#FFF6E3" />
        <Path d="M52 8 43 48" stroke="#5C7F4B" strokeWidth={5} />
        {[[30, 41], [40, 44], [50, 40], [35, 51], [46, 53]].map(([cx, cy]) => (
          <Circle key={cx} cx={cx} cy={cy} r={4} fill="#7A3611" />
        ))}
        <Path d="M20 28h40l-6 56H26z" fill="none" stroke="#4A2A18" strokeWidth={2.5} />
      </>
    ),
  },
  jeepney: {
    name: 'Jeepney',
    width: 126,
    box: [-4, 0, 150, 88],
    art: (
      <>
        <Path d="M8 24h82v14l8 2h28q8 0 8 8v20H8z" fill="#C2402F" />
        <Path d="M4 16h92l3 9H4z" fill="#2F6B62" />
        <Path d="M20 9h48v7H20z" fill="#8C6A45" />
        <Path d="M14 29h56v13H14z" fill="#FDF3DC" />
        <Path d="M28 29v13M42 29v13M56 29v13" stroke="#C2402F" strokeWidth={3} />
        <Path d="M75 29h11l6 13H75z" fill="#DFF0EE" />
        <Path d="M8 48h88v6H8zM14 61l6-5 6 5-6 5zM52 61l6-5 6 5-6 5zM68 61l6-5 6 5-6 5z" fill="#F0BF45" />
        <Path d="M127 47h7v17h-7z" fill="#D9D4C8" />
        <Circle cx={123} cy={51} r={4} fill="#FFF6C9" />
        <Path d="M124 66h15v5h-15z" fill="#8D8A83" />
        <Circle cx={38} cy={69} r={11} fill="#33302D" />
        <Circle cx={109} cy={69} r={11} fill="#33302D" />
        <Circle cx={38} cy={69} r={4.5} fill="#D9D4C8" />
        <Circle cx={109} cy={69} r={4.5} fill="#D9D4C8" />
      </>
    ),
  },
  tsinelas: {
    name: 'Tsinelas',
    width: 84,
    box: [0, 0, 104, 104],
    art: (
      <>
        <Path d="M28 10q17 0 17 24 0 12-3 24t-2 24q0 12-12 12T16 82q1-12-2-24t-3-24q0-24 17-24z" fill="#2F7F8C" />
        <Path d="M76 10q17 0 17 24 0 12-3 24t-2 24q0 12-12 12T64 82q1-12-2-24t-3-24q0-24 17-24z" fill="#2F7F8C" />
        <Path d="M28 24q-12 8-13 28M28 24q12 8 13 28M76 24q-12 8-13 28M76 24q12 8 13 28" stroke="#F0BF45" strokeWidth={6} strokeLinecap="round" fill="none" />
      </>
    ),
  },
  sahod: {
    name: 'Sahod',
    width: 92,
    box: [0, 0, 112, 84],
    art: (
      <>
        <Path d="M22 8h68v30H22z" fill="#BFD0A6" />
        <Path d="M10 22h92v52H10z" fill="#D9A867" />
        <Path d="M10 22h92L56 46z" fill="#C48F4C" />
        {label('Sahod', 56, 67, 19, colors.talong)}
      </>
    ),
  },
  'bayad-na': {
    name: 'Bayad na',
    width: 104,
    box: [0, 0, 124, 64],
    art: (
      <>
        <Path d="M10 10h104v44H10z" fill="#F6F1DC" />
        <Path d="M15 15h94v34H15z" fill="none" stroke={colors.dahon} strokeWidth={3} />
        {label('Bayad na', 62, 38, 19, colors.dahon)}
      </>
    ),
  },
  pahinga: {
    name: 'Pahinga',
    width: 100,
    box: [0, 0, 120, 84],
    art: (
      <>
        <Path d="M14 26q46-10 92 0 6 22 0 46-46 8-92 0-6-24 0-46z" fill="#C9B6DC" />
        <Path d="M82 8a13 13 0 1 0 14 17A11 11 0 0 1 82 8z" fill={colors.dilaw} />
        {label('Pahinga', 60, 57, 20, colors.talong)}
      </>
    ),
  },
};

/** The art drawn three times: a soft shadow, a white die-cut edge, then the sticker itself. */
export function StickerArt({ id, width }: { id: string; width?: number }) {
  const sticker = stickerArt[id];
  if (!sticker) return null;
  const [, , w, h] = sticker.box;
  const size = width ?? sticker.width;
  return (
    <Svg width={size} height={(size * h) / w} viewBox={sticker.box.join(' ')} aria-hidden>
      <G y={2.5} opacity={0.2} stroke="#000" strokeWidth={11} strokeLinejoin="round">{sticker.art}</G>
      <G stroke="#FFF" strokeWidth={11} strokeLinejoin="round">{sticker.art}</G>
      {sticker.art}
    </Svg>
  );
}
