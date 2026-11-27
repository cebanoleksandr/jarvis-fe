import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import IconButton from '@mui/material/IconButton';
import InputBase from '@mui/material/InputBase';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import ChatBubbleOutlineOutlinedIcon from '@mui/icons-material/ChatBubbleOutlineOutlined';
import CloseIcon from '@mui/icons-material/Close';
import SearchIcon from '@mui/icons-material/Search';

import {
  CHAT_SEARCH_MIN_LENGTH,
  sortConversations,
  useChatSearch,
  useConversations,
  useCurrentUser,
} from '../../queries';
import type { ChatSearchHit, Conversation } from '../../services';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { closeSearchAC } from '../../store/uiSlice';
import { alpha, colors, fonts, radius } from '../../theme';
import { BriefingIcon } from './BriefingIcon';
import type { ChatLocationState } from './ChatView';
import { conversationTitle } from './conversationTitle';

const RECENT_COUNT = 8;
const DEBOUNCE_MS = 250;

const mono = {
  fontFamily: fonts.mono,
  fontSize: 10,
  lineHeight: '12px',
  letterSpacing: '0.6px',
} as const;

function useDebounced<T>(value: T, ms: number) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), ms);
    return () => clearTimeout(id);
  }, [value, ms]);
  return debounced;
}

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** `text` with every occurrence of `q` wrapped in <mark>. */
function Highlight({ text, q }: { text: string; q: string }) {
  const query = q.trim();
  if (query.length < CHAT_SEARCH_MIN_LENGTH) return <>{text}</>;
  const parts = text.split(new RegExp(`(${escapeRegExp(query)})`, 'iu'));
  return (
    <>
      {parts.map((part, i) =>
        i % 2 ? (
          <Box
            key={i}
            component="mark"
            sx={{
              color: colors.textStrong,
              bgcolor: alpha(colors.accent, 0.22),
              borderRadius: '3px',
              px: '1px',
            }}
          >
            {part}
          </Box>
        ) : (
          part
        ),
      )}
    </>
  );
}

/**
 * Search over all chats: titles (as shown, so localized briefing names work
 * too) and message text on the server. Opens the chat at the found message.
 */
export function SearchChatsDialog() {
  const open = useAppSelector((s) => s.ui.searchOpen);
  const dispatch = useAppDispatch();
  const theme = useTheme();
  const phone = useMediaQuery(theme.breakpoints.down('sm'));
  return (
    <Dialog
      open={open}
      onClose={() => dispatch(closeSearchAC())}
      fullWidth
      maxWidth="sm"
      fullScreen={phone}
      sx={{
        '& .MuiDialog-container': { alignItems: { sm: 'flex-start' } },
      }}
      slotProps={{
        paper: {
          sx: {
            mt: { sm: '10vh' },
            maxHeight: { sm: '70vh' },
            bgcolor: colors.surfaceContainerLow,
            border: { sm: `1px solid ${alpha(colors.outline, 0.4)}` },
            borderRadius: { sm: `${radius.md}px` },
            backgroundImage: 'none',
          },
        },
      }}
    >
      {/* Remounted on every open: starts with an empty query. */}
      {open && <SearchBody onClose={() => dispatch(closeSearchAC())} />}
    </Dialog>
  );
}

interface Row {
  conversation: Conversation;
  match: ChatSearchHit['match'];
  matches: number;
}

function SearchBody({ onClose }: { onClose: () => void }) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { data: user } = useCurrentUser();
  const { data: conversations } = useConversations();
  const [q, setQ] = useState('');
  const query = useDebounced(q.trim(), DEBOUNCE_MS);
  const searching = query.length >= CHAT_SEARCH_MIN_LENGTH;
  const search = useChatSearch(query);
  const list = useRef<HTMLDivElement>(null);

  const titleOf = (c: Conversation) =>
    conversationTitle(c, t, i18n.language, user?.timezone);

  const rows: Row[] = useMemo(() => {
    const all = sortConversations(conversations ?? []);
    if (!searching)
      return all
        .slice(0, RECENT_COUNT)
        .map((conversation) => ({ conversation, match: null, matches: 0 }));
    // Server hits first (newest match first), then chats whose shown title
    // matches but whose stored title does not (localized briefing names).
    const hits: Row[] = search.data ?? [];
    const needle = query.toLocaleLowerCase();
    const byTitle = all
      .filter(
        (c) =>
          !hits.some((h) => h.conversation.id === c.id) &&
          titleOf(c).toLocaleLowerCase().includes(needle),
      )
      .map((conversation) => ({ conversation, match: null, matches: 0 }));
    return [...hits, ...byTitle];
    // titleOf depends only on t / language / timezone.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    conversations,
    search.data,
    searching,
    query,
    t,
    i18n.language,
    user?.timezone,
  ]);

  // The keyboard selection belongs to one list: a new list starts at the top.
  const [selection, setSelection] = useState({ rows, index: 0 });
  const active = selection.rows === rows ? selection.index : 0;
  const setActive = (next: number | ((i: number) => number)) =>
    setSelection({
      rows,
      index: typeof next === 'function' ? next(active) : next,
    });

  // Keep the keyboard selection visible.
  useEffect(() => {
    list.current
      ?.querySelector<HTMLElement>(`[data-index="${active}"]`)
      ?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const openRow = (row: Row) => {
    const state: ChatLocationState | null = row.match
      ? { focusMessageId: row.match.messageId }
      : null;
    navigate(`/chat/${row.conversation.id}`, { state });
    onClose();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((i) => Math.min(i + 1, rows.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((i) => Math.max(i - 1, 0));
    } else if (
      e.key === 'Enter' &&
      !e.nativeEvent.isComposing &&
      rows[active]
    ) {
      e.preventDefault();
      openRow(rows[active]);
    }
  };

  const day = (iso: string) => {
    const d = new Date(iso);
    const tz = user?.timezone;
    const sameDay = (a: Date, b: Date) =>
      a.toLocaleDateString('en-CA', { timeZone: tz }) ===
      b.toLocaleDateString('en-CA', { timeZone: tz });
    const now = new Date();
    return new Intl.DateTimeFormat(
      i18n.language,
      sameDay(d, now)
        ? { hour: '2-digit', minute: '2-digit', timeZone: tz }
        : {
            day: 'numeric',
            month: 'short',
            ...(d.getFullYear() !== now.getFullYear() && { year: 'numeric' }),
            timeZone: tz,
          },
    ).format(d);
  };

  let status: ReactNode = null;
  if (searching && search.isError) status = t('search.failed');
  else if (
    searching &&
    !search.isPending &&
    !search.isPlaceholderData &&
    rows.length === 0
  )
    status = t('search.nothing', { q: query });
  else if (!searching && q.trim().length > 0)
    status = t('search.tooShort', { count: CHAT_SEARCH_MIN_LENGTH });

  return (
    <Box
      sx={{ display: 'flex', flexDirection: 'column', minHeight: 0, flex: 1 }}
      onKeyDown={onKeyDown}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1.5,
          px: 2,
          py: 1.5,
          borderBottom: `1px solid ${alpha(colors.outline, 0.3)}`,
        }}
      >
        {search.isFetching ? (
          <CircularProgress size={18} sx={{ color: colors.accentText }} />
        ) : (
          <SearchIcon sx={{ fontSize: 20, color: colors.textSecondary }} />
        )}
        <InputBase
          autoFocus
          fullWidth
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t('search.placeholder')}
          inputProps={{
            'aria-label': t('search.placeholder'),
            role: 'combobox',
            'aria-expanded': rows.length > 0,
            'aria-controls': 'chat-search-results',
            'aria-activedescendant': rows[active]
              ? `chat-search-${rows[active].conversation.id}`
              : undefined,
            maxLength: 200,
          }}
          sx={{ fontSize: 15, color: colors.text }}
        />
        <IconButton
          aria-label={t('search.close')}
          onClick={onClose}
          size="small"
          sx={{ color: colors.textSecondary }}
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </Box>

      <Box
        sx={{
          ...mono,
          px: 2.5,
          pt: 1.5,
          pb: 0.5,
          textTransform: 'uppercase',
          color: colors.textMuted,
        }}
      >
        {searching ? t('search.results') : t('search.recent')}
      </Box>

      <Box
        ref={list}
        id="chat-search-results"
        role="listbox"
        aria-label={searching ? t('search.results') : t('search.recent')}
        sx={{
          flex: 1,
          minHeight: 0,
          overflowY: 'auto',
          px: 1,
          pb: 1,
          opacity: search.isPlaceholderData ? 0.6 : 1,
          transition: 'opacity 150ms',
        }}
      >
        {rows.map((row, i) => {
          const c = row.conversation;
          const selected = i === active;
          return (
            <ButtonBase
              key={c.id}
              id={`chat-search-${c.id}`}
              data-index={i}
              role="option"
              aria-selected={selected}
              onClick={() => openRow(row)}
              onMouseMove={() => setActive(i)}
              sx={{
                width: '100%',
                display: 'flex',
                alignItems: 'flex-start',
                gap: 1.5,
                px: 1.5,
                py: 1.25,
                textAlign: 'left',
                borderRadius: `${radius.sm}px`,
                bgcolor: selected ? alpha(colors.accent, 0.08) : 'transparent',
                boxShadow: selected
                  ? `inset 0 0 0 1px ${alpha(colors.accent, 0.25)}`
                  : 'none',
              }}
            >
              <Box sx={{ pt: '2px', color: colors.textSecondary }}>
                {c.kind === 'chat' ? (
                  <ChatBubbleOutlineOutlinedIcon sx={{ fontSize: 16 }} />
                ) : (
                  <BriefingIcon kind={c.kind} size={16} />
                )}
              </Box>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Box
                  sx={{
                    display: 'flex',
                    alignItems: 'baseline',
                    gap: 1,
                  }}
                >
                  <Box
                    component="span"
                    sx={{
                      flex: 1,
                      minWidth: 0,
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                      fontSize: 14,
                      fontWeight: 500,
                      color: colors.text,
                    }}
                  >
                    <Highlight text={titleOf(c)} q={searching ? query : ''} />
                  </Box>
                  <Box
                    component="span"
                    sx={{ ...mono, flexShrink: 0, color: colors.textMuted }}
                  >
                    {day(row.match?.createdAt ?? c.updatedAt)}
                  </Box>
                </Box>
                {row.match && (
                  <Box
                    sx={{
                      mt: 0.5,
                      fontSize: 13,
                      lineHeight: '19px',
                      color: colors.textSecondary,
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                      overflowWrap: 'anywhere',
                    }}
                  >
                    <Box
                      component="span"
                      sx={{ ...mono, color: colors.accentText, mr: 0.75 }}
                    >
                      {row.match.role === 'user'
                        ? t('search.you')
                        : t('chat.assistant')}
                    </Box>
                    <Highlight text={row.match.snippet} q={query} />
                  </Box>
                )}
                {row.matches > 1 && (
                  <Box sx={{ ...mono, mt: 0.5, color: colors.textMuted }}>
                    {t('search.matches', { count: row.matches })}
                  </Box>
                )}
              </Box>
            </ButtonBase>
          );
        })}
        {status && (
          <Box
            role="status"
            sx={{
              px: 1.5,
              py: 3,
              textAlign: 'center',
              fontSize: 13,
              color: colors.textSecondary,
            }}
          >
            {status}
          </Box>
        )}
      </Box>
    </Box>
  );
}
