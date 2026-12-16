// Cuts the phone's screen out of each 1080x1920 store screenshot, so pages can
// show the app itself (components/Phone.astro) without the store headline.
// Run with `npm run screens` after replacing a store screenshot; the outputs
// in src/assets/apps/<slug>/screens/ are committed. Convertit Pro's screens are
// drawn from its UI instead: see generate-pro-screens.mjs.
import { mkdirSync, readdirSync } from 'node:fs';
import sharp from 'sharp';

// Where the screen sits in the store template.
const screen = { left: 231, top: 469, width: 618, height: 1372 };

for (const slug of ['convertit']) {
  const dir = new URL(`../src/assets/apps/${slug}/`, import.meta.url);
  const out = new URL('screens/', dir);
  mkdirSync(out, { recursive: true });
  for (const file of readdirSync(dir).filter((name) => name.endsWith('.png'))) {
    const { width, height } = await sharp(new URL(file, dir).pathname).metadata();
    if (width !== 1080 || height !== 1920) continue;
    await sharp(new URL(file, dir).pathname)
      .extract(screen)
      .png({ compressionLevel: 9 })
      .toFile(new URL(file, out).pathname);
    console.log(`screens: ${slug}/${file}`);
  }
}
