import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion } from 'framer-motion';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ButtonBase from '@mui/material/ButtonBase';
import CircularProgress from '@mui/material/CircularProgress';
import IconButton from '@mui/material/IconButton';
import InputBase from '@mui/material/InputBase';
import { alpha } from '@mui/material/styles';
import CloseIcon from '@mui/icons-material/Close';
import PsychologyOutlinedIcon from '@mui/icons-material/PsychologyOutlined';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';

import {
  MEMORY_CATEGORIES,
  type Memory,
  type MemoryCategory,
  type MemoryInput,
} from '../../services';
import { colors, fonts, radius } from '../../theme';
import BasePopup from '../popups/BasePopup';
import { CATEGORY_META } from './categories';

const MAX = 1000;

interface MemoryFormPopupProps {
  /** `null` keeps it closed; `{}` adds a new note; `{ memory }` edits one. */
  open: { memory?: Memory } | null;
  onClose: () => void;
  onSubmit: (input: MemoryInput) => Promise<unknown>;
}

/** "Add to memory": the note, its category, and what a rule means. */
export function MemoryFormPopup({
  open,
  onClose,
  onSubmit,
}: MemoryFormPopupProps) {
  return (
    <BasePopup isVisible={open !== null} onClose={onClose}>
      {open && (
        <MemoryForm
          memory={open.memory}
          onClose={onClose}
          onSubmit={onSubmit}
        />
      )}
    </BasePopup>
  );
}

function MemoryForm({
  memory,
  onClose,
  onSubmit,
}: {
  memory?: Memory;
  onClose: () => void;
  onSubmit: (input: MemoryInput) => Promise<unknown>;
}) {
  const { t } = useTranslation();
  const [text, setText] = useState(memory?.text ?? '');
  const [category, setCategory] = useState<MemoryCategory>(
    memory?.category ?? 'other',
  );
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const trimmed = text.trim();
  const canSave = trimmed.length > 0 && trimmed.length <= MAX && !saving;

  const save = async () => {
    if (!canSave) return;
    setSaving(true);
    setFailed(false);
    try {
      await onSubmit({ text: trimmed, category });
      onClose();
    } catch {
      setFailed(true);
      setSaving(false);
    }
  };

  return (
    <Box
      component="form"
      role="dialog"
      aria-modal="true"
      aria-labelledby="memory-form-title"
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
      sx={{
        width: { sm: 520 },
        maxWidth: '100%',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, pb: 2 }}>
        <Box
          sx={{
            width: 40,
            height: 40,
            display: 'grid',
            placeItems: 'center',
            borderRadius: `${radius.md}px`,
            color: colors.accentText,
            bgcolor: alpha(colors.accent, 0.12),
            border: `1px solid ${alpha(colors.accent, 0.3)}`,
          }}
        >
          <PsychologyOutlinedIcon fontSize="small" />
        </Box>
        <Box sx={{ flex: 1 }}>
          <Box
            component="h2"
            id="memory-form-title"
            sx={{
              m: 0,
              fontSize: 18,
              fontWeight: 600,
              color: colors.textStrong,
            }}
          >
            {t(memory ? 'memory.form.editTitle' : 'memory.form.title')}
          </Box>
          <Box
            sx={{
              fontFamily: fonts.mono,
              fontSize: 10,
              color: colors.textSecondary,
            }}
          >
            {t('memory.form.subtitle')}
          </Box>
        </Box>
        <IconButton
          aria-label={t('edit.cancel')}
          onClick={onClose}
          size="small"
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </Box>

      <Box
        sx={{
          mx: -2,
          px: 2,
          py: 2,
          borderTop: `1px solid ${alpha(colors.outline, 0.3)}`,
          borderBottom: `1px solid ${alpha(colors.outline, 0.3)}`,
          display: 'flex',
          flexDirection: 'column',
          gap: 2.5,
        }}
      >
        <Box>
          <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1 }}>
            <Box
              component="label"
              htmlFor="memory-text"
              sx={{
                flex: 1,
                fontSize: 13,
                fontWeight: 600,
                color: colors.text,
              }}
            >
              {t('memory.form.question')}
            </Box>
            <Box
              sx={{
                fontFamily: fonts.mono,
                fontSize: 10,
                color: trimmed.length > MAX ? colors.error : colors.textMuted,
              }}
            >
              {trimmed.length}/{MAX}
            </Box>
          </Box>
          <Box
            sx={{ fontSize: 12, color: colors.textSecondary, mt: 0.25, mb: 1 }}
          >
            {t('memory.form.hint')}
          </Box>
          <InputBase
            id="memory-text"
            autoFocus
            multiline
            minRows={3}
            maxRows={8}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) void save();
            }}
            placeholder={t('memory.form.placeholder')}
            fullWidth
            sx={{
              p: 1.5,
              fontSize: 14,
              lineHeight: '22px',
              color: colors.text,
              borderRadius: `${radius.md}px`,
              bgcolor: alpha(colors.surface, 0.7),
              border: `1px solid ${alpha(colors.outline, 0.5)}`,
              transition: 'border-color 150ms',
              '&.Mui-focused': { borderColor: alpha(colors.accent, 0.5) },
            }}
          />
        </Box>

        <Box>
          <Box
            sx={{ fontSize: 13, fontWeight: 600, color: colors.text, mb: 1 }}
          >
            {t('memory.form.category')}
          </Box>
          <Box
            role="radiogroup"
            sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}
          >
            {MEMORY_CATEGORIES.map((c) => {
              const selected = c === category;
              const { icon, color } = CATEGORY_META[c];
              return (
                <ButtonBase
                  key={c}
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setCategory(c)}
                  sx={{
                    gap: 0.75,
                    px: 1.25,
                    py: 0.75,
                    fontSize: 13,
                    borderRadius: `${radius.sm + 2}px`,
                    color: selected ? colors.textStrong : colors.textSecondary,
                    bgcolor: selected
                      ? alpha(color, 0.15)
                      : alpha(colors.surfaceContainer, 0.7),
                    border: `1px solid ${selected ? alpha(color, 0.5) : alpha(colors.outline, 0.4)}`,
                    transition: 'all 150ms',
                    '& svg': {
                      fontSize: 16,
                      color: selected ? color : 'inherit',
                    },
                  }}
                >
                  {icon}
                  {t(`memory.category.${c}`)}
                </ButtonBase>
              );
            })}
          </Box>
          <AnimatePresence initial={false}>
            {category === 'directive' && (
              <motion.div
                key="rule"
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                style={{ overflow: 'hidden' }}
              >
                <Box
                  sx={{
                    mt: 1.5,
                    p: 1.5,
                    display: 'flex',
                    gap: 1,
                    borderRadius: `${radius.md}px`,
                    bgcolor: alpha(colors.warning, 0.08),
                    border: `1px solid ${alpha(colors.warning, 0.3)}`,
                    fontSize: 12,
                    lineHeight: '18px',
                    color: colors.text,
                  }}
                >
                  <ShieldOutlinedIcon
                    sx={{ fontSize: 16, color: colors.warning }}
                  />
                  {t('memory.form.ruleHint')}
                </Box>
              </motion.div>
            )}
          </AnimatePresence>
        </Box>

        {failed && (
          <Alert severity="error" variant="outlined">
            {t('memory.saveFailed')}
          </Alert>
        )}
      </Box>

      <Box
        sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: 1,
          pt: 2,
        }}
      >
        <Box
          sx={{
            flex: { xs: '1 1 100%', sm: 1 },
            fontFamily: fonts.mono,
            fontSize: 10,
            color: colors.textMuted,
          }}
        >
          {t('memory.form.footer')}
        </Box>
        <Button
          variant="outlined"
          onClick={onClose}
          disabled={saving}
          sx={{ ml: 'auto' }}
        >
          {t('edit.cancel')}
        </Button>
        <Button
          type="submit"
          variant="contained"
          disabled={!canSave}
          startIcon={
            saving ? <CircularProgress size={14} color="inherit" /> : undefined
          }
        >
          {t(memory ? 'memory.form.save' : 'memory.form.add')}
        </Button>
      </Box>
    </Box>
  );
}
