'use client';

import { useRouter } from 'next/navigation';
import { type KeyboardEvent, useEffect, useMemo, useRef, useState } from 'react';
import { Icon } from '@/components/ui/Icon';
import { cn } from '@/lib/cn';
import type { SearchItem } from '@/lib/docs/types';
import { useDocsUi } from './DocsUiProvider';

const MAX_RESULTS = 12;

function matches(items: readonly SearchItem[], query: string): SearchItem[] {
  const q = query.trim().toLowerCase();
  const found = q ? items.filter((item) => `${item.title} ${item.section}`.toLowerCase().includes(q)) : items;
  return found.slice(0, MAX_RESULTS);
}

function isTyping(target: EventTarget | null): boolean {
  return target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement;
}

export function SearchDialog({ items }: { items: readonly SearchItem[] }) {
  const { searchOpen, setSearchOpen } = useDocsUi();
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const results = useMemo(() => matches(items, query), [items, query]);

  useEffect(() => {
    const onKey = (event: globalThis.KeyboardEvent) => {
      const shortcut = event.key === 'k' && (event.metaKey || event.ctrlKey);
      if (shortcut || (event.key === '/' && !isTyping(event.target))) {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [setSearchOpen]);

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (searchOpen && !element.open) {
      setQuery('');
      setActive(0);
      element.showModal();
    }
    if (!searchOpen && element.open) element.close();
  }, [searchOpen]);

  const go = (item: SearchItem) => {
    setSearchOpen(false);
    router.push(item.href);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      setActive((current) => (current + step + results.length) % Math.max(results.length, 1));
    } else if (event.key === 'Enter') {
      const item = results[active];
      if (item) {
        event.preventDefault();
        go(item);
      }
    }
  };

  return (
    <dialog
      ref={dialog}
      onClose={() => setSearchOpen(false)}
      onClick={(event) => event.target === dialog.current && setSearchOpen(false)}
      className="m-auto mt-[12vh] w-[calc(100%-2rem)] max-w-xl overflow-hidden rounded-xl border border-neutral-200 bg-white p-0 text-neutral-700 shadow-2xl backdrop:bg-neutral-900/30 backdrop:backdrop-blur-sm"
    >
      <div className="flex items-center gap-3 border-b border-neutral-200 px-4">
        <Icon name="search" className="size-4 text-neutral-500" />
        <input
          type="search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
          }}
          onKeyDown={onKeyDown}
          placeholder="Search docs"
          autoComplete="off"
          aria-label="Search docs"
          className="h-12 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-neutral-400"
        />
        <kbd className="rounded border border-neutral-200 px-1.5 text-[0.6875rem] text-neutral-500">Esc</kbd>
      </div>
      {results.length === 0 ? (
        <p className="px-4 py-8 text-center text-sm text-neutral-500">No results</p>
      ) : (
        <ul className="max-h-[50vh] overflow-y-auto p-2">
          {results.map((item, i) => (
            <li key={item.href}>
              <button
                type="button"
                onClick={() => go(item)}
                onMouseEnter={() => setActive(i)}
                className={cn(
                  'flex w-full flex-col rounded-lg px-3 py-2 text-left text-sm',
                  i === active ? 'bg-neutral-100 text-ink' : 'text-neutral-700',
                )}
              >
                <span>{item.title}</span>
                <span className="text-xs text-neutral-500">{item.section}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </dialog>
  );
}
