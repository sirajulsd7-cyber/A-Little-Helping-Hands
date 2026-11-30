// Inline line icons, one set (Lucide), 2px stroke, rounded caps (Design Spec v2 §7).
// Each icon is a 24x24 SVG body only; the caller wraps it in an <svg> tag so
// width/height/stroke colour stay controlled by CSS (see styles.css).

const PATHS = {
  leaf:
    '<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
  snowflake:
    '<line x1="2" y1="12" x2="22" y2="12"/><line x1="12" y1="2" x2="12" y2="22"/><path d="m20 16-4-4 4-4"/><path d="m4 8 4 4-4 4"/><path d="m16 4-4 4-4-4"/><path d="m8 20 4-4 4 4"/>',
  home:
    '<path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/>',
  sun:
    '<circle cx="12" cy="12" r="4"/><path d="M12 2v2"/><path d="M12 20v2"/><path d="m4.93 4.93 1.41 1.41"/><path d="m17.66 17.66 1.41 1.41"/><path d="M2 12h2"/><path d="M20 12h2"/><path d="m6.34 17.66-1.41 1.41"/><path d="m19.07 4.93-1.41 1.41"/>',
  check: '<polyline points="20 6 9 17 4 12"/>',
  info:
    '<circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/>',
  alert:
    '<path d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
  calendar:
    '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',
  phone:
    '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92Z"/>',
  list:
    '<line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/>',
  send:
    '<line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/>',
  plus:
    '<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',
  x: '<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',
  clock:
    '<circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>',
  chevronUp: '<polyline points="18 15 12 9 6 15"/>',
  chevronDown: '<polyline points="6 9 12 15 18 9"/>',
  arrowRight:
    '<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>',
  trash:
    '<polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
};

export function iconMarkup(name, extraClass) {
  const body = PATHS[name];
  if (!body) throw new Error(`Unknown icon: ${name}`);
  const cls = extraClass ? ` class="${extraClass}"` : "";
  return `<svg${cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${body}</svg>`;
}

// Token-styled line illustrations shown on cards and in the details sheet
// when a service's `image` field is `null`.
const ILLUSTRATIONS = {
  jardin: `
    <svg class="service-illus" viewBox="0 0 160 88" fill="none" aria-hidden="true" focusable="false">
      <path d="M18 70 Q80 56 142 70" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
      <path d="M62 66 C62 46 74 30 96 24 C98 44 86 60 62 66 Z" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M62 66 L86 38" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      <circle cx="122" cy="26" r="10" stroke="currentColor" stroke-width="2.5"/>
      <path d="M36 48 C36 40 44 36 50 40" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    </svg>`,
  hiver: `
    <svg class="service-illus" viewBox="0 0 160 88" fill="none" aria-hidden="true" focusable="false">
      <path d="M16 68 Q56 58 92 68 T144 66" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/>
      <g stroke="currentColor" stroke-width="2.5" stroke-linecap="round">
        <line x1="80" y1="20" x2="80" y2="56"/>
        <line x1="62" y1="38" x2="98" y2="38"/>
        <line x1="67" y1="25" x2="93" y2="51"/>
        <line x1="93" y1="25" x2="67" y2="51"/>
      </g>
      <circle cx="42" cy="30" r="3" fill="currentColor"/>
      <circle cx="118" cy="26" r="3" fill="currentColor"/>
      <circle cx="126" cy="46" r="2.5" fill="currentColor"/>
    </svg>`,
  maison: `
    <svg class="service-illus" viewBox="0 0 160 88" fill="none" aria-hidden="true" focusable="false">
      <path d="M44 44 L80 18 L116 44 V70 H44 Z" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/>
      <rect x="70" y="48" width="20" height="22" rx="3" stroke="currentColor" stroke-width="2.5"/>
      <path d="M126 24 L128 29 L133 31 L128 33 L126 38 L124 33 L119 31 L124 29 Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
    </svg>`,
};

export function categoryIllustration(categoryId) {
  return ILLUSTRATIONS[categoryId] || ILLUSTRATIONS.maison;
}
