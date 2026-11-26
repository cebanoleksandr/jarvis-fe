import { useEffect, useState, type ComponentType } from 'react';
import { useTranslation } from 'react-i18next';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import IconButton from '@mui/material/IconButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import { alpha } from '@mui/material/styles';
import type { SvgIconProps } from '@mui/material/SvgIcon';
import AddIcon from '@mui/icons-material/Add';
import CalendarTodayOutlinedIcon from '@mui/icons-material/CalendarTodayOutlined';
import ChatBubbleOutlineOutlinedIcon from '@mui/icons-material/ChatBubbleOutlineOutlined';
import FlagOutlinedIcon from '@mui/icons-material/FlagOutlined';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import PsychologyOutlinedIcon from '@mui/icons-material/PsychologyOutlined';
import SearchIcon from '@mui/icons-material/Search';
import SettingsOutlinedIcon from '@mui/icons-material/SettingsOutlined';

import { APP_NAME } from '../../constants';
import {
  useCreateConversation,
  useCurrentUser,
  useCalendarEvents,
  useGoals,
  useMemories,
} from '../../queries';
import { colors, fonts, palette } from '../../theme';
import { AppLogo } from '../ui/AppLogo';
import { UserAvatar } from '../ui/UserAvatar';
import LogoutPopup from '../popups/LogoutPopup';
import { Recents } from './Recents';
import { useAppDispatch } from '../../store/hooks';
import { openSearchAC } from '../../store/uiSlice';
import { StatusDot } from '../ui/StatusDot';

export const SIDEBAR_WIDTH = 260;

const CYAN = palette.primary.base;

const monoLabel = {
  fontFamily: fonts.mono,
  fontWeight: 500,
  fontSize: 10,
  lineHeight: '12px',
  letterSpacing: '0.6px',
  whiteSpace: 'nowrap',
} as const;

interface NavItem {
  to: string;
  label: string;
  Icon: ComponentType<SvgIconProps>;
  badge?: string;
}

interface SidebarProps {
  /** Called after any navigation, e.g. to close the mobile drawer. */
  onNavigate?: () => void;
}

export function Sidebar({ onNavigate }: SidebarProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const createConversation = useCreateConversation();
  const { data: goals } = useGoals();
  const { data: memories } = useMemories();
  const { data: events } = useCalendarEvents();
  const todayEvents = events?.events.filter((e) => !e.allDay).length;

  const activeGoals = goals?.filter(
    (g) => !g.parentId && g.status === 'active',
  ).length;

  const nav: NavItem[] = [
    { to: '/chat', label: t('nav.chat'), Icon: ChatBubbleOutlineOutlinedIcon },
    {
      to: '/today',
      label: t('nav.today'),
      Icon: CalendarTodayOutlinedIcon,
      badge:
        todayEvents !== undefined
          ? t('sidebar.events', { count: todayEvents })
          : undefined,
    },
    {
      to: '/goals',
      label: t('nav.goals'),
      Icon: FlagOutlinedIcon,
      badge:
        activeGoals !== undefined
          ? t('sidebar.goalsActive', { count: activeGoals })
          : undefined,
    },
    {
      to: '/memory',
      label: t('nav.memory'),
      Icon: PsychologyOutlinedIcon,
      badge: memories
        ? t('sidebar.notes', { count: memories.length })
        : undefined,
    },
  ];

  const newChat = async () => {
    if (createConversation.isPending) return;
    const conversation = await createConversation.mutateAsync();
    navigate(`/chat/${conversation.id}`);
    onNavigate?.();
  };

  // ⌘K / Ctrl+K starts a new chat from anywhere in the app.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        void newChat();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <Box
      component="aside"
      sx={{
        width: SIDEBAR_WIDTH,
        height: '100%',
        flexShrink: 0,
        display: 'flex',
        flexDirection: 'column',
        bgcolor: colors.surface,
        borderRight: `1px solid ${colors.border}`,
      }}
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: 2,
          p: 2,
          minHeight: 0,
          flex: 1,
        }}
      >
        {/* Brand */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            pt: 0.5,
            px: 0.5,
          }}
        >
          <Box
            component="span"
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1.25,
              fontWeight: 600,
              fontSize: 18,
              lineHeight: '26px',
              letterSpacing: '-0.45px',
              color: colors.text,
            }}
          >
            <AppLogo size={28} />
            {APP_NAME}
          </Box>
        </Box>

        {/* New chat */}
        <ButtonBase
          onClick={() => void newChat()}
          disabled={createConversation.isPending}
          sx={{
            width: '100%',
            justifyContent: 'space-between',
            px: '17px',
            py: '11px',
            borderRadius: '12px',
            bgcolor: colors.surfaceContainer,
            border: `1px solid ${alpha(colors.outline, 0.4)}`,
            transition: 'border-color 150ms, background-color 150ms',
            '&:hover': {
              borderColor: alpha(CYAN, 0.3),
              bgcolor: colors.surfaceContainerHigh,
            },
            '&.Mui-focusVisible': { outline: `2px solid ${alpha(CYAN, 0.5)}` },
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <AddIcon sx={{ fontSize: 14, color: colors.text }} />
            <Box
              component="span"
              sx={{
                fontWeight: 500,
                fontSize: 12,
                lineHeight: '16px',
                color: colors.text,
              }}
            >
              {t('sidebar.newChat')}
            </Box>
          </Box>
        </ButtonBase>

        {/* Search over chats; `/` opens it too. */}
        <ButtonBase
          onClick={() => {
            onNavigate?.();
            dispatch(openSearchAC());
          }}
          title={t('search.shortcut')}
          sx={{
            width: '100%',
            justifyContent: 'flex-start',
            gap: 1,
            mt: -1,
            px: '17px',
            py: '9px',
            borderRadius: '12px',
            color: colors.textSecondary,
            transition: 'color 150ms, background-color 150ms',
            '&:hover': {
              color: colors.text,
              bgcolor: alpha(colors.surfaceContainerHigh, 0.6),
            },
            '&.Mui-focusVisible': { outline: `2px solid ${alpha(CYAN, 0.5)}` },
          }}
        >
          <SearchIcon sx={{ fontSize: 14 }} />
          <Box
            component="span"
            sx={{ fontWeight: 500, fontSize: 12, lineHeight: '16px' }}
          >
            {t('search.button')}
          </Box>
        </ButtonBase>

        {/* Primary navigation */}
        <Box
          component="nav"
          sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, pt: 0.5 }}
        >
          {nav.map((item) => (
            <NavRow key={item.to} item={item} onNavigate={onNavigate} />
          ))}
        </Box>

        <Recents onNavigate={onNavigate} />
      </Box>

      <ProfileCard />
    </Box>
  );
}

function NavRow({
  item,
  onNavigate,
}: {
  item: NavItem;
  onNavigate?: () => void;
}) {
  const { to, label, Icon, badge } = item;
  return (
    <NavLink to={to} onClick={onNavigate} style={{ textDecoration: 'none' }}>
      {({ isActive }) => (
        <Box
          sx={{
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 1,
            p: 1,
            borderRadius: '8px',
            border: '1px solid transparent',
            color: isActive ? colors.accentText : colors.textSecondary,
            transition: 'background-color 150ms, color 200ms',
            ...(!isActive && {
              '&:hover': {
                bgcolor: alpha(colors.surfaceContainer, 0.7),
                color: colors.text,
              },
            }),
          }}
        >
          {/* One highlight that glides to the active item instead of jumping. */}
          {isActive && (
            <motion.span
              layoutId="sidebar-nav-active"
              transition={{ type: 'spring', stiffness: 500, damping: 40 }}
              style={{
                position: 'absolute',
                inset: -1,
                borderRadius: 8,
                background: alpha(CYAN, 0.1),
                border: `1px solid ${alpha(CYAN, 0.25)}`,
                boxShadow: `0 0 10px ${alpha(CYAN, 0.35)}`,
              }}
            />
          )}
          <Box
            sx={{
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              gap: 1,
            }}
          >
            <Icon sx={{ fontSize: 16 }} />
            <BoldStableLabel bold={isActive}>{label}</BoldStableLabel>
          </Box>
          <Box
            sx={{
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
            }}
          >
            {/* Always in the layout; only fades, so the badge never shifts. */}
            <Box
              component="span"
              sx={{
                display: 'inline-flex',
                opacity: isActive ? 1 : 0,
                transform: isActive ? 'scale(1)' : 'scale(0.4)',
                transition: 'opacity 200ms, transform 200ms',
              }}
            >
              <StatusDot color={CYAN} glow />
            </Box>
            {badge && (
              <Box
                component="span"
                sx={{
                  ...monoLabel,
                  px: '6px',
                  py: '2px',
                  borderRadius: '4px',
                  bgcolor: isActive
                    ? alpha(CYAN, 0.2)
                    : colors.surfaceContainerHigh,
                  color: isActive ? colors.accentText : colors.textSecondary,
                  transition: 'background-color 200ms, color 200ms',
                }}
              >
                {badge}
              </Box>
            )}
          </Box>
        </Box>
      )}
    </NavLink>
  );
}

/**
 * Text that turns semibold without changing width: an invisible bold copy
 * reserves the space, so nothing next to it moves.
 */
function BoldStableLabel({
  bold,
  children,
}: {
  bold: boolean;
  children: string;
}) {
  return (
    <Box
      component="span"
      sx={{
        display: 'inline-grid',
        fontSize: 12,
        lineHeight: '16px',
        '& > span': { gridArea: '1 / 1' },
      }}
    >
      <Box component="span" sx={{ fontWeight: bold ? 600 : 500 }}>
        {children}
      </Box>
      <Box
        component="span"
        aria-hidden
        sx={{ fontWeight: 600, visibility: 'hidden' }}
      >
        {children}
      </Box>
    </Box>
  );
}

function ProfileCard() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: user } = useCurrentUser();
  const [anchor, setAnchor] = useState<HTMLElement | null>(null);
  const [confirmLogout, setConfirmLogout] = useState(false);

  if (!user) return null;

  return (
    <Box
      sx={{
        borderTop: `1px solid ${colors.border}`,
        px: 2,
        pt: '17px',
        pb: 'calc(16px + env(safe-area-inset-bottom))',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1,
          p: '9px',
          borderRadius: '12px',
          bgcolor: colors.surfaceContainerLow,
          border: `1px solid ${alpha(colors.outline, 0.2)}`,
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            minWidth: 0,
          }}
        >
          <UserAvatar
            name={user.name}
            email={user.email}
            src={user.avatarUrl}
          />
          <Box sx={{ minWidth: 0 }}>
            <Box
              sx={{
                fontWeight: 500,
                fontSize: 12,
                lineHeight: '15px',
                color: colors.text,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}
            >
              {user.name ?? user.email}
            </Box>
            <Box
              sx={{
                ...monoLabel,
                color: colors.textSecondary,
                overflow: 'hidden',
                textOverflow: 'ellipsis',
              }}
            >
              {user.email}
            </Box>
          </Box>
        </Box>
        <IconButton
          size="small"
          aria-label={t('sidebar.accountMenu')}
          onClick={(e) => setAnchor(e.currentTarget)}
          sx={{
            color: colors.textSecondary,
            '&:hover': { color: colors.text },
          }}
        >
          <SettingsOutlinedIcon sx={{ fontSize: 16 }} />
        </IconButton>
      </Box>

      <Menu
        anchorEl={anchor}
        open={!!anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'top', horizontal: 'right' }}
        transformOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <MenuItem
          onClick={() => {
            setAnchor(null);
            navigate('/memory');
          }}
        >
          <ListItemIcon>
            <SettingsOutlinedIcon fontSize="small" />
          </ListItemIcon>
          {t('sidebar.settings')}
        </MenuItem>
        <MenuItem
          onClick={() => {
            setAnchor(null);
            setConfirmLogout(true);
          }}
        >
          <ListItemIcon>
            <LogoutOutlinedIcon fontSize="small" />
          </ListItemIcon>
          {t('sidebar.logout')}
        </MenuItem>
      </Menu>

      <LogoutPopup
        isVisible={confirmLogout}
        onClose={() => setConfirmLogout(false)}
      />
    </Box>
  );
}
