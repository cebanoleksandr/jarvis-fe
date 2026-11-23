import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';

import { colors } from '../../theme';
import BasePopup from './BasePopup';

interface ConfirmPopupProps {
  isVisible: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  text: ReactNode;
  confirmLabel: string;
  /** Red confirm button for destructive actions. */
  danger?: boolean;
  /** Keeps the popup open with a spinner while the request runs. */
  pending?: boolean;
  confirmDisabled?: boolean;
  /** Extra content between the text and the buttons (e.g. a field). */
  children?: ReactNode;
}

/** Yes/no question in the app's glass popup. */
export default function ConfirmPopup({
  isVisible,
  onClose,
  onConfirm,
  title,
  text,
  confirmLabel,
  danger = false,
  pending = false,
  confirmDisabled = false,
  children,
}: ConfirmPopupProps) {
  const { t } = useTranslation();
  return (
    <BasePopup isVisible={isVisible} onClose={() => !pending && onClose()}>
      <Box
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        aria-describedby="confirm-text"
        sx={{ p: 1, maxWidth: 460 }}
      >
        <Box
          component="h2"
          id="confirm-title"
          sx={{
            m: 0,
            fontWeight: 600,
            fontSize: 18,
            lineHeight: '26px',
            letterSpacing: '-0.45px',
            color: colors.textStrong,
          }}
        >
          {title}
        </Box>
        <Box
          id="confirm-text"
          sx={{
            mt: 1,
            fontSize: 14,
            lineHeight: '22px',
            color: colors.textSecondary,
            overflowWrap: 'anywhere',
          }}
        >
          {text}
        </Box>
        {children && <Box sx={{ mt: 2 }}>{children}</Box>}
        <Box
          sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, mt: 3 }}
        >
          <Button
            variant="outlined"
            onClick={onClose}
            disabled={pending}
            autoFocus={!children}
          >
            {t('edit.cancel')}
          </Button>
          <Button
            variant="contained"
            color={danger ? 'error' : 'primary'}
            onClick={onConfirm}
            disabled={pending || confirmDisabled}
            startIcon={
              pending ? (
                <CircularProgress size={14} color="inherit" />
              ) : undefined
            }
          >
            {confirmLabel}
          </Button>
        </Box>
      </Box>
    </BasePopup>
  );
}
