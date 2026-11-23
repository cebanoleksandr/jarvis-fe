import BedtimeOutlinedIcon from '@mui/icons-material/BedtimeOutlined';
import EventRepeatOutlinedIcon from '@mui/icons-material/EventRepeatOutlined';
import WbSunnyOutlinedIcon from '@mui/icons-material/WbSunnyOutlined';

import type { BriefingKind } from '../../services';

const ICONS = {
  morning: WbSunnyOutlinedIcon,
  evening: BedtimeOutlinedIcon,
  weekly: EventRepeatOutlinedIcon,
} as const;

/** Sun, moon or calendar for the morning, evening and weekly briefings. */
export function BriefingIcon({
  kind,
  size = 14,
  color = 'inherit',
}: {
  kind: BriefingKind;
  size?: number;
  color?: string;
}) {
  const Icon = ICONS[kind];
  return <Icon sx={{ fontSize: size, flexShrink: 0, color }} />;
}
