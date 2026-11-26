import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Skeleton from '@mui/material/Skeleton';
import { alpha } from '@mui/material/styles';
import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import FolderOutlinedIcon from '@mui/icons-material/FolderOutlined';
import HubOutlinedIcon from '@mui/icons-material/HubOutlined';
import TaskAltIcon from '@mui/icons-material/TaskAlt';
import ViewKanbanOutlinedIcon from '@mui/icons-material/ViewKanbanOutlined';

import {
  useDisconnectGoogle,
  useDisconnectTrello,
  useGoogleConnection,
  useStartTrello,
  useTrelloConnection,
} from '../../queries';
import { authService } from '../../services';
import { setAlertAC } from '../../store/alertSlice';
import { useAppDispatch } from '../../store/hooks';
import { colors, fonts, radius } from '../../theme';
import ConfirmPopup from '../popups/ConfirmPopup';
import { StatusDot } from '../ui/StatusDot';
import { card, sectionTitle } from './styles';

/**
 * Services the assistant can use. Calendar and Tasks share one Google grant,
 * so disconnecting revokes both; Trello is connected separately.
 */
export function ConnectionsCard({ compact = false }: { compact?: boolean }) {
  const { t, i18n } = useTranslation();
  const dispatch = useAppDispatch();
  const connection = useGoogleConnection();
  const disconnect = useDisconnectGoogle();
  const [confirmOpen, setConfirmOpen] = useState(false);

  const trello = useTrelloConnection();
  const data = connection.data;
  const active = data
    ? Number(data.services.calendar) +
      Number(data.services.tasks) +
      Number(!!trello.data?.connected)
    : 0;
  const since =
    data?.connectedAt &&
    new Intl.DateTimeFormat(i18n.language, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(new Date(data.connectedAt));

  return (
    <Box
      component="section"
      aria-labelledby="connections-title"
      sx={{ ...card, p: 2, display: 'flex', flexDirection: 'column', gap: 1.5 }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
        <HubOutlinedIcon fontSize="small" sx={{ color: colors.accentText }} />
        <Box
          component="h2"
          id="connections-title"
          sx={{ ...sectionTitle, flex: 1 }}
        >
          {t('connections.title')}
        </Box>
        {data && (
          <Box
            component="span"
            sx={{
              fontFamily: fonts.mono,
              fontSize: 10,
              px: 0.75,
              borderRadius: `${radius.sm}px`,
              color: active ? colors.success : colors.textMuted,
              border: `1px solid ${alpha(active ? colors.success : colors.outline, 0.4)}`,
            }}
          >
            {t('connections.active', { count: active })}
          </Box>
        )}
      </Box>
      <Box sx={{ fontSize: 12, color: colors.textSecondary, mt: -0.5 }}>
        {t('connections.subtitle')}
      </Box>

      {connection.isPending ? (
        [0, 1].map((i) => (
          <Skeleton
            key={i}
            variant="rounded"
            height={56}
            sx={{ bgcolor: alpha(colors.outline, 0.25) }}
          />
        ))
      ) : (
        <>
          <ServiceRow
            icon={<CalendarMonthOutlinedIcon fontSize="small" />}
            name="Google Calendar"
            on={!!data?.services.calendar}
            detail={t(
              data?.services.calendar
                ? 'connections.calendarOn'
                : 'connections.off',
            )}
          />
          <ServiceRow
            icon={<TaskAltIcon fontSize="small" />}
            name="Google Tasks"
            on={!!data?.services.tasks}
            detail={t(
              data?.services.tasks ? 'connections.tasksOn' : 'connections.off',
            )}
          />
          <TrelloRow />
          <ServiceRow
            icon={<EmailOutlinedIcon fontSize="small" />}
            name="Gmail"
            soon
            detail={t('connections.later')}
          />
          {!compact && (
            <ServiceRow
              icon={<FolderOutlinedIcon fontSize="small" />}
              name="Google Drive"
              soon
              detail={t('connections.later')}
            />
          )}
        </>
      )}

      {data && (
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 1,
            pt: 0.5,
          }}
        >
          {since && data.connected && (
            <Box
              sx={{
                flex: 1,
                fontFamily: fonts.mono,
                fontSize: 10,
                color: colors.textMuted,
              }}
            >
              {t('connections.since', { date: since })}
            </Box>
          )}
          {data.connected ? (
            <Button
              size="small"
              color="error"
              variant="text"
              onClick={() => setConfirmOpen(true)}
            >
              {t('connections.disconnect')}
            </Button>
          ) : (
            <Button
              size="small"
              variant="contained"
              onClick={() => authService.loginWithGoogle()}
            >
              {t('connections.connect')}
            </Button>
          )}
        </Box>
      )}

      <ConfirmPopup
        isVisible={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() =>
          disconnect.mutate(undefined, {
            onSuccess: () => setConfirmOpen(false),
            onError: () => {
              setConfirmOpen(false);
              dispatch(
                setAlertAC({
                  text: 'connections.disconnectFailed',
                  mode: 'error',
                }),
              );
            },
          })
        }
        pending={disconnect.isPending}
        title={t('connections.confirmTitle')}
        text={t('connections.confirmText')}
        confirmLabel={t('connections.disconnect')}
        danger
      />
    </Box>
  );
}

/** Trello has its own grant: connect and disconnect right in the row. */
function TrelloRow() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const { data } = useTrelloConnection();
  const start = useStartTrello();
  const disconnect = useDisconnectTrello();
  const [confirmOpen, setConfirmOpen] = useState(false);
  if (!data) return null;

  if (!data.available)
    return (
      <ServiceRow
        icon={<ViewKanbanOutlinedIcon fontSize="small" />}
        name="Trello"
        soon
        tag={t('trello.notSetUp')}
        detail={t('trello.unavailable')}
      />
    );

  return (
    <>
      <ServiceRow
        icon={<ViewKanbanOutlinedIcon fontSize="small" />}
        name="Trello"
        on={data.connected}
        detail={
          data.connected
            ? t('trello.on', { username: data.username })
            : t('connections.off')
        }
        action={
          data.connected ? (
            <Button
              size="small"
              color="error"
              variant="text"
              onClick={() => setConfirmOpen(true)}
            >
              {t('trello.disconnect')}
            </Button>
          ) : (
            <Button
              size="small"
              variant="outlined"
              disabled={start.isPending}
              onClick={() =>
                start.mutate(undefined, {
                  onError: () =>
                    dispatch(
                      setAlertAC({
                        text: 'trello.connectFailed',
                        mode: 'error',
                      }),
                    ),
                })
              }
            >
              {t('trello.connect')}
            </Button>
          )
        }
      />
      <ConfirmPopup
        isVisible={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={() =>
          disconnect.mutate(undefined, {
            onSuccess: () => setConfirmOpen(false),
            onError: () => {
              setConfirmOpen(false);
              dispatch(
                setAlertAC({
                  text: 'connections.disconnectFailed',
                  mode: 'error',
                }),
              );
            },
          })
        }
        pending={disconnect.isPending}
        title={t('trello.confirmTitle')}
        text={t('trello.confirmText')}
        confirmLabel={t('trello.disconnect')}
        danger
      />
    </>
  );
}

function ServiceRow({
  icon,
  name,
  detail,
  on = false,
  soon = false,
  action,
  tag,
}: {
  icon: ReactNode;
  name: string;
  detail: string;
  on?: boolean;
  soon?: boolean;
  /** A button at the end of the row. */
  action?: ReactNode;
  /** Label of the muted chip on rows that cannot be used yet. */
  tag?: string;
}) {
  const { t } = useTranslation();
  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1.25,
        p: 1.25,
        borderRadius: `${radius.md}px`,
        bgcolor: alpha(colors.surfaceContainer, soon ? 0.3 : 0.7),
        border: `1px solid ${alpha(colors.outline, 0.3)}`,
        opacity: soon ? 0.6 : 1,
      }}
    >
      <Box
        sx={{
          width: 32,
          height: 32,
          display: 'grid',
          placeItems: 'center',
          borderRadius: `${radius.sm + 2}px`,
          color: on ? colors.accentText : colors.textSecondary,
          bgcolor: alpha(on ? colors.accent : colors.outline, 0.12),
        }}
      >
        {icon}
      </Box>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Box sx={{ fontSize: 13, fontWeight: 500, color: colors.text }}>
          {name}
        </Box>
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.75,
            fontFamily: fonts.mono,
            fontSize: 10,
            color: colors.textSecondary,
          }}
        >
          {!soon && (
            <StatusDot
              color={on ? colors.success : colors.textMuted}
              size={5}
              glow={on}
            />
          )}
          {detail}
        </Box>
      </Box>
      {soon && (
        <Box
          component="span"
          sx={{
            fontFamily: fonts.mono,
            fontSize: 10,
            px: 0.75,
            borderRadius: `${radius.sm}px`,
            color: colors.textMuted,
            border: `1px solid ${alpha(colors.outline, 0.5)}`,
            whiteSpace: 'nowrap',
          }}
        >
          {tag ?? t('connections.soon')}
        </Box>
      )}
      {action}
    </Box>
  );
}
