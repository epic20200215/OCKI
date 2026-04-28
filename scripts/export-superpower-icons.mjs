/**
 * 将六大超能力贴纸图标导出为 PNG（与 components/ui/OckiSuperpowerSquircle.tsx 视觉一致）。
 * 运行: npm run export:superpower-icons
 * 环境变量 OUT_SIZE 可改边长，默认 512。
 */
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'assets', 'placeholder-art', 'icons', 'superpowers');
const INK = '#212446';
const SIZE = Math.max(64, Math.min(2048, parseInt(process.env.OUT_SIZE || '512', 10) || 512));

const BG = {
  autonomy: '#97E7B3',
  questioning: '#FFC8E4',
  judgment: '#B7ADFF',
  creativity: '#FFD86A',
  perception: '#FFA1A1',
  collaboration: '#99CCFF',
};

const sw = 2.65;

const GLYPHS = {
  autonomy: `
    <circle cx="21" cy="20" r="10" stroke="${INK}" stroke-width="${sw}" fill="none" stroke-linecap="round"/>
    <path d="M21 11.5v3" stroke="${INK}" stroke-width="${sw}" stroke-linecap="round"/>
    <path d="M21 25.5v3" stroke="${INK}" stroke-width="${sw}" stroke-linecap="round"/>
    <path d="M11.5 20h3" stroke="${INK}" stroke-width="${sw}" stroke-linecap="round"/>
    <path d="M27.5 20h3" stroke="${INK}" stroke-width="${sw}" stroke-linecap="round"/>
    <path d="M21 20L21 13.5" stroke="${INK}" stroke-width="${sw}" stroke-linecap="round"/>
    <path d="M21 20l6.2 3.6" stroke="${INK}" stroke-width="${sw}" stroke-linecap="round"/>
  `,
  questioning: `
    <path d="M 17.5 11 C 17.5 8 19.2 6.2 21.5 6.2 C 24.5 6.2 26 8.4 26 11 C 26 13.2 24.5 14.8 22.8 15.5 C 22 15.9 21.5 16.5 21.5 17.8 V 19.5"
      stroke="${INK}" stroke-width="${sw}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="21.5" cy="26.2" r="2.35" fill="${INK}"/>
  `,
  judgment: `
    <path d="M8.5 15.5h25" stroke="${INK}" stroke-width="${sw}" stroke-linecap="round"/>
    <path d="M14.5 15.5v7" stroke="${INK}" stroke-width="${sw}" stroke-linecap="round"/>
    <path d="M27.5 15.5v7" stroke="${INK}" stroke-width="${sw}" stroke-linecap="round"/>
    <path d="M11 23.5q3.5 4.5 7 0" stroke="${INK}" stroke-width="${sw}" fill="none" stroke-linecap="round"/>
    <path d="M24 23.5q3.5 4.5 7 0" stroke="${INK}" stroke-width="${sw}" fill="none" stroke-linecap="round"/>
  `,
  creativity: `
    <path d="M21 8.2c-5.6 0-9.6 4.1-9.6 9 0 3.6 2 6.5 4.8 7.7v3.4h9.6v-3.4c2.8-1.2 4.8-4.1 4.8-7.7 0-4.9-4-9-9.6-9z"
      stroke="${INK}" stroke-width="${sw}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M17.5 27.5h7" stroke="${INK}" stroke-width="${sw}" stroke-linecap="round"/>
    <path d="M18.8 30.2h6.4" stroke="${INK}" stroke-width="${sw}" stroke-linecap="round"/>
    <path d="M28.5 9.5l2-2M30.8 12.8l2.6-.6M29.5 7.2l1.8 1.4" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>
  `,
  perception: `
    <path d="M10.5 20Q21 11.5 31.5 20Q21 28.5 10.5 20z"
      stroke="${INK}" stroke-width="${sw}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="21" cy="20" r="3.6" stroke="${INK}" stroke-width="${sw}" fill="none"/>
    <circle cx="22.3" cy="18.7" r="1.15" fill="${INK}"/>
    <path d="M12 11.5q9-4.2 18 0" stroke="${INK}" stroke-width="2.15" fill="none" stroke-linecap="round"/>
    <path d="M14 9.2q7-3 14 0" stroke="${INK}" stroke-width="1.85" fill="none" stroke-linecap="round"/>
  `,
  collaboration: `
    <circle cx="14.8" cy="18.5" r="4.6" stroke="${INK}" stroke-width="${sw}" fill="none"/>
    <circle cx="27.2" cy="18.5" r="4.6" stroke="${INK}" stroke-width="${sw}" fill="none"/>
    <path d="M10.5 24.2c2.2 2.6 5.5 3.8 8.8 2.6M24.7 26.8c3.3 1.2 6.6 0 8.8-2.6"
      stroke="${INK}" stroke-width="${sw}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M18.5 22.5q2.5 2.8 5 0" stroke="${INK}" stroke-width="2.2" fill="none" stroke-linecap="round"/>
  `,
};

function buildSvg(ability) {
  const bg = BG[ability];
  const frame = `
    <rect x="6" y="7" width="36" height="36" rx="13" ry="13" fill="${INK}"/>
    <rect x="3" y="3" width="36" height="36" rx="13" ry="13" fill="${bg}" stroke="${INK}" stroke-width="2.75"/>
  `;
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 44 44" width="44" height="44">
  ${frame}
  ${GLYPHS[ability]}
</svg>`;
}

async function main() {
  await mkdir(OUT_DIR, { recursive: true });
  const keys = Object.keys(BG);
  for (const key of keys) {
    const svg = buildSvg(key);
    const png = await sharp(Buffer.from(svg, 'utf8'), { density: 300 })
      .resize(SIZE, SIZE, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png()
      .toBuffer();
    const fp = path.join(OUT_DIR, `${key}.png`);
    await writeFile(fp, png);
    console.log('wrote', path.relative(ROOT, fp), `${SIZE}x${SIZE}`);
  }
  console.log('done ->', OUT_DIR);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
