// Generates the social share images (Open Graph / Twitter) referenced by page
// metadata, e.g. https://www.myunilab.net/og-image.jpg. Output goes to public/.
//
//   node scripts/generate-og-images.mjs
//
// Each image is 1200x630 (the size Facebook, LinkedIn, WhatsApp and X expect).
// The same file serves TR and EN pages, so headlines are bilingual.
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import sharp from 'sharp';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = path.join(root, 'public');

const WIDTH = 1200;
const HEIGHT = 630;
const BRAND_RED = '#a90013';
const INK = '#111111';
const MUTED = '#5c5c5c';
const FONT = "'Helvetica Neue', Helvetica, Arial, sans-serif";

// Every file name here is referenced from app/[locale]/**/page.tsx or layout.tsx.
const VARIANTS = [
  {
    files: ['og-image.jpg', 'twitter-image.jpg'],
    title: ['Kariyerine yön ver,', 'potansiyelini keşfet.'],
    subtitle: 'Shape your career, discover your potential.',
  },
  {
    files: ['og-courses.jpg', 'twitter-courses.jpg'],
    eyebrow: 'KURSLAR · COURSES',
    title: ['Uzman eğitmenlerle', 'online ve canlı eğitimler'],
    subtitle: 'Online, live and hybrid courses with expert instructors.',
  },
  {
    files: ['og-events.jpg', 'twitter-events.jpg'],
    eyebrow: 'ETKİNLİKLER · EVENTS',
    title: ['Webinarlar, atölyeler', 've kariyer etkinlikleri'],
    subtitle: 'Webinars, workshops and career events.',
  },
  {
    files: ['og-blog-default.jpg'],
    eyebrow: 'BLOG',
    title: ['Bilim, kariyer ve', 'eğitim üzerine yazılar'],
    subtitle: 'Articles on science, careers and learning.',
  },
];

const escapeXml = (value) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

function textLayer({ eyebrow, title, subtitle }) {
  const left = 80;
  // Vertical rhythm: eyebrow, two title lines, subtitle, all above the footer.
  const titleTop = eyebrow ? 300 : 280;
  const lines = title
    .map((line, i) =>
      `<text x="${left}" y="${titleTop + i * 72}" font-family="${FONT}" font-size="62" font-weight="700" fill="${INK}" letter-spacing="-1">${escapeXml(line)}</text>`)
    .join('');
  return Buffer.from(`
<svg width="${WIDTH}" height="${HEIGHT}" xmlns="http://www.w3.org/2000/svg">
  <rect x="0" y="0" width="${WIDTH}" height="10" fill="${BRAND_RED}"/>
  ${eyebrow ? `<text x="${left}" y="${titleTop - 78}" font-family="${FONT}" font-size="24" font-weight="700" fill="${BRAND_RED}" letter-spacing="3">${escapeXml(eyebrow)}</text>` : ''}
  ${lines}
  <text x="${left}" y="${titleTop + title.length * 72 + 22}" font-family="${FONT}" font-size="28" fill="${MUTED}">${escapeXml(subtitle)}</text>
  <rect x="${left}" y="${HEIGHT - 92}" width="56" height="4" fill="${BRAND_RED}"/>
  <text x="${left}" y="${HEIGHT - 52}" font-family="${FONT}" font-size="26" font-weight="700" fill="${INK}">myunilab.net</text>
</svg>`);
}

async function render(variant) {
  // Wordmark, top left.
  const logo = await sharp(path.join(publicDir, 'myuni-logo.png'))
    .resize({ height: 72 })
    .toBuffer();
  // Large brand mark bleeding off the right edge, faded so text stays dominant.
  const mark = await sharp(path.join(publicDir, 'myuni-icon.png'))
    .resize(520, 520)
    .ensureAlpha(0.14)
    .composite([{
      input: Buffer.from([255, 255, 255, Math.round(255 * 0.86)]),
      raw: { width: 1, height: 1, channels: 4 },
      tile: true,
      blend: 'dest-out',
    }])
    .png()
    .toBuffer();

  const image = sharp({
    create: { width: WIDTH, height: HEIGHT, channels: 3, background: '#ffffff' },
  }).composite([
    { input: mark, left: WIDTH - 400, top: HEIGHT - 470 },
    { input: logo, left: 80, top: 64 },
    { input: textLayer(variant), left: 0, top: 0 },
  ]);

  const buffer = await image.jpeg({ quality: 88, mozjpeg: true }).toBuffer();
  for (const file of variant.files) {
    await sharp(buffer).toFile(path.join(publicDir, file));
    console.log(`wrote public/${file}`);
  }
}

for (const variant of VARIANTS) {
  await render(variant);
}
