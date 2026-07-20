import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outputDirectory = resolve(root, 'proposals');
const output = resolve(outputDirectory, 'logo-v12-proposal-b.svg');

const center = 512;
const amplitude = 260;
const frameHalf = amplitude * 1.5;
const frameInset = center - frameHalf;
const frameSize = frameHalf * 2;
const frameRadius = amplitude * 0.75;
const mainStroke = amplitude / 18;
const glowStroke = mainStroke * 2.05;
const nodeRadius = mainStroke * 0.9;
const nodeGlowRadius = mainStroke * 1.4;
const nodeClearanceRadius = mainStroke * 1.58;
const points = [];
for (let index = 0; index <= 640; index += 1) {
  const time = index / 640 * Math.PI * 2;
  const x = center + Math.sin(time * 2) * amplitude;
  const y = center - Math.sin(time * 3) * amplitude;
  points.push(`${index === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`);
}

const nodePositions = [
  [center - amplitude / 2, center - amplitude / Math.sqrt(2)],
  [center + amplitude / 2, center - amplitude / Math.sqrt(2)],
  [center - amplitude * Math.sqrt(3) / 2, center],
  [center + amplitude * Math.sqrt(3) / 2, center],
  [center - amplitude / 2, center + amplitude / Math.sqrt(2)],
  [center + amplitude / 2, center + amplitude / Math.sqrt(2)]
];

const circles = (radius) => nodePositions
  .map(([x, y]) => `<circle cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="${radius.toFixed(2)}"/>`)
  .join('');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="0 0 1024 1024">
  <defs>
    <filter id="frame-glow" x="-25%" y="-25%" width="150%" height="150%" color-interpolation-filters="sRGB">
      <feGaussianBlur stdDeviation="8"/>
    </filter>
    <filter id="sigil-glow" x="-25%" y="-25%" width="150%" height="150%" color-interpolation-filters="sRGB">
      <feGaussianBlur stdDeviation="6"/>
    </filter>
  </defs>
  <rect width="1024" height="1024" fill="#000"/>

  <g fill="none" stroke-linecap="round" stroke-linejoin="round">
    <rect x="${frameInset}" y="${frameInset}" width="${frameSize}" height="${frameSize}" rx="${frameRadius}"
      stroke="#e8e8e4" stroke-width="${glowStroke}" opacity="0.14" filter="url(#frame-glow)"/>
    <rect x="${frameInset}" y="${frameInset}" width="${frameSize}" height="${frameSize}" rx="${frameRadius}"
      stroke="#f5f5f1" stroke-width="${mainStroke}"/>

    <path d="${points.join(' ')}"
      stroke="#e8e8e4" stroke-width="${glowStroke}" opacity="0.16" filter="url(#sigil-glow)"/>
    <path d="${points.join(' ')}"
      stroke="#f7f7f3" stroke-width="${mainStroke}"/>
  </g>

  <g fill="#000">
    ${circles(nodeClearanceRadius)}
  </g>
  <g fill="#e8e8e4" opacity="0.18" filter="url(#sigil-glow)">
    ${circles(nodeGlowRadius)}
  </g>
  <g fill="#f7f7f3">
    ${circles(nodeRadius)}
  </g>
</svg>
`;

await mkdir(outputDirectory, { recursive: true });
await writeFile(output, svg, 'utf8');
console.log(output);
