import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { type Browser, chromium } from 'playwright';
import { extractDesignSystem } from './showcase/extract.ts';
import { readManifest, readResults, summarizeScores } from './showcase/report.ts';
import { servePreview } from './showcase/serve.ts';
import { writeThumbnails } from './showcase/thumbnails.ts';
import type { Clone } from './showcase/types.ts';

const WEB_DIR = resolve(import.meta.dirname, '..');
const OUTPUT_JSON = join(WEB_DIR, 'src/content/showcase.json');
const OUTPUT_IMAGES = join(WEB_DIR, 'public/showcase');
const SETTLE_MS = 800;

function slugFor(host: string): string {
  return host.replace(/[^a-z0-9]+/gi, '-').toLowerCase();
}

function readExisting(): Clone[] {
  return existsSync(OUTPUT_JSON) ? (JSON.parse(readFileSync(OUTPUT_JSON, 'utf8')) as Clone[]) : [];
}

async function buildEntry(browser: Browser, dir: string): Promise<Clone> {
  const manifest = readManifest(dir);
  const url = manifest.startUrl ?? `https://${dir.split('/').pop()}`;
  const host = new URL(url).hostname.replace(/^www\./, '');
  const slug = slugFor(host);
  const pages = manifest.pages ?? [{ route: '/', url }];

  const server = await servePreview(dir);
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  try {
    await page.goto(`${server.origin}${pages[0]?.route ?? '/'}`, { waitUntil: 'load' });
    await page.waitForTimeout(SETTLE_MS);
    const { title, system } = await page.evaluate(extractDesignSystem);
    return {
      slug,
      host,
      url,
      title,
      pages: pages.length,
      frameworks: manifest.frameworks ?? [],
      clonedAt: manifest.createdAt ?? null,
      scores: summarizeScores(readResults(dir)),
      images: await writeThumbnails(browser, dir, slug, OUTPUT_IMAGES),
      system,
    };
  } finally {
    await page.close();
    server.close();
  }
}

async function main(dirs: readonly string[]): Promise<void> {
  if (dirs.length === 0) {
    console.error('usage: node web/scripts/showcase.ts <clone-dir>...');
    process.exitCode = 1;
    return;
  }
  mkdirSync(OUTPUT_IMAGES, { recursive: true });
  const bySlug = new Map(readExisting().map((clone) => [clone.slug, clone]));
  const browser = await chromium.launch();
  try {
    for (const dir of dirs) {
      const entry = await buildEntry(browser, resolve(dir));
      bySlug.set(entry.slug, entry);
      const fonts = entry.system.fonts.map((font) => font.family).join(', ');
      console.log(`✓ ${entry.host}  ${entry.scores.desktop ?? '–'}% / ${entry.scores.mobile ?? '–'}%  ${entry.system.palette.length} colours, ${fonts}`);
    }
  } finally {
    await browser.close();
  }
  const list = [...bySlug.values()].sort((a, b) => (b.clonedAt ?? '').localeCompare(a.clonedAt ?? ''));
  writeFileSync(OUTPUT_JSON, `${JSON.stringify(list, null, 2)}\n`);
  console.log(`wrote ${list.length} sites → ${OUTPUT_JSON}`);
}

await main(process.argv.slice(2));
