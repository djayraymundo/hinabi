import { useId } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Defs, Path, Pattern, Rect } from 'react-native-svg';

import { colors } from '@/theme';

const CELL = 7;
const BAND = { cols: 56, rows: 6 };
export const BAND_HEIGHT = BAND.rows * CELL;

/** One path per colour, so the whole band is a handful of shapes instead of hundreds. */
function weave(cols: number, rows: number) {
  const steps = [colors.magenta, colors.dilaw, colors.dahon, colors.fiber, colors.ube, colors.fiber];
  const cells: Record<string, string> = {};
  let threads = '';
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const over = (x + y) % 2 === 1;
      const step = Math.abs((x % 16) - 8) + Math.abs((y % 16) - 8);
      const color = over ? steps[(step >> 1) % 6] : colors.fiberLight;
      const at = `M${x * CELL} ${y * CELL}`;
      cells[color] = `${cells[color] ?? ''}${at}h${CELL}v${CELL}h-${CELL}z`;
      threads += `${at}${over ? 'h' : 'v'}${CELL}`;
    }
  }
  return { viewBox: `0 0 ${cols * CELL} ${rows * CELL}`, cells: Object.entries(cells), threads };
}

const band = weave(BAND.cols, BAND.rows);
// Odd sizes put a whole diamond in the middle. Taller than any phone, so only the ends are cropped.
const cover = weave(17, 49);

function Weave({ pattern, height }: { pattern: ReturnType<typeof weave>; height: number | `${number}%` }) {
  return (
    <Svg width="100%" height={height} viewBox={pattern.viewBox} preserveAspectRatio="xMidYMid slice" aria-hidden>
      {pattern.cells.map(([color, d]) => (
        <Path key={color} d={d} fill={color} />
      ))}
      <Path d={pattern.threads} stroke={colors.shade} />
    </Svg>
  );
}

/** The one patterned band on the Today sheet. */
export function WovenBand() {
  return <Weave pattern={band} height={BAND_HEIGHT} />;
}

/** The stepped diamond weave of the planner cover. Fills its parent. */
export function CoverWeave() {
  return (
    <View style={[StyleSheet.absoluteFill, { pointerEvents: 'none' }]} aria-hidden>
      <Weave pattern={cover} height="100%" />
    </View>
  );
}

/** A checked strip that stretches to its parent's height. `color` shows between the straw fibres. */
export function WovenEdge({ width, cell, color }: { width: number; cell: number; color?: string }) {
  const id = `edge${useId().replace(/\W/g, '')}`;
  return (
    <View style={{ width, alignSelf: 'stretch', backgroundColor: color }} aria-hidden>
      <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
        <Defs>
          <Pattern id={id} width={cell * 2} height={cell * 2} patternUnits="userSpaceOnUse">
            <Path d={`M${cell} 0h${cell}v${cell}h-${cell}zM0 ${cell}h${cell}v${cell}h-${cell}z`} fill={colors.fiber} />
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}

/** Pandan straw with a fine woven emboss. Fills the screen behind the content and never scrolls. */
export function StrawPaper() {
  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.straw, pointerEvents: 'none' }]} aria-hidden>
      <Svg width="100%" height="100%">
        <Defs>
          <Pattern id="straw" width={5} height={5} patternUnits="userSpaceOnUse">
            <Path d="M0 0h5v1h-5zM0 0h1v5h-1z" fill="#8A7A3A" fillOpacity={0.07} />
          </Pattern>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#straw)" />
      </Svg>
    </View>
  );
}
