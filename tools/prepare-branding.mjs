// Run only after editing the two source SVGs. Inkscape rasterises the PNGs.
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const file = (name) => new URL('../' + name, import.meta.url);
const read = (name) => readFileSync(file(name), 'utf8');
const logo = read('branding/tv-titler_logo.svg').trim();
const icon = read('branding/tv-titler_icon.svg').trim();
const white = logo.replace('fill="#000"', 'fill="#fff"');

function artwork(svg, viewBox) {
  // Both source files contain only self-contained outline paths and a circle.
  const shape = svg.match(/^<svg [^>]+>([\s\S]+)<\/svg>$/)?.[1];
  if (!shape || !svg.includes(`viewBox="0 0 ${viewBox}"`) || !/^\s*(?:<(?:path|circle) [^>]+\/>\s*)+$/.test(shape)) {
    throw new Error('Check the SVG outlines and viewBox before rebuilding the artwork.');
  }
  return shape;
}

const letters = artwork(white, '78 14');
const digits = artwork(icon, '32 32');
if (white === logo) throw new Error('Expected a black logo with fill="#000".');

const wordmark = (x, y, scale) =>
  `<g transform="translate(${x} ${y}) scale(${scale})" fill="#fff">${letters}</g>`;
const badge = (x, y, size) =>
  `<g transform="translate(${x} ${y}) scale(${size / 32})" fill="#000">${digits}</g>`;
const bars = (x, y, width, height) =>
  `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="#fff"/>`;
function panel(w, h, parts) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
  <rect width="${w}" height="${h}" fill="#000080"/>
  ${parts.join('\n  ')}
</svg>\n`;
}

// Match the thickness and height of the two lower stripes in each mark.
const header = panel(960, 128, [
  wordmark(24, 22, 6), bars(524, 89.374, 284, 3), bars(524, 94.774, 284, 4.134), badge(844, 20, 88),
]);
const card = panel(1280, 640, [
  badge(536, 89, 208), wordmark(94, 362, 14),
  ...[96, 790].flatMap((x) => [bars(x, 227.398, 394, 4.115), bars(x, 234.802, 394, 4.7)]),
]);
const touch = panel(180, 180, [badge(15, 15, 150)]);

const page = read('index.html');
const slot = /(<h1\b[^>]*>\s*<!-- Inline wordmark [^>]*-->\s*)<svg\b[^>]*>[\s\S]*?<\/svg>/;
if (!slot.test(page)) throw new Error('Missing inline wordmark in index.html.');
const embedded = white.replace('<svg ', '<svg aria-hidden="true" focusable="false" ');

function png(svg, width) {
  const args = ['--pipe', '--export-type=png', '--export-filename=-', '--export-width=' + width];
  return execFileSync('inkscape', args, { input: svg, stdio: ['pipe', 'pipe', 'pipe'] });
}

// Finish all conversions before writing any file.
const updates = {
  'branding/tv-titler_logo-white.svg': white + '\n',
  'branding/github-header.svg': header,
  'branding/favicon-32.png': png(icon, 32),
  'branding/apple-touch-icon.png': png(touch, 180),
  'branding/github-social-preview.png': png(card, 1280),
  'index.html': page.replace(slot, (_, before) => before + embedded),
};
for (const [name, data] of Object.entries(updates)) writeFileSync(file(name), data);
