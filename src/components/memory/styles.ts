import { alpha } from '@mui/material/styles';

import { colors, radius } from '../../theme';

/** Glass card used across the Memory & Settings tabs. */
export const card = {
  borderRadius: `${radius.lg}px`,
  bgcolor: alpha(colors.surfaceContainerLow, 0.6),
  border: `1px solid ${alpha(colors.outline, 0.3)}`,
} as const;

export const sectionTitle = {
  m: 0,
  fontSize: 16,
  fontWeight: 600,
  lineHeight: '22px',
  color: colors.textStrong,
} as const;
