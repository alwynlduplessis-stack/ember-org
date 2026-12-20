// Rosso Org: an organogram in racing red on carbon fibre, with heat haze, speed streaks and a rev-counter waveform. The tree is pinned to the right edge,
// clear of the words in the middle and the message box at the foot.

const CYAN = '#ff2a2a'
const VIOLET = '#c40000'
const PINK = '#d9d9de'
const MINT = '#ff2a2a'

// Deterministic random, so the scene is the same every load.
let seed = 7
const rand = (): number => {
  seed = (seed * 16807) % 2147483647
  return (seed - 1) / 2147483646
}
const r1 = (n: number): string => n.toFixed(1)

// Stars over the whole box.
const stars = Array.from({ length: 70 }, (_, i) => {
  const x = rand() * 1600
  const y = rand() * 1000
  const r = rand() < 0.88 ? 0.6 + rand() * 0.8 : 1.4 + rand() * 0.8
  const cls = i % 3 === 0 ? ' class="tw"' : ''
  const delay = i % 3 === 0 ? ` style="animation-delay:-${r1(rand() * 9)}s"` : ''
  return `<circle cx="${r1(x)}" cy="${r1(y)}" r="${r1(r)}" fill="#ffd6d6" opacity="${r1(0.25 + rand() * 0.6)}"${cls}${delay}/>`
}).join('')

// A faint constellation network on the left, to balance the tree.
const pts = Array.from({ length: 14 }, () => [40 + rand() * 300, 80 + rand() * 760] as const)
const links: string[] = []
pts.forEach(([x, y], i) => {
  pts.slice(i + 1).forEach(([x2, y2]) => {
    if (Math.hypot(x - x2, y - y2) < 170) {
      links.push(`<line x1="${r1(x)}" y1="${r1(y)}" x2="${r1(x2)}" y2="${r1(y2)}"/>`)
    }
  })
})
const constellation =
  `<g stroke="#8a7a6c" stroke-width="0.7" opacity="0.22">${links.join('')}</g>` +
  pts
    .map(
      ([x, y], i) =>
        `<circle cx="${r1(x)}" cy="${r1(y)}" r="2.4" fill="${i % 4 === 0 ? CYAN : '#8a7a6c'}" class="tw" style="animation-delay:-${i * 0.7}s" opacity="0.7"/>`,
    )
    .join('')

// One org card: avatar, two label bars, optional chevron.
type Card = { x: number; y: number; w: number; h: number; tone: string; chevron?: boolean; delay?: number; big?: boolean }

const card = ({ x, y, w, h, tone, chevron, delay = 0, big }: Card): string => {
  const left = x - w / 2
  const top = y - h / 2
  const av = big ? 16 : 11
  const chev = chevron
    ? `<g transform="translate(${left + w - 18} ${y})"><path class="chev" style="animation-delay:-${delay}s" transform="rotate(180)" d="M-5 -2.5 L0 2.5 L5 -2.5" fill="none" stroke="${tone}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></g>`
    : ''
  return (
    `<g>` +
    `<rect x="${left}" y="${top}" width="${w}" height="${h}" rx="12" fill="none" stroke="${tone}" stroke-width="4" opacity="0.35" filter="url(#k-glow)" class="breathe" style="animation-delay:-${delay}s"/>` +
    `<rect x="${left}" y="${top}" width="${w}" height="${h}" rx="12" fill="url(#k-card)" stroke="${tone}" stroke-width="1.2" stroke-opacity="0.9"/>` +
    `<circle cx="${left + av + 12}" cy="${y}" r="${av}" fill="none" stroke="${tone}" stroke-width="1.5"/>` +
    `<circle cx="${left + av + 12}" cy="${y - av * 0.25}" r="${av * 0.34}" fill="${tone}" opacity="0.85"/>` +
    `<path d="M${left + 12 + av * 0.4} ${y + av * 0.7} Q${left + av + 12} ${y + av * 0.05} ${left + av * 1.6 + 12} ${y + av * 0.7}" fill="none" stroke="${tone}" stroke-width="1.4" opacity="0.85"/>` +
    `<rect x="${left + av * 2 + 22}" y="${y - (big ? 10 : 7)}" width="${w * (big ? 0.42 : 0.38)}" height="${big ? 6 : 4.5}" rx="3" fill="#f4f4f6" opacity="0.9"/>` +
    `<rect x="${left + av * 2 + 22}" y="${y + (big ? 3 : 2)}" width="${w * 0.26}" height="${big ? 4.5 : 3.5}" rx="2" fill="${tone}" opacity="0.6"/>` +
    chev +
    `</g>`
  )
}

// A dropdown panel under a card; unfolds and folds on a loop.
const dropdown = (x: number, top: number, w: number, tone: string, delay: number): string => {
  const left = x - w / 2
  const rows = [0, 1, 2]
    .map(
      i =>
        `<circle cx="${left + 16}" cy="${top + 20 + i * 26}" r="3" fill="${tone}" opacity="0.8"/>` +
        `<rect x="${left + 28}" y="${top + 18 + i * 26}" width="${w * (0.5 - i * 0.08)}" height="4" rx="2" fill="#dcdce2" opacity="0.7"/>`,
    )
    .join('')
  return (
    `<g class="dd" style="animation-delay:-${delay}s">` +
    `<rect x="${left}" y="${top}" width="${w}" height="88" rx="10" fill="#0d0d0f" fill-opacity="0.94" stroke="${tone}" stroke-opacity="0.55" stroke-width="1"/>` +
    `<rect class="sel" style="animation-delay:-${delay}s" x="${left + 6}" y="${top + 8}" width="${w - 12}" height="24" rx="6" fill="${tone}" fill-opacity="0.14" stroke="${tone}" stroke-opacity="0.4"/>` +
    rows +
    `</g>`
  )
}

// Connectors, each with a travelling pulse over it.
const wire = (d: string, tone: string, delay: number): string =>
  `<path d="${d}" fill="none" stroke="${tone}" stroke-width="1.3" stroke-opacity="0.45"/>` +
  `<path d="${d}" pathLength="100" fill="none" stroke="${tone}" stroke-width="2.6" stroke-linecap="round" class="pulse" filter="url(#k-glow)" style="animation-delay:-${delay}s"/>`

const tree = [
  // root to the first level
  wire('M300 150 V205 H120 V247', CYAN, 0),
  wire('M300 150 V247', VIOLET, 1.3),
  wire('M300 150 V205 H480 V247', CYAN, 2.6),
  // middle branch to the second level
  wire('M300 293 V380 H200 V447', VIOLET, 0.8),
  wire('M300 293 V380 H400 V447', PINK, 2.1),
  // second level right to the third level
  wire('M400 493 V570 H330 V633', PINK, 1.6),
  wire('M400 493 V570 H470 V633', CYAN, 3.1),
  // third level fading into the deep
  wire('M330 667 V760', VIOLET, 0.4),
  wire('M470 667 V760', VIOLET, 2.4),
].join('')

const leaves = [250, 330, 410, 470, 540]
  .map(
    (x, i) =>
      `<path d="M${i < 2 ? 330 : 470} 760 L${x} 790" stroke="${VIOLET}" stroke-opacity="0.3" stroke-width="1"/>` +
      `<circle cx="${x}" cy="790" r="4" fill="${i % 2 ? CYAN : VIOLET}" class="tw" style="animation-delay:-${i * 1.1}s" opacity="0.8"/>`,
  )
  .join('')

const nodes = [
  card({ x: 300, y: 120, w: 230, h: 60, tone: CYAN, big: true }),
  card({ x: 120, y: 270, w: 156, h: 46, tone: CYAN, chevron: true, delay: 0 }),
  card({ x: 300, y: 270, w: 156, h: 46, tone: VIOLET }),
  card({ x: 480, y: 270, w: 156, h: 46, tone: CYAN, chevron: true, delay: 8 }),
  card({ x: 200, y: 470, w: 156, h: 46, tone: VIOLET, chevron: true, delay: 4 }),
  card({ x: 400, y: 470, w: 156, h: 46, tone: PINK }),
  card({ x: 330, y: 650, w: 120, h: 34, tone: PINK }),
  card({ x: 470, y: 650, w: 120, h: 34, tone: CYAN }),
].join('')

const dropdowns = [
  dropdown(120, 302, 156, CYAN, 0),
  dropdown(480, 302, 156, CYAN, 8),
  dropdown(200, 502, 156, VIOLET, 4),
].join('')

// Rings orbiting the root, and a live status dot.
const orbit =
  `<g transform="translate(300 120)">` +
  `<g class="spin"><ellipse rx="170" ry="46" fill="none" stroke="${CYAN}" stroke-opacity="0.35" stroke-width="1" stroke-dasharray="2 7"/><circle cx="170" cy="0" r="3.2" fill="${CYAN}" filter="url(#k-glow)"/></g>` +
  `<g class="spin-rev"><ellipse rx="205" ry="62" fill="none" stroke="${VIOLET}" stroke-opacity="0.25" stroke-width="1"/><circle cx="-205" cy="0" r="2.6" fill="${PINK}" filter="url(#k-glow)"/></g>` +
  `</g>` +
  `<circle cx="400" cy="104" r="4" fill="${MINT}" class="beat"/>`

const STYLE = `
  .tw { animation: tw 7s ease-in-out infinite; }
  @keyframes tw { 0%, 100% { opacity: 0.25; } 50% { opacity: 0.9; } }
  .breathe { animation: breathe 6s ease-in-out infinite; }
  @keyframes breathe { 0%, 100% { opacity: 0.2; } 50% { opacity: 0.5; } }
  .pulse { stroke-dasharray: 6 120; stroke-dashoffset: 126; animation: pulse 4s linear infinite; }
  @keyframes pulse { from { stroke-dashoffset: 126; } to { stroke-dashoffset: 0; } }
  .dd { transform-box: fill-box; transform-origin: 50% 0%; animation: dd 16s ease-in-out infinite; }
  @keyframes dd {
    0%, 8% { transform: scaleY(0.02); opacity: 0; }
    16%, 58% { transform: scaleY(1); opacity: 1; }
    66%, 100% { transform: scaleY(0.02); opacity: 0; }
  }
  .chev { transform-box: fill-box; transform-origin: 50% 50%; animation: chev 16s ease-in-out infinite; }
  @keyframes chev {
    0%, 8% { transform: rotate(0deg); }
    16%, 58% { transform: rotate(180deg); }
    66%, 100% { transform: rotate(0deg); }
  }
  .sel { animation: sel 16s ease-in-out infinite; }
  @keyframes sel {
    0%, 24% { transform: translateY(0px); }
    32%, 42% { transform: translateY(26px); }
    50%, 100% { transform: translateY(52px); }
  }
  .spin { animation: spin 60s linear infinite; }
  .spin-rev { animation: spin 90s linear infinite reverse; }
  @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
  .beat { animation: beat 3s ease-in-out infinite; }
  @keyframes beat { 0%, 100% { opacity: 0.45; } 50% { opacity: 1; } }
  .wisp { animation: wisp 14s ease-in-out infinite alternate; }
  .w2 { animation-duration: 18s; }
  .w3 { animation-duration: 22s; }
  @keyframes wisp { from { transform: translate(0px, 0px) skewX(0deg); } to { transform: translate(-30px, -18px) skewX(-6deg); } }
  .bar { transform-box: fill-box; transform-origin: 50% 100%; animation: bar 5s ease-in-out infinite alternate; }
  @keyframes bar { from { transform: scaleY(1); } to { transform: scaleY(0.55); } }
  .streaks { animation: streaks 22s linear infinite; }
  @keyframes streaks { from { transform: translateX(260px); opacity: 0; } 20% { opacity: 1; } 80% { opacity: 1; } to { transform: translateX(-260px); opacity: 0; } }
  .crest { opacity: 0.6; animation: crest 10s ease-in-out infinite; }
  @keyframes crest { 0%, 100% { opacity: 0.5; } 50% { opacity: 0.68; } }
  .drift { animation: drift 40s ease-in-out infinite alternate; }
  @keyframes drift { from { transform: translateX(0px); } to { transform: translateX(-40px); } }
`

export const SCENE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice">
<style>${STYLE}</style>
<defs>
  <radialGradient id="k-sky" cx="70%" cy="25%" r="90%">
    <stop offset="0" stop-color="#2a0606"/>
    <stop offset="0.45" stop-color="#0c0a0b"/>
    <stop offset="1" stop-color="#030304"/>
  </radialGradient>
  <radialGradient id="k-neb-a" cx="50%" cy="50%" r="50%">
    <stop offset="0" stop-color="${VIOLET}" stop-opacity="0.22"/>
    <stop offset="1" stop-color="${VIOLET}" stop-opacity="0"/>
  </radialGradient>
  <radialGradient id="k-neb-b" cx="50%" cy="50%" r="50%">
    <stop offset="0" stop-color="#3a3a40" stop-opacity="0.45"/>
    <stop offset="1" stop-color="${CYAN}" stop-opacity="0"/>
  </radialGradient>
  <linearGradient id="k-card" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="#1a1a1d"/>
    <stop offset="1" stop-color="#0b0b0d"/>
  </linearGradient>
  <linearGradient id="k-floor" x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stop-color="${CYAN}" stop-opacity="0"/>
    <stop offset="1" stop-color="${CYAN}" stop-opacity="0.08"/>
  </linearGradient>
  <pattern id="k-weave" width="16" height="16" patternUnits="userSpaceOnUse">
    <rect width="16" height="16" fill="#0a0a0c"/>
    <rect x="0" y="0" width="8" height="8" fill="#141417"/>
    <rect x="8" y="8" width="8" height="8" fill="#141417"/>
    <rect x="0" y="0" width="8" height="2" fill="#1c1c20"/>
    <rect x="8" y="8" width="2" height="8" fill="#1c1c20"/>
  </pattern>
  <linearGradient id="k-streak" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="${CYAN}" stop-opacity="0"/>
    <stop offset="0.7" stop-color="${CYAN}" stop-opacity="0.55"/>
    <stop offset="1" stop-color="#ffffff" stop-opacity="0.9"/>
  </linearGradient>
  <linearGradient id="k-vignette" x1="0" y1="0" x2="1" y2="0">
    <stop offset="0" stop-color="#030304" stop-opacity="0.2"/>
    <stop offset="0.55" stop-color="#030304" stop-opacity="0.75"/>
    <stop offset="1" stop-color="#030304" stop-opacity="0.35"/>
  </linearGradient>
  <filter id="k-smoke" x="-50%" y="-50%" width="200%" height="200%">
    <feGaussianBlur stdDeviation="9"/>
  </filter>
  <filter id="k-glow" x="-50%" y="-50%" width="200%" height="200%">
    <feGaussianBlur stdDeviation="3.5"/>
  </filter>
</defs>
<rect width="1600" height="1000" fill="url(#k-weave)"/>
<rect width="1600" height="1000" fill="url(#k-sky)" opacity="0.82"/>
<rect width="1600" height="1000" fill="url(#k-vignette)"/>
<!-- speed streaks -->
<g class="streaks">${Array.from({ length: 9 }, (_, i) => `<rect x="${r1(80 + rand() * 900)}" y="${r1(60 + i * 100 + rand() * 40)}" width="${r1(160 + rand() * 260)}" height="${i % 3 === 0 ? 2 : 1}" rx="1" fill="url(#k-streak)" opacity="${r1(0.2 + rand() * 0.3)}"/>`).join('')}</g>
<!-- nebulae -->
<g class="drift">
  <ellipse cx="1250" cy="230" rx="520" ry="300" fill="url(#k-neb-a)"/>
  <ellipse cx="260" cy="820" rx="480" ry="260" fill="url(#k-neb-b)"/>
</g>
<!-- crest behind everything -->
<svg x="0" y="0" width="100%" height="100%" viewBox="-440 -230 1280 960" preserveAspectRatio="xMidYMid meet">
  <defs>
    <clipPath id="k-shield"><path d="M40 40 H360 V230 C360 340 280 410 200 450 C120 410 40 340 40 230 Z"/></clipPath>
  </defs>
  <g class="crest">
    <path d="M40 40 H360 V230 C360 340 280 410 200 450 C120 410 40 340 40 230 Z" fill="${VIOLET}" opacity="0.35" filter="url(#k-smoke)"/>
    <!-- mantling -->
    <g fill="${VIOLET}" fill-opacity="0.32" stroke="${CYAN}" stroke-width="2" stroke-opacity="0.7" stroke-linejoin="round">
      <path d="M196 30 C130 4 66 8 22 44 C-4 66 -16 100 -6 132 C4 112 18 106 30 114 C12 88 22 62 50 50 C38 78 54 90 70 80 C62 56 80 36 112 30 C104 50 118 62 132 54 C130 38 150 28 196 34 Z"/>
      <path d="M204 30 C270 4 334 8 378 44 C404 66 416 100 406 132 C396 112 382 106 370 114 C388 88 378 62 350 50 C362 78 346 90 330 80 C338 56 320 36 288 30 C296 50 282 62 268 54 C270 38 250 28 204 34 Z"/>
    </g>

    <path d="M40 40 H360 V230 C360 340 280 410 200 450 C120 410 40 340 40 230 Z" fill="url(#k-weave)" opacity="0.9"/>
    <g clip-path="url(#k-shield)" fill="none" stroke="${CYAN}" stroke-width="28" stroke-linejoin="miter" opacity="0.55">
      <path d="M40 250 L200 140 L360 250"/>
      <path d="M40 330 L200 220 L360 330"/>
    </g>
    <!-- the third brother, in silver -->
    <g clip-path="url(#k-shield)" fill="none" stroke="${PINK}" stroke-width="28" opacity="0.4">
      <path d="M40 410 L200 300 L360 410"/>
    </g>
    <path d="M40 40 H360 V230 C360 340 280 410 200 450 C120 410 40 340 40 230 Z" fill="none" stroke="${CYAN}" stroke-width="5" opacity="0.6"/>
    <path d="M56 56 H344 V230 C344 330 272 392 200 430 C128 392 56 330 56 230 Z" fill="none" stroke="${PINK}" stroke-width="1.5" opacity="0.45"/>
    <line x1="56" y1="118" x2="344" y2="118" stroke="${PINK}" stroke-width="1.5" opacity="0.45"/>
    <g fill="none" stroke="${PINK}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" opacity="0.7">
      <path d="M160 64 V106 M160 64 H172 C192 64 197 76 197 85 C197 94 192 106 172 106 H160"/>
      <path d="M212 64 V106 M212 64 H227 C239 64 242 72 242 77 C242 82 239 90 227 90 H212"/>
    </g>
    <!-- protea for South Africa -->
    <g clip-path="url(#k-shield)">
      <path d="M200 428 Q186.3 411.6 168.2 411.1 Q178.8 425.8 200 428 Z M200 428 Q192.7 407.9 175.9 401.2 Q180.8 418.6 200 428 Z M200 428 Q198.8 402.5 184.2 386.9 Q183.9 408.3 200 428 Z M200 428 Q208.0 403.8 200.0 384.0 Q192.0 403.8 200 428 Z M200 428 Q216.1 408.3 215.8 386.9 Q201.2 402.5 200 428 Z M200 428 Q219.2 418.6 224.1 401.2 Q207.3 407.9 200 428 Z M200 428 Q221.2 425.8 231.8 411.1 Q213.7 411.6 200 428 Z" fill="${VIOLET}" fill-opacity="0.35" stroke="${PINK}" stroke-width="1.6" stroke-opacity="0.75"/>
      <path d="M186 400 C190 386 210 386 214 400 C210 408 190 408 186 400 Z" fill="${CYAN}" opacity="0.6"/>
    </g>
    <!-- name scroll -->
    <path d="M40 -120 H360 L344 -96 L360 -72 H40 L56 -96 Z" fill="#160707" stroke="${CYAN}" stroke-width="2" opacity="0.9"/>
    <path d="M40 -120 L56 -96 L40 -72 M360 -120 L344 -96 L360 -72" fill="none" stroke="${VIOLET}" stroke-width="1.5" opacity="0.7"/>
    <path d="M122.5 -107 V-85 M122.5 -107 H126.5 C136.5 -107 136.5 -85 126.5 -85 H122.5 M140.5 -107 V-92 C140.5 -84 151.5 -84 151.5 -92 V-107 M171.5 -85 V-107 H177.5 C183.5 -107 183.5 -96.0 177.5 -96.0 H171.5 M189.5 -107 V-85 H199.5 M215.5 -107 H205.5 V-85 H215.5 M205.5 -96.0 H212.5 M232.5 -104 C229.5 -108 221.5 -107 221.5 -102 C221.5 -96.0 232.5 -96.0 232.5 -90 C232.5 -84 223.5 -84 220.5 -88 M250.5 -104 C247.5 -108 239.5 -107 239.5 -102 C239.5 -96.0 250.5 -96.0 250.5 -90 C250.5 -84 241.5 -84 238.5 -88 M258.5 -107 V-85 M277.5 -104 C274.5 -108 266.5 -107 266.5 -102 C266.5 -96.0 277.5 -96.0 277.5 -90 C277.5 -84 268.5 -84 265.5 -88" fill="none" stroke="${PINK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity="0.9"/>
    <path d="M76 -96 L82 -102 L88 -96 L82 -90 Z M312 -96 L318 -102 L324 -96 L318 -90 Z" fill="${CYAN}" opacity="0.8"/>
    <!-- fleur-de-lis for French roots -->
    <g fill="${CYAN}" opacity="0.75">
      <path d="M200 -44 C186 -24 186 -2 200 14 C214 -2 214 -24 200 -44 Z"/>
      <path d="M195 10 C178 13 164 0 169 -15 C173 -26 187 -22 185 -11 C183 -3 189 5 195 10 Z"/>
      <path d="M205 10 C222 13 236 0 231 -15 C227 -26 213 -22 215 -11 C217 -3 211 5 205 10 Z"/>
      <rect x="182" y="12" width="36" height="6" rx="2"/>
      <path d="M193 18 L200 32 L207 18 Z"/>
    </g>
    <!-- ribbon for the voyage to the Cape -->
    <path d="M60 468 H340 L326 488 L340 508 H60 L74 488 Z" fill="#160707" stroke="${CYAN}" stroke-width="2" opacity="0.85"/>
    <path d="M60 468 L74 488 L60 508 M340 468 L326 488 L340 508" fill="none" stroke="${VIOLET}" stroke-width="1.5" opacity="0.7"/>
    <g fill="none" stroke="${PINK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" opacity="0.85">
      <path d="M134 479 C125 474 122 482 122 488 C122 495 126 501 134 497 M138 499 L144 477 L150 499 M140.5 491 H147.5 M155 499 V477 H161 C167 477 167 488 161 488 H155 M181 477 H171 V499 H181 M171 488 H178 M215 482 L219 477 V499 M240 479 C234 476 229 481 229 490 C229 496 232 499 235 499 C239 499 241 496 241 492 C241 488 238 485 235 485 C232 485 229 487 229 490"/>
      <circle cx="252" cy="482" r="4.6"/><circle cx="252" cy="493.5" r="5.6"/><circle cx="269" cy="482" r="4.6"/><circle cx="269" cy="493.5" r="5.6"/>
    </g>
    <path d="M90 488 L96 482 L102 488 L96 494 Z M194 488 L200 483 L206 488 L200 493 Z M298 488 L304 482 L310 488 L304 494 Z" fill="${CYAN}" opacity="0.8"/>
    <!-- lion supporters -->
    <g transform="translate(-112 118)">
      <g stroke="${CYAN}" stroke-linejoin="round" stroke-linecap="round">
        <path d="M70 200 C38 212 28 248 44 270 C58 290 48 314 30 306" fill="none" stroke-width="3"/>
        <path d="M30 306 C20 300 18 290 26 284 C24 294 32 298 36 296 C34 304 30 306 30 306 Z" fill="${VIOLET}" stroke-width="2"/>
        <path d="M76 190 C64 220 62 246 72 268 C78 282 70 300 60 318 L58 330 H86 L88 318 C96 300 98 280 94 262 C90 244 92 222 96 206 Z" fill="url(#k-weave)" stroke-width="2.5"/>
        <path d="M100 210 C114 236 122 260 116 286 C114 300 112 314 114 330 H140 L136 318 C140 300 142 280 138 258 C132 236 122 220 114 206 Z" fill="url(#k-weave)" stroke-width="2.5"/>
        <path d="M74 74 C64 110 60 150 66 186 C70 210 82 228 100 226 C116 224 120 206 114 186 C108 160 112 120 106 92 C104 80 96 70 86 68 Z" fill="url(#k-weave)" stroke-width="3"/>
        <path d="M100 86 C116 78 130 70 144 60 C150 56 156 62 150 68 C140 80 124 92 108 102 Z" fill="url(#k-weave)" stroke-width="2.5"/>
        <path d="M106 118 C122 116 136 112 148 106 C154 104 158 112 152 116 C138 124 124 128 110 134 Z" fill="url(#k-weave)" stroke-width="2.5"/>
        <path d="M150 60 l7 -5 M152 64 l8 -1 M151 68 l6 4 M152 107 l8 -3 M154 112 l8 1 M152 116 l6 5" stroke="${PINK}" stroke-width="1.8"/>
        <path d="M63.8 56.3 Q53.5 56.8 42.0 46.2 Q52.1 46.6 62.1 43.0 Q52.6 39.1 52.3 27.1 Q59.3 30.7 66.4 30.4 Q59.5 22.7 60.6 7.1 Q68.2 15.9 75.7 20.8 Q72.9 10.9 82.0 3.1 Q85.1 11.7 88.3 16.2 Q90.0 6.1 102.9 -2.8 Q102.2 9.4 101.6 17.6 Q107.5 9.1 119.3 11.5 Q116.1 20.0 112.9 24.5 Q122.0 19.5 136.9 24.1 Q128.6 31.9 120.2 35.7 Q130.5 35.2 136.0 45.8 Q128.9 49.4 121.9 49.0 Q131.4 52.9 137.1 67.5 Q127.4 66.6 117.6 61.6 Q124.5 69.3 119.6 80.3 Q113.9 77.7 108.3 71.2 Q111.1 81.1 103.4 94.7 Q99.5 87.2 95.7 75.8 Q94.0 85.9 82.4 88.9 Q82.4 83.7 82.4 74.4 Q76.5 82.9 61.0 85.2 Q66.0 78.4 71.1 67.5 Q62.0 72.5 52.4 65.3 Q58.1 62.8 63.8 56.3 Z" fill="${VIOLET}" fill-opacity="0.6" stroke-width="2"/>
        <path d="M80 30 C92 18 112 22 118 36 L130 44 C132 50 126 56 118 56 C112 64 98 66 88 58 C80 50 76 38 80 30 Z" fill="#0d0d0f" stroke="${PINK}" stroke-width="2"/>
        <path d="M118 50 C114 52 110 52 106 50" fill="none" stroke="${PINK}" stroke-width="1.6"/>
        <path d="M100 33 C104 30 110 31 112 34" fill="none" stroke="${PINK}" stroke-width="1.6"/>
        <circle cx="106" cy="38" r="2.4" fill="${CYAN}" stroke="none"/>
        <rect x="46" y="330" width="104" height="5" rx="2" fill="${CYAN}" stroke="none" opacity="0.7"/>
      </g>
    </g>
    <g transform="translate(512 118) scale(-1 1)">
      <g stroke="${CYAN}" stroke-linejoin="round" stroke-linecap="round">
        <path d="M70 200 C38 212 28 248 44 270 C58 290 48 314 30 306" fill="none" stroke-width="3"/>
        <path d="M30 306 C20 300 18 290 26 284 C24 294 32 298 36 296 C34 304 30 306 30 306 Z" fill="${VIOLET}" stroke-width="2"/>
        <path d="M76 190 C64 220 62 246 72 268 C78 282 70 300 60 318 L58 330 H86 L88 318 C96 300 98 280 94 262 C90 244 92 222 96 206 Z" fill="url(#k-weave)" stroke-width="2.5"/>
        <path d="M100 210 C114 236 122 260 116 286 C114 300 112 314 114 330 H140 L136 318 C140 300 142 280 138 258 C132 236 122 220 114 206 Z" fill="url(#k-weave)" stroke-width="2.5"/>
        <path d="M74 74 C64 110 60 150 66 186 C70 210 82 228 100 226 C116 224 120 206 114 186 C108 160 112 120 106 92 C104 80 96 70 86 68 Z" fill="url(#k-weave)" stroke-width="3"/>
        <path d="M100 86 C116 78 130 70 144 60 C150 56 156 62 150 68 C140 80 124 92 108 102 Z" fill="url(#k-weave)" stroke-width="2.5"/>
        <path d="M106 118 C122 116 136 112 148 106 C154 104 158 112 152 116 C138 124 124 128 110 134 Z" fill="url(#k-weave)" stroke-width="2.5"/>
        <path d="M150 60 l7 -5 M152 64 l8 -1 M151 68 l6 4 M152 107 l8 -3 M154 112 l8 1 M152 116 l6 5" stroke="${PINK}" stroke-width="1.8"/>
        <path d="M63.8 56.3 Q53.5 56.8 42.0 46.2 Q52.1 46.6 62.1 43.0 Q52.6 39.1 52.3 27.1 Q59.3 30.7 66.4 30.4 Q59.5 22.7 60.6 7.1 Q68.2 15.9 75.7 20.8 Q72.9 10.9 82.0 3.1 Q85.1 11.7 88.3 16.2 Q90.0 6.1 102.9 -2.8 Q102.2 9.4 101.6 17.6 Q107.5 9.1 119.3 11.5 Q116.1 20.0 112.9 24.5 Q122.0 19.5 136.9 24.1 Q128.6 31.9 120.2 35.7 Q130.5 35.2 136.0 45.8 Q128.9 49.4 121.9 49.0 Q131.4 52.9 137.1 67.5 Q127.4 66.6 117.6 61.6 Q124.5 69.3 119.6 80.3 Q113.9 77.7 108.3 71.2 Q111.1 81.1 103.4 94.7 Q99.5 87.2 95.7 75.8 Q94.0 85.9 82.4 88.9 Q82.4 83.7 82.4 74.4 Q76.5 82.9 61.0 85.2 Q66.0 78.4 71.1 67.5 Q62.0 72.5 52.4 65.3 Q58.1 62.8 63.8 56.3 Z" fill="${VIOLET}" fill-opacity="0.6" stroke-width="2"/>
        <path d="M80 30 C92 18 112 22 118 36 L130 44 C132 50 126 56 118 56 C112 64 98 66 88 58 C80 50 76 38 80 30 Z" fill="#0d0d0f" stroke="${PINK}" stroke-width="2"/>
        <path d="M118 50 C114 52 110 52 106 50" fill="none" stroke="${PINK}" stroke-width="1.6"/>
        <path d="M100 33 C104 30 110 31 112 34" fill="none" stroke="${PINK}" stroke-width="1.6"/>
        <circle cx="106" cy="38" r="2.4" fill="${CYAN}" stroke="none"/>
        <rect x="46" y="330" width="104" height="5" rx="2" fill="${CYAN}" stroke="none" opacity="0.7"/>
      </g>
    </g>
  </g>
</svg>
<!-- smoke rising from the root -->
<svg x="0" y="0" width="100%" height="100%" viewBox="0 0 600 1000" preserveAspectRatio="xMaxYMid meet"><g transform="translate(0 150)">
  <g filter="url(#k-smoke)" fill="none" stroke-linecap="round">
    <path class="wisp" d="M300 90 C260 40 360 0 300 -60 C250 -110 330 -150 290 -140" stroke="${VIOLET}" stroke-width="10" stroke-opacity="0.55"/>
    <path class="wisp w2" d="M310 92 C350 50 270 10 330 -40 C380 -80 300 -130 345 -135" stroke="${CYAN}" stroke-width="6" stroke-opacity="0.5"/>
    <path class="wisp w3" d="M290 94 C240 60 300 20 250 -20 C210 -60 270 -110 235 -130" stroke="${PINK}" stroke-width="4" stroke-opacity="0.35"/>
  </g>
  <ellipse cx="300" cy="150" rx="150" ry="22" fill="${VIOLET}" opacity="0.25" filter="url(#k-smoke)" class="breathe"/>
</g></svg>
<!-- waveform along the foot -->
<svg x="0" y="0" width="100%" height="100%" viewBox="0 0 1600 1000" preserveAspectRatio="xMaxYMax meet">
  <g>${Array.from({ length: 64 }, (_, i) => { const h = 6 + Math.abs(Math.sin(i * 0.37) * Math.cos(i * 0.11)) * 46 + (i > 50 ? (i - 50) * 1.4 : 0); return `<rect class="bar" style="animation-delay:-${r1((i * 0.23) % 5)}s" x="${1020 + i * 8.5}" y="${975 - h}" width="2.6" height="${r1(h)}" fill="${i > 46 ? CYAN : '#f4f4f6'}" opacity="0.85"/>` }).join('')}</g>
  <line x1="1010" y1="975.5" x2="1570" y2="975.5" stroke="#f4f4f6" stroke-opacity="0.3" stroke-width="1"/>
</svg>
<!-- stars -->
<g>${stars}</g>
<!-- horizon grid -->
<g stroke="url(#k-floor)" stroke-width="1">
  ${Array.from({ length: 9 }, (_, i) => `<line x1="0" y1="${880 + i * i * 2.2}" x2="1600" y2="${880 + i * i * 2.2}"/>`).join('')}
  ${Array.from({ length: 21 }, (_, i) => `<line x1="${800 + (i - 10) * 40}" y1="880" x2="${800 + (i - 10) * 220}" y2="1060"/>`).join('')}
</g>
<!-- left constellation -->
<svg x="0" y="0" width="100%" height="100%" viewBox="0 0 400 1000" preserveAspectRatio="xMinYMid meet">${constellation}</svg>
<!-- the organogram, pinned right -->
<svg x="0" y="0" width="100%" height="100%" viewBox="0 0 600 1000" preserveAspectRatio="xMaxYMid meet"><g transform="translate(0 110)">
  ${orbit}
  ${tree}
  ${leaves}
  ${nodes}
  ${dropdowns}
</g></svg>
</svg>`
