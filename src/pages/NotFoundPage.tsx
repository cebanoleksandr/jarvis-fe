import { useTranslation } from 'react-i18next';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';
import { motion, MotionConfig } from 'framer-motion';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { alpha } from '@mui/material/styles';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined';
import ChatBubbleOutlineOutlinedIcon from '@mui/icons-material/ChatBubbleOutlineOutlined';
import FlagOutlinedIcon from '@mui/icons-material/FlagOutlined';
import PsychologyOutlinedIcon from '@mui/icons-material/PsychologyOutlined';

import { smooth } from '../components/ui/motion';
import { colors, fonts, radius } from '../theme';

const LINKS = [
  { to: '/chat', key: 'chat', Icon: ChatBubbleOutlineOutlinedIcon },
  { to: '/today', key: 'today', Icon: CalendarTodayOutlinedIcon },
  { to: '/goals', key: 'goals', Icon: FlagOutlinedIcon },
  { to: '/memory', key: 'memory', Icon: PsychologyOutlinedIcon },
] as const;

/** Any address inside the app that matches no route. */
export default function NotFoundPage() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  // Opened directly (no in-app history): "Back" would leave the app.
  const canGoBack = window.history.state?.idx > 0;

  return (
    <MotionConfig reducedMotion="user">
      <Box
        sx={{
          height: '100%',
          overflowY: 'auto',
          bgcolor: colors.surface,
          display: 'grid',
          placeItems: 'center',
          p: { xs: 2, sm: 4 },
        }}
      >
        <Box
          component="section"
          aria-labelledby="not-found-title"
          sx={{
            maxWidth: 520,
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            textAlign: 'center',
            gap: 2,
          }}
        >
          {/* Orb with a slowly turning broken ring, like a lost signal. */}
          <Box
            aria-hidden
            component={motion.div}
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={smooth}
            sx={{ position: 'relative', width: 148, height: 148, mb: 1 }}
          >
            <motion.svg
              width={148}
              height={148}
              viewBox="0 0 148 148"
              animate={{ rotate: 360 }}
              transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
              style={{ position: 'absolute', inset: 0 }}
            >
              <circle
                cx={74}
                cy={74}
                r={70}
                fill="none"
                stroke={alpha(colors.accent, 0.45)}
                strokeWidth={1.5}
                strokeDasharray="60 14 6 14"
                strokeLinecap="round"
              />
            </motion.svg>
            <motion.div
              animate={{ scale: [1, 1.06, 1], opacity: [0.9, 1, 0.9] }}
              transition={{
                duration: 3.2,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
              style={{
                position: 'absolute',
                inset: 22,
                borderRadius: '50%',
                display: 'grid',
                placeItems: 'center',
                background: `radial-gradient(circle at 35% 30%, ${alpha(colors.accent, 0.35)}, ${alpha(colors.surfaceContainerHigh, 0.9)} 70%)`,
                border: `1px solid ${alpha(colors.accent, 0.4)}`,
                boxShadow: `0 0 40px -6px ${alpha(colors.accent, 0.55)}`,
              }}
            >
              <Box
                component="span"
                sx={{
                  fontFamily: fonts.mono,
                  fontSize: 30,
                  fontWeight: 600,
                  letterSpacing: '2px',
                  color: colors.textStrong,
                  textShadow: `0 0 12px ${alpha(colors.accent, 0.7)}`,
                }}
              >
                404
              </Box>
            </motion.div>
          </Box>

          <Box
            component={motion.div}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...smooth, delay: 0.1 }}
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: 1,
              alignItems: 'center',
            }}
          >
            <Box
              component="h1"
              id="not-found-title"
              sx={{
                m: 0,
                fontSize: { xs: 24, sm: 28 },
                lineHeight: '36px',
                fontWeight: 600,
                letterSpacing: '-0.6px',
                color: colors.textStrong,
              }}
            >
              {t('notFound.title')}
            </Box>
            <Box
              sx={{
                fontSize: 14,
                lineHeight: '22px',
                color: colors.textSecondary,
              }}
            >
              {t('notFound.text')}
            </Box>
            <Box
              component="code"
              sx={{
                mt: 0.5,
                px: 1,
                py: 0.25,
                maxWidth: '100%',
                overflowWrap: 'anywhere',
                fontFamily: fonts.mono,
                fontSize: 12,
                color: colors.accentText,
                borderRadius: `${radius.sm}px`,
                bgcolor: alpha(colors.accent, 0.08),
                border: `1px solid ${alpha(colors.accent, 0.25)}`,
              }}
            >
              {pathname}
            </Box>
          </Box>

          <Box
            component={motion.div}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...smooth, delay: 0.18 }}
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: 1,
              mt: 1,
            }}
          >
            {canGoBack && (
              <Button
                variant="outlined"
                startIcon={<ArrowBackIcon />}
                onClick={() => navigate(-1)}
              >
                {t('notFound.back')}
              </Button>
            )}
            <Button component={RouterLink} to="/chat" variant="contained">
              {t('notFound.home')}
            </Button>
          </Box>

          <Box
            component={motion.nav}
            aria-label={t('notFound.elsewhere')}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ ...smooth, delay: 0.28 }}
            sx={{
              mt: 2,
              pt: 2,
              width: '100%',
              borderTop: `1px solid ${alpha(colors.outline, 0.3)}`,
            }}
          >
            <Box
              sx={{
                fontFamily: fonts.mono,
                fontSize: 10,
                letterSpacing: '1px',
                textTransform: 'uppercase',
                color: colors.textMuted,
                mb: 1.5,
              }}
            >
              {t('notFound.elsewhere')}
            </Box>
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: 'repeat(2, 1fr)',
                  sm: 'repeat(4, 1fr)',
                },
                gap: 1,
              }}
            >
              {LINKS.map(({ to, key, Icon }) => (
                <Box
                  key={to}
                  component={motion.div}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.97 }}
                >
                  <Box
                    component={RouterLink}
                    to={to}
                    sx={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      gap: 0.75,
                      py: 1.5,
                      textDecoration: 'none',
                      fontSize: 13,
                      color: colors.text,
                      borderRadius: `${radius.md}px`,
                      bgcolor: alpha(colors.surfaceContainerLow, 0.6),
                      border: `1px solid ${alpha(colors.outline, 0.3)}`,
                      transition: 'border-color 150ms',
                      '&:hover': { borderColor: alpha(colors.accent, 0.4) },
                      '&:focus-visible': {
                        outline: `2px solid ${alpha(colors.accent, 0.6)}`,
                      },
                    }}
                  >
                    <Icon sx={{ fontSize: 20, color: colors.accentText }} />
                    {t(`nav.${key}`)}
                  </Box>
                </Box>
              ))}
            </Box>
          </Box>
        </Box>
      </Box>
    </MotionConfig>
  );
}
