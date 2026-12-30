/**
 * Conjunto de ícones próprio da suite.
 * Grade 24×24, traço 1.6 com pontas arredondadas, desenhado em `currentColor`.
 * Elementos com `fill="currentColor"` marcam um único detalhe sólido por ícone.
 * Sem dependência externa: o markup é inserido inline pelo componente Icon.astro.
 */

const F = 'fill="currentColor" stroke="none"';

export const APP_ICONS = {
  cadencia: `<path d="M19.4 8.6A8.5 8.5 0 1 0 19.4 15.4"/><path d="M5 12h2.8l1.5-3.6 2.9 7.2 1.5-3.6H16"/>`,
  obtura: `<circle cx="12" cy="12" r="8.5"/><path d="M8 5.2 13.9 15.4M15.9 5.2 10 15.4M19.9 12H8.2M16 18.8 10.1 8.6M8.1 18.8 14 8.6M4.1 12h11.7"/>`,
  lobby: `<path d="m12 3.5 8.5 4.3-8.5 4.3-8.5-4.3z"/><path d="m3.5 12 8.5 4.3 8.5-4.3"/><path d="m3.5 16.2 8.5 4.3 8.5-4.3"/>`,
  'revela-photos': `<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><circle cx="8.6" cy="9.4" r="1.6"/><path d="m3.5 17 5.2-5 3.6 3.4 2.6-2.4 5.6 5"/>`,
  matine: `<rect x="3" y="4.5" width="18" height="15" rx="3"/><path d="M10 8.8v6.4l5.3-3.2z" ${F}/>`,
  vitrola: `<path d="M3.5 11v2M6.5 8.5v7M9.5 5v14M12.5 8v8M15.5 4v16M18.5 9v6M21 11.2v1.6"/>`,
  'lume-books': `<path d="M12 6.5c-2.1-1.6-5.1-2-8.5-1.5v13c3.4-.5 6.4-.1 8.5 1.5 2.1-1.6 5.1-2 8.5-1.5V5c-3.4-.5-6.4-.1-8.5 1.5z"/><path d="M12 6.5v13"/>`,
  dita: `<rect x="8.5" y="2.8" width="7" height="11.5" rx="3.5"/><path d="M5.2 11a6.8 6.8 0 0 0 13.6 0M12 17.8v3.4M8.8 21.2h6.4"/>`,
  'bau-drive': `<rect x="3.5" y="4" width="17" height="5" rx="1.2"/><path d="M5 9v9.5A1.5 1.5 0 0 0 6.5 20h11a1.5 1.5 0 0 0 1.5-1.5V9"/><path d="M10 13h4"/>`,
  'nota-bene': `<path d="m15.3 4.6 4.1 4.1L8.8 19.3 4 20l.7-4.8z"/><path d="m13.2 6.7 4.1 4.1"/>`,
  folio: `<path d="M4 4.5h12.5V18a2.5 2.5 0 0 0 2.5 2.5H6.2A2.2 2.2 0 0 1 4 18.3z"/><path d="M16.5 8.5H20v9.5a2.5 2.5 0 0 1-2.5 2.5"/><path d="M7 8h6.5v4H7z"/><path d="M7 15h6.5M7 17.6h4.5"/>`,
  almanaque: `<rect x="3.5" y="5" width="17" height="15.5" rx="2.2"/><path d="M3.5 9.8h17M8 3v4M16 3v4"/><path d="M7.5 13.5h2M11 13.5h2M14.5 13.5h2M7.5 16.8h2M11 16.8h2"/>`,
  enxame: `<path d="M12 3.5 19 7.5v9L12 20.5 5 16.5v-9z"/><path d="M12 8.5v6M9.5 12.5l2.5 2.5 2.5-2.5"/>`,
  'engine-room': `<rect x="3" y="4.5" width="18" height="15" rx="2.5"/><path d="m7 9.5 3 2.5-3 2.5M12.5 15H17"/>`,
  sarau: `<circle cx="9" cy="12" r="5.5"/><circle cx="9" cy="12" r="1.8" ${F}/><rect x="16.5" y="5.5" width="4" height="13" rx="1.5"/><path d="M18.5 8.5v3"/>`,
  muro: `<rect x="3.5" y="4.5" width="17" height="15" rx="2.2"/><path d="M3.5 9.5h17M3.5 14.5h17M9.5 4.5v5M15 9.5v5M9.5 14.5v5"/><circle cx="16.5" cy="7" r="1.1" ${F}/>`,
  esteira: `<rect x="3" y="8" width="18" height="8" rx="4"/><circle cx="7.5" cy="12" r="1.6" ${F}/><circle cx="12" cy="12" r="1.6" ${F}/><circle cx="16.5" cy="12" r="1.6" ${F}/>`,
  altspace: `<rect x="3" y="4" width="8" height="7" rx="1.5"/><rect x="13" y="4" width="8" height="7" rx="1.5"/><rect x="3" y="13" width="8" height="7" rx="1.5"/><rect x="13" y="13" width="8" height="7" rx="1.5" ${F}/>`,
  'homelab-controller': `<rect x="3" y="4" width="18" height="12" rx="2.2"/><path d="M8 20h8M12 16v4"/><path d="M7 11l2.5-2.5L12 11l3.5-3.5L17 9"/>`,
} as const;

export const UI_ICONS = {
  qr: `<rect x="3.5" y="3.5" width="7" height="7" rx="1"/><rect x="13.5" y="3.5" width="7" height="7" rx="1"/><rect x="3.5" y="13.5" width="7" height="7" rx="1"/><path d="M6.2 6.2h1.6v1.6H6.2zM16.2 6.2h1.6v1.6h-1.6zM6.2 16.2h1.6v1.6H6.2z" ${F}/><path d="M13.5 13.5h3v3M20.5 13.5v.01M13.5 20.5h.01M17 20.5h3.5V17"/>`,
  mesh: `<circle cx="5" cy="6.5" r="2.1"/><circle cx="19" cy="6.5" r="2.1"/><circle cx="12" cy="18.2" r="2.1"/><path d="M7.1 6.5h9.8M6.1 8.3l4.8 8M17.9 8.3l-4.8 8"/><circle cx="12" cy="10.4" r="1.2" ${F}/>`,
  offline: `<path d="M12 3.5v10M8 10l4 4 4-4"/><path d="M4.5 15.5v3a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2v-3"/>`,
  'open-source': `<circle cx="6.5" cy="5.5" r="2"/><circle cx="6.5" cy="18.5" r="2"/><circle cx="17.5" cy="8.5" r="2"/><path d="M6.5 7.5v9M17.5 10.5c0 4-11 2.5-11 6"/>`,
  privacy: `<path d="M3 12s3.5-6.5 9-6.5c1.6 0 3 .5 4.2 1.2M21 12s-3.5 6.5-9 6.5c-1.6 0-3-.5-4.2-1.2"/><path d="M9.9 14.1a3 3 0 0 1 4.2-4.2"/><path d="M4 20 20 4"/>`,
  lock: `<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5v-3a4 4 0 0 1 8 0v3"/><path d="M12 14.5v2.2"/>`,
  friends: `<circle cx="9" cy="8" r="3.2"/><path d="M3.5 20c.6-3.3 2.8-5.2 5.5-5.2s4.9 1.9 5.5 5.2"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.6c2.4-.3 4 1.4 4.5 4.4"/>`,
  discovery: `<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><path d="m12 12 6-6"/><circle cx="12" cy="12" r="1.2" ${F}/>`,
  home: `<path d="M4 11 12 4l8 7v8.5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/><path d="M9.5 20.5v-5h5v5"/>`,
  shield: `<path d="M12 3.5 5 6v5.5c0 4.3 3 7.7 7 9 4-1.3 7-4.7 7-9V6z"/><path d="m9 12 2.2 2.2L15.5 10"/>`,
  terminal: `<rect x="3" y="4.5" width="18" height="15" rx="2"/><path d="m7 9.5 3 2.5-3 2.5M12.5 15H17"/>`,
  port: `<path d="M9 3.5v4M15 3.5v4"/><path d="M6.5 7.5h11v3a5.5 5.5 0 0 1-11 0z"/><path d="M12 16v4.5"/>`,
  sync: `<path d="M19.5 12a7.5 7.5 0 0 1-13 5.1M4.5 12a7.5 7.5 0 0 1 13-5.1"/><path d="M17.5 3.5v3.4h-3.4M6.5 20.5v-3.4h3.4"/>`,
  search: `<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/>`,
  voice: `<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>`,
  play: `<circle cx="12" cy="12" r="8.5"/><path d="M10.2 8.8v6.4l5-3.2z" ${F}/>`,
  sparkle: `<path d="M11 3.5c.6 4.4 2.1 5.9 6.5 6.5-4.4.6-5.9 2.1-6.5 6.5-.6-4.4-2.1-5.9-6.5-6.5 4.4-.6 5.9-2.1 6.5-6.5z"/><path d="M18.5 15.5v4M16.5 17.5h4"/>`,
  book: `<path d="M12 6.5c-2-1.6-5-2-8-1.5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5V5c-3-.5-6-.1-8 1.5z"/><path d="M12 6.5v13"/>`,
  audio: `<path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3.5" y="14" width="4" height="6.5" rx="1.5"/><rect x="16.5" y="14" width="4" height="6.5" rx="1.5"/>`,
  feed: `<path d="M5 4.5A14.5 14.5 0 0 1 19.5 19M5 10.5a8.5 8.5 0 0 1 8.5 8.5"/><circle cx="6" cy="18" r="1.6" ${F}/>`,
  scan: `<path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16"/><path d="M8 9.5h8M8 12h8M8 14.5h5"/>`,
  pulse: `<path d="M3 12h4l2.5-6 5 12 2.5-6h4"/>`,
  power: `<path d="M12 3.5v8"/><path d="M7 6.5a7 7 0 1 0 10 0"/>`,
  broom: `<path d="M4.5 6.5h15M9.5 6.5v-2h5v2"/><path d="m6.5 6.5 1 13h9l1-13"/><path d="M10.2 10.5v5.5M13.8 10.5v5.5"/>`,
  globe: `<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.5 2.6 3.5 5.4 3.5 8.5s-1 5.9-3.5 8.5c-2.5-2.6-3.5-5.4-3.5-8.5s1-5.9 3.5-8.5z"/>`,
  edit: `<path d="m14.5 5.5 4 4M4 20l1-4.5L16 4.5a1.4 1.4 0 0 1 2 0L19.5 6a1.4 1.4 0 0 1 0 2L8.5 19z"/>`,
  sticker: `<path d="M20.5 12.5a8.5 8.5 0 1 1-9-9"/><path d="M20.5 12.5h-4a5 5 0 0 1-5-5v-4z"/>`,
  clipboard: `<rect x="5.5" y="4.5" width="13" height="16" rx="2"/><rect x="9" y="3" width="6" height="3" rx="1"/><path d="M9 11h6M9 14.5h4"/>`,
  list: `<path d="M9 6.5h11M9 12h11M9 17.5h7"/><path d="M4.5 6.5v.01M4.5 12v.01M4.5 17.5v.01" stroke-width="2.2"/>`,
  'cloud-up': `<path d="M7 18.5a4.5 4.5 0 0 1-.6-9 6 6 0 0 1 11.4 1.6A3.8 3.8 0 0 1 17 18.5"/><path d="M12 12.5v7M9.5 15 12 12.5l2.5 2.5"/>`,
  contacts: `<rect x="3.5" y="5" width="17" height="14" rx="2"/><circle cx="9" cy="10.5" r="2"/><path d="M5.8 16c.5-1.6 1.7-2.5 3.2-2.5s2.7.9 3.2 2.5M14.5 10H18M14.5 13.5H18"/>`,
  mail: `<rect x="3.5" y="5.5" width="17" height="13" rx="2"/><path d="m4 7 8 6 8-7"/>`,
  key: `<circle cx="8" cy="15" r="4"/><path d="m11 12 8.5-8.5M16.5 6.5l2 2M14.5 8.5 16 10"/>`,
  folder: `<path d="M3.5 7a1.5 1.5 0 0 1 1.5-1.5h4.3l2 2H19a1.5 1.5 0 0 1 1.5 1.5v9A1.5 1.5 0 0 1 19 19.5H5A1.5 1.5 0 0 1 3.5 18z"/>`,
  layers: `<path d="m12 3.5 8.5 4.5-8.5 4.5L3.5 8z"/><path d="m3.5 12 8.5 4.5 8.5-4.5M3.5 16l8.5 4.5 8.5-4.5"/>`,
  phone: `<rect x="7" y="3" width="10" height="18" rx="2"/><path d="M11 18h2"/>`,
  laptop: `<rect x="5" y="5" width="14" height="10" rx="1.5"/><path d="M3 19h18"/>`,
  desktop: `<rect x="3.5" y="4.5" width="17" height="11" rx="1.5"/><path d="M9 20h6M12 15.5V20"/>`,
  server: `<rect x="4" y="4" width="16" height="7" rx="1.5"/><rect x="4" y="13" width="16" height="7" rx="1.5"/><path d="M7.5 7.5v.01M7.5 16.5v.01" stroke-width="2.2"/>`,
  external: `<path d="M14 4.5h5.5V10M19.5 4.5 11 13"/><path d="M17 14v4.5a1.5 1.5 0 0 1-1.5 1.5h-10A1.5 1.5 0 0 1 4 18.5v-10A1.5 1.5 0 0 1 5.5 7H10"/>`,
  arrow: `<path d="M4.5 12h15M14 6.5l5.5 5.5-5.5 5.5"/>`,
  check: `<path d="m5 12.5 4.5 4.5L19 7.5"/>`,
  cross: `<path d="M6 6l12 12M18 6 6 18"/>`,
  menu: `<path d="M4 7h16M4 12h16M4 17h16"/>`,
  sun: `<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2.5 12h2M19.5 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>`,
  moon: `<path d="M12 3a6.5 6.5 0 0 0 9 9 9 9 0 1 1-9-9z"/>`,
  github: `<path ${F} d="M12 2C6.48 2 2 6.58 2 12.26c0 4.54 2.87 8.39 6.84 9.75.5.09.68-.22.68-.49 0-.24-.01-.88-.01-1.72-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.63.07-.63 1 .07 1.53 1.06 1.53 1.06.89 1.56 2.34 1.11 2.91.85.09-.66.35-1.11.63-1.37-2.22-.26-4.55-1.14-4.55-5.07 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.28 2.75 1.05A9.38 9.38 0 0 1 12 6.84c.85 0 1.71.12 2.51.35 1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.94-2.34 4.81-4.57 5.06.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.59.69.49A10.26 10.26 0 0 0 22 12.26C22 6.58 17.52 2 12 2Z"/>`,
  download: `<path d="M12 3.5v11m0 0-4.5-4.5m4.5 4.5 4.5-4.5M4.5 18.5h15"/>`,
} as const;

export type AppIconName = keyof typeof APP_ICONS;
export type UiIconName = keyof typeof UI_ICONS;
export type IconName = AppIconName | UiIconName;

export const ICONS: Record<IconName, string> = { ...APP_ICONS, ...UI_ICONS };

export function hasIcon(name: string): name is IconName {
  return Object.prototype.hasOwnProperty.call(ICONS, name);
}

export const PLATFORM_ICONS: Record<string, UiIconName> = {
  'Web PWA': 'globe',
  Android: 'phone',
  iOS: 'phone',
  macOS: 'laptop',
  Linux: 'terminal',
  Windows: 'desktop',
  Homelab: 'server',
};
