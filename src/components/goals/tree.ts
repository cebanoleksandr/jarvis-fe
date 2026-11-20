import type { Goal, GoalStatus } from '../../services';

/** A goal with its projects, and each project with its tasks. */
export interface GoalNode extends Goal {
  children: GoalNode[];
}

/** Builds the goal -> project -> task tree from the flat list (keeps list order). */
export function buildGoalTree(goals: Goal[]): GoalNode[] {
  const nodes = new Map<string, GoalNode>(
    goals.map((g) => [g.id, { ...g, children: [] }]),
  );
  const roots: GoalNode[] = [];
  for (const node of nodes.values()) {
    const parent = node.parentId ? nodes.get(node.parentId) : undefined;
    if (parent) parent.children.push(node);
    // An orphan (parent not loaded) is shown as a goal rather than lost.
    else roots.push(node);
  }
  return roots;
}

const counts = (s: GoalStatus) => s !== 'dropped';

export interface Progress {
  done: number;
  total: number;
  /** 0..1 */
  ratio: number;
}

/**
 * Share of finished work: tasks if the goal has any, otherwise projects,
 * otherwise the goal itself. Dropped items are left out.
 */
export function progressOf(goal: GoalNode): Progress {
  const projects = goal.children.filter((p) => counts(p.status));
  const tasks = projects.flatMap((p) =>
    p.children.filter((t) => counts(t.status)),
  );
  const items = tasks.length ? tasks : projects.length ? projects : [goal];
  const done = items.filter((i) => i.status === 'done').length;
  return { done, total: items.length, ratio: done / items.length };
}

export function stats(goal: GoalNode) {
  const projects = goal.children.filter((p) => counts(p.status));
  return {
    projects: projects.length,
    tasks: projects.reduce(
      (n, p) => n + p.children.filter((t) => counts(t.status)).length,
      0,
    ),
  };
}

const DAY = 86_400_000;
const toDay = (key: string) => Date.parse(`${key}T00:00:00Z`);

/** Whole days from `today` to `deadline` (both `YYYY-MM-DD`); negative when overdue. */
export function daysBetween(today: string, deadline: string) {
  return Math.round((toDay(deadline) - toDay(today)) / DAY);
}

export type Pace = 'ahead' | 'onTrack' | 'behind' | 'overdue';

/**
 * Compares progress with the time used between creation and the deadline.
 * `null` when there is nothing to compare (no deadline, no projects or not
 * active).
 */
export function paceOf(
  goal: GoalNode,
  today: string,
  createdDay: string,
): Pace | null {
  // A goal with nothing broken out yet has no progress to compare.
  if (goal.status !== 'active' || !goal.deadline || !goal.children.length)
    return null;
  const left = daysBetween(today, goal.deadline);
  const { ratio } = progressOf(goal);
  if (left < 0) return ratio >= 1 ? 'ahead' : 'overdue';
  const span = Math.max(1, daysBetween(createdDay, goal.deadline));
  const elapsed = Math.min(1, Math.max(0, (span - left) / span));
  if (ratio >= elapsed + 0.1) return 'ahead';
  if (ratio >= elapsed - 0.15) return 'onTrack';
  return 'behind';
}

/** Statuses as the page tabs group them. */
export const GOAL_TABS = ['active', 'paused', 'done', 'dropped'] as const;
export type GoalTab = (typeof GOAL_TABS)[number];
