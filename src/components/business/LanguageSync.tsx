import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { useProfile, useUpdateProfile } from '../../queries';
import { LANGUAGE_CODES, type LanguageCode } from '../../services';

/**
 * Saves the UI language to the profile, so briefings written by the
 * scheduler use it. Runs when the language changes or differs from the
 * saved one (the last device used wins).
 */
export function LanguageSync() {
  const { i18n } = useTranslation();
  const { data: profile } = useProfile();
  const { mutate, isPending } = useUpdateProfile();
  const language = i18n.resolvedLanguage as LanguageCode | undefined;
  // One attempt per language, so a failing request is not retried in a loop.
  const tried = useRef<string | null>(null);

  useEffect(() => {
    if (!profile || isPending || !language) return;
    if (!LANGUAGE_CODES.includes(language) || profile.language === language)
      return;
    if (tried.current === language) return;
    tried.current = language;
    mutate({ language });
  }, [profile, language, isPending, mutate]);

  return null;
}
