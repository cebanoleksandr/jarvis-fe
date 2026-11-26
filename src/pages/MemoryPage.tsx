import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';

import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import { alpha } from '@mui/material/styles';

import { ConnectionsCard } from '../components/memory/ConnectionsCard';
import { MemoryTab } from '../components/memory/MemoryTab';
import { NotificationsTab } from '../components/memory/NotificationsTab';
import { PrivacyTab } from '../components/memory/PrivacyTab';
import { ProfileTab } from '../components/memory/ProfileTab';
import { fade, smooth } from '../components/ui/motion';
import {
  useGoogleConnection,
  useMemories,
  useTrelloConnection,
} from '../queries';
import { colors, fonts, radius } from '../theme';

const TABS = [
  'profile',
  'memory',
  'connections',
  'notifications',
  'privacy',
] as const;
type Tab = (typeof TABS)[number];

/** Memory & settings: what the assistant knows, connections, briefings, privacy. */
export default function MemoryPage() {
  const { t } = useTranslation();
  const [params, setParams] = useSearchParams();
  const raw = params.get('tab');
  const tab: Tab = TABS.includes(raw as Tab) ? (raw as Tab) : 'memory';
  const { data: memories } = useMemories();
  const { data: connection } = useGoogleConnection();
  const { data: trello } = useTrelloConnection();

  const badge: Partial<Record<Tab, string>> = {
    ...(memories && { memory: String(memories.length) }),
    ...(connection && {
      connections: t('connections.active', {
        count:
          Number(connection.services.calendar) +
          Number(connection.services.tasks) +
          Number(!!trello?.connected),
      }),
    }),
  };

  // On phones the tab strip scrolls sideways: keep the open tab in view,
  // also after the count badges load and widen the tabs before it.
  const tablist = useRef<HTMLDivElement>(null);
  const badgesReady = Boolean(memories) && Boolean(connection);
  useEffect(() => {
    const list = tablist.current;
    const el = list?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (!list || !el) return;
    const box = list.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    if (r.left < box.left || r.right > box.right)
      list.scrollBy({
        left:
          r.left < box.left ? r.left - box.left - 16 : r.right - box.right + 16,
        behavior: 'smooth',
      });
  }, [tab, badgesReady]);

  const select = (next: Tab) =>
    setParams(
      (p) => {
        p.set('tab', next);
        return p;
      },
      { replace: true },
    );

  return (
    <MotionConfig reducedMotion="user">
      <Box sx={{ height: '100%', overflowY: 'auto', bgcolor: colors.surface }}>
        <Box
          sx={{
            maxWidth: 1240,
            mx: 'auto',
            p: { xs: 2, sm: 3, lg: 4 },
            display: 'flex',
            flexDirection: 'column',
            gap: 3,
          }}
        >
          <Box
            component={motion.div}
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={smooth}
          >
            <Box
              sx={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                gap: 1.5,
              }}
            >
              <Box
                component="h1"
                sx={{
                  m: 0,
                  fontSize: { xs: 24, sm: 28 },
                  lineHeight: '36px',
                  fontWeight: 600,
                  letterSpacing: '-0.6px',
                  color: colors.textStrong,
                }}
              >
                {t('pageTitle.memory')}
              </Box>
              {memories && (
                <Box
                  component="span"
                  sx={{
                    fontFamily: fonts.mono,
                    fontSize: 10,
                    px: 1,
                    py: '2px',
                    borderRadius: `${radius.sm}px`,
                    color: colors.accentText,
                    bgcolor: alpha(colors.accent, 0.1),
                    border: `1px solid ${alpha(colors.accent, 0.35)}`,
                  }}
                >
                  {t('sidebar.notes', { count: memories.length })}
                </Box>
              )}
            </Box>
            <Box sx={{ fontSize: 14, color: colors.textSecondary, mt: 0.5 }}>
              {t('memory.subtitle')}
            </Box>

            <Box
              ref={tablist}
              role="tablist"
              aria-label={t('pageTitle.memory')}
              sx={{
                mt: 2.5,
                display: 'flex',
                gap: { xs: 2, sm: 3 },
                overflowX: 'auto',
                scrollbarWidth: 'none',
                borderBottom: `1px solid ${alpha(colors.outline, 0.3)}`,
              }}
            >
              {TABS.map((id) => {
                const selected = id === tab;
                return (
                  <ButtonBase
                    key={id}
                    role="tab"
                    aria-selected={selected}
                    onClick={() => select(id)}
                    sx={{
                      position: 'relative',
                      gap: 1,
                      pb: 1.25,
                      pt: 0.5,
                      fontSize: 14,
                      fontWeight: 500,
                      whiteSpace: 'nowrap',
                      color: selected
                        ? colors.textStrong
                        : colors.textSecondary,
                      transition: 'color 200ms',
                      '&:hover': { color: colors.text },
                    }}
                  >
                    {t(`memoryTabs.${id}`)}
                    {badge[id] && (
                      <Box
                        component="span"
                        sx={{
                          fontFamily: fonts.mono,
                          fontSize: 10,
                          px: 0.75,
                          borderRadius: '4px',
                          color: selected
                            ? colors.accentText
                            : colors.textSecondary,
                          bgcolor: alpha(colors.outline, 0.45),
                        }}
                      >
                        {badge[id]}
                      </Box>
                    )}
                    {selected && (
                      <motion.span
                        layoutId="memory-tab-underline"
                        transition={{
                          type: 'spring',
                          stiffness: 420,
                          damping: 36,
                        }}
                        style={{
                          position: 'absolute',
                          left: 0,
                          right: 0,
                          bottom: -1,
                          height: 2,
                          borderRadius: 1,
                          background: colors.accent,
                          boxShadow: `0 0 8px ${alpha(colors.accent, 0.6)}`,
                        }}
                      />
                    )}
                  </ButtonBase>
                );
              })}
            </Box>
          </Box>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={tab}
              role="tabpanel"
              variants={fade}
              initial="hidden"
              animate="shown"
              exit="exit"
            >
              {tab === 'profile' && <ProfileTab />}
              {tab === 'memory' && <MemoryTab />}
              {tab === 'connections' && (
                <Box sx={{ maxWidth: 560 }}>
                  <ConnectionsCard />
                </Box>
              )}
              {tab === 'notifications' && <NotificationsTab />}
              {tab === 'privacy' && <PrivacyTab />}
            </motion.div>
          </AnimatePresence>
        </Box>
      </Box>
    </MotionConfig>
  );
}
