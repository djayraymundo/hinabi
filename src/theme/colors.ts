export const colors = {
  straw: '#E8E4C8',
  talong: '#3B1F3A',
  magenta: '#AE2159',
  dahon: '#3D6838',
  ube: '#663B82',
  dilaw: '#E0A02A',
  // Each dye mixed 30% into straw, for finished Big 3 strips.
  magentaSoft: '#D7AAA7',
  dahonSoft: '#B5BF9D',
  ubeSoft: '#C1B1B3',
  // Hints and empty states. 4.5:1 or better on straw.
  hint: '#6F5469',
  fiber: '#CFC48F',
  fiberLight: '#DDD3A4',
  line: '#A99C5C',
  onDye: '#FFFFFF',
  onTalong: '#F3EFD9',
  shade: 'rgba(0, 0, 0, 0.18)',
  sheen: 'rgba(255, 255, 255, 0.14)',
  scrim: 'rgba(59, 31, 58, 0.45)',
} as const;

export const dyes = [
  { solid: colors.magenta, soft: colors.magentaSoft },
  { solid: colors.dahon, soft: colors.dahonSoft },
  { solid: colors.ube, soft: colors.ubeSoft },
] as const;
