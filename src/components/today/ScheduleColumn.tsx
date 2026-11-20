import { Fragment, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Skeleton from '@mui/material/Skeleton';
import { alpha } from '@mui/material/styles';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import PlaceOutlinedIcon from '@mui/icons-material/PlaceOutlined';

import { colors, fonts, radius } from '../../theme';
import { rise } from '../ui/motion';
import {
  formatDuration,
  formatMinutes,
  type DayPlan,
  type TimedEvent,
} from './day';
import { Panel, Pill } from './Panel';
import { monoMeta } from './styles';

interface ScheduleColumnProps {
  plan: DayPlan | null;
  nowMin: number;
  /** Error/reauth notice to show instead of the schedule. */
  notice?: ReactNode;
  onAsk: (prompt: string) => void;
}

/** Today's calendar with the free gaps between events and a "now" line. */
export function ScheduleColumn({
  plan,
  nowMin,
  notice,
  onAsk,
}: ScheduleColumnProps) {
  const { t, i18n } = useTranslation();
  const time = (m: number) => formatMinutes(m, i18n.language);

  const conflicted = new Set(
    plan?.conflicts.flatMap(([a, b]) => [a.event.id, b.event.id]) ?? [],
  );

  let body: ReactNode;
  if (notice) body = notice;
  else if (!plan)
    body = (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        {[64, 48, 80, 56].map((h, i) => (
          <Skeleton
            key={i}
            variant="rounded"
            height={h}
            sx={{ bgcolor: alpha(colors.outline, 0.25) }}
          />
        ))}
      </Box>
    );
  else {
    // The "now" line goes before the first item that starts later.
    const nowIndex = plan.items.findIndex(
      (it) => (it.kind === 'event' ? it.item.start : it.start) > nowMin,
    );
    const rows: ReactNode[] = plan.items.map((it, i) => {
      const start = it.kind === 'event' ? it.item.start : it.start;
      return (
        <motion.div
          key={it.kind === 'event' ? it.item.event.id : `free-${it.start}`}
          custom={i}
          variants={rise}
          initial="hidden"
          animate="shown"
        >
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: '52px minmax(0, 1fr)',
              gap: 1.5,
            }}
          >
            <Box
              sx={{
                ...monoMeta,
                fontSize: 10,
                pt: 1.25,
                color: alpha(colors.textSecondary, 0.7),
              }}
            >
              {time(start)}
            </Box>
            {it.kind === 'event' ? (
              <EventCard
                item={it.item}
                nowMin={nowMin}
                conflict={conflicted.has(it.item.event.id)}
              />
            ) : (
              <FreeSlot
                // A gap that has already begun counts from now.
                start={it.start < nowMin && nowMin < it.end ? nowMin : it.start}
                end={it.end}
                past={it.end <= nowMin}
                onPlan={(from, to) =>
                  onAsk(
                    t('today.prompt.planFree', {
                      from: time(from),
                      to: time(to),
                    }),
                  )
                }
              />
            )}
          </Box>
        </motion.div>
      );
    });
    const nowLine = (
      <Box
        key="now"
        role="presentation"
        sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
      >
        <Pill color={colors.accent} filled>
          {t('today.now', { time: time(nowMin) })}
        </Pill>
        <Box
          sx={{ flex: 1, height: '1px', bgcolor: alpha(colors.accent, 0.5) }}
        />
        <motion.span
          animate={{ scale: [1, 1.5, 1], opacity: [1, 0.5, 1] }}
          transition={{ duration: 2, repeat: Infinity }}
          style={{
            width: 6,
            height: 6,
            borderRadius: 3,
            background: colors.accent,
            boxShadow: `0 0 8px ${colors.accent}`,
          }}
        />
      </Box>
    );
    if (nowIndex === -1) rows.push(nowLine);
    else rows.splice(nowIndex, 0, nowLine);

    body = (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
        {plan.allDay.length > 0 && (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, pb: 0.5 }}>
            {plan.allDay.map((e) => (
              <Pill key={e.id} color={colors.tertiary}>
                {t('today.allDay')} · {e.title}
              </Pill>
            ))}
          </Box>
        )}
        {plan.timed.length === 0 && (
          <Box sx={{ fontSize: 13, color: colors.textMuted }}>
            {t('today.noEvents')}
          </Box>
        )}
        {rows.map((r, i) => (
          <Fragment key={i}>{r}</Fragment>
        ))}
      </Box>
    );
  }

  return (
    <Panel
      labelledBy="today-schedule"
      icon={<CalendarMonthOutlinedIcon fontSize="small" />}
      title={t('today.schedule')}
      badge={<Pill>{t('today.googleCalendar')}</Pill>}
    >
      {body}
    </Panel>
  );
}

function EventCard({
  item,
  nowMin,
  conflict,
}: {
  item: TimedEvent;
  nowMin: number;
  conflict: boolean;
}) {
  const { t, i18n } = useTranslation();
  const { event, start, end } = item;
  const current = start <= nowMin && nowMin < end;
  const past = end <= nowMin;
  const border = current
    ? alpha(colors.accent, 0.5)
    : conflict
      ? alpha(colors.warning, 0.5)
      : alpha(colors.outline, 0.35);

  return (
    <Box
      sx={{
        position: 'relative',
        p: 1.25,
        pl: 1.5,
        borderRadius: `${radius.md}px`,
        bgcolor: current
          ? alpha(colors.accent, 0.06)
          : alpha(colors.surfaceContainer, 0.7),
        border: `1px solid ${border}`,
        opacity: past ? 0.55 : 1,
        transition: 'opacity 300ms, border-color 300ms',
        // Accent bar on the left, like a calendar block.
        '&::before': {
          content: '""',
          position: 'absolute',
          left: 0,
          top: 8,
          bottom: 8,
          width: 3,
          borderRadius: 2,
          bgcolor: current
            ? colors.accent
            : conflict
              ? colors.warning
              : alpha(colors.outline, 0.9),
        },
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 1 }}>
        <Box
          sx={{
            flex: 1,
            minWidth: 0,
            fontSize: 13,
            fontWeight: 500,
            lineHeight: '18px',
            color: colors.text,
            overflowWrap: 'anywhere',
          }}
        >
          {event.title || t('today.untitled')}
        </Box>
        {current ? (
          <Pill color={colors.accent} filled>
            {t('today.inProgress')}
          </Pill>
        ) : conflict ? (
          <Pill color={colors.warning} filled>
            {t('today.overlap')}
          </Pill>
        ) : (
          <Pill>{formatDuration(end - start, t)}</Pill>
        )}
        {event.link && (
          <IconButton
            size="small"
            href={event.link}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={t('action.viewInCalendar')}
            sx={{ m: -0.5, color: colors.textSecondary }}
          >
            <OpenInNewIcon sx={{ fontSize: 14 }} />
          </IconButton>
        )}
      </Box>
      <Box
        sx={{
          ...monoMeta,
          fontSize: 10,
          mt: 0.5,
          display: 'flex',
          flexWrap: 'wrap',
          columnGap: 1,
        }}
      >
        <span>
          {formatMinutes(start, i18n.language)} –{' '}
          {formatMinutes(end % (24 * 60), i18n.language)}
        </span>
        {event.location && (
          <Box
            component="span"
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 0.25,
              minWidth: 0,
            }}
          >
            <PlaceOutlinedIcon sx={{ fontSize: 11 }} />
            <Box
              component="span"
              sx={{
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {event.location}
            </Box>
          </Box>
        )}
      </Box>
    </Box>
  );
}

function FreeSlot({
  start,
  end,
  past,
  onPlan,
}: {
  start: number;
  end: number;
  past: boolean;
  onPlan: (from: number, to: number) => void;
}) {
  const { t } = useTranslation();
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        px: 1.5,
        py: 1,
        borderRadius: `${radius.md}px`,
        border: `1px dashed ${alpha(past ? colors.outline : colors.accent, past ? 0.4 : 0.35)}`,
        bgcolor: past ? 'transparent' : alpha(colors.accent, 0.03),
        opacity: past ? 0.5 : 1,
      }}
    >
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Box
          sx={{ fontSize: 13, color: past ? colors.textMuted : colors.text }}
        >
          {t('today.free', { duration: formatDuration(end - start, t) })}
        </Box>
        {!past && (
          <Box
            sx={{
              fontFamily: fonts.mono,
              fontSize: 10,
              color: colors.textSecondary,
            }}
          >
            {t('today.freeHint')}
          </Box>
        )}
      </Box>
      {!past && (
        <Button
          size="small"
          variant="text"
          onClick={() => onPlan(start, end)}
          sx={{ minWidth: 0, whiteSpace: 'nowrap' }}
        >
          {t('today.plan')}
        </Button>
      )}
    </Box>
  );
}
