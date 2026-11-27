/** Working name; "Jarvis" belongs to Marvel and must change before a public release. */
export const APP_NAME = 'Jarvis';
export const APP_VERSION = 'v0.1';

/**
 * Who runs the service and where to write about personal data, shown in the
 * privacy policy. Set VITE_OPERATOR_NAME and VITE_PRIVACY_EMAIL before a
 * public release; until then the policy shows visible placeholders.
 */
export const LEGAL = {
  // `||`: an empty Docker build arg arrives as '' and must count as unset.
  operator: (import.meta.env.VITE_OPERATOR_NAME as string) || undefined,
  contactEmail: (import.meta.env.VITE_PRIVACY_EMAIL as string) || undefined,
  /** The model provider replies come from (backend LLM_PROVIDER). */
  llmProvider:
    (import.meta.env.VITE_LLM_PROVIDER_NAME as string | undefined) ??
    'Anthropic',
  /** Bump when the policy text changes. */
  policyDate: '2026-11-26',
  /** Mirrors backend SESSION_TTL_DAYS and the briefing inactivity cutoff. */
  sessionDays: 7,
  inactiveDays: 14,
};
