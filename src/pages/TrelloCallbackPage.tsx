import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink, useNavigate } from 'react-router-dom';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutlineOutlined';

import { useConnectTrello } from '../queries';
import { ApiError } from '../services';
import { setAlertAC } from '../store/alertSlice';
import { useAppDispatch } from '../store/hooks';
import { colors } from '../theme';

const CONNECTIONS = '/memory?tab=connections';

/** Token (fragment) and state (query) of the callback URL. */
function readCallback(): { token: string | null; state: string | null } {
  const hash = new URLSearchParams(window.location.hash.slice(1));
  const query = new URLSearchParams(window.location.search);
  return { token: hash.get('token'), state: query.get('state') };
}

/**
 * Where trello.com sends the user after they allow (or deny) access: the
 * token arrives in the URL fragment and goes straight to the backend.
 */
export default function TrelloCallbackPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const connect = useConnectTrello();
  const [callback] = useState(readCallback);
  const [failure, setFailure] = useState<string | null>(null);
  const started = useRef(false);
  const error =
    !callback.token || !callback.state ? t('trello.denied') : failure;

  useEffect(() => {
    // Strict mode runs effects twice; the token can be used only once.
    if (started.current) return;
    started.current = true;
    // Keep the token out of the address bar and the history.
    window.history.replaceState(
      window.history.state,
      '',
      window.location.pathname,
    );
    const { token, state } = callback;
    if (!token || !state) return;
    connect.mutate(
      { token, state },
      {
        onSuccess: () => {
          dispatch(setAlertAC({ text: 'trello.connected', mode: 'success' }));
          navigate(CONNECTIONS, { replace: true });
        },
        onError: (err) =>
          setFailure(
            err instanceof ApiError && err.status === 400
              ? err.message
              : t('trello.connectFailed'),
          ),
      },
    );
  }, [callback, connect, dispatch, navigate, t]);

  return (
    <Box
      sx={{
        height: '100%',
        display: 'grid',
        placeItems: 'center',
        bgcolor: colors.surface,
        p: 3,
      }}
    >
      {error ? (
        <Box
          role="alert"
          sx={{
            maxWidth: 420,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 2,
            textAlign: 'center',
            color: colors.textSecondary,
            fontSize: 14,
          }}
        >
          <ErrorOutlineIcon sx={{ fontSize: 32, color: colors.error }} />
          <Box sx={{ fontSize: 18, fontWeight: 600, color: colors.text }}>
            {t('trello.notConnected')}
          </Box>
          {error}
          <Button component={RouterLink} to={CONNECTIONS} variant="outlined">
            {t('trello.backToConnections')}
          </Button>
        </Box>
      ) : (
        <Box
          role="status"
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
            color: colors.textSecondary,
            fontSize: 14,
          }}
        >
          <CircularProgress size={20} />
          {t('trello.connecting')}
        </Box>
      )}
    </Box>
  );
}
