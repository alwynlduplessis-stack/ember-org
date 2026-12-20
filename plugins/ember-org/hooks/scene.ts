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
<svg x="0" y="0" width="100%" height="100%" viewBox="-514 -247 1700 1060" preserveAspectRatio="xMidYMid meet">
  <defs>
    <clipPath id="k-shield"><path d="M40 40 H360 V346 Q360 392 314 392 H224 C210 392 202 400 200 414 C198 400 190 392 176 392 H86 Q40 392 40 346 Z"/></clipPath>
    <pattern id="k-gules" width="3.4" height="8" patternUnits="userSpaceOnUse">
      <rect width="3.4" height="8" fill="#140405"/>
      <rect x="1.2" width="1" height="8" fill="${CYAN}"/>
    </pattern>
  </defs>
  <g class="crest">
    <path d="M40 40 H360 V346 Q360 392 314 392 H224 C210 392 202 400 200 414 C198 400 190 392 176 392 H86 Q40 392 40 346 Z" fill="${VIOLET}" opacity="0.3" filter="url(#k-smoke)"/>
    <path d="M-210 442 H610" stroke="${PINK}" stroke-width="1.2" opacity="0.7"/><path d="M-196 447 H596" stroke="${CYAN}" stroke-width="0.7" opacity="0.6"/><path d="M-210 442 C-224 442 -230 432 -222 426 C-216 422 -208 428 -214 432" fill="none" stroke="${PINK}" stroke-width="1.2" opacity="0.7"/><path d="M610 442 C624 442 630 432 622 426 C616 422 608 428 614 432" fill="none" stroke="${PINK}" stroke-width="1.2" opacity="0.7"/>
    <!-- shield -->
    <path d="M40 40 H360 V346 Q360 392 314 392 H224 C210 392 202 400 200 414 C198 400 190 392 176 392 H86 Q40 392 40 346 Z" fill="url(#k-weave)"/>
    <g clip-path="url(#k-shield)">
      <path d="M20 279.6 L200 150 L380 279.6 L380 305.6 L200 176 L20 305.6 Z M20 343.6 L200 214 L380 343.6 L380 369.6 L200 240 L20 369.6 Z" fill="url(#k-gules)" stroke="${CYAN}" stroke-width="1.4" stroke-linejoin="miter"/>
      <!-- the third brother, in silver -->
      <path d="M20 407.6 L200 278 L380 407.6 L380 433.6 L200 304 L20 433.6 Z" fill="${PINK}" fill-opacity="0.22" stroke="${PINK}" stroke-width="1.4" stroke-linejoin="miter"/>
      <path d="M200 372 C190 376 180 376 172 370 C182 380 192 380 200 374 Z M200 372 C210 376 220 376 228 370 C218 380 208 380 200 374 Z" fill="#0d0d0f" stroke="${PINK}" stroke-width="1"/><path d="M200 372 Q192 359.9 179.6 359.3 Q185.6 370.1 200 372 Z M200 372 Q196.6 357.9 185.2 353.1 Q187.1 365.3 200 372 Z M200 372 Q200.3 354.4 190.2 343.6 Q189 358.4 200 372 Z M200 372 Q206 355.5 200 342 Q194 355.5 200 372 Z M200 372 Q211 358.4 209.8 343.6 Q199.7 354.4 200 372 Z M200 372 Q212.9 365.3 214.8 353.1 Q203.4 357.9 200 372 Z M200 372 Q214.4 370.1 220.4 359.3 Q208 359.9 200 372 Z" fill="url(#k-gules)" stroke="${PINK}" stroke-width="1.1" stroke-linejoin="round"/><path d="M191 358 C193 348 207 348 209 358 C206 363 194 363 191 358 Z" fill="#0d0d0f" stroke="${PINK}" stroke-width="1"/>
      <rect x="30" y="30" width="340" height="82" fill="#0b0b0d"/>
    </g>
    <path d="M48 112 H352" stroke="${PINK}" stroke-width="1.2"/>
    <path d="M48 117 H352" stroke="${CYAN}" stroke-width="0.8"/>
    <path d="M92 65Q96.2 65 99.3 66.6Q102.5 68.2 104.2 71.1Q105.9 74 105.9 78Q105.9 82 104.2 84.9Q102.5 87.8 99.3 89.4Q96.2 91 92 91H78.8V90.6H79.3Q80.2 90.6 80.9 89.9Q81.6 89.3 81.6 88.3V67.7Q81.6 66.7 80.9 66.1Q80.2 65.4 79.3 65.4H78.8L78.8 65ZM86.2 66.4V89.6H91.7Q94.5 89.6 96.6 88.2Q98.7 86.7 99.8 84.1Q101 81.5 101 78Q101 74.5 99.8 71.9Q98.7 69.3 96.6 67.8Q94.5 66.4 91.7 66.4Z M122.4 65V65.4H121.8Q121 65.4 120.4 65.9Q119.9 66.4 119.9 67.2V81.3Q119.9 84 120.8 85.9Q121.7 87.9 123.4 89Q125 90.1 127.3 90.1Q129.6 90.1 131.3 89Q133 88 134 86.2Q134.9 84.4 134.9 81.8V67.2Q134.9 66.4 134.4 65.9Q133.8 65.4 133 65.4H132.4V65H139.8V65.4H139.3Q138.4 65.4 137.9 65.9Q137.3 66.4 137.3 67.2V81.7Q137.3 84.6 136 86.9Q134.8 89.1 132.4 90.3Q130 91.5 126.8 91.5Q123.2 91.5 120.6 90.3Q118 89.1 116.7 86.9Q115.3 84.7 115.3 81.7V67.2Q115.3 66.4 114.8 65.9Q114.2 65.4 113.4 65.4H112.8V65Z M162.7 88.3V67.7Q162.7 66.7 162 66.1Q161.3 65.4 160.3 65.4H159.9L159.8 65H171.3Q174.2 65 176.2 65.9Q178.1 66.8 179 68.4Q180 70 180 72.1Q180.1 74 179.4 75.5Q178.7 77 177.5 78Q176.3 79 174.8 79.4Q173.3 79.9 171.6 79.7Q170 79.5 168.5 78.6V78.2L169 78.2Q169.5 78.3 170.3 78.1Q171.1 78 172 77.6Q172.9 77.2 173.7 76.3Q174.5 75.5 174.9 74Q175.1 73.5 175.1 72.9Q175.2 72.4 175.1 71.8Q175.1 69.3 173.8 67.9Q172.6 66.4 170.3 66.4H167.2V88.3Q167.3 89.3 167.9 89.9Q168.6 90.6 169.6 90.6H170.1V91H159.8V90.6H160.3Q161.3 90.6 162 89.9Q162.7 89.3 162.7 88.3Z M206.7 83.9 204.8 91H186.9V90.6H187.4Q188.3 90.6 189 89.9Q189.7 89.3 189.7 88.3V67.7Q189.7 66.7 189 66.1Q188.3 65.4 187.4 65.4H186.9V65H197.1V65.4H196.6Q195.7 65.4 195 66.1Q194.3 66.7 194.3 67.7V89.6H199.2Q201.1 89.6 202.5 88.9Q203.9 88.2 204.8 86.9Q205.7 85.6 206.3 83.9Z M232.6 83.9 230.8 91H212.8V90.6H213.3Q214.2 90.6 214.9 89.9Q215.6 89.3 215.7 88.3V67.7Q215.6 66.7 214.9 66.1Q214.2 65.4 213.3 65.4H212.8V65H225.8Q226.7 65 227.6 64.9Q228.5 64.8 229.3 64.6Q230 64.5 230.4 64.3V70.2H230V69.7Q230 68.3 229.1 67.3Q228.4 66.6 227.2 66.4H220.2V77.5H225.5Q226.7 77.4 227.5 76.7Q228.2 75.9 228.2 74.7V74.4H228.6V82H228.2V81.6Q228.2 80.5 227.5 79.7Q226.7 78.9 225.5 78.9H220.2V89.6H225.2Q227.1 89.6 228.4 88.9Q229.8 88.2 230.7 86.9Q231.7 85.6 232.3 83.9Z M247.5 64.5Q248.2 64.5 249.1 64.6Q250.1 64.6 251.1 64.7Q251.4 64.8 251.8 64.9H254L253.9 65.6H253.9L253.6 70H253.2Q253.2 68.1 251.9 67Q250.5 65.9 248.4 65.9Q246.2 65.9 244.9 67Q243.7 68.1 243.6 69.7Q243.6 70.6 244.2 71.5Q244.8 72.4 245.8 73.1L253 78.4Q254.5 79.4 255.2 80.9Q255.9 82.3 255.8 84.1Q255.7 87.5 253.4 89.5Q251 91.5 247 91.5Q245.6 91.5 244.2 91.3Q242.7 91 241.5 90.5Q240.4 90 239.7 89.3Q239.4 88.6 239.5 87.5Q239.5 86.5 239.8 85.3Q240 84.2 240.4 83.4H240.7Q240.6 85.3 241.4 86.9Q242.1 88.4 243.6 89.3Q245.1 90.1 247.2 90.1Q249.5 90 250.9 88.8Q252.3 87.6 252.3 85.7Q252.3 84.5 251.7 83.6Q251.1 82.7 249.8 82L243.1 76.9Q241.4 75.8 240.7 74.2Q239.9 72.6 240.1 70.9Q240.2 69.1 241.1 67.7Q242 66.2 243.6 65.3Q245.2 64.5 247.5 64.5Z M271.4 64.5Q272.1 64.5 273 64.6Q274 64.6 275 64.7Q275.3 64.8 275.7 64.9H277.9L277.8 65.6H277.8L277.5 70H277.2Q277.2 68.1 275.8 67Q274.5 65.9 272.3 65.9Q270.1 65.9 268.9 67Q267.6 68.1 267.5 69.7Q267.5 70.6 268.1 71.5Q268.7 72.4 269.7 73.1L276.9 78.4Q278.4 79.4 279.1 80.9Q279.8 82.3 279.8 84.1Q279.7 87.5 277.3 89.5Q274.9 91.5 270.9 91.5Q269.5 91.5 268.1 91.3Q266.7 91 265.5 90.5Q264.3 90 263.6 89.3Q263.3 88.6 263.4 87.5Q263.4 86.5 263.7 85.3Q263.9 84.2 264.3 83.4H264.6Q264.5 85.3 265.3 86.9Q266.1 88.4 267.6 89.3Q269.1 90.1 271.1 90.1Q273.4 90 274.8 88.8Q276.2 87.6 276.2 85.7Q276.2 84.5 275.6 83.6Q275 82.7 273.7 82L267 76.9Q265.3 75.8 264.6 74.2Q263.9 72.6 264 70.9Q264.1 69.1 265 67.7Q265.9 66.2 267.5 65.3Q269.1 64.5 271.4 64.5Z M290 88.3V67.7Q289.9 66.7 289.3 66.1Q288.6 65.4 287.6 65.4H287.1V65H297.4V65.4H296.9Q295.9 65.4 295.2 66.1Q294.5 66.7 294.5 67.7V88.3Q294.5 89.3 295.2 89.9Q295.9 90.6 296.9 90.6H297.4V91H287.1V90.6H287.6Q288.6 90.6 289.3 89.9Q289.9 89.3 290 88.3Z M312.7 64.5Q313.5 64.5 314.4 64.6Q315.4 64.6 316.4 64.7Q316.7 64.8 317.1 64.9H319.2L319.2 65.6H319.2L318.9 70H318.5Q318.5 68.1 317.2 67Q315.8 65.9 313.7 65.9Q311.5 65.9 310.2 67Q309 68.1 308.9 69.7Q308.8 70.6 309.5 71.5Q310.1 72.4 311.1 73.1L318.3 78.4Q319.8 79.4 320.5 80.9Q321.2 82.3 321.1 84.1Q321 87.5 318.7 89.5Q316.3 91.5 312.3 91.5Q310.9 91.5 309.5 91.3Q308 91 306.8 90.5Q305.7 90 304.9 89.3Q304.7 88.6 304.8 87.5Q304.8 86.5 305.1 85.3Q305.3 84.2 305.7 83.4H306Q305.9 85.3 306.7 86.9Q307.4 88.4 308.9 89.3Q310.4 90.1 312.5 90.1Q314.8 90 316.2 88.8Q317.6 87.6 317.6 85.7Q317.6 84.5 317 83.6Q316.4 82.7 315.1 82L308.4 76.9Q306.7 75.8 306 74.2Q305.2 72.6 305.4 70.9Q305.5 69.1 306.4 67.7Q307.3 66.2 308.9 65.3Q310.5 64.5 312.7 64.5Z" fill="#f4f4f6" opacity="0.95"/>
    <path d="M40 40 H360 V346 Q360 392 314 392 H224 C210 392 202 400 200 414 C198 400 190 392 176 392 H86 Q40 392 40 346 Z" fill="none" stroke="${CYAN}" stroke-width="2.6"/>
    <path d="M48 48 H352 V344 Q352 384 312 384 H222 C210 384 203 391 200 403 C197 391 190 384 178 384 H88 Q48 384 48 344 Z" fill="none" stroke="${PINK}" stroke-width="0.9" opacity="0.8"/>
    <!-- lion supporters, armed and langued gules -->
    <g transform="translate(-196 52) scale(1.25)">
        <path d="M85.5 194 C85.5 194 70 191 64 187 C58.5 183 53 176 50 169.5 C47.5 163.5 47 156 48 149.5 C49 142.5 55 136 55.5 129.5 C56 122.5 53.5 114.5 51 109 C48.5 104 41.5 97 41.5 97 C41.5 97 38.5 99 38.5 99 C38.5 99 45 106 47 111 C49 116 51 122.5 50.5 128.5 C49.5 135 43 141.5 42 148.5 C41 156 41 165 44 172.5 C47 179.5 53.5 188 60 193 C66 198 82.5 202 82.5 202 C82.5 202 85.5 194 85.5 194 Z" fill="#0d0d0f" stroke="${PINK}" stroke-width="1.4" stroke-linejoin="round"/>
        <path d="M45 96.5 C45 96.5 43.5 94 43 92.5 C42 91.5 41 90 40 89 C39 87.5 38 86.5 37 85.5 C35.5 84.5 34.5 84 33 83 C32 82.5 30 81.5 29 81.5 C27.5 81 26.5 81.5 25.5 82.5 C25 83 24.5 84.5 24.5 85 C24.5 85.5 24.5 85 24.5 85 C24.5 85 24.5 85.5 24.5 85 C25 84.5 26 83.5 26.5 83.5 C27 83 27.5 83 28.5 83.5 C29 84 30 85 30.5 86 C31.5 87 32 88 33 89 C33.5 90 34 91 34 92.5 C34.5 93.5 35 94.5 35 95.5 C35 97 35 99.5 35 99.5 C35 99.5 45 96.5 45 96.5 Z M43 93.5 C43 93.5 40 92 38.5 91.5 C37 91 35 90.5 33.5 90 C32 90 30 90 28.5 90 C27 90 25.5 90 23.5 90.5 C22 90.5 20 91 19 91.5 C17.5 92.5 17 94 17 95 C16.5 96 17.5 97.5 17.5 98 C18 98.5 18 98 18 98 C18 98 18 98.5 18 98 C18 97.5 18 96 18 95 C18.5 94.5 19 94 20 94 C20.5 94 22.5 94 23.5 94.5 C25 94.5 26.5 95 27.5 95.5 C29 96 30 96.5 31 97.5 C32 98 33 98.5 34 99.5 C35 100.5 37 102.5 37 102.5 C37 102.5 43 93.5 43 93.5 Z M39 93 C39 93 36 94 34.5 95 C33.5 95.5 32 96.5 31 97.5 C29.5 98.5 28.5 99.5 27.5 101 C26.5 102 25.5 103 25 104.5 C24 105.5 23 107.5 23 108.5 C22.5 109.5 23 111 24 111.5 C24.5 112.5 26 113 26.5 113 C27 113 26.5 113 26.5 113 C26.5 113 27 113 26.5 113 C26 112.5 25 111.5 25 111 C24.5 110.5 24.5 110 25 109 C25.5 108.5 26.5 107.5 27.5 107 C28.5 106 29.5 105.5 31 105 C32 104.5 33 104 34 103.5 C35 103.5 36.5 103 37.5 103 C38.5 103 41 103 41 103 C41 103 39 93 39 93 Z" fill="#0d0d0f" stroke="${PINK}" stroke-width="1.1" stroke-linejoin="round"/>
        <path d="M40 94 C39.5 93 38.5 91.5 38 90 C37 89 36 88 35.5 87 C34.5 86 32.5 84.5 32 84 M37 94.5 C36 94 34 93.5 32.5 93 C31 92.5 29.5 92 28 92 C26.5 92 24.5 92 23.5 92 M36 98 C35 98.5 33 99 32 100 C31 100.5 30 101.5 28.5 102.5 C27.5 103 26.5 105 26 105.5" fill="none" stroke="${PINK}" stroke-width="0.6" opacity="0.7" stroke-linecap="round"/>
        <path d="M112 40 C115.5 38 123 34.5 128 34 C133 33.5 138.5 36 142 38 C145.5 40 146.5 43.5 150 45 C153.5 46.5 159 45.5 162 47 C165 48.5 167.5 51 168 53 C168.5 55 164 60 164 60 C164 60 152 65 152 65 C152 65 161 68.5 161 71 C161 73.5 152 80 152 80 C152 80 141 84 140 86 C139 88 143 92 147 92 C151 92 159 87.5 164 85 C169 82.5 174 80.5 178 78 C182 75.5 189 71 189 71 C189 71 195 79 195 79 C195 79 187 90 187 90 C187 90 176.5 94 171 97 C165.5 100 157 104 153 107 C149 110 148 112 148 114 C148 116 150 118.5 154 120 C158 121.5 166.5 121.5 172 122 C177.5 122.5 188 122 188 122 C188 122 195 131 195 131 C195 131 187 140 187 140 C187 140 174 139 168 139 C162 139 154.5 138 150 141 C145.5 144 145 151.5 142 158 C139 164.5 133.5 173.5 132 180 C130.5 186.5 131.5 191.5 134 196 C136.5 200.5 141.5 201.5 146 206 C150.5 210.5 157 216 160 222 C163 228 161 235.5 163 242 C165 248.5 168 257 172 261 C176 265 186 266 186 266 C186 266 192 276 192 276 C192 276 177 282 177 282 C177 282 163 276.5 158 271 C153 265.5 149.5 255.5 146 249 C142.5 242.5 139.5 234.5 136 231 C132.5 227.5 126.5 225.5 124 229 C121.5 232.5 122 242.5 122 252 C122 261.5 121 277.5 124 285 C127 292.5 139 298 139 298 C139 298 141 309 141 309 C141 309 104 310 104 310 C104 310 101 302.5 100 296 C99 289.5 99.5 278.5 98 270 C96.5 261.5 93 254.5 90 246 C87 237.5 81.5 228.5 80 220 C78.5 211.5 79 204.5 80 196 C81 187.5 83.5 177.5 86 168 C88.5 158.5 92 147.5 94 138 C96 128.5 97 119.5 98 110 C99 100.5 99 89 100 80 C101 71 102.5 62 104 56 C105.5 50 106.5 47.5 108 45 C109.5 42.5 108.5 42 112 40 Z" fill="#0d0d0f" stroke="${PINK}" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M108 104 C116 112 126 118 138 118 M100 150 C108 160 112 172 113 186 M118 138 C124 141 130 141 135 139 M116 148 C122 151 128 151 133 149 M117 158 C122 161 127 161 131 159 M94 208 C104 213 114 222 121 236 M149 223 C152 231 152 238 150 245 M136 214 C142 218 146 224 147 230 M176 82 C178 86 178 90 176 93 M178 124 C180 128 180 132 178 136 M168 265 C171 268 172 272 171 276 M126 288 C130 292 134 295 138 296" fill="none" stroke="${PINK}" stroke-width="0.8" opacity="0.65" stroke-linecap="round"/>
        <path d="M94 133 C94 133 93 136.5 92.5 138.5 C92 140.5 92 142.5 92 144.5 C91.5 146.5 91.5 148.5 92 150.5 C92 152.5 92 154 92.5 156 C93 158 93.5 160.5 94.5 161.5 C95 163 97 164 98 164 C99 164 101 163 101.5 163 C102 163 101.5 163 101.5 163 C101.5 163 102 163 101.5 163 C101 162.5 99 163 98.5 162.5 C97.5 162 97 161.5 97 160.5 C96.5 159.5 97 157.5 97.5 156 C98 154.5 98 152.5 98.5 151 C99 149.5 100 148 100.5 146.5 C101 145.5 102 144 103 142.5 C103.5 141.5 106 139 106 139 C106 139 94 133 94 133 Z" fill="#0d0d0f" stroke="${PINK}" stroke-width="1.1" stroke-linejoin="round"/>
        <path d="M96.5 140 C96 141 95.5 143.5 95 145.5 C94.5 147 94.5 149 94.5 150.5 C94 152.5 94.5 155 94.5 156" fill="none" stroke="${PINK}" stroke-width="0.6" opacity="0.7" stroke-linecap="round"/>
        <path d="M90.5 115 C90.5 115 88 119 86.5 121 C85.5 123 84.5 125.5 84 128 C83 130 82.5 132.5 82 135 C81.5 137 81.5 139.5 81.5 142 C81.5 144.5 81.5 147.5 82 149 C83 151 84.5 152 86 152.5 C87.5 153.5 90 152.5 90.5 152.5 C91.5 152.5 90.5 152.5 90.5 152.5 C90.5 152.5 91.5 152.5 90.5 152 C90 152 88 151.5 87 151 C86 150.5 85.5 150 85.5 148.5 C85.5 147 86.5 144.5 87 143 C88 141 88.5 139 89.5 137.5 C90.5 135.5 92 134 93 132.5 C94 131 95.5 130 97 128.5 C98.5 127.5 101.5 125 101.5 125 C101.5 125 90.5 115 90.5 115 Z" fill="#0d0d0f" stroke="${PINK}" stroke-width="1.1" stroke-linejoin="round"/>
        <path d="M90.5 124 C90 125 88 127.5 87.5 129.5 C86.5 131.5 85.5 133.5 85 136 C84.5 138 84 141 83.5 142" fill="none" stroke="${PINK}" stroke-width="0.6" opacity="0.7" stroke-linecap="round"/>
        <path d="M88.5 98 C88.5 98 85 101.5 83.5 103.5 C82 105.5 80.5 108 79 110 C78 112.5 77 115 76 117 C75 119.5 74.5 122 74 124.5 C73.5 127 73 130 73.5 132 C73.5 134 75 135.5 76.5 136.5 C78 137 80.5 137 81.5 137 C82 137 81.5 137 81.5 137 C81.5 137 82 137 81.5 136.5 C81 136.5 78.5 135.5 77.5 135 C77 134 76.5 133 76.5 131.5 C77 130.5 78.5 128 79.5 126 C80.5 124.5 81.5 122.5 83 121 C84.5 119.5 85.5 118 87.5 116.5 C89 115 90.5 114 92 113 C94 112 97.5 110 97.5 110 C97.5 110 88.5 98 88.5 98 Z" fill="#0d0d0f" stroke="${PINK}" stroke-width="1.1" stroke-linejoin="round"/>
        <path d="M86.5 107 C86 108 83.5 110.5 82 112.5 C81 114.5 79.5 116.5 78.5 118.5 C77.5 120.5 76.5 124 76 125" fill="none" stroke="${PINK}" stroke-width="0.6" opacity="0.7" stroke-linecap="round"/>
        <path d="M88.5 81.5 C88.5 81.5 84.5 84.5 82.5 86 C80.5 87.5 79 89.5 77 91.5 C75.5 93.5 74 96 73 98 C71.5 100 70.5 102.5 70 104.5 C69 107 67.5 110 67.5 112 C68 114 69 116 70 117 C71.5 118 74 118 75 118.5 C75.5 118.5 75 118.5 75 118.5 C75 118.5 75.5 118.5 75 118 C74.5 117.5 72 116.5 71.5 116 C71 115 70.5 114 71 112.5 C71.5 111 73.5 109 74.5 107.5 C76 106 77.5 104.5 79 103 C81 101.5 82.5 100.5 84 99.5 C86 98 87.5 97.5 89.5 96.5 C91.5 96 95.5 94.5 95.5 94.5 C95.5 94.5 88.5 81.5 88.5 81.5 Z" fill="#0d0d0f" stroke="${PINK}" stroke-width="1.1" stroke-linejoin="round"/>
        <path d="M85 90 C84.5 90.5 81.5 93 80 94.5 C78 96 76.5 98 75.5 100 C74 101.5 72 105 71.5 105.5" fill="none" stroke="${PINK}" stroke-width="0.6" opacity="0.7" stroke-linecap="round"/>
        <path d="M91.5 65 C91.5 65 87 67 85 68.5 C83 70 80.5 71.5 79 73 C77 74.5 75 76.5 73.5 78.5 C72 80.5 70.5 82.5 69 84.5 C68 87 66 89.5 66 91.5 C65.5 93.5 66.5 95.5 67.5 97 C68.5 98 71 98.5 72 99 C72.5 99.5 72 99 72 99 C72 99 72.5 99 72 98.5 C71.5 98 69.5 97 69 96 C68.5 95 68.5 93.5 69 92.5 C70 91 72 89.5 73.5 88 C75 87 77 85.5 79 84.5 C80.5 83.5 82.5 82.5 84.5 82 C86 81 88 80.5 90 80 C92 79.5 96.5 79 96.5 79 C96.5 79 91.5 65 91.5 65 Z" fill="#0d0d0f" stroke="${PINK}" stroke-width="1.1" stroke-linejoin="round"/>
        <path d="M87 73 C86 73.5 83 75 81 76.5 C79 77.5 77 79 75.5 81 C74 82.5 71.5 85 71 86" fill="none" stroke="${PINK}" stroke-width="0.6" opacity="0.7" stroke-linecap="round"/>
        <path d="M96 48.5 C96 48.5 91.5 49.5 89.5 50.5 C87 51.5 85 52.5 82.5 53.5 C80.5 55 78.5 56.5 76.5 58 C75 59.5 73 61 71.5 62.5 C70 64.5 68 66.5 67.5 68.5 C66.5 70 67 72.5 67.5 73.5 C68.5 75 70.5 76 71.5 76.5 C72 77 71.5 76.5 71.5 76.5 C71.5 76.5 72 77 71.5 76.5 C71 75.5 69.5 74 69.5 73 C69 72 69 71 70 70 C71 69 73.5 68 75 67 C77 66 79 65.5 80.5 64.5 C82.5 64 84.5 63.5 86.5 63.5 C88 63 90 63 92 63 C94 63 98 63.5 98 63.5 C98 63.5 96 48.5 96 48.5 Z" fill="#0d0d0f" stroke="${PINK}" stroke-width="1.1" stroke-linejoin="round"/>
        <path d="M90.5 55 C89.5 55.5 86 56.5 84 57.5 C82 58 80 59 78 60.5 C76.5 61.5 74 63.5 73 64.5" fill="none" stroke="${PINK}" stroke-width="0.6" opacity="0.7" stroke-linecap="round"/>
        <path d="M104.5 35.5 C104.5 35.5 100 35.5 97.5 35.5 C95.5 35.5 92.5 35.5 90.5 36 C88 36.5 85.5 37 83.5 37.5 C81 38.5 79 39.5 77 40.5 C75 41.5 72 43 71 44.5 C69.5 46 69.5 48 69.5 49.5 C69.5 51 71.5 53 72 53.5 C72.5 54 72 53.5 72 53.5 C72 53.5 72 54 72 53.5 C72 52.5 71 50.5 71 49.5 C71.5 48.5 71.5 47.5 73 47 C74 46.5 76.5 46 78.5 46 C80.5 45.5 82.5 45.5 84.5 45.5 C86.5 45.5 88.5 46 90.5 46.5 C92.5 46.5 94 47 96 48 C97.5 48.5 101.5 50.5 101.5 50.5 C101.5 50.5 104.5 35.5 104.5 35.5 Z" fill="#0d0d0f" stroke="${PINK}" stroke-width="1.1" stroke-linejoin="round"/>
        <path d="M97 40 C96 40 92.5 39.5 90.5 40 C88 40 86 40 84 40.5 C81.5 41 78.5 42 77.5 42.5" fill="none" stroke="${PINK}" stroke-width="0.6" opacity="0.7" stroke-linecap="round"/>
        <path d="M117 28.5 C117 28.5 113.5 26.5 111.5 25.5 C109.5 24.5 107 23.5 105 23 C102.5 22.5 100.5 22 98 22 C96 22 94 22 91.5 22 C89.5 22 86.5 22 85 23 C83.5 24 82 25.5 82 27 C81.5 28 82 30.5 82.5 31 C82.5 32 82.5 31 82.5 31 C82.5 31 82.5 31.5 82.5 31 C82.5 30.5 83 28.5 83.5 27.5 C84 26.5 84.5 26 86 26 C87 26 89.5 26.5 91 27 C93 27.5 94.5 28.5 96.5 29 C98 30 99.5 31 101 32 C102.5 33 103.5 34 105 35.5 C106.5 36.5 109 39.5 109 39.5 C109 39.5 117 28.5 117 28.5 Z" fill="#0d0d0f" stroke="${PINK}" stroke-width="1.1" stroke-linejoin="round"/>
        <path d="M109 29 C108 28.5 105.5 27 103.5 26.5 C101.5 25.5 99.5 25 97.5 24.5 C95.5 24.5 92.5 24 91.5 24" fill="none" stroke="${PINK}" stroke-width="0.6" opacity="0.7" stroke-linecap="round"/>
        <path d="M130.5 26.5 C130.5 26.5 128 23.5 127 22.5 C125.5 21 124 19.5 122 18.5 C120.5 17.5 119 16 117 15.5 C115.5 14.5 113.5 14 112 13 C110 12.5 107.5 12 106 12 C104.5 12 103 13 102 14 C101.5 15 101.5 17 101.5 17.5 C101 18.5 101.5 17.5 101.5 17.5 C101.5 17.5 101 18 101.5 18 C102 17.5 102.5 15.5 103.5 15 C104 14.5 104.5 14.5 105.5 15 C107 15 108.5 16.5 109.5 17.5 C110.5 18.5 112 19.5 113 21 C114 22 115 23.5 116 24.5 C116.5 26 117 27.5 118 28.5 C118.5 30 119.5 33.5 119.5 33.5 C119.5 33.5 130.5 26.5 130.5 26.5 Z" fill="#0d0d0f" stroke="${PINK}" stroke-width="1.1" stroke-linejoin="round"/>
        <path d="M123.5 24.5 C123 24 121 22 120 21 C118.5 19.5 117 18.5 115.5 17.5 C114 16.5 111.5 15.5 111 15" fill="none" stroke="${PINK}" stroke-width="0.6" opacity="0.7" stroke-linecap="round"/>
        <path d="M99 114.5 C99 114.5 97.5 117.5 97 119 C96 121 95.5 122.5 95 124.5 C94.5 126 94.5 128 94 130 C94 131.5 94 133 94 135 C94 137 94 139 94.5 140.5 C95.5 142 96.5 142.5 97.5 143 C98.5 143.5 100.5 143 101 143 C101.5 142.5 101 142.5 101 142.5 C101 142.5 101.5 142.5 101 142.5 C100.5 142.5 99 142.5 98.5 142 C97.5 141.5 97 141 97 140 C97.5 139 98 137 98.5 135.5 C99 134.5 99.5 133 100.5 131.5 C101 130 102 129 102.5 128 C103.5 126.5 104.5 125.5 105.5 124.5 C106.5 123.5 109 121.5 109 121.5 C109 121.5 99 114.5 99 114.5 Z" fill="#0d0d0f" stroke="${PINK}" stroke-width="1.1" stroke-linejoin="round"/>
        <path d="M100 121 C100 122 98.5 124 98 125.5 C97.5 127 97 129 96.5 130.5 C96 132 96 134.5 95.5 135" fill="none" stroke="${PINK}" stroke-width="0.6" opacity="0.7" stroke-linecap="round"/>
        <path d="M98 97.5 C98 97.5 95.5 100.5 94.5 102 C93.5 103.5 92.5 105.5 91.5 107 C90.5 109 90 111 89.5 112.5 C89 114.5 88.5 116 88 118 C88 120 87.5 122.5 87.5 124 C88 125.5 89 126.5 90.5 127.5 C91.5 128 93.5 127.5 94 127.5 C94.5 127.5 94 127.5 94 127.5 C94 127.5 94.5 127.5 94 127.5 C93.5 127 92 127 91 126 C90.5 125.5 90 125 90.5 124 C90.5 122.5 91.5 121 92.5 119.5 C93 118 94 116.5 95 115.5 C96 114 97 113 98.5 112 C99.5 111 100.5 110 102 109 C103 108 106 106.5 106 106.5 C106 106.5 98 97.5 98 97.5 Z" fill="#0d0d0f" stroke="${PINK}" stroke-width="1.1" stroke-linejoin="round"/>
        <path d="M97 104.5 C96.5 105.5 95 107.5 94 109 C93 110.5 92 112 91.5 113.5 C91 115.5 90 118 89.5 118.5" fill="none" stroke="${PINK}" stroke-width="0.6" opacity="0.7" stroke-linecap="round"/>
        <path d="M99 81 C99 81 96 83 94.5 84.5 C93 86 91.5 87.5 90.5 89 C89 90.5 88 92.5 87 94 C86 96 85 97.5 84.5 99.5 C84 101.5 82.5 103.5 82.5 105 C83 107 83.5 108.5 84.5 109 C85.5 110 87.5 110 88.5 110.5 C89 110.5 88.5 110 88.5 110 C88.5 110 89 110.5 88.5 110 C88 110 86 109 85.5 108 C85 107.5 85 106.5 85.5 105.5 C86 104.5 87.5 103 88.5 101.5 C89.5 100.5 90.5 99 92 98 C93 97 94.5 96 96 95 C97.5 94.5 98.5 93.5 100 93 C101.5 92 105 91 105 91 C105 91 99 81 99 81 Z" fill="#0d0d0f" stroke="${PINK}" stroke-width="1.1" stroke-linejoin="round"/>
        <path d="M96.5 87.5 C96 88.5 93.5 90 92.5 91.5 C91 92.5 90 94 89 95.5 C88 97 86.5 99.5 86 100.5" fill="none" stroke="${PINK}" stroke-width="0.6" opacity="0.7" stroke-linecap="round"/>
        <path d="M102 64.5 C102 64.5 98.5 66 97 67 C95 68 93.5 69.5 92 70.5 C90.5 72 89 73.5 87.5 75 C86.5 76.5 85 78 84 79.5 C83 81 81.5 83 81 85 C81 86.5 81.5 88 82 89 C83 90 85 90.5 85.5 91 C86 91.5 85.5 91 85.5 91 C85.5 91 86 91 85.5 91 C85.5 90.5 84 89 83.5 88.5 C83 87.5 83 86.5 83.5 85.5 C84.5 84.5 86 83.5 87.5 82.5 C88.5 81.5 90 80.5 91.5 79.5 C93 79 94.5 78 96 77.5 C97.5 77 99 76.5 101 76.5 C102.5 76 106 75.5 106 75.5 C106 75.5 102 64.5 102 64.5 Z" fill="#0d0d0f" stroke="${PINK}" stroke-width="1.1" stroke-linejoin="round"/>
        <path d="M98.5 70.5 C97.5 71 95 72 93.5 73.5 C92 74.5 90.5 75.5 89 76.5 C88 78 86 80 85.5 80.5" fill="none" stroke="${PINK}" stroke-width="0.6" opacity="0.7" stroke-linecap="round"/>
        <path d="M107.5 50 C107.5 50 104 51 102.5 51.5 C100.5 52 98.5 52.5 97 53.5 C95 54.5 93.5 55.5 92 56.5 C90.5 57.5 89 58.5 88 60 C86.5 61 84.5 62.5 84 64 C83.5 65.5 83.5 67 84 68.5 C84.5 69.5 86.5 70.5 86.5 70.5 C87 71 87 70.5 87 70.5 C87 70.5 87 71 87 70.5 C86.5 70 85.5 68.5 85.5 68 C85.5 67 85.5 66.5 86.5 65.5 C87 65 89 64 90.5 63.5 C92 63 93.5 62.5 95 62 C96.5 62 98 61.5 99.5 61.5 C101 61.5 102.5 61.5 104 61.5 C105.5 61.5 108.5 62 108.5 62 C108.5 62 107.5 50 107.5 50 Z" fill="#0d0d0f" stroke="${PINK}" stroke-width="1.1" stroke-linejoin="round"/>
        <path d="M103 55 C102 55.5 99.5 56 98 56.5 C96 57 94.5 58 93 58.5 C91.5 59.5 89.5 61 89 61.5" fill="none" stroke="${PINK}" stroke-width="0.6" opacity="0.7" stroke-linecap="round"/>
        <path d="M117 39.5 C117 39.5 114 38.5 112 38.5 C110.5 38 108.5 38 106.5 38 C104.5 38 103 38.5 101 38.5 C99.5 39 97.5 39 96 40 C94.5 40.5 92 41 91 42 C90 43 89.5 44.5 89 45.5 C89 46.5 90 48 90.5 48.5 C90.5 49.5 90.5 48.5 90.5 48.5 C90.5 48.5 90.5 49 90.5 48.5 C90.5 48 90.5 46.5 90.5 46 C91 45 91 44.5 92 44 C93 44 95 44 96.5 44.5 C98 44.5 99.5 44.5 101 45 C102.5 45.5 104 45.5 105 46 C106.5 46.5 108 47.5 109 48 C110.5 49 113 50.5 113 50.5 C113 50.5 117 39.5 117 39.5 Z" fill="#0d0d0f" stroke="${PINK}" stroke-width="1.1" stroke-linejoin="round"/>
        <path d="M111 42 C110 42 107.5 41.5 106 41 C104.5 41 102.5 41 101 41 C99.5 41 97 41.5 96 41.5" fill="none" stroke="${PINK}" stroke-width="0.6" opacity="0.7" stroke-linecap="round"/>
        <path d="M130 35 C130 35 127.5 33.5 126.5 32.5 C125 32 123.5 31 122 30.5 C121 30 119.5 29.5 118 29 C116.5 28.5 115 28.5 113.5 28 C112 28 110 27.5 109 28 C107.5 28.5 106.5 29.5 106.5 30 C106 31 106 32.5 106 33 C106 33.5 106 33 106 33 C106 33 106 33.5 106.5 33 C106.5 32.5 107 31.5 107.5 31 C108 30.5 108.5 30 109 30.5 C110 30.5 111 31.5 112.5 32 C113.5 33 114.5 33.5 115.5 34.5 C116.5 35 117 36 118 37 C119 37.5 119.5 38.5 120 39.5 C121 40.5 122 43 122 43 C122 43 130 35 130 35 Z" fill="#0d0d0f" stroke="${PINK}" stroke-width="1.1" stroke-linejoin="round"/>
        <path d="M124 35.5 C123.5 35 122 33.5 120.5 33 C119.5 32 118 31.5 117 31 C115.5 30.5 113.5 30 113 29.5" fill="none" stroke="${PINK}" stroke-width="0.6" opacity="0.7" stroke-linecap="round"/>
        <path d="M117 41 C116 31 122 24 129 27 C133 31 131 38 126 42 Z" fill="#0d0d0f" stroke="${PINK}" stroke-width="1.2"/>
        <path d="M112 40 C115 36.5 123 34.5 128 34 C133 33.5 138.5 36 142 38 C145.5 40 146.5 43.5 150 45 C153.5 46.5 159 45.5 162 47 C165 48.5 167.5 51 168 53 C168.5 55 164 60 164 60 C164 60 152 65 152 65 C152 65 161 68.5 161 71 C161 73.5 152 80 152 80 C152 80 144 86 140 86 C136 86 132 83 128 80 C124 77 120 72.5 117 68 C114 63.5 111 58.5 110 54 C109 49.5 109 43.5 112 40 Z" fill="#0d0d0f" stroke="${PINK}" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="M136 42 Q146 36 155 42 M161 50 Q165 49 166 53 M150 56 Q156 58 160 57 M138 60 C142 66 146 72 150 77" fill="none" stroke="${PINK}" stroke-width="0.8" opacity="0.7" stroke-linecap="round"/>
        <path d="M152 66 C160 63 168 63 177 66 C173 69 170 72 173 77 C165 76 158 72 152 68 Z" fill="${CYAN}"/>
        <path d="M157 61 L159 65 L161 61 Z M162 70 L163 67 L165 70 Z" fill="#f4f4f6" opacity="0.85"/>
        <path d="M140 47 Q146 42 152 46 Q146 50 140 47 Z" fill="#0d0d0f" stroke="${PINK}" stroke-width="1"/><circle cx="147" cy="46.5" r="1.6" fill="${CYAN}"/>
        <path d="M191 74.5 Q196 72 198 70.5 Q193.5 70 189 71.5 Z M195 82 Q200.5 82.5 203 82 Q200 79.5 195 78 Z M188 90.5 Q192.5 94 194.5 95.5 Q193.5 91 190 87.5 Z M191 125.5 Q196 123.5 198 122.5 Q194 121.5 189 122.5 Z M195 134 Q200.5 135 203 135 Q200 132 195 130 Z M188 140.5 Q192 144.5 194 145.5 Q193 141.5 190 137.5 Z M189.5 269.5 Q195 268.5 197.5 268 Q193.5 266 188.5 266.5 Z M191.5 279 Q197 280.5 199.5 281 Q197 277.5 192.5 275 Z M182 283.5 Q185.5 287.5 187.5 289 Q187 285 184 280.5 Z M139.5 301 Q145 300.5 147.5 300.5 Q143.5 298 138.5 297 Z M140.5 308.5 Q145.5 311 148 312 Q145.5 308 141.5 305.5 Z" fill="${CYAN}"/>
    </g>
    <g transform="translate(596 52) scale(-1.25 1.25)">
        <path d="M85.5 194 C85.5 194 70 191 64 187 C58.5 183 53 176 50 169.5 C47.5 163.5 47 156 48 149.5 C49 142.5 55 136 55.5 129.5 C56 122.5 53.5 114.5 51 109 C48.5 104 41.5 97 41.5 97 C41.5 97 38.5 99 38.5 99 C38.5 99 45 106 47 111 C49 116 51 122.5 50.5 128.5 C49.5 135 43 141.5 42 148.5 C41 156 41 165 44 172.5 C47 179.5 53.5 188 60 193 C66 198 82.5 202 82.5 202 C82.5 202 85.5 194 85.5 194 Z" fill="#0d0d0f" stroke="${PINK}" stroke-width="1.4" stroke-linejoin="round"/>
        <path d="M45 96.5 C45 96.5 43.5 94 43 92.5 C42 91.5 41 90 40 89 C39 87.5 38 86.5 37 85.5 C35.5 84.5 34.5 84 33 83 C32 82.5 30 81.5 29 81.5 C27.5 81 26.5 81.5 25.5 82.5 C25 83 24.5 84.5 24.5 85 C24.5 85.5 24.5 85 24.5 85 C24.5 85 24.5 85.5 24.5 85 C25 84.5 26 83.5 26.5 83.5 C27 83 27.5 83 28.5 83.5 C29 84 30 85 30.5 86 C31.5 87 32 88 33 89 C33.5 90 34 91 34 92.5 C34.5 93.5 35 94.5 35 95.5 C35 97 35 99.5 35 99.5 C35 99.5 45 96.5 45 96.5 Z M43 93.5 C43 93.5 40 92 38.5 91.5 C37 91 35 90.5 33.5 90 C32 90 30 90 28.5 90 C27 90 25.5 90 23.5 90.5 C22 90.5 20 91 19 91.5 C17.5 92.5 17 94 17 95 C16.5 96 17.5 97.5 17.5 98 C18 98.5 18 98 18 98 C18 98 18 98.5 18 98 C18 97.5 18 96 18 95 C18.5 94.5 19 94 20 94 C20.5 94 22.5 94 23.5 94.5 C25 94.5 26.5 95 27.5 95.5 C29 96 30 96.5 31 97.5 C32 98 33 98.5 34 99.5 C35 100.5 37 102.5 37 102.5 C37 102.5 43 93.5 43 93.5 Z M39 93 C39 93 36 94 34.5 95 C33.5 95.5 32 96.5 31 97.5 C29.5 98.5 28.5 99.5 27.5 101 C26.5 102 25.5 103 25 104.5 C24 105.5 23 107.5 23 108.5 C22.5 109.5 23 111 24 111.5 C24.5 112.5 26 113 26.5 113 C27 113 26.5 113 26.5 113 C26.5 113 27 113 26.5 113 C26 112.5 25 111.5 25 111 C24.5 110.5 24.5 110 25 109 C25.5 108.5 26.5 107.5 27.5 107 C28.5 106 29.5 105.5 31 105 C32 104.5 33 104 34 103.5 C35 103.5 36.5 103 37.5 103 C38.5 103 41 103 41 103 C41 103 39 93 39 93 Z" fill="#0d0d0f" stroke="${PINK}" stroke-width="1.1" stroke-linejoin="round"/>
        <path d="M40 94 C39.5 93 38.5 91.5 38 90 C37 89 36 88 35.5 87 C34.5 86 32.5 84.5 32 84 M37 94.5 C36 94 34 93.5 32.5 93 C31 92.5 29.5 92 28 92 C26.5 92 24.5 92 23.5 92 M36 98 C35 98.5 33 99 32 100 C31 100.5 30 101.5 28.5 102.5 C27.5 103 26.5 105 26 105.5" fill="none" stroke="${PINK}" stroke-width="0.6" opacity="0.7" stroke-linecap="round"/>
        <path d="M112 40 C115.5 38 123 34.5 128 34 C133 33.5 138.5 36 142 38 C145.5 40 146.5 43.5 150 45 C153.5 46.5 159 45.5 162 47 C165 48.5 167.5 51 168 53 C168.5 55 164 60 164 60 C164 60 152 65 152 65 C152 65 161 68.5 161 71 C161 73.5 152 80 152 80 C152 80 141 84 140 86 C139 88 143 92 147 92 C151 92 159 87.5 164 85 C169 82.5 174 80.5 178 78 C182 75.5 189 71 189 71 C189 71 195 79 195 79 C195 79 187 90 187 90 C187 90 176.5 94 171 97 C165.5 100 157 104 153 107 C149 110 148 112 148 114 C148 116 150 118.5 154 120 C158 121.5 166.5 121.5 172 122 C177.5 122.5 188 122 188 122 C188 122 195 131 195 131 C195 131 187 140 187 140 C187 140 174 139 168 139 C162 139 154.5 138 150 141 C145.5 144 145 151.5 142 158 C139 164.5 133.5 173.5 132 180 C130.5 186.5 131.5 191.5 134 196 C136.5 200.5 141.5 201.5 146 206 C150.5 210.5 157 216 160 222 C163 228 161 235.5 163 242 C165 248.5 168 257 172 261 C176 265 186 266 186 266 C186 266 192 276 192 276 C192 276 177 282 177 282 C177 282 163 276.5 158 271 C153 265.5 149.5 255.5 146 249 C142.5 242.5 139.5 234.5 136 231 C132.5 227.5 126.5 225.5 124 229 C121.5 232.5 122 242.5 122 252 C122 261.5 121 277.5 124 285 C127 292.5 139 298 139 298 C139 298 141 309 141 309 C141 309 104 310 104 310 C104 310 101 302.5 100 296 C99 289.5 99.5 278.5 98 270 C96.5 261.5 93 254.5 90 246 C87 237.5 81.5 228.5 80 220 C78.5 211.5 79 204.5 80 196 C81 187.5 83.5 177.5 86 168 C88.5 158.5 92 147.5 94 138 C96 128.5 97 119.5 98 110 C99 100.5 99 89 100 80 C101 71 102.5 62 104 56 C105.5 50 106.5 47.5 108 45 C109.5 42.5 108.5 42 112 40 Z" fill="#0d0d0f" stroke="${PINK}" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M108 104 C116 112 126 118 138 118 M100 150 C108 160 112 172 113 186 M118 138 C124 141 130 141 135 139 M116 148 C122 151 128 151 133 149 M117 158 C122 161 127 161 131 159 M94 208 C104 213 114 222 121 236 M149 223 C152 231 152 238 150 245 M136 214 C142 218 146 224 147 230 M176 82 C178 86 178 90 176 93 M178 124 C180 128 180 132 178 136 M168 265 C171 268 172 272 171 276 M126 288 C130 292 134 295 138 296" fill="none" stroke="${PINK}" stroke-width="0.8" opacity="0.65" stroke-linecap="round"/>
        <path d="M94 133 C94 133 93 136.5 92.5 138.5 C92 140.5 92 142.5 92 144.5 C91.5 146.5 91.5 148.5 92 150.5 C92 152.5 92 154 92.5 156 C93 158 93.5 160.5 94.5 161.5 C95 163 97 164 98 164 C99 164 101 163 101.5 163 C102 163 101.5 163 101.5 163 C101.5 163 102 163 101.5 163 C101 162.5 99 163 98.5 162.5 C97.5 162 97 161.5 97 160.5 C96.5 159.5 97 157.5 97.5 156 C98 154.5 98 152.5 98.5 151 C99 149.5 100 148 100.5 146.5 C101 145.5 102 144 103 142.5 C103.5 141.5 106 139 106 139 C106 139 94 133 94 133 Z" fill="#0d0d0f" stroke="${PINK}" stroke-width="1.1" stroke-linejoin="round"/>
        <path d="M96.5 140 C96 141 95.5 143.5 95 145.5 C94.5 147 94.5 149 94.5 150.5 C94 152.5 94.5 155 94.5 156" fill="none" stroke="${PINK}" stroke-width="0.6" opacity="0.7" stroke-linecap="round"/>
        <path d="M90.5 115 C90.5 115 88 119 86.5 121 C85.5 123 84.5 125.5 84 128 C83 130 82.5 132.5 82 135 C81.5 137 81.5 139.5 81.5 142 C81.5 144.5 81.5 147.5 82 149 C83 151 84.5 152 86 152.5 C87.5 153.5 90 152.5 90.5 152.5 C91.5 152.5 90.5 152.5 90.5 152.5 C90.5 152.5 91.5 152.5 90.5 152 C90 152 88 151.5 87 151 C86 150.5 85.5 150 85.5 148.5 C85.5 147 86.5 144.5 87 143 C88 141 88.5 139 89.5 137.5 C90.5 135.5 92 134 93 132.5 C94 131 95.5 130 97 128.5 C98.5 127.5 101.5 125 101.5 125 C101.5 125 90.5 115 90.5 115 Z" fill="#0d0d0f" stroke="${PINK}" stroke-width="1.1" stroke-linejoin="round"/>
        <path d="M90.5 124 C90 125 88 127.5 87.5 129.5 C86.5 131.5 85.5 133.5 85 136 C84.5 138 84 141 83.5 142" fill="none" stroke="${PINK}" stroke-width="0.6" opacity="0.7" stroke-linecap="round"/>
        <path d="M88.5 98 C88.5 98 85 101.5 83.5 103.5 C82 105.5 80.5 108 79 110 C78 112.5 77 115 76 117 C75 119.5 74.5 122 74 124.5 C73.5 127 73 130 73.5 132 C73.5 134 75 135.5 76.5 136.5 C78 137 80.5 137 81.5 137 C82 137 81.5 137 81.5 137 C81.5 137 82 137 81.5 136.5 C81 136.5 78.5 135.5 77.5 135 C77 134 76.5 133 76.5 131.5 C77 130.5 78.5 128 79.5 126 C80.5 124.5 81.5 122.5 83 121 C84.5 119.5 85.5 118 87.5 116.5 C89 115 90.5 114 92 113 C94 112 97.5 110 97.5 110 C97.5 110 88.5 98 88.5 98 Z" fill="#0d0d0f" stroke="${PINK}" stroke-width="1.1" stroke-linejoin="round"/>
        <path d="M86.5 107 C86 108 83.5 110.5 82 112.5 C81 114.5 79.5 116.5 78.5 118.5 C77.5 120.5 76.5 124 76 125" fill="none" stroke="${PINK}" stroke-width="0.6" opacity="0.7" stroke-linecap="round"/>
        <path d="M88.5 81.5 C88.5 81.5 84.5 84.5 82.5 86 C80.5 87.5 79 89.5 77 91.5 C75.5 93.5 74 96 73 98 C71.5 100 70.5 102.5 70 104.5 C69 107 67.5 110 67.5 112 C68 114 69 116 70 117 C71.5 118 74 118 75 118.5 C75.5 118.5 75 118.5 75 118.5 C75 118.5 75.5 118.5 75 118 C74.5 117.5 72 116.5 71.5 116 C71 115 70.5 114 71 112.5 C71.5 111 73.5 109 74.5 107.5 C76 106 77.5 104.5 79 103 C81 101.5 82.5 100.5 84 99.5 C86 98 87.5 97.5 89.5 96.5 C91.5 96 95.5 94.5 95.5 94.5 C95.5 94.5 88.5 81.5 88.5 81.5 Z" fill="#0d0d0f" stroke="${PINK}" stroke-width="1.1" stroke-linejoin="round"/>
        <path d="M85 90 C84.5 90.5 81.5 93 80 94.5 C78 96 76.5 98 75.5 100 C74 101.5 72 105 71.5 105.5" fill="none" stroke="${PINK}" stroke-width="0.6" opacity="0.7" stroke-linecap="round"/>
        <path d="M91.5 65 C91.5 65 87 67 85 68.5 C83 70 80.5 71.5 79 73 C77 74.5 75 76.5 73.5 78.5 C72 80.5 70.5 82.5 69 84.5 C68 87 66 89.5 66 91.5 C65.5 93.5 66.5 95.5 67.5 97 C68.5 98 71 98.5 72 99 C72.5 99.5 72 99 72 99 C72 99 72.5 99 72 98.5 C71.5 98 69.5 97 69 96 C68.5 95 68.5 93.5 69 92.5 C70 91 72 89.5 73.5 88 C75 87 77 85.5 79 84.5 C80.5 83.5 82.5 82.5 84.5 82 C86 81 88 80.5 90 80 C92 79.5 96.5 79 96.5 79 C96.5 79 91.5 65 91.5 65 Z" fill="#0d0d0f" stroke="${PINK}" stroke-width="1.1" stroke-linejoin="round"/>
        <path d="M87 73 C86 73.5 83 75 81 76.5 C79 77.5 77 79 75.5 81 C74 82.5 71.5 85 71 86" fill="none" stroke="${PINK}" stroke-width="0.6" opacity="0.7" stroke-linecap="round"/>
        <path d="M96 48.5 C96 48.5 91.5 49.5 89.5 50.5 C87 51.5 85 52.5 82.5 53.5 C80.5 55 78.5 56.5 76.5 58 C75 59.5 73 61 71.5 62.5 C70 64.5 68 66.5 67.5 68.5 C66.5 70 67 72.5 67.5 73.5 C68.5 75 70.5 76 71.5 76.5 C72 77 71.5 76.5 71.5 76.5 C71.5 76.5 72 77 71.5 76.5 C71 75.5 69.5 74 69.5 73 C69 72 69 71 70 70 C71 69 73.5 68 75 67 C77 66 79 65.5 80.5 64.5 C82.5 64 84.5 63.5 86.5 63.5 C88 63 90 63 92 63 C94 63 98 63.5 98 63.5 C98 63.5 96 48.5 96 48.5 Z" fill="#0d0d0f" stroke="${PINK}" stroke-width="1.1" stroke-linejoin="round"/>
        <path d="M90.5 55 C89.5 55.5 86 56.5 84 57.5 C82 58 80 59 78 60.5 C76.5 61.5 74 63.5 73 64.5" fill="none" stroke="${PINK}" stroke-width="0.6" opacity="0.7" stroke-linecap="round"/>
        <path d="M104.5 35.5 C104.5 35.5 100 35.5 97.5 35.5 C95.5 35.5 92.5 35.5 90.5 36 C88 36.5 85.5 37 83.5 37.5 C81 38.5 79 39.5 77 40.5 C75 41.5 72 43 71 44.5 C69.5 46 69.5 48 69.5 49.5 C69.5 51 71.5 53 72 53.5 C72.5 54 72 53.5 72 53.5 C72 53.5 72 54 72 53.5 C72 52.5 71 50.5 71 49.5 C71.5 48.5 71.5 47.5 73 47 C74 46.5 76.5 46 78.5 46 C80.5 45.5 82.5 45.5 84.5 45.5 C86.5 45.5 88.5 46 90.5 46.5 C92.5 46.5 94 47 96 48 C97.5 48.5 101.5 50.5 101.5 50.5 C101.5 50.5 104.5 35.5 104.5 35.5 Z" fill="#0d0d0f" stroke="${PINK}" stroke-width="1.1" stroke-linejoin="round"/>
        <path d="M97 40 C96 40 92.5 39.5 90.5 40 C88 40 86 40 84 40.5 C81.5 41 78.5 42 77.5 42.5" fill="none" stroke="${PINK}" stroke-width="0.6" opacity="0.7" stroke-linecap="round"/>
        <path d="M117 28.5 C117 28.5 113.5 26.5 111.5 25.5 C109.5 24.5 107 23.5 105 23 C102.5 22.5 100.5 22 98 22 C96 22 94 22 91.5 22 C89.5 22 86.5 22 85 23 C83.5 24 82 25.5 82 27 C81.5 28 82 30.5 82.5 31 C82.5 32 82.5 31 82.5 31 C82.5 31 82.5 31.5 82.5 31 C82.5 30.5 83 28.5 83.5 27.5 C84 26.5 84.5 26 86 26 C87 26 89.5 26.5 91 27 C93 27.5 94.5 28.5 96.5 29 C98 30 99.5 31 101 32 C102.5 33 103.5 34 105 35.5 C106.5 36.5 109 39.5 109 39.5 C109 39.5 117 28.5 117 28.5 Z" fill="#0d0d0f" stroke="${PINK}" stroke-width="1.1" stroke-linejoin="round"/>
        <path d="M109 29 C108 28.5 105.5 27 103.5 26.5 C101.5 25.5 99.5 25 97.5 24.5 C95.5 24.5 92.5 24 91.5 24" fill="none" stroke="${PINK}" stroke-width="0.6" opacity="0.7" stroke-linecap="round"/>
        <path d="M130.5 26.5 C130.5 26.5 128 23.5 127 22.5 C125.5 21 124 19.5 122 18.5 C120.5 17.5 119 16 117 15.5 C115.5 14.5 113.5 14 112 13 C110 12.5 107.5 12 106 12 C104.5 12 103 13 102 14 C101.5 15 101.5 17 101.5 17.5 C101 18.5 101.5 17.5 101.5 17.5 C101.5 17.5 101 18 101.5 18 C102 17.5 102.5 15.5 103.5 15 C104 14.5 104.5 14.5 105.5 15 C107 15 108.5 16.5 109.5 17.5 C110.5 18.5 112 19.5 113 21 C114 22 115 23.5 116 24.5 C116.5 26 117 27.5 118 28.5 C118.5 30 119.5 33.5 119.5 33.5 C119.5 33.5 130.5 26.5 130.5 26.5 Z" fill="#0d0d0f" stroke="${PINK}" stroke-width="1.1" stroke-linejoin="round"/>
        <path d="M123.5 24.5 C123 24 121 22 120 21 C118.5 19.5 117 18.5 115.5 17.5 C114 16.5 111.5 15.5 111 15" fill="none" stroke="${PINK}" stroke-width="0.6" opacity="0.7" stroke-linecap="round"/>
        <path d="M99 114.5 C99 114.5 97.5 117.5 97 119 C96 121 95.5 122.5 95 124.5 C94.5 126 94.5 128 94 130 C94 131.5 94 133 94 135 C94 137 94 139 94.5 140.5 C95.5 142 96.5 142.5 97.5 143 C98.5 143.5 100.5 143 101 143 C101.5 142.5 101 142.5 101 142.5 C101 142.5 101.5 142.5 101 142.5 C100.5 142.5 99 142.5 98.5 142 C97.5 141.5 97 141 97 140 C97.5 139 98 137 98.5 135.5 C99 134.5 99.5 133 100.5 131.5 C101 130 102 129 102.5 128 C103.5 126.5 104.5 125.5 105.5 124.5 C106.5 123.5 109 121.5 109 121.5 C109 121.5 99 114.5 99 114.5 Z" fill="#0d0d0f" stroke="${PINK}" stroke-width="1.1" stroke-linejoin="round"/>
        <path d="M100 121 C100 122 98.5 124 98 125.5 C97.5 127 97 129 96.5 130.5 C96 132 96 134.5 95.5 135" fill="none" stroke="${PINK}" stroke-width="0.6" opacity="0.7" stroke-linecap="round"/>
        <path d="M98 97.5 C98 97.5 95.5 100.5 94.5 102 C93.5 103.5 92.5 105.5 91.5 107 C90.5 109 90 111 89.5 112.5 C89 114.5 88.5 116 88 118 C88 120 87.5 122.5 87.5 124 C88 125.5 89 126.5 90.5 127.5 C91.5 128 93.5 127.5 94 127.5 C94.5 127.5 94 127.5 94 127.5 C94 127.5 94.5 127.5 94 127.5 C93.5 127 92 127 91 126 C90.5 125.5 90 125 90.5 124 C90.5 122.5 91.5 121 92.5 119.5 C93 118 94 116.5 95 115.5 C96 114 97 113 98.5 112 C99.5 111 100.5 110 102 109 C103 108 106 106.5 106 106.5 C106 106.5 98 97.5 98 97.5 Z" fill="#0d0d0f" stroke="${PINK}" stroke-width="1.1" stroke-linejoin="round"/>
        <path d="M97 104.5 C96.5 105.5 95 107.5 94 109 C93 110.5 92 112 91.5 113.5 C91 115.5 90 118 89.5 118.5" fill="none" stroke="${PINK}" stroke-width="0.6" opacity="0.7" stroke-linecap="round"/>
        <path d="M99 81 C99 81 96 83 94.5 84.5 C93 86 91.5 87.5 90.5 89 C89 90.5 88 92.5 87 94 C86 96 85 97.5 84.5 99.5 C84 101.5 82.5 103.5 82.5 105 C83 107 83.5 108.5 84.5 109 C85.5 110 87.5 110 88.5 110.5 C89 110.5 88.5 110 88.5 110 C88.5 110 89 110.5 88.5 110 C88 110 86 109 85.5 108 C85 107.5 85 106.5 85.5 105.5 C86 104.5 87.5 103 88.5 101.5 C89.5 100.5 90.5 99 92 98 C93 97 94.5 96 96 95 C97.5 94.5 98.5 93.5 100 93 C101.5 92 105 91 105 91 C105 91 99 81 99 81 Z" fill="#0d0d0f" stroke="${PINK}" stroke-width="1.1" stroke-linejoin="round"/>
        <path d="M96.5 87.5 C96 88.5 93.5 90 92.5 91.5 C91 92.5 90 94 89 95.5 C88 97 86.5 99.5 86 100.5" fill="none" stroke="${PINK}" stroke-width="0.6" opacity="0.7" stroke-linecap="round"/>
        <path d="M102 64.5 C102 64.5 98.5 66 97 67 C95 68 93.5 69.5 92 70.5 C90.5 72 89 73.5 87.5 75 C86.5 76.5 85 78 84 79.5 C83 81 81.5 83 81 85 C81 86.5 81.5 88 82 89 C83 90 85 90.5 85.5 91 C86 91.5 85.5 91 85.5 91 C85.5 91 86 91 85.5 91 C85.5 90.5 84 89 83.5 88.5 C83 87.5 83 86.5 83.5 85.5 C84.5 84.5 86 83.5 87.5 82.5 C88.5 81.5 90 80.5 91.5 79.5 C93 79 94.5 78 96 77.5 C97.5 77 99 76.5 101 76.5 C102.5 76 106 75.5 106 75.5 C106 75.5 102 64.5 102 64.5 Z" fill="#0d0d0f" stroke="${PINK}" stroke-width="1.1" stroke-linejoin="round"/>
        <path d="M98.5 70.5 C97.5 71 95 72 93.5 73.5 C92 74.5 90.5 75.5 89 76.5 C88 78 86 80 85.5 80.5" fill="none" stroke="${PINK}" stroke-width="0.6" opacity="0.7" stroke-linecap="round"/>
        <path d="M107.5 50 C107.5 50 104 51 102.5 51.5 C100.5 52 98.5 52.5 97 53.5 C95 54.5 93.5 55.5 92 56.5 C90.5 57.5 89 58.5 88 60 C86.5 61 84.5 62.5 84 64 C83.5 65.5 83.5 67 84 68.5 C84.5 69.5 86.5 70.5 86.5 70.5 C87 71 87 70.5 87 70.5 C87 70.5 87 71 87 70.5 C86.5 70 85.5 68.5 85.5 68 C85.5 67 85.5 66.5 86.5 65.5 C87 65 89 64 90.5 63.5 C92 63 93.5 62.5 95 62 C96.5 62 98 61.5 99.5 61.5 C101 61.5 102.5 61.5 104 61.5 C105.5 61.5 108.5 62 108.5 62 C108.5 62 107.5 50 107.5 50 Z" fill="#0d0d0f" stroke="${PINK}" stroke-width="1.1" stroke-linejoin="round"/>
        <path d="M103 55 C102 55.5 99.5 56 98 56.5 C96 57 94.5 58 93 58.5 C91.5 59.5 89.5 61 89 61.5" fill="none" stroke="${PINK}" stroke-width="0.6" opacity="0.7" stroke-linecap="round"/>
        <path d="M117 39.5 C117 39.5 114 38.5 112 38.5 C110.5 38 108.5 38 106.5 38 C104.5 38 103 38.5 101 38.5 C99.5 39 97.5 39 96 40 C94.5 40.5 92 41 91 42 C90 43 89.5 44.5 89 45.5 C89 46.5 90 48 90.5 48.5 C90.5 49.5 90.5 48.5 90.5 48.5 C90.5 48.5 90.5 49 90.5 48.5 C90.5 48 90.5 46.5 90.5 46 C91 45 91 44.5 92 44 C93 44 95 44 96.5 44.5 C98 44.5 99.5 44.5 101 45 C102.5 45.5 104 45.5 105 46 C106.5 46.5 108 47.5 109 48 C110.5 49 113 50.5 113 50.5 C113 50.5 117 39.5 117 39.5 Z" fill="#0d0d0f" stroke="${PINK}" stroke-width="1.1" stroke-linejoin="round"/>
        <path d="M111 42 C110 42 107.5 41.5 106 41 C104.5 41 102.5 41 101 41 C99.5 41 97 41.5 96 41.5" fill="none" stroke="${PINK}" stroke-width="0.6" opacity="0.7" stroke-linecap="round"/>
        <path d="M130 35 C130 35 127.5 33.5 126.5 32.5 C125 32 123.5 31 122 30.5 C121 30 119.5 29.5 118 29 C116.5 28.5 115 28.5 113.5 28 C112 28 110 27.5 109 28 C107.5 28.5 106.5 29.5 106.5 30 C106 31 106 32.5 106 33 C106 33.5 106 33 106 33 C106 33 106 33.5 106.5 33 C106.5 32.5 107 31.5 107.5 31 C108 30.5 108.5 30 109 30.5 C110 30.5 111 31.5 112.5 32 C113.5 33 114.5 33.5 115.5 34.5 C116.5 35 117 36 118 37 C119 37.5 119.5 38.5 120 39.5 C121 40.5 122 43 122 43 C122 43 130 35 130 35 Z" fill="#0d0d0f" stroke="${PINK}" stroke-width="1.1" stroke-linejoin="round"/>
        <path d="M124 35.5 C123.5 35 122 33.5 120.5 33 C119.5 32 118 31.5 117 31 C115.5 30.5 113.5 30 113 29.5" fill="none" stroke="${PINK}" stroke-width="0.6" opacity="0.7" stroke-linecap="round"/>
        <path d="M117 41 C116 31 122 24 129 27 C133 31 131 38 126 42 Z" fill="#0d0d0f" stroke="${PINK}" stroke-width="1.2"/>
        <path d="M112 40 C115 36.5 123 34.5 128 34 C133 33.5 138.5 36 142 38 C145.5 40 146.5 43.5 150 45 C153.5 46.5 159 45.5 162 47 C165 48.5 167.5 51 168 53 C168.5 55 164 60 164 60 C164 60 152 65 152 65 C152 65 161 68.5 161 71 C161 73.5 152 80 152 80 C152 80 144 86 140 86 C136 86 132 83 128 80 C124 77 120 72.5 117 68 C114 63.5 111 58.5 110 54 C109 49.5 109 43.5 112 40 Z" fill="#0d0d0f" stroke="${PINK}" stroke-width="1.5" stroke-linejoin="round"/>
        <path d="M136 42 Q146 36 155 42 M161 50 Q165 49 166 53 M150 56 Q156 58 160 57 M138 60 C142 66 146 72 150 77" fill="none" stroke="${PINK}" stroke-width="0.8" opacity="0.7" stroke-linecap="round"/>
        <path d="M152 66 C160 63 168 63 177 66 C173 69 170 72 173 77 C165 76 158 72 152 68 Z" fill="${CYAN}"/>
        <path d="M157 61 L159 65 L161 61 Z M162 70 L163 67 L165 70 Z" fill="#f4f4f6" opacity="0.85"/>
        <path d="M140 47 Q146 42 152 46 Q146 50 140 47 Z" fill="#0d0d0f" stroke="${PINK}" stroke-width="1"/><circle cx="147" cy="46.5" r="1.6" fill="${CYAN}"/>
        <path d="M191 74.5 Q196 72 198 70.5 Q193.5 70 189 71.5 Z M195 82 Q200.5 82.5 203 82 Q200 79.5 195 78 Z M188 90.5 Q192.5 94 194.5 95.5 Q193.5 91 190 87.5 Z M191 125.5 Q196 123.5 198 122.5 Q194 121.5 189 122.5 Z M195 134 Q200.5 135 203 135 Q200 132 195 130 Z M188 140.5 Q192 144.5 194 145.5 Q193 141.5 190 137.5 Z M189.5 269.5 Q195 268.5 197.5 268 Q193.5 266 188.5 266.5 Z M191.5 279 Q197 280.5 199.5 281 Q197 277.5 192.5 275 Z M182 283.5 Q185.5 287.5 187.5 289 Q187 285 184 280.5 Z M139.5 301 Q145 300.5 147.5 300.5 Q143.5 298 138.5 297 Z M140.5 308.5 Q145.5 311 148 312 Q145.5 308 141.5 305.5 Z" fill="${CYAN}"/>
    </g>
    <!-- coronet -->
    <g transform="translate(200 40) scale(1.3) translate(-200 -40)">
    <path transform="translate(200 24) scale(1.3)" d="M0 -30 C6 -22 9 -14 7 -6 C6 -2 3 0 0 2 C-3 0 -6 -2 -7 -6 C-9 -14 -6 -22 0 -30 Z M4 -1 C10 -8 13 -18 20 -20 C25 -21 28 -16 25 -11 C24 -9 21 -10 22 -12 C22 -15 19 -16 17 -13 C14 -9 11 -3 7 1 Z M-4 -1 C-10 -8 -13 -18 -20 -20 C-25 -21 -28 -16 -25 -11 C-24 -9 -21 -10 -22 -12 C-22 -15 -19 -16 -17 -13 C-14 -9 -11 -3 -7 1 Z M-9 1 H9 V4.5 H-9 Z M-3 4.5 L0 11 L3 4.5 Z M-4 4.5 C-8 5 -11 9 -9 12 C-7 10 -5 8 -2 5.5 Z M4 4.5 C8 5 11 9 9 12 C7 10 5 8 2 5.5 Z" fill="#0d0d0f" stroke="${PINK}" stroke-width="0.7" stroke-linejoin="round"/><path transform="translate(150 21) scale(1.0)" d="M0 -30 C6 -22 9 -14 7 -6 C6 -2 3 0 0 2 C-3 0 -6 -2 -7 -6 C-9 -14 -6 -22 0 -30 Z M4 -1 C10 -8 13 -18 20 -20 C25 -21 28 -16 25 -11 C24 -9 21 -10 22 -12 C22 -15 19 -16 17 -13 C14 -9 11 -3 7 1 Z M-4 -1 C-10 -8 -13 -18 -20 -20 C-25 -21 -28 -16 -25 -11 C-24 -9 -21 -10 -22 -12 C-22 -15 -19 -16 -17 -13 C-14 -9 -11 -3 -7 1 Z M-9 1 H9 V4.5 H-9 Z M-3 4.5 L0 11 L3 4.5 Z M-4 4.5 C-8 5 -11 9 -9 12 C-7 10 -5 8 -2 5.5 Z M4 4.5 C8 5 11 9 9 12 C7 10 5 8 2 5.5 Z" fill="#0d0d0f" stroke="${PINK}" stroke-width="0.9" stroke-linejoin="round"/><path transform="translate(250 21) scale(1.0)" d="M0 -30 C6 -22 9 -14 7 -6 C6 -2 3 0 0 2 C-3 0 -6 -2 -7 -6 C-9 -14 -6 -22 0 -30 Z M4 -1 C10 -8 13 -18 20 -20 C25 -21 28 -16 25 -11 C24 -9 21 -10 22 -12 C22 -15 19 -16 17 -13 C14 -9 11 -3 7 1 Z M-4 -1 C-10 -8 -13 -18 -20 -20 C-25 -21 -28 -16 -25 -11 C-24 -9 -21 -10 -22 -12 C-22 -15 -19 -16 -17 -13 C-14 -9 -11 -3 -7 1 Z M-9 1 H9 V4.5 H-9 Z M-3 4.5 L0 11 L3 4.5 Z M-4 4.5 C-8 5 -11 9 -9 12 C-7 10 -5 8 -2 5.5 Z M4 4.5 C8 5 11 9 9 12 C7 10 5 8 2 5.5 Z" fill="#0d0d0f" stroke="${PINK}" stroke-width="0.9" stroke-linejoin="round"/><path d="M175 23.3 V11.3" stroke="${PINK}" stroke-width="1.2"/><circle cx="175" cy="7.7" r="3.6" fill="#f4f4f6" opacity="0.85"/><path d="M225 23.3 V11.3" stroke="${PINK}" stroke-width="1.2"/><circle cx="225" cy="7.7" r="3.6" fill="#f4f4f6" opacity="0.85"/><path d="M126 17.5 V5.5" stroke="${PINK}" stroke-width="1.2"/><circle cx="126" cy="2.5" r="3" fill="#f4f4f6" opacity="0.85"/><path d="M274 17.5 V5.5" stroke="${PINK}" stroke-width="1.2"/><circle cx="274" cy="2.5" r="3" fill="#f4f4f6" opacity="0.85"/><path d="M118 16 Q200 32 282 16 L282 31 Q200 47 118 31 Z" fill="#0d0d0f" stroke="${PINK}" stroke-width="1.3"/><path d="M120 19.5 Q200 35.5 280 19.5 M120 27.5 Q200 43.5 280 27.5" fill="none" stroke="${PINK}" stroke-width="0.6" opacity="0.6"/><ellipse cx="140" cy="27.2" rx="3.4" ry="2.8" fill="${CYAN}" stroke="${PINK}" stroke-width="0.6"/><path d="M170 26.9 L173.2 30.4 L170 33.9 L166.8 30.4 Z" fill="#f4f4f6" opacity="0.85"/><ellipse cx="200" cy="31.5" rx="4.2" ry="2.8" fill="${CYAN}" stroke="${PINK}" stroke-width="0.6"/><path d="M230 26.9 L233.2 30.4 L230 33.9 L226.8 30.4 Z" fill="#f4f4f6" opacity="0.85"/><ellipse cx="260" cy="27.2" rx="3.4" ry="2.8" fill="${CYAN}" stroke="${PINK}" stroke-width="0.6"/>
    </g>
    <!-- motto ribbon -->
    <path d="M62 440 L16 446 L32 461 L16 476 L62 470 Z M338 440 L384 446 L368 461 L384 476 L338 470 Z" fill="url(#k-gules)" stroke="${CYAN}" stroke-width="1.3" stroke-linejoin="round"/><path d="M50 460 L62 470 L62 460 Z M350 460 L338 470 L338 460 Z" fill="#050505" stroke="${CYAN}" stroke-width="1"/><path d="M50 430 L60 431.7 L70 433.4 L80 434.9 L90 436.2 L100 437.5 L110 438.6 L120 439.7 L130 440.6 L140 441.3 L150 442 L160 442.5 L170 443 L180 443.3 L190 443.4 L200 443.5 L210 443.4 L220 443.3 L230 443 L240 442.5 L250 442 L260 441.3 L270 440.6 L280 439.7 L290 438.6 L300 437.5 L310 436.2 L320 434.9 L330 433.4 L340 431.7 L350 430 L350 460 L340 461.7 L330 463.4 L320 464.9 L310 466.2 L300 467.5 L290 468.6 L280 469.7 L270 470.6 L260 471.3 L250 472 L240 472.5 L230 473 L220 473.3 L210 473.4 L200 473.5 L190 473.4 L180 473.3 L170 473 L160 472.5 L150 472 L140 471.3 L130 470.6 L120 469.7 L110 468.6 L100 467.5 L90 466.2 L80 464.9 L70 463.4 L60 461.7 L50 460 Z" fill="#160607" stroke="${CYAN}" stroke-width="1.5" stroke-linejoin="round"/><path d="M50 433.5 L60 435.2 L70 436.9 L80 438.4 L90 439.7 L100 441 L110 442.1 L120 443.2 L130 444.1 L140 444.8 L150 445.5 L160 446 L170 446.5 L180 446.8 L190 446.9 L200 447 L210 446.9 L220 446.8 L230 446.5 L240 446 L250 445.5 L260 444.8 L270 444.1 L280 443.2 L290 442.1 L300 441 L310 439.7 L320 438.4 L330 436.9 L340 435.2 L350 433.5 M350 456.5 L340 458.2 L330 459.9 L320 461.4 L310 462.7 L300 464 L290 465.1 L280 466.2 L270 467.1 L260 467.8 L250 468.5 L240 469 L230 469.5 L220 469.8 L210 469.9 L200 470 L190 469.9 L180 469.8 L170 469.5 L160 469 L150 468.5 L140 467.8 L130 467.1 L120 466.2 L110 465.1 L100 464 L90 462.7 L80 461.4 L70 459.9 L60 458.2 L50 456.5" fill="none" stroke="${CYAN}" stroke-width="0.6" opacity="0.6"/><path d="M148.1 458.1 147.9 461.4Q147.4 462.1 146.6 462.7Q145.8 463.3 144.6 463.6Q143.5 463.9 142.1 463.8Q139.8 463.6 138.1 462.6Q136.4 461.6 135.5 459.9Q134.7 458.2 134.8 455.9Q135 453.7 136.1 452.2Q137.1 450.6 139 449.8Q140.8 449.1 143.2 449.3Q144.7 449.4 146 449.8Q147.2 450.2 148 450.8L147.9 454L147.7 454Q147.4 452.1 146.2 451.1Q145 450.1 143.3 450Q141.6 449.9 140.4 450.6Q139.1 451.3 138.4 452.7Q137.6 454.1 137.5 456.1Q137.4 458.1 137.9 459.6Q138.4 461.1 139.5 462Q140.6 462.9 142.1 463Q143.6 463.1 144.8 462.7Q145.9 462.3 146.7 461.1Q147.5 460 147.9 458Z M159 450.1 164.1 463.4Q164.4 464 164.8 464.3Q165.3 464.6 165.8 464.6L165.9 464.6L165.9 464.8L160.2 464.6L160.2 464.4L160.4 464.4Q160.8 464.4 161.1 464.1Q161.4 463.8 161.2 463.1L160.3 460.3L155.3 460.1L154.1 462.8Q153.9 463.2 154 463.5Q154.1 463.7 154.3 463.9Q154.5 464.1 154.8 464.1L155 464.1L154.9 464.3L150.7 464.1L150.8 463.9L150.9 463.9Q151.4 463.9 151.9 463.6Q152.3 463.4 152.7 462.9L157.8 452.5Q157.9 452.4 158 452.1Q158.2 451.8 158.3 451.4Q158.5 451 158.7 450.7Q158.8 450.3 158.8 450.1ZM158.2 454 155.7 459.3 160 459.5Z M170.5 463.5 170.8 452.4Q170.8 451.9 170.5 451.5Q170.1 451.2 169.6 451.2L169.3 451.1L169.3 450.9L175.5 451.1Q177.1 451.2 178.1 451.7Q179.1 452.2 179.6 453.1Q180.1 454 180.1 455.1Q180.1 456.1 179.7 456.9Q179.3 457.7 178.6 458.2Q177.9 458.7 177.1 459Q176.3 459.2 175.4 459Q174.6 458.9 173.7 458.4L173.8 458.2L174 458.2Q174.3 458.2 174.7 458.2Q175.2 458.1 175.7 457.9Q176.2 457.7 176.6 457.3Q177 456.8 177.3 456.1Q177.4 455.8 177.4 455.5Q177.4 455.2 177.4 454.9Q177.5 453.5 176.8 452.7Q176.1 451.9 174.9 451.9L173.3 451.8L172.9 463.6Q172.9 464.1 173.3 464.5Q173.6 464.9 174.1 464.9L174.4 464.9L174.4 465.1L168.9 464.9L168.9 464.7L169.1 464.7Q169.7 464.8 170 464.4Q170.4 464 170.5 463.5Z M194.6 461.7 193.5 465.5 183.8 465.4 183.8 465.2 184.1 465.2Q184.6 465.2 185 464.8Q185.4 464.4 185.4 463.9L185.5 452.8Q185.5 452.3 185.2 451.9Q184.8 451.6 184.3 451.6L184 451.6L184 451.4L191 451.5Q191.5 451.5 192 451.4Q192.5 451.4 192.9 451.3Q193.3 451.2 193.5 451.1L193.4 454.3L193.2 454.3L193.3 454Q193.3 453.2 192.8 452.7Q192.4 452.3 191.8 452.2L188 452.2L187.9 458.1L190.8 458.2Q191.4 458.2 191.8 457.7Q192.3 457.3 192.3 456.7L192.3 456.5L192.5 456.5L192.4 460.6L192.2 460.6L192.2 460.4Q192.2 459.8 191.8 459.4Q191.4 458.9 190.8 458.9L187.9 458.9L187.8 464.6L190.5 464.7Q191.5 464.7 192.3 464.3Q193 464 193.5 463.3Q194 462.6 194.4 461.7Z M206.9 459.7Q206.4 459.7 206 459.3Q205.6 459 205.6 458.4Q205.6 457.9 206 457.5Q206.4 457.2 206.9 457.2Q207.4 457.2 207.8 457.5Q208.2 457.9 208.2 458.4Q208.2 458.9 207.8 459.3Q207.5 459.7 206.9 459.7Z M225.4 465.1 225.4 464.9 224.9 464.9Q224.5 464.9 224.2 464.6Q223.8 464.3 223.8 463.9L223.5 450.9L223.3 450.9Q222.9 451.2 222.4 451.5Q221.9 451.7 221.3 451.9Q220.8 452 220.3 452.1Q219.8 452.2 219.4 452.3L219.4 452.5L220 452.5Q220.5 452.4 220.8 452.7Q221.1 453 221.1 453.6L221.4 463.9Q221.4 464.4 221.1 464.7Q220.8 465 220.3 465.1L219.9 465.1L219.9 465.3Z M237.4 450 237.5 450.1Q235.8 450.7 234.7 451.6Q233.7 452.5 233.1 453.7Q232.6 454.9 232.4 456.3Q232.2 457.7 232.3 459.3Q232.4 460.8 232.6 461.9Q232.9 463.1 233.5 463.7Q234.1 464.3 235 464.2Q235.8 464.2 236.3 463.6Q236.8 463.1 237 462.3Q237.2 461.4 237.1 460.5Q237.1 459.5 236.8 458.8Q236.5 458.1 236.1 457.7Q235.6 457.4 235 457.3Q234.4 457.3 233.9 457.5Q233.4 457.7 233.1 458.1L233 458Q233.3 457.3 234 456.9Q234.6 456.5 235.3 456.3Q236.1 456.2 236.8 456.3Q237.5 456.5 238.1 456.9Q238.8 457.3 239.2 458.1Q239.6 458.9 239.7 460.1Q239.7 461.4 239.2 462.5Q238.8 463.5 237.7 464.3Q236.6 465 235 465.1Q233.4 465.2 232.2 464.5Q231 463.9 230.3 462.5Q229.6 461.2 229.6 459.2Q229.5 457.4 229.9 455.8Q230.4 454.1 231.3 452.9Q232.3 451.6 233.8 450.8Q235.3 450 237.4 450Z M244.3 453.7Q244.3 452.6 244.7 451.8Q245.2 450.9 246.1 450.4Q247 449.9 248.2 449.8Q249.4 449.7 250.3 450.1Q251.3 450.4 251.9 451.2Q252.5 451.9 252.6 452.9Q252.6 453.8 252.2 454.6Q251.8 455.3 251.1 455.7Q250.7 456 250.2 456.2Q250.4 456.3 250.6 456.4Q251.4 456.7 252.1 457.2Q252.9 457.7 253.3 458.3Q253.8 459 253.8 460.1Q253.9 461.3 253.3 462.2Q252.7 463.2 251.6 463.7Q250.5 464.3 249 464.3Q248 464.4 247.1 464.2Q246.2 464 245.5 463.6Q244.8 463.2 244.4 462.5Q244 461.9 244 460.9Q243.9 460.2 244.1 459.6Q244.4 459.1 244.7 458.7Q245.1 458.2 245.6 457.9Q246.1 457.6 246.6 457.3Q246.6 457.3 246.7 457.3Q246.2 456.9 245.7 456.5Q245.1 456 244.7 455.3Q244.4 454.6 244.3 453.7ZM247.3 457.6Q247 457.9 246.7 458.4Q246.1 459.3 246.2 460.7Q246.3 462.1 247 462.8Q247.8 463.6 249 463.6Q249.8 463.5 250.4 463.2Q251 462.8 251.2 462.2Q251.5 461.7 251.5 461Q251.5 460.4 251.2 460Q251 459.6 250.5 459.3Q250.1 458.9 249.5 458.6Q249 458.4 248.3 458.1Q247.8 457.9 247.3 457.6ZM249.4 455.8Q249.6 455.6 249.8 455.3Q250.1 454.7 250.2 454.1Q250.4 453.4 250.3 452.8Q250.3 451.8 249.7 451.2Q249.2 450.5 248.3 450.6Q247.3 450.6 246.9 451.3Q246.4 451.9 246.5 452.8Q246.5 453.4 246.8 453.9Q247.1 454.4 247.7 454.9Q248.2 455.3 249.1 455.7Q249.2 455.8 249.4 455.8Z M257.1 452.9Q257 451.8 257.5 451Q257.9 450.1 258.8 449.6Q259.7 449.1 260.9 449Q262.1 448.8 263 449.2Q264 449.5 264.6 450.3Q265.2 451 265.3 452Q265.4 452.9 265 453.7Q264.6 454.4 263.9 454.9Q263.4 455.1 263 455.3Q263.2 455.4 263.4 455.5Q264.2 455.8 265 456.3Q265.7 456.7 266.1 457.4Q266.6 458.1 266.7 459.1Q266.8 460.4 266.2 461.3Q265.6 462.2 264.5 462.8Q263.4 463.4 261.9 463.5Q260.9 463.6 260 463.4Q259.1 463.2 258.4 462.8Q257.7 462.4 257.3 461.8Q256.9 461.1 256.8 460.1Q256.8 459.4 257 458.9Q257.2 458.3 257.6 457.9Q258 457.4 258.4 457.1Q258.9 456.7 259.4 456.5Q259.5 456.5 259.5 456.4Q259 456.1 258.5 455.7Q257.9 455.2 257.5 454.5Q257.2 453.8 257.1 452.9ZM260.2 456.8Q259.8 457.1 259.6 457.6Q259 458.4 259.1 459.8Q259.2 461.2 259.9 462Q260.7 462.8 261.9 462.7Q262.7 462.7 263.3 462.3Q263.9 461.9 264.1 461.3Q264.4 460.8 264.4 460.1Q264.3 459.5 264.1 459.1Q263.8 458.7 263.4 458.4Q262.9 458 262.4 457.8Q261.8 457.5 261.1 457.2Q260.6 457 260.2 456.8ZM262.2 455Q262.4 454.7 262.6 454.4Q262.9 453.8 263 453.2Q263.1 452.5 263.1 452Q263 450.9 262.4 450.3Q261.9 449.7 261 449.7Q260.1 449.8 259.6 450.5Q259.2 451.1 259.2 452Q259.3 452.6 259.6 453.1Q259.9 453.6 260.4 454Q261 454.4 261.9 454.9Q262 454.9 262.2 455Z" fill="#f4f4f6" opacity="0.92"/>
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
