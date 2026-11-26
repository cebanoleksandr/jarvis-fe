import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink, useNavigate } from 'react-router-dom';
import { motion, MotionConfig } from 'framer-motion';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import { alpha } from '@mui/material/styles';
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import WbSunnyOutlinedIcon from '@mui/icons-material/WbSunnyOutlined';

import { dayKey } from '../components/chat/format';
import { useStartChat } from '../components/chat/useStartChat';
import { AssistantNotes } from '../components/today/AssistantNotes';
import {
  collectPriorities,
  dayPart,
  formatDuration,
  formatMinutes,
  isoWeek,
  planDay,
  useNow,
  zonedMinutes,
} from '../components/today/day';
import { EveningCheckIn } from '../components/today/EveningCheckIn';
import { buildNotes } from '../components/today/notes';
import { Pill } from '../components/today/Panel';
import { PrioritiesColumn } from '../components/today/PrioritiesColumn';
import { ScheduleColumn } from '../components/today/ScheduleColumn';
import { monoLabel } from '../components/today/styles';
import { rise, smooth } from '../components/ui/motion';
import {
  useCalendarEvents,
  useConversations,
  useCurrentUser,
  useGoals,
  useRunBriefing,
  useSetTaskDone,
  useSetTrelloCardDone,
  useTrelloDueCards,
  useTasks,
  useUpdateGoal,
} from '../queries';
import { ApiError, authService } from '../services';
import { setAlertAC } from '../store/alertSlice';
import { useAppDispatch } from '../store/hooks';
import { colors, fonts, radius } from '../theme';

/** Today's agenda: schedule, what is due, the assistant's observations. */
export default function TodayPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { data: user } = useCurrentUser();
  const tz = user?.timezone;
  const now = useNow();
  const today = dayKey(now, tz);
  const nowMin = zonedMinutes(now, tz);

  const events = useCalendarEvents();
  const tasks = useTasks({ includeCompleted: true });
  // Cards ticked today stay listed as done, like Google Tasks and goals.
  const trelloDue = useTrelloDueCards(0, { includeDoneToday: true });
  const goals = useGoals();
  const conversations = useConversations();
  const runBriefing = useRunBriefing();
  const updateGoal = useUpdateGoal();
  const setTaskDone = useSetTaskDone();
  const setCardDone = useSetTrelloCardDone();
  const { start: ask, isPending: asking } = useStartChat();

  const plan = useMemo(
    () => (events.data ? planDay(events.data.events, today, nowMin, tz) : null),
    [events.data, today, nowMin, tz],
  );

  // Goal tasks still show when Google Tasks fails.
  const priorities = useMemo(() => {
    const googleTasks = tasks.data?.tasks ?? (tasks.isError ? [] : null);
    // Trello cards join when they arrive; they never hold the list back.
    return googleTasks && goals.data
      ? collectPriorities(
          googleTasks,
          goals.data,
          today,
          tz,
          trelloDue.data?.cards,
        )
      : null;
  }, [tasks.data, tasks.isError, goals.data, today, tz, trelloDue.data]);

  const notes = useMemo(
    () =>
      plan && priorities
        ? buildNotes(plan, priorities.list, nowMin, t, i18n.language)
        : null,
    [plan, priorities, nowMin, t, i18n.language],
  );

  const morningBrief = conversations.data?.find(
    (c) => c.kind === 'morning' && dayKey(c.createdAt, tz) === today,
  );

  const generateBrief = () =>
    runBriefing.mutate('morning', {
      onSuccess: ({ conversationId }) => navigate(`/chat/${conversationId}`),
      onError: () =>
        dispatch(setAlertAC({ text: 'today.briefFailed', mode: 'error' })),
    });

  const firstName = user?.name?.trim().split(/\s+/)[0];
  const part = dayPart(nowMin);
  const dateLine = `${new Intl.DateTimeFormat(i18n.language, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(
    new Date(`${today}T00:00:00Z`),
  )} · ${t('today.week', { n: isoWeek(today) })}`;

  const time = (m: number) => formatMinutes(m, i18n.language);
  const longest = plan
    ? [...plan.freeAhead].sort((a, b) => b.end - b.start - (a.end - a.start))[0]
    : undefined;

  const googleNotice = (error: unknown, retry: () => void) =>
    error instanceof ApiError && error.isGoogleReauthRequired ? (
      <Alert
        severity="warning"
        variant="outlined"
        action={
          <Button
            color="inherit"
            size="small"
            onClick={() => authService.loginWithGoogle()}
          >
            {t('today.reconnect')}
          </Button>
        }
      >
        {t('action.reauth')}
      </Alert>
    ) : error ? (
      <Alert
        severity="error"
        variant="outlined"
        action={
          <Button color="inherit" size="small" onClick={retry}>
            {t('chat.retry')}
          </Button>
        }
      >
        {t('today.googleFailed')}
      </Alert>
    ) : undefined;

  return (
    <MotionConfig reducedMotion="user">
      <Box sx={{ height: '100%', overflowY: 'auto', bgcolor: colors.surface }}>
        <Box
          sx={{
            maxWidth: 1320,
            mx: 'auto',
            p: { xs: 2, sm: 3, lg: 4 },
            display: 'flex',
            flexDirection: 'column',
            gap: 3,
          }}
        >
          {/* Greeting */}
          <Box
            component={motion.div}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={smooth}
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'flex-end',
              gap: 2,
            }}
          >
            <Box sx={{ flex: '1 1 260px', minWidth: 0 }}>
              <Box
                component="h1"
                sx={{
                  m: 0,
                  fontSize: { xs: 24, sm: 28 },
                  lineHeight: { xs: '32px', sm: '36px' },
                  fontWeight: 600,
                  letterSpacing: '-0.6px',
                  color: colors.textStrong,
                }}
              >
                {firstName
                  ? t(`today.greeting.${part}`, { name: firstName })
                  : t(`today.greetingAnon.${part}`)}
              </Box>
              <Box
                sx={{
                  fontFamily: fonts.mono,
                  fontSize: 11,
                  color: colors.textSecondary,
                  mt: 0.5,
                  '&::first-letter': { textTransform: 'uppercase' },
                }}
              >
                {dateLine}
              </Box>
            </Box>
            {plan && (
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                <Pill>
                  {t('today.eventsCount', { count: plan.timed.length })}
                </Pill>
                <Pill color={colors.accentText} filled>
                  {t('today.freeAhead', {
                    duration: formatDuration(plan.freeAheadMinutes, t),
                  })}
                </Pill>
              </Box>
            )}
          </Box>

          {/* Brief */}
          <Box
            component={motion.section}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...smooth, delay: 0.05 }}
            aria-label={t('today.brief.label')}
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: 2,
              p: 2,
              borderRadius: `${radius.lg}px`,
              bgcolor: alpha(colors.accent, 0.05),
              border: `1px solid ${alpha(colors.accent, 0.3)}`,
              boxShadow: `0 0 32px -12px ${alpha(colors.accent, 0.35)}`,
            }}
          >
            <Box
              sx={{
                width: 40,
                height: 40,
                flexShrink: 0,
                display: 'grid',
                placeItems: 'center',
                borderRadius: `${radius.md}px`,
                color: colors.accentText,
                bgcolor: alpha(colors.accent, 0.12),
                border: `1px solid ${alpha(colors.accent, 0.3)}`,
              }}
            >
              <WbSunnyOutlinedIcon fontSize="small" />
            </Box>
            <Box sx={{ flex: '1 1 280px', minWidth: 0 }}>
              <Box
                component="span"
                sx={{ ...monoLabel, color: colors.accentText }}
              >
                {t('today.brief.label')}
              </Box>
              <Box
                sx={{
                  fontSize: 14,
                  lineHeight: '22px',
                  color: colors.text,
                  mt: 0.25,
                }}
              >
                {!plan
                  ? events.isError
                    ? t('today.brief.noCalendar')
                    : t('today.brief.loading')
                  : [
                      t('today.brief.summary', {
                        count: plan.timed.length,
                        free: formatDuration(plan.freeAheadMinutes, t),
                      }),
                      longest && longest.end - longest.start >= 60
                        ? t('today.brief.longest', {
                            from: time(longest.start),
                            to: time(longest.end),
                          })
                        : null,
                    ]
                      .filter(Boolean)
                      .join(' ')}
              </Box>
            </Box>
            {morningBrief ? (
              <Button
                component={RouterLink}
                to={`/chat/${morningBrief.id}`}
                variant="outlined"
                size="small"
              >
                {t('today.brief.open')}
              </Button>
            ) : (
              <Button
                variant="outlined"
                size="small"
                onClick={generateBrief}
                disabled={runBriefing.isPending}
                startIcon={
                  runBriefing.isPending ? (
                    <CircularProgress size={14} color="inherit" />
                  ) : (
                    <AutoAwesomeOutlinedIcon />
                  )
                }
              >
                {t('today.brief.generate')}
              </Button>
            )}
          </Box>

          {/* Columns */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: 'minmax(0, 1fr)',
                md: 'repeat(2, minmax(0, 1fr))',
                lg: 'minmax(0, 1.1fr) minmax(0, 1fr) minmax(0, 0.9fr)',
              },
              gap: 2,
              alignItems: 'start',
            }}
          >
            {[
              <ScheduleColumn
                key="schedule"
                plan={plan}
                nowMin={nowMin}
                notice={googleNotice(events.error, () => void events.refetch())}
                onAsk={(p) => void ask(p)}
              />,
              <PrioritiesColumn
                key="priorities"
                items={priorities?.list ?? null}
                undated={priorities?.undated ?? 0}
                notice={googleNotice(tasks.error, () => void tasks.refetch())}
                busy={asking}
                onAsk={(p) => void ask(p)}
                onToggle={(item, done) => {
                  const onError = () =>
                    dispatch(
                      setAlertAC({ text: 'today.toggleFailed', mode: 'error' }),
                    );
                  const id = item.sourceId;
                  if (item.source === 'goal')
                    updateGoal.mutate(
                      { id, patch: { status: done ? 'done' : 'active' } },
                      { onError },
                    );
                  else if (item.source === 'google')
                    setTaskDone.mutate({ id, done }, { onError });
                  else setCardDone.mutate({ id, done }, { onError });
                }}
              />,
              <AssistantNotes
                key="notes"
                notes={notes}
                busy={asking}
                onAsk={(p) => void ask(p)}
              />,
            ].map((col, i) => (
              <Box
                key={col.key}
                component={motion.div}
                custom={i + 1}
                variants={rise}
                initial="hidden"
                animate="shown"
                sx={
                  i === 2
                    ? { gridColumn: { md: '1 / -1', lg: 'auto' } }
                    : undefined
                }
              >
                {col}
              </Box>
            ))}
          </Box>

          <Box
            component={motion.div}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...smooth, delay: 0.3 }}
          >
            <EveningCheckIn />
          </Box>
        </Box>
      </Box>
    </MotionConfig>
  );
}
