import {
  Fragment,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink, useLocation, useNavigate } from 'react-router-dom';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import { alpha, keyframes } from '@mui/material/styles';

import {
  useChatStream,
  useConversations,
  useCurrentUser,
  useMarkConversationRead,
  useMessages,
  usePendingActions,
} from '../../queries';
import { ApiError, type PendingAction } from '../../services';
import { colors, radius } from '../../theme';
import { ActionCard } from './ActionCard';
import { ChatComposer } from './ChatComposer';
import { ChatEmptyState } from './ChatEmptyState';
import { AssistantTurn, DaySeparator, LiveTurn, UserBubble } from './ChatTurns';
import { dayKey } from './format';
import { buildTurns } from './turns';

/** Router state handed to a chat when navigating to it. */
export interface ChatLocationState {
  /** First message typed on the "new chat" screen. */
  initialMessage?: string;
  /** From search: scroll to this message and flash it. */
  focusMessageId?: string;
}

const flash = keyframes`
  0%, 60% { background-color: ${alpha(colors.accent, 0.12)}; box-shadow: 0 0 0 1px ${alpha(colors.accent, 0.45)}; }
  100% { background-color: transparent; box-shadow: 0 0 0 1px transparent; }
`;

const STICK_THRESHOLD = 120;

/** One conversation: history, live reply, confirmation cards and the composer. */
export function ChatView({ conversationId }: { conversationId: string }) {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const { data: user } = useCurrentUser();
  const { data: conversations } = useConversations();
  const conversation = conversations?.find((c) => c.id === conversationId);
  // Briefings are generated in the background: poll until the reply lands.
  const isBriefing = conversation !== undefined && conversation.kind !== 'chat';

  const messages = useMessages(conversationId, { pollUntilReply: isBriefing });
  const { data: actions = [] } = usePendingActions(conversationId);
  const { state, send, confirm, cancel, abort } = useChatStream(conversationId);

  const turns = useMemo(() => buildTurns(messages.data ?? []), [messages.data]);

  // Opening a briefing clears its "new" mark.
  const { mutate: markRead } = useMarkConversationRead();
  const unread = conversation !== undefined && !conversation.readAt;
  useEffect(() => {
    if (unread) markRead(conversationId);
  }, [unread, conversationId, markRead]);

  // Cards hang under the assistant message that proposed them; cards whose
  // message is not loaded yet (mid-stream) go under the live reply.
  const { byMessage, loose } = useMemo(() => {
    const shown = new Set(
      turns.flatMap((tr) => (tr.kind === 'assistant' ? tr.messageIds : [])),
    );
    const byMessage = new Map<string, PendingAction[]>();
    const loose: PendingAction[] = [];
    for (const a of actions) {
      if (shown.has(a.messageId)) {
        byMessage.set(a.messageId, [...(byMessage.get(a.messageId) ?? []), a]);
      } else loose.push(a);
    }
    return { byMessage, loose };
  }, [actions, turns]);

  // First message typed on the "new chat" screen.
  const handedOver = useRef(false);
  useEffect(() => {
    const initial = (location.state as ChatLocationState | null)
      ?.initialMessage;
    if (!initial || handedOver.current) return;
    handedOver.current = true;
    navigate(location.pathname, { replace: true, state: null });
    void send(initial);
  }, [location.state, location.pathname, navigate, send]);

  // Follow the conversation while the user is at the bottom.
  const scroller = useRef<HTMLDivElement>(null);
  const stick = useRef(true);

  // Opened from search: once the history is there, scroll to the found
  // message and flash it. Keyed by the navigation, so searching the same
  // chat again scrolls again.
  const focusId = (location.state as ChatLocationState | null)?.focusMessageId;
  const [flashed, setFlashed] = useState<{ id: string; key: string } | null>(
    null,
  );
  const hasTurns = turns.length > 0;
  useEffect(() => {
    if (!focusId || !hasTurns) return;
    const el = scroller.current?.querySelector<HTMLElement>(
      `[data-message-ids~="${CSS.escape(focusId)}"]`,
    );
    if (!el) return;
    stick.current = false;
    el.scrollIntoView({ block: 'center' });
    setFlashed({ id: focusId, key: location.key });
    // Back/forward should not jump there again.
    navigate(location.pathname, { replace: true, state: null });
  }, [focusId, hasTurns, location.key, location.pathname, navigate]);
  useLayoutEffect(() => {
    const el = scroller.current;
    if (el && stick.current) el.scrollTop = el.scrollHeight;
  }, [turns, actions, state.text, state.toolCalls.length, state.isStreaming]);

  const renderCards = (list: PendingAction[]) =>
    list.map((a) => (
      <ActionCard
        key={a.id}
        action={a}
        busy={state.isStreaming}
        onConfirm={(args) => void confirm(a.id, args)}
        onCancel={() => void cancel(a.id)}
      />
    ));

  const notFound =
    messages.error instanceof ApiError && messages.error.status === 404;
  const showLive =
    state.isStreaming || state.text || state.toolCalls.length > 0;
  const waitingForBriefing =
    isBriefing && !turns.some((tr) => tr.kind === 'assistant');

  let body;
  if (messages.isPending) {
    body = (
      <Box sx={{ height: '100%', display: 'grid', placeItems: 'center' }}>
        <CircularProgress size={24} />
      </Box>
    );
  } else if (notFound) {
    body = (
      <Box
        sx={{
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 2,
          color: colors.textSecondary,
        }}
      >
        {t('chat.notFound')}
        <Button component={RouterLink} to="/chat" variant="outlined">
          {t('chat.startNew')}
        </Button>
      </Box>
    );
  } else if (messages.isError) {
    body = (
      <Box sx={{ maxWidth: 760, mx: 'auto', p: 3 }}>
        <Alert
          severity="error"
          variant="outlined"
          action={
            <Button
              color="inherit"
              size="small"
              onClick={() => void messages.refetch()}
            >
              {t('chat.retry')}
            </Button>
          }
        >
          {t('chat.loadFailed')}
        </Alert>
      </Box>
    );
  } else if (
    !turns.length &&
    !showLive &&
    !loose.length &&
    !waitingForBriefing
  ) {
    body = <ChatEmptyState />;
  } else {
    body = (
      <Box
        sx={{
          maxWidth: 760,
          mx: 'auto',
          px: { xs: 2, sm: 3 },
          py: 4,
          display: 'flex',
          flexDirection: 'column',
          gap: 4,
        }}
      >
        {turns.map((turn, i) => {
          // A separator wherever the day changes (in the user's timezone).
          const newDay =
            i === 0 ||
            dayKey(turn.createdAt, user?.timezone) !==
              dayKey(turns[i - 1].createdAt, user?.timezone);
          return (
            <Fragment key={turn.id}>
              {newDay && (
                <DaySeparator at={turn.createdAt} timeZone={user?.timezone} />
              )}
              <Box
                data-message-ids={
                  turn.kind === 'user' ? turn.id : turn.messageIds.join(' ')
                }
                key={
                  // Remount the flashed turn so the animation replays.
                  flashed && turnHas(turn, flashed.id) ? flashed.key : 'turn'
                }
                sx={{
                  borderRadius: `${radius.md}px`,
                  m: -1,
                  p: 1,
                  animation:
                    flashed && turnHas(turn, flashed.id)
                      ? `${flash} 2.4s ease-out`
                      : 'none',
                }}
              >
                {turn.kind === 'user' ? (
                  <UserBubble turn={turn} timeZone={user?.timezone} />
                ) : (
                  <AssistantTurn
                    turn={turn}
                    timeZone={user?.timezone}
                    renderAfter={(messageId) =>
                      renderCards(byMessage.get(messageId) ?? [])
                    }
                  />
                )}
              </Box>
            </Fragment>
          );
        })}
        {(showLive || loose.length > 0 || waitingForBriefing) && (
          <LiveTurn
            text={state.text}
            toolCalls={state.toolCalls}
            streaming={state.isStreaming || waitingForBriefing}
          >
            {renderCards(loose)}
          </LiveTurn>
        )}
        {state.error && (
          <Alert severity="error" variant="outlined">
            {t('chat.failed', { message: state.error.message })}
          </Alert>
        )}
      </Box>
    );
  }

  return (
    <Box
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        bgcolor: colors.surface,
      }}
    >
      <Box
        ref={scroller}
        onScroll={(e) => {
          const el = e.currentTarget;
          stick.current =
            el.scrollHeight - el.scrollTop - el.clientHeight < STICK_THRESHOLD;
        }}
        sx={{ flex: 1, minHeight: 0, overflowY: 'auto' }}
      >
        {body}
      </Box>
      <ChatComposer
        onSend={(text) => {
          stick.current = true;
          void send(text);
        }}
        streaming={state.isStreaming}
        onStop={abort}
        disabled={notFound || messages.isPending}
        autoFocus
      />
    </Box>
  );
}

const turnHas = (turn: ReturnType<typeof buildTurns>[number], id: string) =>
  turn.kind === 'user' ? turn.id === id : turn.messageIds.includes(id);
