import { useState, type FormEvent, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import IconButton from '@mui/material/IconButton';
import InputBase from '@mui/material/InputBase';
import { alpha } from '@mui/material/styles';
import { AnimatePresence, motion } from 'framer-motion';
import ArrowUpwardIcon from '@mui/icons-material/ArrowUpward';
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import EventAvailableOutlinedIcon from '@mui/icons-material/EventAvailableOutlined';
import FlagOutlinedIcon from '@mui/icons-material/FlagOutlined';
import ReportProblemOutlinedIcon from '@mui/icons-material/ReportProblemOutlined';
import TimelineOutlinedIcon from '@mui/icons-material/TimelineOutlined';

import { colors, fonts, radius } from '../../theme';
import { StatusDot } from '../ui/StatusDot';
import { useStartChat } from '../chat/useStartChat';
import { fade, rise } from '../ui/motion';
import type { GoalNode } from './tree';

interface Suggestion {
  icon: ReactNode;
  title: string;
  hint: string;
  prompt: string;
}

/**
 * "Ask the assistant" side panel. Every action opens a new chat with a
 * prepared first message about the selected goal; the assistant already
 * sees the user's goals in its context.
 */
export function GoalAssistantPanel({ goal }: { goal: GoalNode | null }) {
  const { t } = useTranslation();
  const { start, isPending, error } = useStartChat();
  const [text, setText] = useState('');

  const suggestions: Suggestion[] = goal
    ? [
        {
          icon: <AutoAwesomeOutlinedIcon fontSize="small" />,
          title: t('goals.assistant.breakDown'),
          hint: t('goals.assistant.breakDownHint'),
          prompt: t('goals.prompt.breakDown', { title: goal.title }),
        },
        {
          icon: <EventAvailableOutlinedIcon fontSize="small" />,
          title: t('goals.assistant.findTime'),
          hint: t('goals.assistant.findTimeHint'),
          prompt: t('goals.prompt.findTime', { title: goal.title }),
        },
        {
          icon: <ReportProblemOutlinedIcon fontSize="small" />,
          title: t('goals.assistant.blocking'),
          hint: t('goals.assistant.blockingHint'),
          prompt: t('goals.prompt.blocking', { title: goal.title }),
        },
      ]
    : [
        {
          icon: <FlagOutlinedIcon fontSize="small" />,
          title: t('goals.assistant.setGoal'),
          hint: t('goals.assistant.setGoalHint'),
          prompt: t('goals.prompt.setGoal'),
        },
        {
          icon: <TimelineOutlinedIcon fontSize="small" />,
          title: t('goals.assistant.review'),
          hint: t('goals.assistant.reviewHint'),
          prompt: t('goals.prompt.review'),
        },
      ];

  const send = (e?: FormEvent) => {
    e?.preventDefault();
    const q = text.trim();
    if (!q || isPending) return;
    void start(
      goal ? t('goals.prompt.custom', { title: goal.title, question: q }) : q,
    );
  };

  return (
    <Box
      component="aside"
      aria-label={t('goals.assistant.title')}
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
        p: 2,
        borderRadius: `${radius.lg}px`,
        bgcolor: alpha(colors.surfaceContainerLow, 0.6),
        border: `1px solid ${alpha(colors.outline, 0.3)}`,
      }}
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {/* Slow "listening" pulse. */}
          <motion.span
            style={{ display: 'inline-flex' }}
            animate={{ opacity: [1, 0.35, 1] }}
            transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          >
            <StatusDot color={colors.accent} size={8} glow />
          </motion.span>
          <Box
            component="h2"
            sx={{
              m: 0,
              fontSize: 14,
              fontWeight: 600,
              color: colors.textStrong,
            }}
          >
            {t(goal ? 'goals.assistant.title' : 'goals.assistant.titleAll')}
          </Box>
        </Box>
        <AnimatePresence mode="wait" initial={false}>
          {goal && (
            <Box
              key={goal.id}
              component={motion.div}
              variants={fade}
              initial="hidden"
              animate="shown"
              exit="exit"
              sx={{
                fontFamily: fonts.mono,
                fontSize: 11,
                lineHeight: '16px',
                color: colors.accentText,
                overflowWrap: 'anywhere',
              }}
            >
              {t('goals.assistant.target', { title: goal.title })}
            </Box>
          )}
        </AnimatePresence>
      </Box>

      <Box
        sx={{
          fontFamily: fonts.mono,
          fontSize: 10,
          letterSpacing: '1px',
          textTransform: 'uppercase',
          color: colors.textSecondary,
        }}
      >
        {t('goals.assistant.suggested')}
      </Box>
      {/* Re-deals the suggestions whenever another goal is selected. */}
      <AnimatePresence mode="wait" initial={false}>
        <Box
          key={goal?.id ?? 'all'}
          component={motion.div}
          exit={{ opacity: 0, transition: { duration: 0.12 } }}
          sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}
        >
          {suggestions.map((s, i) => (
            <motion.div
              key={s.title}
              custom={i}
              variants={rise}
              initial="hidden"
              animate="shown"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.98 }}
            >
              <ButtonBase
                disabled={isPending}
                onClick={() => void start(s.prompt)}
                sx={{
                  width: '100%',
                  justifyContent: 'flex-start',
                  alignItems: 'flex-start',
                  textAlign: 'left',
                  gap: 1.5,
                  p: 1.5,
                  borderRadius: `${radius.md}px`,
                  bgcolor: alpha(colors.surfaceContainer, 0.7),
                  border: `1px solid ${alpha(colors.outline, 0.3)}`,
                  transition: 'border-color 150ms, box-shadow 200ms',
                  '&:hover': {
                    borderColor: alpha(colors.accent, 0.4),
                    boxShadow: `0 6px 20px -10px ${alpha(colors.accent, 0.5)}`,
                  },
                }}
              >
                <Box
                  sx={{ color: colors.accentText, display: 'flex', pt: '1px' }}
                >
                  {s.icon}
                </Box>
                <Box sx={{ minWidth: 0 }}>
                  <Box
                    sx={{ fontSize: 13, fontWeight: 500, color: colors.text }}
                  >
                    {s.title}
                  </Box>
                  <Box
                    sx={{
                      fontFamily: fonts.mono,
                      fontSize: 10,
                      lineHeight: '14px',
                      color: colors.textSecondary,
                      mt: 0.25,
                    }}
                  >
                    {s.hint}
                  </Box>
                </Box>
              </ButtonBase>
            </motion.div>
          ))}
        </Box>
      </AnimatePresence>

      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
          >
            <Alert severity="error" variant="outlined">
              {t('goals.assistant.failed')}
            </Alert>
          </motion.div>
        )}
      </AnimatePresence>

      <Box
        component="form"
        onSubmit={send}
        sx={{
          mt: 1,
          p: 1,
          display: 'flex',
          alignItems: 'flex-end',
          gap: 1,
          borderRadius: `${radius.md}px`,
          bgcolor: alpha(colors.surface, 0.7),
          border: `1px solid ${alpha(colors.outline, 0.4)}`,
          '&:focus-within': { borderColor: alpha(colors.accent, 0.4) },
        }}
      >
        <InputBase
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (
              e.key === 'Enter' &&
              !e.shiftKey &&
              !e.nativeEvent.isComposing
            ) {
              e.preventDefault();
              send();
            }
          }}
          placeholder={t('goals.assistant.placeholder')}
          multiline
          maxRows={5}
          inputProps={{ 'aria-label': t('goals.assistant.placeholder') }}
          sx={{
            flex: 1,
            px: 0.5,
            fontSize: 13,
            lineHeight: '20px',
            color: colors.text,
          }}
        />
        <IconButton
          type="submit"
          aria-label={t('chat.send')}
          disabled={!text.trim() || isPending}
          sx={{
            width: 30,
            height: 30,
            borderRadius: '8px',
            bgcolor: colors.accent,
            color: colors.textOnAccent,
            '&:hover': { bgcolor: colors.accentText },
            '&.Mui-disabled': {
              bgcolor: alpha(colors.outline, 0.4),
              color: alpha(colors.text, 0.4),
            },
          }}
        >
          <ArrowUpwardIcon sx={{ fontSize: 16 }} />
        </IconButton>
      </Box>
    </Box>
  );
}
