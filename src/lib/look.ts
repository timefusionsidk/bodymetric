import type { AdultCategory } from './bmi'

/** The company t, on its 48 by 48 tile. */
export const T_PATH = 'M20 10h8v10h9v7h-9v7q0 4 8 2v7q-16 4-16-9v-7h-7v-7h7z'
/** One kilogram: the tile with the t cut out of it (fill with evenodd). */
export const PIECE_PATH = `M13 0H35A13 13 0 0 1 48 13V35A13 13 0 0 1 35 48H13A13 13 0 0 1 0 35V13A13 13 0 0 1 13 0Z${T_PATH}`

// Four calm colours of equal weight. None of them is an alarm.
export const BAND_COLOR: Record<AdultCategory, string> = {
  underweight: '#8fccff',
  healthy: '#97eab0',
  overweight: '#ffcb2e',
  obesity: '#ff9dc0',
}
export const NO_BAND_COLOR = '#c4b1ff'
