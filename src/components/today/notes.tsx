import type { ReactNode } from 'react';
import type { TFunction } from 'i18next';

import EventBusyOutlinedIcon from '@mui/icons-material/EventBusyOutlined';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import HourglassBottomOutlinedIcon from '@mui/icons-material/HourglassBottomOutlined';
import PsychologyOutlinedIcon from '@mui/icons-material/PsychologyOutlined';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined';
import WbTwilightOutlinedIcon from '@mui/icons-material/WbTwilightOutlined';

import { colors } from '../../theme';
import {
  DAY_END,
  formatDuration,
  formatMinutes,
  type DayPlan,
  type Priority,
} from './day';

export type Tone = 'info' | 'warning' | 'calm';

export interface Note {
  id: string;
  tone: Tone;
  icon: ReactNode;
  label: string;
  text: string;
  action?: { label: string; prompt: string };
}

export const TONE: Record<Tone, string> = {
  info: colors.accent,
  warning: colors.warning,
  calm: colors.success,
};

/**
 * Observations about the day, computed from the calendar and the
 * priorities. Each action opens a chat with a prepared request, where
 * anything that changes the calendar still needs confirmation.
 */
export function buildNotes(
  plan: DayPlan,
  priorities: Priority[],
  nowMin: number,
  t: TFunction,
  language: string,
): Note[] {
  const time = (m: number) => formatMinutes(m, language);
  const notes: Note[] = [];

  const soon = plan.next && plan.next.start - nowMin <= 120 ? plan.next : null;
  if (soon) {
    notes.push({
      id: `next-${soon.event.id}`,
      tone: 'info',
      icon: <GroupsOutlinedIcon fontSize="small" />,
      label: t('today.notes.upNext'),
      text: t('today.notes.upNextText', {
        title: soon.event.title || t('today.untitled'),
        duration: formatDuration(soon.start - nowMin, t),
      }),
      action: {
        label: t('today.notes.prepare'),
        prompt: t('today.prompt.prepare', {
          title: soon.event.title || t('today.untitled'),
          time: time(soon.start),
        }),
      },
    });
  }

  const [a, b] = plan.conflicts.find(([, y]) => y.end > nowMin) ?? [];
  if (a && b) {
    notes.push({
      id: `conflict-${a.event.id}-${b.event.id}`,
      tone: 'warning',
      icon: <WarningAmberOutlinedIcon fontSize="small" />,
      label: t('today.notes.conflict'),
      text: t('today.notes.conflictText', {
        a: a.event.title || t('today.untitled'),
        b: b.event.title || t('today.untitled'),
        time: time(b.start),
      }),
      action: {
        label: t('today.notes.resolve'),
        prompt: t('today.prompt.conflict', {
          a: a.event.title || t('today.untitled'),
          b: b.event.title || t('today.untitled'),
          time: time(b.start),
        }),
      },
    });
  }

  const overdue = priorities.filter((p) => p.overdue).length;
  if (overdue) {
    notes.push({
      id: 'overdue',
      tone: 'warning',
      icon: <HourglassBottomOutlinedIcon fontSize="small" />,
      label: t('today.notes.overdue'),
      text: t('today.notes.overdueText', { count: overdue }),
      action: {
        label: t('today.notes.reschedule'),
        prompt: t('today.prompt.overdue'),
      },
    });
  }

  const longest = [...plan.freeAhead].sort(
    (x, y) => y.end - y.start - (x.end - x.start),
  )[0];
  if (longest && longest.end - longest.start >= 60 && nowMin < DAY_END) {
    notes.push({
      id: `focus-${longest.start}`,
      tone: 'info',
      icon: <ShieldOutlinedIcon fontSize="small" />,
      label: t('today.notes.focus'),
      text: t('today.notes.focusText', {
        duration: formatDuration(longest.end - longest.start, t),
        from: time(longest.start),
        to: time(longest.end),
      }),
      action: {
        label: t('today.notes.block'),
        prompt: t('today.prompt.focus', {
          from: time(longest.start),
          to: time(longest.end),
        }),
      },
    });
  }

  if (plan.meetingMinutes >= 5 * 60) {
    notes.push({
      id: 'heavy',
      tone: 'warning',
      icon: <PsychologyOutlinedIcon fontSize="small" />,
      label: t('today.notes.heavy'),
      text: t('today.notes.heavyText', {
        duration: formatDuration(plan.meetingMinutes, t),
      }),
    });
  }

  if (!plan.next && !plan.current.length) {
    notes.push({
      id: 'clear',
      tone: 'calm',
      icon: plan.timed.length ? (
        <WbTwilightOutlinedIcon fontSize="small" />
      ) : (
        <EventBusyOutlinedIcon fontSize="small" />
      ),
      label: t('today.notes.clear'),
      text: t(
        plan.timed.length ? 'today.notes.doneText' : 'today.notes.emptyText',
      ),
    });
  }

  return notes;
}
