// Draws the store icons and splash screens from the Jibly logo.
// Run once after changing the logo: node make-icons.mjs, then
// npx capacitor-assets generate (see README).
import sharp from 'sharp';
import fs from 'fs';

const SRC = '../app/icon.png';
const PURPLE = { r: 0x5f, g: 0x45, b: 0xca };
fs.mkdirSync('assets', { recursive: true });

// The logo is white on purple. Blow it up, then turn "how white is it" into
// transparency with a steep curve, so the enlarged edges come out crisp.
const W = 662 * 4, H = 754 * 4;
const { data } = await sharp(SRC).resize(W, H, { kernel: 'lanczos3' }).blur(2).greyscale().raw()
  .toBuffer({ resolveWithObject: true });
const px = Buffer.alloc(W * H * 4, 255);
for (let i = 0; i < W * H; i++) {
  const t = Math.min(1, Math.max(0, (data[i] - 140) / 50));
  px[i * 4 + 3] = Math.round(t * t * (3 - 2 * t) * 255);
}
const mark = await sharp(px, { raw: { width: W, height: H, channels: 4 } }).png().toBuffer();
const trimmed = await sharp(mark).trim().png().toBuffer();

async function draw(file, size, markHeight, background) {
  const m = await sharp(trimmed).resize({ height: Math.round(size * markHeight) }).png().toBuffer();
  const img = sharp({ create: { width: size, height: size, channels: 4, background: background ?? { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([{ input: m, gravity: 'centre' }]);
  // Apple refuses an app icon with transparency.
  await (background ? img.flatten({ background }).removeAlpha() : img).png().toFile(file);
}
await draw('assets/icon-only.png', 1024, 0.6, PURPLE);
await draw('assets/icon-foreground.png', 1024, 0.46);
await sharp({ create: { width: 1024, height: 1024, channels: 3, background: PURPLE } }).png().toFile('assets/icon-background.png');
await draw('assets/splash.png', 2732, 0.16, PURPLE);
await draw('assets/splash-dark.png', 2732, 0.16, PURPLE);

const res = 'android/app/src/main/res';
fs.mkdirSync(`${res}/drawable-xxxhdpi`, { recursive: true });
await draw(`${res}/drawable-xxxhdpi/ic_stat_jibly.png`, 96, 0.85);
await draw(`${res}/drawable-xxxhdpi/ic_splash_jibly.png`, 1152, 0.42);
