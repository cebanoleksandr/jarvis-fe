import { useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { yupResolver } from '@hookform/resolvers/yup';
import type { TFunction } from 'i18next';
import * as yup from 'yup';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import TextField from '@mui/material/TextField';

import { colors } from '../../theme';
import BasePopup from '../popups/BasePopup';

export type GoalKind = 'goal' | 'project' | 'task';

export interface GoalFormValues {
  title: string;
  deadline: string | null;
  notes: string;
}

// Limits mirror the backend schema.
const makeSchema = (t: TFunction) =>
  yup.object({
    title: yup
      .string()
      .trim()
      .required(t('edit.required'))
      .max(300, t('edit.tooLong')),
    deadline: yup.string().defined(),
    notes: yup.string().defined().max(4000, t('edit.tooLong')),
  });

type FormShape = yup.InferType<ReturnType<typeof makeSchema>>;

interface GoalFormPopupProps {
  /** Open with these values; `null` keeps the popup closed. */
  open: { kind: GoalKind; initial?: Partial<GoalFormValues> } | null;
  onClose: () => void;
  onSubmit: (values: GoalFormValues) => Promise<unknown>;
}

/** Create or edit a goal, project or task. */
export function GoalFormPopup({ open, onClose, onSubmit }: GoalFormPopupProps) {
  return (
    <BasePopup isVisible={open !== null} onClose={onClose}>
      {open && (
        <GoalForm
          kind={open.kind}
          initial={open.initial}
          onClose={onClose}
          onSubmit={onSubmit}
        />
      )}
    </BasePopup>
  );
}

function GoalForm({
  kind,
  initial,
  onClose,
  onSubmit,
}: {
  kind: GoalKind;
  initial?: Partial<GoalFormValues>;
  onClose: () => void;
  onSubmit: (values: GoalFormValues) => Promise<unknown>;
}) {
  const { t } = useTranslation();
  const schema = useMemo(() => makeSchema(t), [t]);
  const [failed, setFailed] = useState(false);
  const editing = initial?.title !== undefined;
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormShape>({
    resolver: yupResolver(schema),
    defaultValues: {
      title: initial?.title ?? '',
      deadline: initial?.deadline ?? '',
      notes: initial?.notes ?? '',
    },
  });

  const submit = handleSubmit(async (v) => {
    setFailed(false);
    try {
      await onSubmit({
        title: v.title,
        deadline: v.deadline || null,
        notes: v.notes.trim(),
      });
      onClose();
    } catch {
      setFailed(true);
    }
  });

  return (
    <Box
      component="form"
      noValidate
      onSubmit={submit}
      role="dialog"
      aria-modal="true"
      aria-labelledby="goal-form-title"
      sx={{ p: 1, display: 'flex', flexDirection: 'column', gap: 2.5 }}
    >
      <Box
        component="h2"
        id="goal-form-title"
        sx={{
          m: 0,
          fontWeight: 600,
          fontSize: 18,
          lineHeight: '26px',
          letterSpacing: '-0.45px',
          color: colors.textStrong,
        }}
      >
        {t(editing ? `goals.form.edit.${kind}` : `goals.form.new.${kind}`)}
      </Box>
      <TextField
        label={t('field.title')}
        placeholder={t(`goals.form.placeholder.${kind}`)}
        {...register('title')}
        error={!!errors.title}
        helperText={errors.title?.message}
        autoFocus
        fullWidth
        size="small"
      />
      <TextField
        type="date"
        label={t('goals.form.deadline')}
        {...register('deadline')}
        slotProps={{ inputLabel: { shrink: true } }}
        size="small"
        sx={{ '& input': { colorScheme: 'dark' } }}
      />
      <TextField
        label={t('field.notes')}
        {...register('notes')}
        error={!!errors.notes}
        helperText={errors.notes?.message}
        fullWidth
        multiline
        minRows={2}
        maxRows={6}
        size="small"
      />
      {failed && (
        <Alert severity="error" variant="outlined">
          {t('goals.saveFailed')}
        </Alert>
      )}
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, pt: 1 }}>
        <Button variant="outlined" onClick={onClose} disabled={isSubmitting}>
          {t('edit.cancel')}
        </Button>
        <Button
          variant="contained"
          type="submit"
          disabled={isSubmitting}
          startIcon={
            isSubmitting ? (
              <CircularProgress size={14} color="inherit" />
            ) : undefined
          }
        >
          {t(editing ? 'goals.form.save' : 'goals.form.create')}
        </Button>
      </Box>
    </Box>
  );
}
