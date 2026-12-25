const GUEST_AVATARS = [
  {
    id: 'santa',
    label: 'Santa',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="64" r="38" fill="#fbd1b7"/>
      <path d="M22 50 C26 16, 94 16, 98 50 Z" fill="#c81d25"/>
      <circle cx="96" cy="24" r="10" fill="#ffffff"/>
      <path d="M84 22 Q96 18 96 24" stroke="#c81d25" stroke-width="8" fill="none" stroke-linecap="round"/>
      <rect x="18" y="44" width="84" height="14" rx="7" fill="#ffffff"/>
      <circle cx="46" cy="66" r="4.5" fill="#1e293b"/>
      <circle cx="74" cy="66" r="4.5" fill="#1e293b"/>
      <circle cx="38" cy="74" r="6" fill="#f48c8c" opacity="0.6"/>
      <circle cx="82" cy="74" r="6" fill="#f48c8c" opacity="0.6"/>
      <circle cx="60" cy="73" r="6" fill="#e07a5f"/>
      <path d="M24 72 C24 106, 96 106, 96 72 C84 82, 72 80, 60 80 C48 80, 36 82, 24 72 Z" fill="#ffffff"/>
      <path d="M40 77 Q50 86 60 79 Q70 86 80 77" fill="#f8fafc" stroke="#e2e8f0" stroke-width="2"/>
      <path d="M53 86 Q60 92 67 86" stroke="#b91c1c" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: 'reno',
    label: 'Reno',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <path d="M36 42 L22 16 M28 28 L16 26 M32 34 L38 20" stroke="#7c4a21" stroke-width="6" stroke-linecap="round"/>
      <path d="M84 42 L98 16 M92 28 L104 26 M88 34 L82 20" stroke="#7c4a21" stroke-width="6" stroke-linecap="round"/>
      <ellipse cx="26" cy="52" rx="12" ry="7" transform="rotate(-25 26 52)" fill="#a66832"/>
      <ellipse cx="94" cy="52" rx="12" ry="7" transform="rotate(25 94 52)" fill="#a66832"/>
      <circle cx="60" cy="68" r="36" fill="#b97a42"/>
      <ellipse cx="60" cy="82" rx="22" ry="16" fill="#f3d5b5"/>
      <circle cx="46" cy="60" r="4.8" fill="#1e293b"/>
      <circle cx="74" cy="60" r="4.8" fill="#1e293b"/>
      <circle cx="60" cy="74" r="9.5" fill="#dc2626"/>
      <circle cx="57" cy="71" r="3" fill="#fca5a5"/>
      <path d="M51 87 Q60 94 69 87" stroke="#5c3317" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: 'muneco',
    label: 'Nieve',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <rect x="34" y="14" width="52" height="28" rx="6" fill="#1e293b"/>
      <rect x="34" y="34" width="52" height="7" fill="#c81d25"/>
      <rect x="22" y="38" width="76" height="9" rx="4.5" fill="#1e293b"/>
      <circle cx="60" cy="74" r="34" fill="#ffffff" stroke="#cbd5e1" stroke-width="2.5"/>
      <circle cx="47" cy="66" r="4.5" fill="#0f172a"/>
      <circle cx="73" cy="66" r="4.5" fill="#0f172a"/>
      <polygon points="60,72 86,77 60,82" fill="#f97316"/>
      <circle cx="46" cy="86" r="2.8" fill="#1e293b"/>
      <circle cx="53" cy="91" r="2.8" fill="#1e293b"/>
      <circle cx="60" cy="93" r="2.8" fill="#1e293b"/>
      <circle cx="67" cy="91" r="2.8" fill="#1e293b"/>
      <circle cx="74" cy="86" r="2.8" fill="#1e293b"/>
      <rect x="32" y="99" width="56" height="12" rx="6" fill="#c81d25"/>
    </svg>`
  },
  {
    id: 'duende',
    label: 'Duende',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <polygon points="16,66 34,56 34,76" fill="#fbd1b7"/>
      <polygon points="104,66 86,56 86,76" fill="#fbd1b7"/>
      <circle cx="60" cy="70" r="34" fill="#fbd1b7"/>
      <path d="M24 56 L60 12 L96 56 Z" fill="#15803d"/>
      <circle cx="60" cy="13" r="8" fill="#ffd65a"/>
      <path d="M22 54 L36 64 L48 54 L60 64 L72 54 L84 64 L98 54 L94 46 L26 46 Z" fill="#c81d25"/>
      <circle cx="47" cy="70" r="4.5" fill="#1e293b"/>
      <circle cx="73" cy="70" r="4.5" fill="#1e293b"/>
      <circle cx="38" cy="78" r="5.5" fill="#f48c8c" opacity="0.6"/>
      <circle cx="82" cy="78" r="5.5" fill="#f48c8c" opacity="0.6"/>
      <path d="M48 84 Q60 95 72 84" stroke="#991b1b" stroke-width="4" fill="none" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: 'galleta',
    label: 'Galleta',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="62" r="42" fill="#b4692c" stroke="#854614" stroke-width="3"/>
      <path d="M26 44 Q36 32 46 44 Q56 54 66 44 Q76 32 86 44 Q92 50 96 44" stroke="#ffffff" stroke-width="6" fill="none" stroke-linecap="round"/>
      <circle cx="45" cy="58" r="5.5" fill="#ffffff"/>
      <circle cx="45" cy="58" r="2.8" fill="#1e293b"/>
      <circle cx="75" cy="58" r="5.5" fill="#ffffff"/>
      <circle cx="75" cy="58" r="2.8" fill="#1e293b"/>
      <circle cx="36" cy="70" r="6" fill="#f87171" opacity="0.65"/>
      <circle cx="84" cy="70" r="6" fill="#f87171" opacity="0.65"/>
      <path d="M44 76 Q60 90 76 76" stroke="#ffffff" stroke-width="5" fill="none" stroke-linecap="round"/>
      <polygon points="44,102 60,94 60,110" fill="#15803d"/>
      <polygon points="76,102 60,94 60,110" fill="#15803d"/>
      <circle cx="60" cy="102" r="5" fill="#c81d25"/>
    </svg>`
  },
  {
    id: 'pinguino',
    label: 'Pingüino',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="60" cy="68" r="38" fill="#1e293b"/>
      <ellipse cx="60" cy="76" rx="28" ry="26" fill="#ffffff"/>
      <path d="M30 44 C36 16, 84 16, 90 44 Z" fill="#15803d"/>
      <circle cx="60" cy="16" r="8" fill="#ffd65a"/>
      <rect x="28" y="38" width="64" height="10" rx="5" fill="#c81d25"/>
      <circle cx="46" cy="66" r="4.8" fill="#0f172a"/>
      <circle cx="74" cy="66" r="4.8" fill="#0f172a"/>
      <polygon points="50,74 70,74 60,86" fill="#f59e0b"/>
      <circle cx="38" cy="76" r="5" fill="#fca5a5" opacity="0.65"/>
      <circle cx="82" cy="76" r="5" fill="#fca5a5" opacity="0.65"/>
    </svg>`
  },
  {
    id: 'oso',
    label: 'Oso Polar',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <circle cx="32" cy="34" r="14" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="2.5"/>
      <circle cx="32" cy="34" r="7" fill="#fca5a5"/>
      <circle cx="88" cy="34" r="14" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="2.5"/>
      <circle cx="88" cy="34" r="7" fill="#fca5a5"/>
      <circle cx="60" cy="64" r="38" fill="#ffffff" stroke="#cbd5e1" stroke-width="2.5"/>
      <ellipse cx="60" cy="76" rx="18" ry="14" fill="#e2e8f0"/>
      <circle cx="45" cy="58" r="4.8" fill="#0f172a"/>
      <circle cx="75" cy="58" r="4.8" fill="#0f172a"/>
      <ellipse cx="60" cy="70" rx="7" ry="5" fill="#1e293b"/>
      <path d="M52 80 Q60 86 68 80" stroke="#1e293b" stroke-width="3.2" fill="none" stroke-linecap="round"/>
      <rect x="28" y="96" width="64" height="12" rx="6" fill="#0284c7"/>
    </svg>`
  },
  {
    id: 'angel',
    label: 'Ángel',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <ellipse cx="60" cy="18" rx="24" ry="7" fill="none" stroke="#ffd65a" stroke-width="5"/>
      <ellipse cx="24" cy="76" rx="16" ry="22" transform="rotate(-20 24 76)" fill="#e0f2fe" stroke="#bae6fd" stroke-width="2"/>
      <ellipse cx="96" cy="76" rx="16" ry="22" transform="rotate(20 96 76)" fill="#e0f2fe" stroke="#bae6fd" stroke-width="2"/>
      <circle cx="60" cy="64" r="34" fill="#fde2cc"/>
      <path d="M26 58 C26 28, 94 28, 94 58 C80 42, 40 42, 26 58 Z" fill="#f59e0b"/>
      <circle cx="47" cy="66" r="4.5" fill="#1e293b"/>
      <circle cx="73" cy="66" r="4.5" fill="#1e293b"/>
      <circle cx="38" cy="74" r="5" fill="#f48c8c" opacity="0.6"/>
      <circle cx="82" cy="74" r="5" fill="#f48c8c" opacity="0.6"/>
      <path d="M50 80 Q60 89 70 80" stroke="#b91c1c" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: 'rey',
    label: 'Rey Mago',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <polygon points="26,48 32,16 48,34 60,12 72,34 88,16 94,48" fill="#ffd65a" stroke="#b45309" stroke-width="2.5"/>
      <circle cx="60" cy="36" r="4" fill="#c81d25"/>
      <circle cx="42" cy="39" r="3.5" fill="#15803d"/>
      <circle cx="78" cy="39" r="3.5" fill="#1d4ed8"/>
      <circle cx="60" cy="70" r="34" fill="#d99b66"/>
      <circle cx="47" cy="66" r="4.5" fill="#1e293b"/>
      <circle cx="73" cy="66" r="4.5" fill="#1e293b"/>
      <path d="M28 74 C30 106, 90 106, 92 74 C80 84, 40 84, 28 74 Z" fill="#334155"/>
      <path d="M50 84 Q60 91 70 84" stroke="#f8fafc" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    </svg>`
  },
  {
    id: 'estrella',
    label: 'Estrella',
    svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <polygon points="60,8 75,42 112,46 84,71 92,108 60,89 28,108 36,71 8,46 45,42" fill="#ffd65a" stroke="#d97706" stroke-width="4" stroke-linejoin="round"/>
      <circle cx="48" cy="60" r="4.8" fill="#1e293b"/>
      <circle cx="72" cy="60" r="4.8" fill="#1e293b"/>
      <circle cx="40" cy="69" r="5" fill="#f97316" opacity="0.55"/>
      <circle cx="80" cy="69" r="5" fill="#f97316" opacity="0.55"/>
      <path d="M50 73 Q60 83 70 73" stroke="#92400e" stroke-width="3.8" fill="none" stroke-linecap="round"/>
    </svg>`
  }
];

const GUEST_AVATAR_MAP = new Map(GUEST_AVATARS.map((a) => [a.id, a]));

module.exports = { GUEST_AVATARS, GUEST_AVATAR_MAP };
