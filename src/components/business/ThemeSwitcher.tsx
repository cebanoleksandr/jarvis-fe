import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import ButtonBase from '@mui/material/ButtonBase';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import { useColorScheme } from '@mui/material/styles';
import CheckIcon from '@mui/icons-material/Check';
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined';
import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined';
import SettingsBrightnessOutlinedIcon from '@mui/icons-material/SettingsBrightnessOutlined';

import { alpha, colors } from '../../theme';

const MODES = [
  { mode: 'system', Icon: SettingsBrightnessOutlinedIcon },
  { mode: 'light', Icon: LightModeOutlinedIcon },
  { mode: 'dark', Icon: DarkModeOutlinedIcon },
] as const;

/** Icon button next to the language switcher: system, light or dark theme. */
export function ThemeSwitcher() {
  const { t } = useTranslation();
  const { mode = 'system', setMode } = useColorScheme();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const Current = MODES.find((m) => m.mode === mode)?.Icon ?? MODES[0].Icon;

  return (
    <>
      <ButtonBase
        aria-label={`${t('theme.label')}: ${t(`theme.${mode}`)}`}
        aria-haspopup="menu"
        aria-expanded={anchor ? 'true' : undefined}
        onClick={(e) => setAnchor(e.currentTarget)}
        sx={{
          width: 24,
          height: 24,
          borderRadius: '4px',
          border: `1px solid ${colors.border}`,
          bgcolor: colors.surfaceContainerLow,
          color: colors.textSecondary,
          transition: 'border-color 150ms, color 150ms',
          '&:hover': {
            color: colors.text,
            borderColor: alpha(colors.accent, 0.3),
          },
          '&.Mui-focusVisible': {
            outline: `2px solid ${alpha(colors.accent, 0.5)}`,
          },
        }}
      >
        <Current sx={{ fontSize: 14 }} />
      </ButtonBase>

      <Menu
        anchorEl={anchor}
        open={!!anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
      >
        {MODES.map(({ mode: m, Icon }) => (
          <MenuItem
            key={m}
            selected={m === mode}
            onClick={() => {
              setAnchor(null);
              setMode(m);
            }}
          >
            <ListItemIcon>
              <Icon fontSize="small" />
            </ListItemIcon>
            <ListItemText>{t(`theme.${m}`)}</ListItemText>
            <ListItemIcon sx={{ justifyContent: 'flex-end', ml: 2 }}>
              {m === mode && <CheckIcon fontSize="small" />}
            </ListItemIcon>
          </MenuItem>
        ))}
      </Menu>
    </>
  );
}
