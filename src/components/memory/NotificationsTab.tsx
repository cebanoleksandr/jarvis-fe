import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import Skeleton from '@mui/material/Skeleton';
import Switch from '@mui/material/Switch';
import TextField from '@mui/material/TextField';
import { alpha } from '@mui/material/styles';
import BedtimeOutlinedIcon from '@mui/icons-material/BedtimeOutlined';
import EventRepeatOutlinedIcon from '@mui/icons-material/EventRepeatOutlined';
import WbSunnyOutlinedIcon from '@mui/icons-material/WbSunnyOutlined';
import type { ReactNode } from 'react';

import {
  useNotificationSettings,
  useRunBriefing,
  useUpdateNotificationSettings,
} from '../../queries';
import type { BriefingKind, NotificationSettingsUpdate } from '../../services';
import { setAlertAC } from '../../store/alertSlice';
import { useAppDispatch } from '../../store/hooks';
import { colors, radius } from '../../theme';
import { card } from './styles';

/** Morning briefing, evening check-in and weekly review schedule. */
export function NotificationsTab() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const settings = useNotificationSettings();
  const update = useUpdateNotificationSettings();
  const run = useRunBriefing();

  if (settings.isPending)
    return (
      <Skeleton
        variant="rounded"
        height={320}
        sx={{ bgcolor: alpha(colors.outline, 0.25) }}
      />
    );
  const s = settings.data;
  if (!s) return null;

  const save = (patch: NotificationSettingsUpdate) =>
    update.mutate(patch, {
      onError: () =>
        dispatch(setAlertAC({ text: 'today.saveFailed', mode: 'error' })),
    });
  const runNow = (kind: BriefingKind) =>
    run.mutate(kind, {
      onSuccess: ({ conversationId }) => navigate(`/chat/${conversationId}`),
      onError: () =>
        dispatch(setAlertAC({ text: 'today.briefFailed', mode: 'error' })),
    });

  // Sunday-first weekday names in the UI language (2023-01-01 was a Sunday).
  const weekdays = Array.from({ length: 7 }, (_, d) =>
    new Intl.DateTimeFormat(i18n.language, {
      weekday: 'long',
      timeZone: 'UTC',
    }).format(new Date(Date.UTC(2023, 0, 1 + d))),
  );

  const time = (
    value: string,
    onChange: (v: string) => void,
    disabled: boolean,
  ) => (
    <TextField
      type="time"
      size="small"
      defaultValue={value}
      key={value}
      disabled={disabled}
      onBlur={(e) =>
        /^\d{2}:\d{2}$/.test(e.target.value) &&
        e.target.value !== value &&
        onChange(e.target.value)
      }
      slotProps={{ htmlInput: { 'aria-label': t('notifications.time') } }}
      sx={{ width: 130, '& input': { colorScheme: 'dark' } }}
    />
  );

  return (
    <Box
      sx={{ display: 'flex', flexDirection: 'column', gap: 2, maxWidth: 820 }}
    >
      <Box sx={{ fontSize: 13, color: colors.textSecondary }}>
        {t('notifications.intro')}
      </Box>
      <Row
        icon={<WbSunnyOutlinedIcon fontSize="small" />}
        title={t('notifications.morning')}
        text={t('notifications.morningText')}
        enabled={s.morningEnabled}
        onToggle={(v) => save({ morningEnabled: v })}
        controls={time(
          s.morningTime,
          (v) => save({ morningTime: v }),
          !s.morningEnabled,
        )}
        onRun={() => runNow('morning')}
        running={run.isPending && run.variables === 'morning'}
      />
      <Row
        icon={<BedtimeOutlinedIcon fontSize="small" />}
        title={t('today.evening.title')}
        text={t('notifications.eveningText')}
        enabled={s.eveningEnabled}
        onToggle={(v) => save({ eveningEnabled: v })}
        controls={time(
          s.eveningTime,
          (v) => save({ eveningTime: v }),
          !s.eveningEnabled,
        )}
        onRun={() => runNow('evening')}
        running={run.isPending && run.variables === 'evening'}
      />
      <Row
        icon={<EventRepeatOutlinedIcon fontSize="small" />}
        title={t('notifications.weekly')}
        text={t('notifications.weeklyText')}
        enabled={s.weeklyEnabled}
        onToggle={(v) => save({ weeklyEnabled: v })}
        controls={
          <>
            <TextField
              select
              size="small"
              value={s.weeklyDay}
              disabled={!s.weeklyEnabled}
              onChange={(e) => save({ weeklyDay: Number(e.target.value) })}
              slotProps={{
                htmlInput: { 'aria-label': t('notifications.day') },
              }}
              sx={{
                minWidth: 150,
                '& .MuiSelect-select': { textTransform: 'capitalize' },
              }}
            >
              {weekdays.map((name, d) => (
                <MenuItem
                  key={d}
                  value={d}
                  sx={{ textTransform: 'capitalize' }}
                >
                  {name}
                </MenuItem>
              ))}
            </TextField>
            {time(
              s.weeklyTime,
              (v) => save({ weeklyTime: v }),
              !s.weeklyEnabled,
            )}
          </>
        }
        onRun={() => runNow('weekly')}
        running={run.isPending && run.variables === 'weekly'}
      />
    </Box>
  );
}

function Row({
  icon,
  title,
  text,
  enabled,
  onToggle,
  controls,
  onRun,
  running,
}: {
  icon: ReactNode;
  title: string;
  text: string;
  enabled: boolean;
  onToggle: (v: boolean) => void;
  controls: ReactNode;
  onRun: () => void;
  running: boolean;
}) {
  const { t } = useTranslation();
  return (
    <Box
      component="section"
      aria-label={title}
      sx={{
        ...card,
        p: 2,
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        gap: 2,
        transition: 'border-color 300ms',
        borderColor: alpha(
          enabled ? colors.accent : colors.outline,
          enabled ? 0.25 : 0.3,
        ),
      }}
    >
      <Box
        sx={{
          width: 40,
          height: 40,
          display: 'grid',
          placeItems: 'center',
          borderRadius: `${radius.md}px`,
          color: enabled ? colors.accentText : colors.textMuted,
          bgcolor: alpha(enabled ? colors.accent : colors.outline, 0.12),
          transition: 'color 300ms, background-color 300ms',
        }}
      >
        {icon}
      </Box>
      <Box sx={{ flex: '1 1 220px', minWidth: 0 }}>
        <Box sx={{ fontSize: 14, fontWeight: 600, color: colors.textStrong }}>
          {title}
        </Box>
        <Box sx={{ fontSize: 12, color: colors.textSecondary, mt: 0.25 }}>
          {text}
        </Box>
      </Box>
      <Box
        sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1 }}
      >
        {controls}
        <Button size="small" onClick={onRun} disabled={running}>
          {t('notifications.runNow')}
        </Button>
        <Switch
          checked={enabled}
          onChange={(e) => onToggle(e.target.checked)}
          slotProps={{ input: { 'aria-label': title } }}
        />
      </Box>
    </Box>
  );
}
