import type { TFunction } from 'i18next';

import type { Conversation } from '../../services';

/**
 * What the sidebar, header and toasts call a conversation. Briefings are
 * named in the UI language (the stored title is English), e.g.
 * "Morning briefing · Nov 23".
 */
export function conversationTitle(
  c: Pick<Conversation, 'kind' | 'title' | 'customTitle' | 'createdAt'>,
  t: TFunction,
  language: string,
  timeZone?: string,
): string {
  if (c.kind === 'chat' || (c.customTitle && c.title))
    return c.title ?? t('sidebar.untitledChat');
  const opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short' };
  let day: string;
  try {
    day = new Intl.DateTimeFormat(language, { ...opts, timeZone }).format(
      new Date(c.createdAt),
    );
  } catch {
    day = new Intl.DateTimeFormat(language, opts).format(new Date(c.createdAt));
  }
  return `${t(`briefing.${c.kind}`)} · ${day}`;
}

/** A briefing the user has not opened yet. */
export const isUnreadBriefing = (c: Pick<Conversation, 'kind' | 'readAt'>) =>
  c.kind !== 'chat' && !c.readAt;
