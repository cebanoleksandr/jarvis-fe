import type { ReactNode } from 'react';

import BadgeOutlinedIcon from '@mui/icons-material/BadgeOutlined';
import CodeOutlinedIcon from '@mui/icons-material/CodeOutlined';
import GroupsOutlinedIcon from '@mui/icons-material/GroupsOutlined';
import ScheduleOutlinedIcon from '@mui/icons-material/ScheduleOutlined';
import ShieldOutlinedIcon from '@mui/icons-material/ShieldOutlined';
import TuneOutlinedIcon from '@mui/icons-material/TuneOutlined';

import type { MemoryCategory } from '../../services';
import { colors } from '../../theme';

/** Icon and accent per memory category; labels live in i18n (`memory.category.*`). */
export const CATEGORY_META: Record<
  MemoryCategory,
  { icon: ReactNode; color: string }
> = {
  schedule: {
    icon: <ScheduleOutlinedIcon fontSize="inherit" />,
    color: colors.accent,
  },
  preferences: {
    icon: <TuneOutlinedIcon fontSize="inherit" />,
    color: colors.tertiary,
  },
  people: {
    icon: <GroupsOutlinedIcon fontSize="inherit" />,
    color: colors.success,
  },
  directive: {
    icon: <ShieldOutlinedIcon fontSize="inherit" />,
    color: colors.warning,
  },
  technical: {
    icon: <CodeOutlinedIcon fontSize="inherit" />,
    color: colors.accentText,
  },
  other: {
    icon: <BadgeOutlinedIcon fontSize="inherit" />,
    color: colors.textSecondary,
  },
};
