import { useTranslation } from 'react-i18next';
import { AnimatePresence, motion } from 'framer-motion';

import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { alpha } from '@mui/material/styles';
import PsychologyOutlinedIcon from '@mui/icons-material/PsychologyOutlined';

import { colors, radius } from '../../theme';
import { rise } from '../ui/motion';
import { type Note, TONE } from './notes';
import { Panel } from './Panel';
import { monoLabel } from './styles';

export function AssistantNotes({
  notes,
  onAsk,
  busy,
}: {
  notes: Note[] | null;
  onAsk: (prompt: string) => void;
  busy?: boolean;
}) {
  const { t } = useTranslation();
  return (
    <Panel
      labelledBy="today-notes"
      icon={<PsychologyOutlinedIcon fontSize="small" />}
      title={t('today.notesTitle')}
    >
      {notes && notes.length === 0 && (
        <Box sx={{ fontSize: 13, color: colors.textMuted }}>
          {t('today.notes.nothing')}
        </Box>
      )}
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.25 }}>
        <AnimatePresence initial={false}>
          {notes?.map((n, i) => (
            <motion.div
              key={n.id}
              custom={i}
              variants={rise}
              initial="hidden"
              animate="shown"
              exit="exit"
            >
              <NoteCard note={n} onAsk={onAsk} busy={busy} />
            </motion.div>
          ))}
        </AnimatePresence>
      </Box>
    </Panel>
  );
}

function NoteCard({
  note,
  onAsk,
  busy,
}: {
  note: Note;
  onAsk: (prompt: string) => void;
  busy?: boolean;
}) {
  const color = TONE[note.tone];
  return (
    <Box
      sx={{
        p: 1.5,
        borderRadius: `${radius.md}px`,
        bgcolor: alpha(colors.surfaceContainer, 0.7),
        border: `1px solid ${alpha(color, note.tone === 'warning' ? 0.45 : 0.25)}`,
        display: 'flex',
        flexDirection: 'column',
        gap: 1,
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, color }}>
        {note.icon}
        <Box component="span" sx={{ ...monoLabel, color }}>
          {note.label}
        </Box>
      </Box>
      <Box sx={{ fontSize: 13, lineHeight: '20px', color: colors.text }}>
        {note.text}
      </Box>
      {note.action && (
        <Box>
          <Button
            size="small"
            variant={note.tone === 'warning' ? 'outlined' : 'contained'}
            color={note.tone === 'warning' ? 'warning' : 'primary'}
            disabled={busy}
            onClick={() => onAsk(note.action!.prompt)}
          >
            {note.action.label}
          </Button>
        </Box>
      )}
    </Box>
  );
}
