import { useEffect, useState } from 'react';
import type { TFunction } from 'i18next';

import type {
  CalendarEvent,
  Goal,
  GoogleTask,
  TrelloCard,
} from '../../services';
import { dayKey } from '../chat/format';

/** Planning window used for free slots when the calendar is empty around it. */
export const DAY_START = 8 * 60;
export const DAY_END = 20 * 60;
/** Gaps shorter than this are not offered as free time. */
const MIN_FREE = 30;

/** Minutes since local midnight of an instant in `timeZone`. */
export function zonedMinutes(at: string | Date, timeZone?: string): number {
  const date = typeof at === 'string' ? new Date(at) : at;
  const fmt = (tz?: string) =>
    new Intl.DateTimeFormat('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
      timeZone: tz,
    }).formatToParts(date);
  let parts;
  try {
    parts = fmt(timeZone);
  } catch {
    parts = fmt();
  }
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  return get('hour') * 60 + get('minute');
}

/** `14:30` / `2:30 PM` for minutes since midnight, in the UI language. */
export function formatMinutes(min: number, language: string) {
  const d = new Date(Date.UTC(2000, 0, 1, Math.floor(min / 60), min % 60));
  return new Intl.DateTimeFormat(language, {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'UTC',
  }).format(d);
}

/** `1h 30m` in the UI language. */
export function formatDuration(min: number, t: TFunction) {
  const h = Math.floor(min / 60);
  const m = Math.round(min % 60);
  if (!h) return t('today.duration.m', { m });
  if (!m) return t('today.duration.h', { h });
  return t('today.duration.hm', { h, m });
}

/** Re-renders every `ms` so "now" markers and countdowns stay current. */
export function useNow(ms = 60_000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), ms);
    return () => clearInterval(id);
  }, [ms]);
  return now;
}

export interface TimedEvent {
  event: CalendarEvent;
  /** Minutes since midnight, clipped to today. */
  start: number;
  end: number;
}

export type ScheduleItem =
  | { kind: 'event'; item: TimedEvent }
  | { kind: 'free'; start: number; end: number };

export interface DayPlan {
  allDay: CalendarEvent[];
  timed: TimedEvent[];
  /** Events and free gaps in time order. */
  items: ScheduleItem[];
  /** Free gaps from now until the end of the planning window. */
  freeAhead: { start: number; end: number }[];
  freeAheadMinutes: number;
  meetingMinutes: number;
  /** Pairs of timed events that overlap. */
  conflicts: [TimedEvent, TimedEvent][];
  current: TimedEvent[];
  /** First event that has not started yet. */
  next: TimedEvent | null;
}

/** Lays today's events out in the user's timezone and finds the gaps. */
export function planDay(
  events: CalendarEvent[],
  today: string,
  nowMin: number,
  timeZone?: string,
): DayPlan {
  const allDay = events.filter((e) => e.allDay);
  const timed: TimedEvent[] = events
    .filter((e) => !e.allDay)
    .map((event) => ({
      event,
      start:
        dayKey(event.start, timeZone) < today
          ? 0
          : zonedMinutes(event.start, timeZone),
      end:
        dayKey(event.end, timeZone) > today
          ? 24 * 60
          : zonedMinutes(event.end, timeZone),
    }))
    .filter((e) => e.end > e.start)
    .sort((a, b) => a.start - b.start || a.end - b.end);

  const windowStart = Math.min(DAY_START, timed[0]?.start ?? DAY_START);
  const windowEnd = Math.max(DAY_END, ...timed.map((e) => e.end));

  const items: ScheduleItem[] = [];
  const gaps: { start: number; end: number }[] = [];
  let cursor = windowStart;
  for (const item of timed) {
    if (item.start - cursor >= MIN_FREE) {
      const gap = { start: cursor, end: item.start };
      gaps.push(gap);
      items.push({ kind: 'free', ...gap });
    }
    items.push({ kind: 'event', item });
    cursor = Math.max(cursor, item.end);
  }
  if (windowEnd - cursor >= MIN_FREE) {
    const gap = { start: cursor, end: windowEnd };
    gaps.push(gap);
    items.push({ kind: 'free', ...gap });
  }

  const freeAhead = gaps
    .map((g) => ({ start: Math.max(g.start, nowMin), end: g.end }))
    .filter((g) => g.end - g.start >= MIN_FREE);

  // Busy time without double-counting overlaps.
  let meetingMinutes = 0;
  let busyUntil = 0;
  for (const e of timed) {
    const from = Math.max(e.start, busyUntil);
    if (e.end > from) meetingMinutes += e.end - from;
    busyUntil = Math.max(busyUntil, e.end);
  }

  const conflicts: [TimedEvent, TimedEvent][] = [];
  for (let i = 0; i < timed.length; i++) {
    for (let j = i + 1; j < timed.length && timed[j].start < timed[i].end; j++)
      conflicts.push([timed[i], timed[j]]);
  }

  return {
    allDay,
    timed,
    items,
    freeAhead,
    freeAheadMinutes: freeAhead.reduce((n, g) => n + g.end - g.start, 0),
    meetingMinutes,
    conflicts,
    current: timed.filter((e) => e.start <= nowMin && nowMin < e.end),
    next: timed.find((e) => e.start > nowMin) ?? null,
  };
}

export type PrioritySource = 'google' | 'goal' | 'trello';

export interface Priority {
  /** Unique across sources, for React keys. */
  id: string;
  source: PrioritySource;
  /** Id in its own service: Google task, Trello card or goal. */
  sourceId: string;
  title: string;
  /** `YYYY-MM-DD` */
  due?: string;
  done: boolean;
  overdue: boolean;
  /** Top-level goal a goal task belongs to. */
  goalTitle?: string;
  /** Trello: `Board / List`. */
  place?: string;
  link?: string;
}

/**
 * What is due today: Google Tasks and goal tasks due today or earlier, plus
 * the ones finished today so progress stays visible.
 */
export function collectPriorities(
  tasks: GoogleTask[],
  goals: Goal[],
  today: string,
  timeZone?: string,
  /**
   * Trello cards due today or earlier that are open or were ticked done
   * today (the server filters them; cards in "Done" lists never come).
   */
  trelloCards: TrelloCard[] = [],
): { list: Priority[]; undated: number } {
  const list: Priority[] = [];

  for (const c of trelloCards) {
    const due = c.due?.slice(0, 10);
    if (!due || due > today) continue;
    const done = c.dueComplete;
    list.push({
      id: `trello-${c.id}`,
      source: 'trello',
      sourceId: c.id,
      title: c.name,
      due,
      done,
      overdue: !done && due < today,
      place: `${c.board.name} / ${c.list.name}`,
      link: c.link,
    });
  }

  for (const t of tasks) {
    const done = t.status === 'completed';
    const doneToday =
      done && !!t.completedAt && dayKey(t.completedAt, timeZone) === today;
    if (done ? !doneToday : !t.due || t.due > today) continue;
    list.push({
      id: `google-${t.id}`,
      source: 'google',
      sourceId: t.id,
      title: t.title,
      due: t.due,
      done,
      overdue: !done && !!t.due && t.due < today,
      link: t.link,
    });
  }

  const byId = new Map(goals.map((g) => [g.id, g]));
  const hasChildren = new Set(goals.map((g) => g.parentId).filter(Boolean));
  const rootOf = (g: Goal) => {
    let cur = g;
    while (cur.parentId && byId.has(cur.parentId))
      cur = byId.get(cur.parentId)!;
    return cur;
  };
  for (const g of goals) {
    // Leaf items under a goal: its tasks (or projects without tasks).
    if (!g.parentId || hasChildren.has(g.id) || !g.deadline) continue;
    if (g.deadline > today) continue;
    if (g.status === 'dropped' || g.status === 'paused') continue;
    const root = rootOf(g);
    if (root.status !== 'active') continue;
    const done = g.status === 'done';
    if (done && dayKey(g.updatedAt, timeZone) !== today) continue;
    list.push({
      id: g.id,
      source: 'goal',
      sourceId: g.id,
      title: g.title,
      due: g.deadline,
      done,
      overdue: !done && g.deadline < today,
      goalTitle: root.title,
    });
  }

  list.sort(
    (a, b) =>
      Number(a.done) - Number(b.done) ||
      Number(b.overdue) - Number(a.overdue) ||
      (a.due ?? '').localeCompare(b.due ?? ''),
  );

  const undated = tasks.filter(
    (t) => t.status === 'needsAction' && !t.due,
  ).length;
  return { list, undated };
}

/** ISO-8601 week number of a `YYYY-MM-DD` day. */
export function isoWeek(day: string) {
  const d = new Date(`${day}T00:00:00Z`);
  const weekday = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - weekday + 3);
  const firstThursday = new Date(Date.UTC(d.getUTCFullYear(), 0, 4));
  return (
    1 +
    Math.round(
      ((d.getTime() - firstThursday.getTime()) / 86_400_000 -
        3 +
        ((firstThursday.getUTCDay() + 6) % 7)) /
        7,
    )
  );
}

export type DayPart = 'morning' | 'afternoon' | 'evening' | 'night';

export function dayPart(nowMin: number): DayPart {
  if (nowMin < 5 * 60) return 'night';
  if (nowMin < 12 * 60) return 'morning';
  if (nowMin < 18 * 60) return 'afternoon';
  return 'evening';
}
