interface ParsedDoc {
  title: string;
  description: string;
  body: string;
}

function firstParagraph(body: string): string {
  const blocks = body
    .replace(/```[\s\S]*?```/g, '')
    .split(/\n\s*\n/)
    .map((block) => block.trim());
  return (
    blocks.find((block) => /^[A-Za-z`*[]/.test(block)) ??
    blocks.find((block) => block.startsWith('- '))?.split('\n')[0]?.slice(2) ??
    ''
  );
}

function plainText(markdown: string): string {
  return markdown
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[`*_]/g, '')
    .replace(/\s+/g, ' ')
    .replace(/:$/, '.')
    .trim();
}

function firstSentence(text: string): string {
  return text.match(/^.+?[.!?](?=\s|$)/)?.[0] ?? text;
}

export function parseDoc(source: string, fallbackTitle: string): ParsedDoc {
  const heading = source.match(/^#\s+(.+)\n/m);
  const title = heading?.[1]?.trim() ?? fallbackTitle;
  const body = heading ? source.replace(heading[0], '').trimStart() : source;
  return { title, description: firstSentence(plainText(firstParagraph(body))), body };
}
