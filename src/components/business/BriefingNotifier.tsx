import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useMatch, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import { alpha } from '@mui/material/styles';
import CloseIcon from '@mui/icons-material/Close';

import { useConversations, useCurrentUser } from '../../queries';
import type { Conversation } from '../../services';
import { colors, fonts, radius } from '../../theme';
import { BriefingIcon } from '../chat/BriefingIcon';
import { conversationTitle, isUnreadBriefing } from '../chat/conversationTitle';

const AUTO_HIDE_MS = 12_000;

/**
 * In-app toast when the scheduler writes a new briefing while the app is
 * open. Briefings that were already there on load only get the sidebar dot.
 */
export function BriefingNotifier() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { data: user } = useCurrentUser();
  const { data: conversations } = useConversations();
  const openId = useMatch('/chat/:conversationId')?.params.conversationId;
  const known = useRef<Set<string> | null>(null);
  const [toast, setToast] = useState<Conversation | null>(null);

  useEffect(() => {
    if (!conversations) return;
    const ids = new Set(conversations.map((c) => c.id));
    if (known.current) {
      const fresh = conversations.find(
        (c) =>
          !known.current!.has(c.id) && isUnreadBriefing(c) && c.id !== openId,
      );
      if (fresh) setToast(fresh);
    }
    known.current = ids;
  }, [conversations, openId]);

  // Hide once it is opened (here or from the sidebar) or after a while.
  const current = toast && conversations?.find((c) => c.id === toast.id);
  const visible =
    !!current && isUnreadBriefing(current) && current.id !== openId;
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(() => setToast(null), AUTO_HIDE_MS);
    return () => clearTimeout(id);
  }, [toast]);

  return (
    <Box
      role="status"
      aria-live="polite"
      sx={{
        position: 'fixed',
        right: { xs: 16, sm: 24 },
        bottom: { xs: 16, sm: 24 },
        left: { xs: 16, sm: 'auto' },
        zIndex: 1400,
        pointerEvents: 'none',
      }}
    >
      <AnimatePresence>
        {visible && current && current.kind !== 'chat' && (
          <motion.div
            key={current.id}
            initial={{ opacity: 0, y: 24, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            style={{ pointerEvents: 'auto' }}
          >
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1.5,
                p: 1.5,
                pl: 2,
                width: { sm: 380 },
                borderRadius: `${radius.md}px`,
                bgcolor: alpha(colors.surfaceContainerLow, 0.95),
                backdropFilter: 'blur(16px)',
                border: `1px solid ${alpha(colors.accent, 0.4)}`,
                boxShadow: `0 16px 40px -12px rgba(0,0,0,0.6), 0 0 24px -8px ${alpha(colors.accent, 0.4)}`,
              }}
            >
              <Box
                sx={{
                  width: 36,
                  height: 36,
                  flexShrink: 0,
                  display: 'grid',
                  placeItems: 'center',
                  borderRadius: `${radius.sm + 2}px`,
                  bgcolor: alpha(colors.accent, 0.12),
                }}
              >
                <BriefingIcon
                  kind={current.kind}
                  size={20}
                  color={colors.accentText}
                />
              </Box>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Box
                  sx={{
                    fontFamily: fonts.mono,
                    fontSize: 10,
                    letterSpacing: '1px',
                    textTransform: 'uppercase',
                    color: colors.accentText,
                  }}
                >
                  {t('briefing.new')}
                </Box>
                <Box
                  sx={{
                    fontSize: 14,
                    fontWeight: 500,
                    color: colors.textStrong,
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {conversationTitle(current, t, i18n.language, user?.timezone)}
                </Box>
              </Box>
              <Button
                size="small"
                variant="contained"
                onClick={() => {
                  setToast(null);
                  navigate(`/chat/${current.id}`);
                }}
              >
                {t('briefing.open')}
              </Button>
              <IconButton
                size="small"
                aria-label={t('briefing.dismiss')}
                onClick={() => setToast(null)}
                sx={{ color: colors.textSecondary }}
              >
                <CloseIcon fontSize="small" />
              </IconButton>
            </Box>
          </motion.div>
        )}
      </AnimatePresence>
    </Box>
  );
}
