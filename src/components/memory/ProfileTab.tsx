import { useMemo, useState } from 'react';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { yupResolver } from '@hookform/resolvers/yup';
import type { TFunction } from 'i18next';
import * as yup from 'yup';
import { AnimatePresence, motion } from 'framer-motion';

import Alert from '@mui/material/Alert';
import Autocomplete from '@mui/material/Autocomplete';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import IconButton from '@mui/material/IconButton';
import Skeleton from '@mui/material/Skeleton';
import TextField from '@mui/material/TextField';
import { alpha } from '@mui/material/styles';
import AddIcon from '@mui/icons-material/Add';
import CloseIcon from '@mui/icons-material/Close';

import { useProfile, useUpdateProfile } from '../../queries';
import type { Profile } from '../../services';
import { colors } from '../../theme';
import { card, sectionTitle } from './styles';

// Limits mirror the backend schema.
const makeSchema = (t: TFunction) =>
  yup.object({
    name: yup.string().trim().max(200, t('edit.tooLong')).defined(),
    timezone: yup.string().required(t('edit.required')),
    about: yup.string().max(4000, t('edit.tooLong')).defined(),
    preferences: yup
      .array(
        yup.object({
          key: yup.string().trim().max(100, t('edit.tooLong')).defined(),
          value: yup.string().max(500, t('edit.tooLong')).defined(),
        }),
      )
      .max(50)
      .required(),
  });

type FormShape = yup.InferType<ReturnType<typeof makeSchema>>;

const toForm = (p: Profile): FormShape => ({
  name: p.name ?? '',
  timezone: p.timezone,
  about: p.about,
  preferences: Object.entries(p.preferences).map(([key, value]) => ({
    key,
    value,
  })),
});

const timeZones = (() => {
  try {
    return Intl.supportedValuesOf('timeZone');
  } catch {
    return [];
  }
})();

/** Name, time zone, "about me" and free-form preferences for the prompt. */
export function ProfileTab() {
  const profile = useProfile();
  if (profile.isPending)
    return (
      <Skeleton
        variant="rounded"
        height={420}
        sx={{ bgcolor: alpha(colors.outline, 0.25) }}
      />
    );
  if (!profile.data) return null;
  return <ProfileForm profile={profile.data} />;
}

function ProfileForm({ profile }: { profile: Profile }) {
  const { t } = useTranslation();
  const schema = useMemo(() => makeSchema(t), [t]);
  const update = useUpdateProfile();
  const [saved, setSaved] = useState(false);
  const {
    control,
    register,
    handleSubmit,
    reset,
    formState: { errors, isDirty, isSubmitting },
  } = useForm<FormShape>({
    resolver: yupResolver(schema),
    defaultValues: toForm(profile),
  });
  const prefs = useFieldArray({ control, name: 'preferences' });

  const submit = handleSubmit(async (v) => {
    setSaved(false);
    const preferences = Object.fromEntries(
      v.preferences
        .filter((p) => p.key.trim())
        .map((p) => [p.key.trim(), p.value]),
    );
    const next = await update.mutateAsync({
      name: v.name.trim() || null,
      timezone: v.timezone,
      about: v.about,
      preferences,
    });
    reset(toForm(next));
    setSaved(true);
  });

  return (
    <Box
      component="form"
      noValidate
      onSubmit={(e) => void submit(e).catch(() => undefined)}
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: 'minmax(0,1fr)',
          lg: 'minmax(0,1fr) minmax(0,1fr)',
        },
        gap: 3,
        alignItems: 'start',
      }}
    >
      <Box
        sx={{
          ...card,
          p: 2.5,
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
        }}
      >
        <Box component="h2" sx={sectionTitle}>
          {t('profile.basics')}
        </Box>
        <TextField
          label={t('profile.name')}
          {...register('name')}
          error={!!errors.name}
          helperText={errors.name?.message}
          size="small"
          fullWidth
        />
        <TextField
          label={t('profile.email')}
          value={profile.email}
          size="small"
          fullWidth
          disabled
        />
        <Controller
          name="timezone"
          control={control}
          render={({ field }) => (
            <Autocomplete
              options={timeZones}
              value={field.value}
              onChange={(_e, v) => field.onChange(v ?? '')}
              disableClearable
              size="small"
              renderInput={(params) => (
                <TextField
                  {...params}
                  label={t('profile.timezone')}
                  error={!!errors.timezone}
                  helperText={
                    errors.timezone?.message ?? t('profile.timezoneHint')
                  }
                />
              )}
            />
          )}
        />
        <TextField
          label={t('profile.about')}
          placeholder={t('profile.aboutPlaceholder')}
          {...register('about')}
          error={!!errors.about}
          helperText={errors.about?.message ?? t('profile.aboutHint')}
          multiline
          minRows={4}
          maxRows={12}
          fullWidth
        />
      </Box>

      <Box
        sx={{
          ...card,
          p: 2.5,
          display: 'flex',
          flexDirection: 'column',
          gap: 1.5,
        }}
      >
        <Box component="h2" sx={sectionTitle}>
          {t('profile.preferences')}
        </Box>
        <Box sx={{ fontSize: 12, color: colors.textSecondary, mt: -0.5 }}>
          {t('profile.preferencesHint')}
        </Box>
        <AnimatePresence initial={false}>
          {prefs.fields.map((f, i) => (
            <motion.div
              key={f.id}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              style={{ overflow: 'hidden' }}
            >
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: 'minmax(0, 2fr) minmax(0, 3fr) auto',
                  gap: 1,
                  alignItems: 'start',
                  pt: 0.5,
                }}
              >
                <TextField
                  placeholder={t('profile.prefKey')}
                  {...register(`preferences.${i}.key`)}
                  error={!!errors.preferences?.[i]?.key}
                  size="small"
                  slotProps={{
                    htmlInput: { 'aria-label': t('profile.prefKey') },
                  }}
                />
                <TextField
                  placeholder={t('profile.prefValue')}
                  {...register(`preferences.${i}.value`)}
                  error={!!errors.preferences?.[i]?.value}
                  size="small"
                  slotProps={{
                    htmlInput: { 'aria-label': t('profile.prefValue') },
                  }}
                />
                <IconButton
                  aria-label={t('goals.menu.delete')}
                  onClick={() => prefs.remove(i)}
                  sx={{ mt: 0.25 }}
                >
                  <CloseIcon fontSize="small" />
                </IconButton>
              </Box>
            </motion.div>
          ))}
        </AnimatePresence>
        <Box>
          <Button
            size="small"
            startIcon={<AddIcon />}
            disabled={prefs.fields.length >= 50}
            onClick={() => prefs.append({ key: '', value: '' })}
          >
            {t('profile.addPreference')}
          </Button>
        </Box>
      </Box>

      <Box
        sx={{
          gridColumn: '1 / -1',
          display: 'flex',
          alignItems: 'center',
          gap: 2,
          justifyContent: 'flex-end',
        }}
      >
        {update.isError && (
          <Alert severity="error" variant="outlined" sx={{ py: 0 }}>
            {t('profile.saveFailed')}
          </Alert>
        )}
        <AnimatePresence>
          {saved && !isDirty && (
            <motion.span
              initial={{ opacity: 0, x: 8 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              style={{ fontSize: 13, color: colors.success }}
            >
              {t('profile.saved')}
            </motion.span>
          )}
        </AnimatePresence>
        <Button
          variant="outlined"
          disabled={!isDirty || isSubmitting}
          onClick={() => reset(toForm(profile))}
        >
          {t('edit.cancel')}
        </Button>
        <Button
          type="submit"
          variant="contained"
          disabled={!isDirty || isSubmitting}
          startIcon={
            isSubmitting ? (
              <CircularProgress size={14} color="inherit" />
            ) : undefined
          }
        >
          {t('profile.save')}
        </Button>
      </Box>
    </Box>
  );
}
