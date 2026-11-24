import type { TFunction } from 'i18next';

import type { PendingAction } from '../../services';

/**
 * Arguments of the tools the UI knows how to show and edit. They mirror the
 * backend zod schemas (google/tools/*.tools.ts): dates and times are local
 * wall-clock values in the user's timezone, `YYYY-MM-DD` or `YYYY-MM-DDTHH:MM`.
 */
export interface EventArgs {
  title: string;
  start: string;
  end: string;
  location?: string;
  description?: string;
  /** Popup reminder; absent means the calendar's default reminders. */
  reminderMinutes?: number;
}

export interface TaskArgs {
  title: string;
  due?: string;
  notes?: string;
}

const str = (v: unknown) => (typeof v === 'string' ? v : undefined);

export function eventArgs(action: PendingAction): EventArgs | null {
  if (action.tool !== 'create_event') return null;
  const { title, start, end, location, description, reminderMinutes } =
    action.args;
  if (!str(title) || !str(start) || !str(end)) return null;
  return {
    title: title as string,
    start: start as string,
    end: end as string,
    location: str(location),
    description: str(description),
    reminderMinutes:
      typeof reminderMinutes === 'number' ? reminderMinutes : undefined,
  };
}

export function taskArgs(action: PendingAction): TaskArgs | null {
  if (action.tool !== 'create_task') return null;
  const { title, due, notes } = action.args;
  if (!str(title)) return null;
  return { title: title as string, due: str(due), notes: str(notes) };
}

/** update_event: only the fields that change; start and end come together. */
export interface EventChange {
  eventId: string;
  title?: string;
  start?: string;
  end?: string;
  location?: string;
  description?: string;
  reminderMinutes?: number;
}

/** update_task: `due: null` removes the due date. */
export interface TaskChange {
  taskId: string;
  title?: string;
  notes?: string;
  due?: string | null;
  status?: 'needsAction' | 'completed';
}

export interface TaskBefore extends TaskArgs {
  status: 'needsAction' | 'completed';
}

export function eventChange(action: PendingAction): EventChange | null {
  if (action.tool !== 'update_event' || !str(action.args.eventId)) return null;
  const a = action.args;
  return {
    eventId: a.eventId as string,
    title: str(a.title),
    start: str(a.start),
    end: str(a.end),
    location: str(a.location),
    description: str(a.description),
    reminderMinutes:
      typeof a.reminderMinutes === 'number' ? a.reminderMinutes : undefined,
  };
}

export function taskChange(action: PendingAction): TaskChange | null {
  if (action.tool !== 'update_task' || !str(action.args.taskId)) return null;
  const a = action.args;
  return {
    taskId: a.taskId as string,
    title: str(a.title),
    notes: str(a.notes),
    due: a.due === null ? null : str(a.due),
    status:
      a.status === 'completed' || a.status === 'needsAction'
        ? a.status
        : undefined,
  };
}

/** `2026-11-24T09:30:00+02:00` -> `2026-11-24T09:30`; dates stay as they are. */
const wall = (s: string) => (s.length > 10 ? s.slice(0, 16) : s);

/**
 * The event update_event / delete_event act on, as loaded by the server.
 * Returned in the create_event shape: wall-clock times, inclusive all-day end.
 */
export function eventBefore(action: PendingAction): EventArgs | null {
  const b = action.summary?.before as Record<string, unknown> | undefined;
  if (!b || !str(b.title) || !str(b.start) || !str(b.end)) return null;
  const allDay = b.allDay === true;
  return {
    title: b.title as string,
    start: wall(b.start as string),
    // Google's all-day end is the day after the last one.
    end: allDay ? addDay(b.end as string, -1) : wall(b.end as string),
    location: str(b.location),
    description: str(b.description),
  };
}

export function taskBefore(action: PendingAction): TaskBefore | null {
  const b = action.summary?.before as Record<string, unknown> | undefined;
  if (!b || !str(b.title)) return null;
  return {
    title: b.title as string,
    due: str(b.due),
    notes: str(b.notes),
    status: b.status === 'completed' ? 'completed' : 'needsAction',
  };
}

function addDay(date: string, days: number) {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export const isAllDay = (args: EventArgs) => args.start.length === 10;

/** `HH:MM` -> minutes since midnight. */
export const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

export const fromMinutes = (min: number) =>
  `${String(Math.floor(min / 60)).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;

/**
 * Wall-clock value -> Date in UTC with the same fields, formatted with
 * `timeZone: 'UTC'`, so the browser's own zone never shifts the day or hour.
 */
function wallClock(value: string) {
  const [d, t = '00:00'] = value.split('T');
  const [y, mo, day] = d.split('-').map(Number);
  const [h, mi] = t.split(':').map(Number);
  return new Date(Date.UTC(y, mo - 1, day, h, mi));
}

const fmt = (language: string, opts: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat(language, { ...opts, timeZone: 'UTC' });

/** `Thursday, Nov 27` */
export function formatDay(
  date: string,
  language: string,
  weekday: 'long' | 'short' = 'long',
) {
  return fmt(language, { weekday, month: 'short', day: 'numeric' }).format(
    wallClock(date),
  );
}

export function formatClock(time: string, language: string) {
  return fmt(language, { hour: '2-digit', minute: '2-digit' }).format(
    wallClock(`2000-01-01T${time}`),
  );
}

/** `Thursday, Nov 27 · 14:00 – 16:00`, or an all-day / multi-day range. */
export function formatEventWhen(args: EventArgs, language: string) {
  const [sd, st] = args.start.split('T');
  const [ed, et] = args.end.split('T');
  if (isAllDay(args)) {
    return sd === ed
      ? formatDay(sd, language)
      : `${formatDay(sd, language, 'short')} – ${formatDay(ed, language, 'short')}`;
  }
  if (sd === ed) {
    return `${formatDay(sd, language)} · ${formatClock(st, language)} – ${formatClock(et, language)}`;
  }
  return `${formatDay(sd, language, 'short')}, ${formatClock(st, language)} – ${formatDay(ed, language, 'short')}, ${formatClock(et, language)}`;
}

/** Minutes before the start a reminder can be set to in the edit form. */
export const REMINDER_PRESETS = [0, 5, 10, 15, 30, 60, 120, 1440];

/** `15 minutes before`, `1 hour before`, `At start time`. */
export function formatReminder(minutes: number, t: TFunction) {
  if (minutes === 0) return t('reminder.atStart');
  if (minutes % 1440 === 0)
    return t('reminder.days', { count: minutes / 1440 });
  if (minutes % 60 === 0) return t('reminder.hours', { count: minutes / 60 });
  return t('reminder.minutes', { count: minutes });
}
