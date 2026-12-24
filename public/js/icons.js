// Unified Flat-Vector Geometric Christmas & UI Icon Library
// Reference 1 (geometric flat vectors) + Reference 2 (Holly Red & Evergreen palette)
// Zero <clipPath> IDs so icons render identically anywhere in the DOM without ID collisions.
(function attachHolidayIcons() {
  const ICONS = {
    // Festive Christmas Pine Tree with gold star, garlands & Holly Red ornaments
    tree: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="27" y="51" width="10" height="9" rx="2" fill="#8C532E"/>
      <polygon points="32,28 8,53 56,53" fill="#0F6A4A"/>
      <polygon points="32,20 13,42 51,42" fill="#178553"/>
      <polygon points="32,12 18,31 46,31" fill="#1FA065"/>
      <path d="M22 28 Q32 32 42 28" stroke="#FFD65A" stroke-width="2.2" stroke-linecap="round"/>
      <path d="M16 40 Q32 45 48 40" stroke="#FFD65A" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="27" cy="25" r="2.6" fill="#B71C3A"/>
      <circle cx="38" cy="34" r="3" fill="#B71C3A"/>
      <circle cx="24" cy="46" r="3.2" fill="#B71C3A"/>
      <circle cx="42" cy="48" r="2.8" fill="#FFF7E8"/>
      <circle cx="33" cy="44" r="2.4" fill="#FFD65A"/>
      <polygon points="32,2 34.8,7.8 41.2,8.4 36.4,12.6 37.8,18.8 32,15.6 26.2,18.8 27.6,12.6 22.8,8.4 29.2,7.8" fill="#FFD65A"/>
    </svg>`,

    santa: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <polygon points="32,8 17,28 47,28" fill="#B71C3A"/>
      <polygon points="32,8 16,14 25,22" fill="#B71C3A"/>
      <circle cx="14" cy="14" r="4" fill="#FFF7E8"/>
      <rect x="15" y="25" width="34" height="6" rx="3" fill="#FFF7E8"/>
      <circle cx="32" cy="38" r="11" fill="#FDE3D8"/>
      <circle cx="21" cy="43" r="8" fill="#FFF7E8"/>
      <circle cx="43" cy="43" r="8" fill="#FFF7E8"/>
      <circle cx="28" cy="49" r="8" fill="#FFF7E8"/>
      <circle cx="36" cy="49" r="8" fill="#FFF7E8"/>
    </svg>`,

    gift: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M32 18 C25 6 14 11 19 18 C22 21 29 19 32 18 Z" stroke="#B71C3A" stroke-width="3.5" fill="none"/>
      <path d="M32 18 C39 6 50 11 45 18 C42 21 35 19 32 18 Z" stroke="#B71C3A" stroke-width="3.5" fill="none"/>
      <rect x="13" y="19" width="38" height="38" rx="4" fill="#B71C3A"/>
      <rect x="29" y="19" width="6" height="38" fill="#FFD65A"/>
      <rect x="13" y="35" width="38" height="6" fill="#FFD65A"/>
      <circle cx="21" cy="27" r="2.6" fill="#FFF7E8"/>
      <circle cx="21" cy="49" r="2.6" fill="#FFF7E8"/>
      <circle cx="43" cy="27" r="2.6" fill="#FFF7E8"/>
      <circle cx="43" cy="49" r="2.6" fill="#FFF7E8"/>
    </svg>`,

    reindeer: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M22 28 V18 H10 V10 M16 18 V10 M22 18 V12" stroke="#9C6B43" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M42 28 V18 H54 V10 M48 18 V10 M42 18 V12" stroke="#9C6B43" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="32" cy="40" r="17" fill="#D29A67"/>
      <circle cx="25" cy="36" r="2.5" fill="#094530"/>
      <circle cx="39" cy="36" r="2.5" fill="#094530"/>
      <circle cx="32" cy="44" r="4.8" fill="#B71C3A"/>
    </svg>`,

    bauble: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="27" y="7" width="10" height="7" rx="2.5" fill="#B71C3A"/>
      <circle cx="32" cy="36" r="22" fill="#0F6A4A"/>
      <g stroke="#FFF7E8" stroke-width="2.4" stroke-linecap="round">
        <line x1="32" y1="21" x2="32" y2="51"/>
        <line x1="19" y1="28.5" x2="45" y2="43.5"/>
        <line x1="45" y1="28.5" x2="19" y2="43.5"/>
      </g>
    </svg>`,

    candy: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <polygon points="44,24 52,8 60,26" fill="#B71C3A"/>
      <polygon points="20,40 4,38 12,56" fill="#B71C3A"/>
      <circle cx="32" cy="32" r="18" fill="#FFD65A"/>
      <path d="M22 18 L46 42 M17 27 L37 47 M27 17 L47 37" stroke="#FFF7E8" stroke-width="4" stroke-linecap="round"/>
    </svg>`,

    stocking: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M26 20 H48 V44 C48 52 42 56 34 56 H24 C17 56 13 51 13 45 C13 39 17 35 24 35 H26 V20 Z" fill="#B71C3A"/>
      <rect x="23" y="10" width="28" height="12" rx="3" fill="#FFF7E8"/>
    </svg>`,

    wreath: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="32" cy="38" r="18" stroke="#0F6A4A" stroke-width="10" fill="none"/>
      <circle cx="32" cy="38" r="18" stroke="#FFD65A" stroke-width="2" stroke-dasharray="4 7" fill="none"/>
      <path d="M32 18 C24 9 15 15 21 20 C24 22 29 20 32 18 Z" fill="#B71C3A"/>
      <path d="M32 18 C40 9 49 15 43 20 C40 22 35 20 32 18 Z" fill="#B71C3A"/>
      <circle cx="32" cy="18" r="3.5" fill="#FFD65A"/>
    </svg>`,

    medallion: `<svg viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M20,20 L20,2 A18,18 0 0,0 2,20 Z" fill="#FFD65A"/>
      <path d="M20,20 L38,20 A18,18 0 0,0 20,2 Z" fill="#0F6A4A"/>
      <path d="M20,20 L2,20 A18,18 0 0,0 20,38 Z" fill="#B71C3A"/>
      <path d="M20,20 L20,38 A18,18 0 0,0 38,20 Z" fill="#FFF7E8"/>
    </svg>`,

    // Clean flat-vector UI icons (replacing all system emojis)
    phone: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="6" y="2" width="12" height="20" rx="3" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="2"/>
      <circle cx="12" cy="18" r="1.2" fill="currentColor"/>
      <line x1="9.5" y1="5.5" x2="14.5" y2="5.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>
    </svg>`,

    tv: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="2.5" y="4.5" width="19" height="13" rx="2.5" fill="currentColor" fill-opacity="0.18" stroke="currentColor" stroke-width="2"/>
      <line x1="8" y1="20.5" x2="16" y2="20.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      <line x1="12" y1="17.5" x2="12" y2="20.5" stroke="currentColor" stroke-width="2"/>
    </svg>`,

    home: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M3 10.5L12 3L21 10.5V20C21 20.6 20.6 21 20 21H14.5V15H9.5V21H4C3.4 21 3 20.6 3 20V10.5Z" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
    </svg>`,

    sound: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M11 5L6 9H3V15H6L11 19V5Z" fill="currentColor" fill-opacity="0.25" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
      <path d="M15.5 8.5C16.8 9.8 16.8 14.2 15.5 15.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      <path d="M18.5 6C21 8.8 21 15.2 18.5 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    </svg>`,

    mute: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M11 5L6 9H3V15H6L11 19V5Z" fill="currentColor" fill-opacity="0.2" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
      <line x1="16" y1="9" x2="21" y2="15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      <line x1="21" y1="9" x2="16" y2="15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    </svg>`,

    fullscreen: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,

    refresh: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M20 12A8 8 0 1 1 17.5 6.2" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
      <polyline points="20 4 20 8.5 15.5 8.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,

    user: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="12" cy="8" r="4" fill="currentColor"/>
      <path d="M4.5 20C5.3 16 8.2 14 12 14C15.8 14 18.7 16 19.5 20" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>
    </svg>`,

    users: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="9" cy="8.5" r="3.5" fill="currentColor"/>
      <path d="M2.8 19.5C3.5 16 5.9 14.2 9 14.2C12.1 14.2 14.5 16 15.2 19.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
      <circle cx="16.5" cy="9.5" r="2.8" fill="currentColor" fill-opacity="0.78"/>
      <path d="M16.5 14.5C18.9 14.7 20.6 16.3 21.2 19.2" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>
    </svg>`,

    bolt: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <polygon points="13,2 4,14 11,14 10,22 20,10 13,10" fill="#FFD65A" stroke="#9E152E" stroke-width="1.4" stroke-linejoin="round"/>
    </svg>`,

    star: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <polygon points="12,2 14.9,8.4 22,9.2 16.7,13.9 18.2,21 12,17.4 5.8,21 7.3,13.9 2,9.2 9.1,8.4" fill="#FFD65A"/>
    </svg>`,

    crown: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M3 18L5 7L10 12L12 5L14 12L19 7L21 18H3Z" fill="#B71C3A" stroke="#094530" stroke-width="1.5" stroke-linejoin="round"/>
      <rect x="4" y="18" width="16" height="3" rx="1.2" fill="#094530"/>
    </svg>`,

    trophy: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M7 4H17V10C17 13 14.8 15 12 15C9.2 15 7 13 7 10V4Z" fill="#FFD65A" stroke="#9E152E" stroke-width="1.5"/>
      <path d="M7 6H4V9C4 10.7 5.3 12 7 12" stroke="#FFD65A" stroke-width="2" stroke-linecap="round"/>
      <path d="M17 6H20V9C20 10.7 18.7 12 17 12" stroke="#FFD65A" stroke-width="2" stroke-linecap="round"/>
      <rect x="10.5" y="15" width="3" height="4" fill="#FFD65A"/>
      <rect x="7" y="19" width="10" height="2.6" rx="1.3" fill="#B71C3A"/>
    </svg>`,

    medal1: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <polygon points="8,2 11,9 7,9 4,2" fill="#B71C3A"/>
      <polygon points="16,2 20,2 17,9 13,9" fill="#B71C3A"/>
      <circle cx="12" cy="14.5" r="7" fill="#FFD65A" stroke="#FFF7E8" stroke-width="1.6"/>
      <text x="12" y="17.5" text-anchor="middle" font-family="sans-serif" font-size="9" font-weight="900" fill="#094530">1</text>
    </svg>`,

    medal2: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <polygon points="8,2 11,9 7,9 4,2" fill="#0F6A4A"/>
      <polygon points="16,2 20,2 17,9 13,9" fill="#0F6A4A"/>
      <circle cx="12" cy="14.5" r="7" fill="#E6ECE8" stroke="#FFF7E8" stroke-width="1.6"/>
      <text x="12" y="17.5" text-anchor="middle" font-family="sans-serif" font-size="9" font-weight="900" fill="#094530">2</text>
    </svg>`,

    medal3: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <polygon points="8,2 11,9 7,9 4,2" fill="#0F6A4A"/>
      <polygon points="16,2 20,2 17,9 13,9" fill="#0F6A4A"/>
      <circle cx="12" cy="14.5" r="7" fill="#E39A5C" stroke="#FFF7E8" stroke-width="1.6"/>
      <text x="12" y="17.5" text-anchor="middle" font-family="sans-serif" font-size="9" font-weight="900" fill="#094530">3</text>
    </svg>`,

    fire: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M12.5 2C15.5 6 19 8.5 19 13.5C19 17.6 15.9 21 12 21C8.1 21 5 17.6 5 13.5C5 10.6 6.7 8.4 8.2 7C8 9.2 9.4 10.5 10.5 10.5C9.5 7.5 10.5 4.2 12.5 2Z" fill="#FFD65A"/>
      <path d="M12 11C13.6 12.8 15 14 15 16C15 17.7 13.7 19 12 19C10.3 19 9 17.7 9 16C9 14.3 10.2 12.8 12 11Z" fill="#B71C3A"/>
    </svg>`,

    clock: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="12" cy="12" r="9" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="2"/>
      <path d="M12 7V12L15.5 14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`,

    pause: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="6" y="4" width="4.5" height="16" rx="1.5" fill="currentColor"/>
      <rect x="13.5" y="4" width="4.5" height="16" rx="1.5" fill="currentColor"/>
    </svg>`,

    next: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <polygon points="4,5 14,12 4,19" fill="currentColor"/>
      <rect x="16" y="5" width="3.5" height="14" rx="1.2" fill="currentColor"/>
    </svg>`,

    soccer: `<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="12" cy="12" r="9.5" fill="#FFF7E8" stroke="#094530" stroke-width="1.8"/>
      <polygon points="12,7.5 15.8,10.3 14.4,14.8 9.6,14.8 8.2,10.3" fill="#094530"/>
    </svg>`
  };

  function get(name, size = 24, extraClass = '') {
    const svg = ICONS[name] || ICONS.tree;
    return `<span class="h-icon ${extraClass}" style="display:inline-flex;align-items:center;justify-content:center;width:${size}px;height:${size}px;flex-shrink:0;vertical-align:middle;">${svg}</span>`;
  }

  window.HolidayIcons = { ICONS, get };
})();
