import { alpha as muiAlpha, createTheme } from '@mui/material/styles';

/**
 * Design tokens from the Jarvis style board (Figma).
 * Tonal scales go from 0 (black) to 100 (white); `base` is the brand swatch.
 */
export const palette = {
  primary: {
    base: '#22D3EE',
    0: '#000000',
    10: '#001F25',
    20: '#00363E',
    30: '#004F59',
    40: '#006874',
    50: '#00838F',
    60: '#00A0AF',
    70: '#22D3EE',
    80: '#8BEBFF',
    90: '#D3F7FF',
    100: '#FFFFFF',
  },
  secondary: {
    base: '#F59E0B',
    0: '#000000',
    10: '#2A1700',
    20: '#462A00',
    30: '#653E00',
    40: '#855300',
    50: '#A76900',
    60: '#CA8000',
    70: '#F59E0B',
    80: '#FFB95C',
    90: '#FFDDB7',
    100: '#FFFFFF',
  },
  tertiary: {
    base: '#FFB13B',
    0: '#000000',
    10: '#2A1800',
    20: '#452B00',
    30: '#633F00',
    40: '#835400',
    50: '#A46A00',
    60: '#C68100',
    70: '#E99A1F',
    80: '#FFB13B',
    90: '#FFDDB4',
    100: '#FFFFFF',
  },
  neutral: {
    base: '#0A0E14',
    0: '#000000',
    5: '#0A0E14',
    10: '#191C20',
    20: '#2E3036',
    30: '#45474D',
    40: '#5D5E64',
    50: '#76777D',
    60: '#909097',
    70: '#ABABB1',
    80: '#C6C6CC',
    90: '#E2E2E9',
    100: '#FFFFFF',
  },
  error: {
    main: '#FFB4AB',
    container: '#93000A',
    on: '#690005',
  },
} as const;

type Tokens = {
  /** Page background. */
  background: string;
  /** Cards and panels, from lowest to highest elevation (values from Figma). */
  surface: string;
  surfaceContainerLow: string;
  surfaceContainer: string;
  surfaceContainerHigh: string;
  /** Hairlines: mostly used at an opacity, e.g. alpha(outline, 0.3). */
  outline: string;
  border: string;
  borderStrong: string;
  /** Glass panel edge. */
  borderGlass: string;
  /** Headings. */
  textStrong: string;
  /** Body text. */
  text: string;
  /** Secondary text, labels, inactive nav. */
  textSecondary: string;
  textMuted: string;
  /** Cyan used for active nav, links and accent text. */
  accentText: string;
  success: string;
  /** Text on top of bright fills (primary, secondary, tertiary, inverted). */
  textOnAccent: string;
  /** Cyan for fills, borders, glows and icons. */
  accent: string;
  /** Warnings and actions waiting for confirmation. */
  warning: string;
  tertiary: string;
  error: string;
  inverted: string;
  /** Drop shadows: use with alpha(); the light theme keeps them soft. */
  shadow: string;
  /** Faint lines on decorative backgrounds (the auth grid). */
  grid: string;
  /** Outlined button edge, input edge on hover, empty progress track. */
  control: string;
  controlHover: string;
  track: string;
};

/** Token values per color scheme. Components use `colors`, never these. */
export const tokens: Record<'dark' | 'light', Tokens> = {
  dark: {
    background: palette.neutral.base,
    surface: '#10141A',
    surfaceContainerLow: '#181C22',
    surfaceContainer: '#1C2026',
    surfaceContainerHigh: '#262A31',
    outline: '#3C494C',
    border: muiAlpha('#3C494C', 0.3),
    borderStrong: muiAlpha('#3C494C', 0.6),
    borderGlass: muiAlpha('#FFFFFF', 0.08),
    textStrong: '#E6EDF3',
    text: '#DFE2EB',
    textSecondary: '#BBC9CD',
    textMuted: '#8B98A9',
    accentText: palette.primary[80],
    success: '#34D399',
    textOnAccent: palette.neutral[10],
    accent: palette.primary.base,
    warning: palette.secondary.base,
    tertiary: palette.tertiary.base,
    error: palette.error.main,
    inverted: palette.neutral[90],
    shadow: '#000000',
    grid: muiAlpha('#FFFFFF', 0.02),
    control: palette.neutral[60],
    controlHover: palette.neutral[50],
    track: palette.neutral[20],
  },
  light: {
    background: '#F3F5F8',
    surface: '#FFFFFF',
    surfaceContainerLow: '#F8FAFC',
    surfaceContainer: '#FFFFFF',
    surfaceContainerHigh: '#EEF1F5',
    outline: '#6E7D82',
    border: muiAlpha('#6E7D82', 0.3),
    borderStrong: muiAlpha('#6E7D82', 0.5),
    borderGlass: muiAlpha('#0F172A', 0.08),
    textStrong: '#0B1220',
    text: '#1B2430',
    textSecondary: '#46545C',
    textMuted: '#6A7684',
    accentText: palette.primary[40],
    success: '#047857',
    textOnAccent: palette.primary[10],
    accent: '#06B6D4',
    warning: '#D97706',
    tertiary: palette.tertiary[60],
    error: '#BA1A1A',
    inverted: palette.neutral[20],
    shadow: muiAlpha('#0F172A', 0.3),
    grid: muiAlpha('#0F172A', 0.04),
    control: '#A3AFB4',
    controlHover: '#7D8B90',
    track: '#E1E6EB',
  },
};

const cssVar = (key: string) =>
  `--jv-${key.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`)}`;

/**
 * Semantic colors: use these in components, not the raw scales. Each one is
 * a CSS variable, so the same styles work in both color schemes.
 */
export const colors = Object.fromEntries(
  Object.keys(tokens.dark).map((k) => [k, `var(${cssVar(k)})`]),
) as Tokens;

/** The variables behind `colors`, keyed by the html data-theme attribute. */
export const tokenStyles = {
  ':root, [data-theme="dark"]': Object.fromEntries(
    Object.entries(tokens.dark).map(([k, v]) => [cssVar(k), v]),
  ),
  '[data-theme="light"]': Object.fromEntries(
    Object.entries(tokens.light).map(([k, v]) => [cssVar(k), v]),
  ),
};

/**
 * MUI's alpha() for any color, including `colors.*` variables (which it
 * cannot parse): those are mixed with transparent in the browser.
 */
export function alpha(color: string, value: number): string {
  if (color.startsWith('var(')) {
    const pct = Math.round(Math.min(1, Math.max(0, value)) * 1000) / 10;
    return `color-mix(in srgb, ${color} ${pct}%, transparent)`;
  }
  return muiAlpha(color, value);
}

/** localStorage key of the chosen mode: 'light' | 'dark' | 'system'. */
export const THEME_MODE_KEY = 'jarvis-theme';

/** Browser chrome color (mobile address bar) per scheme. */
export const themeColor = {
  dark: tokens.dark.background,
  light: tokens.light.background,
} as const;

export const fonts = {
  sans: '"Inter", system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
  mono: '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace',
} as const;

export const radius = {
  /** Buttons, inputs, chips. */
  sm: 6,
  /** Cards and panels. */
  md: 12,
  /** Floating bars, pills. */
  lg: 16,
  full: 9999,
} as const;

declare module '@mui/material/styles' {
  interface Palette {
    tertiary: Palette['primary'];
    neutral: Palette['primary'];
  }
  interface PaletteOptions {
    tertiary?: PaletteOptions['primary'];
    neutral?: PaletteOptions['primary'];
  }
  interface TypeBackground {
    surface: string;
    surfaceHigh: string;
  }
  interface TypographyVariants {
    mono: React.CSSProperties;
  }
  interface TypographyVariantsOptions {
    mono?: React.CSSProperties;
  }
}

declare module '@mui/material/Typography' {
  interface TypographyPropsVariantOverrides {
    mono: true;
  }
}

declare module '@mui/material/Button' {
  interface ButtonPropsColorOverrides {
    tertiary: true;
    neutral: true;
  }
}

const schemePalette = (mode: 'dark' | 'light') => {
  const t = tokens[mode];
  const dark = mode === 'dark';
  return {
    primary: {
      main: dark ? palette.primary.base : palette.primary[60],
      light: dark ? palette.primary[80] : palette.primary.base,
      dark: dark ? palette.primary[60] : palette.primary[40],
      contrastText: t.textOnAccent,
    },
    secondary: {
      main: t.warning,
      light: palette.secondary[80],
      dark: palette.secondary[60],
      contrastText: palette.neutral[10],
    },
    tertiary: {
      main: t.tertiary,
      light: palette.tertiary[90],
      dark: palette.tertiary[70],
      contrastText: palette.neutral[10],
    },
    neutral: {
      main: t.inverted,
      light: dark ? palette.neutral[100] : palette.neutral[30],
      dark: dark ? palette.neutral[80] : palette.neutral[10],
      contrastText: dark ? palette.neutral[10] : palette.neutral[100],
    },
    warning: { main: t.warning, contrastText: palette.neutral[10] },
    error: dark
      ? {
          main: palette.error.main,
          dark: palette.error.container,
          contrastText: palette.error.on,
        }
      : { main: t.error, contrastText: '#FFFFFF' },
    success: { main: t.success },
    background: {
      default: t.background,
      paper: t.surfaceContainer,
      surface: t.surface,
      surfaceHigh: t.surfaceContainerHigh,
    },
    text: { primary: t.text, secondary: t.textSecondary },
    divider: t.border,
  };
};

/**
 * Both color schemes as CSS variables, switched by `data-theme` on <html>
 * (set before React loads by the script in index.html, then by MUI).
 */
export const themeOptions = {
  cssVariables: { colorSchemeSelector: 'data-theme', cssVarPrefix: 'mui' },
  colorSchemes: {
    dark: { palette: schemePalette('dark') },
    light: { palette: schemePalette('light') },
  },
  defaultColorScheme: 'dark',

  shape: { borderRadius: radius.md },

  typography: {
    fontFamily: fonts.sans,
    h1: {
      fontWeight: 600,
      fontSize: '2.5rem',
      lineHeight: 1.2,
      letterSpacing: '-0.02em',
    },
    h2: {
      fontWeight: 600,
      fontSize: '2rem',
      lineHeight: 1.25,
      letterSpacing: '-0.015em',
    },
    h3: { fontWeight: 600, fontSize: '1.5rem', lineHeight: 1.3 },
    h4: { fontWeight: 600, fontSize: '1.25rem', lineHeight: 1.35 },
    h5: { fontWeight: 600, fontSize: '1.125rem', lineHeight: 1.4 },
    h6: { fontWeight: 600, fontSize: '1rem', lineHeight: 1.4 },
    body1: { fontSize: '0.9375rem', lineHeight: 1.6 },
    body2: { fontSize: '0.875rem', lineHeight: 1.55 },
    // Labels, times and tool names are set in JetBrains Mono.
    button: {
      fontFamily: fonts.mono,
      fontWeight: 500,
      fontSize: '0.875rem',
      textTransform: 'none',
    },
    caption: { fontFamily: fonts.mono, fontSize: '0.75rem', lineHeight: 1.4 },
    overline: {
      fontFamily: fonts.mono,
      fontSize: '0.6875rem',
      fontWeight: 600,
      letterSpacing: '0.08em',
    },
    mono: { fontFamily: fonts.mono, fontSize: '0.8125rem', lineHeight: 1.5 },
  },

  components: {
    MuiCssBaseline: {
      styleOverrides: {
        ...tokenStyles,
        body: { backgroundColor: colors.background, color: colors.text },
      },
    },
    MuiTypography: {
      defaultProps: { variantMapping: { mono: 'span' } },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          border: `1px solid ${colors.border}`,
        },
      },
    },
    MuiButton: {
      defaultProps: { disableElevation: true },
      styleOverrides: {
        root: { borderRadius: radius.sm, paddingInline: 16 },
        outlined: { borderColor: colors.control, color: colors.text },
      },
    },
    MuiIconButton: {
      styleOverrides: { root: { borderRadius: radius.sm } },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: radius.sm,
          backgroundColor: colors.surfaceContainerHigh,
          '& .MuiOutlinedInput-notchedOutline': {
            borderColor: colors.borderStrong,
          },
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: colors.controlHover,
          },
        },
      },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: {
          height: 6,
          borderRadius: radius.full,
          backgroundColor: colors.track,
        },
        bar: { borderRadius: radius.full },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: radius.sm, fontFamily: fonts.mono },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: colors.surfaceContainerHigh,
          border: `1px solid ${colors.border}`,
          fontFamily: fonts.mono,
        },
      },
    },
  },
} satisfies Parameters<typeof createTheme>[0];

export const theme = createTheme(themeOptions);
