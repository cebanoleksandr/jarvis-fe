import { useId } from 'react';

/**
 * The app icon (same drawing as public/favicon.svg): a cyan orb with a broken
 * HUD ring on a dark tile. Decorative: the name next to it is the label.
 */
export function AppLogo({ size = 28 }: { size?: number }) {
  // Gradient ids must be unique when several logos are on the page.
  const id = useId();
  const bg = `${id}-bg`;
  const glow = `${id}-glow`;
  const core = `${id}-core`;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      aria-hidden
      focusable="false"
      style={{ display: 'block', flexShrink: 0 }}
    >
      <defs>
        <linearGradient id={bg} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1C2026" />
          <stop offset="1" stopColor="#0A0E14" />
        </linearGradient>
        <radialGradient id={glow}>
          <stop offset="0" stopColor="#22D3EE" stopOpacity=".4" />
          <stop offset="1" stopColor="#22D3EE" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={core} cx=".38" cy=".34" r=".75">
          <stop offset="0" stopColor="#D3F7FF" />
          <stop offset=".5" stopColor="#22D3EE" />
          <stop offset="1" stopColor="#00A0AF" />
        </radialGradient>
      </defs>
      <rect width="64" height="64" rx="14" fill={`url(#${bg})`} />
      <rect
        x=".5"
        y=".5"
        width="63"
        height="63"
        rx="13.5"
        fill="none"
        stroke="#22D3EE"
        strokeOpacity=".28"
      />
      <circle cx="32" cy="32" r="24" fill={`url(#${glow})`} />
      <circle
        cx="32"
        cy="32"
        r="19"
        fill="none"
        stroke="#22D3EE"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeDasharray="78 8.7 24 8.7"
        transform="rotate(-48 32 32)"
      />
      <circle cx="32" cy="32" r="11.5" fill="#22D3EE" fillOpacity=".16" />
      <circle cx="32" cy="32" r="7.5" fill={`url(#${core})`} />
    </svg>
  );
}
