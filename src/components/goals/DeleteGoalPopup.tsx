import { useTranslation } from 'react-i18next';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';

import { colors } from '../../theme';
import BasePopup from '../popups/BasePopup';
import type { GoalKind } from './GoalFormPopup';

/** Asks before deleting; a goal or project takes its children with it. */
export function DeleteGoalPopup({
  target,
  onClose,
  onConfirm,
}: {
  target: { kind: GoalKind; title: string; children: number } | null;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const { t } = useTranslation();
  return (
    <BasePopup isVisible={target !== null} onClose={onClose}>
      {target && (
        <Box
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="goal-delete-title"
          aria-describedby="goal-delete-text"
          sx={{ p: 1, maxWidth: 440 }}
        >
          <Box
            component="h2"
            id="goal-delete-title"
            sx={{
              m: 0,
              fontWeight: 600,
              fontSize: 18,
              lineHeight: '26px',
              letterSpacing: '-0.45px',
              color: colors.textStrong,
            }}
          >
            {t(`goals.delete.title.${target.kind}`)}
          </Box>
          <Box
            component="p"
            id="goal-delete-text"
            sx={{
              m: 0,
              mt: 1,
              fontSize: 14,
              lineHeight: '22px',
              color: colors.textSecondary,
              overflowWrap: 'anywhere',
            }}
          >
            {t('goals.delete.text', { title: target.title })}
            {target.children > 0 &&
              ` ${t('goals.delete.children', { count: target.children })}`}
          </Box>
          <Box
            sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, mt: 3 }}
          >
            <Button variant="outlined" onClick={onClose} autoFocus>
              {t('edit.cancel')}
            </Button>
            <Button
              variant="contained"
              color="error"
              onClick={() => {
                onConfirm();
                onClose();
              }}
            >
              {t('goals.delete.confirm')}
            </Button>
          </Box>
        </Box>
      )}
    </BasePopup>
  );
}
