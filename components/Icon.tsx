// Small line icons for buttons and links. Each one sits beside words (never instead of them), so it is hidden from screen readers.
// They draw in the colour of the text around them, so they follow hover, focus and the danger colour with no extra styling.
const PATHS = {
  warning: (
    <>
      <path d="M12 3.5 2.5 20h19L12 3.5Z" />
      <path d="M12 10v4.5" />
      <path d="M12 17.4v.1" />
    </>
  ),
  trash: (
    <>
      <path d="M4 7h16" />
      <path d="M9 7V4.5h6V7" />
      <path d="M6.5 7l1 13h9l1-13" />
      <path d="M10 11v6M14 11v6" />
    </>
  ),
  pencil: <path d="M4 20l1-4L16.5 4.5a2 2 0 0 1 3 3L8 19l-4 1Z" />,
  eye: (
    <>
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  mail: (
    <>
      <rect x="3" y="5.5" width="18" height="13" rx="2" />
      <path d="M3.5 7l8.5 6.5L20.5 7" />
    </>
  ),
  gear: (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </>
  ),
  close: <path d="M6 6l12 12M18 6L6 18" />,
  plus: <path d="M12 5v14M5 12h14" />,
  copy: (
    <>
      <rect x="8.5" y="8.5" width="11" height="11" rx="2" />
      <path d="M15.5 8.5V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7.5a2 2 0 0 0 2 2h2.5" />
    </>
  ),
  refresh: (
    <>
      <path d="M20 11a8 8 0 0 0-14.5-4.5L4 8" />
      <path d="M4 4v4h4" />
      <path d="M4 13a8 8 0 0 0 14.5 4.5L20 16" />
      <path d="M20 20v-4h-4" />
    </>
  ),
  instagram: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <path d="M17.3 6.7v.1" />
    </>
  ),
  external: (
    <>
      <path d="M14 4h6v6" />
      <path d="M20 4l-9 9" />
      <path d="M18 14v5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 19V8a1.5 1.5 0 0 1 1.5-1.5H10" />
    </>
  ),
  reddit: (
    <>
      <ellipse cx="12" cy="14.2" rx="7.5" ry="5" />
      <circle cx="4.6" cy="11.6" r="1.4" />
      <circle cx="19.4" cy="11.6" r="1.4" />
      <path d="M12 9.2 13.1 4.5 17 5.4" />
      <circle cx="17.6" cy="5.6" r="1.2" />
      <path d="M9.6 13.4v.1M14.4 13.4v.1" />
      <path d="M9.6 16.4c1.3 1 3.5 1 4.8 0" />
    </>
  ),
  facebook: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="3" />
      <path d="M14.75 7.2h-1.1a2 2 0 0 0-2 2V20.5" />
      <path d="M9.25 12.8h5.2" />
    </>
  ),
  linkedin: (
    <>
      <rect x="3.5" y="3.5" width="17" height="17" rx="3" />
      <path d="M8 10.5V16.5M8 7.6v.1" />
      <path d="M11.5 16.5v-6M11.5 13a2.5 2.5 0 0 1 5 0v3.5" />
    </>
  ),
  // Calendar services (Steve, 1st December 2026), drawn like the social icons: simple line shapes, not the companies' own logos.
  apple: (
    <>
      <path d="M12 8.6c-1.2-1-2.8-1.3-4.1-.6C5.9 9 5.4 12 6.7 14.8c.9 2 2.1 4.2 3.6 4.2.9 0 1.2-.5 1.7-.5s.8.5 1.7.5c1.5 0 2.7-2.2 3.6-4.2" />
      <path d="M17.3 14.8c1.2-2.7.8-5.7-1.2-6.7-1.3-.6-2.9-.3-4.1.5" />
      <path d="M12 8.6c0-2 1.1-3.5 2.8-4.1" />
    </>
  ),
  google: (
    <>
      <path d="M18.6 7.4A7.5 7.5 0 1 0 19.5 12H12.2" />
    </>
  ),
  outlook: (
    <>
      <path d="M10.8 8V6.5a1.5 1.5 0 0 1 1.5-1.5h6.7a1.5 1.5 0 0 1 1.5 1.5v11a1.5 1.5 0 0 1-1.5 1.5h-6.7a1.5 1.5 0 0 1-1.5-1.5V16" />
      <path d="M10.8 9.2l4.6 3 5.1-3" />
      <circle cx="6.8" cy="12" r="3.7" />
    </>
  ),
} as const;

export type IconName = keyof typeof PATHS;

export default function Icon({ name }: { name: IconName }) {
  return (
    <svg className="icon" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {PATHS[name]}
    </svg>
  );
}
