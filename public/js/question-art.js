// Custom Mid-Century Flat-Vector Reference Illustrations for all 66 Nochebuena Trivia Questions
// Styled in Reference 1 (geometric Christmas vector art) + Reference 2 (Holly Red & Evergreen palette)
(function attachQuestionArt() {
  const SCENES = {
    pinata: {
      caption: 'Piñata de 7 picos',
      svg: `<svg viewBox="0 0 240 160" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="240" height="160" rx="18" fill="#0B5138"/>
        <line x1="120" y1="0" x2="120" y2="38" stroke="#FFD65A" stroke-width="3" stroke-dasharray="5 4"/>
        <g class="art-float">
          <polygon points="120,26 136,56 172,44 152,78 184,100 144,106 146,142 120,118 94,142 96,106 56,100 88,78 68,44 104,56" fill="#B71C3A"/>
          <polygon points="120,38 132,62 158,54 143,78 166,94 138,98 139,124 120,108 101,124 102,98 74,94 97,78 82,54 108,62" fill="#FFD65A"/>
          <circle cx="120" cy="84" r="24" fill="#FFF7E8"/>
          <circle cx="120" cy="84" r="14" fill="#0F6A4A"/>
          <circle cx="120" cy="84" r="6" fill="#FFD65A"/>
        </g>
        <circle class="art-twinkle" cx="42" cy="40" r="5" fill="#FFD65A"/>
        <circle class="art-twinkle" cx="200" cy="52" r="4" fill="#FFF7E8"/>
        <rect x="34" y="122" width="12" height="6" rx="3" transform="rotate(-24 34 122)" fill="#FFD65A"/>
        <rect x="192" y="118" width="12" height="6" rx="3" transform="rotate(28 192 118)" fill="#B71C3A"/>
      </svg>`
    },
    cassette: {
      caption: 'Casete retro y lápiz',
      svg: `<svg viewBox="0 0 240 160" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="240" height="160" rx="18" fill="#0B5138"/>
        <rect x="28" y="34" width="152" height="96" rx="12" fill="#FFF7E8"/>
        <rect x="38" y="44" width="132" height="58" rx="6" fill="#B71C3A"/>
        <rect x="52" y="54" width="104" height="32" rx="16" fill="#0B5138"/>
        <g class="art-spin" style="transform-origin:74px 70px">
          <circle cx="74" cy="70" r="12" fill="#FFF7E8"/>
          <circle cx="74" cy="70" r="5" fill="#0B5138"/>
          <line x1="74" y1="58" x2="74" y2="82" stroke="#0B5138" stroke-width="2.5"/>
          <line x1="62" y1="70" x2="86" y2="70" stroke="#0B5138" stroke-width="2.5"/>
        </g>
        <g class="art-spin" style="transform-origin:134px 70px">
          <circle cx="134" cy="70" r="12" fill="#FFF7E8"/>
          <circle cx="134" cy="70" r="5" fill="#0B5138"/>
          <line x1="134" y1="58" x2="134" y2="82" stroke="#0B5138" stroke-width="2.5"/>
          <line x1="122" y1="70" x2="146" y2="70" stroke="#0B5138" stroke-width="2.5"/>
        </g>
        <polygon points="58,130 68,112 140,112 150,130" fill="#0F6A4A"/>
        <g class="art-float">
          <rect x="194" y="24" width="14" height="92" rx="3" fill="#FFD65A"/>
          <rect x="194" y="24" width="14" height="14" rx="3" fill="#B71C3A"/>
          <polygon points="194,116 208,116 201,134" fill="#FFF7E8"/>
          <polygon points="199,128 203,128 201,134" fill="#0B4F37"/>
        </g>
      </svg>`
    },
    briefcase: {
      caption: '¡A la chamba!',
      svg: `<svg viewBox="0 0 240 160" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="240" height="160" rx="18" fill="#0B5138"/>
        <g class="art-float">
          <path d="M96 48 V36 C96 31 100 28 105 28 H135 C140 28 144 31 144 36 V48" stroke="#FFD65A" stroke-width="8" stroke-linecap="round"/>
          <rect x="52" y="48" width="136" height="86" rx="14" fill="#B71C3A"/>
          <path d="M52 74 C52 68 58 64 64 64 H176 C182 64 188 68 188 74 V86 H52 V74 Z" fill="#94152D"/>
          <rect x="108" y="76" width="24" height="20" rx="5" fill="#FFD65A"/>
          <circle cx="120" cy="86" r="4" fill="#0B4F37"/>
        </g>
        <polygon class="art-twinkle" points="42,36 45,44 53,47 45,50 42,58 39,50 31,47 39,44" fill="#FFD65A"/>
        <polygon class="art-twinkle" points="202,42 205,49 212,52 205,55 202,62 199,55 192,52 199,49" fill="#FFF7E8"/>
      </svg>`
    },
    cricket_music: {
      caption: 'Clásico musical',
      svg: `<svg viewBox="0 0 240 160" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="240" height="160" rx="18" fill="#0B5138"/>
        <circle cx="120" cy="82" r="56" fill="#0F6A4A"/>
        <g class="art-float">
          <rect x="102" y="34" width="36" height="54" rx="18" fill="#FFF7E8"/>
          <line x1="106" y1="48" x2="134" y2="48" stroke="#0B5138" stroke-width="3"/>
          <line x1="106" y1="58" x2="134" y2="58" stroke="#0B5138" stroke-width="3"/>
          <line x1="106" y1="68" x2="134" y2="68" stroke="#0B5138" stroke-width="3"/>
          <path d="M90 66 C90 88 103 100 120 100 C137 100 150 88 150 66" stroke="#FFD65A" stroke-width="6" stroke-linecap="round"/>
          <line x1="120" y1="100" x2="120" y2="124" stroke="#FFD65A" stroke-width="6"/>
          <rect x="96" y="122" width="48" height="10" rx="5" fill="#B71C3A"/>
        </g>
        <path class="art-twinkle" d="M52 68 V42 L72 36 V62" stroke="#FFD65A" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="46" cy="68" r="6" fill="#FFD65A"/>
        <circle cx="66" cy="62" r="6" fill="#FFD65A"/>
        <path class="art-twinkle" d="M180 62 V38 L198 33 V56" stroke="#FFF7E8" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="174" cy="62" r="6" fill="#FFF7E8"/>
      </svg>`
    },
    ponche: {
      caption: 'Ponche navideño',
      svg: `<svg viewBox="0 0 240 160" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="240" height="160" rx="18" fill="#0B5138"/>
        <g class="art-float">
          <path d="M92 42 C86 32 98 24 92 16" stroke="#FFF7E8" stroke-width="3.5" stroke-linecap="round" opacity="0.8"/>
          <path d="M120 40 C114 28 126 20 120 12" stroke="#FFD65A" stroke-width="3.5" stroke-linecap="round"/>
          <path d="M148 44 C142 34 154 26 148 18" stroke="#FFF7E8" stroke-width="3.5" stroke-linecap="round" opacity="0.8"/>
        </g>
        <rect x="136" y="34" width="12" height="50" rx="4" transform="rotate(20 136 34)" fill="#FFD65A"/>
        <path d="M164 70 H178 C190 70 194 82 194 92 C194 104 188 114 176 114 H164" stroke="#FFF7E8" stroke-width="9" stroke-linecap="round"/>
        <path d="M70 58 H170 V108 C170 128 152 140 120 140 C88 140 70 128 70 108 V58 Z" fill="#B71C3A"/>
        <ellipse cx="120" cy="58" rx="50" ry="12" fill="#FFD65A"/>
        <circle cx="104" cy="57" r="7" fill="#E87A1E"/>
        <circle cx="126" cy="60" r="6" fill="#B71C3A"/>
        <circle cx="140" cy="55" r="5" fill="#0F6A4A"/>
        <path d="M80 90 H160 M84 104 H156" stroke="#FFF7E8" stroke-width="3" stroke-dasharray="8 6"/>
      </svg>`
    },
    minecraft: {
      caption: 'Mundo de bloques',
      svg: `<svg viewBox="0 0 240 160" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="240" height="160" rx="18" fill="#0B5138"/>
        <circle cx="196" cy="36" r="16" fill="#FFD65A"/>
        <circle cx="204" cy="32" r="14" fill="#0B5138"/>
        <g class="art-float">
          <polygon points="120,30 176,58 120,86 64,58" fill="#22A86B"/>
          <polygon points="64,58 120,86 120,136 64,108" fill="#9E5B32"/>
          <polygon points="176,58 120,86 120,136 176,108" fill="#744020"/>
          <polygon points="64,58 120,86 120,100 64,72" fill="#178553"/>
          <polygon points="176,58 120,86 120,100 176,72" fill="#0F6A4A"/>
        </g>
        <rect class="art-twinkle" x="34" y="34" width="10" height="10" fill="#FFD65A"/>
        <rect class="art-twinkle" x="48" y="114" width="8" height="8" fill="#FFF7E8"/>
        <rect class="art-twinkle" x="192" y="108" width="10" height="10" fill="#B71C3A"/>
      </svg>`
    },
    retro_tv: {
      caption: 'Televisión clásica',
      svg: `<svg viewBox="0 0 240 160" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="240" height="160" rx="18" fill="#0B5138"/>
        <line x1="102" y1="42" x2="78" y2="16" stroke="#FFD65A" stroke-width="4" stroke-linecap="round"/>
        <line x1="138" y1="42" x2="162" y2="16" stroke="#FFD65A" stroke-width="4" stroke-linecap="round"/>
        <circle cx="78" cy="16" r="5" fill="#B71C3A"/>
        <circle cx="162" cy="16" r="5" fill="#B71C3A"/>
        <rect x="48" y="40" width="144" height="98" rx="16" fill="#B71C3A"/>
        <rect x="60" y="52" width="96" height="74" rx="10" fill="#FFF7E8"/>
        <rect x="66" y="58" width="21" height="62" fill="#FFD65A"/>
        <rect x="87" y="58" width="21" height="62" fill="#0F6A4A"/>
        <rect x="108" y="58" width="21" height="62" fill="#1B5583"/>
        <rect x="129" y="58" width="21" height="62" fill="#B71C3A"/>
        <circle cx="174" cy="68" r="8" fill="#FFD65A"/>
        <circle cx="174" cy="92" r="8" fill="#FFF7E8"/>
        <rect x="166" y="110" width="16" height="4" rx="2" fill="#FFF7E8"/>
        <rect x="166" y="118" width="16" height="4" rx="2" fill="#FFF7E8"/>
      </svg>`
    },
    plane_paris: {
      caption: 'Viaje navideño',
      svg: `<svg viewBox="0 0 240 160" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="240" height="160" rx="18" fill="#0B5138"/>
        <path d="M168 30 L176 80 L194 134 H176 L172 114 H164 L160 134 H142 L160 80 Z" fill="#FFD65A"/>
        <line x1="154" y1="92" x2="182" y2="92" stroke="#0B5138" stroke-width="4"/>
        <g class="art-float">
          <path d="M32 76 L92 64 L126 42 L138 46 L112 68 L134 74 L124 84 L96 82 L68 106 L56 102 L72 80 L38 84 Z" fill="#FFF7E8"/>
          <circle cx="96" cy="70" r="4" fill="#B71C3A"/>
        </g>
        <path d="M26 112 Q82 96 134 114" stroke="#FFD65A" stroke-width="3" stroke-dasharray="6 6"/>
        <circle class="art-twinkle" cx="56" cy="34" r="4" fill="#FFF7E8"/>
        <circle class="art-twinkle" cx="206" cy="46" r="5" fill="#FFF7E8"/>
      </svg>`
    },
    speech_facts: {
      caption: 'Frases y expresiones',
      svg: `<svg viewBox="0 0 240 160" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="240" height="160" rx="18" fill="#0B5138"/>
        <g class="art-float">
          <rect x="34" y="28" width="118" height="66" rx="18" fill="#FFF7E8"/>
          <polygon points="62,94 84,94 56,114" fill="#FFF7E8"/>
          <rect x="52" y="48" width="66" height="8" rx="4" fill="#0F6A4A"/>
          <rect x="52" y="64" width="46" height="8" rx="4" fill="#B71C3A"/>
          <rect x="104" y="64" width="102" height="60" rx="18" fill="#FFD65A"/>
          <polygon points="178,124 156,124 188,142" fill="#FFD65A"/>
          <text x="155" y="105" text-anchor="middle" font-family="sans-serif" font-size="30" font-weight="900" fill="#0B4F37">¡100%!</text>
        </g>
      </svg>`
    },
    rotary_phone: {
      caption: 'Teléfono de disco',
      svg: `<svg viewBox="0 0 240 160" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="240" height="160" rx="18" fill="#0B5138"/>
        <g class="art-float">
          <path d="M56 54 C56 32 184 32 184 54 C184 68 166 72 158 64 L154 54 H86 L82 64 C74 72 56 68 56 54 Z" fill="#B71C3A"/>
          <path d="M74 66 H166 L182 128 C184 134 178 138 172 138 H68 C62 138 56 134 58 128 L74 66 Z" fill="#B71C3A"/>
          <circle cx="120" cy="100" r="28" fill="#FFF7E8"/>
          <circle cx="120" cy="100" r="12" fill="#FFD65A"/>
          <circle cx="120" cy="80" r="4" fill="#0B5138"/>
          <circle cx="136" cy="88" r="4" fill="#0B5138"/>
          <circle cx="138" cy="106" r="4" fill="#0B5138"/>
          <circle cx="126" cy="118" r="4" fill="#0B5138"/>
          <circle cx="106" cy="116" r="4" fill="#0B5138"/>
          <circle cx="101" cy="98" r="4" fill="#0B5138"/>
        </g>
      </svg>`
    },
    posada_candles: {
      caption: 'Velas de posada',
      svg: `<svg viewBox="0 0 240 160" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="240" height="160" rx="18" fill="#0B5138"/>
        <polygon class="art-twinkle" points="120,12 126,28 142,32 126,36 120,52 114,36 98,32 114,28" fill="#FFD65A"/>
        <rect x="64" y="82" width="22" height="58" rx="4" fill="#FFF7E8"/>
        <path class="art-float" d="M75 56 C83 68 82 78 75 80 C68 78 67 68 75 56 Z" fill="#FFD65A"/>
        <rect x="109" y="68" width="22" height="72" rx="4" fill="#B71C3A"/>
        <path class="art-float" d="M120 42 C128 54 127 64 120 66 C113 64 112 54 120 42 Z" fill="#FFD65A"/>
        <rect x="154" y="82" width="22" height="58" rx="4" fill="#FFF7E8"/>
        <path class="art-float" d="M165 56 C173 68 172 78 165 80 C158 78 157 68 165 56 Z" fill="#FFD65A"/>
      </svg>`
    },
    video_phone: {
      caption: 'Redes y celular',
      svg: `<svg viewBox="0 0 240 160" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="240" height="160" rx="18" fill="#0B5138"/>
        <g class="art-float">
          <rect x="82" y="18" width="76" height="124" rx="16" fill="#FFF7E8"/>
          <rect x="90" y="30" width="60" height="96" rx="8" fill="#1B5583"/>
          <circle cx="120" cy="76" r="20" fill="#B71C3A"/>
          <polygon points="114,66 132,76 114,86" fill="#FFF7E8"/>
          <circle cx="120" cy="134" r="4" fill="#0B5138"/>
        </g>
        <rect x="34" y="42" width="38" height="24" rx="12" fill="#FFD65A"/>
        <rect x="168" y="92" width="40" height="24" rx="12" fill="#B71C3A"/>
        <circle class="art-twinkle" cx="188" cy="40" r="5" fill="#FFD65A"/>
      </svg>`
    },
    vinyl_mic: {
      caption: 'Música y karaoke',
      svg: `<svg viewBox="0 0 240 160" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="240" height="160" rx="18" fill="#0B5138"/>
        <g class="art-spin" style="transform-origin:94px 82px">
          <circle cx="94" cy="82" r="52" fill="#073927"/>
          <circle cx="94" cy="82" r="40" stroke="#FFF7E8" stroke-opacity="0.22" stroke-width="2"/>
          <circle cx="94" cy="82" r="28" stroke="#FFF7E8" stroke-opacity="0.22" stroke-width="2"/>
          <circle cx="94" cy="82" r="18" fill="#B71C3A"/>
          <circle cx="94" cy="82" r="5" fill="#FFD65A"/>
        </g>
        <g class="art-float">
          <circle cx="174" cy="52" r="18" fill="#FFD65A"/>
          <rect x="166" y="68" width="16" height="58" rx="6" fill="#FFF7E8"/>
          <line x1="162" y1="52" x2="186" y2="52" stroke="#0B4F37" stroke-width="3"/>
        </g>
      </svg>`
    },
    wave_shrimp: {
      caption: 'Refrán popular',
      svg: `<svg viewBox="0 0 240 160" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="240" height="160" rx="18" fill="#0B5138"/>
        <g class="art-float">
          <path d="M96 42 C130 34 156 54 152 80 C148 100 124 108 106 98 C122 92 128 76 116 66 C106 58 92 64 88 74 C80 60 84 46 96 42 Z" fill="#B71C3A"/>
          <circle cx="102" cy="54" r="4" fill="#FFF7E8"/>
        </g>
        <path d="M22 114 Q52 98 82 114 T142 114 T202 114 T230 114" stroke="#FFD65A" stroke-width="7" stroke-linecap="round"/>
        <path d="M16 134 Q46 118 76 134 T136 134 T196 134 T230 134" stroke="#FFF7E8" stroke-width="6" stroke-linecap="round" opacity="0.85"/>
      </svg>`
    },
    kpop_stage: {
      caption: 'Escenario pop',
      svg: `<svg viewBox="0 0 240 160" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="240" height="160" rx="18" fill="#0B5138"/>
        <polygon points="40,0 92,160 12,160" fill="#FFD65A" opacity="0.22"/>
        <polygon points="200,0 228,160 148,160" fill="#B71C3A" opacity="0.32"/>
        <g class="art-float">
          <path d="M120 126 C120 126 70 94 70 62 C70 44 84 32 100 32 C110 32 117 38 120 45 C123 38 130 32 140 32 C156 32 170 44 170 62 C170 94 120 126 120 126 Z" fill="#B71C3A"/>
          <polygon points="120,52 126,68 142,68 129,78 134,94 120,84 106,94 111,78 98,68 114,68" fill="#FFD65A"/>
        </g>
      </svg>`
    },
    film_camera: {
      caption: 'Foto y recuerdos',
      svg: `<svg viewBox="0 0 240 160" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="240" height="160" rx="18" fill="#0B5138"/>
        <g class="art-float">
          <rect x="46" y="48" width="148" height="88" rx="16" fill="#FFF7E8"/>
          <rect x="82" y="34" width="46" height="18" rx="6" fill="#B71C3A"/>
          <circle cx="120" cy="92" r="30" fill="#0F6A4A"/>
          <circle cx="120" cy="92" r="20" fill="#1B5583"/>
          <circle cx="120" cy="92" r="9" fill="#FFD65A"/>
          <rect x="156" y="60" width="22" height="12" rx="4" fill="#FFD65A"/>
        </g>
        <polygon class="art-twinkle" points="196,24 200,34 210,38 200,42 196,52 192,42 182,38 192,34" fill="#FFD65A"/>
      </svg>`
    },
    poinsettia: {
      caption: 'Flor de Nochebuena',
      svg: `<svg viewBox="0 0 240 160" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="240" height="160" rx="18" fill="#0B5138"/>
        <g class="art-float">
          <ellipse cx="120" cy="80" rx="66" ry="18" transform="rotate(30 120 80)" fill="#0F6A4A"/>
          <ellipse cx="120" cy="80" rx="66" ry="18" transform="rotate(-30 120 80)" fill="#0F6A4A"/>
          <ellipse cx="120" cy="80" rx="60" ry="18" fill="#B71C3A"/>
          <ellipse cx="120" cy="80" rx="60" ry="18" transform="rotate(60 120 80)" fill="#B71C3A"/>
          <ellipse cx="120" cy="80" rx="60" ry="18" transform="rotate(120 120 80)" fill="#B71C3A"/>
          <circle cx="120" cy="80" r="14" fill="#FFD65A"/>
          <circle cx="114" cy="76" r="3" fill="#FFF7E8"/>
          <circle cx="126" cy="76" r="3" fill="#FFF7E8"/>
          <circle cx="120" cy="86" r="3" fill="#FFF7E8"/>
        </g>
      </svg>`
    },
    soccer_cup: {
      caption: 'Fútbol y Mundial',
      svg: `<svg viewBox="0 0 240 160" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="240" height="160" rx="18" fill="#0B5138"/>
        <circle cx="120" cy="80" r="56" stroke="#FFF7E8" stroke-opacity="0.2" stroke-width="3"/>
        <line x1="120" y1="16" x2="120" y2="144" stroke="#FFF7E8" stroke-opacity="0.2" stroke-width="3"/>
        <g class="art-float">
          <circle cx="88" cy="86" r="34" fill="#FFF7E8"/>
          <polygon points="88,68 100,77 95,92 81,92 76,77" fill="#0B4F37"/>
          <line x1="88" y1="68" x2="88" y2="52" stroke="#0B4F37" stroke-width="3"/>
          <line x1="100" y1="77" x2="118" y2="72" stroke="#0B4F37" stroke-width="3"/>
          <line x1="76" y1="77" x2="58" y2="72" stroke="#0B4F37" stroke-width="3"/>
          <line x1="95" y1="92" x2="108" y2="110" stroke="#0B4F37" stroke-width="3"/>
          <line x1="81" y1="92" x2="68" y2="110" stroke="#0B4F37" stroke-width="3"/>
          <path d="M144 42 H192 V64 C192 80 182 90 168 90 C154 90 144 80 144 64 V42 Z" fill="#FFD65A"/>
          <rect x="163" y="90" width="10" height="24" fill="#FFD65A"/>
          <rect x="148" y="114" width="40" height="12" rx="4" fill="#B71C3A"/>
        </g>
      </svg>`
    },
    boxing_gloves: {
      caption: 'Boxeo de campeonato',
      svg: `<svg viewBox="0 0 240 160" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="240" height="160" rx="18" fill="#0B5138"/>
        <g class="art-float">
          <rect x="48" y="42" width="60" height="62" rx="26" fill="#B71C3A"/>
          <rect x="92" y="64" width="22" height="28" rx="11" fill="#B71C3A"/>
          <rect x="56" y="100" width="44" height="24" rx="6" fill="#FFF7E8"/>
          <rect x="132" y="42" width="60" height="62" rx="26" fill="#B71C3A"/>
          <rect x="126" y="64" width="22" height="28" rx="11" fill="#B71C3A"/>
          <rect x="140" y="100" width="44" height="24" rx="6" fill="#FFF7E8"/>
        </g>
        <polygon class="art-twinkle" points="120,16 125,30 140,30 128,39 132,53 120,44 108,53 112,39 100,30 115,30" fill="#FFD65A"/>
      </svg>`
    },
    baseball: {
      caption: 'Béisbol y Serie Mundial',
      svg: `<svg viewBox="0 0 240 160" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="240" height="160" rx="18" fill="#0B5138"/>
        <rect x="54" y="72" width="136" height="16" rx="8" transform="rotate(-32 120 80)" fill="#FFD65A"/>
        <g class="art-float">
          <circle cx="122" cy="82" r="38" fill="#FFF7E8"/>
          <path d="M98 54 C112 70 112 94 98 110" stroke="#B71C3A" stroke-width="4" stroke-dasharray="6 5" stroke-linecap="round"/>
          <path d="M146 54 C132 70 132 94 146 110" stroke="#B71C3A" stroke-width="4" stroke-dasharray="6 5" stroke-linecap="round"/>
        </g>
      </svg>`
    },
    f1_car: {
      caption: 'Velocidad y Fórmula 1',
      svg: `<svg viewBox="0 0 240 160" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="240" height="160" rx="18" fill="#0B5138"/>
        <line x1="20" y1="126" x2="220" y2="126" stroke="#FFF7E8" stroke-width="4" stroke-dasharray="14 10"/>
        <g class="art-float">
          <path d="M36 96 L74 72 H134 L168 88 L204 94 V108 H36 Z" fill="#B71C3A"/>
          <rect x="34" y="70" width="16" height="28" rx="4" fill="#FFD65A"/>
          <rect x="92" y="64" width="32" height="16" rx="8" fill="#FFF7E8"/>
          <circle cx="76" cy="108" r="18" fill="#073927"/>
          <circle cx="76" cy="108" r="8" fill="#FFD65A"/>
          <circle cx="172" cy="108" r="18" fill="#073927"/>
          <circle cx="172" cy="108" r="8" fill="#FFD65A"/>
        </g>
        <line x1="34" y1="44" x2="88" y2="44" stroke="#FFD65A" stroke-width="4" stroke-linecap="round"/>
        <line x1="56" y1="56" x2="96" y2="56" stroke="#FFF7E8" stroke-width="3" stroke-linecap="round"/>
      </svg>`
    },
    golf_flag: {
      caption: 'Golf profesional',
      svg: `<svg viewBox="0 0 240 160" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="240" height="160" rx="18" fill="#0B5138"/>
        <ellipse cx="120" cy="128" rx="86" ry="20" fill="#137E58"/>
        <ellipse cx="144" cy="124" rx="12" ry="5" fill="#073927"/>
        <line x1="144" y1="124" x2="144" y2="30" stroke="#FFF7E8" stroke-width="4" stroke-linecap="round"/>
        <polygon class="art-float" points="144,32 198,48 144,64" fill="#B71C3A"/>
        <path d="M46 112 Q86 38 132 114" stroke="#FFD65A" stroke-width="3" stroke-dasharray="6 6"/>
        <circle cx="52" cy="114" r="10" fill="#FFF7E8"/>
      </svg>`
    },
    vhs_tape: {
      caption: 'Cine y VHS clásico',
      svg: `<svg viewBox="0 0 240 160" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="240" height="160" rx="18" fill="#0B5138"/>
        <g class="art-float">
          <rect x="52" y="54" width="136" height="82" rx="10" fill="#FFF7E8"/>
          <rect x="52" y="34" width="136" height="24" rx="6" fill="#B71C3A"/>
          <polygon points="72,34 88,34 78,58 62,58" fill="#FFF7E8"/>
          <polygon points="108,34 124,34 114,58 98,58" fill="#FFF7E8"/>
          <polygon points="144,34 160,34 150,58 134,58" fill="#FFF7E8"/>
          <circle cx="120" cy="96" r="22" fill="#FFD65A"/>
          <polygon points="114,86 132,96 114,106" fill="#0B4F37"/>
        </g>
      </svg>`
    },
    gamepad: {
      caption: 'Videojuegos en línea',
      svg: `<svg viewBox="0 0 240 160" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="240" height="160" rx="18" fill="#0B5138"/>
        <g class="art-float">
          <rect x="44" y="48" width="152" height="68" rx="34" fill="#FFF7E8"/>
          <rect x="76" y="70" width="10" height="26" rx="3" fill="#0B4F37"/>
          <rect x="68" y="78" width="26" height="10" rx="3" fill="#0B4F37"/>
          <circle cx="156" cy="72" r="7" fill="#B71C3A"/>
          <circle cx="172" cy="84" r="7" fill="#FFD65A"/>
          <circle cx="156" cy="96" r="7" fill="#0F6A4A"/>
          <circle cx="140" cy="84" r="7" fill="#1B5583"/>
        </g>
        <text x="120" y="34" text-anchor="middle" font-family="sans-serif" font-size="18" font-weight="900" fill="#FFD65A">★ GG ★</text>
      </svg>`
    },
    rosca_reyes: {
      caption: 'Rosca de Reyes',
      svg: `<svg viewBox="0 0 240 160" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="240" height="160" rx="18" fill="#0B5138"/>
        <g class="art-float">
          <ellipse cx="120" cy="90" rx="76" ry="44" fill="#E8A23B"/>
          <ellipse cx="120" cy="90" rx="34" ry="18" fill="#0B5138"/>
          <rect x="66" y="66" width="18" height="10" rx="4" transform="rotate(-24 66 66)" fill="#B71C3A"/>
          <rect x="156" y="62" width="18" height="10" rx="4" transform="rotate(24 156 62)" fill="#0F6A4A"/>
          <rect x="110" y="114" width="20" height="12" rx="4" fill="#FFF7E8"/>
          <rect x="110" y="48" width="20" height="12" rx="4" fill="#FFF7E8"/>
          <polygon points="104,40 112,24 120,36 128,24 136,40" fill="#FFD65A"/>
        </g>
      </svg>`
    },
    smart_speaker: {
      caption: 'Asistente de voz',
      svg: `<svg viewBox="0 0 240 160" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="240" height="160" rx="18" fill="#0B5138"/>
        <circle class="art-twinkle" cx="120" cy="80" r="64" stroke="#FFD65A" stroke-opacity="0.35" stroke-width="3"/>
        <circle class="art-twinkle" cx="120" cy="80" r="48" stroke="#FFF7E8" stroke-opacity="0.45" stroke-width="3"/>
        <g class="art-float">
          <rect x="86" y="42" width="68" height="86" rx="18" fill="#1B5583"/>
          <ellipse cx="120" cy="48" rx="34" ry="10" fill="#FFD65A"/>
          <circle cx="120" cy="48" r="18" fill="#0B5138"/>
          <circle cx="120" cy="48" r="8" fill="#FFF7E8"/>
        </g>
      </svg>`
    },
    feast_table: {
      caption: 'Cena de Nochebuena',
      svg: `<svg viewBox="0 0 240 160" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="240" height="160" rx="18" fill="#0B5138"/>
        <g class="art-float">
          <path d="M56 108 C56 68 84 44 120 44 C156 44 184 68 184 108 Z" fill="#FFF7E8"/>
          <circle cx="120" cy="36" r="10" fill="#FFD65A"/>
          <rect x="42" y="108" width="156" height="16" rx="8" fill="#B71C3A"/>
          <path d="M90 88 Q120 70 150 88" stroke="#FFD65A" stroke-width="5" stroke-linecap="round"/>
        </g>
        <polygon class="art-twinkle" points="48,40 51,48 59,51 51,54 48,62 45,54 37,51 45,48" fill="#FFD65A"/>
        <polygon class="art-twinkle" points="196,46 199,54 207,57 199,60 196,68 193,60 185,57 193,54" fill="#FFD65A"/>
      </svg>`
    },
    gifts_socks: {
      caption: 'Intercambio y regalos',
      svg: `<svg viewBox="0 0 240 160" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="240" height="160" rx="18" fill="#0B5138"/>
        <g class="art-float">
          <rect x="48" y="62" width="76" height="72" rx="8" fill="#B71C3A"/>
          <rect x="80" y="62" width="12" height="72" fill="#FFD65A"/>
          <rect x="48" y="92" width="76" height="12" fill="#FFD65A"/>
          <path d="M86 62 C74 40 56 48 66 62 M86 62 C98 40 116 48 106 62" stroke="#FFD65A" stroke-width="5" stroke-linecap="round"/>
          <path d="M150 48 H186 V96 C186 112 174 122 158 122 H144 C132 122 126 112 126 102 C126 92 134 86 146 86 H150 V48 Z" fill="#FFF7E8"/>
          <rect x="144" y="34" width="48" height="18" rx="6" fill="#FFD65A"/>
          <circle cx="168" cy="76" r="5" fill="#B71C3A"/>
          <circle cx="152" cy="104" r="5" fill="#0F6A4A"/>
        </g>
      </svg>`
    },
    cozy_cabin: {
      caption: 'Descanso y viajes',
      svg: `<svg viewBox="0 0 240 160" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="240" height="160" rx="18" fill="#0B5138"/>
        <polygon points="44,132 120,38 196,132" fill="#0F6A4A"/>
        <polygon points="120,38 96,68 112,62 120,72 130,62 144,68" fill="#FFF7E8"/>
        <g class="art-float">
          <rect x="86" y="88" width="68" height="44" rx="4" fill="#B71C3A"/>
          <polygon points="76,92 120,58 164,92" fill="#FFF7E8"/>
          <rect x="110" y="102" width="20" height="30" rx="3" fill="#FFD65A"/>
        </g>
        <circle class="art-twinkle" cx="56" cy="36" r="5" fill="#FFD65A"/>
        <circle class="art-twinkle" cx="186" cy="40" r="4" fill="#FFF7E8"/>
      </svg>`
    },
    family_heart: {
      caption: 'Familia reunida',
      svg: `<svg viewBox="0 0 240 160" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="240" height="160" rx="18" fill="#0B5138"/>
        <circle cx="120" cy="82" r="54" stroke="#0F6A4A" stroke-width="16"/>
        <circle cx="120" cy="82" r="54" stroke="#FFD65A" stroke-width="3" stroke-dasharray="10 10"/>
        <g class="art-float">
          <path d="M120 112 C120 112 84 88 84 66 C84 54 94 46 105 46 C112 46 118 50 120 56 C122 50 128 46 135 46 C146 46 156 54 156 66 C156 88 120 112 120 112 Z" fill="#B71C3A"/>
          <polygon points="120,66 123,74 132,74 125,79 128,88 120,83 112,88 115,79 108,74 117,74" fill="#FFD65A"/>
        </g>
      </svg>`
    },
    newyear_grapes: {
      caption: 'Año Nuevo y propósitos',
      svg: `<svg viewBox="0 0 240 160" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="240" height="160" rx="18" fill="#0B5138"/>
        <circle cx="92" cy="84" r="44" fill="#FFF7E8" stroke="#FFD65A" stroke-width="6"/>
        <line x1="92" y1="84" x2="92" y2="54" stroke="#B71C3A" stroke-width="5" stroke-linecap="round"/>
        <line x1="92" y1="84" x2="112" y2="84" stroke="#0B4F37" stroke-width="5" stroke-linecap="round"/>
        <circle cx="92" cy="84" r="5" fill="#0B4F37"/>
        <g class="art-float">
          <circle cx="164" cy="64" r="10" fill="#FFD65A"/>
          <circle cx="182" cy="64" r="10" fill="#FFD65A"/>
          <circle cx="173" cy="80" r="10" fill="#B71C3A"/>
          <circle cx="155" cy="80" r="10" fill="#FFD65A"/>
          <circle cx="191" cy="80" r="10" fill="#FFD65A"/>
          <circle cx="164" cy="96" r="10" fill="#FFD65A"/>
          <circle cx="182" cy="96" r="10" fill="#B71C3A"/>
          <circle cx="173" cy="112" r="10" fill="#FFD65A"/>
        </g>
      </svg>`
    },
    stadium_active: {
      caption: 'Deporte en familia',
      svg: `<svg viewBox="0 0 240 160" fill="none" xmlns="http://www.w3.org/2000/svg">
        <rect width="240" height="160" rx="18" fill="#0B5138"/>
        <g class="art-float">
          <circle cx="88" cy="82" r="36" fill="#E87A1E"/>
          <line x1="52" y1="82" x2="124" y2="82" stroke="#0B4F37" stroke-width="3.5"/>
          <line x1="88" y1="46" x2="88" y2="118" stroke="#0B4F37" stroke-width="3.5"/>
          <path d="M64 56 C76 72 76 92 64 108" stroke="#0B4F37" stroke-width="3.5"/>
          <path d="M112 56 C100 72 100 92 112 108" stroke="#0B4F37" stroke-width="3.5"/>
          <line x1="150" y1="34" x2="150" y2="128" stroke="#FFF7E8" stroke-width="5" stroke-linecap="round"/>
          <polygon points="150,36 206,58 150,80" fill="#B71C3A"/>
          <polygon points="164,50 168,58 176,58 170,63 172,71 164,66 156,71 158,63 152,58 160,58" fill="#FFD65A"/>
        </g>
      </svg>`
    }
  };

  // Explicit 1-to-1 mapping for all 66 questions
  const QUESTION_MAP = {
    'gen-01': 'pinata',
    'gen-02': 'cassette',
    'gen-03': 'briefcase',
    'gen-04': 'cricket_music',
    'gen-05': 'ponche',
    'gen-06': 'minecraft',
    'gen-07': 'retro_tv',
    'gen-08': 'plane_paris',
    'gen-09': 'speech_facts',
    'gen-10': 'rotary_phone',
    'gen-11': 'posada_candles',
    'gen-12': 'video_phone',
    'gen-13': 'vinyl_mic',
    'gen-14': 'wave_shrimp',
    'gen-15': 'kpop_stage',
    'gen-16': 'film_camera',
    'gen-17': 'poinsettia',
    'gen-18': 'posada_candles',
    'gen-19': 'soccer_cup',
    'gen-20': 'boxing_gloves',
    'gen-21': 'baseball',
    'gen-22': 'soccer_cup',
    'gen-23': 'f1_car',
    'gen-24': 'boxing_gloves',
    'gen-25': 'soccer_cup',
    'gen-26': 'golf_flag',
    'gen-27': 'retro_tv',
    'gen-28': 'vhs_tape',
    'gen-29': 'video_phone',
    'gen-30': 'gamepad',
    'gen-31': 'ponche',
    'gen-32': 'rosca_reyes',
    'gen-33': 'vinyl_mic',
    'gen-34': 'smart_speaker',
    'gen-35': 'rosca_reyes',
    'gen-36': 'vhs_tape',
    'gen-37': 'video_phone',
    'gen-38': 'stadium_active',
    'gen-39': 'feast_table',
    'gen-40': 'vinyl_mic',
    'gen-41': 'gamepad',
    'gen-42': 'soccer_cup',
    'gen-43': 'posada_candles',
    'gen-44': 'rotary_phone',
    'gen-45': 'speech_facts',
    'gen-46': 'stadium_active',
    'gen-47': 'cricket_music',
    'gen-48': 'cassette',
    'gen-49': 'kpop_stage',
    'gen-50': 'stadium_active',
    'gen-51': 'poinsettia',
    'gen-52': 'smart_speaker',

    'con-01': 'feast_table',
    'con-02': 'film_camera',
    'con-03': 'feast_table',
    'con-04': 'gifts_socks',
    'con-05': 'vinyl_mic',
    'con-06': 'cozy_cabin',
    'con-07': 'pinata',
    'con-08': 'speech_facts',
    'con-09': 'cozy_cabin',
    'con-10': 'video_phone',
    'con-11': 'gifts_socks',
    'con-12': 'feast_table',
    'con-13': 'feast_table',
    'con-14': 'feast_table',
    'con-15': 'gifts_socks',
    'con-16': 'vinyl_mic',
    'con-17': 'family_heart',
    'con-18': 'newyear_grapes',
    'con-19': 'soccer_cup',
    'con-20': 'stadium_active',
    'con-21': 'soccer_cup',
    'con-22': 'stadium_active',
    'con-23': 'soccer_cup',
    'con-24': 'stadium_active',
    'con-25': 'ponche',
    'con-26': 'vhs_tape',
    'con-27': 'newyear_grapes',
    'con-28': 'family_heart',
    'con-29': 'cozy_cabin',
    'con-30': 'feast_table',
    'con-31': 'video_phone',
    'con-32': 'pinata',
    'con-33': 'poinsettia',
    'con-34': 'speech_facts',
    'con-35': 'gifts_socks',
    'con-36': 'feast_table',
    'con-37': 'soccer_cup',
    'con-38': 'cozy_cabin',
    'con-39': 'cricket_music',
    'con-40': 'gifts_socks',
    'con-41': 'stadium_active',
    'con-42': 'pinata',
    'con-43': 'vhs_tape',
    'con-44': 'newyear_grapes',
    'con-45': 'stadium_active',
    'con-46': 'feast_table',
    'con-47': 'film_camera',
    'con-48': 'family_heart'
  };

  function getForQuestion(questionObj) {
    const qid = questionObj && questionObj.id ? String(questionObj.id) : '';
    const key = QUESTION_MAP[qid] || (questionObj && questionObj.era === 'deportes' ? 'soccer_cup' : 'feast_table');
    return SCENES[key] || SCENES.feast_table;
  }

  window.QuestionArt = { SCENES, QUESTION_MAP, getForQuestion };
})();
