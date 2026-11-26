import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink, useNavigate } from 'react-router-dom';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import { alpha } from '@mui/material/styles';
import DeleteForeverOutlinedIcon from '@mui/icons-material/DeleteForeverOutlined';
import DownloadOutlinedIcon from '@mui/icons-material/DownloadOutlined';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';

import { useDeleteAccount, useExportAccount, useProfile } from '../../queries';
import { setAlertAC } from '../../store/alertSlice';
import { useAppDispatch } from '../../store/hooks';
import { colors, radius } from '../../theme';
import ConfirmPopup from '../popups/ConfirmPopup';
import { card, sectionTitle } from './styles';

/** What is stored, export of all data, and permanent account deletion. */
export function PrivacyTab() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { data: profile } = useProfile();
  const exportAccount = useExportAccount();
  const deleteAccount = useDeleteAccount();
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');

  const matches =
    !!profile && email.trim().toLowerCase() === profile.email.toLowerCase();

  return (
    <Box
      sx={{ display: 'flex', flexDirection: 'column', gap: 2, maxWidth: 820 }}
    >
      <Box sx={{ ...card, p: 2.5, display: 'flex', gap: 2 }}>
        <LockOutlinedIcon sx={{ color: colors.accentText }} />
        <Box>
          <Box component="h2" sx={sectionTitle}>
            {t('privacy.storedTitle')}
          </Box>
          <Box
            component="ul"
            sx={{
              m: 0,
              mt: 1,
              pl: 2.5,
              fontSize: 13,
              lineHeight: '22px',
              color: colors.textSecondary,
              listStyle: 'disc',
            }}
          >
            {(['profile', 'chats', 'tokens', 'google'] as const).map((k) => (
              <li key={k}>{t(`privacy.stored.${k}`)}</li>
            ))}
          </Box>
          <Box
            component={RouterLink}
            to="/privacy"
            sx={{
              display: 'inline-block',
              mt: 1.5,
              fontSize: 13,
              color: colors.accentText,
              textDecoration: 'none',
              '&:hover': { textDecoration: 'underline' },
            }}
          >
            {t('privacy.policyLink')} →
          </Box>
        </Box>
      </Box>

      <Box
        sx={{
          ...card,
          p: 2.5,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: 2,
        }}
      >
        <Box sx={{ flex: '1 1 260px' }}>
          <Box component="h2" sx={sectionTitle}>
            {t('privacy.exportTitle')}
          </Box>
          <Box sx={{ fontSize: 13, color: colors.textSecondary, mt: 0.5 }}>
            {t('privacy.exportText')}
          </Box>
        </Box>
        <Button
          variant="outlined"
          startIcon={<DownloadOutlinedIcon />}
          disabled={exportAccount.isPending}
          onClick={() =>
            exportAccount.mutate(undefined, {
              onError: () =>
                dispatch(
                  setAlertAC({ text: 'privacy.exportFailed', mode: 'error' }),
                ),
            })
          }
        >
          {t('privacy.export')}
        </Button>
      </Box>

      <Box
        sx={{
          p: 2.5,
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: 2,
          borderRadius: `${radius.lg}px`,
          bgcolor: alpha(colors.error, 0.04),
          border: `1px solid ${alpha(colors.error, 0.35)}`,
        }}
      >
        <Box sx={{ flex: '1 1 260px' }}>
          <Box component="h2" sx={{ ...sectionTitle, color: colors.error }}>
            {t('privacy.deleteTitle')}
          </Box>
          <Box sx={{ fontSize: 13, color: colors.textSecondary, mt: 0.5 }}>
            {t('privacy.deleteText')}
          </Box>
        </Box>
        <Button
          variant="contained"
          color="error"
          startIcon={<DeleteForeverOutlinedIcon />}
          onClick={() => setOpen(true)}
        >
          {t('privacy.delete')}
        </Button>
      </Box>

      <ConfirmPopup
        isVisible={open}
        onClose={() => {
          setOpen(false);
          setEmail('');
        }}
        onConfirm={() =>
          profile &&
          deleteAccount.mutate(profile.email, {
            onSuccess: () => navigate('/login', { replace: true }),
            onError: () =>
              dispatch(
                setAlertAC({ text: 'privacy.deleteFailed', mode: 'error' }),
              ),
          })
        }
        pending={deleteAccount.isPending}
        confirmDisabled={!matches}
        title={t('privacy.confirmTitle')}
        text={t('privacy.confirmText', { email: profile?.email ?? '' })}
        confirmLabel={t('privacy.delete')}
        danger
      >
        <TextField
          autoFocus
          fullWidth
          size="small"
          type="email"
          label={t('privacy.typeEmail')}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="off"
        />
      </ConfirmPopup>
    </Box>
  );
}
