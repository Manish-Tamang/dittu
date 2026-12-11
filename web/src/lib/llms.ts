import { NPM, REPO, SITE } from '@/content/site';
import { type Doc, getSections } from '@/lib/docs';
import { absoluteUrl } from '@/lib/url';

export function docMarkdown(doc: Doc): string {
  const body = doc.body.replace(/\]\(\/docs\/([\w-]+)(#[^)]*)?\)/g, (_, slug: string) => `](${absoluteUrl(`/docs/${slug}.md`)})`);
  return `# ${doc.title}\n\n${body.trim()}\n`;
}

const docLink = (doc: Doc) => `- [${doc.title}](${absoluteUrl(`/docs/${doc.id}.md`)}): ${doc.description}`;

export async function llmsTxt(): Promise<string> {
  const sections = await getSections();
  return `# ${SITE.name}

> Clone any website's frontend (layout, CSS, fonts, images, scroll animations) into an editable Next.js or Astro project, verified by pixel diff. Ships as a CLI, an MCP server and agent skills. npm package: \`@manishtamang/dittu\`.

dittu copies what the browser rendered (live DOM, original CSS, downloaded assets) instead of asking an LLM to redraw a screenshot. It exports a static preview, a Next.js App Router project and an Astro project, then scores the clone against the original at 1440px and 390px. It does not copy backends: data fetching, auth, APIs and forms are left to you.

- Set up agents: \`npx @manishtamang/dittu setup\` (Claude Code, Cursor, Gemini CLI, Codex)
- Clone from a terminal: \`npx @manishtamang/dittu clone <url>\`
- MCP server: \`npx -y @manishtamang/dittu mcp\`, tools \`clone_website\`, \`verify_clone\`, \`read_report\`

${sections.map((section) => `## ${section.title}\n\n${section.docs.map(docLink).join('\n')}`).join('\n\n')}

## Optional

- [All docs in one file](${absoluteUrl('/llms-full.txt')}): every page above, concatenated
- [Showcase](${absoluteUrl('/showcase')}): cloned sites with scores and extracted design systems
- [Source code](${REPO}): GitHub repository
- [npm package](${NPM}): install and version history
- [Changelog](${REPO}/blob/main/CHANGELOG.md): what changed in each release
`;
}

export async function llmsFullTxt(): Promise<string> {
  const docs = (await getSections()).flatMap((section) => section.docs);
  const pages = docs.map((doc) => docMarkdown(doc).replace(/^# /, '## ')).join('\n---\n\n');
  return `# ${SITE.name} docs\n\n> ${SITE.description}\n\n${pages}`;
}

export function textResponse(body: string, type: 'plain' | 'markdown' = 'plain'): Response {
  return new Response(body, { headers: { 'Content-Type': `text/${type}; charset=utf-8` } });
}
