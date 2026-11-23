import { useState } from 'react';

import Box from '@mui/material/Box';
import { alpha } from '@mui/material/styles';

import { colors, fonts, palette } from '../../theme';

function initials(name: string | null, email: string) {
  const source = name?.trim() || email;
  const parts = source.split(/[\s@._-]+/).filter(Boolean);
  return ((parts[0]?.[0] ?? '') + (parts[1]?.[0] ?? '')).toUpperCase() || '?';
}

interface UserAvatarProps {
  name: string | null;
  email: string;
  /** Google profile photo; initials are shown without it or if it fails to load. */
  src?: string | null;
  size?: number;
}

/** The user's Google photo, falling back to initials. */
export function UserAvatar({ name, email, src, size = 32 }: UserAvatarProps) {
  // Remember which URL failed, so a new photo after re-login is tried again.
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const showPhoto = !!src && src !== failedSrc;

  return (
    <Box
      sx={{
        width: size,
        height: size,
        flexShrink: 0,
        display: 'grid',
        placeItems: 'center',
        overflow: 'hidden',
        borderRadius: '8px',
        bgcolor: colors.surfaceContainerHigh,
        border: `1px solid ${alpha(palette.primary.base, 0.3)}`,
        fontFamily: fonts.mono,
        fontWeight: 600,
        fontSize: size * 0.34,
        letterSpacing: '0.44px',
        color: colors.accentText,
      }}
    >
      {showPhoto ? (
        <Box
          component="img"
          src={src}
          alt=""
          // Google photo URLs can refuse requests that carry a referrer.
          referrerPolicy="no-referrer"
          onError={() => setFailedSrc(src)}
          sx={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            display: 'block',
          }}
        />
      ) : (
        initials(name, email)
      )}
    </Box>
  );
}
