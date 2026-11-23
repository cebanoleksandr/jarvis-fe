import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion } from 'framer-motion';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ButtonBase from '@mui/material/ButtonBase';
import IconButton from '@mui/material/IconButton';
import InputBase from '@mui/material/InputBase';
import Skeleton from '@mui/material/Skeleton';
import { alpha } from '@mui/material/styles';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined';
import DeleteSweepOutlinedIcon from '@mui/icons-material/DeleteSweepOutlined';
import DownloadOutlinedIcon from '@mui/icons-material/DownloadOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import PsychologyOutlinedIcon from '@mui/icons-material/PsychologyOutlined';
import SearchIcon from '@mui/icons-material/Search';
import WarningAmberOutlinedIcon from '@mui/icons-material/WarningAmberOutlined';

import {
  useCreateMemory,
  useDeleteAllMemories,
  useDeleteMemory,
  useExportAccount,
  useMemories,
  useUpdateMemory,
} from '../../queries';
import {
  MEMORY_CATEGORIES,
  type Memory,
  type MemoryCategory,
} from '../../services';
import { setAlertAC } from '../../store/alertSlice';
import { useAppDispatch } from '../../store/hooks';
import { colors, fonts, radius } from '../../theme';
import ConfirmPopup from '../popups/ConfirmPopup';
import { expand } from '../ui/motion';
import { CATEGORY_META } from './categories';
import { ConnectionsCard } from './ConnectionsCard';
import { MemoryFormPopup } from './MemoryFormPopup';
import { card } from './styles';

type Filter = 'all' | MemoryCategory;

/** Notes the assistant keeps about the user, with search and categories. */
export function MemoryTab() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const memories = useMemories();
  const create = useCreateMemory();
  const update = useUpdateMemory();
  const remove = useDeleteMemory();
  const removeAll = useDeleteAllMemories();
  const exportAccount = useExportAccount();

  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [form, setForm] = useState<{ memory?: Memory } | null>(null);
  const [toDelete, setToDelete] = useState<Memory | null>(null);
  const [purgeOpen, setPurgeOpen] = useState(false);

  const all = useMemo(() => memories.data ?? [], [memories.data]);
  const counts = useMemo(() => {
    const c = Object.fromEntries(
      (['all', ...MEMORY_CATEGORIES] as Filter[]).map((f) => [f, 0]),
    ) as Record<Filter, number>;
    c.all = all.length;
    for (const m of all) c[m.category]++;
    return c;
  }, [all]);

  const q = query.trim().toLowerCase();
  // Newest first; the backend returns them oldest first.
  const shown = all
    .filter(
      (m) =>
        (filter === 'all' || m.category === filter) &&
        (!q || m.text.toLowerCase().includes(q)),
    )
    .slice()
    .reverse();

  const failed = () =>
    dispatch(setAlertAC({ text: 'memory.saveFailed', mode: 'error' }));

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: {
          xs: 'minmax(0, 1fr)',
          lg: 'minmax(0, 1fr) 320px',
        },
        gap: 3,
        alignItems: 'start',
      }}
    >
      <Box
        sx={{ display: 'flex', flexDirection: 'column', gap: 2, minWidth: 0 }}
      >
        {/* Search, add, filters */}
        <Box
          sx={{
            ...card,
            p: 2,
            display: 'flex',
            flexDirection: 'column',
            gap: 1.5,
          }}
        >
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5 }}>
            <Box
              sx={{
                flex: '1 1 240px',
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                px: 1.5,
                borderRadius: `${radius.md}px`,
                bgcolor: alpha(colors.surface, 0.7),
                border: `1px solid ${alpha(colors.outline, 0.4)}`,
                '&:focus-within': { borderColor: alpha(colors.accent, 0.5) },
              }}
            >
              <SearchIcon sx={{ fontSize: 18, color: colors.textSecondary }} />
              <InputBase
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('memory.search')}
                inputProps={{ 'aria-label': t('memory.search') }}
                sx={{ flex: 1, py: 0.75, fontSize: 14, color: colors.text }}
              />
            </Box>
            <Button
              variant="contained"
              startIcon={<AddIcon />}
              onClick={() => setForm({})}
            >
              {t('memory.add')}
            </Button>
          </Box>
          <Box
            role="tablist"
            sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}
          >
            {(['all', ...MEMORY_CATEGORIES] as Filter[])
              .filter((f) => f === 'all' || counts[f] > 0 || f === filter)
              .map((f) => {
                const selected = f === filter;
                return (
                  <ButtonBase
                    key={f}
                    role="tab"
                    aria-selected={selected}
                    onClick={() => setFilter(f)}
                    sx={{
                      position: 'relative',
                      px: 1.25,
                      py: 0.5,
                      fontSize: 12,
                      borderRadius: `${radius.sm + 2}px`,
                      color: selected
                        ? colors.accentText
                        : colors.textSecondary,
                      border: `1px solid ${alpha(colors.outline, 0.4)}`,
                      transition: 'color 200ms',
                      '& > span': { position: 'relative' },
                    }}
                  >
                    {selected && (
                      <motion.span
                        layoutId="memory-filter"
                        transition={{
                          type: 'spring',
                          stiffness: 420,
                          damping: 34,
                        }}
                        style={{
                          position: 'absolute',
                          inset: -1,
                          borderRadius: radius.sm + 2,
                          background: alpha(colors.accent, 0.12),
                          border: `1px solid ${alpha(colors.accent, 0.4)}`,
                        }}
                      />
                    )}
                    <span>
                      {f === 'all'
                        ? t('memory.all')
                        : t(`memory.category.${f}`)}{' '}
                      ({counts[f]})
                    </span>
                  </ButtonBase>
                );
              })}
          </Box>
        </Box>

        {/* List */}
        {memories.isPending ? (
          [0, 1, 2].map((i) => (
            <Skeleton
              key={i}
              variant="rounded"
              height={84}
              sx={{ bgcolor: alpha(colors.outline, 0.25) }}
            />
          ))
        ) : memories.isError ? (
          <Alert
            severity="error"
            variant="outlined"
            action={
              <Button
                color="inherit"
                size="small"
                onClick={() => void memories.refetch()}
              >
                {t('chat.retry')}
              </Button>
            }
          >
            {t('memory.loadFailed')}
          </Alert>
        ) : !all.length ? (
          <Box
            sx={{
              py: 7,
              px: 3,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 1.5,
              textAlign: 'center',
              borderRadius: `${radius.lg}px`,
              border: `1px dashed ${alpha(colors.outline, 0.6)}`,
            }}
          >
            <PsychologyOutlinedIcon
              sx={{ fontSize: 32, color: colors.accentText }}
            />
            <Box
              sx={{ fontSize: 16, fontWeight: 600, color: colors.textStrong }}
            >
              {t('memory.emptyTitle')}
            </Box>
            <Box
              sx={{ fontSize: 13, color: colors.textSecondary, maxWidth: 400 }}
            >
              {t('memory.emptyText')}
            </Box>
            <Button
              variant="outlined"
              startIcon={<AddIcon />}
              onClick={() => setForm({})}
            >
              {t('memory.add')}
            </Button>
          </Box>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column' }}>
            {!shown.length && (
              <Box
                sx={{
                  py: 4,
                  textAlign: 'center',
                  fontSize: 13,
                  color: colors.textMuted,
                }}
              >
                {t('memory.noMatches')}
              </Box>
            )}
            <AnimatePresence initial={false}>
              {shown.map((m) => (
                <motion.div
                  key={m.id}
                  variants={expand}
                  initial="hidden"
                  animate="shown"
                  exit="exit"
                >
                  <Box sx={{ pb: 1.25 }}>
                    <MemoryCard
                      memory={m}
                      onEdit={() => setForm({ memory: m })}
                      onDelete={() => setToDelete(m)}
                    />
                  </Box>
                </motion.div>
              ))}
            </AnimatePresence>
          </Box>
        )}
      </Box>

      <Box sx={{ position: { lg: 'sticky' }, top: { lg: 24 } }}>
        <ConnectionsCard compact />
      </Box>

      {/* Data governance */}
      <Box
        component="section"
        aria-labelledby="memory-governance"
        sx={{
          gridColumn: '1 / -1',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          gap: 2,
          p: 2.5,
          borderRadius: `${radius.lg}px`,
          bgcolor: alpha(colors.error, 0.04),
          border: `1px solid ${alpha(colors.error, 0.3)}`,
        }}
      >
        <Box
          sx={{
            width: 44,
            height: 44,
            display: 'grid',
            placeItems: 'center',
            borderRadius: `${radius.md}px`,
            color: colors.error,
            bgcolor: alpha(colors.error, 0.1),
            border: `1px solid ${alpha(colors.error, 0.3)}`,
          }}
        >
          <WarningAmberOutlinedIcon fontSize="small" />
        </Box>
        <Box sx={{ flex: '1 1 260px' }}>
          <Box
            component="h2"
            id="memory-governance"
            sx={{
              m: 0,
              fontSize: 16,
              fontWeight: 600,
              color: colors.textStrong,
            }}
          >
            {t('memory.governance.title')}
          </Box>
          <Box sx={{ fontSize: 13, color: colors.textSecondary, mt: 0.25 }}>
            {t('memory.governance.text')}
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
        <Button
          variant="outlined"
          color="error"
          startIcon={<DeleteSweepOutlinedIcon />}
          disabled={!all.length}
          onClick={() => setPurgeOpen(true)}
        >
          {t('memory.governance.purge')}
        </Button>
      </Box>

      <MemoryFormPopup
        open={form}
        onClose={() => setForm(null)}
        onSubmit={(input) =>
          form?.memory
            ? update.mutateAsync({ id: form.memory.id, patch: input })
            : create.mutateAsync(input)
        }
      />
      <ConfirmPopup
        isVisible={toDelete !== null}
        onClose={() => setToDelete(null)}
        onConfirm={() => {
          if (toDelete) remove.mutate(toDelete.id, { onError: failed });
          setToDelete(null);
        }}
        title={t('memory.delete.title')}
        text={toDelete ? `“${toDelete.text}”` : ''}
        confirmLabel={t('memory.delete.confirm')}
        danger
      />
      <ConfirmPopup
        isVisible={purgeOpen}
        onClose={() => setPurgeOpen(false)}
        onConfirm={() =>
          removeAll.mutate(undefined, {
            onSuccess: () => setPurgeOpen(false),
            onError: () => {
              setPurgeOpen(false);
              failed();
            },
          })
        }
        pending={removeAll.isPending}
        title={t('memory.governance.purgeTitle')}
        text={t('memory.governance.purgeText', { count: all.length })}
        confirmLabel={t('memory.governance.purge')}
        danger
      />
    </Box>
  );
}

function MemoryCard({
  memory,
  onEdit,
  onDelete,
}: {
  memory: Memory;
  onEdit: () => void;
  onDelete: () => void;
}) {
  const { t, i18n } = useTranslation();
  const { icon, color } = CATEGORY_META[memory.category];
  const edited =
    memory.updatedAt &&
    Date.parse(memory.updatedAt) - Date.parse(memory.createdAt) > 60_000;
  const date = new Intl.DateTimeFormat(i18n.language, {
    day: 'numeric',
    month: 'short',
  }).format(new Date(edited ? memory.updatedAt : memory.createdAt));

  return (
    <Box
      sx={{
        ...card,
        position: 'relative',
        display: 'flex',
        alignItems: 'flex-start',
        gap: 1.5,
        p: 2,
        pl: 2.5,
        transition: 'border-color 200ms',
        '&:hover': { borderColor: alpha(color, 0.4) },
        '&:hover .memory-actions, &:focus-within .memory-actions': {
          opacity: 1,
        },
        '&::before': {
          content: '""',
          position: 'absolute',
          left: 0,
          top: 12,
          bottom: 12,
          width: 3,
          borderRadius: 2,
          bgcolor: alpha(color, 0.8),
        },
      }}
    >
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Box
          sx={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: 1,
            mb: 0.75,
          }}
        >
          <Box
            component="span"
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 0.5,
              px: 0.75,
              py: '1px',
              fontFamily: fonts.mono,
              fontSize: 10,
              lineHeight: '16px',
              borderRadius: `${radius.sm}px`,
              color,
              bgcolor: alpha(color, 0.1),
              '& svg': { fontSize: 12 },
            }}
          >
            {icon}
            {t(`memory.category.${memory.category}`)}
          </Box>
          <Box
            component="span"
            sx={{
              fontFamily: fonts.mono,
              fontSize: 10,
              color: colors.textMuted,
            }}
          >
            {t(edited ? 'memory.editedOn' : 'memory.addedOn', { date })}
          </Box>
          {memory.category === 'directive' && (
            <Box
              component="span"
              sx={{
                fontFamily: fonts.mono,
                fontSize: 10,
                color: colors.warning,
              }}
            >
              · {t('memory.ruleBadge')}
            </Box>
          )}
        </Box>
        <Box
          sx={{
            fontSize: 14,
            lineHeight: '22px',
            color: colors.text,
            whiteSpace: 'pre-wrap',
            overflowWrap: 'anywhere',
          }}
        >
          {memory.text}
        </Box>
      </Box>
      <Box
        className="memory-actions"
        sx={{
          display: 'flex',
          opacity: { xs: 1, md: 0.4 },
          transition: 'opacity 150ms',
        }}
      >
        <IconButton
          size="small"
          aria-label={t('goals.menu.edit')}
          onClick={onEdit}
          sx={{ color: colors.textSecondary }}
        >
          <EditOutlinedIcon sx={{ fontSize: 18 }} />
        </IconButton>
        <IconButton
          size="small"
          aria-label={t('goals.menu.delete')}
          onClick={onDelete}
          sx={{
            color: colors.textSecondary,
            '&:hover': { color: colors.error },
          }}
        >
          <DeleteOutlineIcon sx={{ fontSize: 18 }} />
        </IconButton>
      </Box>
    </Box>
  );
}
