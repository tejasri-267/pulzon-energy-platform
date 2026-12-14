import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.resolve(__dirname, '../public');
const cansDir = path.join(publicDir, 'cans');
const galleryDir = path.join(publicDir, 'gallery');

fs.mkdirSync(cansDir, { recursive: true });
fs.mkdirSync(galleryDir, { recursive: true });

const flavours = [
  {
    id: 'berry-blast',
    name: 'BERRY BLAST',
    sub: 'WILD BLUEBERRY &amp; ACAI',
    badgeBg: '#F3E8FF',
    grad1: '#8B5CF6',
    grad2: '#38BDF8',
    grad3: '#7C3AED',
    caffeine: '160MG',
    aura1: '#EDE9FE',
    aura2: '#E0F2FE',
    fruitType: 'berry'
  },
  {
    id: 'tropical-thunder',
    name: 'TROPICAL THUNDER',
    sub: 'MANGO &amp; PASSIONFRUIT',
    badgeBg: '#FEF9C3',
    grad1: '#FBBF24',
    grad2: '#FB923C',
    grad3: '#F59E0B',
    caffeine: '160MG',
    aura1: '#FEF3C7',
    aura2: '#FFEDD5',
    fruitType: 'tropical'
  },
  {
    id: 'watermelon-rush',
    name: 'WATERMELON RUSH',
    sub: 'WATERMELON &amp; SAGE',
    badgeBg: '#FCE7F3',
    grad1: '#FB7185',
    grad2: '#6EE7B7',
    grad3: '#F43F5E',
    caffeine: '160MG',
    aura1: '#FFE4E6',
    aura2: '#D1FAE5',
    fruitType: 'watermelon'
  },
  {
    id: 'guava-storm',
    name: 'GUAVA STORM',
    sub: 'PINK GUAVA &amp; BOTANICALS',
    badgeBg: '#FDF2F8',
    grad1: '#EC4899',
    grad2: '#15803D',
    grad3: '#DB2777',
    caffeine: '140MG',
    aura1: '#FCE7F3',
    aura2: '#DCFCE7',
    fruitType: 'guava'
  },
  {
    id: 'citrus-voltage',
    name: 'CITRUS VOLTAGE',
    sub: 'MEYER LEMON &amp; KEY LIME',
    badgeBg: '#FEFCE8',
    grad1: '#EAB308',
    grad2: '#84CC16',
    grad3: '#CA8A04',
    caffeine: '160MG',
    aura1: '#FEF9C3',
    aura2: '#ECFCCB',
    fruitType: 'citrus'
  },
  {
    id: 'pulzon-original',
    name: 'PULZON ORIGINAL',
    sub: 'SIGNATURE VELOCITY FORMULA',
    badgeBg: '#F0FDF4',
    grad1: '#0F172A',
    grad2: '#1E293B',
    grad3: '#090D16',
    caffeine: '180MG',
    aura1: '#E2E8F0',
    aura2: '#ECFCCB',
    fruitType: 'original'
  }
];

function canDefs(f, suffix) {
  return `
    <linearGradient id="alumSheen-${f.id}-${suffix}" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#64748B" stop-opacity="0.7" />
      <stop offset="14%" stop-color="#E2E8F0" stop-opacity="0.85" />
      <stop offset="28%" stop-color="#FFFFFF" stop-opacity="0.92" />
      <stop offset="44%" stop-color="#94A3B8" stop-opacity="0.25" />
      <stop offset="72%" stop-color="#475569" stop-opacity="0.18" />
      <stop offset="90%" stop-color="#CBD5E1" stop-opacity="0.65" />
      <stop offset="100%" stop-color="#334155" stop-opacity="0.8" />
    </linearGradient>
    <linearGradient id="canBodyGrad-${f.id}-${suffix}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${f.grad1}" />
      <stop offset="55%" stop-color="${f.grad2}" />
      <stop offset="100%" stop-color="${f.grad3}" />
    </linearGradient>
    <linearGradient id="rimGrad-${f.id}-${suffix}" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#64748B"/>
      <stop offset="25%" stop-color="#E2E8F0"/>
      <stop offset="45%" stop-color="#FFFFFF"/>
      <stop offset="72%" stop-color="#94A3B8"/>
      <stop offset="100%" stop-color="#475569"/>
    </linearGradient>
    <filter id="canShadow-${f.id}-${suffix}" x="-20%" y="-10%" width="140%" height="130%">
      <feDropShadow dx="0" dy="16" stdDeviation="14" flood-color="#0F172A" flood-opacity="0.14" />
      <feDropShadow dx="0" dy="4" stdDeviation="4" flood-color="#0F172A" flood-opacity="0.08" />
    </filter>`;
}

function renderCanGroup(f, suffix, includeShadow = true) {
  return `
  <g ${includeShadow ? `filter="url(#canShadow-${f.id}-${suffix})"` : ''}>
    <!-- Top lid rim & tab -->
    <path d="M125 56 C125 48 135 44 200 44 C265 44 275 48 275 56 L272 65 C272 68 260 72 200 72 C140 72 128 68 128 65 Z" fill="url(#rimGrad-${f.id}-${suffix})" />
    <ellipse cx="200" cy="56" rx="68" ry="10" fill="#94A3B8" />
    <ellipse cx="200" cy="55" rx="64" ry="8" fill="#E2E8F0" />
    <path d="M194 50 L206 50 L208 59 L192 59 Z" fill="#64748B" />
    <circle cx="200" cy="55" r="2.5" fill="#CBD5E1" />

    <!-- Shoulder taper -->
    <path d="M125 56 L112 88 L288 88 L275 56 Z" fill="url(#rimGrad-${f.id}-${suffix})" />

    <!-- Main cylindrical body -->
    <rect x="112" y="88" width="176" height="360" rx="3" fill="url(#canBodyGrad-${f.id}-${suffix})" />
    <rect x="112" y="88" width="176" height="360" rx="3" fill="url(#alumSheen-${f.id}-${suffix})" opacity="0.45" />

    <!-- Bottom chime -->
    <path d="M112 448 L124 472 C124 476 136 480 200 480 C264 480 276 476 276 472 L288 448 Z" fill="url(#rimGrad-${f.id}-${suffix})" />
    <ellipse cx="200" cy="472" rx="72" ry="7" fill="#64748B" />

    <!-- PULZON Hexagon & Lightning Crest -->
    <g transform="translate(200, 154)">
      <polygon points="0,-35 29,-17.5 29,17.5 0,35 -29,17.5 -29,-17.5" fill="rgba(15,23,42,0.45)" stroke="#84CC16" stroke-width="2.5" />
      <polygon points="0,-32 26,-16 26,16 0,32 -26,16 -26,-16" fill="none" stroke="#38BDF8" stroke-width="1.1" opacity="0.85" />
      <path d="M-12 -17 L8 -17 C14 -17 18 -13 18 -6.5 C18 0 14 4 8 4 L-5 4 L-5 17 L-12 17 Z M-5 -11 L-5 -2 L6 -2 C9 -2 11 -3.5 11 -6.5 C11 -9 9 -11 6 -11 Z" fill="#F8FAFC" />
      <polygon points="1,-21 -7,3 2,3 -3,23 11,-1 2,-1" fill="#84CC16" />
    </g>

    <!-- Brand Wordmark -->
    <text x="200" y="218" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="27" fill="#FFFFFF" text-anchor="middle" letter-spacing="3">PULZON</text>

    <!-- Slogan Banner -->
    <rect x="134" y="228" width="132" height="16" rx="3" fill="#0F172A" opacity="0.82" />
    <text x="200" y="239" font-family="Arial, sans-serif" font-weight="700" font-size="7.5" fill="#84CC16" text-anchor="middle" letter-spacing="1.4">FUEL BEYOND LIMITS</text>
    <line x1="146" y1="248" x2="254" y2="248" stroke="#38BDF8" stroke-width="1.5" stroke-linecap="round" />

    <!-- Flavour Pill -->
    <g transform="translate(200, 276)">
      <rect x="-70" y="-12" width="140" height="24" rx="12" fill="${f.badgeBg}" opacity="0.95" />
      <text x="0" y="3.5" font-family="Arial Black, Arial, sans-serif" font-weight="800" font-size="9.5" fill="#0F172A" text-anchor="middle" letter-spacing="0.8">${f.name}</text>
    </g>

    <!-- Sub-flavour -->
    <text x="200" y="308" font-family="Arial, sans-serif" font-weight="700" font-size="7.5" fill="#FFFFFF" text-anchor="middle" opacity="0.95" letter-spacing="0.6">${f.sub}</text>

    <!-- Well-spaced Spec Pills -->
    <g transform="translate(200, 336)">
      <rect x="-74" y="0" width="48" height="17" rx="8.5" fill="#0F172A" opacity="0.45" />
      <text x="-50" y="11" font-family="Arial, sans-serif" font-size="5.6" font-weight="700" fill="#FFFFFF" text-anchor="middle">0G SUGAR</text>

      <rect x="-22" y="0" width="44" height="17" rx="8.5" fill="#0F172A" opacity="0.6" stroke="#84CC16" stroke-width="0.9" />
      <text x="0" y="11" font-family="Arial, sans-serif" font-size="6.4" font-weight="800" fill="#84CC16" text-anchor="middle">${f.caffeine}</text>

      <rect x="26" y="0" width="48" height="17" rx="8.5" fill="#0F172A" opacity="0.45" />
      <text x="50" y="11" font-family="Arial, sans-serif" font-size="5.5" font-weight="700" fill="#FFFFFF" text-anchor="middle">MINERALS</text>
    </g>

    <!-- Bottom Caption -->
    <text x="200" y="405" font-family="Arial, sans-serif" font-size="6.8" font-weight="700" fill="#FFFFFF" opacity="0.88" text-anchor="middle" letter-spacing="1.1">SPARKLING ENERGY • 330 ML</text>

    <!-- Chilled Condensation Droplets -->
    <g opacity="0.45" fill="#FFFFFF">
      <circle cx="132" cy="138" r="1.6" />
      <circle cx="138" cy="184" r="2.1" />
      <circle cx="141" cy="268" r="1.7" />
      <circle cx="262" cy="156" r="2.0" />
      <circle cx="267" cy="228" r="1.5" />
      <circle cx="259" cy="318" r="2.3" />
      <circle cx="149" cy="382" r="1.7" />
      <circle cx="252" cy="390" r="1.8" />
    </g>
  </g>`;
}

function renderBotanicalAccents(f) {
  switch (f.fruitType) {
    case 'berry':
      return `
        <g transform="translate(80, 300)">
          <circle cx="40" cy="40" r="24" fill="#4338CA" />
          <circle cx="34" cy="32" r="7" fill="#818CF8" opacity="0.55" />
          <circle cx="76" cy="56" r="20" fill="#312E81" />
          <circle cx="71" cy="50" r="5" fill="#6366F1" opacity="0.55" />
          <circle cx="20" cy="74" r="16" fill="#6D28D9" />
          <ellipse cx="18" cy="16" rx="18" ry="8" fill="#16A34A" transform="rotate(-32 18 16)" />
        </g>
        <g transform="translate(385, 290)">
          <circle cx="38" cy="56" r="22" fill="#4F46E5" />
          <circle cx="32" cy="48" r="6" fill="#A5B4FC" opacity="0.5" />
          <circle cx="72" cy="34" r="18" fill="#3730A3" />
          <ellipse cx="64" cy="10" rx="18" ry="8" fill="#22C55E" transform="rotate(24 64 10)" />
        </g>`;
    case 'tropical':
      return `
        <g transform="translate(75, 285)">
          <ellipse cx="44" cy="58" rx="34" ry="26" fill="#F97316" />
          <ellipse cx="36" cy="48" rx="16" ry="10" fill="#FED7AA" opacity="0.5" />
          <path d="M22 28 C44 10 76 16 84 42 C60 44 38 40 22 28 Z" fill="#FACC15" />
          <ellipse cx="78" cy="22" rx="16" ry="7" fill="#16A34A" transform="rotate(-25 78 22)" />
        </g>
        <g transform="translate(390, 295)">
          <circle cx="46" cy="48" r="28" fill="#FB923C" />
          <circle cx="38" cy="38" r="10" fill="#FFEDD5" opacity="0.55" />
          <ellipse cx="22" cy="20" rx="16" ry="7" fill="#22C55E" transform="rotate(25 22 20)" />
        </g>`;
    case 'watermelon':
      return `
        <g transform="translate(72, 295)">
          <path d="M12 72 A52 52 0 0 0 102 36 Z" fill="#15803D" />
          <path d="M19 67 A45 45 0 0 0 95 36 Z" fill="#F43F5E" />
          <circle cx="52" cy="56" r="2.2" fill="#1E293B" />
          <circle cx="68" cy="50" r="2.2" fill="#1E293B" />
          <ellipse cx="24" cy="36" rx="16" ry="8" fill="#22C55E" transform="rotate(-30 24 36)" />
        </g>
        <g transform="translate(392, 305)">
          <ellipse cx="36" cy="32" rx="22" ry="11" fill="#16A34A" transform="rotate(-20 36 32)" />
          <ellipse cx="62" cy="54" rx="20" ry="9" fill="#4ADE80" transform="rotate(25 62 54)" />
        </g>`;
    case 'guava':
      return `
        <g transform="translate(76, 292)">
          <circle cx="48" cy="50" r="32" fill="#4ADE80" />
          <circle cx="48" cy="50" r="26" fill="#F472B6" />
          <circle cx="42" cy="46" r="3" fill="#FEF08A" />
          <circle cx="54" cy="54" r="2.5" fill="#FEF08A" />
        </g>
        <g transform="translate(388, 298)">
          <circle cx="44" cy="48" r="28" fill="#16A34A" />
          <ellipse cx="26" cy="18" rx="18" ry="8" fill="#22C55E" transform="rotate(-25 26 18)" />
        </g>`;
    case 'citrus':
      return `
        <g transform="translate(74, 294)">
          <circle cx="48" cy="48" r="32" fill="#FACC15" />
          <circle cx="48" cy="48" r="26" fill="#FEF08A" />
          <line x1="26" y1="48" x2="70" y2="48" stroke="#FACC15" stroke-width="2" />
          <line x1="48" y1="26" x2="48" y2="70" stroke="#FACC15" stroke-width="2" />
        </g>
        <g transform="translate(388, 300)">
          <circle cx="46" cy="46" r="28" fill="#65A30D" />
          <circle cx="46" cy="46" r="22" fill="#BEF264" />
          <ellipse cx="22" cy="20" rx="15" ry="7" fill="#16A34A" transform="rotate(-30 22 20)" />
        </g>`;
    default:
      return `
        <g transform="translate(82, 292)">
          <polygon points="48,4 22,52 46,52 34,94 74,42 50,42" fill="#84CC16" opacity="0.85" />
        </g>
        <g transform="translate(390, 296)">
          <circle cx="44" cy="44" r="26" fill="#84CC16" opacity="0.25" />
          <polygon points="46,12 28,48 44,48 36,76 62,40 46,40" fill="#0F172A" opacity="0.85" />
        </g>`;
  }
}

for (const f of flavours) {
  // 1. Standalone Can SVG + Gallery Tile 1
  const canSvg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 520" width="400" height="520">
  <defs>${canDefs(f, 'isolated')}</defs>
  <ellipse cx="200" cy="485" rx="96" ry="15" fill="#0F172A" opacity="0.14" />
  ${renderCanGroup(f, 'isolated', true)}
</svg>`;
  fs.writeFileSync(path.join(cansDir, `${f.id}.svg`), canSvg, 'utf8');
  fs.writeFileSync(path.join(galleryDir, `${f.id}-can.svg`), canSvg, 'utf8');

  // 2. Gallery Tile 2: Studio Pedestal Setting (with real 3D metallic can)
  const lifestyleSvg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 520" width="560" height="520">
  <defs>
    ${canDefs(f, 'life')}
    <radialGradient id="studioGlow-${f.id}" cx="50%" cy="42%" r="55%">
      <stop offset="0%" stop-color="${f.aura1}" stop-opacity="0.95" />
      <stop offset="65%" stop-color="${f.aura2}" stop-opacity="0.45" />
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="plinthTop-${f.id}" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#E2E8F0" />
      <stop offset="50%" stop-color="#FFFFFF" />
      <stop offset="100%" stop-color="#CBD5E1" />
    </linearGradient>
    <linearGradient id="plinthFace-${f.id}" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#CBD5E1" />
      <stop offset="45%" stop-color="#F1F5F9" />
      <stop offset="100%" stop-color="#94A3B8" />
    </linearGradient>
  </defs>

  <circle cx="280" cy="235" r="230" fill="url(#studioGlow-${f.id})" />
  <!-- Architectural Sunbeam Light Accent -->
  <polygon points="360,20 510,20 340,460 190,460" fill="#FFFFFF" opacity="0.28" />

  <!-- Marble Studio Pedestal -->
  <ellipse cx="280" cy="465" rx="170" ry="20" fill="#0F172A" opacity="0.08" />
  <rect x="145" y="405" width="270" height="58" rx="6" fill="url(#plinthFace-${f.id})" />
  <ellipse cx="280" cy="405" rx="135" ry="18" fill="url(#plinthTop-${f.id})" />
  <ellipse cx="280" cy="405" rx="74" ry="11" fill="#0F172A" opacity="0.14" />

  <!-- Actual 3D Metallic Can on Plinth -->
  <g transform="translate(116, 18) scale(0.82)">
    ${renderCanGroup(f, 'life', true)}
  </g>

  <text x="280" y="498" font-family="Arial, sans-serif" font-weight="700" font-size="11" fill="#64748B" text-anchor="middle" letter-spacing="2">STUDIO EDITION • ${f.name}</text>
</svg>`;
  fs.writeFileSync(path.join(galleryDir, `${f.id}-lifestyle.svg`), lifestyleSvg, 'utf8');

  // 3. Gallery Tile 3: Botanical Fruits & Natural Ingredients (with real 3D metallic can)
  const fruitSvg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 520" width="560" height="520">
  <defs>
    ${canDefs(f, 'fruit')}
    <radialGradient id="fruitAura-${f.id}" cx="50%" cy="48%" r="52%">
      <stop offset="0%" stop-color="${f.aura2}" stop-opacity="0.9" />
      <stop offset="100%" stop-color="#FFFFFF" stop-opacity="0" />
    </radialGradient>
  </defs>

  <circle cx="280" cy="255" r="230" fill="url(#fruitAura-${f.id})" />
  <ellipse cx="280" cy="436" rx="150" ry="18" fill="#0F172A" opacity="0.1" />

  ${renderBotanicalAccents(f)}

  <!-- Featured 3D Can -->
  <g transform="translate(116, 20) scale(0.82)">
    ${renderCanGroup(f, 'fruit', true)}
  </g>

  <text x="280" y="482" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="13" fill="#0F172A" text-anchor="middle" letter-spacing="1.2">${f.sub}</text>
  <text x="280" y="502" font-family="Arial, sans-serif" font-weight="700" font-size="10" fill="#64748B" text-anchor="middle" letter-spacing="1.5">NATURAL EXTRACTS • ZERO ADDED SUGAR</text>
</svg>`;
  fs.writeFileSync(path.join(galleryDir, `${f.id}-fruit.svg`), fruitSvg, 'utf8');

  // 4. Gallery Tile 4: 12-Can Editorial Multipack Box (with 4 3D metallic cans)
  const multipackSvg = `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 520" width="560" height="520">
  <defs>
    ${canDefs(f, 'pack')}
    <linearGradient id="boxGrad-${f.id}" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="${f.grad1}" />
      <stop offset="100%" stop-color="${f.grad2}" />
    </linearGradient>
  </defs>

  <ellipse cx="280" cy="458" rx="210" ry="18" fill="#0F172A" opacity="0.12" />

  <!-- Four 3D Cans arranged behind the display tray -->
  <g transform="translate(36, 36) scale(0.56)">
    ${renderCanGroup(f, 'pack', false)}
  </g>
  <g transform="translate(120, 26) scale(0.58)">
    ${renderCanGroup(f, 'pack', false)}
  </g>
  <g transform="translate(208, 26) scale(0.58)">
    ${renderCanGroup(f, 'pack', false)}
  </g>
  <g transform="translate(296, 36) scale(0.56)">
    ${renderCanGroup(f, 'pack', false)}
  </g>

  <!-- Matte Pastel Carton Tray -->
  <rect x="64" y="274" width="432" height="170" rx="18" fill="url(#boxGrad-${f.id})" />
  <rect x="64" y="274" width="432" height="170" rx="18" fill="url(#alumSheen-${f.id}-pack)" opacity="0.25" />
  <rect x="64" y="274" width="432" height="12" rx="6" fill="#FFFFFF" opacity="0.35" />

  <!-- Carton Branding -->
  <text x="280" y="336" font-family="Arial Black, Arial, sans-serif" font-weight="900" font-size="32" fill="#FFFFFF" text-anchor="middle" letter-spacing="4">PULZON</text>
  <rect x="170" y="352" width="220" height="24" rx="12" fill="${f.badgeBg}" />
  <text x="280" y="368" font-family="Arial Black, Arial, sans-serif" font-weight="800" font-size="11" fill="#0F172A" text-anchor="middle" letter-spacing="1">12-PACK • ${f.name}</text>
  <text x="280" y="405" font-family="Arial, sans-serif" font-weight="700" font-size="11" fill="#FFFFFF" opacity="0.92" text-anchor="middle" letter-spacing="1.6">12 × 330 ML SLIM ALUMINIUM CANS</text>

  <text x="280" y="492" font-family="Arial, sans-serif" font-weight="700" font-size="10.5" fill="#64748B" text-anchor="middle" letter-spacing="1.5">INSULATED COLD-CHAIN MULTIPACK</text>
</svg>`;
  fs.writeFileSync(path.join(galleryDir, `${f.id}-multipack.svg`), multipackSvg, 'utf8');
}

console.log(`Generated ${flavours.length * 5} clean 3D can & editorial gallery SVGs.`);
