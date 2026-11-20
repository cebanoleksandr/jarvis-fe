import type { Transition, Variants } from 'framer-motion';

/** Shared motion presets for the Goals page. */
export const ease = [0.22, 1, 0.36, 1] as const;

export const smooth: Transition = { duration: 0.32, ease };

/** Slides open from zero height; for rows and panels that push content down. */
export const expand: Variants = {
  hidden: { height: 0, opacity: 0, overflow: 'hidden' },
  shown: {
    height: 'auto',
    opacity: 1,
    transition: smooth,
    transitionEnd: { overflow: 'visible' },
  },
  exit: {
    height: 0,
    opacity: 0,
    overflow: 'hidden',
    transition: { duration: 0.24, ease },
  },
};

/** Cards rising into place one after another (`custom` = index). */
export const rise: Variants = {
  hidden: { opacity: 0, y: 16 },
  shown: (i: number = 0) => ({
    opacity: 1,
    y: 0,
    transition: { ...smooth, delay: Math.min(i, 8) * 0.05 },
  }),
  exit: {
    opacity: 0,
    height: 0,
    paddingBottom: 0,
    overflow: 'hidden',
    transition: { duration: 0.26, ease },
  },
};

/** Whole sections fading in or swapping (tabs, panel target). */
export const fade: Variants = {
  hidden: { opacity: 0, y: 8 },
  shown: { opacity: 1, y: 0, transition: smooth },
  exit: { opacity: 0, y: -8, transition: { duration: 0.18, ease } },
};
