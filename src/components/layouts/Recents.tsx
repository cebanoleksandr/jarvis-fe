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

import {
  useConversations,
  useCurrentUser,
  useDeleteConversation,
  useRenameConversation,
} from '../../queries';
import type { Conversation } from '../../services';
import { setAlertAC } from '../../store/alertSlice';
import { useAppDispatch } from '../../store/hooks';
import { colors, fonts } from '../../theme';
import { BriefingIcon } from '../chat/BriefingIcon';
import { conversationTitle, isUnreadBriefing } from '../chat/conversationTitle';
import ConfirmPopup from '../popups/ConfirmPopup';
import { StatusDot } from '../ui/StatusDot';
import { expand } from '../ui/motion';

/** Recent conversations with rename and delete in a per-row menu. */
export function Recents({ onNavigate }: { onNavigate?: () => void }) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { data: conversations } = useConversations();
  const { data: user } = useCurrentUser();
  const rename = useRenameConversation();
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
  const failed = () =>
    dispatch(setAlertAC({ text: 'sidebar.chatActionFailed', mode: 'error' }));

  const saveTitle = (c: Conversation, value: string) => {
    setEditingId(null);
    const title = value.trim().slice(0, 200);
    if (!title || title === labelOf(c)) return;
    rename.mutate({ id: c.id, title }, { onError: failed });
  };

  const confirmDelete = () => {
    if (!toDelete) return;
    const id = toDelete.id;
    setToDelete(null);
    // Leave the conversation before it disappears under us.
    if (id === activeId) navigate('/chat', { replace: true });
    remove.mutate(id, { onError: failed });
  };

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 1,
        pt: 1,
        minHeight: 0,
      }}
    >
      <Box
        component="span"
        sx={{
          fontFamily: fonts.mono,
          fontSize: 10,
          lineHeight: '12px',
          px: 0.5,
          fontWeight: 600,
          letterSpacing: '0.5px',
          textTransform: 'uppercase',
          color: colors.textSecondary,
        }}
      >
        {t('sidebar.recents')}
      </Box>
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
          {conversations.map((c) => {
            const active = c.id === activeId;
            const label = labelOf(c);
            const unread = isUnreadBriefing(c) && !active;
            const menuOpen = menu?.id === c.id;
            return (
              <motion.div
                key={c.id}
                variants={expand}
                initial="hidden"
                animate="shown"
                exit="exit"
              >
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
                    '&:hover .chat-menu, &:focus-within .chat-menu': {
                      opacity: 1,
                    },
                    ...(unread && { color: colors.textStrong }),
                    ...(active && {
                      borderLeftColor: colors.accentText,
                      bgcolor: alpha(colors.surfaceContainerLow, 0.6),
                      color: colors.text,
                    }),
                  }}
                >
                  {editingId === c.id ? (
                    <InputBase
                      autoFocus
                      defaultValue={label}
                      onFocus={(e) => e.currentTarget.select()}
                      onBlur={(e) => saveTitle(c, e.currentTarget.value)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter')
                          saveTitle(c, e.currentTarget.value);
                        if (e.key === 'Escape') setEditingId(null);
                      }}
                      inputProps={{
                        maxLength: 200,
                        'aria-label': t('sidebar.renameChat'),
                      }}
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
                      to={`/chat/${c.id}`}
                      onClick={onNavigate}
                      onDoubleClick={(e: React.MouseEvent) => {
                        e.preventDefault();
                        setEditingId(c.id);
                      }}
                      title={label}
                      aria-label={
                        unread ? `${label} · ${t('briefing.new')}` : label
                      }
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
                      {c.kind !== 'chat' && (
                        <BriefingIcon
                          kind={c.kind}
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
                      {unread && (
                        <StatusDot color={colors.accent} size={6} glow />
                      )}
                    </Box>
                  )}
                  {editingId !== c.id && (
                    <IconButton
                      className="chat-menu"
                      size="small"
                      aria-label={t('sidebar.chatMenu', { title: label })}
                      aria-haspopup="menu"
                      onClick={(e) =>
                        setMenu({ anchor: e.currentTarget, id: c.id })
                      }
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
              </motion.div>
            );
          })}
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
            setToDelete(conversations.find((c) => c.id === menu!.id) ?? null);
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
