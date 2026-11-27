import Box from '@mui/material/Box';
import { animate, motion, useMotionValue, useTransform } from 'framer-motion';
import { useEffect } from 'react';

import { alpha, colors, fonts } from '../../theme';

/** Circular progress with the percentage in the middle. */
export function ProgressRing({
  value,
  color,
  size = 48,
}: {
  /** 0..1 */
  value: number;
  color: string;
  size?: number;
}) {
  const stroke = 3;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const pct = Math.round(value * 100);
  // The number counts up together with the arc.
  const shown = useMotionValue(0);
  const label = useTransform(shown, (v) => `${Math.round(v)}%`);
  useEffect(() => {
    const controls = animate(shown, pct, {
      duration: 0.8,
      ease: [0.22, 1, 0.36, 1],
    });
    return () => controls.stop();
  }, [pct, shown]);
  return (
    <Box
      role="img"
      aria-label={`${pct}%`}
      sx={{ position: 'relative', width: size, height: size, flexShrink: 0 }}
    >
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          style={{ stroke: alpha(colors.outline, 0.5) }}
          strokeWidth={stroke}
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - value) }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          // CSS, not attributes: colors are CSS variables.
          style={{
            stroke: color,
            transition: 'stroke 300ms',
            filter: `drop-shadow(0 0 4px ${alpha(color, 0.5)})`,
          }}
        />
      </svg>
      <Box
        aria-hidden
        sx={{
          position: 'absolute',
          inset: 0,
          display: 'grid',
          placeItems: 'center',
          fontFamily: fonts.mono,
          fontSize: size >= 56 ? 13 : 11,
          fontWeight: 600,
          color: colors.text,
        }}
      >
        <motion.span>{label}</motion.span>
      </Box>
    </Box>
  );
}
