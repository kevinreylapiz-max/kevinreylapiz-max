// Recolours the generated activity dashboard (preset ai-systems-lab) with the site's palette.
// Runs in the daily workflow right after contrib-artifacts. Safe to run twice.
// Usage: node scripts/theme-dashboard.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { THEMES } from './theme.mjs';

const ORDER = ['bg', 'panel', 'card', 'grid', 'border', 'borderHi', 'ink', 'ink2', 'mute', 'accent', 'accentBg', 'orange', 'green'];
const PRESET = {
  dark: '080B12 0E1420 141C2B 1B2436 222E44 334566 F0F6FC C6D3E3 8A9BB5 38BDF8 0C2438 818CF8 34D399',
  light: 'F7F9FC FFFFFF EEF2F8 E2E8F0 CBD5E1 94A3B8 0F172A 334155 475569 0284C7 E0F2FE 4F46E5 059669',
};

for (const mode of ['dark', 'light']) {
  const file = new URL(`../assets/contrib/active-${mode}.svg`, import.meta.url);
  const to = new Map(PRESET[mode].split(' ').map((hex, i) => [`#${hex}`, THEMES[mode][ORDER[i]]]));
  const svg = readFileSync(file, 'utf8');
  writeFileSync(file, svg.replace(/#[0-9A-Fa-f]{6}/g, (hex) => to.get(hex.toUpperCase()) ?? hex));
}
console.log('Dashboard uses the site palette.');
