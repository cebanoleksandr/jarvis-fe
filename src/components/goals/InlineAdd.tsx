import { useState } from 'react';

import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import InputBase from '@mui/material/InputBase';
import { alpha } from '@mui/material/styles';
import AddIcon from '@mui/icons-material/Add';

import { colors, radius } from '../../theme';

/**
 * "+ Add task" that turns into a text field. Enter adds and keeps the field
 * open for the next one; Escape or leaving it empty closes it.
 */
export function InlineAdd({
  label,
  placeholder,
  onAdd,
}: {
  label: string;
  placeholder: string;
  onAdd: (title: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');

  if (!open) {
    return (
      <ButtonBase
        onClick={() => setOpen(true)}
        sx={{
          alignSelf: 'flex-start',
          gap: 0.75,
          px: 1,
          py: 0.5,
          borderRadius: `${radius.sm}px`,
          fontSize: 12,
          color: colors.textSecondary,
          '&:hover': { color: colors.accentText },
        }}
      >
        <AddIcon sx={{ fontSize: 16 }} />
        {label}
      </ButtonBase>
    );
  }

  const close = () => {
    setOpen(false);
    setText('');
  };

  return (
    <Box
      component="form"
      onSubmit={(e) => {
        e.preventDefault();
        const title = text.trim();
        if (!title) return close();
        onAdd(title.slice(0, 300));
        setText('');
      }}
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        px: 1,
        py: 0.25,
        borderRadius: `${radius.sm}px`,
        border: `1px solid ${alpha(colors.accent, 0.4)}`,
        bgcolor: alpha(colors.surface, 0.6),
      }}
    >
      <AddIcon sx={{ fontSize: 16, color: colors.accentText }} />
      <InputBase
        autoFocus
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => e.key === 'Escape' && close()}
        onBlur={() => !text.trim() && close()}
        placeholder={placeholder}
        inputProps={{ 'aria-label': label, maxLength: 300 }}
        sx={{ flex: 1, fontSize: 13, color: colors.text }}
      />
    </Box>
  );
}
