// Builds the four core SVGs in assets/ from the theme below, the outlined name (scripts/hero/name.json)
// and the recorded stickman round (scripts/hero/duo.json, 12 frames a second, from the live site's engine).
// Usage: node scripts/build-hero.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { THEMES } from './theme.mjs';

const root = new URL('../', import.meta.url);
const read = (path) => JSON.parse(readFileSync(new URL(path, root), 'utf8'));
const name = read('scripts/hero/name.json');
const duo = read('scripts/hero/duo.json');

const SANS = "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Helvetica, Arial, sans-serif";
const X = 44;
const BASE = 166; // baseline of the name
const TOP = BASE - name.cap; // where the two stand
const CABLE = 192;
const SPLIT = 384;
const STEP = 1000; // distance between frames on the film strip
const PROJECTS = [
  ['SYNAPSE', 'AI engineering harness', 640, 214],
  ['CacaoGuard', 'Offline Android vision app', 632, 246],
  ['SpendLore', 'Postgres RLS expense journal', 615, 278],
  ['SafeFileOrganizer', 'Zero-delete Python CLI', 590, 310],
  ['contrib-artifacts', 'GitHub Action, 22 designs', 556, 342],
];

const n = (v) => String(Math.round(v * 10) / 10);
const pt = (j, i) => `${n(j[i * 2])} ${n(j[i * 2 + 1])}`;

// haL elL neck elR haR | neck hip | ftL knL hip knR ftR | head
const limbs = (j) =>
  `M${pt(j, 0)}L${pt(j, 1)}L${pt(j, 2)}L${pt(j, 3)}L${pt(j, 4)}M${pt(j, 2)}L${pt(j, 5)}` +
  `M${pt(j, 6)}L${pt(j, 7)}L${pt(j, 5)}L${pt(j, 8)}L${pt(j, 9)}`;
const head = (j) => {
  const r = 6.1;
  return `M${n(j[20] - r)} ${n(j[21])}a${r} ${r} 0 1 0 ${r * 2} 0a${r} ${r} 0 1 0 -${r * 2} 0Z`;
};
const star = ([x, y, angle, power, k]) => {
  const size = (7 + power * 9) * (1 - k * 0.45);
  let d = '';
  for (let i = 0; i < 16; i += 1) {
    const a = angle + (i * Math.PI) / 8;
    const r = i % 2 ? size * 0.3 : size * (i % 4 ? 0.72 : 1);
    d += `${i ? 'L' : 'M'}${n(x + Math.cos(a) * r)} ${n(y + Math.sin(a) * r)}`;
  }
  return `<path class="s" d="${d}Z"/>`;
};

function film() {
  return duo.frames
    .map((f, i) => {
      const figure = (j, c) => `<path class="${c}" d="${limbs(j)}"/><path class="${c} h" d="${head(j)}"/>`;
      return `<g transform="translate(${i * STEP} 0)">${figure(f.b, 'r')}${figure(f.a, 'o')}${f.f.map(star).join('')}</g>`;
    })
    .join('\n      ');
}

const strand = (x, y, bend) =>
  `M${SPLIT} ${CABLE}C${SPLIT + 70 + bend} ${CABLE + 2} ${x - 110 + bend} ${y - 2} ${x} ${y}`;

function cover(t) {
  const count = duo.frames.length;
  const seconds = n(count / duo.fps);
  const idle = PROJECTS.flatMap(([, , x, y], p) =>
    [-34, -20, -8, 5, 17, 30].map(
      (bend, i) =>
        `<path d="${strand(x, y, bend + p * 2)}" stroke="${i % 3 === 1 ? t.accent : t.strand}" stroke-opacity="${i % 3 === 1 ? 0.5 : 0.3}"/>`,
    ),
  ).join('');
  const light = PROJECTS.map(
    ([, , x, y], p) =>
      `<path class="c" pathLength="100" d="M${X} ${CABLE}L${SPLIT} ${CABLE}${strand(x, y, 5 + p * 2).replace(/^M[^C]*/, '')}" style="animation-delay:${n(p * 1.3)}s"/>`,
  ).join('');
  const nodes = PROJECTS.map(
    ([title, note, x, y]) =>
      `<circle cx="${x}" cy="${y}" r="6" fill="${t.bg}" stroke="${t.accent}" stroke-width="1.6"/><circle cx="${x}" cy="${y}" r="2.4" fill="${t.core}"/>` +
      `<text x="${x + 15}" y="${y + 1}" fill="${t.ink}" font-size="13.5" font-weight="700">${title}</text>` +
      `<text x="${x + 15}" y="${y + 14.5}" fill="${t.mute}" font-size="11.5">${note}</text>`,
  ).join('\n    ');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 880 376" width="100%" role="img" aria-label="Kevin Rey S. Lapiz. Full-stack, Android and applied AI engineer. Two stickmen spar on top of the name while light runs through cables to five projects.">
  <defs>
    <clipPath id="frame"><rect x="1" y="1" width="878" height="374" rx="15" /></clipPath>
    <linearGradient id="cable" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="${SPLIT}" y2="0">
      <stop offset="0%" stop-color="${t.accent}" stop-opacity="0.45" />
      <stop offset="100%" stop-color="${t.accent}" />
    </linearGradient>
  </defs>
  <style>
    @keyframes film { to { transform: translateX(-${count * STEP}px); } }
    @keyframes light { 0% { stroke-dashoffset: 9; } 46%, 100% { stroke-dashoffset: -100; } }
    .film { animation: film ${seconds}s steps(${count}) infinite; }
    .c { fill: none; stroke: ${t.core}; stroke-width: 2.4; stroke-linecap: round; stroke-dasharray: 8 200; stroke-dashoffset: 9; animation: light 6.5s cubic-bezier(.45,.05,.55,1) infinite; }
    .o, .r { fill: none; stroke-width: 3; stroke-linecap: round; stroke-linejoin: round; }
    .o { stroke: ${t.orange}; }
    .r { stroke: ${t.red}; }
    .h { fill: ${t.bg}; }
    .s { fill: ${t.core}; }
    @media (prefers-reduced-motion: reduce) {
      .film, .c { animation: none; }
      .c { opacity: 0; }
    }
  </style>
  <rect x="0.5" y="0.5" width="879" height="375" rx="16" fill="${t.bg}" stroke="${t.border}" />
  <g clip-path="url(#frame)">
    <g fill="none" stroke-width="1">${idle}</g>
    <path d="M0 ${CABLE}H${SPLIT}" fill="none" stroke="url(#cable)" stroke-width="2.6" />
    <rect x="${SPLIT - 5}" y="${CABLE - 5}" width="10" height="10" rx="2.5" fill="${t.bg}" stroke="${t.accent}" stroke-width="1.6" />
    ${light}
    <g transform="translate(${X} ${BASE})"><path d="${name.name}" fill="${t.ink}" /><path d="${name.dot}" fill="${t.accent}" /></g>
    <g transform="translate(${X} ${n(TOP - 1)})"><g class="film">
      ${film()}
    </g></g>
  </g>
  <g font-family="${SANS}">
    <text x="${X}" y="228" fill="${t.ink}" font-size="17" font-weight="700">I build Android apps, full-stack web</text>
    <text x="${X}" y="250" fill="${t.ink}" font-size="17" font-weight="700">tools, and practical AI systems.</text>
    <text x="${X}" y="279" fill="${t.ink2}" font-size="13">Offline-first apps, verified AI workflows,</text>
    <text x="${X}" y="297" fill="${t.ink2}" font-size="13">and developer tools.</text>
    <text x="${X}" y="346" fill="${t.mute}" font-size="12">BSCS, BISU Clarin &#183; Bohol, Philippines</text>
    ${nodes}
  </g>
</svg>
`;
}

function header(t) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 880 60" width="100%" role="img" aria-label="Kevin Rey S. Lapiz, engineering documentation">
  <rect x="0.5" y="0.5" width="879" height="59" rx="12" fill="${t.bg}" stroke="${t.border}" />
  <g transform="translate(24 34) scale(0.27)" style="transform-box: view-box"><path d="${name.name}" fill="${t.ink}" /><path d="${name.dot}" fill="${t.accent}" /></g>
  <path d="M24 46H238" fill="none" stroke="${t.accent}" stroke-width="1.6" stroke-linecap="round" />
  <text x="856" y="35" text-anchor="end" fill="${t.mute}" font-family="${SANS}" font-size="12.5">Engineering documentation</text>
</svg>
`;
}

for (const mode of ['dark', 'light']) {
  writeFileSync(new URL(`assets/profile-cover-${mode}.svg`, root), cover(THEMES[mode]));
  writeFileSync(new URL(`assets/doc-header-${mode}.svg`, root), header(THEMES[mode]));
}
console.log('Built 4 core SVGs.');
