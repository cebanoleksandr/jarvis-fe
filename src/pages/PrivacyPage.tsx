import { Fragment, useEffect, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink, useLocation } from 'react-router-dom';

import Box from '@mui/material/Box';
import { alpha } from '@mui/material/styles';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

import { APP_NAME, LEGAL } from '../constants';
import { useCurrentUser } from '../queries';
import { colors, fonts, radius } from '../theme';
import en from './privacy/en';
import es from './privacy/es';
import pl from './privacy/pl';
import ru from './privacy/ru';
import type { PolicyContent } from './privacy/types';
import uk from './privacy/uk';

const POLICIES: Record<string, PolicyContent> = { en, ru, uk, pl, es };

/** A value the operator still has to set: impossible to miss on the page. */
function Placeholder({ envVar }: { envVar: string }) {
  const { t } = useTranslation();
  return (
    <Box
      component="span"
      title={envVar}
      sx={{
        fontFamily: fonts.mono,
        fontSize: '0.85em',
        px: 0.75,
        borderRadius: '4px',
        color: colors.warning,
        bgcolor: alpha(colors.warning, 0.1),
        border: `1px dashed ${alpha(colors.warning, 0.5)}`,
        whiteSpace: 'nowrap',
      }}
    >
      [{t('privacyPage.placeholder')}: {envVar}]
    </Box>
  );
}

/** Fills {{placeholders}}; the contact email becomes a mailto link. */
function useFill() {
  const values: Record<string, ReactNode> = {
    app: APP_NAME,
    llm: LEGAL.llmProvider,
    sessionDays: String(LEGAL.sessionDays),
    inactiveDays: String(LEGAL.inactiveDays),
    operator: LEGAL.operator ?? <Placeholder envVar="VITE_OPERATOR_NAME" />,
    email: LEGAL.contactEmail ? (
      <Box
        component="a"
        href={`mailto:${LEGAL.contactEmail}`}
        sx={{ color: colors.accentText }}
      >
        {LEGAL.contactEmail}
      </Box>
    ) : (
      <Placeholder envVar="VITE_PRIVACY_EMAIL" />
    ),
  };
  return (text: string) =>
    text.split(/(\{\{\w+\}\})/).map((part, i) => {
      const key = /^\{\{(\w+)\}\}$/.exec(part)?.[1];
      return (
        <Fragment key={i}>{key && key in values ? values[key] : part}</Fragment>
      );
    });
}

/**
 * Public privacy policy (no sign-in needed; Google verification links here).
 * Shown in the interface language; translations defer to the English text.
 */
export default function PrivacyPage() {
  const { t, i18n } = useTranslation();
  const { hash } = useLocation();
  const { data: user } = useCurrentUser();
  const fill = useFill();
  const lang = i18n.language.split('-')[0];
  const policy = POLICIES[lang] ?? en;
  const date = new Intl.DateTimeFormat(i18n.language, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(`${LEGAL.policyDate}T00:00:00Z`));

  // The page renders after load, so the browser cannot jump to #section itself.
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash]);

  const text = {
    fontSize: 15,
    lineHeight: '25px',
    color: colors.textSecondary,
  } as const;

  return (
    <Box
      component="article"
      aria-labelledby="privacy-title"
      sx={{
        position: 'relative',
        width: '100%',
        maxWidth: 760,
        mx: 'auto',
        px: { xs: 2, sm: 3 },
        py: { xs: 4, sm: 6 },
      }}
    >
      <Box
        component={RouterLink}
        to={user ? '/chat' : '/login'}
        sx={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 0.75,
          mb: 3,
          fontSize: 13,
          color: colors.textSecondary,
          textDecoration: 'none',
          '&:hover': { color: colors.text },
        }}
      >
        <ArrowBackIcon sx={{ fontSize: 16 }} />
        {user ? t('privacyPage.back') : t('privacyPage.signIn')}
      </Box>

      <Box
        component="h1"
        id="privacy-title"
        sx={{
          m: 0,
          fontSize: { xs: 28, sm: 34 },
          lineHeight: 1.2,
          fontWeight: 600,
          letterSpacing: '-0.6px',
          color: colors.textStrong,
        }}
      >
        {policy.title}
      </Box>
      <Box
        sx={{
          mt: 1,
          fontFamily: fonts.mono,
          fontSize: 12,
          color: colors.textMuted,
        }}
      >
        {policy.updated.replace('{{date}}', date)}
      </Box>
      {policy.translationNote && (
        <Box
          sx={{
            mt: 2,
            px: 1.5,
            py: 1,
            fontSize: 13,
            color: colors.textSecondary,
            borderRadius: `${radius.sm}px`,
            bgcolor: alpha(colors.accent, 0.06),
            border: `1px solid ${alpha(colors.accent, 0.2)}`,
          }}
        >
          {policy.translationNote}{' '}
          <Box
            component="a"
            href="?lng=en"
            onClick={(e: React.MouseEvent) => {
              e.preventDefault();
              void i18n.changeLanguage('en');
            }}
            sx={{ color: colors.accentText }}
          >
            English
          </Box>
        </Box>
      )}

      <Box sx={{ mt: 3, display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        {policy.intro.map((p, i) => (
          <Box component="p" key={i} sx={{ ...text, m: 0 }}>
            {fill(p)}
          </Box>
        ))}
      </Box>

      <Box
        component="nav"
        aria-label={policy.contents}
        sx={{
          mt: 4,
          p: 2,
          borderRadius: `${radius.md}px`,
          bgcolor: alpha(colors.surfaceContainerLow, 0.7),
          border: `1px solid ${alpha(colors.outline, 0.3)}`,
        }}
      >
        <Box
          sx={{
            fontFamily: fonts.mono,
            fontSize: 10,
            letterSpacing: '1px',
            textTransform: 'uppercase',
            color: colors.textMuted,
            mb: 1,
          }}
        >
          {policy.contents}
        </Box>
        <Box
          component="ol"
          sx={{
            m: 0,
            pl: 2.5,
            listStyle: 'decimal',
            columns: { sm: 2 },
            columnGap: 4,
            fontSize: 14,
            lineHeight: '26px',
            color: colors.textMuted,
          }}
        >
          {policy.sections.map((s) => (
            <li key={s.id}>
              <Box
                component="a"
                href={`#${s.id}`}
                sx={{
                  color: colors.textSecondary,
                  textDecoration: 'none',
                  '&:hover': { color: colors.accentText },
                }}
              >
                {s.title}
              </Box>
            </li>
          ))}
        </Box>
      </Box>

      {policy.sections.map((s, n) => (
        <Box
          component="section"
          key={s.id}
          id={s.id}
          aria-labelledby={`${s.id}-title`}
          sx={{ mt: 5, scrollMarginTop: 80 }}
        >
          <Box
            component="h2"
            id={`${s.id}-title`}
            sx={{
              m: 0,
              mb: 1.5,
              display: 'flex',
              alignItems: 'baseline',
              gap: 1.25,
              fontSize: 20,
              fontWeight: 600,
              color: colors.text,
            }}
          >
            <Box
              component="span"
              aria-hidden
              sx={{
                fontFamily: fonts.mono,
                fontSize: 12,
                color: colors.accentText,
              }}
            >
              {String(n + 1).padStart(2, '0')}
            </Box>
            {s.title}
          </Box>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
            {s.blocks.map((b, i) =>
              'p' in b ? (
                <Box component="p" key={i} sx={{ ...text, m: 0 }}>
                  {fill(b.p)}
                </Box>
              ) : (
                <Box
                  component="ul"
                  key={i}
                  sx={{
                    ...text,
                    m: 0,
                    pl: 2.5,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 0.75,
                    listStyle: 'disc',
                    '& li::marker': { color: colors.accentText },
                  }}
                >
                  {b.list.map((item, j) => (
                    <li key={j}>{fill(item)}</li>
                  ))}
                </Box>
              ),
            )}
          </Box>
        </Box>
      ))}
    </Box>
  );
}
