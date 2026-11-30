import { createHash } from 'node:crypto';
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { chromium } from '@playwright/test';

const source = new URL('../public/brand/emblem-presidence.jpg', import.meta.url);
const original = await readFile(source);
const expectedOriginal = '1d40d86235ff4169450c1beb9fd47ca4fec485f3f26fb580a1b874db6aec3261';
if (createHash('sha256').update(original).digest('hex') !== expectedOriginal) {
  throw new Error('L’emblème fourni ne correspond pas à l’original vérifié.');
}
const image = 'data:image/jpeg;base64,' + original.toString('base64');
const variants = [
  ['icon-192.png', 192, 'any'], ['icon-512.png', 512, 'any'],
  ['icon-round-192.png', 192, 'any'], ['icon-round-512.png', 512, 'any'],
  ['icon-maskable-512.png', 512, 'maskable'],
  ['apple-touch-icon-180.png', 180, 'apple'], ['favicon-64.png', 64, 'any'],
];
const browser = await chromium.launch({ channel: process.platform === 'win32' ? 'chrome' : undefined, headless: true });
const proof = [];
try {
  const page = await browser.newPage();
  await page.setContent('<!doctype html><html><body><canvas></canvas></body></html>');
  for (const [name, size, purpose] of variants) {
    const rendered = await page.evaluate(async ({ image, size, purpose }) => {
      const emblem = new Image(); emblem.src = image; await emblem.decode();
      const canvas = document.querySelector('canvas'); canvas.width = size; canvas.height = size;
      const ctx = canvas.getContext('2d');
      const center = size / 2;
      // The platform chooses the outer mask. Keep the full medallion inside its 40% safe radius.
      const radius = size * (purpose === 'maskable' ? .374 : purpose === 'apple' ? .44 : .485);
      if (purpose !== 'any') {
        const background = ctx.createLinearGradient(0, 0, size, size);
        background.addColorStop(0, '#173952'); background.addColorStop(1, '#081d35');
        ctx.fillStyle = background; ctx.fillRect(0, 0, size, size);
      }
      ctx.beginPath(); ctx.arc(center, center, radius, 0, Math.PI * 2);
      ctx.fillStyle = '#c7a75b'; ctx.fill();
      const inner = radius - Math.max(1, size * .009);
      // Clip only the blank corners of the supplied square page; preserve the seal and all text.
      ctx.save(); ctx.beginPath(); ctx.arc(center, center, inner, 0, Math.PI * 2); ctx.clip();
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(emblem, center - inner, center - inner, inner * 2, inner * 2);
      ctx.restore();
      const pixels = ctx.getImageData(0, 0, size, size).data;
      const alpha = (x, y) => pixels[(y * size + x) * 4 + 3];
      const corners = [alpha(0, 0), alpha(size - 1, 0), alpha(0, size - 1), alpha(size - 1, size - 1)];
      const centerAlpha = alpha(Math.floor(center), Math.floor(center));
      let transparentPixels = 0;
      for (let index = 3; index < pixels.length; index += 4) if (pixels[index] === 0) transparentPixels++;
      if (centerAlpha !== 255 || (purpose === 'any' ? corners.some(value => value !== 0) : corners.some(value => value !== 255))) {
        throw new Error('La transparence de l’icône est incorrecte.');
      }
      return { data: canvas.toDataURL('image/png').split(',')[1], corners, centerAlpha, transparentPixels, medallionRadiusRatio: radius / size };
    }, { image, size, purpose });
    const bytes = Buffer.from(rendered.data, 'base64');
    await writeFile(new URL('../public/brand/' + name, import.meta.url), bytes);
    const { data, ...checks } = rendered;
    const record = { name, size, purpose, bytes: bytes.length, sha256: createHash('sha256').update(bytes).digest('hex'), ...checks };
    proof.push(record); console.log(JSON.stringify(record));
  }
} finally { await browser.close(); }
await mkdir(new URL('../.local/', import.meta.url), { recursive: true });
await writeFile(new URL('../.local/pwa-icons-v06-proof.json', import.meta.url), JSON.stringify({ originalSha256: expectedOriginal, icons: proof }, null, 2) + '\n');
