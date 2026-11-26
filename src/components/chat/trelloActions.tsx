import type { ReactNode } from 'react';
import type { TFunction } from 'i18next';

import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlined';
import ChatBubbleOutlineOutlinedIcon from '@mui/icons-material/ChatBubbleOutlineOutlined';
import EventOutlinedIcon from '@mui/icons-material/EventOutlined';
import NotesOutlinedIcon from '@mui/icons-material/NotesOutlined';
import ShortTextIcon from '@mui/icons-material/ShortText';
import ViewKanbanOutlinedIcon from '@mui/icons-material/ViewKanbanOutlined';

import type { PendingAction, TrelloCard } from '../../services';
import { colors } from '../../theme';
import { formatClock, formatDay } from './actionArgs';

interface Field {
  key: string;
  label: string;
  value: string;
  icon?: ReactNode;
  wide?: boolean;
}

/** A list as the server loaded it for create / move. */
interface ListInfo {
  id: string;
  name: string;
  board: { id: string; name: string };
}

export const TRELLO_MUTATING_TOOLS = [
  'create_trello_card',
  'update_trello_card',
  'archive_trello_card',
  'comment_trello_card',
] as const;

const icon = (Icon: typeof ShortTextIcon) => (
  <Icon sx={{ fontSize: 14, color: colors.accentText }} />
);
const str = (v: unknown) => (typeof v === 'string' ? v : undefined);
const change = (from: string | undefined, to: string) =>
  from === undefined || from === to ? to : `${from} → ${to}`;
const present = (fields: (Field | false | undefined)[]) =>
  fields.filter((f): f is Field => Boolean(f));
const isCard = (v: unknown): v is TrelloCard =>
  !!v && typeof v === 'object' && 'name' in v && 'board' in v && 'list' in v;
const isList = (v: unknown): v is ListInfo =>
  !!v && typeof v === 'object' && 'name' in v && 'board' in v && !('list' in v);

/**
 * Confirmation-card content for the Trello tools, from the card or list the
 * server loaded (`summary.before`) and the arguments. Null for other tools
 * or incomplete data (the backend summary is shown then).
 */
export function describeTrelloAction(
  action: PendingAction,
  t: TFunction,
  language: string,
): { title: string; fields: Field[] } | null {
  if (!(TRELLO_MUTATING_TOOLS as readonly string[]).includes(action.tool))
    return null;
  const a = action.args;
  const before = action.summary?.before;
  const place = (board: string, list: string) => `${board} / ${list}`;
  const due = (d: string | null | undefined) =>
    !d
      ? t('field.noDue')
      : d.length > 10
        ? `${formatDay(d.slice(0, 10), language)} · ${formatClock(d.slice(11, 16), language)}`
        : formatDay(d, language);
  const state = (done: boolean) =>
    t(done ? 'taskState.done' : 'taskState.open');
  const cardField = (name: string): Field => ({
    key: 'card',
    label: t('field.card'),
    value: name,
    icon: icon(ShortTextIcon),
  });

  if (action.tool === 'create_trello_card') {
    const name = str(a.name);
    if (!name || !isList(before)) return null;
    return {
      title: t('toolTitle.create_trello_card'),
      fields: present([
        cardField(name),
        {
          key: 'list',
          label: t('field.list'),
          value: place(before.board.name, before.name),
          icon: icon(ViewKanbanOutlinedIcon),
        },
        !!str(a.due) && {
          key: 'due',
          label: t('field.due'),
          value: due(str(a.due)),
          icon: icon(EventOutlinedIcon),
        },
        !!str(a.description) && {
          key: 'description',
          label: t('field.description'),
          value: str(a.description)!,
          icon: icon(NotesOutlinedIcon),
          wide: true,
        },
      ]),
    };
  }

  if (action.tool === 'update_trello_card') {
    const b = before as { card?: unknown; target?: unknown } | undefined;
    if (!b || !isCard(b.card)) return null;
    const card = b.card;
    const target = isList(b.target) ? b.target : undefined;
    const name = str(a.name);
    const onlyCompletes =
      a.dueComplete === true &&
      Object.keys(a).every((k) => k === 'cardId' || k === 'dueComplete');
    return {
      title: t(
        onlyCompletes
          ? 'toolTitle.complete_trello_card'
          : 'toolTitle.update_trello_card',
      ),
      fields: present([
        cardField(card.name),
        name !== undefined && {
          key: 'name',
          label: t('field.title'),
          value: change(card.name, name),
          icon: icon(ShortTextIcon),
          wide: true,
        },
        {
          key: 'list',
          label: t('field.list'),
          value: target
            ? change(
                place(card.board.name, card.list.name),
                place(target.board.name, target.name),
              )
            : place(card.board.name, card.list.name),
          icon: icon(ViewKanbanOutlinedIcon),
          wide: !!target,
        },
        typeof a.dueComplete === 'boolean' && {
          key: 'done',
          label: t('field.status'),
          value: change(state(card.dueComplete), state(a.dueComplete)),
          icon: icon(CheckCircleOutlineIcon),
        },
        a.due !== undefined && {
          key: 'due',
          label: t('field.due'),
          value: change(due(card.due), due(a.due === null ? null : str(a.due))),
          icon: icon(EventOutlinedIcon),
        },
        str(a.description) !== undefined && {
          key: 'description',
          label: t('field.description'),
          value: str(a.description) || '—',
          icon: icon(NotesOutlinedIcon),
          wide: true,
        },
      ]),
    };
  }

  if (!isCard(before)) return null;
  const where: Field = {
    key: 'list',
    label: t('field.list'),
    value: place(before.board.name, before.list.name),
    icon: icon(ViewKanbanOutlinedIcon),
  };

  if (action.tool === 'archive_trello_card')
    return {
      title: t('toolTitle.archive_trello_card'),
      fields: present([
        cardField(before.name),
        where,
        !!before.due && {
          key: 'due',
          label: t('field.due'),
          value: due(before.due),
          icon: icon(EventOutlinedIcon),
        },
      ]),
    };

  const text = str(a.text);
  if (!text) return null;
  return {
    title: t('toolTitle.comment_trello_card'),
    fields: [
      cardField(before.name),
      where,
      {
        key: 'comment',
        label: t('field.comment'),
        value: text,
        icon: icon(ChatBubbleOutlineOutlinedIcon),
        wide: true,
      },
    ],
  };
}
