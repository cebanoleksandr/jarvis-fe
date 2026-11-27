import { useEffect, useMemo, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import {
  createTheme,
  ThemeProvider,
  useColorScheme,
} from '@mui/material/styles';
import { enUS, esES, plPL, ruRU, ukUA } from '@mui/material/locale';

import { currentLanguage, type LanguageCode } from '../../i18n';
import { THEME_MODE_KEY, themeColor, themeOptions } from '../../theme';

const MUI_LOCALES = {
  en: enUS,
  uk: ukUA,
  ru: ruRU,
  pl: plPL,
  es: esES,
} satisfies Record<LanguageCode, unknown>;

/** Keeps the mobile browser bar in the page color. */
function ThemeColorMeta() {
  const { mode, systemMode } = useColorScheme();
  const scheme = mode === 'system' ? systemMode : mode;
  useEffect(() => {
    if (!scheme) return;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', themeColor[scheme]);
  }, [scheme]);
  return null;
}

/**
 * The app theme (light, dark or following the system; the choice is kept in
 * localStorage) plus MUI's built-in texts in the active language.
 */
export function LocalizedThemeProvider({ children }: { children: ReactNode }) {
  // Subscribes to language changes; the code itself comes from currentLanguage().
  useTranslation();
  const code = currentLanguage();
  const localized = useMemo(
    () => createTheme(themeOptions, MUI_LOCALES[code]),
    [code],
  );
  return (
    <ThemeProvider
      theme={localized}
      defaultMode="system"
      modeStorageKey={THEME_MODE_KEY}
      disableTransitionOnChange
    >
      <ThemeColorMeta />
      {children}
    </ThemeProvider>
  );
}
