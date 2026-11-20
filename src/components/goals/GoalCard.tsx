import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import Box from '@mui/material/Box';
import Checkbox from '@mui/material/Checkbox';
import IconButton from '@mui/material/IconButton';
import { alpha } from '@mui/material/styles';
import { AnimatePresence, motion } from 'framer-motion';
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined';
import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlined';
import ChevronRightIcon from '@mui/icons-material/ChevronRight';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import PauseCircleOutlineIcon from '@mui/icons-material/PauseCircleOutlined';
import PlayCircleOutlineIcon from '@mui/icons-material/PlayCircleOutlined';
import RemoveCircleOutlineIcon from '@mui/icons-material/RemoveCircleOutlined';
import ReplayIcon from '@mui/icons-material/Replay';

import type { GoalStatus } from '../../services';
import { colors, fonts, radius } from '../../theme';
import { dayKey } from '../chat/format';
import type { GoalKind } from './GoalFormPopup';
import { InlineAdd } from './InlineAdd';
import { ItemMenu, type MenuAction } from './ItemMenu';
import { expand } from '../ui/motion';
import { ProgressRing } from './ProgressRing';
import {
  daysBetween,
  type GoalNode,
  type Pace,
  paceOf,
  progressOf,
  stats,
} from './tree';

/** What the page does for a card; the card only reports intent. */
export interface GoalHandlers {
  onEdit: (node: GoalNode, kind: GoalKind) => void;
  onDelete: (node: GoalNode, kind: GoalKind) => void;
  onAdd: (parent: GoalNode, title: string) => void;
  onStatus: (node: GoalNode, status: GoalStatus) => void;
}

const PACE_COLOR: Record<Pace, string> = {
  ahead: colors.success,
  onTrack: colors.accent,
  behind: colors.warning,
  overdue: colors.error,
};

const mono = {
  fontFamily: fonts.mono,
  fontSize: 11,
  lineHeight: '16px',
  letterSpacing: '0.3px',
} as const;

/** `Dec 15, 2025` for a calendar day. */
function formatDay(day: string, language: string, withYear = true) {
  return new Intl.DateTimeFormat(language, {
    day: 'numeric',
    month: 'short',
    ...(withYear ? { year: 'numeric' } : {}),
    timeZone: 'UTC',
  }).format(new Date(`${day}T00:00:00Z`));
}

function useCardState(goal: GoalNode, timeZone?: string) {
  const today = dayKey(new Date(), timeZone);
  const progress = progressOf(goal);
  const pace = paceOf(goal, today, dayKey(goal.createdAt, timeZone));
  const color =
    goal.status === 'done'
      ? colors.success
      : goal.status === 'active'
        ? pace
          ? PACE_COLOR[pace]
          : colors.accent
        : colors.textMuted;
  return { today, progress, pace, color };
}

function StatusChip({ goal, pace }: { goal: GoalNode; pace: Pace | null }) {
  const { t } = useTranslation();
  const [label, color] =
    goal.status === 'active'
      ? pace
        ? [t(`goals.pace.${pace}`), PACE_COLOR[pace]]
        : [null, '']
      : [
          t(`goals.status.${goal.status}`),
          goal.status === 'done' ? colors.success : colors.textMuted,
        ];
  if (!label) return null;
  return (
    <Box
      component="span"
      sx={{
        ...mono,
        fontSize: 10,
        fontWeight: 600,
        textTransform: 'uppercase',
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.75,
        px: 1,
        py: '2px',
        borderRadius: `${radius.sm}px`,
        color,
        bgcolor: alpha(color, 0.1),
        border: `1px solid ${alpha(color, 0.3)}`,
        whiteSpace: 'nowrap',
      }}
    >
      <Box
        component="span"
        sx={{ width: 5, height: 5, borderRadius: '50%', bgcolor: color }}
      />
      {label}
    </Box>
  );
}

/** Menu entries shared by goals and projects. */
function statusActions(
  node: GoalNode,
  kind: GoalKind,
  h: GoalHandlers,
  t: ReturnType<typeof useTranslation>['t'],
): MenuAction[] {
  const list: MenuAction[] = [
    {
      label: t('goals.menu.edit'),
      icon: <EditOutlinedIcon fontSize="small" />,
      onClick: () => h.onEdit(node, kind),
    },
  ];
  if (node.status === 'active') {
    list.push({
      label: t('goals.menu.complete'),
      icon: <CheckCircleOutlineIcon fontSize="small" />,
      onClick: () => h.onStatus(node, 'done'),
    });
    if (kind === 'goal')
      list.push({
        label: t('goals.menu.pause'),
        icon: <PauseCircleOutlineIcon fontSize="small" />,
        onClick: () => h.onStatus(node, 'paused'),
      });
    list.push({
      label: t('goals.menu.drop'),
      icon: <RemoveCircleOutlineIcon fontSize="small" />,
      onClick: () => h.onStatus(node, 'dropped'),
    });
  } else {
    list.push({
      label: t(
        node.status === 'paused' ? 'goals.menu.resume' : 'goals.menu.reopen',
      ),
      icon:
        node.status === 'paused' ? (
          <PlayCircleOutlineIcon fontSize="small" />
        ) : (
          <ReplayIcon fontSize="small" />
        ),
      onClick: () => h.onStatus(node, 'active'),
    });
  }
  list.push({
    label: t('goals.menu.delete'),
    icon: <DeleteOutlineIcon fontSize="small" />,
    onClick: () => h.onDelete(node, kind),
    danger: true,
  });
  return list;
}

function MetaLine({ goal, today }: { goal: GoalNode; today: string }) {
  const { t, i18n } = useTranslation();
  const { projects, tasks } = stats(goal);
  const left = goal.deadline ? daysBetween(today, goal.deadline) : null;
  const sep = (
    <Box component="span" sx={{ opacity: 0.4 }}>
      ·
    </Box>
  );
  return (
    <Box
      sx={{
        ...mono,
        display: 'flex',
        flexWrap: 'wrap',
        alignItems: 'center',
        columnGap: 1,
        rowGap: 0.25,
        color: colors.textSecondary,
      }}
    >
      {goal.deadline && (
        <>
          <Box
            component="span"
            sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}
          >
            <CalendarTodayOutlinedIcon sx={{ fontSize: 12 }} />
            {formatDay(goal.deadline, i18n.language)}
          </Box>
          {goal.status === 'active' && left !== null && (
            <>
              {sep}
              <Box
                component="span"
                sx={{ color: left < 0 ? colors.error : colors.accentText }}
              >
                {left < 0
                  ? t('goals.overdueBy', { count: -left })
                  : left === 0
                    ? t('goals.dueToday')
                    : t('goals.daysLeft', { count: left })}
              </Box>
            </>
          )}
          {sep}
        </>
      )}
      <span>{t('goals.projects', { count: projects })}</span>
      {sep}
      <span>{t('goals.tasks', { count: tasks })}</span>
    </Box>
  );
}

/** One goal: compact row, or the full breakdown when expanded. */
export function GoalCard({
  goal,
  expanded,
  onExpand,
  handlers,
  timeZone,
}: {
  goal: GoalNode;
  expanded: boolean;
  onExpand: () => void;
  handlers: GoalHandlers;
  timeZone?: string;
}) {
  const { t } = useTranslation();
  const { today, progress, pace, color } = useCardState(goal, timeZone);

  // One shell for both states, so the breakdown can slide open under the
  // header instead of the card being swapped.
  return (
    <Box
      component="article"
      aria-expanded={expanded}
      sx={{
        borderRadius: `${radius.lg}px`,
        bgcolor: alpha(colors.surfaceContainerLow, expanded ? 0.8 : 0.6),
        border: `1px solid ${alpha(colors.accent, expanded ? 0.35 : 0)}`,
        outline: `1px solid ${expanded ? 'transparent' : alpha(colors.outline, 0.3)}`,
        outlineOffset: -1,
        boxShadow: expanded
          ? `0 0 0 1px ${alpha(colors.accent, 0.05)}, 0 0 32px -8px ${alpha(colors.accent, 0.25)}`
          : 'none',
        transition:
          'border-color 300ms, outline-color 300ms, box-shadow 300ms, background-color 300ms',
        ...(!expanded && {
          '&:hover': {
            outlineColor: alpha(colors.accent, 0.3),
            bgcolor: colors.surfaceContainerLow,
          },
        }),
      }}
    >
      <Box
        {...(!expanded && {
          role: 'button',
          tabIndex: 0,
          onClick: onExpand,
          onKeyDown: (e: React.KeyboardEvent) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onExpand();
            }
          },
        })}
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 2,
          p: { xs: 2, sm: 2.5 },
          borderRadius: `${radius.lg}px`,
          cursor: expanded ? 'default' : 'pointer',
          outline: 'none',
          '&:focus-visible': {
            boxShadow: `inset 0 0 0 2px ${alpha(colors.accent, 0.6)}`,
          },
        }}
      >
        <ProgressRing value={progress.ratio} color={color} size={52} />
        <Box
          sx={{
            flex: 1,
            minWidth: 0,
            display: 'flex',
            flexDirection: 'column',
            gap: 0.75,
          }}
        >
          <Box
            component="h2"
            sx={{
              m: 0,
              fontWeight: 600,
              fontSize: expanded ? 18 : 15,
              lineHeight: expanded ? '26px' : '22px',
              color: colors.textStrong,
              overflowWrap: 'anywhere',
              transition: 'font-size 250ms, line-height 250ms',
            }}
          >
            {goal.title}
          </Box>
          <Box
            sx={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              gap: 1,
            }}
          >
            <StatusChip goal={goal} pace={pace} />
            <MetaLine goal={goal} today={today} />
          </Box>
        </Box>
        <AnimatePresence mode="wait" initial={false}>
          {expanded ? (
            <motion.div
              key="menu"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.15 }}
              style={{ alignSelf: 'flex-start' }}
            >
              <ItemMenu
                label={t('goals.menu.label')}
                actions={statusActions(goal, 'goal', handlers, t)}
              />
            </motion.div>
          ) : (
            <motion.div
              key="details"
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 6 }}
              transition={{ duration: 0.15 }}
            >
              <Box
                component="span"
                sx={{
                  display: { xs: 'none', sm: 'inline-flex' },
                  alignItems: 'center',
                  fontSize: 12,
                  color: colors.textSecondary,
                }}
              >
                {t('goals.details')}
                <ChevronRightIcon fontSize="small" />
              </Box>
            </motion.div>
          )}
        </AnimatePresence>
      </Box>

      <AnimatePresence initial={false}>
        {expanded && (
          <motion.div
            key="body"
            variants={expand}
            initial="hidden"
            animate="shown"
            exit="exit"
          >
            <Box
              sx={{
                px: { xs: 2, sm: 3 },
                pb: { xs: 2, sm: 3 },
                display: 'flex',
                flexDirection: 'column',
                gap: 3,
              }}
            >
              {goal.notes && (
                <Box
                  sx={{
                    fontSize: 13,
                    lineHeight: '20px',
                    color: colors.textSecondary,
                    whiteSpace: 'pre-wrap',
                    overflowWrap: 'anywhere',
                  }}
                >
                  {goal.notes}
                </Box>
              )}
              <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                <Box
                  sx={{
                    ...mono,
                    fontSize: 10,
                    letterSpacing: '1px',
                    textTransform: 'uppercase',
                    color: colors.textSecondary,
                    pb: 1.5,
                  }}
                >
                  {t('goals.breakdown')}
                </Box>
                <AnimatePresence initial={false}>
                  {goal.children.length === 0 && (
                    <motion.div
                      key="no-projects"
                      variants={expand}
                      initial="hidden"
                      animate="shown"
                      exit="exit"
                    >
                      <Box
                        sx={{ fontSize: 13, color: colors.textMuted, pb: 1.5 }}
                      >
                        {t('goals.noProjects')}
                      </Box>
                    </motion.div>
                  )}
                  {goal.children.map((p) => (
                    <motion.div
                      key={p.id}
                      variants={expand}
                      initial="hidden"
                      animate="shown"
                      exit="exit"
                    >
                      <Box sx={{ pb: 1.5 }}>
                        <ProjectBlock
                          project={p}
                          handlers={handlers}
                          timeZone={timeZone}
                        />
                      </Box>
                    </motion.div>
                  ))}
                </AnimatePresence>
                <InlineAdd
                  label={t('goals.addProject')}
                  placeholder={t('goals.form.placeholder.project')}
                  onAdd={(title) => handlers.onAdd(goal, title)}
                />
              </Box>
            </Box>
          </motion.div>
        )}
      </AnimatePresence>
    </Box>
  );
}

function ProjectBlock({
  project,
  handlers,
  timeZone,
}: {
  project: GoalNode;
  handlers: GoalHandlers;
  timeZone?: string;
}) {
  const { t } = useTranslation();
  const [open, setOpen] = useState(project.status === 'active');
  const tasks = project.children.filter((c) => c.status !== 'dropped');
  const done = tasks.filter((c) => c.status === 'done').length;
  const inactive = project.status !== 'active';

  return (
    <Box
      sx={{
        borderRadius: `${radius.md}px`,
        bgcolor: alpha(colors.surfaceContainer, 0.6),
        border: `1px solid ${alpha(colors.outline, 0.3)}`,
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: 1,
          pl: 1,
          pr: 0.5,
          py: 0.75,
        }}
      >
        <IconButton
          size="small"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-label={project.title}
          sx={{ color: colors.textSecondary }}
        >
          <ExpandMoreIcon
            fontSize="small"
            sx={{
              transform: open ? 'none' : 'rotate(-90deg)',
              transition: 'transform 250ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          />
        </IconButton>
        <Box
          component="h4"
          onClick={() => setOpen((v) => !v)}
          sx={{
            m: 0,
            flex: 1,
            minWidth: 0,
            cursor: 'pointer',
            fontSize: 14,
            fontWeight: 500,
            lineHeight: '20px',
            color: inactive ? colors.textMuted : colors.text,
            textDecoration: project.status === 'done' ? 'line-through' : 'none',
            overflowWrap: 'anywhere',
          }}
        >
          {project.title}
        </Box>
        {tasks.length > 0 && (
          <Box
            component="span"
            sx={{
              ...mono,
              fontSize: 10,
              px: 1,
              py: '2px',
              borderRadius: `${radius.sm}px`,
              color: done === tasks.length ? colors.success : colors.accentText,
              border: `1px solid ${alpha(colors.outline, 0.5)}`,
              whiteSpace: 'nowrap',
            }}
          >
            {t('goals.completedOf', { done, total: tasks.length })}
          </Box>
        )}
        {project.status === 'dropped' && (
          <Box
            component="span"
            sx={{ ...mono, fontSize: 10, color: colors.textMuted }}
          >
            {t('goals.status.dropped')}
          </Box>
        )}
        <ItemMenu
          label={t('goals.menu.label')}
          actions={statusActions(project, 'project', handlers, t)}
        />
      </Box>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="tasks"
            variants={expand}
            initial="hidden"
            animate="shown"
            exit="exit"
          >
            <Box
              sx={{
                px: 1.5,
                pb: 1.5,
                pt: 0.5,
                display: 'flex',
                flexDirection: 'column',
                borderTop: `1px solid ${alpha(colors.outline, 0.2)}`,
              }}
            >
              <AnimatePresence initial={false}>
                {project.children.map((task) => (
                  <motion.div
                    key={task.id}
                    variants={expand}
                    initial="hidden"
                    animate="shown"
                    exit="exit"
                  >
                    <TaskRow
                      task={task}
                      handlers={handlers}
                      timeZone={timeZone}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
              <InlineAdd
                label={t('goals.addTask')}
                placeholder={t('goals.form.placeholder.task')}
                onAdd={(title) => handlers.onAdd(project, title)}
              />
            </Box>
          </motion.div>
        )}
      </AnimatePresence>
    </Box>
  );
}

function TaskRow({
  task,
  handlers,
  timeZone,
}: {
  task: GoalNode;
  handlers: GoalHandlers;
  timeZone?: string;
}) {
  const { t, i18n } = useTranslation();
  const done = task.status === 'done';
  const dropped = task.status === 'dropped';
  const today = dayKey(new Date(), timeZone);
  const overdue = !done && !!task.deadline && task.deadline < today;
  const meta = done
    ? t('goals.doneOn', {
        date: formatDay(dayKey(task.updatedAt, timeZone), i18n.language, false),
      })
    : task.deadline
      ? t('goals.dueOn', {
          date: formatDay(task.deadline, i18n.language, false),
        })
      : null;

  return (
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        pr: 0.5,
        borderRadius: `${radius.sm}px`,
        '&:hover': { bgcolor: alpha(colors.surfaceContainerHigh, 0.5) },
        '&:hover .task-actions, &:focus-within .task-actions': { opacity: 1 },
      }}
    >
      <Checkbox
        size="small"
        checked={done}
        disabled={dropped}
        onChange={(e) =>
          handlers.onStatus(task, e.target.checked ? 'done' : 'active')
        }
        slotProps={{ input: { 'aria-label': task.title } }}
      />
      {/* Title with the date beside it, or under it on narrow screens. */}
      <Box
        sx={{
          flex: 1,
          minWidth: 0,
          py: 0.5,
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          alignItems: { xs: 'flex-start', sm: 'center' },
          columnGap: 1,
        }}
      >
        <Box
          sx={{
            flex: 1,
            minWidth: 0,
            fontSize: 13,
            lineHeight: '20px',
            color: done || dropped ? colors.textMuted : colors.text,
            overflowWrap: 'anywhere',
            transition: 'color 300ms',
          }}
        >
          {/* A strike line drawn left to right when the task is ticked. */}
          <Box
            component="span"
            sx={{
              backgroundImage: 'linear-gradient(currentColor, currentColor)',
              backgroundRepeat: 'no-repeat',
              backgroundPosition: '0 55%',
              backgroundSize: done || dropped ? '100% 1px' : '0% 1px',
              boxDecorationBreak: 'clone',
              WebkitBoxDecorationBreak: 'clone',
              transition:
                'background-size 350ms cubic-bezier(0.22, 1, 0.36, 1)',
            }}
          >
            {task.title}
          </Box>
        </Box>
        {meta && (
          <Box
            component="span"
            sx={{
              ...mono,
              fontSize: 10,
              whiteSpace: 'nowrap',
              color: overdue ? colors.error : colors.textMuted,
            }}
          >
            {meta}
          </Box>
        )}
      </Box>
      {/* Touch screens get a menu; desktop shows the buttons on hover. */}
      <Box sx={{ display: { xs: 'flex', md: 'none' } }}>
        <ItemMenu
          label={t('goals.menu.label')}
          actions={[
            {
              label: t('goals.menu.edit'),
              icon: <EditOutlinedIcon fontSize="small" />,
              onClick: () => handlers.onEdit(task, 'task'),
            },
            {
              label: t('goals.menu.delete'),
              icon: <DeleteOutlineIcon fontSize="small" />,
              onClick: () => handlers.onDelete(task, 'task'),
              danger: true,
            },
          ]}
        />
      </Box>
      <Box
        className="task-actions"
        sx={{
          display: { xs: 'none', md: 'flex' },
          opacity: 0,
          transition: 'opacity 120ms',
        }}
      >
        <IconButton
          size="small"
          aria-label={t('goals.menu.edit')}
          onClick={() => handlers.onEdit(task, 'task')}
          sx={{ color: colors.textSecondary }}
        >
          <EditOutlinedIcon sx={{ fontSize: 16 }} />
        </IconButton>
        <IconButton
          size="small"
          aria-label={t('goals.menu.delete')}
          onClick={() => handlers.onDelete(task, 'task')}
          sx={{
            color: colors.textSecondary,
            '&:hover': { color: colors.error },
          }}
        >
          <DeleteOutlineIcon sx={{ fontSize: 16 }} />
        </IconButton>
      </Box>
    </Box>
  );
}
