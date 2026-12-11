'use client';

import { type ComponentType, useEffect, useRef, useState } from 'react';
import { ClaudeCodeLogo, ClaudeLogo, CursorLogo, type LogoProps, OpenAiLogo, PerplexityLogo } from '@/components/logos';
import { Icon } from '@/components/ui/Icon';

type MenuItem = { label: string; hint: string; Logo?: ComponentType<LogoProps> } & (
  | { kind: 'link'; href: string }
  | { kind: 'copy'; text: string }
  | { kind: 'copy-page' }
);

const MCP_CONFIG = { command: 'npx', args: ['-y', '@manishtamang/dittu', 'mcp'] };
const CLAUDE_COMMAND = 'claude mcp add dittu -- npx -y @manishtamang/dittu mcp';
const FLASH_MS = 1500;
const ITEM =
  'flex w-full items-start gap-3 rounded-md px-2.5 py-2 text-left outline-none transition-colors hover:bg-neutral-100 focus-visible:bg-neutral-100';

function menuItems(markdownUrl: string): MenuItem[] {
  const prompt = encodeURIComponent(`Read ${markdownUrl} so I can ask you questions about dittu.`);
  const cursorInstall = `cursor://anysphere.cursor-deeplink/mcp/install?name=dittu&config=${btoa(JSON.stringify(MCP_CONFIG))}`;
  return [
    { kind: 'copy-page', label: 'Copy page', hint: 'Copy as Markdown for LLMs' },
    { kind: 'link', label: 'View as Markdown', hint: 'Plain text for LLMs', href: markdownUrl },
    { kind: 'link', label: 'Open in ChatGPT', hint: 'Ask questions about this page', href: `https://chatgpt.com/?hints=search&q=${prompt}`, Logo: OpenAiLogo },
    { kind: 'link', label: 'Open in Claude', hint: 'Ask questions about this page', href: `https://claude.ai/new?q=${prompt}`, Logo: ClaudeLogo },
    { kind: 'link', label: 'Open in Perplexity', hint: 'Ask questions about this page', href: `https://www.perplexity.ai/search/new?q=${prompt}`, Logo: PerplexityLogo },
    { kind: 'link', label: 'Connect to Cursor', hint: 'Install the dittu MCP server', href: cursorInstall, Logo: CursorLogo },
    { kind: 'copy', label: 'Copy for Claude Code', hint: 'claude mcp add command', text: CLAUDE_COMMAND, Logo: ClaudeCodeLogo },
  ];
}

function ItemContent({ item }: { item: MenuItem }) {
  const { Logo } = item;
  return (
    <>
      {Logo ? (
        <Logo className="mt-0.5 size-4 shrink-0 text-neutral-700" />
      ) : (
        <Icon name={item.kind === 'link' ? 'markdown' : 'copy'} className="mt-0.5 size-4 shrink-0 text-neutral-700" />
      )}
      <span className="min-w-0 flex-1">
        <span className="block text-sm text-ink">{item.label}</span>
        <span className="block truncate text-xs text-neutral-500">{item.hint}</span>
      </span>
      {item.kind === 'link' && <Icon name="arrow" className="mt-1 size-3 shrink-0 text-neutral-400" />}
    </>
  );
}

export function DocActions({ markdownUrl }: { markdownUrl: string }) {
  const [open, setOpen] = useState(false);
  const [label, setLabel] = useState('Copy page');
  const root = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && setOpen(false);
    document.addEventListener('click', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('click', onClick);
      document.removeEventListener('keydown', onKey);
      clearTimeout(timer.current);
    };
  }, []);

  const flash = (text: string) => {
    setLabel(text);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setLabel('Copy page'), FLASH_MS);
  };

  const copyPage = async () => {
    try {
      const text = await fetch(markdownUrl).then((res) => res.text());
      await navigator.clipboard.writeText(text);
      flash('Copied');
    } catch {
      flash('Copy failed');
    }
    setOpen(false);
  };

  const copyText = async (text: string) => {
    await navigator.clipboard.writeText(text);
    flash('Command copied');
    setOpen(false);
  };

  return (
    <div ref={root} className="relative flex shrink-0">
      <button
        type="button"
        onClick={copyPage}
        className="flex h-8 items-center gap-2 rounded-l-lg border border-neutral-200 bg-white px-3 text-[0.8125rem] font-medium text-ink transition-colors hover:bg-neutral-100"
      >
        <Icon name="copy" className="size-3.5" />
        {label}
      </button>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="More ways to use this page"
        className="grid size-8 place-items-center rounded-r-lg border border-l-0 border-neutral-200 bg-white text-neutral-600 transition-colors hover:bg-neutral-100 hover:text-ink"
      >
        <Icon name="chevron" className="size-3.5" />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-full z-30 mt-2 w-72 rounded-xl border border-neutral-200 bg-white p-1.5 shadow-2xl shadow-neutral-900/10">
          {menuItems(markdownUrl).map((item) => {
            if (item.kind === 'link') {
              return (
                <a key={item.label} role="menuitem" href={item.href} target="_blank" rel="noreferrer" onClick={() => setOpen(false)} className={ITEM}>
                  <ItemContent item={item} />
                </a>
              );
            }
            const action = item.kind === 'copy' ? () => copyText(item.text) : copyPage;
            return (
              <button key={item.label} type="button" role="menuitem" onClick={action} className={ITEM}>
                <ItemContent item={item} />
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
