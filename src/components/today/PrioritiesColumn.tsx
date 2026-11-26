import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion } from 'framer-motion';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import LinearProgress from '@mui/material/LinearProgress';
import Skeleton from '@mui/material/Skeleton';
import { alpha } from '@mui/material/styles';
import AutoAwesomeOutlinedIcon from '@mui/icons-material/AutoAwesomeOutlined';
import ChatBubbleOutlineIcon from '@mui/icons-material/ChatBubbleOutlineOutlined';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import FlagOutlinedIcon from '@mui/icons-material/FlagOutlined';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import TaskAltIcon from '@mui/icons-material/TaskAlt';
import ViewKanbanOutlinedIcon from '@mui/icons-material/ViewKanbanOutlined';

import { colors, fonts, radius } from '../../theme';
import { expand } from '../ui/motion';
import type { Priority } from './day';
import { Panel, Pill } from './Panel';

interface PrioritiesColumnProps {
  items: Priority[] | null;
  undated: number;
  /** Shown above the list, e.g. when Google Tasks could not be loaded. */
  notice?: ReactNode;
  /** Goal tasks can be ticked here; Google Tasks open in Google. */
  onToggleGoalTask: (id: string, done: boolean) => void;
  onAsk: (prompt: string) => void;
  busy?: boolean;
}

/** What is due today, from Google Tasks, Trello and the user's goals. */
export function PrioritiesColumn({
  items,
  undated,
  notice,
  onToggleGoalTask,
  onAsk,
  busy,
}: PrioritiesColumnProps) {
  const { t } = useTranslation();
  const done = items?.filter((i) => i.done).length ?? 0;
  const total = items?.length ?? 0;

  let body: ReactNode;
  if (!items)
    body = (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        {[96, 96, 72].map((h, i) => (
          <Skeleton
            key={i}
            variant="rounded"
            height={h}
            sx={{ bgcolor: alpha(colors.outline, 0.25) }}
          />
        ))}
      </Box>
    );
  else if (!items.length)
    body = (
      <Box
        sx={{
          py: 4,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 1,
          textAlign: 'center',
          color: colors.textMuted,
          fontSize: 13,
        }}
      >
        <TaskAltIcon sx={{ color: colors.success }} />
        {t('today.noPriorities')}
      </Box>
    );
  else
    body = (
      <Box sx={{ display: 'flex', flexDirection: 'column' }}>
        <AnimatePresence initial={false}>
          {items.map((p) => (
            <motion.div
              key={p.id}
              layout="position"
              variants={expand}
              initial="hidden"
              animate="shown"
              exit="exit"
              transition={{ layout: { duration: 0.35 } }}
            >
              <Box sx={{ pb: 1.25 }}>
                <PriorityCard
                  item={p}
                  onToggle={onToggleGoalTask}
                  onAsk={onAsk}
                />
              </Box>
            </motion.div>
          ))}
        </AnimatePresence>
      </Box>
    );

  return (
    <Panel
      labelledBy="today-priorities"
      icon={<TaskAltIcon fontSize="small" />}
      title={t('today.priorities')}
      badge={
        items && items.length > 0 ? (
          <Pill color={done === total ? colors.success : colors.accentText}>
            {t('today.completedOf', { done, total })}
          </Pill>
        ) : undefined
      }
      footer={
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          {undated > 0 && (
            <Box
              sx={{
                fontFamily: fonts.mono,
                fontSize: 10,
                color: colors.textMuted,
              }}
            >
              {t('today.undated', { count: undated })}
            </Box>
          )}
          <Button
            variant="outlined"
            startIcon={<AutoAwesomeOutlinedIcon />}
            disabled={busy}
            onClick={() => onAsk(t('today.prompt.planDay'))}
          >
            {t('today.planDay')}
          </Button>
        </Box>
      }
    >
      {items && items.length > 0 && (
        <LinearProgress
          variant="determinate"
          value={(done / total) * 100}
          aria-label={t('today.completedOf', { done, total })}
          sx={{
            height: 3,
            borderRadius: 2,
            mt: -1,
            bgcolor: alpha(colors.outline, 0.4),
            '& .MuiLinearProgress-bar': {
              borderRadius: 2,
              bgcolor: done === total ? colors.success : colors.accent,
              transition: 'transform 600ms cubic-bezier(0.22, 1, 0.36, 1)',
            },
          }}
        />
      )}
      {notice}
      {body}
    </Panel>
  );
}

function PriorityCard({
  item,
  onToggle,
  onAsk,
}: {
  item: Priority;
  onToggle: (id: string, done: boolean) => void;
  onAsk: (prompt: string) => void;
}) {
  const { t } = useTranslation();
  const status = item.done ? 'done' : item.overdue ? 'overdue' : 'dueToday';
  const statusColor = {
    done: colors.success,
    overdue: colors.error,
    dueToday: colors.warning,
  }[status];

  return (
    <Box
      sx={{
        display: 'flex',
        gap: 1,
        p: 1.25,
        borderRadius: `${radius.md}px`,
        bgcolor: alpha(colors.surfaceContainer, item.done ? 0.4 : 0.7),
        border: `1px solid ${alpha(item.done ? colors.outline : statusColor, item.done ? 0.3 : 0.3)}`,
        transition: 'background-color 300ms, border-color 300ms',
      }}
    >
      {item.source === 'goal' ? (
        <Checkbox
          size="small"
          checked={item.done}
          onChange={(e) => onToggle(item.id, e.target.checked)}
          slotProps={{ input: { 'aria-label': item.title } }}
          sx={{ p: 0.5, alignSelf: 'flex-start' }}
        />
      ) : (
        // Google Tasks and Trello cards are read-only here: change them in
        // their app or through the assistant.
        <Box
          sx={{ p: 0.5, display: 'flex', alignSelf: 'flex-start' }}
          aria-hidden
        >
          {item.done ? (
            <CheckCircleIcon sx={{ fontSize: 20, color: colors.success }} />
          ) : (
            <RadioButtonUncheckedIcon
              sx={{ fontSize: 20, color: colors.textSecondary }}
            />
          )}
        </Box>
      )}
      <Box
        sx={{
          flex: 1,
          minWidth: 0,
          display: 'flex',
          flexDirection: 'column',
          gap: 0.75,
        }}
      >
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75, pt: 0.5 }}>
          <Pill color={statusColor} filled>
            {t(`today.status.${status}`)}
          </Pill>
          <Pill>
            {item.source === 'goal' ? (
              <>
                <FlagOutlinedIcon sx={{ fontSize: 11 }} />
                {item.goalTitle}
              </>
            ) : item.source === 'trello' ? (
              <>
                <ViewKanbanOutlinedIcon sx={{ fontSize: 11 }} />
                {item.place}
              </>
            ) : (
              t('today.googleTasks')
            )}
          </Pill>
        </Box>
        <Box
          sx={{
            fontSize: 14,
            fontWeight: 500,
            lineHeight: '20px',
            color: item.done ? colors.textMuted : colors.text,
            overflowWrap: 'anywhere',
          }}
        >
          <Box
            component="span"
            sx={{
              backgroundImage: 'linear-gradient(currentColor, currentColor)',
              backgroundRepeat: 'no-repeat',
              backgroundPosition: '0 55%',
              backgroundSize: item.done ? '100% 1px' : '0% 1px',
              boxDecorationBreak: 'clone',
              WebkitBoxDecorationBreak: 'clone',
              transition:
                'background-size 350ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            {item.title}
          </Box>
        </Box>
        {!item.done && (
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, ml: -1 }}>
            <Button
              size="small"
              startIcon={<ChatBubbleOutlineIcon sx={{ fontSize: 14 }} />}
              onClick={() =>
                onAsk(t('today.prompt.task', { title: item.title }))
              }
            >
              {t('today.openInChat')}
            </Button>
            {item.link && (
              <Button
                size="small"
                href={item.link}
                target="_blank"
                rel="noopener noreferrer"
                startIcon={<OpenInNewIcon sx={{ fontSize: 14 }} />}
                sx={{ color: colors.textSecondary }}
              >
                {item.source === 'trello'
                  ? t('action.openInTrello')
                  : t('action.openInTasks')}
              </Button>
            )}
          </Box>
        )}
      </Box>
    </Box>
  );
}
