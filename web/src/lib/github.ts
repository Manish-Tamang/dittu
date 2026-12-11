import { z } from 'zod';
import { REPO, REPO_API } from '@/content/site';

const REVALIDATE_SECONDS = 600;

const FALLBACK_RELEASE: Release = { version: '0.3.0', url: `${REPO}/releases/tag/v0.3.0` };

const repoSchema = z.object({ stargazers_count: z.number() });
const releaseSchema = z.object({ tag_name: z.string(), html_url: z.string() });

export interface Release {
  version: string;
  url: string;
}

export function githubHeaders(): HeadersInit {
  const token = process.env.GITHUB_TOKEN;
  return {
    Accept: 'application/vnd.github+json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function fetchJson(url: string): Promise<unknown> {
  try {
    const res = await fetch(url, { headers: githubHeaders(), next: { revalidate: REVALIDATE_SECONDS } });
    return res.ok ? await res.json() : undefined;
  } catch {
    return undefined;
  }
}

export async function getStars(): Promise<number | undefined> {
  const parsed = repoSchema.safeParse(await fetchJson(REPO_API));
  return parsed.success ? parsed.data.stargazers_count : undefined;
}

export async function getRelease(): Promise<Release> {
  const parsed = releaseSchema.safeParse(await fetchJson(`${REPO_API}/releases/latest`));
  if (!parsed.success) return FALLBACK_RELEASE;
  return { version: parsed.data.tag_name.replace(/^v/, ''), url: parsed.data.html_url };
}
