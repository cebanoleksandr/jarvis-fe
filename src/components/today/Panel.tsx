import type { ReactNode } from 'react';

import Box from '@mui/material/Box';
import { alpha } from '@mui/material/styles';

import { colors, fonts, radius } from '../../theme';

/** Glass column with a title row, used by the three Today columns. */
export function Panel({
  icon,
  title,
  badge,
  children,
  footer,
  labelledBy,
}: {
  icon: ReactNode;
  title: string;
  badge?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  labelledBy: string;
}) {
  return (
    <Box
      component="section"
      aria-labelledby={labelledBy}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
        p: 2,
        borderRadius: `${radius.lg}px`,
        bgcolor: alpha(colors.surfaceContainerLow, 0.6),
        border: `1px solid ${alpha(colors.outline, 0.3)}`,
        minWidth: 0,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <Box sx={{ display: 'flex', color: colors.accentText }}>{icon}</Box>
        <Box
          component="h2"
          id={labelledBy}
          sx={{
            m: 0,
            flex: 1,
            fontSize: 16,
            fontWeight: 600,
            lineHeight: '22px',
            color: colors.textStrong,
          }}
        >
          {title}
        </Box>
        {badge}
      </Box>
      {children}
      {footer}
    </Box>
  );
}

/** Small mono label in a bordered pill. */
export function Pill({
  children,
  color = colors.textSecondary,
  filled = false,
}: {
  children: ReactNode;
  color?: string;
  filled?: boolean;
}) {
  return (
    <Box
      component="span"
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.5,
        px: 0.75,
        py: '1px',
        fontFamily: fonts.mono,
        fontSize: 10,
        lineHeight: '16px',
        fontWeight: 500,
        letterSpacing: '0.3px',
        whiteSpace: 'nowrap',
        borderRadius: `${radius.sm}px`,
        color,
        bgcolor: filled ? alpha(color, 0.12) : 'transparent',
        border: `1px solid ${alpha(color, filled ? 0.35 : 0.3)}`,
      }}
    >
      {children}
    </Box>
  );
}
