import { readFile, readdir } from 'node:fs/promises';
import path from 'node:path';
import { z } from 'zod';
import { DOCS_SOURCE } from '@/content/site';
import { githubHeaders } from '@/lib/github';
import { rawUrl } from './links';
import type { DocSource } from './types';

const REVALIDATE_SECONDS = 600;
const LISTING_URL = `https://api.github.com/repos/${DOCS_SOURCE.repo}/contents/${DOCS_SOURCE.dir}?ref=${DOCS_SOURCE.branch}`;

const listingSchema = z.array(z.object({ name: z.string(), path: z.string(), type: z.string() }));

const idOf = (name: string) => name.replace(/\.md$/, '');

async function fromGitHub(): Promise<DocSource[] | undefined> {
  try {
    const res = await fetch(LISTING_URL, { headers: githubHeaders(), next: { revalidate: REVALIDATE_SECONDS } });
    if (!res.ok) return undefined;
    const listing = listingSchema.parse(await res.json()).filter((f) => f.type === 'file' && f.name.endsWith('.md'));
    return await Promise.all(
      listing.map(async (file) => {
        const source = await fetch(rawUrl(file.path), { next: { revalidate: REVALIDATE_SECONDS } }).then((r) => {
          if (!r.ok) throw new Error(`${r.status} for ${file.path}`);
          return r.text();
        });
        return { id: idOf(file.name), path: file.path, source };
      }),
    );
  } catch {
    return undefined;
  }
}

async function fromLocal(): Promise<DocSource[]> {
  const names = (await readdir(path.join(process.cwd(), '../docs')).catch(() => [])).filter((name) => name.endsWith('.md'));
  return Promise.all(
    names.map(async (name) => ({
      id: idOf(name),
      path: `${DOCS_SOURCE.dir}/${name}`,
      source: await readFile(path.join(process.cwd(), '../docs', name), 'utf8'),
    })),
  );
}

export async function loadDocSources(): Promise<DocSource[]> {
  return (await fromGitHub()) ?? fromLocal();
}
