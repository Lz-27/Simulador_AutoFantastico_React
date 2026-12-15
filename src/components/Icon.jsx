const ICONS = {
  chip: (
    <>
      <rect x="6.5" y="6.5" width="11" height="11" rx="2" />
      <path d="M9.5 3v3.5M14.5 3v3.5M9.5 17.5V21M14.5 17.5V21M3 9.5h3.5M3 14.5h3.5M17.5 9.5H21M17.5 14.5H21" />
      <rect x="10.2" y="10.2" width="3.6" height="3.6" rx="0.8" />
    </>
  ),
  pause: (
    <>
      <rect x="7" y="5" width="3.6" height="14" rx="1.2" fill="currentColor" stroke="none" />
      <rect x="13.4" y="5" width="3.6" height="14" rx="1.2" fill="currentColor" stroke="none" />
    </>
  ),
  play: <path d="M8 4.8 19 12 8 19.2Z" fill="currentColor" stroke="none" />,
  reset: (
    <>
      <path d="M4.2 12a7.8 7.8 0 1 0 2.4-5.6" />
      <path d="M3.6 4.8v4.4H8" />
    </>
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="6.6" />
      <circle cx="12" cy="12" r="2.2" />
      <path d="M12 2.4v3M12 18.6v3M2.4 12h3M18.6 12h3" />
    </>
  ),
  zoomIn: (
    <>
      <circle cx="10.8" cy="10.8" r="6.2" />
      <path d="m15.4 15.4 4.2 4.2M10.8 8.2v5.2M8.2 10.8h5.2" />
    </>
  ),
  zoomOut: (
    <>
      <circle cx="10.8" cy="10.8" r="6.2" />
      <path d="m15.4 15.4 4.2 4.2M8.2 10.8h5.2" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="3.7" />
      <path d="M12 2.6v2.1M12 19.3v2.1M4.35 4.35 5.83 5.83M18.17 18.17l1.48 1.48M2.6 12h2.1M19.3 12h2.1M4.35 19.65 5.83 18.17M18.17 5.83l1.48-1.48" />
    </>
  ),
  moon: <path d="M20.4 14.3A8.2 8.2 0 0 1 9.7 3.6 8.3 8.3 0 1 0 20.4 14.3Z" />,
  tag: (
    <>
      <path d="M20.4 13.4 13.4 20.4a2 2 0 0 1-2.8 0L3.4 13.2V3.4h9.8l7.2 7.2a2 2 0 0 1 0 2.8Z" />
      <circle cx="7.9" cy="7.9" r="1.1" />
    </>
  ),
  orbit: (
    <>
      <circle cx="12" cy="12" r="2.3" />
      <ellipse cx="12" cy="12" rx="9.2" ry="4.3" transform="rotate(-32 12 12)" />
    </>
  ),
  maximize: <path d="M8.5 3.5H3.5v5M15.5 3.5h5v5M20.5 15.5v5h-5M3.5 15.5v5h5" />,
  minimize: <path d="M3.5 8.5h5v-5M20.5 8.5h-5v-5M20.5 15.5h-5v5M3.5 15.5h5v5" />,
  warning: (
    <>
      <path d="M12 3.6 21 20H3Z" />
      <path d="M12 9v5.2M12 17.1v.1" />
    </>
  ),
  check: (
    <>
      <circle cx="12" cy="12" r="8.6" />
      <path d="m8.4 12.2 2.4 2.4 4.8-5.2" />
    </>
  ),
  chevron: <path d="m6.5 9.5 5.5 5.5 5.5-5.5" />,
  info: (
    <>
      <circle cx="12" cy="12" r="8.6" />
      <path d="M12 11v5.2M12 7.8v.1" />
    </>
  ),
  keyboard: (
    <>
      <rect x="2.6" y="6.4" width="18.8" height="11.2" rx="2" />
      <path d="M6 10h.1M9.4 10h.1M12.8 10h.1M16.2 10h.1M19.6 10h.1M6 13.4h.1M9.4 13.4h.1M12.8 13.4h.1M16.2 13.4h.1M19.6 13.4h.1M7.4 16.2h9.2" />
    </>
  ),
  arrow: <path d="M4.5 12h15M13.5 6l6 6-6 6" />,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  power: (
    <>
      <path d="M12 3.2v8.6" />
      <path d="M7.2 6.5a7.4 7.4 0 1 0 9.6 0" />
    </>
  ),
  inspect: (
    <>
      <circle cx="10.8" cy="10.8" r="6.2" />
      <path d="m15.4 15.4 4.3 4.3M10.8 8.1v.1M10.8 10.8v3.2" />
    </>
  ),
}

export function Icon({ name, size = 18, strokeWidth = 1.6, className }) {
  const content = ICONS[name]
  if (!content) return null
  return (
    <svg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {content}
    </svg>
  )
}
