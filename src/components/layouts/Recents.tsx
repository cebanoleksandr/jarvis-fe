import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { NavLink, useMatch, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';

import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import InputBase from '@mui/material/InputBase';
import ListItemIcon from '@mui/material/ListItemIcon';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import { alpha } from '@mui/material/styles';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutlined';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import MoreHorizIcon from '@mui/icons-material/MoreHoriz';
import PushPinIcon from '@mui/icons-material/PushPin';
import PushPinOutlinedIcon from '@mui/icons-material/PushPinOutlined';

import {
  useConversations,
  useCurrentUser,
  useDeleteConversation,
  useUpdateConversation,
} from '../../queries';
import { ApiError, type Conversation } from '../../services';
import { setAlertAC } from '../../store/alertSlice';
import { useAppDispatch } from '../../store/hooks';
import { colors, fonts } from '../../theme';
import { BriefingIcon } from '../chat/BriefingIcon';
import { conversationTitle, isUnreadBriefing } from '../chat/conversationTitle';
import ConfirmPopup from '../popups/ConfirmPopup';
import { StatusDot } from '../ui/StatusDot';
import { expand } from '../ui/motion';

const sectionLabel = {
  fontFamily: fonts.mono,
  fontSize: 10,
  lineHeight: '12px',
  px: 0.5,
  fontWeight: 600,
  letterSpacing: '0.5px',
  textTransform: 'uppercase',
  color: colors.textSecondary,
} as const;

type Item =
  | { type: 'header'; key: string; label: string; pinned: boolean }
  | { type: 'chat'; key: string; chat: Conversation };

/**
 * Pinned chats on top, then recent ones. Each row has a menu to pin,
 * rename or delete; rows glide between the two blocks when (un)pinned.
 */
export function Recents({ onNavigate }: { onNavigate?: () => void }) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { data: conversations } = useConversations();
  const { data: user } = useCurrentUser();
  const update = useUpdateConversation();
  const remove = useDeleteConversation();
  const activeId = useMatch('/chat/:conversationId')?.params.conversationId;

  const [menu, setMenu] = useState<{ anchor: HTMLElement; id: string } | null>(
    null,
  );
  const [editingId, setEditingId] = useState<string | null>(null);
  // Rename starts once the menu has closed: while it closes, MUI moves focus
  // around, which would blur (and so end) a field opened right away.
  const pendingRename = useRef<string | null>(null);
  const [toDelete, setToDelete] = useState<Conversation | null>(null);

  if (!conversations?.length) return null;

  const labelOf = (c: Conversation) =>
    conversationTitle(c, t, i18n.language, user?.timezone);
  const failed = (err?: unknown) =>
    dispatch(
      setAlertAC({
        text:
          err instanceof ApiError && err.status === 400
            ? 'sidebar.pinLimit'
            : 'sidebar.chatActionFailed',
        mode: 'error',
      }),
    );

  const saveTitle = (c: Conversation, value: string) => {
    setEditingId(null);
    const title = value.trim().slice(0, 200);
    if (!title || title === labelOf(c)) return;
    update.mutate({ id: c.id, patch: { title } }, { onError: failed });
  };

  const togglePin = (c: Conversation) =>
    update.mutate(
      { id: c.id, patch: { pinned: !c.pinnedAt } },
      { onError: failed },
    );

  const confirmDelete = () => {
    if (!toDelete) return;
    const id = toDelete.id;
    setToDelete(null);
    // Leave the conversation before it disappears under us.
    if (id === activeId) navigate('/chat', { replace: true });
    remove.mutate(id, { onError: () => failed() });
  };

  const pinned = conversations.filter((c) => c.pinnedAt);
  const recent = conversations.filter((c) => !c.pinnedAt);
  const items: Item[] = [
    ...(pinned.length
      ? [
          {
            type: 'header',
            key: 'h-pinned',
            label: t('sidebar.pinned'),
            pinned: true,
          } as const,
        ]
      : []),
    ...pinned.map((chat) => ({ type: 'chat' as const, key: chat.id, chat })),
    ...(recent.length
      ? [
          {
            type: 'header',
            key: 'h-recent',
            label: t('sidebar.recents'),
            pinned: false,
          } as const,
        ]
      : []),
    ...recent.map((chat) => ({ type: 'chat' as const, key: chat.id, chat })),
  ];
  const menuChat = menu
    ? conversations.find((c) => c.id === menu.id)
    : undefined;

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', pt: 1, minHeight: 0 }}>
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          overflowY: 'auto',
          minHeight: 0,
          pr: 0.5,
        }}
      >
        <AnimatePresence initial={false}>
          {items.map((item, i) => (
            <motion.div
              key={item.key}
              layout="position"
              variants={expand}
              initial="hidden"
              animate="shown"
              exit="exit"
              transition={{
                layout: { duration: 0.3, ease: [0.22, 1, 0.36, 1] },
              }}
            >
              {item.type === 'header' ? (
                <Box
                  component="span"
                  sx={{
                    ...sectionLabel,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 0.5,
                    pt: i === 0 ? 0 : 1.5,
                    pb: 1,
                  }}
                >
                  {item.pinned && (
                    <PushPinIcon
                      sx={{ fontSize: 11, transform: 'rotate(45deg)' }}
                    />
                  )}
                  {item.label}
                </Box>
              ) : (
                <Row
                  chat={item.chat}
                  label={labelOf(item.chat)}
                  active={item.chat.id === activeId}
                  menuOpen={menu?.id === item.chat.id}
                  editing={editingId === item.chat.id}
                  onNavigate={onNavigate}
                  onStartEdit={() => setEditingId(item.chat.id)}
                  onSave={(v) => saveTitle(item.chat, v)}
                  onCancelEdit={() => setEditingId(null)}
                  onOpenMenu={(anchor) => setMenu({ anchor, id: item.chat.id })}
                />
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </Box>

      <Menu
        anchorEl={menu?.anchor}
        open={menu !== null}
        onClose={() => setMenu(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        // The ⋯ button is replaced by the field, so there is nothing to return focus to.
        disableRestoreFocus
        slotProps={{
          transition: {
            onExited: () => {
              if (pendingRename.current) setEditingId(pendingRename.current);
              pendingRename.current = null;
            },
          },
        }}
      >
        <MenuItem
          onClick={() => {
            if (menuChat) togglePin(menuChat);
            setMenu(null);
          }}
        >
          <ListItemIcon>
            {menuChat?.pinnedAt ? (
              <PushPinIcon fontSize="small" />
            ) : (
              <PushPinOutlinedIcon fontSize="small" />
            )}
          </ListItemIcon>
          {t(menuChat?.pinnedAt ? 'sidebar.unpinChat' : 'sidebar.pinChat')}
        </MenuItem>
        <MenuItem
          onClick={() => {
            pendingRename.current = menu!.id;
            setMenu(null);
          }}
        >
          <ListItemIcon>
            <EditOutlinedIcon fontSize="small" />
          </ListItemIcon>
          {t('sidebar.renameChat')}
        </MenuItem>
        <MenuItem
          onClick={() => {
            setToDelete(menuChat ?? null);
            setMenu(null);
          }}
          sx={{ color: colors.error }}
        >
          <ListItemIcon sx={{ color: 'inherit' }}>
            <DeleteOutlineIcon fontSize="small" />
          </ListItemIcon>
          {t('sidebar.deleteChat')}
        </MenuItem>
      </Menu>

      <ConfirmPopup
        isVisible={toDelete !== null}
        onClose={() => setToDelete(null)}
        onConfirm={confirmDelete}
        title={t('sidebar.deleteChatTitle')}
        text={
          toDelete
            ? t('sidebar.deleteChatText', { title: labelOf(toDelete) })
            : ''
        }
        confirmLabel={t('sidebar.deleteChat')}
        danger
      />
    </Box>
  );
}

function Row({
  chat,
  label,
  active,
  menuOpen,
  editing,
  onNavigate,
  onStartEdit,
  onSave,
  onCancelEdit,
  onOpenMenu,
}: {
  chat: Conversation;
  label: string;
  active: boolean;
  menuOpen: boolean;
  editing: boolean;
  onNavigate?: () => void;
  onStartEdit: () => void;
  onSave: (value: string) => void;
  onCancelEdit: () => void;
  onOpenMenu: (anchor: HTMLElement) => void;
}) {
  const { t } = useTranslation();
  const unread = isUnreadBriefing(chat) && !active;

  return (
    <Box
      sx={{
        position: 'relative',
        mb: 0.5,
        borderRadius: '8px',
        borderLeft: '2px solid transparent',
        color: alpha(colors.textSecondary, 0.8),
        transition: 'background-color 150ms, color 150ms',
        '&:hover, &:focus-within': {
          bgcolor: alpha(colors.surfaceContainerLow, 0.6),
          color: colors.text,
        },
        '&:hover .chat-menu, &:focus-within .chat-menu': { opacity: 1 },
        ...(unread && { color: colors.textStrong }),
        ...(active && {
          borderLeftColor: colors.accentText,
          bgcolor: alpha(colors.surfaceContainerLow, 0.6),
          color: colors.text,
        }),
      }}
    >
      {editing ? (
        <InputBase
          autoFocus
          defaultValue={label}
          onFocus={(e) => e.currentTarget.select()}
          onBlur={(e) => onSave(e.currentTarget.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') onSave(e.currentTarget.value);
            if (e.key === 'Escape') onCancelEdit();
          }}
          inputProps={{ maxLength: 200, 'aria-label': t('sidebar.renameChat') }}
          sx={{
            width: '100%',
            px: 1,
            py: '3px',
            fontSize: 12,
            color: colors.textStrong,
            borderRadius: '8px',
            boxShadow: `inset 0 0 0 1px ${alpha(colors.accent, 0.5)}`,
          }}
        />
      ) : (
        <Box
          component={NavLink}
          to={`/chat/${chat.id}`}
          onClick={onNavigate}
          onDoubleClick={(e: React.MouseEvent) => {
            e.preventDefault();
            onStartEdit();
          }}
          title={label}
          aria-label={unread ? `${label} · ${t('briefing.new')}` : label}
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.75,
            pl: active ? '10px' : 1,
            pr: 3.5,
            py: '6px',
            color: 'inherit',
            textDecoration: 'none',
            fontWeight: unread ? 600 : 500,
            fontSize: 12,
            lineHeight: '16px',
            whiteSpace: 'nowrap',
            outline: 'none',
          }}
        >
          {chat.kind !== 'chat' && (
            <BriefingIcon
              kind={chat.kind}
              color={unread ? colors.accentText : undefined}
            />
          )}
          <Box
            component="span"
            sx={{
              flex: 1,
              minWidth: 0,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {label}
          </Box>
          {unread && <StatusDot color={colors.accent} size={6} glow />}
        </Box>
      )}
      {!editing && (
        <IconButton
          className="chat-menu"
          size="small"
          aria-label={t('sidebar.chatMenu', { title: label })}
          aria-haspopup="menu"
          onClick={(e) => onOpenMenu(e.currentTarget)}
          sx={{
            position: 'absolute',
            right: 2,
            top: '50%',
            transform: 'translateY(-50%)',
            p: 0.25,
            color: colors.textSecondary,
            opacity: menuOpen || active ? 1 : 0,
            transition: 'opacity 150ms',
            // Touch screens have no hover.
            '@media (hover: none)': { opacity: 1 },
          }}
        >
          <MoreHorizIcon sx={{ fontSize: 16 }} />
        </IconButton>
      )}
    </Box>
  );
}
