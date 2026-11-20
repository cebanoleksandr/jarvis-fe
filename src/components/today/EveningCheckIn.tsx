import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion } from 'framer-motion';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import { alpha } from '@mui/material/styles';
import BedtimeOutlinedIcon from '@mui/icons-material/BedtimeOutlined';

import {
  useNotificationSettings,
  useUpdateNotificationSettings,
} from '../../queries';
import { setAlertAC } from '../../store/alertSlice';
import { useAppDispatch } from '../../store/hooks';
import { colors, radius } from '../../theme';
import { formatMinutes } from './day';
import { monoLabel } from './styles';

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

/** The evening briefing: on/off and its time, saved to notification settings. */
export function EveningCheckIn() {
  const { t, i18n } = useTranslation();
  const dispatch = useAppDispatch();
  const { data: settings } = useNotificationSettings();
  const update = useUpdateNotificationSettings();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');

  if (!settings) return null;
  const enabled = settings.eveningEnabled;
  const time = formatMinutes(toMinutes(settings.eveningTime), i18n.language);

  const save = (patch: Parameters<typeof update.mutate>[0]) =>
    update.mutate(patch, {
      onError: () =>
        dispatch(setAlertAC({ text: 'today.saveFailed', mode: 'error' })),
    });

  const commit = () => {
    setEditing(false);
    if (/^\d{2}:\d{2}$/.test(draft) && draft !== settings.eveningTime)
      save({ eveningTime: draft });
  };

  return (
    <Box
      component="section"
      aria-label={t('today.evening.title')}
      sx={{
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 2,
        p: 2,
        borderRadius: `${radius.lg}px`,
        bgcolor: alpha(colors.surfaceContainerLow, 0.6),
        border: `1px solid ${alpha(colors.outline, 0.3)}`,
      }}
    >
      <Box
        sx={{
          width: 40,
          height: 40,
          flexShrink: 0,
          display: 'grid',
          placeItems: 'center',
          borderRadius: `${radius.md}px`,
          color: enabled ? colors.accentText : colors.textMuted,
          bgcolor: alpha(enabled ? colors.accent : colors.outline, 0.12),
          transition: 'color 300ms, background-color 300ms',
        }}
      >
        <BedtimeOutlinedIcon fontSize="small" />
      </Box>
      <Box sx={{ flex: '1 1 240px', minWidth: 0 }}>
        <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
          <Box sx={{ fontSize: 14, fontWeight: 600, color: colors.textStrong }}>
            {t('today.evening.title')}
          </Box>
          <Box component="span" sx={monoLabel}>
            {t('today.evening.daily')}
          </Box>
        </Box>
        <Box sx={{ fontSize: 13, color: colors.textSecondary, mt: 0.25 }}>
          {enabled ? t('today.evening.text', { time }) : t('today.evening.off')}
        </Box>
      </Box>
      <AnimatePresence mode="wait" initial={false}>
        {editing ? (
          <motion.div
            key="edit"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.15 }}
          >
            <TextField
              type="time"
              size="small"
              autoFocus
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onBlur={commit}
              onKeyDown={(e) => {
                if (e.key === 'Enter') commit();
                if (e.key === 'Escape') setEditing(false);
              }}
              slotProps={{
                htmlInput: { 'aria-label': t('today.evening.changeTime') },
              }}
              sx={{ width: 130, '& input': { colorScheme: 'dark' } }}
            />
          </motion.div>
        ) : (
          <motion.div
            key="button"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.15 }}
          >
            <Button
              variant="outlined"
              size="small"
              disabled={!enabled}
              onClick={() => {
                setDraft(settings.eveningTime);
                setEditing(true);
              }}
            >
              {t('today.evening.changeTimeAt', { time })}
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
        <Switch
          checked={enabled}
          onChange={(e) => save({ eveningEnabled: e.target.checked })}
          slotProps={{ input: { 'aria-label': t('today.evening.title') } }}
        />
        <Box
          component="span"
          sx={{
            ...monoLabel,
            color: enabled ? colors.accentText : colors.textMuted,
          }}
        >
          {t(enabled ? 'today.evening.active' : 'today.evening.paused')}
        </Box>
      </Box>
    </Box>
  );
}
