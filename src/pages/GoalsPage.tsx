import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ButtonBase from '@mui/material/ButtonBase';
import CircularProgress from '@mui/material/CircularProgress';
import { alpha } from '@mui/material/styles';
import {
  AnimatePresence,
  LayoutGroup,
  motion,
  MotionConfig,
} from 'framer-motion';
import AddIcon from '@mui/icons-material/Add';
import FlagOutlinedIcon from '@mui/icons-material/FlagOutlined';

import { DeleteGoalPopup } from '../components/goals/DeleteGoalPopup';
import { GoalAssistantPanel } from '../components/goals/GoalAssistantPanel';
import { GoalCard, type GoalHandlers } from '../components/goals/GoalCard';
import { fade, rise, smooth } from '../components/goals/motion';
import {
  GoalFormPopup,
  type GoalFormValues,
  type GoalKind,
} from '../components/goals/GoalFormPopup';
import {
  buildGoalTree,
  GOAL_TABS,
  type GoalNode,
  type GoalTab,
} from '../components/goals/tree';
import {
  useCreateGoal,
  useCurrentUser,
  useDeleteGoal,
  useGoals,
  useUpdateGoal,
} from '../queries';
import { setAlertAC } from '../store/alertSlice';
import { useAppDispatch } from '../store/hooks';
import { colors, fonts, radius } from '../theme';

type FormState = {
  kind: GoalKind;
  /** Set when editing an existing item. */
  id?: string;
  initial?: Partial<GoalFormValues>;
} | null;

type DeleteState = {
  id: string;
  kind: GoalKind;
  title: string;
  children: number;
} | null;

const countDescendants = (n: GoalNode): number =>
  n.children.reduce((sum, c) => sum + 1 + countDescendants(c), 0);

/** Long-term goals: goal -> projects -> tasks, with the assistant on the side. */
export default function GoalsPage() {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const { data: user } = useCurrentUser();
  const goals = useGoals();
  const createGoal = useCreateGoal();
  const updateGoal = useUpdateGoal();
  const deleteGoal = useDeleteGoal();

  const [tab, setTab] = useState<GoalTab>('active');
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(null);
  const [toDelete, setToDelete] = useState<DeleteState>(null);

  const tree = useMemo(() => buildGoalTree(goals.data ?? []), [goals.data]);
  const byTab = (s: GoalTab) => tree.filter((g) => g.status === s);
  const list = byTab(tab);
  // The selected goal, or the first one of the tab.
  const expanded = list.find((g) => g.id === expandedId) ?? list[0] ?? null;

  const failed = () =>
    dispatch(setAlertAC({ text: 'goals.saveFailed', mode: 'error' }));

  const handlers: GoalHandlers = {
    onEdit: (node, kind) =>
      setForm({
        kind,
        id: node.id,
        initial: {
          title: node.title,
          deadline: node.deadline,
          notes: node.notes,
        },
      }),
    onDelete: (node, kind) =>
      setToDelete({
        id: node.id,
        kind,
        title: node.title,
        children: countDescendants(node),
      }),
    onAdd: (parent, title) =>
      createGoal.mutate({ title, parentId: parent.id }, { onError: failed }),
    onStatus: (node, status) =>
      updateGoal.mutate(
        { id: node.id, patch: { status } },
        { onError: failed },
      ),
  };

  const submitForm = async (values: GoalFormValues) => {
    if (form?.id) {
      await updateGoal.mutateAsync({ id: form.id, patch: values });
    } else {
      const goal = await createGoal.mutateAsync(values);
      setTab('active');
      setExpandedId(goal.id);
    }
  };

  let content;
  let contentKey: string = tab;
  if (goals.isPending) {
    contentKey = 'loading';
    content = (
      <Box sx={{ display: 'grid', placeItems: 'center', py: 8 }}>
        <CircularProgress size={24} />
      </Box>
    );
  } else if (goals.isError) {
    contentKey = 'error';
    content = (
      <Alert
        severity="error"
        variant="outlined"
        action={
          <Button
            color="inherit"
            size="small"
            onClick={() => void goals.refetch()}
          >
            {t('chat.retry')}
          </Button>
        }
      >
        {t('goals.loadFailed')}
      </Alert>
    );
  } else if (!tree.length) {
    contentKey = 'empty';
    content = <EmptyGoals onCreate={() => setForm({ kind: 'goal' })} />;
  } else if (!list.length) {
    content = (
      <Box
        sx={{
          py: 6,
          textAlign: 'center',
          fontSize: 14,
          color: colors.textMuted,
        }}
      >
        {t(`goals.emptyTab.${tab}`)}
      </Box>
    );
  } else {
    content = (
      <Box sx={{ display: 'flex', flexDirection: 'column' }}>
        {/* Padding instead of gap, so a removed card closes up smoothly. */}
        <AnimatePresence>
          {list.map((g, i) => (
            <motion.div
              key={g.id}
              custom={i}
              variants={rise}
              initial="hidden"
              animate="shown"
              exit="exit"
              style={{ paddingBottom: 16 }}
            >
              <GoalCard
                goal={g}
                expanded={g.id === expanded?.id}
                onExpand={() => setExpandedId(g.id)}
                handlers={handlers}
                timeZone={user?.timezone}
              />
            </motion.div>
          ))}
        </AnimatePresence>
      </Box>
    );
  }

  return (
    // Honours the OS "reduce motion" setting.
    <MotionConfig reducedMotion="user">
      <Box sx={{ height: '100%', overflowY: 'auto', bgcolor: colors.surface }}>
        <Box
          sx={{
            maxWidth: 1240,
            mx: 'auto',
            p: { xs: 2, sm: 3, lg: 4 },
            display: 'grid',
            gridTemplateColumns: {
              xs: 'minmax(0, 1fr)',
              lg: 'minmax(0, 1fr) 340px',
            },
            gap: 3,
            alignItems: 'start',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: 3,
              minWidth: 0,
            }}
          >
            <Box
              component={motion.div}
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={smooth}
              sx={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: 2,
              }}
            >
              <Box sx={{ flex: '1 1 200px', minWidth: 0 }}>
                <Box
                  component="h1"
                  sx={{
                    m: 0,
                    fontSize: 28,
                    lineHeight: '36px',
                    fontWeight: 600,
                    letterSpacing: '-0.6px',
                    color: colors.textStrong,
                  }}
                >
                  {t('pageTitle.goals')}
                </Box>
                <Box
                  sx={{
                    fontFamily: fonts.mono,
                    fontSize: 11,
                    lineHeight: '16px',
                    color: colors.textSecondary,
                    mt: 0.5,
                  }}
                >
                  {t('goals.subtitle')}
                </Box>
              </Box>
              {tree.length > 0 && (
                <Tabs
                  value={tab}
                  onChange={setTab}
                  counts={
                    Object.fromEntries(
                      GOAL_TABS.map((s) => [s, byTab(s).length]),
                    ) as Record<GoalTab, number>
                  }
                />
              )}
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => setForm({ kind: 'goal' })}
              >
                {t('goals.newGoal')}
              </Button>
            </Box>
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={contentKey}
                variants={fade}
                initial="hidden"
                animate="shown"
                exit="exit"
              >
                {content}
              </motion.div>
            </AnimatePresence>
          </Box>

          <Box
            component={motion.div}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ ...smooth, delay: 0.1 }}
            sx={{ position: { lg: 'sticky' }, top: { lg: 32 } }}
          >
            <GoalAssistantPanel goal={expanded} />
          </Box>
        </Box>

        <GoalFormPopup
          open={form}
          onClose={() => setForm(null)}
          onSubmit={submitForm}
        />
        <DeleteGoalPopup
          target={toDelete}
          onClose={() => setToDelete(null)}
          onConfirm={() =>
            toDelete && deleteGoal.mutate(toDelete.id, { onError: failed })
          }
        />
      </Box>
    </MotionConfig>
  );
}

function Tabs({
  value,
  onChange,
  counts,
}: {
  value: GoalTab;
  onChange: (tab: GoalTab) => void;
  counts: Record<GoalTab, number>;
}) {
  const { t } = useTranslation();
  // "Dropped" only shows up once something was dropped.
  const tabs = GOAL_TABS.filter((s) => s !== 'dropped' || counts.dropped > 0);
  return (
    <LayoutGroup id="goal-tabs">
      <Box
        role="tablist"
        sx={{
          display: 'flex',
          gap: 0.5,
          p: 0.5,
          borderRadius: `${radius.md}px`,
          bgcolor: alpha(colors.surfaceContainerLow, 0.8),
          border: `1px solid ${alpha(colors.outline, 0.3)}`,
          overflowX: 'auto',
          scrollbarWidth: 'none',
        }}
      >
        {tabs.map((s) => {
          const selected = s === value;
          return (
            <ButtonBase
              key={s}
              role="tab"
              aria-selected={selected}
              onClick={() => onChange(s)}
              sx={{
                position: 'relative',
                gap: 1,
                px: 1.5,
                py: 0.75,
                borderRadius: `${radius.sm + 2}px`,
                fontSize: 13,
                fontWeight: 500,
                whiteSpace: 'nowrap',
                color: selected ? colors.accentText : colors.textSecondary,
                transition: 'color 200ms',
                '&:hover': {
                  color: selected ? colors.accentText : colors.text,
                },
                '& > :not(.tab-pill)': { position: 'relative' },
              }}
            >
              {/* The highlight glides between tabs. */}
              {selected && (
                <motion.span
                  layoutId="pill"
                  className="tab-pill"
                  transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                  style={{
                    position: 'absolute',
                    inset: 0,
                    borderRadius: radius.sm + 2,
                    backgroundColor: alpha(colors.accent, 0.1),
                    border: `1px solid ${alpha(colors.accent, 0.3)}`,
                  }}
                />
              )}
              <span>{t(`goals.tab.${s}`)}</span>
              <Box
                component="span"
                sx={{
                  fontFamily: fonts.mono,
                  fontSize: 10,
                  px: 0.75,
                  borderRadius: '4px',
                  bgcolor: alpha(colors.outline, selected ? 0.6 : 0.4),
                  color: selected ? colors.accentText : colors.textSecondary,
                  transition: 'background-color 200ms, color 200ms',
                }}
              >
                {counts[s]}
              </Box>
            </ButtonBase>
          );
        })}
      </Box>
    </LayoutGroup>
  );
}

function EmptyGoals({ onCreate }: { onCreate: () => void }) {
  const { t } = useTranslation();
  return (
    <Box
      sx={{
        py: 8,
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
      <FlagOutlinedIcon sx={{ fontSize: 32, color: colors.accentText }} />
      <Box sx={{ fontSize: 16, fontWeight: 600, color: colors.textStrong }}>
        {t('goals.emptyTitle')}
      </Box>
      <Box sx={{ fontSize: 13, color: colors.textSecondary, maxWidth: 380 }}>
        {t('goals.emptyText')}
      </Box>
      <Button
        variant="outlined"
        startIcon={<AddIcon />}
        onClick={onCreate}
        sx={{ mt: 1 }}
      >
        {t('goals.newGoal')}
      </Button>
    </Box>
  );
}
