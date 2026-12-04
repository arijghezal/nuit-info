// Jeu d'icônes en ligne (24×24, traits arrondis), cohérent avec les pictos des références.
const P = {
  arrowRight: <path d="M5 12h14M13 6l6 6-6 6" />,
  arrowLeft: <path d="M19 12H5M11 6l-6 6 6 6" />,
  arrowUp: <path d="M12 19V5M6 11l6-6 6 6" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  x: <path d="M6 6l12 12M18 6L6 18" />,
  lock: (
    <>
      <rect x="5" y="11" width="14" height="10" rx="2.5" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </>
  ),
  unlock: (
    <>
      <rect x="5" y="11" width="14" height="10" rx="2.5" />
      <path d="M8 11V8a4 4 0 0 1 7.5-2" />
    </>
  ),
  cloud: <path d="M7 18h10.5a4 4 0 0 0 .4-7.98A6 6 0 0 0 6.3 9.1 4.5 4.5 0 0 0 7 18z" />,
  dna: (
    <path d="M7 3c0 6 10 6 10 12 0 3-2 5-2 6M17 3c0 6-10 6-10 12 0 3 2 5 2 6M8.5 7h7M8.5 17h7M10 12h4" />
  ),
  go: (
    <>
      <path d="M3 8h18M3 16h18M8 3v18M16 3v18" opacity=".5" />
      <circle cx="8" cy="8" r="3.2" fill="currentColor" />
      <circle cx="16" cy="16" r="3.2" fill="var(--icon-bg, #fff)" />
    </>
  ),
  chip: (
    <>
      <rect x="6" y="6" width="12" height="12" rx="2" />
      <path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4" />
      <rect x="9.5" y="9.5" width="5" height="5" rx="1" />
    </>
  ),
  wave: <path d="M2 9c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2M2 16c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2" />,
  users: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 20a6.5 6.5 0 0 1 13 0" />
      <path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14a6.5 6.5 0 0 1 3.5 6" />
    </>
  ),
  axolotl: (
    <>
      <path d="M4 13c0-3.5 3-6 7-6s7 2.5 7 6-3 5-7 5-7-1.5-7-5z" />
      <path d="M5 9L2.5 7M5.5 11.5L2 11M6 15l-3 1.5M17 9l2.5-2M16.5 11.5L20 11M16 15l3 1.5" />
      <circle cx="9" cy="12" r=".9" fill="currentColor" />
      <circle cx="13" cy="12" r=".9" fill="currentColor" />
      <path d="M10 15c.6.5 1.4.5 2 0" />
    </>
  ),
  city: (
    <path d="M3 21h18M5 21V10l4-3v14M9 21V4l6 3v14M15 21v-9l4 2v7M11.5 9h1M11.5 12h1M11.5 15h1" />
  ),
  play: <path d="M7 4.5v15l13-7.5z" fill="currentColor" />,
  refresh: <path d="M20 11a8 8 0 0 0-14.3-4.6L4 8M4 4v4h4M4 13a8 8 0 0 0 14.3 4.6L20 16M20 20v-4h-4" />,
  undo: <path d="M9 14L4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11" />,
  flag: <path d="M5 21V4M5 4h11l-2 4 2 4H5" />,
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v6M12 7.5v.5" />
    </>
  ),
  terminal: (
    <>
      <rect x="3" y="4" width="18" height="16" rx="2.5" />
      <path d="M7 9l3 3-3 3M12.5 15H17" />
    </>
  ),
  file: <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8zM14 3v5h5" />,
  rocket: (
    <path d="M5 15c-1.5 1.5-2 5-2 5s3.5-.5 5-2M9 13l2 2M14.5 4.5C17 3 20 3 21 3c0 1 0 4-1.5 6.5L13 16l-5-5zM8 11H4.5L7 8h4M13 16v3.5l3-2.5v-4" />
  ),
  moon: <path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a7 7 0 0 0 10.5 10.5z" />,
  star: <path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" />,
  sparkle: <path d="M12 2c.6 5 2.4 7.4 10 10-7.6 2.6-9.4 5-10 10-.6-5-2.4-7.4-10-10 7.6-2.6 9.4-5 10-10z" fill="currentColor" stroke="none" />,
  clock: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ),
  bolt: <path d="M13 2L4 14h7l-1 8 9-12h-7z" />,
  leaf: <path d="M5 19c0-9 6-14 15-14 0 9-5 15-14 15M5 19l7-7" />,
  heart: <path d="M12 20s-7.5-4.6-9.2-9.4C1.6 7 4 4 7.2 4c2 0 3.6 1.1 4.8 2.8C13.2 5.1 14.8 4 16.8 4 20 4 22.4 7 21.2 10.6 19.5 15.4 12 20 12 20z" />,
  shield: <path d="M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6z" />,
  alert: (
    <>
      <path d="M10.3 3.9 2.6 17.2A2 2 0 0 0 4.3 20.2h15.4a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z" />
      <path d="M12 9v4.5M12 17h.01" />
    </>
  ),
  search: (
    <>
      <circle cx="11" cy="11" r="6.5" />
      <path d="M15.8 15.8 21 21" />
    </>
  ),
  external: (
    <>
      <path d="M14 3.5h6.5V10" />
      <path d="M20.5 3.5 11.5 12.5" />
      <path d="M18.5 14v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7.5a2 2 0 0 1 2-2h5" />
    </>
  ),
  penguin: (
    <>
      <path d="M12 2.8c-3 0-5 2.3-5 5.6v3.4c0 1.3-.4 2.2-1 3.1-.6.9-1 1.8-1 2.9C5 20.4 8 21.9 12 21.9s7-1.5 7-4.1c0-1.1-.4-2-1-2.9-.6-.9-1-1.8-1-3.1V8.4c0-3.3-2-5.6-5-5.6z" />
      <ellipse cx="12" cy="14.2" rx="3" ry="4.9" />
      <path d="M10.3 7.4h.01M13.7 7.4h.01" />
      <path d="m12 8.9-1.3 1.2h2.6z" />
      <path d="M9.6 21.6 8.3 23M14.4 21.6l1.3 1.4" />
    </>
  ),
  gauge: (
    <>
      <path d="M4 18a8 8 0 1 1 16 0" />
      <path d="M12 18l4-6" />
    </>
  ),
  coin: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M15 8.5a4 4 0 1 0 0 7M7.5 11h6M7.5 13.5h6" />
    </>
  ),
  eye: (
    <>
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
    </>
  ),
  skip: <path d="M5 5l9 7-9 7zM18 5v14" />,
  database: (
    <>
      <ellipse cx="12" cy="5.5" rx="7.5" ry="2.5" />
      <path d="M4.5 5.5v13c0 1.4 3.4 2.5 7.5 2.5s7.5-1.1 7.5-2.5v-13M4.5 12c0 1.4 3.4 2.5 7.5 2.5s7.5-1.1 7.5-2.5" />
    </>
  ),
  server: (
    <>
      <rect x="3" y="4" width="18" height="7" rx="2" />
      <rect x="3" y="13" width="18" height="7" rx="2" />
      <path d="M7 7.5h.01M7 16.5h.01" />
    </>
  ),
  globe: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" />
    </>
  ),
  layers: <path d="M12 3l9 5-9 5-9-5zM3 13l9 5 9-5M3 17.5l9 5 9-5" />,
  scissors: (
    <>
      <circle cx="6" cy="7" r="2.6" />
      <circle cx="6" cy="17" r="2.6" />
      <path d="M8.2 8.4L20 18M8.2 15.6L20 6" />
    </>
  ),
  home: <path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" />,
  cable: <path d="M7 3v5a3 3 0 0 0 3 3h4a3 3 0 0 1 3 3v5M4.5 3h5M14.5 21h5M4 8h6M14 16h6" />,
  farm: (
    <>
      <path d="M8 21V7l8-4v18M8 21H4m4 0h12" />
      <path d="M11 7h2M11 11h2M11 15h2" />
      <path d="M4 21v-6c0-1.5 1.5-2.5 3-2.5" />
    </>
  ),
  tree: <path d="M12 21v-5M12 16c-3.3 0-6-2.5-6-5.5S8.7 5 12 5s6 2.5 6 5.5-2.7 5.5-6 5.5zM9 11l3-3 3 3" />,
  map: <path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14" />,
  book: <path d="M4 5a2 2 0 0 1 2-2h13v15H6a2 2 0 0 0-2 2zM4 20a2 2 0 0 0 2 2h13v-4" />,
  bulb: <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" />,
  trophy: <path d="M8 21h8M12 17v4M7 4h10v4a5 5 0 0 1-10 0zM7 6H4a3 3 0 0 0 3 4M17 6h3a3 3 0 0 1-3 4" />,
  pause: <path d="M8 5v14M16 5v14" />,
  minus: <path d="M6 12h12" />,
  wand: <path d="M4 20L16 8M14 4l1 2 2 1-2 1-1 2-1-2-2-1 2-1zM19 11l.6 1.4L21 13l-1.4.6L19 15l-.6-1.4L17 13l1.4-.6z" />,
};

export default function Icon({ name, size = 20, stroke = 2, className, title, style }) {
  const path = P[name];
  if (!path) return null;
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={style}
      aria-hidden={title ? undefined : true}
      role={title ? 'img' : undefined}
    >
      {title && <title>{title}</title>}
      {path}
    </svg>
  );
}

export const NODE_ICON = {
  cloud: 'cloud',
  crispr: 'dna',
  alphago: 'go',
  llm: 'chip',
  ocean: 'wave',
  societe: 'users',
  axolotl: 'axolotl',
  cite: 'city',
};
