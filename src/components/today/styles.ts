import { colors, fonts } from '../../theme';

export const monoLabel = {
  fontFamily: fonts.mono,
  fontSize: 10,
  lineHeight: '14px',
  letterSpacing: '1px',
  textTransform: 'uppercase',
  color: colors.textSecondary,
} as const;

export const monoMeta = {
  fontFamily: fonts.mono,
  fontSize: 11,
  lineHeight: '16px',
  color: colors.textSecondary,
} as const;
