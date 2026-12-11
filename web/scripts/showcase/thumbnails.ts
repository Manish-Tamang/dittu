import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import type { Browser } from 'playwright';
import type { Images } from './types.ts';

interface Shot {
  width: number;
  height: number;
  scale: number;
  suffix: string;
}

const JPEG_QUALITY = 78;
const DESKTOP_SHOTS: readonly Shot[] = [
  { width: 1440, height: 900, scale: 2 / 3, suffix: '' },
  { width: 1440, height: 4200, scale: 0.5, suffix: '-full' },
];
const MOBILE_SHOT: Shot = { width: 390, height: 844, scale: 1, suffix: '-mobile' };

function findReference(files: readonly string[], width: number): string | undefined {
  return files.find((file) => file === `home@${width}.png` || file === `@${width}.png`) ?? files.find((file) => file.endsWith(`@${width}.png`));
}

async function capture(browser: Browser, source: string, shot: Shot, output: string): Promise<void> {
  const page = await browser.newPage({ viewport: { width: shot.width, height: shot.height }, deviceScaleFactor: shot.scale });
  const data = readFileSync(source).toString('base64');
  await page.setContent(
    `<body style="margin:0;background:#fff"><img src="data:image/png;base64,${data}" style="display:block;width:${shot.width}px"></body>`,
  );
  await page.waitForFunction(() => document.images[0]?.complete === true);
  await page.screenshot({ path: output, type: 'jpeg', quality: JPEG_QUALITY, clip: { x: 0, y: 0, width: shot.width, height: shot.height } });
  await page.close();
}

export async function writeThumbnails(browser: Browser, cloneDir: string, slug: string, outDir: string): Promise<Images> {
  const referenceDir = join(cloneDir, 'reference');
  const files = readdirSync(referenceDir);
  const desktop = findReference(files, 1440);
  const mobile = findReference(files, 390);
  const publicPath = (suffix: string) => `/showcase/${slug}${suffix}.jpg`;
  const images: Images = {};

  if (desktop) {
    for (const shot of DESKTOP_SHOTS) await capture(browser, join(referenceDir, desktop), shot, join(outDir, `${slug}${shot.suffix}.jpg`));
    images.thumb = publicPath('');
    images.full = publicPath('-full');
  }
  if (mobile) {
    await capture(browser, join(referenceDir, mobile), MOBILE_SHOT, join(outDir, `${slug}${MOBILE_SHOT.suffix}.jpg`));
    images.mobile = publicPath(MOBILE_SHOT.suffix);
  }
  return images;
}
