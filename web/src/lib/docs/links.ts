import { DOCS_SOURCE } from '@/content/site';

const RAW = `https://raw.githubusercontent.com/${DOCS_SOURCE.repo}/${DOCS_SOURCE.branch}`;
const WEB = `https://github.com/${DOCS_SOURCE.repo}`;

export function editUrl(path: string): string {
  return `${WEB}/edit/${DOCS_SOURCE.branch}/${path}`;
}

export function rawUrl(path: string): string {
  return `${RAW}/${path}`;
}

function withHash(hash: string): string {
  return hash ? `#${hash}` : '';
}

export function rewriteLinks(body: string, slugs: ReadonlySet<string>): string {
  return body.replace(/(!?)\]\(([^)\s]+)\)/g, (match, bang: string, href: string) => {
    if (/^(https?:|mailto:|#|\/)/.test(href)) return match;
    const [path = '', hash = ''] = href.split('#');
    const docId = path.match(/^(?:\.\/)?([\w-]+)\.md$/)?.[1];
    if (docId && slugs.has(docId)) return `${bang}](/docs/${docId}${withHash(hash)})`;
    const resolved = new URL(path, `https://x/${DOCS_SOURCE.dir}/`).pathname.slice(1);
    return bang ? `${bang}](${rawUrl(resolved)})` : `${bang}](${WEB}/tree/${DOCS_SOURCE.branch}/${resolved}${withHash(hash)})`;
  });
}
